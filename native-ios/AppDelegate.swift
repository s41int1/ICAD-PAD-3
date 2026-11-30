import UIKit
import Capacitor
import WebKit
import UniformTypeIdentifiers
import PDFKit

// MARK: - Weak proxy so WKUserContentController never retains SobrecotaViewController
private final class WeakScriptMessageProxy: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(target: WKScriptMessageHandler) {
        self.target = target
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(userContentController, didReceive: message)
    }
}

// MARK: - Native iPadOS Pro ViewController (ProMotion 120Hz, Apple Pencil Pro, Haptics, AirDrop, AirPrint, Files Vault, Cmd HUD)
@objc(SobrecotaViewController)
class SobrecotaViewController: CAPBridgeViewController, WKScriptMessageHandler, UIPencilInteractionDelegate, UIDocumentPickerDelegate {

    private let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
    private let rigidImpact = UIImpactFeedbackGenerator(style: .rigid)
    private let selectionFeedback = UISelectionFeedbackGenerator()
    private let notificationFeedback = UINotificationFeedbackGenerator()
    private var pendingFolderReqId: String = ""
    private var pendingFolderKey: String = "default"
    private var pendingFolderFilename: String = ""
    private var pendingFolderContent: String = ""

    override var preferredStatusBarStyle: UIStatusBarStyle {
        return .lightContent
    }

    override var prefersHomeIndicatorAutoHidden: Bool {
        return true
    }

    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge {
        return [.bottom, .top]
    }

    override func webViewConfiguration(for instanceDescriptor: InstanceConfiguration) -> WKWebViewConfiguration {
        let config = super.webViewConfiguration(for: instanceDescriptor)
        config.userContentController.removeScriptMessageHandler(forName: "scNative")
        config.userContentController.add(WeakScriptMessageProxy(target: self), name: "scNative")
        return config
    }

    override func viewDidLoad() {
        super.viewDidLoad()

        let canvasDark = UIColor(red: 26.0 / 255.0, green: 29.0 / 255.0, blue: 36.0 / 255.0, alpha: 1.0)
        view.backgroundColor = canvasDark

        if let wv = self.webView {
            wv.backgroundColor = canvasDark
            wv.isOpaque = false
            let sv = wv.scrollView
            sv.backgroundColor = canvasDark
            sv.bounces = false
            sv.alwaysBounceVertical = false
            sv.alwaysBounceHorizontal = false
            sv.showsVerticalScrollIndicator = false
            sv.showsHorizontalScrollIndicator = false
            sv.contentInsetAdjustmentBehavior = .never
            sv.delaysContentTouches = false
            sv.isScrollEnabled = true
        }

        // Apple Pencil 2 Double-Tap & Apple Pencil Pro Squeeze
        let pencilInteraction = UIPencilInteraction()
        pencilInteraction.delegate = self
        view.addInteraction(pencilInteraction)

        // Pre-warm haptic engines
        lightImpact.prepare()
        mediumImpact.prepare()
        selectionFeedback.prepare()
        notificationFeedback.prepare()

        // Ensure native Files app folders exist: Archivos -> En mi iPad -> SOBRECOTA CAD -> Proyectos / Exportados
        ensureNativeFoldersExist()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        setNeedsUpdateOfScreenEdgesDeferringSystemGestures()
        setNeedsUpdateOfHomeIndicatorAutoHidden()
    }

    private func ensureNativeFoldersExist() {
        let fm = FileManager.default
        guard let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first else { return }
        for sub in ["Proyectos", "Exportados"] {
            let dir = docs.appendingPathComponent(sub, isDirectory: true)
            if !fm.fileExists(atPath: dir.path) {
                try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
            }
        }
    }

    // MARK: - Dispatch Native Event to JS
    private func emitToWeb(event: String, payload: [String: Any] = [:]) {
        DispatchQueue.main.async { [weak self] in
            guard let wv = self?.webView else { return }
            guard let data = try? JSONSerialization.data(withJSONObject: payload, options: []),
                  let json = String(data: data, encoding: .utf8) else { return }
            let js = "window.__scNativeEvent && window.__scNativeEvent(\"\(event)\", \(json));"
            wv.evaluateJavaScript(js, completionHandler: nil)
        }
    }

    private func resolveWebCallback(reqId: String, payload: [String: Any]) {
        guard !reqId.isEmpty else { return }
        DispatchQueue.main.async { [weak self] in
            guard let wv = self?.webView else { return }
            guard let data = try? JSONSerialization.data(withJSONObject: payload, options: []),
                  let json = String(data: data, encoding: .utf8) else { return }
            let js = "window.__scNativeCallback && window.__scNativeCallback(\"\(reqId)\", \(json));"
            wv.evaluateJavaScript(js, completionHandler: nil)
        }
    }

    // MARK: - Apple Pencil 2 Double-Tap & Apple Pencil Pro Squeeze
    func pencilInteractionDidTap(_ interaction: UIPencilInteraction) {
        guard UIPencilInteraction.preferredTapAction != .ignore else { return }
        lightImpact.impactOccurred()
        emitToWeb(event: "pencilTap", payload: ["source": "doubleTap"])
    }

    @available(iOS 17.5, *)
    func pencilInteraction(_ interaction: UIPencilInteraction, didReceiveSqueeze squeeze: UIPencilInteraction.Squeeze) {
        guard UIPencilInteraction.preferredSqueezeAction != .ignore else { return }
        if squeeze.phase == .ended {
            mediumImpact.impactOccurred()
            var info: [String: Any] = ["source": "squeeze"]
            if let pose = squeeze.hoverPose, let wv = self.webView {
                let pt = pose.location
                let conv = view.convert(pt, to: wv)
                info["x"] = Double(conv.x)
                info["y"] = Double(conv.y)
            }
            emitToWeb(event: "pencilSqueeze", payload: info)
        }
    }

    // MARK: - Native iPadOS Cmd-Hold Shortcuts HUD (UIKeyCommand)
    override var keyCommands: [UIKeyCommand]? {
        let specs: [(String, UIKeyModifierFlags, String, String)] = [
            ("s", .command, "Guardar Proyecto", "save"),
            ("z", .command, "Deshacer", "undo"),
            ("z", [.command, .shift], "Rehacer", "redo"),
            ("e", .command, "Zoom Extensión", "zoomExtents"),
            ("1", .command, "Espacio Modelo 2D", "spaceModel"),
            ("2", .command, "Vista Modelo 3D", "space3d"),
            ("3", .command, "Impresión / Láminas", "spaceLayout"),
            ("b", .command, "Catálogo de Bloques", "blocks"),
            ("k", .command, "Expediente DOM / Formularios", "expediente"),
            ("i", .command, "Datos CIP y Normativa", "cip"),
            (".", .command, "Modo Zen (Pantalla Completa)", "zen"),
            ("p", .command, "Vista Previa / Imprimir PDF", "print")
        ]
        return specs.map { (input, flags, title, cmdId) in
            let cmd = UIKeyCommand(title: title, action: #selector(handleNativeKeyCommand(_:)), input: input, modifierFlags: flags, propertyList: cmdId)
            if #available(iOS 15.0, *) {
                cmd.wantsPriorityOverSystemBehavior = true
            }
            return cmd
        }
    }

    @objc private func handleNativeKeyCommand(_ sender: UIKeyCommand) {
        guard let cmdId = sender.propertyList as? String else { return }
        selectionFeedback.selectionChanged()
        emitToWeb(event: "keyCommand", payload: ["id": cmdId])
    }

    // MARK: - JS -> Native Message Handler ("scNative")
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "scNative", let body = message.body as? [String: Any] else { return }
        let action = (body["action"] as? String) ?? ""
        let reqId = (body["reqId"] as? String) ?? ""

        switch action {
        case "haptic":
            let style = (body["style"] as? String) ?? "light"
            triggerHaptic(style: style)

        case "setIdleTimer":
            let disabled = (body["disabled"] as? Bool) ?? true
            DispatchQueue.main.async {
                UIApplication.shared.isIdleTimerDisabled = disabled
            }

        case "saveProjectFile":
            let rawName = (body["filename"] as? String) ?? "proyecto.cadproj"
            let content = (body["content"] as? String) ?? ""
            saveToNativeFiles(subfolder: "Proyectos", rawName: rawName, textContent: content, reqId: reqId)

        case "pickBaseFolder":
            let folderKey = (body["folderKey"] as? String) ?? "default"
            let rawName = (body["filename"] as? String) ?? "proyecto.cadproj"
            let content = (body["content"] as? String) ?? ""
            presentBaseFolderPicker(folderKey: folderKey, rawName: rawName, initialContent: content, reqId: reqId)

        case "saveToBaseFolder":
            let folderKey = (body["folderKey"] as? String) ?? "default"
            let rawName = (body["filename"] as? String) ?? "proyecto.cadproj"
            let content = (body["content"] as? String) ?? ""
            saveToLinkedBaseFolder(folderKey: folderKey, rawName: rawName, textContent: content, reqId: reqId)

        case "shareFile":
            let rawName = (body["filename"] as? String) ?? "SOBRECOTA-export.pdf"
            let b64 = (body["base64"] as? String) ?? ""
            let mirror = (body["saveToExportados"] as? Bool) ?? true
            shareBase64File(rawName: rawName, base64: b64, mirrorToExportados: mirror, reqId: reqId)

        case "printPdf":
            let rawName = (body["filename"] as? String) ?? "SOBRECOTA-Plano.pdf"
            let b64 = (body["base64"] as? String) ?? ""
            printBase64Pdf(rawName: rawName, base64: b64, reqId: reqId)

        case "renderPdfPage":
            let b64 = (body["base64"] as? String) ?? ""
            let pageIdx = (body["pageIndex"] as? Int) ?? 0
            let maxPx = (body["maxPx"] as? Double) ?? 2048.0
            renderBase64PdfPage(base64: b64, pageIndex: pageIdx, maxPx: CGFloat(maxPx), reqId: reqId)

        case "ping":
            resolveWebCallback(reqId: reqId, payload: [
                "ok": true,
                "platform": "iPadOS-Native",
                "iosVersion": UIDevice.current.systemVersion,
                "model": UIDevice.current.model
            ])

        default:
            break
        }
    }

    private func triggerHaptic(style: String) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            switch style {
            case "selection":
                self.selectionFeedback.selectionChanged()
                self.selectionFeedback.prepare()
            case "medium":
                self.mediumImpact.impactOccurred()
                self.mediumImpact.prepare()
            case "rigid", "heavy":
                self.rigidImpact.impactOccurred()
                self.rigidImpact.prepare()
            case "success":
                self.notificationFeedback.notificationOccurred(.success)
                self.notificationFeedback.prepare()
            case "warning":
                self.notificationFeedback.notificationOccurred(.warning)
                self.notificationFeedback.prepare()
            case "error":
                self.notificationFeedback.notificationOccurred(.error)
                self.notificationFeedback.prepare()
            default:
                self.lightImpact.impactOccurred()
                self.lightImpact.prepare()
            }
        }
    }

    private func sanitizeFilename(_ raw: String) -> String {
        let cleaned = raw.replacingOccurrences(of: "/", with: "-")
            .replacingOccurrences(of: ":", with: "-")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        return cleaned.isEmpty ? "archivo" : cleaned
    }

    private func saveToNativeFiles(subfolder: String, rawName: String, textContent: String, reqId: String) {
        DispatchQueue.global(qos: .utility).async { [weak self] in
            guard let self = self else { return }
            let fm = FileManager.default
            guard let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first else {
                self.resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": "no_docs_dir"])
                return
            }
            let dir = docs.appendingPathComponent(subfolder, isDirectory: true)
            try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
            let safeName = self.sanitizeFilename(rawName)
            let url = dir.appendingPathComponent(safeName)
            do {
                try textContent.write(to: url, atomically: true, encoding: .utf8)
                self.resolveWebCallback(reqId: reqId, payload: ["ok": true, "filename": safeName])
            } catch {
                self.resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": error.localizedDescription])
            }
        }
    }

    // MARK: - Native iPadOS Base Folder Picker + Persistent Security-Scoped Bookmark Autosave
    private func presentBaseFolderPicker(folderKey: String, rawName: String, initialContent: String, reqId: String) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.pendingFolderReqId = reqId
            self.pendingFolderKey = folderKey.isEmpty ? "default" : folderKey
            self.pendingFolderFilename = self.sanitizeFilename(rawName)
            self.pendingFolderContent = initialContent
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [UTType.folder])
            picker.delegate = self
            picker.allowsMultipleSelection = false
            picker.modalPresentationStyle = .formSheet
            self.present(picker, animated: true, completion: nil)
        }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        let reqId = pendingFolderReqId
        let folderKey = pendingFolderKey
        let safeName = pendingFolderFilename.isEmpty ? "proyecto.cadproj" : pendingFolderFilename
        let content = pendingFolderContent
        pendingFolderReqId = ""
        pendingFolderContent = ""

        guard let folderURL = urls.first else {
            resolveWebCallback(reqId: reqId, payload: ["ok": false, "cancelled": true])
            return
        }

        let accessed = folderURL.startAccessingSecurityScopedResource()
        defer {
            if accessed { folderURL.stopAccessingSecurityScopedResource() }
        }

        do {
            let bookmark = try folderURL.bookmarkData(options: [], includingResourceValuesForKeys: nil, relativeTo: nil)
            UserDefaults.standard.set(bookmark, forKey: "sc_base_folder_\(folderKey)")
            UserDefaults.standard.set(bookmark, forKey: "sc_base_folder_default")
            UserDefaults.standard.set(folderURL.lastPathComponent, forKey: "sc_base_folder_name_\(folderKey)")
            if !content.isEmpty {
                let fileURL = folderURL.appendingPathComponent(safeName)
                try content.write(to: fileURL, atomically: true, encoding: .utf8)
            }
            notificationFeedback.notificationOccurred(.success)
            resolveWebCallback(reqId: reqId, payload: [
                "ok": true,
                "folderName": folderURL.lastPathComponent,
                "folderKey": folderKey,
                "filename": safeName
            ])
        } catch {
            resolveWebCallback(reqId: reqId, payload: [
                "ok": false,
                "error": error.localizedDescription
            ])
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        let reqId = pendingFolderReqId
        pendingFolderReqId = ""
        pendingFolderContent = ""
        resolveWebCallback(reqId: reqId, payload: ["ok": false, "cancelled": true])
    }

    private func saveToLinkedBaseFolder(folderKey: String, rawName: String, textContent: String, reqId: String) {
        DispatchQueue.global(qos: .utility).async { [weak self] in
            guard let self = self else { return }
            let safeName = self.sanitizeFilename(rawName)
            let defaults = UserDefaults.standard
            let bookmarkData = defaults.data(forKey: "sc_base_folder_\(folderKey)") ?? defaults.data(forKey: "sc_base_folder_default")

            // Always mirror safely into Archivos -> En mi iPad -> SOBRECOTA CAD -> Proyectos/
            let fm = FileManager.default
            if let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first {
                let projDir = docs.appendingPathComponent("Proyectos", isDirectory: true)
                try? fm.createDirectory(at: projDir, withIntermediateDirectories: true)
                try? textContent.write(to: projDir.appendingPathComponent(safeName), atomically: true, encoding: .utf8)
            }

            guard let bData = bookmarkData else {
                self.resolveWebCallback(reqId: reqId, payload: [
                    "ok": true,
                    "filename": safeName,
                    "folderName": "SOBRECOTA CAD/Proyectos",
                    "usedDefaultVault": true
                ])
                return
            }

            do {
                var isStale = false
                let folderURL = try URL(resolvingBookmarkData: bData, options: [], relativeTo: nil, bookmarkDataIsStale: &isStale)
                let accessed = folderURL.startAccessingSecurityScopedResource()
                defer {
                    if accessed { folderURL.stopAccessingSecurityScopedResource() }
                }
                if isStale, let fresh = try? folderURL.bookmarkData(options: [], includingResourceValuesForKeys: nil, relativeTo: nil) {
                    defaults.set(fresh, forKey: "sc_base_folder_\(folderKey)")
                }
                let fileURL = folderURL.appendingPathComponent(safeName)
                try textContent.write(to: fileURL, atomically: true, encoding: .utf8)
                self.resolveWebCallback(reqId: reqId, payload: [
                    "ok": true,
                    "filename": safeName,
                    "folderName": folderURL.lastPathComponent,
                    "usedDefaultVault": false
                ])
            } catch {
                self.resolveWebCallback(reqId: reqId, payload: [
                    "ok": true,
                    "filename": safeName,
                    "folderName": "SOBRECOTA CAD/Proyectos",
                    "usedDefaultVault": true,
                    "warning": error.localizedDescription
                ])
            }
        }
    }

    private func shareBase64File(rawName: String, base64: String, mirrorToExportados: Bool, reqId: String) {
        let stripped = base64.contains(",") ? String(base64.split(separator: ",", maxSplits: 1).last ?? "") : base64
        guard let data = Data(base64Encoded: stripped, options: .ignoreUnknownCharacters) else {
            resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": "invalid_base64"])
            return
        }
        let safeName = sanitizeFilename(rawName)
        let fm = FileManager.default
        let tempURL = fm.temporaryDirectory.appendingPathComponent(safeName)
        do {
            try data.write(to: tempURL, options: .atomic)
            if mirrorToExportados, let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first {
                let expDir = docs.appendingPathComponent("Exportados", isDirectory: true)
                try? fm.createDirectory(at: expDir, withIntermediateDirectories: true)
                try? data.write(to: expDir.appendingPathComponent(safeName), options: .atomic)
            }
        } catch {
            resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": error.localizedDescription])
            return
        }

        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            let activity = UIActivityViewController(activityItems: [tempURL], applicationActivities: nil)
            if let pop = activity.popoverPresentationController {
                pop.sourceView = self.view
                pop.sourceRect = CGRect(x: self.view.bounds.midX, y: 76, width: 1, height: 1)
                pop.permittedArrowDirections = [.up]
            }
            self.present(activity, animated: true) {
                self.notificationFeedback.notificationOccurred(.success)
                self.resolveWebCallback(reqId: reqId, payload: ["ok": true, "filename": safeName])
            }
        }
    }

    private func printBase64Pdf(rawName: String, base64: String, reqId: String) {
        let stripped = base64.contains(",") ? String(base64.split(separator: ",", maxSplits: 1).last ?? "") : base64
        guard let data = Data(base64Encoded: stripped, options: .ignoreUnknownCharacters),
              UIPrintInteractionController.canPrint(data) else {
            resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": "cannot_print"])
            return
        }
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            let printer = UIPrintInteractionController.shared
            let info = UIPrintInfo(dictionary: nil)
            info.jobName = self.sanitizeFilename(rawName)
            info.outputType = .general
            printer.printInfo = info
            printer.printingItem = data
            let rect = CGRect(x: self.view.bounds.midX, y: 76, width: 1, height: 1)
            printer.present(from: rect, in: self.view, animated: true) { _, completed, error in
                self.resolveWebCallback(reqId: reqId, payload: [
                    "ok": completed,
                    "error": error?.localizedDescription ?? ""
                ])
            }
        }
    }

    private func renderBase64PdfPage(base64: String, pageIndex: Int, maxPx: CGFloat, reqId: String) {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }
            let stripped = base64.contains(",") ? String(base64.split(separator: ",", maxSplits: 1).last ?? "") : base64
            guard let data = Data(base64Encoded: stripped, options: .ignoreUnknownCharacters),
                  let doc = PDFDocument(data: data),
                  doc.pageCount > 0 else {
                self.resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": "invalid_pdf"])
                return
            }
            let safeIdx = max(0, min(doc.pageCount - 1, pageIndex))
            guard let page = doc.page(at: safeIdx) else {
                self.resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": "no_page"])
                return
            }
            let bounds = page.bounds(for: .mediaBox)
            let wPt = max(1, bounds.width)
            let hPt = max(1, bounds.height)
            let clampedMax = max(600, min(2800, maxPx))
            let scale = clampedMax / max(wPt, hPt)
            let targetSize = CGSize(width: round(wPt * scale), height: round(hPt * scale))
            let img = page.thumbnail(of: targetSize, for: .mediaBox)
            guard let pngData = img.pngData() else {
                self.resolveWebCallback(reqId: reqId, payload: ["ok": false, "error": "png_encode_failed"])
                return
            }
            let outB64 = "data:image/png;base64," + pngData.base64EncodedString()
            self.resolveWebCallback(reqId: reqId, payload: [
                "ok": true,
                "dataUrl": outB64,
                "width": Int(targetSize.width),
                "height": Int(targetSize.height),
                "pageCount": doc.pageCount
            ])
        }
    }
}

// MARK: - Standard Capacitor 6 AppDelegate
@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Keep iPad awake during architectural drafting sessions
        application.isIdleTimerDisabled = true
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {}
    func applicationDidEnterBackground(_ application: UIApplication) {}
    func applicationWillEnterForeground(_ application: UIApplication) {}
    func applicationDidBecomeActive(_ application: UIApplication) {}
    func applicationWillTerminate(_ application: UIApplication) {}

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }
}
