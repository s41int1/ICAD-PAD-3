/* ============================================================================
   SOBRECOTA CAD v167 — NATIVE iPadOS PRO ENGINE (cad-native-ipad.js)
   - Swift UIKit Bridge (Haptics, Apple Pencil 2/Pro Tap & Squeeze & Hover,
     AirDrop / Share Sheet, AirPrint, iPad Archivos Vault, Native Cmd HUD)
   - Precision 2.2x Glass Magnifier Loupe for Touch & Apple Pencil
   - Apple Pro Liquid Glass Radial Quick-Wheel (#sc-pro-wheel)
   - Procreate-style Multi-Touch Gestures (3-Finger Tap Redo, 3-Finger Swipe
     Down Quick Actions, 4-Finger Tap Zen Mode)
   - Live Animated Zoom HUD Pill & OSNAP Detent Haptics
   ============================================================================ */
(function initSobrecotaNativeIpad() {
  'use strict';

  const _callbacks = new Map();
  let _reqSeq = 1;
  let _lastHapticAt = 0;

  function hasSwiftHandler() {
    return Boolean(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.scNative);
  }

  function postToSwift(action, payload = {}, expectCallback = false) {
    if (!hasSwiftHandler()) {
      return expectCallback ? Promise.resolve({ ok: false, fallback: true }) : undefined;
    }
    const msg = Object.assign({ action }, payload);
    if (!expectCallback) {
      try { window.webkit.messageHandlers.scNative.postMessage(msg); } catch (_) {}
      return;
    }
    return new Promise((resolve) => {
      const reqId = 'sc_' + (_reqSeq++);
      msg.reqId = reqId;
      const timer = setTimeout(() => {
        if (_callbacks.has(reqId)) {
          _callbacks.delete(reqId);
          resolve({ ok: false, timeout: true });
        }
      }, 15000);
      _callbacks.set(reqId, (res) => {
        clearTimeout(timer);
        resolve(res || { ok: false });
      });
      try {
        window.webkit.messageHandlers.scNative.postMessage(msg);
      } catch (err) {
        clearTimeout(timer);
        _callbacks.delete(reqId);
        resolve({ ok: false, error: String(err) });
      }
    });
  }

  window.__scNativeCallback = function (reqId, payload) {
    const fn = _callbacks.get(reqId);
    if (fn) {
      _callbacks.delete(reqId);
      fn(payload);
    }
  };

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('read_failed'));
      reader.readAsDataURL(blob);
    });
  }

  const NativeAPI = {
    isNative() {
      return hasSwiftHandler() || Boolean(window.__SOBRECOTA_NATIVE_IPAD__);
    },
    haptic(style = 'light', minGapMs = 28) {
      const now = performance.now();
      if (now - _lastHapticAt < minGapMs) return;
      _lastHapticAt = now;
      postToSwift('haptic', { style }, false);
    },
    setIdleTimer(disabled = true) {
      postToSwift('setIdleTimer', { disabled: Boolean(disabled) }, false);
    },
    async saveProjectFile(filename, jsonString) {
      if (!hasSwiftHandler()) return { ok: false, fallback: true };
      const safe = (filename || 'Proyecto').replace(/\.cadproj$/i, '') + '.cadproj';
      return await postToSwift('saveProjectFile', { filename: safe, content: jsonString }, true);
    },
    async pickBaseFolder(folderKey, filename, initialContent = '') {
      if (!hasSwiftHandler()) return { ok: false, fallback: true };
      const safe = (filename || 'Proyecto').replace(/\.cadproj$/i, '') + '.cadproj';
      return await postToSwift('pickBaseFolder', {
        folderKey: folderKey || 'default',
        filename: safe,
        content: initialContent || ''
      }, true);
    },
    async saveToBaseFolder(folderKey, filename, jsonString) {
      if (!hasSwiftHandler()) return { ok: false, fallback: true };
      const safe = (filename || 'Proyecto').replace(/\.cadproj$/i, '') + '.cadproj';
      return await postToSwift('saveToBaseFolder', {
        folderKey: folderKey || 'default',
        filename: safe,
        content: jsonString
      }, true);
    },
    async shareBlob(blob, filename, saveToExportados = true) {
      if (!hasSwiftHandler() || !blob) return { ok: false, fallback: true };
      try {
        const b64 = await blobToBase64(blob);
        return await postToSwift('shareFile', {
          filename: filename || 'SOBRECOTA-export.pdf',
          base64: b64,
          mimeType: blob.type || 'application/octet-stream',
          saveToExportados: Boolean(saveToExportados)
        }, true);
      } catch (err) {
        return { ok: false, error: String(err) };
      }
    },
    async printPdfBlob(blob, filename) {
      if (!hasSwiftHandler() || !blob) return { ok: false, fallback: true };
      try {
        const b64 = await blobToBase64(blob);
        return await postToSwift('printPdf', {
          filename: filename || 'SOBRECOTA-Plano.pdf',
          base64: b64
        }, true);
      } catch (err) {
        return { ok: false, error: String(err) };
      }
    },
    async renderPdfPage(blobOrFile, pageIndex = 0, maxPx = 2048) {
      if (!hasSwiftHandler() || !blobOrFile) return { ok: false, fallback: true };
      try {
        const b64 = await blobToBase64(blobOrFile);
        return await postToSwift('renderPdfPage', {
          base64: b64,
          pageIndex: Math.max(0, parseInt(pageIndex, 10) || 0),
          maxPx: maxPx || 2048
        }, true);
      } catch (err) {
        return { ok: false, error: String(err) };
      }
    },
    loupeEnabled: true,
    toggleLoupe(force) {
      this.loupeEnabled = typeof force === 'boolean' ? force : !this.loupeEnabled;
      try { localStorage.setItem('sobrecota_loupe_v1', this.loupeEnabled ? '1' : '0'); } catch (_) {}
      showGestureBadge(this.loupeEnabled ? '◎ Lupa de Precisión Activada' : '◎ Lupa Desactivada');
      this.haptic('selection');
      return this.loupeEnabled;
    },
    minimalUI: true,
    toggleMinimalUI(force, silent = false) {
      this.minimalUI = typeof force === 'boolean' ? force : !this.minimalUI;
      try { localStorage.setItem('sobrecota_minimal_ui_v1', this.minimalUI ? '1' : '0'); } catch (_) {}
      document.body.classList.toggle('sc-minimal-ui', this.minimalUI);
      const chk = document.getElementById('set-minimal-ui');
      if (chk) chk.checked = this.minimalUI;
      if (!this.minimalUI) {
        closeRightPropsPopover();
        document.getElementById('pc-props-panel')?.classList.remove('sc-force-show');
      }
      if (!silent) {
        showGestureBadge(this.minimalUI ? '✦ Interfaz Minimalista Activada' : '✦ Interfaz Clásica con Nombres');
        this.haptic('selection');
      }
      return this.minimalUI;
    },
    openProWheel(x, y) {
      openProRadialWheel(x, y);
    },
    closeProWheel() {
      closeProRadialWheel();
    },
    toggleZenMode(force) {
      toggleZenSmooth(force);
    },
    showZoomHud(label) {
      showZoomHudPill(label);
    },
    showGestureHud(label) {
      showGestureBadge(label);
    }
  };
  try {
    const savedL = localStorage.getItem('sobrecota_loupe_v1');
    if (savedL === '0') NativeAPI.loupeEnabled = false;
    const savedMin = localStorage.getItem('sobrecota_minimal_ui_v1');
    if (savedMin === '0') NativeAPI.minimalUI = false;
  } catch (_) {}
  window.SobrecotaNative = NativeAPI;

  // ==========================================================================
  // 1. FLOATING GESTURE HUD & LIVE ZOOM HUD PILL
  // ==========================================================================
  let _gestureHudEl = null;
  let _gestureHudTimer = null;
  function showGestureBadge(text) {
    if (!text) return;
    if (!_gestureHudEl) {
      _gestureHudEl = document.createElement('div');
      _gestureHudEl.id = 'sc-gesture-hud';
      document.body.appendChild(_gestureHudEl);
    }
    _gestureHudEl.textContent = text;
    _gestureHudEl.classList.add('open');
    clearTimeout(_gestureHudTimer);
    _gestureHudTimer = setTimeout(() => {
      _gestureHudEl && _gestureHudEl.classList.remove('open');
    }, 1150);
  }

  let _zoomHudEl = null;
  let _zoomHudTimer = null;
  function showZoomHudPill(text) {
    if (!text) return;
    if (!_zoomHudEl) {
      _zoomHudEl = document.createElement('div');
      _zoomHudEl.id = 'sc-zoom-hud';
      document.body.appendChild(_zoomHudEl);
    }
    _zoomHudEl.textContent = text;
    _zoomHudEl.classList.add('open');
    clearTimeout(_zoomHudTimer);
    _zoomHudTimer = setTimeout(() => {
      _zoomHudEl && _zoomHudEl.classList.remove('open');
    }, 950);
  }

  // ==========================================================================
  // 2. SMOOTH CLEAN CANVAS / ZEN MODE (RR · TERRACOTTA SPRING ANIMATION)
  // ==========================================================================
  let _zenFxEl = null;
  let _zenFxTimer = null;
  let _zenRetTimer = null;
  function triggerZenFx(entering) {
    if (!_zenFxEl) {
      _zenFxEl = document.createElement('div');
      _zenFxEl.id = 'sc-zen-fx';
      _zenFxEl.innerHTML = '<div class="sc-zen-ring"></div>';
      document.body.appendChild(_zenFxEl);
    }
    _zenFxEl.classList.remove('enter', 'exit');
    void _zenFxEl.offsetWidth;
    _zenFxEl.classList.add(entering ? 'enter' : 'exit');
    clearTimeout(_zenFxTimer);
    _zenFxTimer = setTimeout(() => {
      _zenFxEl && _zenFxEl.classList.remove('enter', 'exit');
    }, 620);
  }

  function toggleZenSmooth(force) {
    const isZen = document.body.classList.contains('zen-mode');
    const next = typeof force === 'boolean' ? force : !isZen;
    if (next) {
      try { closeRightPropsPopover(); } catch (_) {}
      document.querySelectorAll('#file-dropdown-menu.open, #layer-popover.open, #layout-panel.open, #osnap-menu.open, #polar-menu.open, .lp-flyout-pane.open').forEach(el => el.classList.remove('open'));
      document.body.classList.remove('sc-zen-returning');
      document.body.classList.add('zen-mode');
    } else {
      document.body.classList.remove('zen-mode');
      document.body.classList.add('sc-zen-returning');
      clearTimeout(_zenRetTimer);
      _zenRetTimer = setTimeout(() => document.body.classList.remove('sc-zen-returning'), 620);
    }
    triggerZenFx(next);
    NativeAPI.haptic(next ? 'medium' : 'light');
    showGestureBadge(next ? '✦ Lienzo Limpio · RR para volver' : '✦ Interfaz restaurada');
    if (typeof window.resizeCanvas === 'function') {
      setTimeout(() => { try { window.resizeCanvas(); } catch (_) {} }, 60);
    }
  }

  // ==========================================================================
  // 3. APPLE PRO LIQUID GLASS RADIAL QUICK-WHEEL (#sc-pro-wheel)
  // ==========================================================================
  const WHEEL_ITEMS = [
    { id: 'line',     label: 'Línea',    key: 'L',   svg: '<line x1="4" y1="20" x2="20" y2="4"/>' },
    { id: 'mline',    label: 'Muro ML',  key: 'ML',  svg: '<path d="M4 17L17 4M7 20L20 7"/>' },
    { id: 'rect',     label: 'Rect.',    key: 'REC', svg: '<rect x="4" y="6" width="16" height="12" rx="1.5"/>' },
    { id: 'dim',      label: 'Cota',     key: 'D',   svg: '<line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="7" x2="4" y2="17"/><line x1="20" y1="7" x2="20" y2="17"/>' },
    { id: 'move',     label: 'Mover',    key: 'M',   svg: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3"/>' },
    { id: 'trim',     label: 'Recortar', key: 'TR',  svg: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><line x1="7.5" y1="16" x2="17" y2="5"/><line x1="16.5" y1="16" x2="7" y2="5"/>' },
    { id: 'blocks',   label: 'Bloques',  key: 'B',   svg: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>' },
    { id: '__zen__',  label: 'Zen / Lupa', key: '✦', svg: '<circle cx="11" cy="11" r="6"/><line x1="16" y1="16" x2="21" y2="21"/>' }
  ];

  let _wheelEl = null;
  let _wheelBackdropEl = null;

  function ensureProWheelDom() {
    if (_wheelEl) return;
    _wheelBackdropEl = document.createElement('div');
    _wheelBackdropEl.id = 'sc-pro-wheel-backdrop';
    _wheelBackdropEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      closeProRadialWheel();
    });

    _wheelEl = document.createElement('div');
    _wheelEl.id = 'sc-pro-wheel';
    _wheelEl.setAttribute('role', 'menu');

    const centerBtn = document.createElement('button');
    centerBtn.type = 'button';
    centerBtn.className = 'sc-pw-center';
    centerBtn.innerHTML = '<span>SELEC</span>';
    centerBtn.title = 'Volver a Selección';
    const activateCenter = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      if (!_wheelEl.classList.contains('open')) return;
      NativeAPI.haptic('light');
      closeProRadialWheel();
      if (typeof window.__scSelectTool === 'function') window.__scSelectTool('select');
    };
    centerBtn.addEventListener('pointerdown', activateCenter);
    centerBtn.addEventListener('click', activateCenter);
    _wheelEl.appendChild(centerBtn);

    const radius = 106;
    WHEEL_ITEMS.forEach((item, idx) => {
      const ang = (-Math.PI / 2) + (idx * (Math.PI * 2) / WHEEL_ITEMS.length);
      const px = Math.cos(ang) * radius;
      const py = Math.sin(ang) * radius;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sc-pw-petal';
      btn.style.setProperty('--tx', `${px.toFixed(1)}px`);
      btn.style.setProperty('--ty', `${py.toFixed(1)}px`);
      btn.style.setProperty('--delay', `${idx * 18}ms`);
      btn.innerHTML = `<svg viewBox="0 0 24 24">${item.svg}</svg><span>${item.label}</span>`;
      btn.addEventListener('pointerenter', () => NativeAPI.haptic('selection', 45));
      const activatePetal = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (!_wheelEl.classList.contains('open')) return;
        NativeAPI.haptic('medium');
        closeProRadialWheel();
        if (item.id === '__zen__') {
          NativeAPI.toggleLoupe();
        } else if (item.id === 'blocks') {
          document.getElementById('blocks-modal')?.classList.add('open');
        } else if (typeof window.__scSelectTool === 'function') {
          window.__scSelectTool(item.id);
        }
      };
      btn.addEventListener('pointerdown', activatePetal);
      btn.addEventListener('click', activatePetal);
      _wheelEl.appendChild(btn);
    });

    document.body.appendChild(_wheelBackdropEl);
    document.body.appendChild(_wheelEl);
  }

  function openProRadialWheel(x, y) {
    ensureProWheelDom();
    const vw = window.innerWidth || 1080;
    const vh = window.innerHeight || 810;
    const cx = Math.max(150, Math.min(vw - 150, Number.isFinite(x) ? x : vw / 2));
    const cy = Math.max(150, Math.min(vh - 150, Number.isFinite(y) ? y : vh / 2));
    _wheelEl.style.left = `${cx}px`;
    _wheelEl.style.top = `${cy}px`;
    _wheelBackdropEl.classList.add('open');
    _wheelEl.classList.add('open');
    NativeAPI.haptic('medium');
  }

  function closeProRadialWheel() {
    _wheelBackdropEl && _wheelBackdropEl.classList.remove('open');
    _wheelEl && _wheelEl.classList.remove('open');
  }

  // ==========================================================================
  // 4. PROCREATE QUICK ACTIONS SHEET (3-FINGER SWIPE DOWN)
  // ==========================================================================
  let _quickActionsEl = null;
  function ensureQuickActionsDom() {
    if (_quickActionsEl) return;
    _quickActionsEl = document.createElement('div');
    _quickActionsEl.id = 'sc-quick-actions';
    const actions = [
      { id: 'undo', label: '↶ Deshacer' },
      { id: 'redo', label: '↷ Rehacer' },
      { id: 'copy', label: '⧉ Copiar' },
      { id: 'paste', label: '📋 Pegar' },
      { id: 'wheel', label: '✦ Rueda Pro' },
      { id: 'loupe', label: '◎ Lupa' },
      { id: 'zen', label: '⛶ Zen' }
    ];
    actions.forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sc-qa-btn';
      b.textContent = a.label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        NativeAPI.haptic('light');
        closeQuickActions();
        if (a.id === 'undo' && typeof window.__scRunCmd === 'function') window.__scRunCmd('undo');
        else if (a.id === 'redo' && typeof window.__scRunCmd === 'function') window.__scRunCmd('redo');
        else if (a.id === 'copy') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true }));
        else if (a.id === 'paste') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', ctrlKey: true, bubbles: true }));
        else if (a.id === 'wheel') openProRadialWheel();
        else if (a.id === 'loupe') NativeAPI.toggleLoupe();
        else if (a.id === 'zen') toggleZenSmooth();
      });
      _quickActionsEl.appendChild(b);
    });
    document.body.appendChild(_quickActionsEl);
    document.addEventListener('pointerdown', (e) => {
      if (_quickActionsEl.classList.contains('open') && !_quickActionsEl.contains(e.target)) {
        closeQuickActions();
      }
    }, true);
  }
  function openQuickActions() {
    ensureQuickActionsDom();
    _quickActionsEl.classList.add('open');
    NativeAPI.haptic('medium');
  }
  function closeQuickActions() {
    _quickActionsEl && _quickActionsEl.classList.remove('open');
  }

  // ==========================================================================
  // 5. PRECISION 2.2x LIQUID GLASS MAGNIFIER LOUPE (#sc-loupe)
  // ==========================================================================
  let _loupeWrap = null;
  let _loupeCanvas = null;
  let _loupeCtx = null;
  let _loupeLbl = null;
  let _loupeActive = false;
  let _loupePt = { x: 0, y: 0 };
  let _loupeRaf = 0;

  function ensureLoupeDom() {
    if (_loupeWrap) return;
    _loupeWrap = document.createElement('div');
    _loupeWrap.id = 'sc-loupe';
    _loupeCanvas = document.createElement('canvas');
    _loupeCanvas.width = 288;
    _loupeCanvas.height = 288;
    _loupeCtx = _loupeCanvas.getContext('2d');
    _loupeLbl = document.createElement('div');
    _loupeLbl.className = 'sc-loupe-lbl';
    _loupeWrap.appendChild(_loupeCanvas);
    _loupeWrap.appendChild(_loupeLbl);
    document.body.appendChild(_loupeWrap);
  }

  function renderLoupeFrame() {
    _loupeRaf = 0;
    if (!_loupeActive || !_loupeWrap || !_loupeCtx) return;
    const mainCanvas = document.getElementById('cad-canvas');
    if (!mainCanvas) return;
    const rect = mainCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dprX = mainCanvas.width / rect.width;
    const dprY = mainCanvas.height / rect.height;
    const mag = 2.25;
    const outW = _loupeCanvas.width;
    const outH = _loupeCanvas.height;
    const srcW = (outW / mag) * (dprX / 2);
    const srcH = (outH / mag) * (dprY / 2);
    const cx = (_loupePt.x - rect.left) * dprX;
    const cy = (_loupePt.y - rect.top) * dprY;

    const ctx = _loupeCtx;
    ctx.clearRect(0, 0, outW, outH);
    ctx.fillStyle = '#1a1d24';
    ctx.fillRect(0, 0, outW, outH);
    try {
      ctx.drawImage(mainCanvas, cx - srcW / 2, cy - srcH / 2, srcW, srcH, 0, 0, outW, outH);
    } catch (_) {}

    // Precision architectural reticle inside the glass lens
    const half = outW / 2;
    const hasSnap = Boolean(window.__scGetActiveSnap && window.__scGetActiveSnap());
    ctx.strokeStyle = hasSnap ? 'rgba(74, 222, 128, 0.92)' : 'rgba(224, 141, 105, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(half - 24, half); ctx.lineTo(half - 6, half);
    ctx.moveTo(half + 6, half); ctx.lineTo(half + 24, half);
    ctx.moveTo(half, half - 24); ctx.lineTo(half, half - 6);
    ctx.moveTo(half, half + 6); ctx.lineTo(half, half + 24);
    ctx.stroke();
    if (hasSnap) {
      ctx.beginPath();
      ctx.arc(half, half, 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    const coordEl = document.getElementById('coord-readout');
    if (_loupeLbl && coordEl) {
      _loupeLbl.textContent = (coordEl.textContent || '').replace(/\s+/g, ' ').trim();
    }
    _loupeWrap.classList.toggle('snapped', hasSnap);

    // Position smoothly offset above-left (or flip if near top/left screen edge)
    const vw = window.innerWidth || 1080;
    let lx = _loupePt.x - 168;
    let ly = _loupePt.y - 168;
    if (lx < 16) lx = Math.min(vw - 164, _loupePt.x + 28);
    if (ly < 56) ly = _loupePt.y + 34;
    _loupeWrap.style.transform = `translate3d(${lx.toFixed(0)}px, ${ly.toFixed(0)}px, 0)`;

    _loupeRaf = requestAnimationFrame(renderLoupeFrame);
  }

  function startLoupe(x, y) {
    if (!NativeAPI.loupeEnabled) return;
    ensureLoupeDom();
    _loupePt = { x, y };
    if (!_loupeActive) {
      _loupeActive = true;
      _loupeWrap.classList.add('open');
      if (!_loupeRaf) _loupeRaf = requestAnimationFrame(renderLoupeFrame);
    }
  }
  function moveLoupe(x, y) {
    if (!_loupeActive) return;
    _loupePt = { x, y };
  }
  function stopLoupe() {
    _loupeActive = false;
    if (_loupeRaf) { cancelAnimationFrame(_loupeRaf); _loupeRaf = 0; }
    _loupeWrap && _loupeWrap.classList.remove('open');
  }

  // ==========================================================================
  // 6. PROCREATE-STYLE MULTI-TOUCH GESTURES + TOUCH/PEN LOUPE HOOK
  // ==========================================================================
  function attachTouchAndLoupeListeners() {
    const canvas = document.getElementById('cad-canvas');
    if (!canvas) return;

    // Auto-Loupe when drawing or dragging grips with touch or Apple Pencil
    const LOUPE_TOOLS = new Set(['line', 'polyline', 'mline', 'rect', 'circle', 'arc', 'dim', 'dimchain', 'move', 'copy', 'rotate', 'scale', 'stretch', 'hatch', 'csup', 'predio', 'ampliacion', 'cocup', 'window', 'rasante', 'pendiente', 'nivel', 'ejes']);
    canvas.addEventListener('pointerdown', (e) => {
      if ((e.pointerType === 'touch' || e.pointerType === 'pen') && e.isPrimary) {
        const curTool = typeof window.__scGetTool === 'function' ? window.__scGetTool() : 'select';
        const isDraggingGrip = Boolean(typeof window.__scIsDraggingGrip === 'function' && window.__scIsDraggingGrip());
        if (LOUPE_TOOLS.has(curTool) || isDraggingGrip) {
          startLoupe(e.clientX, e.clientY);
        }
      }
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      if (_loupeActive && (e.pointerType === 'touch' || e.pointerType === 'pen') && e.isPrimary) {
        moveLoupe(e.clientX, e.clientY);
      }
    }, { passive: true });
    window.addEventListener('pointerup', stopLoupe, { passive: true });
    window.addEventListener('pointercancel', stopLoupe, { passive: true });

    // 3-Finger Tap (Redo), 3-Finger Swipe Down (Quick Actions), 4-Finger Tap (Zen Mode)
    let _gState = null;
    canvas.addEventListener('touchstart', (e) => {
      const n = e.touches.length;
      if (n >= 2) stopLoupe();
      if (n >= 3) {
        if (!_gState) {
          const avgY = Array.from(e.touches).reduce((s, t) => s + t.clientY, 0) / n;
          _gState = { maxFingers: n, startTime: performance.now(), startY: avgY, lastY: avgY, maxDelta: 0 };
        } else {
          _gState.maxFingers = Math.max(_gState.maxFingers, n);
        }
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (!_gState || e.touches.length < 3) return;
      const avgY = Array.from(e.touches).reduce((s, t) => s + t.clientY, 0) / e.touches.length;
      _gState.lastY = avgY;
      _gState.maxDelta = Math.max(_gState.maxDelta, Math.abs(avgY - _gState.startY));
    }, { passive: true });

    canvas.addEventListener('touchend', (e) => {
      if (!_gState || e.touches.length > 0) return;
      const gs = _gState;
      _gState = null;
      const dt = performance.now() - gs.startTime;
      const dy = gs.lastY - gs.startY;
      if (gs.maxFingers >= 4 && dt < 550 && gs.maxDelta < 45) {
        toggleZenSmooth();
      } else if (gs.maxFingers === 3 && dy > 75 && dt < 650) {
        openQuickActions();
      } else if (gs.maxFingers === 3 && dt < 420 && gs.maxDelta < 34) {
        if (typeof window.__scRunCmd === 'function') window.__scRunCmd('redo');
        NativeAPI.haptic('light');
        showGestureBadge('↷ Rehacer');
      }
    }, { passive: true });
  }

  // ==========================================================================
  // 7. HANDLE NATIVE SWIFT EVENTS (Apple Pencil Pro Squeeze/Tap & Cmd HUD)
  // ==========================================================================
  window.__scNativeEvent = function (eventName, payload = {}) {
    if (eventName === 'pencilSqueeze') {
      openProRadialWheel(payload.x, payload.y);
      return;
    }
    if (eventName === 'pencilTap') {
      if (typeof window.__scHandlePencilDoubleTap === 'function') {
        const msg = window.__scHandlePencilDoubleTap();
        if (msg) showGestureBadge(msg);
      } else {
        openProRadialWheel();
      }
      return;
    }
    if (eventName === 'keyCommand') {
      const id = payload.id;
      if (id === 'save' && typeof window.saveProjectNow === 'function') {
        window.saveProjectNow({ silent: false, viaShortcut: true });
      } else if (id === 'undo' && typeof window.__scRunCmd === 'function') {
        window.__scRunCmd('undo'); showGestureBadge('↶ Deshacer');
      } else if (id === 'redo' && typeof window.__scRunCmd === 'function') {
        window.__scRunCmd('redo'); showGestureBadge('↷ Rehacer');
      } else if (id === 'zoomExtents' && typeof window.__scRunCmd === 'function') {
        window.__scRunCmd('zoomExtents');
      } else if (id === 'spaceModel') {
        document.querySelector('.space-tab[data-space="model"]')?.click();
      } else if (id === 'space3d') {
        document.querySelector('.space-tab[data-space="model3d"]')?.click();
      } else if (id === 'spaceLayout') {
        document.querySelector('.space-tab[data-space^="layout"]')?.click();
      } else if (id === 'blocks') {
        document.getElementById('blocks-modal')?.classList.add('open');
      } else if (id === 'expediente') {
        document.getElementById('btn-top-expediente')?.click();
      } else if (id === 'cip') {
        document.getElementById('btn-top-cip')?.click();
      } else if (id === 'zen') {
        toggleZenSmooth();
      } else if (id === 'print') {
        if (document.getElementById('ldp-pdf-btn') && document.body.classList.contains('in-layout-mode')) {
          document.getElementById('ldp-pdf-btn').click();
        } else {
          (document.getElementById('btn-file-pdf') || document.getElementById('btn-export-pdf'))?.click();
        }
      }
    }
  };

  // ==========================================================================
  // 8. MINIMALIST PRO UI (ICON-ONLY LEFT RAIL + RIGHT PROPERTIES DOCK + HOVER TOOLTIPS)
  // ==========================================================================
  let _hoverTipEl = null;
  let _rpdDockEl = null;
  let _rpdPopoverEl = null;
  let _rpdActiveKey = '';

  function showFloatingHoverTip(targetEl, label, side = 'right') {
    if (!targetEl || !label) return;
    if (!_hoverTipEl) {
      _hoverTipEl = document.createElement('div');
      _hoverTipEl.id = 'sc-hover-tip';
      document.body.appendChild(_hoverTipEl);
    }
    const r = targetEl.getBoundingClientRect();
    _hoverTipEl.textContent = label;
    _hoverTipEl.dataset.side = side;
    if (side === 'bottom') {
      _hoverTipEl.style.top = `${Math.round(r.bottom + 10)}px`;
      _hoverTipEl.style.left = `${Math.round(r.left + r.width / 2)}px`;
    } else if (side === 'left') {
      _hoverTipEl.style.top = `${Math.round(r.top + r.height / 2)}px`;
      _hoverTipEl.style.left = `${Math.round(r.left - 12)}px`;
    } else {
      _hoverTipEl.style.top = `${Math.round(r.top + r.height / 2)}px`;
      _hoverTipEl.style.left = `${Math.round(r.right + 12)}px`;
    }
    _hoverTipEl.classList.add('open');
  }

  function hideFloatingHoverTip() {
    _hoverTipEl && _hoverTipEl.classList.remove('open');
  }

  function closeRightPropsPopover() {
    _rpdActiveKey = '';
    if (_rpdPopoverEl) _rpdPopoverEl.classList.remove('open');
    document.querySelectorAll('#sc-right-props-dock .rpd-btn.active-pop').forEach(b => b.classList.remove('active-pop'));
  }

  function dispatchControlChange(el, val) {
    if (!el) return;
    el.value = String(val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    syncRightPropsOrb();
  }

  function syncRightPropsOrb() {
    const orb = document.getElementById('rpd-color-orb');
    const pick = document.getElementById('pcp-color-pick');
    if (orb && pick && pick.value) {
      orb.style.background = `radial-gradient(circle at 32% 30%, #ffffff 0%, ${pick.value} 46%, rgba(15,23,42,0.85) 100%)`;
    }
  }

  function openRightPropsPopover(key, btnEl) {
    if (_rpdActiveKey === key && _rpdPopoverEl && _rpdPopoverEl.classList.contains('open')) {
      closeRightPropsPopover();
      return;
    }
    hideFloatingHoverTip();
    closeRightPropsPopover();
    if (!_rpdPopoverEl) {
      _rpdPopoverEl = document.createElement('div');
      _rpdPopoverEl.id = 'sc-rpd-popover';
      document.body.appendChild(_rpdPopoverEl);
    }
    _rpdActiveKey = key;
    btnEl.classList.add('active-pop');
    _rpdPopoverEl.innerHTML = '';

    const titleMap = {
      color: 'Color',
      layer: 'Capa',
      linetype: 'Tipo de línea',
      ltscale: 'Escala de línea',
      lwt: 'Grosor (LWT)',
      transp: 'Transparencia',
      thick: 'Thickness (Altura 3D)'
    };
    const hdr = document.createElement('div');
    hdr.className = 'rpd-pop-hdr';
    hdr.textContent = titleMap[key] || 'Propiedad';
    _rpdPopoverEl.appendChild(hdr);

    const body = document.createElement('div');
    body.className = 'rpd-pop-body';

    if (key === 'color') {
      const modeSel = document.getElementById('pcp-color-mode');
      const pick = document.getElementById('pcp-color-pick');
      const byBtn = document.createElement('button');
      byBtn.type = 'button';
      byBtn.className = 'rpd-opt' + (modeSel && modeSel.value === 'byLayer' ? ' selected' : '');
      byBtn.textContent = 'Por Capa (ByLayer)';
      byBtn.addEventListener('click', () => {
        dispatchControlChange(modeSel, 'byLayer');
        NativeAPI.haptic('selection');
        closeRightPropsPopover();
      });
      body.appendChild(byBtn);

      const swatches = ['#f8fafc', '#38bdf8', '#c9724e', '#4ade80', '#facc15', '#f87171', '#a78bfa', '#fb923c', '#94a3b8', '#22d3ee'];
      const grid = document.createElement('div');
      grid.className = 'rpd-swatch-grid';
      swatches.forEach(hex => {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'rpd-swatch';
        sw.style.background = hex;
        sw.title = hex;
        sw.addEventListener('click', () => {
          if (pick) dispatchControlChange(pick, hex);
          if (modeSel) dispatchControlChange(modeSel, 'custom');
          NativeAPI.haptic('selection');
          closeRightPropsPopover();
        });
        grid.appendChild(sw);
      });
      body.appendChild(grid);

      const custRow = document.createElement('label');
      custRow.className = 'rpd-custom-color';
      custRow.innerHTML = '<span>Color libre…</span>';
      const inp = document.createElement('input');
      inp.type = 'color';
      inp.value = (pick && pick.value) || '#38bdf8';
      inp.addEventListener('input', () => {
        if (pick) dispatchControlChange(pick, inp.value);
        if (modeSel) dispatchControlChange(modeSel, 'custom');
      });
      custRow.appendChild(inp);
      body.appendChild(custRow);
    } else if (key === 'layer' || key === 'linetype' || key === 'lwt' || key === 'transp') {
      const selMap = { layer: 'pcp-layer', linetype: 'pcp-linetype', lwt: 'pcp-lwt', transp: 'pcp-transp' };
      const srcSel = document.getElementById(selMap[key]);
      if (srcSel) {
        Array.from(srcSel.options).forEach(opt => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'rpd-opt' + (srcSel.value === opt.value ? ' selected' : '');
          b.textContent = opt.textContent;
          b.addEventListener('click', () => {
            dispatchControlChange(srcSel, opt.value);
            NativeAPI.haptic('selection');
            closeRightPropsPopover();
          });
          body.appendChild(b);
        });
      }
      if (key === 'layer') {
        const mgr = document.createElement('button');
        mgr.type = 'button';
        mgr.className = 'rpd-opt rpd-opt-accent';
        mgr.textContent = '⚙ Gestionar Capas…';
        mgr.addEventListener('click', () => {
          closeRightPropsPopover();
          document.getElementById('btn-layers')?.click();
        });
        body.appendChild(mgr);
      }
    } else if (key === 'ltscale' || key === 'thick') {
      const srcInp = document.getElementById(key === 'ltscale' ? 'pcp-ltscale' : 'pcp-thick');
      const presets = key === 'ltscale' ? ['0.25', '0.5', '1', '2', '5'] : ['0', '0.15', '2.4', '2.6', '2.8'];
      const pRow = document.createElement('div');
      pRow.className = 'rpd-preset-row';
      presets.forEach(v => {
        const pb = document.createElement('button');
        pb.type = 'button';
        pb.className = 'rpd-preset-btn' + (srcInp && String(srcInp.value) === v ? ' selected' : '');
        pb.textContent = v;
        pb.addEventListener('click', () => {
          dispatchControlChange(srcInp, v);
          NativeAPI.haptic('selection');
          closeRightPropsPopover();
        });
        pRow.appendChild(pb);
      });
      body.appendChild(pRow);

      const numInp = document.createElement('input');
      numInp.type = 'number';
      numInp.className = 'rpd-num-input';
      numInp.step = key === 'ltscale' ? '0.25' : '0.1';
      numInp.min = key === 'ltscale' ? '0.1' : '0';
      numInp.value = (srcInp && srcInp.value) || (key === 'ltscale' ? '1' : '0');
      numInp.addEventListener('change', () => {
        dispatchControlChange(srcInp, numInp.value);
      });
      body.appendChild(numInp);
    }

    _rpdPopoverEl.appendChild(body);
    const br = btnEl.getBoundingClientRect();
    const popH = Math.min(340, _rpdPopoverEl.scrollHeight || 220);
    const topPos = Math.max(58, Math.min((window.innerHeight || 810) - popH - 68, br.top - 10));
    _rpdPopoverEl.style.top = `${Math.round(topPos)}px`;
    _rpdPopoverEl.classList.add('open');
    NativeAPI.haptic('light');
  }

  function buildRightPropsDock() {
    if (document.getElementById('sc-right-props-dock')) return;
    _rpdDockEl = document.createElement('aside');
    _rpdDockEl.id = 'sc-right-props-dock';
    _rpdDockEl.setAttribute('aria-label', 'Propiedades Rápidas');

    const items = [
      {
        id: 'rpd-btn-full', key: 'full', label: 'Propiedades', cls: 'rpd-btn rpd-btn-top',
        svg: '<line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2" fill="currentColor"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="10" cy="17" r="2" fill="currentColor"/>'
      },
      { id: 'rpd-btn-color', key: 'color', label: 'Color', cls: 'rpd-btn', orb: true },
      {
        id: 'rpd-btn-layer', key: 'layer', label: 'Capa', cls: 'rpd-btn',
        svg: '<polygon points="12 3 3 8 12 13 21 8 12 3" fill="rgba(255,255,255,0.16)"/><polyline points="3 12.5 12 17.5 21 12.5"/><polyline points="3 17 12 22 21 17"/>'
      },
      {
        id: 'rpd-btn-linetype', key: 'linetype', label: 'Tipo de línea', cls: 'rpd-btn',
        svg: '<line x1="3" y1="12" x2="7.5" y2="12"/><line x1="10" y1="12" x2="14" y2="12"/><line x1="16.5" y1="12" x2="21" y2="12"/>'
      },
      {
        id: 'rpd-btn-ltscale', key: 'ltscale', label: 'Escala línea', cls: 'rpd-btn',
        svg: '<polyline points="4 19 4 5"/><polyline points="4 19 20 19"/><line x1="8" y1="19" x2="8" y2="15"/><line x1="12" y1="19" x2="12" y2="16.5"/><line x1="16" y1="19" x2="16" y2="15"/><path d="M10 11V6.5L8.5 7.7" stroke-width="1.7"/><line x1="14" y1="12" x2="20" y2="6" stroke-dasharray="2.2 2"/>'
      },
      {
        id: 'rpd-btn-lwt', key: 'lwt', label: 'Grosor', cls: 'rpd-btn',
        svg: '<line x1="4" y1="7" x2="20" y2="7" stroke-width="1.2"/><line x1="4" y1="12" x2="20" y2="12" stroke-width="2.2"/><line x1="4" y1="17.5" x2="20" y2="17.5" stroke-width="3.4"/>'
      },
      {
        id: 'rpd-btn-transp', key: 'transp', label: 'Transparencia', cls: 'rpd-btn',
        svg: '<defs><linearGradient id="scTrG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f8fafc" stop-opacity="0.95"/><stop offset="100%" stop-color="#f8fafc" stop-opacity="0.12"/></linearGradient></defs><rect x="4" y="4" width="16" height="16" rx="3.5" fill="url(#scTrG)"/>'
      },
      {
        id: 'rpd-btn-thick', key: 'thick', label: 'Thickness', cls: 'rpd-btn',
        svg: '<polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5 12 3"/><polyline points="4 7.5 12 12 20 7.5"/><line x1="12" y1="12" x2="12" y2="21"/>'
      },
      {
        id: 'rpd-btn-match', key: 'match', label: 'Igualar Propiedades', cls: 'rpd-btn',
        svg: '<path d="M12 16V4m0 0l-4 4m4-4l4 4"/><path d="M4 17l8 4 8-4"/>'
      }
    ];

    items.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = item.id;
      btn.className = item.cls;
      btn.dataset.scTip = item.label;
      if (item.orb) {
        btn.innerHTML = '<span id="rpd-color-orb" class="rpd-color-orb"></span>';
      } else {
        btn.innerHTML = `<svg viewBox="0 0 24 24">${item.svg}</svg>`;
      }
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') showFloatingHoverTip(btn, item.label, 'left');
      });
      btn.addEventListener('pointerleave', hideFloatingHoverTip);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideFloatingHoverTip();
        if (item.key === 'full') {
          closeRightPropsPopover();
          const pnl = document.getElementById('pc-props-panel');
          if (pnl) {
            const next = !pnl.classList.contains('sc-force-show');
            pnl.classList.toggle('sc-force-show', next);
            pnl.classList.remove('collapsed');
            btn.classList.toggle('active-pop', next);
            NativeAPI.haptic('light');
          }
        } else if (item.key === 'match') {
          closeRightPropsPopover();
          if (typeof window.__scSelectTool === 'function') window.__scSelectTool('match');
          NativeAPI.haptic('medium');
        } else {
          document.getElementById('pc-props-panel')?.classList.remove('sc-force-show');
          document.getElementById('rpd-btn-full')?.classList.remove('active-pop');
          openRightPropsPopover(item.key, btn);
        }
      });
      _rpdDockEl.appendChild(btn);
    });

    document.body.appendChild(_rpdDockEl);
    syncRightPropsOrb();

    // Close right popover on outside tap or Escape
    document.addEventListener('pointerdown', (e) => {
      if (_rpdPopoverEl && _rpdPopoverEl.classList.contains('open') && !_rpdPopoverEl.contains(e.target) && !_rpdDockEl.contains(e.target)) {
        closeRightPropsPopover();
      }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeRightPropsPopover();
        document.getElementById('pc-props-panel')?.classList.remove('sc-force-show');
        document.getElementById('rpd-btn-full')?.classList.remove('active-pop');
      }
    }, true);
  }

  function wireMinimalistLeftRailTooltips() {
    document.querySelectorAll('#left-rail-stack .tool-btn').forEach(btn => {
      if (btn.__scTipWired) return;
      btn.__scTipWired = true;
      const spanTxt = btn.querySelector('span')?.textContent?.trim();
      const rawTitle = btn.getAttribute('title') || '';
      const tipText = spanTxt || rawTitle.split('(')[0].trim() || rawTitle;
      if (tipText) {
        btn.dataset.scTip = tipText;
        btn.dataset.origTitle = rawTitle;
      }
      btn.addEventListener('pointerenter', (e) => {
        if (!document.body.classList.contains('sc-minimal-ui') || e.pointerType === 'touch') return;
        btn.removeAttribute('title');
        showFloatingHoverTip(btn, btn.dataset.scTip || tipText, 'right');
      });
      btn.addEventListener('pointerleave', () => {
        hideFloatingHoverTip();
        if (btn.dataset.origTitle && !document.body.classList.contains('sc-minimal-ui')) {
          btn.setAttribute('title', btn.dataset.origTitle);
        }
      });
      btn.addEventListener('pointerdown', hideFloatingHoverTip);
    });

    // Also wire sleek bottom-anchored hover tooltips on Top Bar icon buttons in Minimalist UI
    const topBarTipMap = {
      'btn-home': 'Inicio',
      'btn-undo': 'Deshacer',
      'btn-redo': 'Rehacer',
      'btn-zoom-prev': 'Vista Anterior',
      'btn-zoom-ext': 'Zoom Extensión',
      'toggle-pc-mode': 'Modo PC / iPad',
      'btn-keypad': 'Keypad',
      'btn-file-menu': 'Archivo',
      'btn-white-paper': 'Fondo Oscuro / Papel',
      'btn-settings': 'Ajustes',
      'btn-zen-mode': 'Lienzo Limpio (RR)'
    };
    Object.entries(topBarTipMap).forEach(([id, label]) => {
      const btn = document.getElementById(id);
      if (!btn || btn.__scTopTipWired) return;
      btn.__scTopTipWired = true;
      btn.dataset.origTitle = btn.getAttribute('title') || label;
      btn.addEventListener('pointerenter', (e) => {
        if (!document.body.classList.contains('sc-minimal-ui') || e.pointerType === 'touch') return;
        btn.removeAttribute('title');
        showFloatingHoverTip(btn, label, 'bottom');
      });
      btn.addEventListener('pointerleave', () => {
        hideFloatingHoverTip();
        if (btn.dataset.origTitle && !document.body.classList.contains('sc-minimal-ui')) {
          btn.setAttribute('title', btn.dataset.origTitle);
        }
      });
      btn.addEventListener('pointerdown', hideFloatingHoverTip);
    });
  }

  function initMinimalistProUI() {
    buildRightPropsDock();
    wireMinimalistLeftRailTooltips();

    // Apply persisted Minimalist UI mode cleanly on boot
    NativeAPI.toggleMinimalUI(NativeAPI.minimalUI, true);

    // Wire Settings checkbox (#set-minimal-ui)
    const chk = document.getElementById('set-minimal-ui');
    if (chk && !chk.__scMinBound) {
      chk.__scMinBound = true;
      chk.checked = NativeAPI.minimalUI;
      chk.addEventListener('change', () => {
        NativeAPI.toggleMinimalUI(Boolean(chk.checked), false);
      });
    }

    // Keep live Color Orb synced with #pcp-color-pick
    const pick = document.getElementById('pcp-color-pick');
    if (pick) {
      pick.addEventListener('input', syncRightPropsOrb);
      pick.addEventListener('change', syncRightPropsOrb);
    }
    setInterval(syncRightPropsOrb, 650);

    // Tactile Terracotta Tap Ripple on UI buttons & Space-Switch Terracotta Wash
    if (!document.__scTerraRippleWired) {
      document.__scTerraRippleWired = true;
      document.addEventListener('pointerdown', (e) => {
        const hit = e.target && e.target.closest && e.target.closest('.tool-btn, .rpd-btn, .top-bar .btn, .bottom-bar .btn, .space-tab, .fdm-tile, .fdm-pill-sm, .fdm-hero, .sc-pw-petal');
        if (!hit) return;
        const rip = document.createElement('span');
        rip.className = 'sc-terra-ripple';
        rip.style.left = `${Math.round(e.clientX)}px`;
        rip.style.top = `${Math.round(e.clientY)}px`;
        document.body.appendChild(rip);
        setTimeout(() => rip.remove(), 500);
        if (hit.classList.contains('space-tab')) {
          document.getElementById('sc-terra-space-wash')?.remove();
          const wash = document.createElement('div');
          wash.id = 'sc-terra-space-wash';
          document.body.appendChild(wash);
          setTimeout(() => wash.remove(), 500);
        }
      }, true);
    }
  }

  // ==========================================================================
  // 9. BOOTSTRAP ON DOM READY (Native Badge, Minimalist UI, AirPrint, OSNAP Haptics)
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    attachTouchAndLoupeListeners();
    initMinimalistProUI();

    // Update Home badge cleanly when running inside the real native .ipa
    if (NativeAPI.isNative()) {
      document.body.classList.add('sc-native-ipad');
      const badge = document.getElementById('home-offline-badge');
      if (badge) {
        badge.textContent = ' iPadOS Pro · Local ✓';
        badge.style.color = '#4ade80';
        badge.style.borderColor = 'rgba(74, 222, 128, 0.42)';
        badge.title = 'App nativa iPadOS · 120Hz ProMotion · Archivos y Plantillas MINVU locales';
      }
      // Ping Swift bridge to confirm connection
      postToSwift('ping', {}, true).then((res) => {
        if (res && res.ok) {
          document.body.dataset.iosVersion = String(res.iosVersion || '');
        }
      });

      // Universal native export interceptor: redirects any <a download href="blob:/data:"> click
      // (Láminas PDF, Formularios MINVU, DXF, SVG, PNG, .cadproj) directly to native iPadOS Share Sheet / AirDrop + Archivos/Exportados!
      if (hasSwiftHandler() && !HTMLAnchorElement.prototype.__scNativeShareHooked) {
        const origAnchorClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          const dl = this.getAttribute('download');
          const href = this.getAttribute('href') || this.href || '';
          if (dl && (href.startsWith('blob:') || href.startsWith('data:'))) {
            const filename = dl;
            (async () => {
              try {
                const resp = await fetch(href);
                const blob = await resp.blob();
                const res = await NativeAPI.shareBlob(blob, filename, true);
                if (!res || !res.ok) origAnchorClick.call(this);
              } catch (_) {
                origAnchorClick.call(this);
              }
            })();
            return;
          }
          return origAnchorClick.call(this);
        };
        HTMLAnchorElement.prototype.__scNativeShareHooked = true;
      }
    }

    // Bind AirPrint button inside Archivo dropdown menu (already rendered cleanly in index.html)
    const airBtn = document.getElementById('btn-native-airprint');
    if (airBtn && !airBtn.__scAirBound) {
      airBtn.__scAirBound = true;
      airBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        airBtn.closest('#file-dropdown-menu, #file-menu-popover, .popover, .apple-popover-menu')?.classList.remove('open');
        if (typeof window.__scTriggerAirPrint === 'function') {
          window.__scTriggerAirPrint();
        } else {
          (document.getElementById('btn-file-pdf') || document.getElementById('btn-export-pdf'))?.click();
        }
      });
    }

    // Subtle haptic feedback on OSNAP lock transitions (120ms poll is zero-cost and never slows render)
    let _lastSnapKey = '';
    setInterval(() => {
      if (!hasSwiftHandler()) return;
      const snap = typeof window.__scGetActiveSnap === 'function' ? window.__scGetActiveSnap() : null;
      const key = snap ? `${snap.type}:${Math.round((snap.x || 0) * 100)},${Math.round((snap.y || 0) * 100)}` : '';
      if (key && key !== _lastSnapKey) {
        NativeAPI.haptic('selection', 65);
      }
      _lastSnapKey = key;
    }, 90);
  });
})();
