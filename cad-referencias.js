/**
 * SOBRECOTA CAD — Módulo REFERENCIAS (Viñeta, Capas DXF, Bloques Dinámicos Modelo & Layout)
 * Zero-dependency offline PWA module. Integrates with window.SOBRECOTA_BRIDGE.
 */
(function () {
  'use strict';

  const SWISS_STACK = '"Swis721 Cn BT", "Swiss 721 Cn BT", "Arial Narrow", "Helvetica Neue Condensed", "Roboto Condensed", sans-serif';

  // AutoCAD text height = Cap Height (~0.72 of CSS/PDF em-size)
  const CAP_TO_EM = 1 / 0.72;

  // Exact calculated text heights extracted directly from ANOTACIONES/REFERENCIAS.dxf
  const DXF_TEXT_MM = {
    vinietaTitle: 4.50,       // 01_PROYECTO (h=4.500 mm)
    vinietaCode: 6.00,        // SS_ARQ_XX_XXX (h=6.000 mm)
    vinietaBrandTop: 3.45,    // FRANCO CARTES (h=3.447 mm)
    vinietaBrandSub: 2.20,    // ARQUITECTO (3.447 * 0.63727 = 2.197 mm)
    vinietaContentHdr: 2.50,  // CONTENIDO DE LÁMINA (h=2.500 mm)
    vinietaField: 2.00,       // Dirección, Comuna, Rol, Propietario, Arquitecto, Contenido, Meta, Notas, Escalas, Archivo (h=2.000 mm)
    foldNumber: 3.00,         // Números de plegado 1, 2, 3, 4 en marco superior e inferior (h=3.000 mm)
    notaTitle: 5.26,          // CONFECCIONADO_POR NOTA: (h=5.257 mm)
    notaSub: 5.00,            // El Presente Proyecto fue confeccionado según : (h=5.000 mm)
    notaBody: 3.50,           // TEXTO_LEVANTAMIENTO (h=3.500 mm)
    planTitle: 5.50,          // TIPO_DE_PLANO_DOSLINEAS (h=5.500 mm)
    planScaleNorth: 3.00,     // Escala 1:50 con Norte (h=3.000 mm)
    planScaleNoNorth: 2.50,   // ESCALA 1:50 sin Norte (h=2.500 mm)
    occText: 2.01,            // Tablas Carga de Ocupación & Diferencia (h=2.014 mm)
    modTitle: 5.50,           // MODIFICACIONES título (h=5.500 mm)
    modItem: 3.00,            // MODIFICACIONES ítems (h=3.000 mm)
    // Model Space (DXF drawn in cm at 1:50 -> meters in SOBRECOTA)
    sectionLabelM: 0.20,      // SIMBOLOGÍA CORTE _LÍNEA_DE_CORTE (20.0 cm = 0.20 m -> 4.00 mm a 1:50)
    textLineM: 0.10,          // Línea de Edificación según C.I.P. (10.0 cm = 0.10 m -> 2.00 mm a 1:50)
    dimTextM: 0.125           // DIMSTYLE ARQUI-50 DIMTXT (12.5 cm = 0.125 m -> 2.50 mm a 1:50)
  };

  // Exact 26 layers extracted from ANOTACIONES/REFERENCIAS.dxf
  const REF_LAYERS = [
    { id: '0', name: '0', color: '#ffffff', linetype: 'continuous', printWeightMm: 0.25, plot: true },
    { id: 'ref_defpoints', name: 'Defpoints', color: '#94a3b8', linetype: 'continuous', printWeightMm: 0.13, plot: false },
    { id: 'ref_arq_01', name: 'ARQ_0.1', color: '#9ca3af', linetype: 'continuous', printWeightMm: 0.09, plot: true },
    { id: 'ref_arq_015', name: 'ARQ_0.15', color: '#6b7280', linetype: 'continuous', printWeightMm: 0.15, plot: true },
    { id: 'ref_arq_02', name: 'ARQ_0.2', color: '#ef4444', linetype: 'continuous', printWeightMm: 0.20, plot: true },
    { id: 'ref_arq_03', name: 'ARQ_0.3', color: '#facc15', linetype: 'continuous', printWeightMm: 0.30, plot: true },
    { id: 'ref_arq_04', name: 'ARQ_0.4', color: '#22c55e', linetype: 'continuous', printWeightMm: 0.40, plot: true },
    { id: 'ref_arq_05', name: 'ARQ_0.5', color: '#06b6d4', linetype: 'continuous', printWeightMm: 0.50, plot: true },
    { id: 'ref_arq_07', name: 'ARQ_0.7', color: '#3b82f6', linetype: 'continuous', printWeightMm: 0.70, plot: true },
    { id: 'ref_arq_08', name: 'ARQ_0.8', color: '#ec4899', linetype: 'continuous', printWeightMm: 0.80, plot: true },
    { id: 'ref_arq_textos', name: 'ARQ_TEXTOS', color: '#facc15', linetype: 'continuous', printWeightMm: 0.25, plot: true },
    { id: 'ref_arq_titulos', name: 'ARQ_TITULOS', color: '#3b82f6', linetype: 'continuous', printWeightMm: 0.50, plot: true },
    { id: 'ref_arq_cotas', name: 'ARQ_COTAS', color: '#ef4444', linetype: 'continuous', printWeightMm: 0.09, plot: true },
    { id: 'ref_arq_puertas', name: 'ARQ_PUERTAS', color: '#94a3b8', linetype: 'continuous', printWeightMm: 0.20, plot: true },
    { id: 'ref_arq_ventanas', name: 'ARQ_VENTANAS', color: '#facc15', linetype: 'continuous', printWeightMm: 0.20, plot: true },
    { id: 'ref_arq_artefactos', name: 'ARQ_ARTEFACTOS', color: '#ef4444', linetype: 'continuous', printWeightMm: 0.20, plot: true },
    { id: 'ref_arq_muros_exist', name: 'ARQ_MUROS_EXISTENTE', color: '#22c55e', linetype: 'continuous', printWeightMm: 0.60, plot: true },
    { id: 'ref_arq_muros_p166', name: 'ARQ_MUROS_EXISTENTE_PERMISO_166', color: '#22c55e', linetype: 'continuous', printWeightMm: 0.40, plot: true },
    { id: 'ref_arq_achurado', name: 'ARQ_ACHURADO_SUP_EXISTENTE', color: '#9ca3af', linetype: 'continuous', printWeightMm: 0.13, plot: true },
    { id: 'ref_arq_deslindes', name: 'ARQ_DESLINDES', color: '#22c55e', linetype: 'dashdot', printWeightMm: 0.30, plot: true },
    { id: 'ref_arq_dib_fig', name: 'ARQ_DIBUJO Y FIGURAS', color: '#9ca3af', linetype: 'continuous', printWeightMm: 0.13, plot: true },
    { id: 'ref_arq_dib_amp', name: 'ARQ_Dibujo & Figuras', color: '#9ca3af', linetype: 'continuous', printWeightMm: 0.13, plot: true },
    { id: 'ref_arq_sombras', name: 'ARQ_SOMBRAS', color: '#9ca3af', linetype: 'continuous', printWeightMm: 0.13, plot: true },
    { id: 'ref_color1_logo', name: 'Color 1 Logo', color: '#0b42f4', linetype: 'continuous', printWeightMm: 0.09, plot: true },
    { id: 'ref_linea_ref', name: '_LINEA DE REFERENCIA', color: '#c084fc', linetype: 'continuous', printWeightMm: 0.09, plot: true },
    { id: 'ref_vista', name: 'VISTA', color: '#ec4899', linetype: 'continuous', printWeightMm: 0.13, plot: true }
  ];

  // Exact 4 project text styles from REFERENCIAS (image20.png) with DXF-calibrated heights (1:50)
  const REF_TEXT_STYLES = [
    { name: '_TIPOGRAFÍA PROYECTO', font: 'Swis721 Cn BT', height: 0.10, widthFactor: 1.0, oblique: 0, bold: false, italic: false, annotative: false, paperHeightMm: 2.0, annotScale: 50 },
    { name: '_TIPOGRAFÍA PROYECTO CURSIVA', font: 'Swis721 Cn BT', height: 0.125, widthFactor: 1.0, oblique: 0, bold: false, italic: true, annotative: false, paperHeightMm: 2.5, annotScale: 50 },
    { name: '_TIPOGRAFÍA PROYECTO NEGRITA', font: 'Swis721 Cn BT', height: 0.15, widthFactor: 1.0, oblique: 0, bold: true, italic: false, annotative: false, paperHeightMm: 3.0, annotScale: 50 },
    { name: '_TIPOGRAFÍA PROYECTO NEGRITA CURSIVA', font: 'Swis721 Cn BT', height: 0.275, widthFactor: 1.0, oblique: 0, bold: true, italic: true, annotative: false, paperHeightMm: 5.5, annotScale: 50 }
  ];

  function bridge() {
    return window.SOBRECOTA_BRIDGE || null;
  }

  function ensureRefLayer(nameOrId) {
    const B = bridge();
    if (!B || !B.state) return '0';
    const target = String(nameOrId || '0').toLowerCase();
    const existing = B.state.layers.find(l => l.id.toLowerCase() === target || l.name.toLowerCase() === target);
    if (existing) return existing.id;
    const def = REF_LAYERS.find(l => l.id.toLowerCase() === target || l.name.toLowerCase() === target);
    if (def) {
      const lwPx = Math.max(0.9, Math.min(3.4, def.printWeightMm * 4.5));
      B.state.layers.push({
        id: def.id, name: def.name, color: def.color, visible: true, locked: false, frozen: false,
        lineWidth: lwPx, printWeightMm: def.printWeightMm, linetype: def.linetype, opacity: 1.0, plot: def.plot
      });
      if (typeof B.renderLayers === 'function') B.renderLayers();
      return def.id;
    }
    return B.state.activeLayerId || '0';
  }

  function importAllRefLayers() {
    const B = bridge();
    if (!B || !B.state) return 0;
    let added = 0;
    for (const def of REF_LAYERS) {
      const exists = B.state.layers.some(l => l.name.toLowerCase() === def.name.toLowerCase() || l.id === def.id);
      if (!exists) {
        const lwPx = Math.max(0.9, Math.min(3.4, def.printWeightMm * 4.5));
        B.state.layers.push({
          id: def.id, name: def.name, color: def.color, visible: true, locked: false, frozen: false,
          lineWidth: lwPx, printWeightMm: def.printWeightMm, linetype: def.linetype, opacity: 1.0, plot: def.plot
        });
        added++;
      }
    }
    ensureRefTextStyles();
    if (typeof B.renderLayers === 'function') B.renderLayers();
    if (typeof B.autoSave === 'function') B.autoSave();
    if (typeof B.render === 'function') B.render();
    if (typeof B.showToast === 'function') {
      B.showToast(added > 0 ? `${added} capas REFERENCIAS (DXF) + estilos Swis721 cargados` : 'Todas las capas REFERENCIAS (DXF) ya están cargadas');
    }
    return added;
  }

  function ensureRefTextStyles() {
    const B = bridge();
    if (!B || !B.state) return;
    if (!Array.isArray(B.state.textStyles)) B.state.textStyles = [];
    for (const st of REF_TEXT_STYLES) {
      if (!B.state.textStyles.some(x => x.name === st.name)) {
        B.state.textStyles.push({ ...st });
      }
    }
  }

  function pdfEsc(str) {
    const B = bridge();
    if (B && typeof B.pdfEscapeText === 'function') return B.pdfEscapeText(str);
    const s = String(str || '');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], code = s.charCodeAt(i);
      if (ch === '(' || ch === ')' || ch === '\\') out += '\\' + ch;
      else if (code >= 32 && code <= 126) out += ch;
      else if (code >= 160 && code <= 255) out += '\\' + code.toString(8).padStart(3, '0');
      else if (code === 0x2212) out += '-';
      else out += ' ';
    }
    return out;
  }

  function pdfSwissText(ops, str, xPt, yPt, fPt, opts = {}) {
    const B = bridge();
    if (B && typeof B.pdfEmitText === 'function') {
      return B.pdfEmitText(ops, str, xPt, yPt, fPt, Object.assign({ font: 'Swis721 Cn BT' }, opts));
    }
    const ref = opts.bold ? (opts.italic ? '/F4' : '/F2') : (opts.italic ? '/F3' : '/F1');
    ops.push(`BT ${ref} ${fPt.toFixed(2)} Tf ${xPt.toFixed(2)} ${yPt.toFixed(2)} Td (${pdfEsc(str)}) Tj ET`);
    return 0;
  }

  function pdfSwissWrap(text, maxWidthPt, fPt, opts = {}) {
    const B = bridge();
    if (B && typeof B.pdfWrapTextLines === 'function') {
      return B.pdfWrapTextLines(text, maxWidthPt, fPt, Object.assign({ font: 'Swis721 Cn BT' }, opts));
    }
    return String(text || '').split(/\r?\n/);
  }

  function pdfSwissMeasure(str, fPt, opts = {}) {
    const B = bridge();
    if (B && typeof B.pdfMeasureTextPt === 'function') {
      return B.pdfMeasureTextPt(str, fPt, Object.assign({ font: 'Swis721 Cn BT' }, opts));
    }
    return String(str || '').length * fPt * 0.45;
  }

  function hexToPdfRgb(hex) {
    const h = String(hex || '#0f172a').replace('#', '');
    if (h.length !== 6) return '0.06 0.09 0.16';
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
  }

  function wrapCanvasText(ctx, text, maxW) {
    const rawParas = String(text || '').split(/\r?\n/);
    const out = [];
    for (const para of rawParas) {
      if (!para.trim()) { out.push(''); continue; }
      const words = para.split(/\s+/);
      let line = '';
      for (const w of words) {
        const test = line ? (line + ' ' + w) : w;
        if (line && maxW > 10 && ctx.measureText(test).width > maxW) {
          out.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) out.push(line);
    }
    return out;
  }

  // =========================================================================
  // 1. FRANCO'S ARCHITECTURAL VIÑETA + MARCO & LÍNEAS GUÍA DE PLEGADO (DXF A1)
  // =========================================================================
  const FRAME_MARGINS_MM = { left: 34.0, right: 14.0, top: 14.0, bottom: 14.0 };

  function getSheetFrameGuides(wMm, hMm) {
    // Exact DXF coordinates normalized to sheet (0,0)-(wMm,hMm)
    const m = (wMm >= 420 && hMm >= 297) ? FRAME_MARGINS_MM : { left: 20.0, right: 10.0, top: 10.0, bottom: 10.0 };
    const inner = { x0: m.left, y0: m.top, x1: wMm - m.right, y1: hMm - m.bottom };
    // Top & bottom folding ticks: first at 194 mm from right, then every 190 mm while > left + 10 mm
    const foldXs = [];
    for (let dx = 194.0; wMm - dx > m.left + 12.0; dx += 190.0) {
      foldXs.push(wMm - dx);
    }
    // Panel numbers 1, 2, 3, 4... from right to left (centered in each fold panel)
    const edges = [wMm, ...foldXs, 0];
    const foldNums = [];
    for (let i = 0; i < edges.length - 1; i++) {
      const rEdge = edges[i], lEdge = edges[i + 1];
      if (rEdge - lEdge < 45) continue;
      const cx = (i === 0) ? (wMm - 104.37) : ((rEdge + lEdge) / 2);
      foldNums.push({ num: String(i + 1), x: cx });
    }
    // Left binding fold lines: 297.0 mm from bottom (A4 height, with + crossbar at x=19mm) & 148.5 mm from bottom (half A4)
    const leftFolds = [];
    if (hMm > 320) leftFolds.push({ y: hMm - 297.0, hasCross: true });
    if (hMm > 200) leftFolds.push({ y: hMm - 148.5, hasCross: false });
    return { m, inner, foldXs, foldNums, leftFolds };
  }

  function ensureFrancoTitleblock(cfg, wMm, hMm) {
    const B = bridge();
    const st = B ? B.state : {};
    const m = (wMm >= 420 && hMm >= 297) ? FRAME_MARGINS_MM : { left: 20.0, right: 10.0, top: 10.0, bottom: 10.0 };
    if (!cfg.titleblock || typeof cfg.titleblock !== 'object' || (cfg.titleblock.style !== 'franco_v1' && cfg.titleblock.style !== 'franco_v2')) {
      const prev = (cfg.titleblock && typeof cfg.titleblock === 'object') ? cfg.titleblock : {};
      const owners = Array.isArray(prev.owners) && prev.owners.length
        ? prev.owners
        : [{ name: prev.owner || st.projectMeta?.owner || 'NOMBRE PROPIETARIO', rut: prev.ownerRut || '12.345.678-9', role: 'PROPIETARIO' }];
      const tbW = 100;
      const tbH = computeVinietaHeightMm(owners.length);
      cfg.titleblock = {
        style: 'franco_v2',
        enabled: prev.enabled !== false,
        showFrameGuides: prev.showFrameGuides !== false,
        fullBleed: true,
        wMm: tbW,
        hMm: tbH,
        xMm: Math.max(0, wMm - m.right - tbW),
        yMm: Math.max(0, hMm - m.bottom - tbH),
        project: prev.project || 'Habilitación comercial / Proyecto de Arquitectura',
        projectAlign: prev.projectAlign || 'center',
        projectBold: prev.projectBold !== false,
        projectSizeMm: prev.projectSizeMm || DXF_TEXT_MM.vinietaTitle,
        address: prev.address || st.projectMeta?.address || 'DIRECCIÓN DEL PROYECTO',
        comuna: prev.comuna || st.projectMeta?.comuna || 'CONCEPCIÓN',
        rolAvaluo: prev.rolAvaluo || '0000-00',
        owners,
        architect: prev.architect || st.projectMeta?.architect || 'FRANCO CARTES MARTÍNEZ',
        architectRut: prev.architectRut || '20.516.434-0',
        brandTop: prev.brandTop || 'FRANCO CARTES',
        brandSub: prev.brandSub || 'ARQUITECTO',
        sheetContent: prev.sheetContent || '- Planta de Arquitectura\n- Elevaciones y Cortes\n- Cuadro de Superficies y Carga de Ocupación',
        projectType: prev.projectType || (() => {
          const pt = st && st.projectMeta && st.projectMeta.permitType;
          if (pt === '1-1.3') return 'AMPLIACIÓN VIVIENDA SOCIAL · ART. 5.1.4 2A';
          if (pt === '1-1.2') return 'OBRA MENOR · MODIFICACIÓN SIN ESTRUCTURA';
          return 'PROYECTO DE ARQUITECTURA';
        })(),
        collaborator: prev.collaborator || '-',
        revision: prev.revision || 'REV 01',
        date: prev.date || '{FECHA}',
        sheetNo: prev.sheetNo || '',
        sheetTotal: prev.sheetTotal || '',
        sheetCode: prev.sheetCode || (() => {
          const layoutsObj = (st && st.layouts) || {};
          const keys = Object.keys(layoutsObj);
          const pos = keys.findIndex(k => layoutsObj[k] === cfg || k === cfg.id);
          return `ARQ-${String(pos >= 0 ? pos + 1 : Math.max(1, keys.length)).padStart(2, '0')}`;
        })(),
        generalNotes: prev.generalNotes || (() => {
          const pu = (st && st.projectUnit) || 'm';
          const dMode = (st && st.draftingPrefs && st.draftingPrefs.dimUnitMode) || 'auto';
          if (pu === 'cm') return (dMode === 'cm_to_m') ? 'Dibujo en cm · Cotas en metros. Verificar medidas en obra.' : 'Cotas en centímetros. Verificar medidas en obra antes de ejecutar.';
          if (pu === 'mm') return (dMode === 'mm_to_m') ? 'Dibujo en mm · Cotas en metros. Verificar medidas en obra.' : 'Cotas en milímetros. Verificar medidas en obra antes de ejecutar.';
          return 'Cotas en metros. Verificar medidas en obra antes de ejecutar.';
        })(),
        scalesText: prev.scalesText || 'ESCALAS LAS INDICADAS',
        fileName: prev.fileName || '{ARCHIVO}',
        scale: prev.scale || '{ESCALA}',
        sheetName: prev.sheetName || cfg.title || '{NOMBRE_LAYOUT}'
      };
    } else {
      const tb = cfg.titleblock;
      if (!Array.isArray(tb.owners) || tb.owners.length === 0) {
        tb.owners = [{ name: tb.owner || 'NOMBRE PROPIETARIO', rut: '', role: 'PROPIETARIO' }];
      }
      if (tb.style === 'franco_v1') {
        // Migrate cleanly to franco_v2: enable NCh folding frame & anchor Viñeta flush to inner frame bottom-right
        tb.style = 'franco_v2';
        tb.showFrameGuides = true;
        tb.wMm = tb.wMm || 100;
        tb.hMm = computeVinietaHeightMm(tb.owners.length);
        tb.xMm = Math.max(0, wMm - m.right - tb.wMm);
        tb.yMm = Math.max(0, hMm - m.bottom - tb.hMm);
      } else {
        if (tb.showFrameGuides === undefined) tb.showFrameGuides = true;
        const expectedH = computeVinietaHeightMm(tb.owners.length);
        if (Math.abs((tb.hMm || expectedH) - expectedH) > 0.5) {
          const oldBottom = (tb.yMm || 0) + (tb.hMm || expectedH);
          tb.hMm = expectedH;
          tb.yMm = Math.max(0, oldBottom - expectedH);
        }
      }
      if (!tb.wMm || tb.wMm < 60) tb.wMm = 100;
    }
    return cfg.titleblock;
  }

  function computeVinietaHeightMm(ownerCount) {
    const n = Math.max(1, ownerCount || 1);
    // Exact DXF proportions: base 1-owner = 262.5 mm; each extra owner adds 34.0 mm upward
    return +(262.5 + (n - 1) * 34.0).toFixed(1);
  }

  function resolveVinietaText(str, cfg, activeVp) {
    const B = bridge();
    const st = B ? B.state : {};
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const dStr = `${dd}-${mm}-${yyyy}`;
    const keys = Object.keys(st.layouts || {});
    const idx = Math.max(1, keys.indexOf(cfg.id || st.activeSpace) + 1);
    const total = Math.max(1, keys.length);
    const numStr = (cfg.titleblock && cfg.titleblock.sheetNo) ? cfg.titleblock.sheetNo : String(idx).padStart(2, '0');
    const totStr = (cfg.titleblock && cfg.titleblock.sheetTotal) ? cfg.titleblock.sheetTotal : String(total).padStart(2, '0');
    const sc = activeVp ? `1:${activeVp.scale || 50}` : `1:${cfg.scale || 50}`;
    const projFile = (st.currentProjectName || 'PROYECTO_SOBRECOTA').replace(/\.cadproj$/i, '') + '.cadproj';
    const dims = B && B.getLayoutPaperDims ? B.getLayoutPaperDims(cfg) : { wMm: 841, hMm: 594 };
    const fmtStr = `${cfg.paper || 'A1'} (${Math.round(dims.wMm)}×${Math.round(dims.hMm)} mm)`;
    return String(str || '')
      .replace(/\{NOMBRE_PROYECTO\}/g, st.projectMeta?.project || st.currentProjectName || 'PROYECTO')
      .replace(/\{NOMBRE_LAYOUT\}/g, cfg.name || 'LÁMINA')
      .replace(/\{NUMERO_LAMINA\}/g, numStr)
      .replace(/\{TOTAL_LAMINAS\}/g, totStr)
      .replace(/\{FECHA\}/g, dStr)
      .replace(/\{ESCALA\}/g, sc)
      .replace(/\{ARCHIVO\}/g, projFile)
      .replace(/\{FORMATO\}/g, fmtStr);
  }

  function getVinietaLayoutRows(tb) {
    // Returns top-down mm sections scaled to tb.wMm / tb.hMm
    const nOwners = Math.max(1, (tb.owners || []).length);
    const baseH = computeVinietaHeightMm(nOwners);
    const sy = (tb.hMm || baseH) / baseH;
    const rows = [
      { key: 'project', h: 44.3 * sy },
      { key: 'location', h: 13.2 * sy }
    ];
    for (let i = 0; i < nOwners; i++) {
      rows.push({ key: 'owner', ownerIdx: i, h: (i === 0 ? 39.9 : 34.0) * sy });
    }
    rows.push(
      { key: 'architect', h: 35.0 * sy },
      { key: 'brand', h: 32.1 * sy },
      { key: 'content_hdr', h: 8.0 * sy },
      { key: 'content_body', h: 35.4 * sy },
      { key: 'meta_proj', h: 4.6 * sy },
      { key: 'meta_colab', h: 4.6 * sy },
      { key: 'meta_rev', h: 4.6 * sy },
      { key: 'meta_date', h: 4.6 * sy },
      { key: 'meta_sheet', h: 5.7 * sy },
      { key: 'code_notes', h: 19.0 * sy },
      { key: 'scales', h: 5.8 * sy },
      { key: 'file', h: 5.7 * sy }
    );
    let y = 0;
    for (const r of rows) { r.y0 = y; r.y1 = y + r.h; y = r.y1; }
    return { rows, sy };
  }

  function renderSheetFrameGuidesCanvas(ctx, wMm, hMm, sx, sy, pxPerMm) {
    const g = getSheetFrameGuides(wMm, hMm);
    const sxMm = (mm) => sx + mm * pxPerMm;
    const syMm = (mm) => sy + mm * pxPerMm;
    ctx.save();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';

    // 1. Outer sheet boundary frame (ARQ_0.15 — exact A1/sheet perimeter)
    ctx.lineWidth = Math.max(0.6, 0.15 * pxPerMm);
    ctx.strokeRect(sxMm(0), syMm(0), wMm * pxPerMm, hMm * pxPerMm);

    // 2. Inner bold drawing frame (ARQ_0.7 — 34mm left binding, 14mm top/right/bottom)
    ctx.lineWidth = Math.max(1.15, 0.70 * pxPerMm);
    ctx.strokeRect(sxMm(g.inner.x0), syMm(g.inner.y0), (g.inner.x1 - g.inner.x0) * pxPerMm, (g.inner.y1 - g.inner.y0) * pxPerMm);

    // 3. Four corner L-crop marks (5mm inset, 10mm legs — exact DXF)
    ctx.lineWidth = Math.max(0.7, 0.25 * pxPerMm);
    const ins = 5.0, leg = 10.0;
    const corners = [
      [[ins + leg, ins], [ins, ins], [ins, ins + leg]],
      [[wMm - ins - leg, ins], [wMm - ins, ins], [wMm - ins, ins + leg]],
      [[wMm - ins - leg, hMm - ins], [wMm - ins, hMm - ins], [wMm - ins, hMm - ins - leg]],
      [[ins + leg, hMm - ins], [ins, hMm - ins], [ins, hMm - ins - leg]]
    ];
    ctx.beginPath();
    for (const [a, b, c] of corners) {
      ctx.moveTo(sxMm(a[0]), syMm(a[1]));
      ctx.lineTo(sxMm(b[0]), syMm(b[1]));
      ctx.lineTo(sxMm(c[0]), syMm(c[1]));
    }
    ctx.stroke();

    // 4. Top & bottom folding cross-ticks (ARQ_0.3 — 10mm vertical tick + 3.5mm horizontal crossbar)
    ctx.lineWidth = Math.max(0.75, 0.30 * pxPerMm);
    const tTop0 = Math.max(4.0, g.m.top - 10.0), tTop1 = g.m.top, tTopMid = (tTop0 + tTop1) / 2;
    const tBot0 = hMm - g.m.bottom, tBot1 = Math.min(hMm - 4.0, tBot0 + 10.0), tBotMid = (tBot0 + tBot1) / 2;
    ctx.beginPath();
    for (const fx of g.foldXs) {
      // Top cross-tick
      ctx.moveTo(sxMm(fx), syMm(tTop0)); ctx.lineTo(sxMm(fx), syMm(tTop1));
      ctx.moveTo(sxMm(fx - 1.75), syMm(tTopMid)); ctx.lineTo(sxMm(fx + 1.75), syMm(tTopMid));
      // Bottom cross-tick
      ctx.moveTo(sxMm(fx), syMm(tBot0)); ctx.lineTo(sxMm(fx), syMm(tBot1));
      ctx.moveTo(sxMm(fx - 1.75), syMm(tBotMid)); ctx.lineTo(sxMm(fx + 1.75), syMm(tBotMid));
    }
    // 5. Left binding folding marks (297mm & 148.5mm from bottom, 30mm long)
    const lx0 = Math.max(4.0, g.m.left - 30.0), lx1 = g.m.left, lxMid = (lx0 + lx1) / 2;
    for (const lf of g.leftFolds) {
      ctx.moveTo(sxMm(lx0), syMm(lf.y)); ctx.lineTo(sxMm(lx1), syMm(lf.y));
      if (lf.hasCross) {
        ctx.moveTo(sxMm(lxMid), syMm(lf.y - 1.75)); ctx.lineTo(sxMm(lxMid), syMm(lf.y + 1.75));
      }
    }
    ctx.stroke();

    // 6. Top & bottom fold panel numbers (1, 2, 3, 4 — exact DXF h = 3.00 mm)
    const fNum = Math.max(0.8, DXF_TEXT_MM.foldNumber * CAP_TO_EM * pxPerMm);
    ctx.font = `400 ${fNum}px ${SWISS_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const fn of g.foldNums) {
      ctx.fillText(fn.num, sxMm(fn.x), syMm(tTopMid));
      ctx.fillText(fn.num, sxMm(fn.x), syMm(tBotMid));
    }
    ctx.restore();
  }

  function emitSheetFrameGuidesPDF(ops, wMm, hMm, ptH, MM2PT) {
    const g = getSheetFrameGuides(wMm, hMm);
    const px = (mm) => +(mm * MM2PT).toFixed(2);
    const py = (mm) => +(ptH - mm * MM2PT).toFixed(2);
    ops.push('q 0 0 0 RG 0 0 0 rg [] 0 d');
    // Outer sheet edge (0.15 mm)
    ops.push(`${(0.15 * MM2PT).toFixed(2)} w 0 0 ${(wMm * MM2PT).toFixed(2)} ${(hMm * MM2PT).toFixed(2)} re S`);
    // Inner drawing frame (0.70 mm)
    ops.push(`${(0.70 * MM2PT).toFixed(2)} w ${px(g.inner.x0)} ${py(g.inner.y1)} ${((g.inner.x1 - g.inner.x0) * MM2PT).toFixed(2)} ${((g.inner.y1 - g.inner.y0) * MM2PT).toFixed(2)} re S`);
    // Corner L-marks (0.25 mm)
    ops.push(`${(0.25 * MM2PT).toFixed(2)} w`);
    const ins = 5.0, leg = 10.0;
    const corners = [
      [[ins + leg, ins], [ins, ins], [ins, ins + leg]],
      [[wMm - ins - leg, ins], [wMm - ins, ins], [wMm - ins, ins + leg]],
      [[wMm - ins - leg, hMm - ins], [wMm - ins, hMm - ins], [wMm - ins, hMm - ins - leg]],
      [[ins + leg, hMm - ins], [ins, hMm - ins], [ins, hMm - ins - leg]]
    ];
    for (const [a, b, c] of corners) {
      ops.push(`${px(a[0])} ${py(a[1])} m ${px(b[0])} ${py(b[1])} l ${px(c[0])} ${py(c[1])} l S`);
    }
    // Folding cross-ticks (0.30 mm)
    ops.push(`${(0.30 * MM2PT).toFixed(2)} w`);
    const tTop0 = Math.max(4.0, g.m.top - 10.0), tTop1 = g.m.top, tTopMid = (tTop0 + tTop1) / 2;
    const tBot0 = hMm - g.m.bottom, tBot1 = Math.min(hMm - 4.0, tBot0 + 10.0), tBotMid = (tBot0 + tBot1) / 2;
    for (const fx of g.foldXs) {
      ops.push(`${px(fx)} ${py(tTop0)} m ${px(fx)} ${py(tTop1)} l ${px(fx - 1.75)} ${py(tTopMid)} m ${px(fx + 1.75)} ${py(tTopMid)} l S`);
      ops.push(`${px(fx)} ${py(tBot0)} m ${px(fx)} ${py(tBot1)} l ${px(fx - 1.75)} ${py(tBotMid)} m ${px(fx + 1.75)} ${py(tBotMid)} l S`);
    }
    const lx0 = Math.max(4.0, g.m.left - 30.0), lx1 = g.m.left, lxMid = (lx0 + lx1) / 2;
    for (const lf of g.leftFolds) {
      ops.push(`${px(lx0)} ${py(lf.y)} m ${px(lx1)} ${py(lf.y)} l S`);
      if (lf.hasCross) ops.push(`${px(lxMid)} ${py(lf.y - 1.75)} m ${px(lxMid)} ${py(lf.y + 1.75)} l S`);
    }
    // Panel numbers 1, 2, 3, 4 (exact DXF h = 3.00 mm, centered Swis721 Cn BT)
    const fNumPt = +(DXF_TEXT_MM.foldNumber * CAP_TO_EM * MM2PT).toFixed(2);
    for (const fn of g.foldNums) {
      pdfSwissText(ops, String(fn.num), px(fn.x), py(tTopMid), fNumPt, { align: 'center', vAlign: 'middle' });
      pdfSwissText(ops, String(fn.num), px(fn.x), py(tBotMid), fNumPt, { align: 'center', vAlign: 'middle' });
    }
    ops.push('Q');
  }

  function renderFrancoTitleblockCanvas(ctx, cfg, activeVp, sx, sy, pxPerMm) {
    const B = bridge();
    const dims = B && B.getLayoutPaperDims ? B.getLayoutPaperDims(cfg) : { wMm: 841, hMm: 594 };
    const tb = ensureFrancoTitleblock(cfg, dims.wMm, dims.hMm);
    if (!tb.enabled) return;

    const x0 = sx + tb.xMm * pxPerMm;
    const y0 = sy + tb.yMm * pxPerMm;
    const W = tb.wMm * pxPerMm;
    const H = tb.hMm * pxPerMm;
    const { rows, sy: scaleY } = getVinietaLayoutRows(tb);
    const sxFactor = tb.wMm / 100;
    // Exact DXF Cap-Height -> Canvas em-size (so capital letters measure exact mm from REFERENCIAS.dxf!)
    const fs = (mm) => Math.max(0.5, mm * CAP_TO_EM * Math.min(sxFactor, scaleY) * pxPerMm);
    const px = (mm) => x0 + mm * sxFactor * pxPerMm;
    const py = (mm) => y0 + mm * pxPerMm;
    const wMmPx = (mm) => mm * sxFactor * pxPerMm;

    const lwtOn = cfg.lwtPreview !== false;
    const lwPx = (mm) => lwtOn ? Math.max(0.45, mm * pxPerMm) : Math.max(0.65, 0.22 * pxPerMm);
    const boldBoxLwMm = 0.70; // Exact DXF ARQ_0.7 (PROYECTO, FRANCO CARTES, ARQ-01 boxes!)
    const medLwMm = 0.25;     // Exact DXF ARQ_TEXTOS (signature lines, brand line, headers, NOTAS GENERALES)
    const fineLwMm = 0.11;    // Exact DXF ARQ_0.1 (0.09mm fine internal dividers)

    ctx.save();
    // Crisp white opaque background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x0, y0, W, H);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = lwPx(medLwMm);
    ctx.strokeRect(x0, y0, W, H);

    // Clip inside Viñeta (with 0.5mm bleed so 0.70mm bold box outer half isn't clipped)
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 - lwPx(boldBoxLwMm), y0 - lwPx(boldBoxLwMm), W + lwPx(boldBoxLwMm) * 2, H + lwPx(boldBoxLwMm) * 2);
    ctx.clip();

    const drawHLine = (yMm, lwMm = fineLwMm) => {
      ctx.beginPath();
      ctx.lineWidth = lwPx(lwMm);
      ctx.moveTo(x0, py(yMm));
      ctx.lineTo(x0 + W, py(yMm));
      ctx.stroke();
    };

    ctx.fillStyle = '#000000';
    ctx.textBaseline = 'top';
    const boldBoxes = []; // Collected and stroked LAST so 0.70mm DXF ARQ_0.7 frames pop cleanly!

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (i > 0) {
        const divLw = (r.key === 'owner' && r.ownerIdx === 0) || r.key === 'content_body' || r.key === 'scales'
          ? medLwMm
          : fineLwMm;
        drawHLine(r.y0, divLw);
      }

      if (r.key === 'project') {
        boldBoxes.push([x0, py(r.y0), W, r.h * pxPerMm]);
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
        ctx.textAlign = 'left';
        ctx.fillText('PROYECTO', px(2.3), py(r.y0 + 1.5));
        const titleTxt = resolveVinietaText(tb.project || '', cfg, activeVp);
        const fSz = fs(tb.projectSizeMm || DXF_TEXT_MM.vinietaTitle);
        ctx.font = `${tb.projectBold !== false ? '700' : '400'} ${fSz}px ${SWISS_STACK}`;
        const align = tb.projectAlign || 'center';
        ctx.textAlign = align;
        const lines = wrapCanvasText(ctx, titleTxt, W - 8 * sxFactor * pxPerMm);
        const lineH = fSz * 1.12;
        const totalH = lines.length * lineH;
        const startY = py(r.y0 + 5.5) + Math.max(0, ((r.h - 7.5) * pxPerMm - totalH) / 2);
        const tx = align === 'left' ? px(4) : (align === 'right' ? px(96) : px(50));
        lines.forEach((ln, li) => ctx.fillText(ln, tx, startY + li * lineH, W - 7 * sxFactor * pxPerMm));
      } else if (r.key === 'location') {
        const items = [
          ['DIRECCIÓN', tb.address || ''],
          ['COMUNA', tb.comuna || ''],
          ['ROL DE AVALÚO', tb.rolAvaluo || '']
        ];
        items.forEach(([lbl, val], idx) => {
          const ly = py(r.y0 + 1.1 + idx * 4.0);
          ctx.textAlign = 'left';
          ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
          ctx.fillText(lbl, px(16.5), ly, wMmPx(30));
          ctx.fillText(':', px(49.5), ly);
          ctx.fillText(resolveVinietaText(val, cfg, activeVp), px(52.0), ly, wMmPx(46));
        });
      } else if (r.key === 'owner') {
        const ow = (tb.owners && tb.owners[r.ownerIdx]) || { name: '', rut: '', role: 'PROPIETARIO' };
        const sigY = r.y1 - 12.2 * scaleY;
        ctx.beginPath();
        ctx.lineWidth = lwPx(medLwMm);
        ctx.moveTo(px(16.5), py(sigY));
        ctx.lineTo(px(83.8), py(sigY));
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
        ctx.fillText(String(ow.name || '').toUpperCase(), px(50), py(sigY + 1.2 * scaleY), wMmPx(88));
        ctx.fillText(String(ow.rut || ''), px(50), py(sigY + 4.6 * scaleY), wMmPx(88));
        ctx.fillText(String(ow.role || 'PROPIETARIO').toUpperCase(), px(50), py(sigY + 8.0 * scaleY), wMmPx(88));
      } else if (r.key === 'architect') {
        const sigY = r.y1 - 12.2 * scaleY;
        ctx.beginPath();
        ctx.lineWidth = lwPx(medLwMm);
        ctx.moveTo(px(16.5), py(sigY));
        ctx.lineTo(px(83.8), py(sigY));
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
        ctx.fillText(String(tb.architect || 'FRANCO CARTES MARTÍNEZ').toUpperCase(), px(50), py(sigY + 1.2 * scaleY), wMmPx(88));
        ctx.fillText(String(tb.architectRut || '20.516.434-0'), px(50), py(sigY + 4.6 * scaleY), wMmPx(88));
        ctx.fillText('ARQUITECTO', px(50), py(sigY + 8.0 * scaleY), wMmPx(88));
      } else if (r.key === 'brand') {
        boldBoxes.push([x0, py(r.y0), W, r.h * pxPerMm]);
        const midY = (r.y0 + r.y1) / 2;
        ctx.textAlign = 'center';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaBrandTop)}px ${SWISS_STACK}`;
        const spacedTop = String(tb.brandTop || 'FRANCO CARTES').split('').join(' ');
        ctx.fillText(spacedTop, px(50), py(midY - 6.6 * scaleY), wMmPx(90));
        ctx.beginPath();
        ctx.lineWidth = lwPx(medLwMm);
        ctx.moveTo(px(12.2), py(midY + 0.5 * scaleY));
        ctx.lineTo(px(87.8), py(midY + 0.5 * scaleY));
        ctx.stroke();
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaBrandSub)}px ${SWISS_STACK}`;
        const spacedSub = String(tb.brandSub || 'ARQUITECTO').split('').join('  ');
        ctx.fillText(spacedSub, px(50), py(midY + 2.4 * scaleY), wMmPx(86));
      } else if (r.key === 'content_hdr') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaContentHdr)}px ${SWISS_STACK}`;
        ctx.fillText('CONTENIDO DE LÁMINA', px(50), py((r.y0 + r.y1) / 2), wMmPx(92));
        ctx.textBaseline = 'top';
      } else if (r.key === 'content_body') {
        ctx.textAlign = 'left';
        const fSz = fs(DXF_TEXT_MM.vinietaField);
        ctx.font = `400 ${fSz}px ${SWISS_STACK}`;
        const lines = wrapCanvasText(ctx, resolveVinietaText(tb.sheetContent || '', cfg, activeVp), W - 6 * sxFactor * pxPerMm);
        lines.forEach((ln, li) => {
          const ly = py(r.y0 + 2.2 * scaleY) + li * fSz * 1.18;
          if (ly + fSz * 0.85 <= py(r.y1 - 0.8)) ctx.fillText(ln, px(3.0), ly, wMmPx(94));
        });
      } else if (r.key.startsWith('meta_')) {
        const lyMid = py((r.y0 + r.y1) / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        if (r.key === 'meta_sheet') {
          const layoutsObj = (B && B.state && B.state.layouts) || {};
          const keys = Object.keys(layoutsObj);
          const pos = keys.findIndex(k => layoutsObj[k] === cfg || (cfg.id && k === cfg.id));
          const idx = pos >= 0 ? (pos + 1) : Math.max(1, keys.indexOf(B && B.state && B.state.activeSpace) + 1);
          const tot = Math.max(1, keys.length);
          const nTxt = tb.sheetNo || String(idx).padStart(2, '0');
          const tTxt = tb.sheetTotal || String(tot).padStart(2, '0');
          ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
          ctx.fillText(`PLANO N° ${nTxt} DE ${tTxt} / FORMATO`, px(2.6), lyMid, wMmPx(45));
          ctx.fillText(':', px(49.5), lyMid);
          ctx.fillText(resolveVinietaText('{FORMATO}', cfg, activeVp), px(51.8), lyMid, wMmPx(46));
        } else {
          ctx.beginPath();
          ctx.lineWidth = lwPx(fineLwMm);
          ctx.moveTo(px(38.7), py(r.y0)); ctx.lineTo(px(38.7), py(r.y1));
          ctx.stroke();
          const map = {
            meta_proj: ['PROYECTO', tb.projectType || ''],
            meta_colab: ['COLABORADOR', tb.collaborator || ''],
            meta_rev: ['REVISIÓN', tb.revision || ''],
            meta_date: ['FECHA DE PLANO', tb.date || '{FECHA}']
          };
          const [lbl, val] = map[r.key];
          ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
          ctx.textAlign = 'center';
          ctx.fillText(lbl, px(19.35), lyMid, wMmPx(35));
          ctx.textAlign = 'left';
          ctx.fillText(':', px(49.5), lyMid);
          ctx.fillText(resolveVinietaText(val, cfg, activeVp), px(51.8), lyMid, wMmPx(46));
        }
        ctx.textBaseline = 'top';
      } else if (r.key === 'code_notes') {
        boldBoxes.push([x0, py(r.y0), W * 0.50, r.h * pxPerMm]);
        ctx.beginPath();
        ctx.lineWidth = lwPx(medLwMm);
        ctx.moveTo(px(50), py(r.y0 + 4.2 * scaleY)); ctx.lineTo(x0 + W, py(r.y0 + 4.2 * scaleY));
        ctx.moveTo(px(50), py(r.y1)); ctx.lineTo(x0 + W, py(r.y1));
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${fs(DXF_TEXT_MM.vinietaCode)}px ${SWISS_STACK}`;
        ctx.fillText(resolveVinietaText(tb.sheetCode || 'ARQ-01', cfg, activeVp), px(25), py((r.y0 + r.y1) / 2), wMmPx(46));
        ctx.textAlign = 'left';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
        ctx.fillText('NOTAS GENERALES', px(51.4), py(r.y0 + 2.1 * scaleY), wMmPx(47));
        ctx.textBaseline = 'top';
        const fN = fs(DXF_TEXT_MM.vinietaField);
        ctx.font = `400 ${fN}px ${SWISS_STACK}`;
        const nLines = wrapCanvasText(ctx, resolveVinietaText(tb.generalNotes || '', cfg, activeVp), W * 0.46);
        nLines.forEach((ln, li) => {
          const ly = py(r.y0 + 4.8 * scaleY) + li * fN * 1.12;
          if (ly + fN * 0.8 <= py(r.y1 - 0.4)) ctx.fillText(ln, px(51.4), ly, wMmPx(47));
        });
      } else if (r.key === 'scales') {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
        ctx.fillText(resolveVinietaText(tb.scalesText || 'ESCALAS LAS INDICADAS', cfg, activeVp), px(2.6), py((r.y0 + r.y1) / 2), wMmPx(94));
        ctx.textBaseline = 'top';
      } else if (r.key === 'file') {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `400 ${fs(DXF_TEXT_MM.vinietaField)}px ${SWISS_STACK}`;
        ctx.fillText('ARCHIVO :', px(2.6), py((r.y0 + r.y1) / 2), wMmPx(18));
        ctx.fillText(resolveVinietaText(tb.fileName || '{ARCHIVO}', cfg, activeVp), px(21.5), py((r.y0 + r.y1) / 2), wMmPx(76));
        ctx.textBaseline = 'top';
      }
    }

    // Stroke the 3 bold DXF ARQ_0.7 (0.70 mm) boxes on top so their lineweight hierarchy matches AutoCAD!
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = lwPx(boldBoxLwMm);
    for (const [bx, by, bw, bh] of boldBoxes) {
      ctx.strokeRect(bx, by, bw, bh);
    }
    ctx.restore();
    ctx.restore();

    // Draw A1/NCh sheet frame & folding guides ON TOP of the Viñeta so the bold 0.70 mm inner frame sits cleanly over the bottom ARCHIVO line!
    if (tb.showFrameGuides !== false) {
      renderSheetFrameGuidesCanvas(ctx, dims.wMm, dims.hMm, sx, sy, pxPerMm);
    }
  }

  function emitFrancoTitleblockPDF(ops, cfg, activeVp, ptH, MM2PT) {
    const B = bridge();
    const dims = B && B.getLayoutPaperDims ? B.getLayoutPaperDims(cfg) : { wMm: 841, hMm: 594 };
    const tb = ensureFrancoTitleblock(cfg, dims.wMm, dims.hMm);
    if (!tb.enabled) return;
    const x0 = tb.xMm * MM2PT;
    const wPt = tb.wMm * MM2PT;
    const hPt = tb.hMm * MM2PT;
    const yBot = ptH - (tb.yMm + tb.hMm) * MM2PT;
    const sxF = tb.wMm / 100;
    const { rows, sy: scaleY } = getVinietaLayoutRows(tb);
    const px = (mm) => +(x0 + mm * sxF * MM2PT).toFixed(2);
    const pyTopDown = (mm) => +(ptH - (tb.yMm + mm) * MM2PT).toFixed(2);
    const wMmPt = (mm) => mm * sxF * MM2PT;
    const fPt = (mm) => +Math.max(2.0, mm * CAP_TO_EM * Math.min(sxF, scaleY) * MM2PT).toFixed(2);
    const boldBoxLwPt = +(0.70 * MM2PT).toFixed(2);
    const medLwPt = +(0.25 * MM2PT).toFixed(2);
    const fineLwPt = +(0.11 * MM2PT).toFixed(2);

    ops.push(`q 1 1 1 rg ${x0.toFixed(2)} ${yBot.toFixed(2)} ${wPt.toFixed(2)} ${hPt.toFixed(2)} re f`);
    ops.push(`${medLwPt} w [] 0 d 0 0 0 RG 0 0 0 rg ${x0.toFixed(2)} ${yBot.toFixed(2)} ${wPt.toFixed(2)} ${hPt.toFixed(2)} re S`);
    const pdfBoldBoxes = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (i > 0) {
        const divW = ((r.key === 'owner' && r.ownerIdx === 0) || r.key === 'content_body' || r.key === 'scales') ? medLwPt : fineLwPt;
        ops.push(`${divW} w ${x0.toFixed(2)} ${pyTopDown(r.y0)} m ${(x0 + wPt).toFixed(2)} ${pyTopDown(r.y0)} l S`);
      }
      if (r.key === 'project') {
        pdfBoldBoxes.push([x0, pyTopDown(r.y1), wPt, r.h * MM2PT]);
        pdfSwissText(ops, 'PROYECTO', px(2.3), pyTopDown(r.y0 + 1.5), fPt(DXF_TEXT_MM.vinietaField), { align: 'left', vAlign: 'top' });
        const titleTxt = resolveVinietaText(tb.project || '', cfg, activeVp);
        const fSz = fPt(tb.projectSizeMm || DXF_TEXT_MM.vinietaTitle);
        const isBold = tb.projectBold !== false;
        const align = tb.projectAlign || 'center';
        const lines = pdfSwissWrap(titleTxt, wPt - wMmPt(8), fSz, { bold: isBold });
        const lineH = fSz * 1.12;
        const totalH = lines.length * lineH;
        const availH = Math.max(0, (r.h - 7.5) * MM2PT);
        const startY = pyTopDown(r.y0 + 5.5) - Math.max(0, (availH - totalH) / 2);
        const tx = align === 'left' ? px(4) : (align === 'right' ? px(96) : px(50));
        const maxLineW = wPt - wMmPt(7);
        lines.forEach((ln, li) => {
          const ly = startY - li * lineH;
          if (ly - fSz * 0.85 >= pyTopDown(r.y1 - 0.5)) {
            pdfSwissText(ops, ln, tx, ly, fSz, { bold: isBold, align, vAlign: 'top', maxWidthPt: maxLineW });
          }
        });
      } else if (r.key === 'location') {
        const fLoc = fPt(DXF_TEXT_MM.vinietaField);
        [['DIRECCIÓN', tb.address || ''], ['COMUNA', tb.comuna || ''], ['ROL DE AVALÚO', tb.rolAvaluo || '']].forEach(([lbl, val], idx) => {
          const ly = pyTopDown(r.y0 + 1.1 + idx * 4.0);
          pdfSwissText(ops, lbl, px(16.5), ly, fLoc, { align: 'left', vAlign: 'top', maxWidthPt: wMmPt(30) });
          pdfSwissText(ops, ':', px(49.5), ly, fLoc, { align: 'left', vAlign: 'top' });
          pdfSwissText(ops, resolveVinietaText(val, cfg, activeVp), px(52.0), ly, fLoc, { align: 'left', vAlign: 'top', maxWidthPt: wMmPt(46) });
        });
      } else if (r.key === 'owner') {
        const ow = (tb.owners && tb.owners[r.ownerIdx]) || { name: '', rut: '', role: 'PROPIETARIO' };
        const sigY = r.y1 - 12.2 * scaleY;
        const fSig = fPt(DXF_TEXT_MM.vinietaField);
        ops.push(`${medLwPt} w ${px(16.5)} ${pyTopDown(sigY)} m ${px(83.8)} ${pyTopDown(sigY)} l S`);
        pdfSwissText(ops, String(ow.name || '').toUpperCase(), px(50), pyTopDown(sigY + 1.2 * scaleY), fSig, { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(88) });
        pdfSwissText(ops, String(ow.rut || ''), px(50), pyTopDown(sigY + 4.6 * scaleY), fSig, { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(88) });
        pdfSwissText(ops, String(ow.role || 'PROPIETARIO').toUpperCase(), px(50), pyTopDown(sigY + 8.0 * scaleY), fSig, { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(88) });
      } else if (r.key === 'architect') {
        const sigY = r.y1 - 12.2 * scaleY;
        const fSig = fPt(DXF_TEXT_MM.vinietaField);
        ops.push(`${medLwPt} w ${px(16.5)} ${pyTopDown(sigY)} m ${px(83.8)} ${pyTopDown(sigY)} l S`);
        pdfSwissText(ops, String(tb.architect || 'FRANCO CARTES MARTÍNEZ').toUpperCase(), px(50), pyTopDown(sigY + 1.2 * scaleY), fSig, { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(88) });
        pdfSwissText(ops, String(tb.architectRut || '20.516.434-0'), px(50), pyTopDown(sigY + 4.6 * scaleY), fSig, { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(88) });
        pdfSwissText(ops, 'ARQUITECTO', px(50), pyTopDown(sigY + 8.0 * scaleY), fSig, { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(88) });
      } else if (r.key === 'brand') {
        pdfBoldBoxes.push([x0, pyTopDown(r.y1), wPt, r.h * MM2PT]);
        const midY = (r.y0 + r.y1) / 2;
        const spacedTop = String(tb.brandTop || 'FRANCO CARTES').split('').join(' ');
        pdfSwissText(ops, spacedTop, px(50), pyTopDown(midY - 6.6 * scaleY), fPt(DXF_TEXT_MM.vinietaBrandTop), { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(90) });
        ops.push(`${medLwPt} w ${px(12.2)} ${pyTopDown(midY + 0.5 * scaleY)} m ${px(87.8)} ${pyTopDown(midY + 0.5 * scaleY)} l S`);
        const spacedSub = String(tb.brandSub || 'ARQUITECTO').split('').join('  ');
        pdfSwissText(ops, spacedSub, px(50), pyTopDown(midY + 2.4 * scaleY), fPt(DXF_TEXT_MM.vinietaBrandSub), { align: 'center', vAlign: 'top', maxWidthPt: wMmPt(86) });
      } else if (r.key === 'content_hdr') {
        pdfSwissText(ops, 'CONTENIDO DE LÁMINA', px(50), pyTopDown((r.y0 + r.y1) / 2), fPt(DXF_TEXT_MM.vinietaContentHdr), { align: 'center', vAlign: 'middle', maxWidthPt: wMmPt(92) });
      } else if (r.key === 'content_body') {
        const fSz = fPt(DXF_TEXT_MM.vinietaField);
        const lines = pdfSwissWrap(resolveVinietaText(tb.sheetContent || '', cfg, activeVp), wPt - wMmPt(6), fSz, {});
        const yLimit = pyTopDown(r.y1 - 0.8);
        lines.forEach((ln, li) => {
          const ly = pyTopDown(r.y0 + 2.2 * scaleY) - li * fSz * 1.18;
          if (ly - fSz * 0.85 >= yLimit) {
            pdfSwissText(ops, ln, px(3.0), ly, fSz, { align: 'left', vAlign: 'top', maxWidthPt: wMmPt(94) });
          }
        });
      } else if (r.key === 'meta_sheet') {
        const lyMid = pyTopDown((r.y0 + r.y1) / 2);
        const fM = fPt(DXF_TEXT_MM.vinietaField);
        const layoutsObj = (B && B.state && B.state.layouts) || {};
        const keys = Object.keys(layoutsObj);
        const pos = keys.findIndex(k => layoutsObj[k] === cfg || (cfg.id && k === cfg.id));
        const idx = pos >= 0 ? (pos + 1) : Math.max(1, keys.indexOf(B && B.state && B.state.activeSpace) + 1);
        const nTxt = tb.sheetNo || String(idx).padStart(2, '0');
        const tTxt = tb.sheetTotal || String(Math.max(1, keys.length)).padStart(2, '0');
        pdfSwissText(ops, `PLANO N° ${nTxt} DE ${tTxt} / FORMATO`, px(2.6), lyMid, fM, { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(45) });
        pdfSwissText(ops, ':', px(49.5), lyMid, fM, { align: 'left', vAlign: 'middle' });
        pdfSwissText(ops, resolveVinietaText('{FORMATO}', cfg, activeVp), px(51.8), lyMid, fM, { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(46) });
      } else if (r.key.startsWith('meta_')) {
        const lyMid = pyTopDown((r.y0 + r.y1) / 2);
        const fM = fPt(DXF_TEXT_MM.vinietaField);
        ops.push(`${fineLwPt} w ${px(38.7)} ${pyTopDown(r.y0)} m ${px(38.7)} ${pyTopDown(r.y1)} l S`);
        const map = {
          meta_proj: ['PROYECTO', tb.projectType || ''],
          meta_colab: ['COLABORADOR', tb.collaborator || ''],
          meta_rev: ['REVISIÓN', tb.revision || ''],
          meta_date: ['FECHA DE PLANO', tb.date || '{FECHA}']
        };
        const [lbl, val] = map[r.key];
        pdfSwissText(ops, lbl, px(19.35), lyMid, fM, { align: 'center', vAlign: 'middle', maxWidthPt: wMmPt(35) });
        pdfSwissText(ops, ':', px(49.5), lyMid, fM, { align: 'left', vAlign: 'middle' });
        pdfSwissText(ops, resolveVinietaText(val, cfg, activeVp), px(51.8), lyMid, fM, { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(46) });
      } else if (r.key === 'code_notes') {
        pdfBoldBoxes.push([x0, pyTopDown(r.y1), wPt * 0.50, r.h * MM2PT]);
        ops.push(`${medLwPt} w ${px(50)} ${pyTopDown(r.y0 + 4.2 * scaleY)} m ${(x0 + wPt).toFixed(2)} ${pyTopDown(r.y0 + 4.2 * scaleY)} l S`);
        pdfSwissText(ops, resolveVinietaText(tb.sheetCode || 'ARQ-01', cfg, activeVp), px(25), pyTopDown((r.y0 + r.y1) / 2), fPt(DXF_TEXT_MM.vinietaCode), { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: wMmPt(46) });
        const fN = fPt(DXF_TEXT_MM.vinietaField);
        pdfSwissText(ops, 'NOTAS GENERALES', px(51.4), pyTopDown(r.y0 + 2.1 * scaleY), fN, { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(47) });
        const nLines = pdfSwissWrap(resolveVinietaText(tb.generalNotes || '', cfg, activeVp), wPt * 0.46, fN, {});
        const yLimit = pyTopDown(r.y1 - 0.4);
        nLines.forEach((ln, li) => {
          const ly = pyTopDown(r.y0 + 4.8 * scaleY) - li * fN * 1.12;
          if (ly - fN * 0.80 >= yLimit) {
            pdfSwissText(ops, ln, px(51.4), ly, fN, { align: 'left', vAlign: 'top', maxWidthPt: wMmPt(47) });
          }
        });
      } else if (r.key === 'scales') {
        pdfSwissText(ops, resolveVinietaText(tb.scalesText || 'ESCALAS LAS INDICADAS', cfg, activeVp), px(2.6), pyTopDown((r.y0 + r.y1) / 2), fPt(DXF_TEXT_MM.vinietaField), { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(94) });
      } else if (r.key === 'file') {
        const lyMid = pyTopDown((r.y0 + r.y1) / 2);
        const fF = fPt(DXF_TEXT_MM.vinietaField);
        pdfSwissText(ops, 'ARCHIVO :', px(2.6), lyMid, fF, { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(18) });
        pdfSwissText(ops, resolveVinietaText(tb.fileName || '{ARCHIVO}', cfg, activeVp), px(21.5), lyMid, fF, { align: 'left', vAlign: 'middle', maxWidthPt: wMmPt(76) });
      }
    }
    // Emit the 3 bold 0.70mm DXF ARQ_0.7 boxes on top
    ops.push(`${boldBoxLwPt} w 0 0 0 RG`);
    for (const [bx, by, bw, bh] of pdfBoldBoxes) {
      ops.push(`${bx.toFixed(2)} ${by.toFixed(2)} ${bw.toFixed(2)} ${bh.toFixed(2)} re S`);
    }
    ops.push('Q');
    // Emit A1/NCh sheet frame & folding guides ON TOP of the Viñeta so the 0.70 mm inner frame sits cleanly over the bottom ARCHIVO line!
    if (tb.showFrameGuides !== false) {
      emitSheetFrameGuidesPDF(ops, dims.wMm, dims.hMm, ptH, MM2PT);
    }
  }

  // =========================================================================
  // 2. MODEL SPACE DYNAMIC BLOCKS (Puertas, Ventanas, Corte, Línea+Texto)
  // =========================================================================
  function getDynUnitScale(bRef) {
    const B = bridge();
    const uMul = (B && typeof B.getProjectUnitsPerMeter === 'function') ? B.getProjectUnitsPerMeter() : 1;
    const s = (bRef && typeof bRef.scale === 'number' && Number.isFinite(bRef.scale) && bRef.scale > 0) ? bRef.scale : 1;
    return uMul * s;
  }

  function getDynamicBlockWorldEntities(bRef, uidFn) {
    const dk = bRef.dynKind || (bRef.isDynamicDoor ? 'door_plan' : null);
    if (!dk) return null;
    const u = getDynUnitScale(bRef);
    const idFn = uidFn || (() => 'db_' + Math.random().toString(36).slice(2, 8));
    const rad = ((bRef.rotation || 0) * Math.PI) / 180;
    const c = Math.cos(rad), si = Math.sin(rad);
    const sx = bRef.flipX ? -1 : 1, sy = bRef.flipY ? -1 : 1;
    const xform = (lx, ly) => {
      const x = lx * sx, y = ly * sy;
      return { x: bRef.pos.x + (x * c - y * si), y: bRef.pos.y + (x * si + y * c) };
    };
    const lay = bRef.layerId || '0';

    if (dk === 'door_plan') {
      // Anchored at outer midpoint of left jamb (0, 0) -> outer midpoint of right jamb (W + 2*jW, 0)
      const W = Math.max(0.20 * u, bRef.doorWidth || 0.80 * u);
      const T = Math.min(Math.max(0.02 * u, bRef.leafThick || 0.045 * u), W * 0.18);
      const jW = Math.min(0.04 * u, W * 0.12);
      const jD = Math.min(0.08 * u, W * 0.25);
      const layFrame = bRef.frameLayerId || lay;
      const layLeaf = bRef.leafLayerId || lay;
      const layArc = bRef.arcLayerId || lay;
      const arcLt = bRef.arcLinetype || 'dashed';
      const leftJamb = [xform(0, -jD / 2), xform(jW, -jD / 2), xform(jW, jD / 2), xform(0, jD / 2)];
      const rightJamb = [xform(jW + W, -jD / 2), xform(W + jW * 2, -jD / 2), xform(W + jW * 2, jD / 2), xform(jW + W, jD / 2)];
      const leafPts = [xform(jW, 0), xform(jW + T, 0), xform(jW + T, W), xform(jW, W)];
      const hingeW = xform(jW, 0);
      const pStart = xform(jW + W, 0);
      const pMid = xform(jW + W * 0.70710678, W * 0.70710678);
      const pEnd = xform(jW, W);
      const startA = Math.atan2(pStart.y - hingeW.y, pStart.x - hingeW.x);
      const endA = Math.atan2(pEnd.y - hingeW.y, pEnd.x - hingeW.x);
      return [
        { id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: leftJamb, linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: rightJamb, linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layLeaf, _compKey: 'leafLayerId', closed: true, points: leafPts, linetype: 'continuous' },
        { id: idFn(), type: 'arc', layerId: layArc, _compKey: 'arcLayerId', center: hingeW, radius: W, p1: pStart, p2: pMid, p3: pEnd, startAngle: startA, endAngle: endA, ccw: (sx * sy > 0), linetype: arcLt }
      ];
    }

    if (dk === 'door_elev') {
      // image11.png: Double frame rectangle + dashed triangular swing indicator + handle
      const W = Math.max(0.30 * u, bRef.width || 0.90 * u);
      const H = Math.max(0.80 * u, bRef.height || 2.10 * u);
      const f = Math.min(0.055 * u, W * 0.08, H * 0.05);
      const layFrame = bRef.frameLayerId || lay;
      const laySwing = bRef.swingLayerId || lay;
      const outer = [xform(0, 0), xform(W, 0), xform(W, H), xform(0, H)];
      const inner = [xform(f, 0), xform(W - f, 0), xform(W - f, H - f), xform(f, H - f)];
      const hingeTop = xform(f, H - f);
      const hingeBot = xform(f, 0);
      const latchMid = xform(W - f, H * 0.5);
      const handleOff = Math.min(0.08 * u, W * 0.14);
      const handleCtr = xform(W - f - handleOff, H * 0.48);
      const handleR = Math.min(0.025 * u, W * 0.04);
      return [
        { id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: outer, linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: inner, linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: laySwing, _compKey: 'swingLayerId', p1: hingeTop, p2: latchMid, linetype: 'dashed' },
        { id: idFn(), type: 'line', layerId: laySwing, _compKey: 'swingLayerId', p1: hingeBot, p2: latchMid, linetype: 'dashed' },
        { id: idFn(), type: 'circle', layerId: laySwing, _compKey: 'swingLayerId', center: handleCtr, radius: handleR, linetype: 'continuous' }
      ];
    }

    if (dk === 'win_plan') {
      // Architectural plan window (Revit-style 4 types: sliding, fixed, awning, sliding3) — 100% unit & scale aware!
      const W = Math.max(0.15 * u, bRef.width || 1.20 * u);
      const D = Math.max(0.05 * u, bRef.depth || 0.15 * u);
      const wType = bRef.winType || 'sliding';
      const cap = Math.min(0.045 * u, Math.max(0.025 * u, W * 0.04), W * 0.22);
      const layFrame = bRef.frameLayerId || lay;
      const layCap = bRef.capLayerId || lay;
      const layGlass = bRef.glassLayerId || lay;
      const capCol = bRef.capLayerId ? undefined : '#22c55e';
      const outRect = [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)];
      const lCap = [xform(0, 0), xform(cap, 0), xform(cap, D), xform(0, D)];
      const rCap = [xform(W - cap, 0), xform(W, 0), xform(W, D), xform(W - cap, D)];
      const out = [
        { id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: outRect, linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layCap, _compKey: 'capLayerId', closed: true, points: lCap, ...(capCol ? { customColor: capCol } : {}), linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layCap, _compKey: 'capLayerId', closed: true, points: rCap, ...(capCol ? { customColor: capCol } : {}), linetype: 'continuous' }
      ];
      const innerW = Math.max(0.05 * u, W - cap * 2);
      if (wType === 'fixed') {
        // Paño fijo: centered double glazing lines
        out.push(
          { id: idFn(), type: 'line', layerId: layGlass, _compKey: 'glassLayerId', p1: xform(cap, D * 0.42), p2: xform(W - cap, D * 0.42), linetype: 'continuous' },
          { id: idFn(), type: 'line', layerId: layGlass, _compKey: 'glassLayerId', p1: xform(cap, D * 0.58), p2: xform(W - cap, D * 0.58), linetype: 'continuous' }
        );
      } else if (wType === 'awning') {
        // Proyectante / Abatible: centered glass + dashed projection triangle
        const proj = Math.min(0.45 * u, Math.max(0.18 * u, innerW * 0.30));
        out.push(
          { id: idFn(), type: 'line', layerId: layGlass, _compKey: 'glassLayerId', p1: xform(cap, D * 0.42), p2: xform(W - cap, D * 0.42), linetype: 'continuous' },
          { id: idFn(), type: 'line', layerId: layGlass, _compKey: 'glassLayerId', p1: xform(cap, D * 0.58), p2: xform(W - cap, D * 0.58), linetype: 'continuous' },
          { id: idFn(), type: 'line', layerId: layGlass, _compKey: 'glassLayerId', p1: xform(cap, D), p2: xform(W * 0.5, D + proj), linetype: 'dashed' },
          { id: idFn(), type: 'line', layerId: layGlass, _compKey: 'glassLayerId', p1: xform(W - cap, D), p2: xform(W * 0.5, D + proj), linetype: 'dashed' }
        );
      } else if (wType === 'sliding3') {
        // Ventanal 3 hojas correderas en 3 rieles escalonados
        const ov = Math.min(0.04 * u, innerW * 0.04);
        const leafW = innerW / 3 + ov;
        const tH = Math.max(0.015 * u, D * 0.14);
        const x1 = cap, x2 = cap + innerW / 3 - ov * 0.5, x3 = W - cap - leafW;
        const tracks = [
          [x1, x1 + leafW, D * 0.28],
          [x2, x2 + leafW, D * 0.50],
          [x3, x3 + leafW, D * 0.72]
        ];
        for (const [xa, xb, yc] of tracks) {
          out.push({
            id: idFn(), type: 'polyline', layerId: layGlass, _compKey: 'glassLayerId', closed: true,
            points: [xform(xa, yc - tH * 0.5), xform(xb, yc - tH * 0.5), xform(xb, yc + tH * 0.5), xform(xa, yc + tH * 0.5)],
            linetype: 'continuous'
          });
        }
      } else {
        // Corredera 2 hojas (default — architectural double track with staggered overlap)
        const ov = Math.min(0.04 * u, innerW * 0.05);
        const midX = W * 0.5;
        const tH = Math.max(0.016 * u, D * 0.16);
        const y1 = D * 0.36, y2 = D * 0.64;
        out.push(
          { id: idFn(), type: 'polyline', layerId: layGlass, _compKey: 'glassLayerId', closed: true, points: [xform(cap, y1 - tH * 0.5), xform(midX + ov * 0.5, y1 - tH * 0.5), xform(midX + ov * 0.5, y1 + tH * 0.5), xform(cap, y1 + tH * 0.5)], linetype: 'continuous' },
          { id: idFn(), type: 'polyline', layerId: layGlass, _compKey: 'glassLayerId', closed: true, points: [xform(midX - ov * 0.5, y2 - tH * 0.5), xform(W - cap, y2 - tH * 0.5), xform(W - cap, y2 + tH * 0.5), xform(midX - ov * 0.5, y2 + tH * 0.5)], linetype: 'continuous' }
        );
      }
      return out;
    }

    if (dk === 'win_elev') {
      // image14.png (2 hojas) & image15.png (3 hojas) + 1 hoja toggle!
      const W = Math.max(0.25 * u, bRef.width || 1.50 * u);
      const H = Math.max(0.25 * u, bRef.height || 1.20 * u);
      const leaves = Math.max(1, Math.min(3, parseInt(bRef.leaves, 10) || 2));
      const sillH = Math.min(0.05 * u, H * 0.08);
      const sillOv = Math.min(0.04 * u, W * 0.06);
      const fr = Math.min(0.045 * u, W * 0.06, H * 0.08);
      const innerW = Math.max(0.05 * u, W - fr * 2);
      const paneW = innerW / leaves;
      const inFr = Math.min(0.035 * u, paneW * 0.12, Math.max(0.01 * u, (H - fr * 2) * 0.12));
      const layFrame = bRef.frameLayerId || lay;
      const laySash = bRef.sashLayerId || lay;
      const out = [];
      // Sill bar at bottom
      out.push({ id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: [xform(-sillOv, -sillH), xform(W + sillOv, -sillH), xform(W + sillOv, 0), xform(-sillOv, 0)], linetype: 'continuous' });
      // Outer window frame
      out.push({ id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: [xform(0, 0), xform(W, 0), xform(W, H), xform(0, H)], linetype: 'continuous' });
      // Inner bay
      out.push({ id: idFn(), type: 'polyline', layerId: layFrame, _compKey: 'frameLayerId', closed: true, points: [xform(fr, fr), xform(W - fr, fr), xform(W - fr, H - fr), xform(fr, H - fr)], linetype: 'continuous' });
      for (let i = 0; i < leaves; i++) {
        const px0 = fr + i * paneW;
        const px1 = px0 + paneW;
        if (i > 0) {
          out.push({ id: idFn(), type: 'line', layerId: laySash, _compKey: 'sashLayerId', p1: xform(px0, fr), p2: xform(px0, H - fr), linetype: 'continuous' });
        }
        // Inner sash frame
        out.push({
          id: idFn(), type: 'polyline', layerId: laySash, _compKey: 'sashLayerId', closed: true,
          points: [xform(px0 + inFr, fr + inFr), xform(px1 - inFr, fr + inFr), xform(px1 - inFr, H - fr - inFr), xform(px0 + inFr, H - fr - inFr)],
          linetype: 'continuous'
        });
      }
      return out;
    }

    if (dk === 'section_line') {
      // 100% Exact SIMBOLOGÍA CORTE from REFERENCIAS.dxf (*U63 / *U257):
      // - ARQ_0.4 DASHDOTX2 center cut axis between the two thin horizontal legs (0.99m)
      // - ARQ_0.2 LWPOLYLINE: thin leg (0.9925m, w=0) + solid thick perpendicular bar (0.05m x 0.65m) strictly flush at outer corner
      // - Interior Swis721 Cn BT labels A / A' (h=0.20m) at exact DXF offset (0.32m inward, 0.22m above leg)
      const p1 = bRef.p1 || bRef.pos || { x: 0, y: 0 };
      const p2 = bRef.p2 || { x: p1.x + 8.0, y: p1.y };
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L;
      const dir = bRef.flipDir ? -1 : 1;
      const nx = -uy * dir, ny = ux * dir; // viewing direction
      const barH = Math.max(0.25, bRef.barLen || 0.65);        // DXF: 65.1 cm
      const barW = Math.max(0.025, bRef.barThick || 0.05);     // DXF: 5.01 cm
      const tailLen = Math.min(0.9925, Math.max(0.32, L * 0.22)); // DXF: 99.25 cm
      const labelA = bRef.labelStart || 'A';
      const labelB = bRef.labelEnd || (labelA + "'");
      const layAxis = bRef.axisLayerId || lay;
      const layBar = bRef.barLayerId || ensureRefLayer('ARQ_0.2');
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const txtH = Math.max(0.10, bRef.textHeight || DXF_TEXT_MM.sectionLabelM); // DXF: 20.0 cm
      const lblIn = Math.min(tailLen * 0.45, 0.318);           // DXF: 31.8 cm inward from thick bar
      const lblUp = Math.min(barH * 0.45, 0.221);              // DXF: 22.1 cm above thin tail

      let txtRot = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (txtRot > 90 || txtRot <= -90) txtRot += 180;

      const mkPt = (base, u, n) => ({ x: base.x + ux * u + nx * n, y: base.y + uy * u + ny * n });
      const tail1End = mkPt(p1, tailLen, 0);
      const tail2End = mkPt(p2, -tailLen, 0);

      // Exact DXF solid thick perpendicular bars flush at outer corners p1 and p2 (0..+barH along viewing normal, flush at corner!)
      const bar1Pts = [mkPt(p1, 0, 0), mkPt(p1, barW, 0), mkPt(p1, barW, barH), mkPt(p1, 0, barH)];
      const bar2Pts = [mkPt(p2, -barW, 0), mkPt(p2, 0, 0), mkPt(p2, 0, barH), mkPt(p2, -barW, barH)];

      return [
        // Thick center cut line (ARQ_0.4 DASHDOTX2) between the two thin horizontal legs
        { id: idFn(), type: 'line', layerId: layAxis, _compKey: 'axisLayerId', p1: tail1End, p2: tail2End, linetype: 'dashdotx2', customLwt: 0.40 },
        // Thin solid connecting legs (ARQ_0.2, width 0) under labels
        { id: idFn(), type: 'line', layerId: layBar, _compKey: 'barLayerId', p1: { ...p1 }, p2: tail1End, linetype: 'continuous', customLwt: 0.18 },
        { id: idFn(), type: 'line', layerId: layBar, _compKey: 'barLayerId', p1: { ...p2 }, p2: tail2End, linetype: 'continuous', customLwt: 0.18 },
        // Solid thick perpendicular bars at both ends (exact 5cm x 65cm DXF LWPOLYLINE)
        { id: idFn(), type: 'polyline', layerId: layBar, _compKey: 'barLayerId', closed: true, solidFill: true, points: bar1Pts, linetype: 'continuous', customLwt: 0.20 },
        { id: idFn(), type: 'polyline', layerId: layBar, _compKey: 'barLayerId', closed: true, solidFill: true, points: bar2Pts, linetype: 'continuous', customLwt: 0.20 },
        // Interior labels A / A' sitting cleanly inside the L-brackets
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: mkPt(p1, lblIn, lblUp), text: labelA, height: txtH, font: 'Swis721 Cn BT', bold: false, align: 'mc', hAlign: 'center', rotation: txtRot },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: mkPt(p2, -lblIn, lblUp), text: labelB, height: txtH, font: 'Swis721 Cn BT', bold: false, align: 'mc', hAlign: 'center', rotation: txtRot }
      ];
    }

    if (dk === 'text_line') {
      // image17.png: Extensible dashed reference line + centered parallel Middle-Center text with INDEPENDENT line vs text layer!
      const p1 = bRef.p1 || bRef.pos || { x: 0, y: 0 };
      const p2 = bRef.p2 || { x: p1.x + 8.0, y: p1.y };
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      let angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (angDeg > 90 || angDeg <= -90) angDeg += 180;
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const txtH = Math.max(0.05, bRef.textHeight || DXF_TEXT_MM.textLineM);
      return [
        { id: idFn(), type: 'line', layerId: bRef.lineLayerId || lay, _compKey: 'lineLayerId', p1: { ...p1 }, p2: { ...p2 }, linetype: bRef.linetype && bRef.linetype !== 'byLayer' ? bRef.linetype : 'dashed' },
        {
          id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: mid,
          text: bRef.text || 'Línea de Edificación según C.I.P.',
          height: txtH, font: bRef.font || 'Swis721 Cn BT', bold: !!bRef.bold, italic: !!bRef.italic,
          align: 'mc', hAlign: 'center', rotation: angDeg,
          bgMask: { enabled: true, mode: 'bg', color: '#111827', margin: 0.22 }
        }
      ];
    }

    // --- NEW ARCHITECTURAL & OGUC DYNAMIC BLOCKS (v88) ---
    const mkPolyCircle = (cx, cy, r, segs = 24) => {
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(xform(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
      return pts;
    };
    const mkQuarterWedge = (cx, cy, r, aStart, aEnd, segs = 8) => {
      const pts = [xform(cx, cy)];
      for (let i = 0; i <= segs; i++) {
        const a = aStart + (aEnd - aStart) * (i / segs);
        pts.push(xform(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
      return pts;
    };

    if (dk === 'level_plan') {
      // Cota de Nivel en Planta (N.P.T. +0.00) — quartered architectural symbol
      const r = Math.max(0.08, bRef.radius || 0.16);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const txtH = Math.max(0.06, bRef.textHeight || 0.14);
      const lead = r * 5.2;
      const out = [
        { id: idFn(), type: 'circle', layerId: lay, center: xform(0, 0), radius: r, linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(-r * 1.45, 0), p2: xform(lead, 0), linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, -r * 1.45), p2: xform(0, r * 1.45), linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, solidFill: true, points: mkQuarterWedge(0, 0, r, 0, Math.PI / 2), linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, solidFill: true, points: mkQuarterWedge(0, 0, r, Math.PI, Math.PI * 1.5), linetype: 'continuous' },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(r * 1.35, r * 0.55), text: bRef.levelText || '+0.00', height: txtH, font: 'Swis721 Cn BT', bold: true, align: 'ml', hAlign: 'left', rotation: bRef.rotation || 0 },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(r * 1.35, -r * 0.60), text: bRef.subText || 'N.P.T.', height: txtH * 0.78, font: 'Swis721 Cn BT', bold: false, align: 'ml', hAlign: 'left', rotation: bRef.rotation || 0 }
      ];
      return out;
    }

    if (dk === 'level_elev') {
      // Cota de Nivel en Corte / Elevación (half-filled triangle on datum line)
      const s = Math.max(0.10, bRef.size || 0.22);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const txtH = Math.max(0.06, bRef.textHeight || 0.14);
      const lead = s * 4.4;
      return [
        { id: idFn(), type: 'line', layerId: lay, p1: xform(-s * 1.2, 0), p2: xform(lead, 0), linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(-s * 0.85, s), xform(s * 0.85, s)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, solidFill: true, points: [xform(0, 0), xform(0, s), xform(s * 0.85, s)], linetype: 'continuous' },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(s * 1.1, s * 0.55), text: bRef.levelText || '+2.60', height: txtH, font: 'Swis721 Cn BT', bold: true, align: 'ml', hAlign: 'left', rotation: bRef.rotation || 0 },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(s * 1.1, -s * 0.45), text: bRef.subText || 'N.P.T.', height: txtH * 0.76, font: 'Swis721 Cn BT', bold: false, align: 'ml', hAlign: 'left', rotation: bRef.rotation || 0 }
      ];
    }

    if (dk === 'grid_axis') {
      // Eje Estructural extensible con burbuja (A, B, 1, 2...)
      const p1 = bRef.p1 || bRef.pos || { x: 0, y: 0 };
      const p2 = bRef.p2 || { x: p1.x, y: p1.y - 8.0 };
      const dx = p2.x - p1.x, dy = p2.y - p1.y, L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L;
      const r = Math.max(0.14, bRef.radius || 0.28);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const layAxis = bRef.axisLayerId || ensureRefLayer('ARQ_EJES');
      const c1 = { x: p1.x - ux * r, y: p1.y - uy * r };
      const out = [
        { id: idFn(), type: 'line', layerId: layAxis, _compKey: 'axisLayerId', p1: { ...p1 }, p2: { ...p2 }, linetype: 'center' },
        { id: idFn(), type: 'circle', layerId: lay, center: c1, radius: r, linetype: 'continuous', customLwt: 0.30 },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: c1, text: bRef.label || 'A', height: r * 0.95, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: 0 }
      ];
      if (bRef.bothEnds) {
        const c2 = { x: p2.x + ux * r, y: p2.y + uy * r };
        out.push({ id: idFn(), type: 'circle', layerId: lay, center: c2, radius: r, linetype: 'continuous', customLwt: 0.30 });
        out.push({ id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: c2, text: bRef.label || 'A', height: r * 0.95, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: 0 });
      }
      return out;
    }

    if (dk === 'tag_bubble') {
      // Tag Puerta / Ventana (P-01 / V-01)
      const r = Math.max(0.12, bRef.radius || 0.22);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const out = [];
      if (bRef.shape === 'hex') {
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: mkPolyCircle(0, 0, r * 1.08, 6), linetype: 'continuous' });
      } else {
        out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(0, 0), radius: r, linetype: 'continuous' });
      }
      out.push({ id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(0, bRef.subText ? r * 0.22 : 0), text: bRef.code || 'P-01', height: r * 0.68, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: 0 });
      if (bRef.subText) {
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(-r * 0.78, -r * 0.08), p2: xform(r * 0.78, -r * 0.08), linetype: 'continuous' });
        out.push({ id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(0, -r * 0.42), text: bRef.subText, height: r * 0.44, font: 'Swis721 Cn BT', bold: false, align: 'mc', hAlign: 'center', rotation: 0 });
      }
      return out;
    }

    if (dk === 'north_arrow') {
      // Norte Arquitectónico minimalista
      const r = Math.max(0.20, bRef.radius || 0.45);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      return [
        { id: idFn(), type: 'circle', layerId: lay, center: xform(0, 0), radius: r, linetype: 'continuous', customLwt: 0.18 },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, -r * 1.25), p2: xform(0, r * 1.35), linetype: 'continuous', customLwt: 0.18 },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(-r * 1.2, 0), p2: xform(r * 1.2, 0), linetype: 'continuous', customLwt: 0.15 },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, solidFill: true, points: [xform(0, r * 1.35), xform(-r * 0.26, 0), xform(0, r * 0.25)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, r * 1.35), xform(r * 0.26, 0), xform(0, r * 0.25)], linetype: 'continuous' },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(0, r * 1.62), text: 'N', height: r * 0.52, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: 0 }
      ];
    }

    if (dk === 'double_door_plan') {
      // Puerta Doble Hoja (simétrica con jambas + 2 hojas + 2 arcos)
      const W = Math.max(0.50 * u, bRef.doorWidth || 1.40 * u);
      const halfW = W / 2;
      const t = Math.min(Math.max(0.02 * u, bRef.leafThick || 0.045 * u), halfW * 0.18);
      const jW = Math.min(0.04 * u, W * 0.08);
      const jD = Math.min(0.12 * u, W * 0.22);
      const layJamb = bRef.jambLayerId || lay;
      const layLeaf = bRef.leafLayerId || lay;
      const layArc = bRef.arcLayerId || ensureRefLayer('ARQ_PROYECCIONES');
      const totW = W + jW * 2;
      const mkArcPts = (cx, cy, a0, a1) => {
        const pts = [];
        for (let i = 0; i <= 18; i++) {
          const a = a0 + (a1 - a0) * (i / 18);
          pts.push(xform(cx + Math.cos(a) * halfW, cy + Math.sin(a) * halfW));
        }
        return pts;
      };
      return [
        { id: idFn(), type: 'polyline', layerId: layJamb, _compKey: 'jambLayerId', closed: true, points: [xform(0, -jD / 2), xform(jW, -jD / 2), xform(jW, jD / 2), xform(0, jD / 2)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layJamb, _compKey: 'jambLayerId', closed: true, points: [xform(totW - jW, -jD / 2), xform(totW, -jD / 2), xform(totW, jD / 2), xform(totW - jW, jD / 2)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layLeaf, _compKey: 'leafLayerId', closed: true, points: [xform(jW, 0), xform(jW + t, 0), xform(jW + t, halfW), xform(jW, halfW)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layLeaf, _compKey: 'leafLayerId', closed: true, points: [xform(totW - jW - t, 0), xform(totW - jW, 0), xform(totW - jW, halfW), xform(totW - jW - t, halfW)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layArc, _compKey: 'arcLayerId', closed: false, points: mkArcPts(jW, 0, Math.PI / 2, 0), linetype: 'dashed' },
        { id: idFn(), type: 'polyline', layerId: layArc, _compKey: 'arcLayerId', closed: false, points: mkArcPts(totW - jW, 0, Math.PI / 2, Math.PI), linetype: 'dashed' }
      ];
    }

    if (dk === 'sliding_door_plan') {
      // Puerta Corredera / Embutida con flecha direccional
      const W = Math.max(0.40 * u, bRef.doorWidth || 0.90 * u);
      const t = Math.min(0.045 * u, W * 0.10);
      const jW = Math.min(0.04 * u, W * 0.10);
      const jD = Math.min(0.14 * u, W * 0.25);
      const totW = W + jW * 2;
      const layJamb = bRef.jambLayerId || lay;
      const layLeaf = bRef.leafLayerId || lay;
      const offY = bRef.mountMode === 'surface' ? (jD * 0.55) : 0;
      const arrY = 0.14 * u, arrH = 0.06 * u;
      return [
        { id: idFn(), type: 'polyline', layerId: layJamb, _compKey: 'jambLayerId', closed: true, points: [xform(0, -jD / 2), xform(jW, -jD / 2), xform(jW, jD / 2), xform(0, jD / 2)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layJamb, _compKey: 'jambLayerId', closed: true, points: [xform(totW - jW, -jD / 2), xform(totW, -jD / 2), xform(totW, jD / 2), xform(totW - jW, jD / 2)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layLeaf, _compKey: 'leafLayerId', closed: true, points: [xform(jW, offY - t / 2), xform(jW + W, offY - t / 2), xform(jW + W, offY + t / 2), xform(jW, offY + t / 2)], linetype: 'continuous' },
        // Pocket / slide track dashed extension
        { id: idFn(), type: 'line', layerId: layJamb, p1: xform(jW + W, offY), p2: xform(jW + W * 1.75, offY), linetype: 'dashed' },
        // Direction arrow
        { id: idFn(), type: 'line', layerId: layLeaf, p1: xform(jW + W * 0.25, offY + arrY), p2: xform(jW + W * 0.78, offY + arrY), linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: layLeaf, closed: false, points: [xform(jW + W * 0.66, offY + arrY + arrH), xform(jW + W * 0.78, offY + arrY), xform(jW + W * 0.66, offY + arrY - arrH)], linetype: 'continuous' }
      ];
    }

    if (dk === 'column_plan') {
      // Pilar / Columna Estructural (rect o circular con cruz diagonal)
      const W = Math.max(0.12, bRef.width || 0.25);
      const D = Math.max(0.12, bRef.depth || 0.25);
      if (bRef.shape === 'circle') {
        const r = W / 2;
        return [
          { id: idFn(), type: 'circle', layerId: lay, center: xform(0, 0), radius: r, linetype: 'continuous', customLwt: 0.40 },
          { id: idFn(), type: 'line', layerId: lay, p1: xform(-r * 0.707, -r * 0.707), p2: xform(r * 0.707, r * 0.707), linetype: 'continuous', customLwt: 0.15 },
          { id: idFn(), type: 'line', layerId: lay, p1: xform(-r * 0.707, r * 0.707), p2: xform(r * 0.707, -r * 0.707), linetype: 'continuous', customLwt: 0.15 }
        ];
      }
      return [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous', customLwt: 0.40 },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, 0), p2: xform(W, D), linetype: 'continuous', customLwt: 0.15 },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(W, 0), p2: xform(0, D), linetype: 'continuous', customLwt: 0.15 }
      ];
    }

    if (dk === 'sink_plan') {
      // Lavamanos (vanitorio + cubeta ovalada + grifería)
      const W = Math.max(0.40, bRef.width || 0.60);
      const D = Math.max(0.32, bRef.depth || 0.45);
      const bowl = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        bowl.push(xform(W * 0.5 + Math.cos(a) * (W * 0.34), D * 0.46 + Math.sin(a) * (D * 0.30)));
      }
      return [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: bowl, linetype: 'continuous' },
        { id: idFn(), type: 'circle', layerId: lay, center: xform(W * 0.5, D * 0.52), radius: 0.025, linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(W * 0.5, D * 0.92), p2: xform(W * 0.5, D * 0.72), linetype: 'continuous' }
      ];
    }

    if (dk === 'kitchen_sink') {
      // Lavaplatos 2 Cubetas + Secador
      const W = Math.max(0.75, bRef.width || 1.05);
      const D = Math.max(0.42, bRef.depth || 0.50);
      const m = 0.045;
      const b1W = W * 0.34, b2W = W * 0.28;
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(m, m), xform(m + b1W, m), xform(m + b1W, D - m * 1.4), xform(m, D - m * 1.4)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(m * 1.8 + b1W, m), xform(m * 1.8 + b1W + b2W, m), xform(m * 1.8 + b1W + b2W, D - m * 1.4), xform(m * 1.8 + b1W, D - m * 1.4)], linetype: 'continuous' },
        { id: idFn(), type: 'circle', layerId: lay, center: xform(m + b1W * 0.5, D * 0.45), radius: 0.028, linetype: 'continuous' },
        { id: idFn(), type: 'circle', layerId: lay, center: xform(m * 1.8 + b1W + b2W * 0.5, D * 0.45), radius: 0.028, linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(m * 1.4 + b1W, D - m * 0.4), p2: xform(m * 1.4 + b1W, D - m * 2.4), linetype: 'continuous' }
      ];
      // Drainboard ribs
      const dbX0 = m * 2.6 + b1W + b2W, dbX1 = W - m;
      if (dbX1 - dbX0 > 0.08) {
        for (let i = 0; i < 4; i++) {
          const yy = m * 1.5 + ((D - m * 3.2) * i) / 3;
          out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(dbX0, yy), p2: xform(dbX1, yy), linetype: 'continuous' });
        }
      }
      return out;
    }

    if (dk === 'stove_plan') {
      // Encimera / Cocina 4 Platos
      const W = Math.max(0.50, bRef.width || 0.60);
      const D = Math.max(0.45, bRef.depth || 0.60);
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0.03, 0.03), xform(W - 0.03, 0.03), xform(W - 0.03, D - 0.03), xform(0.03, D - 0.03)], linetype: 'continuous' }
      ];
      const burners = [[0.28, 0.30, 0.09], [0.72, 0.30, 0.075], [0.28, 0.72, 0.075], [0.72, 0.72, 0.10]];
      for (const [fx, fy, br] of burners) {
        const cx = W * fx, cy = D * fy;
        out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(cx, cy), radius: br, linetype: 'continuous' });
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(cx - br * 0.7, cy), p2: xform(cx + br * 0.7, cy), linetype: 'continuous' });
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(cx, cy - br * 0.7), p2: xform(cx, cy + br * 0.7), linetype: 'continuous' });
      }
      return out;
    }

    if (dk === 'wheelchair_turn') {
      // Radio de Giro Silla de Ruedas OGUC (Ø 1.50 m)
      const diam = Math.max(1.00, bRef.diameter || 1.50);
      const r = diam / 2;
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const layProy = bRef.axisLayerId || ensureRefLayer('ARQ_PROYECCIONES');
      return [
        { id: idFn(), type: 'circle', layerId: layProy, _compKey: 'axisLayerId', center: xform(0, 0), radius: r, linetype: 'dashed' },
        { id: idFn(), type: 'line', layerId: layProy, p1: xform(-r, 0), p2: xform(r, 0), linetype: 'center' },
        { id: idFn(), type: 'line', layerId: layProy, p1: xform(0, -r), p2: xform(0, r), linetype: 'center' },
        // Minimal wheelchair plan footprint inside
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(-0.28, -0.32), xform(0.28, -0.32), xform(0.28, 0.25), xform(-0.28, 0.25)], linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(-0.34, -0.26), p2: xform(-0.34, 0.16), linetype: 'continuous', customLwt: 0.35 },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0.34, -0.26), p2: xform(0.34, 0.16), linetype: 'continuous', customLwt: 0.35 },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(0, -r * 0.62), text: `Ø ${diam.toFixed(2)} m`, height: 0.13, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: 0 }
      ];
    }

    if (dk === 'parking_plan') {
      // Estacionamiento Normal (2.50x5.00m) o Accesible OGUC (3.60x5.00m con franja 1.10m)
      const isAcc = bRef.accessible === true || bRef.accessible === 'true';
      const W = Math.max(2.20, bRef.width || (isAcc ? 3.60 : 2.50));
      const L = Math.max(4.50, bRef.length || 5.00);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, L), xform(0, L)], linetype: 'dashed' }
      ];
      const bayW = isAcc ? (W - 1.10) : W;
      if (isAcc) {
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(bayW, 0), p2: xform(bayW, L), linetype: 'continuous' });
        for (let y = 0.4; y < L - 0.1; y += 0.55) {
          out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(bayW, y), p2: xform(W, Math.min(L, y + 0.45)), linetype: 'continuous' });
        }
      }
      // Subtle car silhouette inside bay
      const mX = bayW * 0.14, cW = bayW - mX * 2, cL = L * 0.80, cY = L * 0.10;
      out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(mX, cY), xform(mX + cW, cY), xform(mX + cW, cY + cL), xform(mX, cY + cL)], linetype: 'continuous' });
      out.push({ id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(bayW * 0.5, L * 0.5), text: bRef.label || (isAcc ? 'EST. ACC. OGUC' : 'EST.'), height: 0.22, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: bRef.rotation || 0 });
      return out;
    }

    if (dk === 'ramp_plan') {
      // Rampa Accesible OGUC (pasamanos + flecha + pendiente i = 8%)
      const W = Math.max(0.90, bRef.width || 1.20);
      const L = Math.max(1.00, bRef.length || 3.00);
      const txtLay = bRef.textLayerId || ensureRefLayer('ARQ_TEXTOS');
      const hr = 0.05;
      const dir = bRef.flipDir ? -1 : 1;
      const a0 = dir > 0 ? L * 0.12 : L * 0.88;
      const a1 = dir > 0 ? L * 0.88 : L * 0.12;
      const hTip = dir > 0 ? (a1 - 0.28) : (a1 + 0.28);
      return [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(L, 0), xform(L, W), xform(0, W)], linetype: 'continuous' },
        // Handrails both sides
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, hr), p2: xform(L, hr), linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, W - hr), p2: xform(L, W - hr), linetype: 'continuous' },
        // Center direction arrow
        { id: idFn(), type: 'line', layerId: lay, p1: xform(a0, W / 2), p2: xform(a1, W / 2), linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: false, points: [xform(hTip, W / 2 - 0.16), xform(a1, W / 2), xform(hTip, W / 2 + 0.16)], linetype: 'continuous' },
        { id: idFn(), type: 'text', layerId: txtLay, _compKey: 'textLayerId', pos: xform(L * 0.5, W * 0.5 + 0.20), text: bRef.slopeText || 'RAMPA i = 8%', height: 0.14, font: 'Swis721 Cn BT', bold: true, align: 'mc', hAlign: 'center', rotation: bRef.rotation || 0 }
      ];
    }

    if (dk === 'bed_plan') {
      // Cama (1P 0.90 / 2P 1.50 / King 1.80 x 2.00m)
      const W = Math.max(0.80, bRef.width || 1.50);
      const L = Math.max(1.80, bRef.length || 2.00);
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, L), xform(0, L)], linetype: 'continuous' },
        // Folded blanket line
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, L * 0.68), p2: xform(W, L * 0.68), linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(0, L * 0.60), p2: xform(W, L * 0.60), linetype: 'dashed' }
      ];
      // Pillows (1 for single < 1.2m, 2 for double/king)
      const pCnt = W < 1.20 ? 1 : 2;
      const pGap = 0.08, pW = (W - pGap * (pCnt + 1)) / pCnt, pH = 0.36;
      for (let i = 0; i < pCnt; i++) {
        const px0 = pGap + i * (pW + pGap);
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(px0, L - 0.08 - pH), xform(px0 + pW, L - 0.08 - pH), xform(px0 + pW, L - 0.08), xform(px0, L - 0.08)], linetype: 'continuous' });
      }
      return out;
    }

    if (dk === 'table_plan') {
      // Mesa + Sillas (4 / 6 / 8 sillas)
      const W = Math.max(0.80, bRef.width || 1.60);
      const D = Math.max(0.60, bRef.depth || 0.90);
      const seats = parseInt(bRef.seats, 10) || 6;
      const sideCnt = Math.max(1, Math.floor((seats - 2) / 2));
      const chW = 0.42, chD = 0.36, gap = 0.08;
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' }
      ];
      const addChair = (cx, cy, w, d) => {
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(cx - w / 2, cy - d / 2), xform(cx + w / 2, cy - d / 2), xform(cx + w / 2, cy + d / 2), xform(cx - w / 2, cy + d / 2)], linetype: 'continuous' });
      };
      for (let i = 0; i < sideCnt; i++) {
        const cx = (W / sideCnt) * (i + 0.5);
        addChair(cx, -gap - chD / 2, chW, chD);
        addChair(cx, D + gap + chD / 2, chW, chD);
      }
      if (seats >= 4 && seats % 2 === 0 && (seats - sideCnt * 2) >= 2) {
        addChair(-gap - chD / 2, D / 2, chD, chW);
        addChair(W + gap + chD / 2, D / 2, chD, chW);
      }
      return out;
    }

    // === BLOQUES EN ELEVACIÓN / CORTE (v107) ===
    if (dk === 'person_elev') {
      // Escala humana arquitectónica estilizada (H = 1.72 m por defecto, anclada en los pies y=0)
      const H = Math.max(0.80, bRef.height || 1.72);
      const s = H / 1.72;
      const out = [];
      const poly = (pts, closed = false, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed, points: pts.map(([x, y]) => xform(x * s, y * s)), linetype: lt });
      const seg = (x1, y1, x2, y2, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1 * s, y1 * s), p2: xform(x2 * s, y2 * s), linetype: lt });
      // Cabeza
      out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(0.24 * s, 1.61 * s), radius: 0.105 * s, linetype: 'continuous' });
      // Silueta estilizada limpia (hombros, brazos, torso, piernas y pies)
      poly([
        [0.14, 0.00], [0.16, 0.44], [0.18, 0.86], [0.10, 0.88], [0.06, 1.18], [0.09, 1.44],
        [0.18, 1.48], [0.21, 1.50], [0.27, 1.50], [0.30, 1.48], [0.39, 1.44], [0.42, 1.18],
        [0.38, 0.88], [0.30, 0.86], [0.32, 0.44], [0.34, 0.00]
      ], false);
      // Línea interior de piernas + pies
      poly([[0.14, 0.00], [0.21, 0.00], [0.24, 0.78], [0.27, 0.00], [0.34, 0.00]], false);
      // Separación brazos / torso sutil
      seg(0.14, 1.38, 0.13, 0.90);
      seg(0.34, 1.38, 0.35, 0.90);
      return out;
    }

    if (dk === 'tree_elev') {
      // Árbol arquitectónico minimalista en elevación (H = 4.20 m, W = 2.80 m)
      const W = Math.max(1.0, bRef.width || 2.80);
      const H = Math.max(1.5, bRef.height || 4.20);
      const cx = W * 0.5;
      const crownCy = H * 0.64;
      const rx = W * 0.48, ry = H * 0.35;
      const out = [];
      const poly = (pts, closed = false, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed, points: pts.map(([x, y]) => xform(x, y)), linetype: lt });
      const seg = (x1, y1, x2, y2, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1, y1), p2: xform(x2, y2), linetype: lt });
      // Copa orgánica suavizada (polígono lobulado estilo plano de arquitectura)
      const crownPts = [];
      const N = 28;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const wob = 1 + 0.075 * Math.sin(a * 5 + 0.4) + 0.045 * Math.cos(a * 7 - 0.8);
        crownPts.push([cx + Math.cos(a) * rx * wob, crownCy + Math.sin(a) * ry * wob]);
      }
      poly(crownPts, true);
      // Tronco + raíces sutiles
      const tw = Math.max(0.08, W * 0.045);
      poly([[cx - tw * 1.45, 0], [cx - tw, H * 0.38], [cx - tw * 0.65, H * 0.62]], false);
      poly([[cx + tw * 1.45, 0], [cx + tw, H * 0.38], [cx + tw * 0.65, H * 0.62]], false);
      // Ramas interiores estilizadas
      seg(cx, H * 0.44, cx - W * 0.24, H * 0.66);
      seg(cx, H * 0.49, cx + W * 0.23, H * 0.70);
      seg(cx, H * 0.56, cx - W * 0.12, H * 0.78);
      seg(cx, H * 0.58, cx + W * 0.11, H * 0.82);
      // Línea de suelo base
      seg(cx - W * 0.26, 0, cx + W * 0.26, 0);
      return out;
    }

    if (dk === 'car_elev') {
      // Automóvil perfil lateral a escala real (L = 4.35 m, H = 1.48 m)
      const W = Math.max(2.6, bRef.width || 4.35);
      const H = Math.max(1.1, bRef.height || 1.48);
      const sxU = W / 4.35, syU = H / 1.48;
      const out = [];
      const poly = (pts, closed = false) =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed, points: pts.map(([x, y]) => xform(x * sxU, y * syU)), linetype: 'continuous' });
      const seg = (x1, y1, x2, y2) =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1 * sxU, y1 * syU), p2: xform(x2 * sxU, y2 * syU), linetype: 'continuous' });
      const rW = 0.33 * Math.min(sxU, syU);
      // Ruedas (exterior + llanta interior)
      for (const wx of [0.88, 3.45]) {
        out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(wx * sxU, 0.33 * syU), radius: rW, linetype: 'continuous' });
        out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(wx * sxU, 0.33 * syU), radius: rW * 0.56, linetype: 'continuous' });
      }
      // Silueta carrocería (sedán/SUV limpio)
      poly([
        [0.06, 0.30], [0.06, 0.62], [0.22, 0.80], [1.10, 0.90], [1.65, 1.42],
        [2.95, 1.44], [3.62, 0.95], [4.22, 0.88], [4.30, 0.62], [4.28, 0.30],
        [3.84, 0.30], [3.80, 0.54], [3.45, 0.70], [3.10, 0.54], [3.06, 0.30],
        [1.27, 0.30], [1.23, 0.54], [0.88, 0.70], [0.53, 0.54], [0.49, 0.30]
      ], true);
      // Ventanillas laterales (delantera + trasera)
      poly([[1.28, 0.95], [1.72, 1.34], [2.32, 1.35], [2.32, 0.95]], true);
      poly([[2.42, 0.95], [2.42, 1.35], [2.92, 1.35], [3.44, 0.95]], true);
      // Línea de cintura puerta
      seg(1.30, 0.76, 3.05, 0.76);
      return out;
    }

    if (dk === 'double_door_elev') {
      // Puerta Doble Abatible en Elevación (W = 1.60 m, H = 2.15 m) — unit & scale aware
      const W = Math.max(0.60 * u, bRef.width || 1.60 * u);
      const H = Math.max(0.80 * u, bRef.height || 2.15 * u);
      const f = Math.min(0.05 * u, W * 0.06, H * 0.05);
      const gap = Math.min(0.005 * u, W * 0.01);
      const sOff = Math.min(0.02 * u, W * 0.03);
      const hOff = Math.min(0.08 * u, W * 0.08);
      const hY = Math.min(0.98 * u, H * 0.46);
      const hR = Math.min(0.024 * u, W * 0.03);
      const mid = W * 0.5;
      const out = [];
      const rect = (x0, y0, x1, y1, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(x0, y0), xform(x1, y0), xform(x1, y1), xform(x0, y1)], linetype: lt });
      const seg = (x1, y1, x2, y2, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1, y1), p2: xform(x2, y2), linetype: lt });
      // Marco exterior + 2 hojas
      rect(0, 0, W, H);
      rect(f, 0, mid - gap, H - f);
      rect(mid + gap, 0, W - f, H - f);
      // Líneas segmentadas de abatimiento (convergen hacia manillas centrales)
      seg(f, H - f, mid - sOff, H * 0.48, 'dashed');
      seg(f, 0, mid - sOff, H * 0.48, 'dashed');
      seg(W - f, H - f, mid + sOff, H * 0.48, 'dashed');
      seg(W - f, 0, mid + sOff, H * 0.48, 'dashed');
      // Manillas
      out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(mid - hOff, hY), radius: hR, linetype: 'continuous' });
      out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(mid + hOff, hY), radius: hR, linetype: 'continuous' });
      return out;
    }

    if (dk === 'sliding_win_elev') {
      // Ventanal Corredero en Elevación (W = 2.40 m, H = 2.20 m, 2 o 3 hojas) — unit & scale aware
      const W = Math.max(0.50 * u, bRef.width || 2.40 * u);
      const H = Math.max(0.40 * u, bRef.height || 2.20 * u);
      const leaves = Math.max(2, Math.min(4, parseInt(bRef.leaves, 10) || 2));
      const f = Math.min(0.05 * u, W * 0.05, H * 0.06);
      const out = [];
      const rect = (x0, y0, x1, y1) =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(x0, y0), xform(x1, y0), xform(x1, y1), xform(x0, y1)], linetype: 'continuous' });
      const seg = (x1, y1, x2, y2, lt = 'continuous') =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1, y1), p2: xform(x2, y2), linetype: lt });
      // Marco exterior
      rect(0, 0, W, H);
      const leafW = Math.max(0.10 * u, (W - f * 2) / leaves);
      const inF = Math.min(0.04 * u, leafW * 0.12, Math.max(0.01 * u, (H - f * 2) * 0.12));
      for (let i = 0; i < leaves; i++) {
        const lx0 = f + i * leafW, lx1 = lx0 + leafW;
        rect(lx0, f, lx1, H - f);
        rect(lx0 + inF, f + inF, lx1 - inF, H - f - inF);
        // Flecha de deslizamiento en el centro de cada hoja
        const mx = (lx0 + lx1) * 0.5, my = H * 0.5;
        const arr = Math.min(0.24 * u, leafW * 0.24);
        const ahX = Math.min(0.06 * u, arr * 0.45);
        const ahY = Math.min(0.045 * u, arr * 0.35);
        const dir = (i % 2 === 0) ? 1 : -1;
        seg(mx - arr * dir, my, mx + arr * dir, my);
        seg(mx + arr * dir, my, mx + (arr - ahX) * dir, my + ahY);
        seg(mx + arr * dir, my, mx + (arr - ahX) * dir, my - ahY);
        // Reflejos diagonales de cristal en esquina superior
        const gPad = Math.min(0.14 * u, leafW * 0.20);
        const gLen = Math.min(0.18 * u, leafW * 0.26, H * 0.16);
        if (leafW > 0.35 * u && H > 0.45 * u) {
          seg(lx0 + gPad, H - f - gPad - gLen, lx0 + gPad + gLen, H - f - gPad);
          seg(lx0 + gPad + gLen * 0.44, H - f - gPad - gLen, lx0 + gPad + gLen * 1.22, H - f - gPad - gLen * 0.22);
        }
      }
      return out;
    }

    if (dk === 'railing_elev') {
      // Baranda / Balcón en Elevación (W = 2.40 m, H = 1.05 m OGUC, barrotes auto-distribuidos)
      const W = Math.max(0.60, bRef.width || 2.40);
      const H = Math.max(0.85, bRef.height || 1.05);
      const spacing = Math.max(0.08, Math.min(0.30, parseFloat(bRef.barSpacing) || 0.12));
      const style = bRef.railStyle || 'bars';
      const out = [];
      const rect = (x0, y0, x1, y1) =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(x0, y0), xform(x1, y0), xform(x1, y1), xform(x0, y1)], linetype: 'continuous' });
      const seg = (x1, y1, x2, y2) =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1, y1), p2: xform(x2, y2), linetype: 'continuous' });
      // Pasamanos superior (4 cm) + travesaño inferior (a 8 cm del suelo)
      rect(0, H - 0.045, W, H);
      rect(0, 0.07, W, 0.105);
      // Postes extremos
      rect(0, 0, 0.04, H - 0.045);
      rect(W - 0.04, 0, W, H - 0.045);
      if (style === 'glass') {
        // Paños de vidrio templado con postes cada ~1.20 m
        const panels = Math.max(1, Math.round(W / 1.20));
        const pw = (W - 0.08) / panels;
        for (let i = 0; i < panels; i++) {
          const px0 = 0.04 + i * pw, px1 = px0 + pw;
          if (i > 0) rect(px0 - 0.018, 0, px0 + 0.018, H - 0.045);
          // Destello diagonal de vidrio
          const cx = (px0 + px1) * 0.5, cy = H * 0.52;
          seg(cx - 0.10, cy - 0.10, cx + 0.10, cy + 0.10);
          seg(cx - 0.04, cy - 0.10, cx + 0.10, cy + 0.04);
        }
      } else {
        // Barrotes verticales OGUC (<= 12 cm separación)
        const nBars = Math.max(2, Math.floor((W - 0.08) / spacing));
        const step = (W - 0.08) / nBars;
        for (let i = 1; i < nBars; i++) {
          const bx = 0.04 + i * step;
          seg(bx, 0.105, bx, H - 0.045);
        }
      }
      return out;
    }

    if (dk === 'stair_elev') {
      // Escalera Paramétrica en Corte / Elevación (peldaños + losa inclinada + pasamanos a 0.90m)
      const steps = Math.max(3, Math.min(24, parseInt(bRef.steps, 10) || 12));
      const tread = Math.max(0.22, Math.min(0.36, parseFloat(bRef.tread) || 0.28));
      const riser = Math.max(0.14, Math.min(0.22, parseFloat(bRef.riser) || 0.18));
      const slabT = 0.15;
      const totX = steps * tread, totY = steps * riser;
      const out = [];
      const poly = (pts, closed = false) =>
        out.push({ id: idFn(), type: 'polyline', layerId: lay, closed, points: pts.map(([x, y]) => xform(x, y)), linetype: 'continuous' });
      const seg = (x1, y1, x2, y2) =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1, y1), p2: xform(x2, y2), linetype: 'continuous' });
      // Perfil superior escalonado + retorno de losa inclinada inferior
      const pts = [[0, 0]];
      for (let i = 0; i < steps; i++) {
        pts.push([i * tread, (i + 1) * riser]);
        pts.push([(i + 1) * tread, (i + 1) * riser]);
      }
      pts.push([totX, totY - slabT]);
      pts.push([tread, 0]);
      poly(pts, true);
      // Pasamanos a 0.90 m sobre la línea de nariz + postes
      const railH = 0.90;
      seg(0, riser + railH, totX, totY + railH);
      seg(0, riser + railH - 0.04, totX, totY + railH - 0.04);
      const postCount = Math.max(2, Math.ceil(steps / 4));
      for (let p = 0; p <= postCount; p++) {
        const frac = p / postCount;
        const px = frac * totX;
        const pyBase = Math.min(totY, Math.ceil(frac * steps) * riser);
        const pyTop = riser + frac * (totY - riser) + railH;
        seg(px, pyBase, px, pyTop);
      }
      return out;
    }

    if (dk === 'roof_slope') {
      // Símbolo de Pendiente de Techumbre en Elevación/Corte (i = 25%)
      const W = Math.max(0.50, bRef.width || 1.10);
      const pct = Math.max(1, Math.min(200, parseFloat(bRef.slopePct) || 25));
      const H = W * (pct / 100);
      const txtLay = bRef.textLayerId || lay;
      const out = [];
      const seg = (x1, y1, x2, y2) =>
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(x1, y1), p2: xform(x2, y2), linetype: 'continuous' });
      // Triángulo de pendiente + flecha descendente sobre hipotenusa
      seg(0, 0, W, 0);
      seg(W, 0, W, H);
      seg(0, 0, W, H);
      const ang = Math.atan2(H, W);
      const ax0 = W * 0.15, ay0 = H * 0.15 + 0.12;
      const ax1 = W * 0.85, ay1 = H * 0.85 + 0.12;
      seg(ax0, ay0, ax1, ay1);
      // Punta de flecha apuntando hacia la caída (hacia x=0)
      const head = 0.14;
      seg(ax0, ay0, ax0 + Math.cos(ang - 0.42) * head, ay0 + Math.sin(ang - 0.42) * head);
      seg(ax0, ay0, ax0 + Math.cos(ang + 0.42) * head, ay0 + Math.sin(ang + 0.42) * head);
      out.push({
        id: idFn(), type: 'text', layerId: txtLay,
        pos: xform(W * 0.50, H * 0.50 + 0.24),
        text: bRef.label || `i = ${pct}%`,
        height: 0.14, font: 'Swis721 Cn BT', align: 'bc', hAlign: 'center',
        rotation: (bRef.rotation || 0) + (bRef.flipX ? -ang : ang) * (180 / Math.PI)
      });
      return out;
    }

    // === BLOQUES COMPLEMENTARIOS EN PLANTA (v107) ===
    if (dk === 'shower_plan') {
      // Receptáculo de Ducha (0.90 × 0.90 m)
      const W = Math.max(0.70, bRef.width || 0.90);
      const D = Math.max(0.70, bRef.depth || 0.90);
      const p = 0.05;
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(p, p), xform(W - p, p), xform(W - p, D - p), xform(p, D - p)], linetype: 'continuous' },
        { id: idFn(), type: 'circle', layerId: lay, center: xform(W * 0.5, D * 0.5), radius: 0.045, linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(p, p), p2: xform(W * 0.5 - 0.032, D * 0.5 - 0.032), linetype: 'dashed' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(W - p, p), p2: xform(W * 0.5 + 0.032, D * 0.5 - 0.032), linetype: 'dashed' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(W - p, D - p), p2: xform(W * 0.5 + 0.032, D * 0.5 + 0.032), linetype: 'dashed' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(p, D - p), p2: xform(W * 0.5 - 0.032, D * 0.5 + 0.032), linetype: 'dashed' },
        // Grifería en pared superior
        { id: idFn(), type: 'line', layerId: lay, p1: xform(W * 0.5, D - 0.02), p2: xform(W * 0.5, D - 0.14), linetype: 'continuous' }
      ];
      return out;
    }

    if (dk === 'tub_plan') {
      // Tina / Bañera en Planta (1.50 × 0.70 m)
      const W = Math.max(1.20, bRef.width || 1.50);
      const D = Math.max(0.60, bRef.depth || 0.70);
      const m = 0.07, ch = 0.12;
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' },
        // Cubeta interior achaflanada ergonómica
        {
          id: idFn(), type: 'polyline', layerId: lay, closed: true,
          points: [
            xform(m + ch, m), xform(W - m - 0.05, m), xform(W - m, m + 0.05),
            xform(W - m, D - m - 0.05), xform(W - m - 0.05, D - m), xform(m + ch, D - m),
            xform(m, D - m - ch), xform(m, m + ch)
          ],
          linetype: 'continuous'
        },
        { id: idFn(), type: 'circle', layerId: lay, center: xform(W - 0.22, D * 0.5), radius: 0.038, linetype: 'continuous' },
        { id: idFn(), type: 'line', layerId: lay, p1: xform(W - 0.02, D * 0.5), p2: xform(W - 0.14, D * 0.5), linetype: 'continuous' }
      ];
      return out;
    }

    if (dk === 'sofa_plan') {
      // Sofá Modular en Planta (2.10 × 0.85 m, 2 o 3 cuerpos)
      const W = Math.max(1.20, bRef.width || 2.10);
      const D = Math.max(0.75, bRef.depth || 0.85);
      const seats = Math.max(2, Math.min(4, parseInt(bRef.seats, 10) || 3));
      const arm = 0.14, back = 0.18;
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(W, 0), xform(W, D), xform(0, D)], linetype: 'continuous' },
        // Respaldo y apoyabrazos
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, D - back), xform(W, D - back), xform(W, D), xform(0, D)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(arm, 0), xform(arm, D - back), xform(0, D - back)], linetype: 'continuous' },
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(W - arm, 0), xform(W, 0), xform(W, D - back), xform(W - arm, D - back)], linetype: 'continuous' }
      ];
      const innerW = W - arm * 2;
      const cw = innerW / seats;
      for (let i = 1; i < seats; i++) {
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(arm + i * cw, 0.02), p2: xform(arm + i * cw, D - back), linetype: 'continuous' });
      }
      return out;
    }

    if (dk === 'stair_plan') {
      // Escalera en Planta (W = 1.00 m, 12 peldaños, línea de corte 45° + flecha SUBE)
      const W = Math.max(0.80, bRef.width || 1.00);
      const steps = Math.max(4, Math.min(22, parseInt(bRef.steps, 10) || 12));
      const tread = Math.max(0.22, Math.min(0.35, parseFloat(bRef.tread) || 0.28));
      const L = steps * tread;
      const txtLay = bRef.textLayerId || lay;
      const out = [
        { id: idFn(), type: 'polyline', layerId: lay, closed: true, points: [xform(0, 0), xform(L, 0), xform(L, W), xform(0, W)], linetype: 'continuous' }
      ];
      for (let i = 1; i < steps; i++) {
        out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(i * tread, 0), p2: xform(i * tread, W), linetype: 'continuous' });
      }
      // Línea de dirección central + círculo de inicio + punta de flecha
      const my = W * 0.5;
      out.push({ id: idFn(), type: 'circle', layerId: lay, center: xform(tread * 0.5, my), radius: 0.045, linetype: 'continuous' });
      out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(tread * 0.5, my), p2: xform(L - tread * 0.3, my), linetype: 'continuous' });
      out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(L - tread * 0.3, my), p2: xform(L - tread * 0.3 - 0.16, my + 0.12), linetype: 'continuous' });
      out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(L - tread * 0.3, my), p2: xform(L - tread * 0.3 - 0.16, my - 0.12), linetype: 'continuous' });
      // Línea de corte diagonal sutil
      const cutX = L * 0.58;
      out.push({ id: idFn(), type: 'line', layerId: lay, p1: xform(cutX - 0.18, -0.06), p2: xform(cutX + 0.18, W + 0.06), linetype: 'dashed' });
      out.push({
        id: idFn(), type: 'text', layerId: txtLay,
        pos: xform(tread * 1.6, my + 0.12),
        text: 'SUBE', height: 0.11, font: 'Swis721 Cn BT', align: 'bl', hAlign: 'left',
        rotation: bRef.rotation || 0
      });
      return out;
    }

    return null;
  }

  function getDynamicBlockSnapPoints(ent) {
    // Only the highlighted key corner / anchor points of each dynamic block (never noisy internal sub-lines!)
    const dk = ent.dynKind || (ent.isDynamicDoor ? 'door_plan' : null);
    if (!dk) return ent.pos ? [{ x: ent.pos.x, y: ent.pos.y, type: 'INS' }] : [];
    const rad = ((ent.rotation || 0) * Math.PI) / 180;
    const c = Math.cos(rad), si = Math.sin(rad);
    const sx = ent.flipX ? -1 : 1, sy = ent.flipY ? -1 : 1;
    const fn = (lx, ly) => ({ x: ent.pos.x + (lx * sx * c - ly * sy * si), y: ent.pos.y + (lx * sx * si + ly * sy * c) });

    if (dk === 'door_plan') {
      const W = ent.doorWidth || 0.80;
      const jW = 0.04;
      return [
        { x: ent.pos.x, y: ent.pos.y, type: 'MID' },
        { ...fn(W + jW * 2, 0), type: 'MID' },
        { ...fn(jW, W), type: 'END' }
      ];
    }
    if (dk === 'door_elev') {
      const W = ent.width || 0.90, H = ent.height || 2.10;
      return [
        { x: ent.pos.x, y: ent.pos.y, type: 'INS' },
        { ...fn(W, 0), type: 'END' },
        { ...fn(W, H), type: 'END' },
        { ...fn(0, H), type: 'END' }
      ];
    }
    if (dk === 'win_plan') {
      const W = ent.width || 1.20, D = ent.depth || 0.15;
      return [
        { x: ent.pos.x, y: ent.pos.y, type: 'INS' },
        { ...fn(W, 0), type: 'END' },
        { ...fn(W, D), type: 'END' },
        { ...fn(0, D), type: 'END' }
      ];
    }
    if (dk === 'win_elev') {
      const W = ent.width || 1.50, H = ent.height || 1.20;
      return [
        { x: ent.pos.x, y: ent.pos.y, type: 'INS' },
        { ...fn(W, 0), type: 'END' },
        { ...fn(W, H), type: 'END' },
        { ...fn(0, H), type: 'END' }
      ];
    }
    if (dk === 'section_line') {
      const p1 = ent.p1 || ent.pos, p2 = ent.p2 || { x: p1.x + 6, y: p1.y };
      return [{ x: p1.x, y: p1.y, type: 'END' }, { x: p2.x, y: p2.y, type: 'END' }];
    }
    if (dk === 'text_line') {
      const p1 = ent.p1 || ent.pos, p2 = ent.p2 || { x: p1.x + 8, y: p1.y };
      return [
        { x: p1.x, y: p1.y, type: 'END' },
        { x: p2.x, y: p2.y, type: 'END' },
        { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2, type: 'MID' }
      ];
    }
    return ent.pos ? [{ x: ent.pos.x, y: ent.pos.y, type: 'INS' }] : [];
  }

  function getSmartBlockSnapPointsMm(pe) {
    // Only the highlighted anchor / corner points of each Layout smart block
    if (!pe || !pe.pos) return [];
    const x = pe.pos.x, y = pe.pos.y;
    if (pe.smartKind === 'nota' || pe.smartKind === 'planimetria' || pe.smartKind === 'planimetria_norte' || pe.smartKind === 'modificaciones') {
      return [{ x, y, type: 'INS' }];
    }
    const b = getSmartBlockBoundsMm(pe);
    return [
      { x: b.x, y: b.y, type: 'INS' },
      { x: b.x + b.w, y: b.y, type: 'END' },
      { x: b.x + b.w, y: b.y + b.h, type: 'END' },
      { x: b.x, y: b.y + b.h, type: 'END' }
    ];
  }

  function getDynamicBlockGrips(ent) {
    const dk = ent.dynKind || (ent.isDynamicDoor ? 'door_plan' : null);
    if (!dk) return null;
    const u = getDynUnitScale(ent);
    const rad = ((ent.rotation || 0) * Math.PI) / 180;
    const c = Math.cos(rad), si = Math.sin(rad);
    const sx = ent.flipX ? -1 : 1, sy = ent.flipY ? -1 : 1;
    const fn = (lx, ly) => ({ x: ent.pos.x + (lx * sx * c - ly * sy * si), y: ent.pos.y + (lx * sx * si + ly * sy * c) });

    if (dk === 'door_plan') {
      const W = ent.doorWidth || 0.80 * u;
      const jW = Math.min(0.04 * u, W * 0.12);
      const totW = W + jW * 2;
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(totW, 0), { _gripRole: 'width' }),
        Object.assign(fn(jW + W * 0.7071, W * 0.7071), { _gripRole: 'rotate' }),
        Object.assign(fn(totW * 0.5, -0.18 * u), { _gripRole: 'flipX' }),
        Object.assign(fn(-0.18 * u, W * 0.5), { _gripRole: 'flipY' })
      ];
    }
    if (dk === 'door_elev') {
      const W = ent.width || 0.90 * u, H = ent.height || 2.10 * u;
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(W, H), { _gripRole: 'sizeWH' }),
        Object.assign(fn(W * 0.5, -0.22 * u), { _gripRole: 'flipX' })
      ];
    }
    if (dk === 'win_plan') {
      const W = ent.width || 1.20 * u, D = ent.depth || 0.15 * u;
      if (ent.winLocked) {
        return [
          Object.assign(fn(W * 0.5, D * 0.5), { _gripRole: 'base' }),
          Object.assign(fn(W * 0.5, -0.28 * u), { _gripRole: 'winLockToggle', _locked: true })
        ];
      }
      return [
        Object.assign(fn(W * 0.5, D * 0.5), { _gripRole: 'base' }),
        Object.assign(fn(0, D * 0.5), { _gripRole: 'widthLeft' }),
        Object.assign(fn(W, D * 0.5), { _gripRole: 'width' }),
        Object.assign(fn(W * 0.5, D), { _gripRole: 'depth' }),
        Object.assign(fn(W * 0.5, -0.28 * u), { _gripRole: 'rotate' })
      ];
    }
    if (dk === 'win_elev') {
      const W = ent.width || 1.50 * u, H = ent.height || 1.20 * u;
      if (ent.winLocked) {
        return [
          { ...ent.pos, _gripRole: 'base' },
          Object.assign(fn(W * 0.5, H * 0.5), { _gripRole: 'winLockToggle', _locked: true })
        ];
      }
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(W, H), { _gripRole: 'sizeWH' }),
        Object.assign(fn(W * 0.5, H + 0.24 * u), { _gripRole: 'visToggle', _label: `${ent.leaves || 2}H ▾` })
      ];
    }
    if (dk === 'section_line') {
      const p1 = ent.p1 || ent.pos, p2 = ent.p2 || { x: p1.x + 6, y: p1.y };
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const dx = p2.x - p1.x, dy = p2.y - p1.y, L = Math.hypot(dx, dy) || 1;
      const dir = ent.flipDir ? -1 : 1;
      return [
        { ...p1, _gripRole: 'p1' },
        { ...p2, _gripRole: 'p2' },
        { x: mid.x + (-dy / L) * 0.45 * dir, y: mid.y + (dx / L) * 0.45 * dir, _gripRole: 'flipY' }
      ];
    }
    if (dk === 'text_line' || dk === 'grid_axis') {
      const p1 = ent.p1 || ent.pos, p2 = ent.p2 || { x: p1.x + 8, y: p1.y };
      return [
        { ...p1, _gripRole: 'p1' },
        { ...p2, _gripRole: 'p2' },
        { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2, _gripRole: 'midMove' }
      ];
    }
    if (['level_plan', 'level_elev', 'tag_bubble', 'north_arrow', 'wheelchair_turn'].includes(dk)) {
      const rOff = dk === 'wheelchair_turn' ? ((ent.diameter || 1.50) * 0.55) : Math.max(0.32, (ent.radius || ent.size || 0.25) * 1.45);
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(rOff, 0), { _gripRole: 'rotate' })
      ];
    }
    if (['double_door_plan', 'sliding_door_plan'].includes(dk)) {
      const W = ent.doorWidth || 1.20 * u;
      const jW = Math.min(0.04 * u, W * 0.10), totW = W + jW * 2;
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(totW, 0), { _gripRole: 'width' }),
        Object.assign(fn(totW * 0.5, Math.max(0.35 * u, W * 0.4)), { _gripRole: 'rotate' }),
        Object.assign(fn(totW * 0.5, -0.22 * u), { _gripRole: 'flipY' })
      ];
    }
    if (['double_door_elev', 'sliding_win_elev', 'railing_elev', 'tree_elev', 'car_elev'].includes(dk)) {
      const W = ent.width || 2.0 * u, H = ent.height || 2.0 * u;
      if (dk === 'sliding_win_elev' && ent.winLocked) {
        return [
          { ...ent.pos, _gripRole: 'base' },
          Object.assign(fn(W * 0.5, H * 0.5), { _gripRole: 'winLockToggle', _locked: true })
        ];
      }
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(W, 0), { _gripRole: 'width' }),
        Object.assign(fn(W, H), { _gripRole: 'sizeWH' }),
        Object.assign(fn(W * 0.5, -0.22 * u), { _gripRole: 'flipX' })
      ];
    }
    if (dk === 'person_elev') {
      const H = ent.height || 1.72, W = 0.48 * (H / 1.72);
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(W * 0.5, H), { _gripRole: 'sizeWH' }),
        Object.assign(fn(W * 0.5, -0.18), { _gripRole: 'flipX' })
      ];
    }
    if (dk === 'stair_elev' || dk === 'roof_slope') {
      const W = dk === 'stair_elev' ? ((ent.steps || 12) * (ent.tread || 0.28)) : (ent.width || 1.10);
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(W, 0), { _gripRole: 'rotate' }),
        Object.assign(fn(W * 0.5, -0.24), { _gripRole: 'flipX' })
      ];
    }
    if (['column_plan', 'sink_plan', 'kitchen_sink', 'stove_plan', 'parking_plan', 'ramp_plan', 'bed_plan', 'table_plan', 'shower_plan', 'tub_plan', 'sofa_plan', 'stair_plan'].includes(dk)) {
      const W = dk === 'stair_plan' ? ((ent.steps || 12) * (ent.tread || 0.28)) : (ent.width || 1.0);
      return [
        { ...ent.pos, _gripRole: 'base' },
        Object.assign(fn(W, 0), { _gripRole: 'rotate' }),
        Object.assign(fn(W * 0.5, -0.24), { _gripRole: 'flipX' })
      ];
    }
    return null;
  }

  function handleDynamicBlockInstantGrip(ent, idx, grip) {
    const B = bridge();
    const dk = ent.dynKind || (ent.isDynamicDoor ? 'door_plan' : null);
    if (!dk || !grip) return false;
    if (grip._gripRole === 'flipX') {
      const u = getDynUnitScale(ent);
      B.pushUndo();
      if (dk === 'door_plan' || dk === 'double_door_plan' || dk === 'sliding_door_plan') {
        const W = ent.doorWidth || (dk === 'door_plan' ? 0.80 * u : 1.20 * u);
        const jW = Math.min(0.04 * u, W * 0.12);
        const totW = W + jW * 2;
        const sxOld = ent.flipX ? -1 : 1;
        const rad = ((ent.rotation || 0) * Math.PI) / 180;
        // Shift hinge pos to opposite jamb so the door flips 100% IN-PLACE inside its wall opening!
        ent.pos = {
          x: ent.pos.x + totW * sxOld * Math.cos(rad),
          y: ent.pos.y + totW * sxOld * Math.sin(rad)
        };
      } else if (dk === 'door_elev' || dk === 'double_door_elev' || dk === 'sliding_win_elev') {
        const W = ent.width || (dk === 'door_elev' ? 0.90 * u : (dk === 'double_door_elev' ? 1.60 * u : 2.40 * u));
        const sxOld = ent.flipX ? -1 : 1;
        const rad = ((ent.rotation || 0) * Math.PI) / 180;
        ent.pos = {
          x: ent.pos.x + W * sxOld * Math.cos(rad),
          y: ent.pos.y + W * sxOld * Math.sin(rad)
        };
      }
      ent.flipX = !ent.flipX;
      B.autoSave(); B.render();
      B.showToast('Volteado en su posición');
      return true;
    }
    if (grip._gripRole === 'flipY') {
      B.pushUndo();
      if (dk === 'section_line') ent.flipDir = !ent.flipDir;
      else ent.flipY = !ent.flipY;
      B.autoSave(); B.render();
      B.showToast(dk === 'section_line' ? 'Sentido de corte invertido' : 'Abatimiento volteado');
      return true;
    }
    if (grip._gripRole === 'winLockToggle') {
      B.pushUndo();
      ent.winLocked = !ent.winLocked;
      B.autoSave(); B.render();
      B.showToast(ent.winLocked
        ? '🔒 Medida bloqueada (se puede mover con cotas provisorias o grip base)'
        : '🔓 Ventana desbloqueada (dimensiones modificables con pinzamientos)');
      return true;
    }
    if (grip._gripRole === 'visToggle' && dk === 'win_elev') {
      B.pushUndo();
      const cur = parseInt(ent.leaves, 10) || 2;
      ent.leaves = cur === 2 ? 3 : (cur === 3 ? 1 : 2);
      B.autoSave(); B.render();
      B.showToast(`Ventana Elevación · ${ent.leaves} hoja${ent.leaves > 1 ? 's' : ''}`);
      return true;
    }
    return false;
  }

  function updateDynamicBlockGrip(ent, idx, gripRole, worldPt) {
    const B = bridge();
    const dk = ent.dynKind || (ent.isDynamicDoor ? 'door_plan' : null);
    if (!dk) return false;
    // When window is locked, preserve its dimensions/rotation strictly while STILL allowing 'base' repositioning!
    if (ent.winLocked && gripRole !== 'base' && (dk === 'win_plan' || dk === 'win_elev' || dk === 'sliding_win_elev')) return false;
    const rad = ((ent.rotation || 0) * Math.PI) / 180;
    const c = Math.cos(rad), si = Math.sin(rad);
    const sx = ent.flipX ? -1 : 1, sy = ent.flipY ? -1 : 1;
    const toLocal = (pt) => {
      const dx = pt.x - ent.pos.x, dy = pt.y - ent.pos.y;
      return { x: (dx * c + dy * si) * sx, y: (-dx * si + dy * c) * sy };
    };

    const snapPolarAround = (anchor, pt) => {
      if (!B || !B.state) return pt;
      const dx = pt.x - anchor.x, dy = pt.y - anchor.y, len = Math.hypot(dx, dy);
      if (len < 1e-4) return pt;
      const ucsDeg = ((B.state.ucs?.angle || 0) * 180) / Math.PI;
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (B.state.ortho) {
        const sn = Math.round((rawDeg - ucsDeg) / 90) * 90 + ucsDeg;
        const r = (sn * Math.PI) / 180;
        return { x: anchor.x + Math.cos(r) * len, y: anchor.y + Math.sin(r) * len };
      }
      if (B.state.polar) {
        const pStep = (B.state.polarIncrement > 0 && B.state.polarIncrement <= 90) ? B.state.polarIncrement : 45;
        const rel = rawDeg - ucsDeg;
        const nearP = Math.round(rel / pStep) * pStep;
        if (Math.abs(rel - nearP) <= Math.min(10, pStep * 0.42)) {
          const r = ((nearP + ucsDeg) * Math.PI) / 180;
          return { x: anchor.x + Math.cos(r) * len, y: anchor.y + Math.sin(r) * len };
        }
      }
      return pt;
    };

    if (dk === 'section_line' || dk === 'text_line' || dk === 'grid_axis') {
      if (gripRole === 'p1' || idx === 0) {
        const snPt = ent.p2 ? snapPolarAround(ent.p2, worldPt) : worldPt;
        ent.p1 = { ...snPt }; ent.pos = { ...snPt };
      } else if (gripRole === 'p2' || idx === 1) {
        const snPt = ent.p1 ? snapPolarAround(ent.p1, worldPt) : worldPt;
        ent.p2 = { ...snPt };
      } else if (gripRole === 'midMove') {
        const oldMid = { x: (ent.p1.x + ent.p2.x) / 2, y: (ent.p1.y + ent.p2.y) / 2 };
        const dx = worldPt.x - oldMid.x, dy = worldPt.y - oldMid.y;
        ent.p1 = { x: ent.p1.x + dx, y: ent.p1.y + dy };
        ent.p2 = { x: ent.p2.x + dx, y: ent.p2.y + dy };
        ent.pos = { ...ent.p1 };
      }
      return true;
    }

    if (gripRole === 'base' || idx === 0) {
      if (dk === 'win_plan') {
        const W = ent.width || 1.20, D = ent.depth || 0.15;
        const offX = (W * 0.5 * sx) * c - (D * 0.5 * sy) * si;
        const offY = (W * 0.5 * sx) * si + (D * 0.5 * sy) * c;
        ent.pos = { x: worldPt.x - offX, y: worldPt.y - offY };
        return true;
      }
      ent.pos = { ...worldPt };
      return true;
    }
    const uMul = getDynUnitScale(ent);
    if (gripRole === 'widthLeft' && dk === 'win_plan') {
      const loc = toLocal(worldPt);
      const minW = 0.15 * uMul, maxW = 12.0 * uMul, stepW = 0.05 * uMul;
      const oldW = Math.max(minW, ent.width || 1.20 * uMul);
      const snapped = Boolean(B && B.state && B.state.activeSnap);
      const rawNewW = oldW - loc.x;
      const newW = Math.max(minW, Math.min(maxW, snapped ? (Math.round(rawNewW * 1000) / 1000) : (Math.round(rawNewW / stepW) * stepW)));
      const shiftLocalX = oldW - newW;
      const shiftWorldX = (shiftLocalX * sx) * c;
      const shiftWorldY = (shiftLocalX * sx) * si;
      ent.pos = { x: ent.pos.x + shiftWorldX, y: ent.pos.y + shiftWorldY };
      ent.width = +newW.toFixed(4);
      return true;
    }
    if (gripRole === 'width') {
      const loc = toLocal(worldPt);
      const snapped = Boolean(B && B.state && B.state.activeSnap);
      const stepW = 0.05 * uMul;
      if (dk === 'door_plan' || dk === 'double_door_plan' || dk === 'sliding_door_plan') {
        const jW = 0.04 * uMul;
        const rawW = Math.abs(loc.x) - jW * 2;
        ent.doorWidth = +(Math.max(0.30 * uMul, Math.min(8.0 * uMul, snapped ? (Math.round(rawW * 1000) / 1000) : (Math.round(rawW / stepW) * stepW)))).toFixed(4);
      } else {
        const minW = (dk === 'win_plan' ? 0.15 : 0.30) * uMul;
        const maxW = 12.0 * uMul;
        const rawW = Math.abs(loc.x);
        ent.width = +(Math.max(minW, Math.min(maxW, snapped ? (Math.round(rawW * 1000) / 1000) : (Math.round(rawW / stepW) * stepW)))).toFixed(4);
      }
      return true;
    }
    if (gripRole === 'depth') {
      const loc = toLocal(worldPt);
      const snapped = Boolean(B && B.state && B.state.activeSnap);
      const stepD = 0.01 * uMul;
      const rawD = Math.abs(loc.y);
      ent.depth = +(Math.max(0.05 * uMul, Math.min(0.80 * uMul, snapped ? (Math.round(rawD * 1000) / 1000) : (Math.round(rawD / stepD) * stepD)))).toFixed(4);
      return true;
    }
    if (gripRole === 'sizeWH') {
      const loc = toLocal(worldPt);
      const snapped = Boolean(B && B.state && B.state.activeSnap);
      const stepS = 0.05 * uMul;
      if (dk === 'person_elev') {
        const rawH = Math.abs(loc.y);
        ent.height = +(Math.max(0.80 * uMul, Math.min(2.40 * uMul, snapped ? (Math.round(rawH * 1000) / 1000) : (Math.round(rawH / stepS) * stepS)))).toFixed(4);
      } else {
        const rawW = Math.abs(loc.x), rawH = Math.abs(loc.y);
        ent.width = +(Math.max(0.30 * uMul, Math.min(12.0 * uMul, snapped ? (Math.round(rawW * 1000) / 1000) : (Math.round(rawW / stepS) * stepS)))).toFixed(4);
        ent.height = +(Math.max(0.30 * uMul, Math.min(10.0 * uMul, snapped ? (Math.round(rawH * 1000) / 1000) : (Math.round(rawH / stepS) * stepS)))).toFixed(4);
      }
      return true;
    }
    if (gripRole === 'rotate') {
      let ang = (Math.atan2(worldPt.y - ent.pos.y, worldPt.x - ent.pos.x) * 180) / Math.PI;
      if (dk === 'door_plan') ang -= (ent.flipX === ent.flipY ? 45 : -45);
      else if (dk === 'win_plan') ang += 90;
      const ucsDeg = (B && B.state && B.state.ucs) ? ((B.state.ucs.angle || 0) * 180) / Math.PI : 0;
      const snapped = Boolean(B && B.state && B.state.activeSnap && B.state.activeSnap.type !== 'NEAR');
      if (snapped && !(B && B.state && B.state.ortho)) {
        ang = Math.round(ang * 100) / 100;
      } else if (B && B.state && B.state.ortho) {
        ang = Math.round((ang - ucsDeg) / 90) * 90 + ucsDeg;
      } else if (B && B.state && B.state.polar) {
        const pStep = (B.state.polarIncrement > 0 && B.state.polarIncrement <= 90) ? B.state.polarIncrement : 45;
        const rel = ang - ucsDeg;
        const nearP = Math.round(rel / pStep) * pStep;
        const tolP = Math.min(10, pStep * 0.42);
        ang = Math.abs(rel - nearP) <= tolP ? (nearP + ucsDeg) : Math.round(ang / Math.min(5, pStep)) * Math.min(5, pStep);
      } else ang = Math.round(ang / 5) * 5;
      ent.rotation = ang;
      return true;
    }
    return false;
  }

  function createModelDynBlock(kind, pos, wallAng) {
    const B = bridge();
    const uMul = (B && typeof B.getProjectUnitsPerMeter === 'function') ? B.getProjectUnitsPerMeter() : 1;
    const sc = (v) => +(v * uMul).toFixed(4);
    const id = B ? B.uid() : ('db_' + Date.now());
    const deg = ((wallAng || 0) * 180) / Math.PI;
    if (kind === 'door_plan') {
      return {
        id, type: 'blockRef', blockName: 'PUERTA_PLANTA', dynKind: 'door_plan', isDynamicDoor: true,
        doorWidth: sc(0.80), leafThick: sc(0.045), flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_PUERTAS'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'door_elev') {
      return {
        id, type: 'blockRef', blockName: 'PUERTA_ELEVACION', dynKind: 'door_elev',
        width: sc(0.90), height: sc(2.10), flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_PUERTAS'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'win_plan') {
      return {
        id, type: 'blockRef', blockName: 'VENTANA_PLANTA', dynKind: 'win_plan',
        width: sc(1.50), depth: sc(0.15), flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_VENTANAS'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'win_elev_2' || kind === 'win_elev_3') {
      const leaves = kind === 'win_elev_3' ? 3 : 2;
      return {
        id, type: 'blockRef', blockName: `VENTANA_ELEV_${leaves}H`, dynKind: 'win_elev',
        width: sc(leaves === 3 ? 2.10 : 1.50), height: sc(1.20), leaves, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_VENTANAS'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'section_line') {
      return {
        id, type: 'blockRef', blockName: 'SIMBOLOGIA_CORTE', dynKind: 'section_line',
        pos: { ...pos }, p1: { ...pos }, p2: { x: pos.x + 8.0, y: pos.y },
        labelStart: 'A', labelEnd: "A'", flipDir: false, barLen: 0.65, barThick: 0.05, textHeight: DXF_TEXT_MM.sectionLabelM,
        layerId: ensureRefLayer('ARQ_0.4'), barLayerId: ensureRefLayer('ARQ_0.2'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        scale: 1, rotation: 0, linetype: 'dashdotx2'
      };
    }
    if (kind === 'text_line') {
      return {
        id, type: 'blockRef', blockName: 'LINEA_CON_TEXTO', dynKind: 'text_line',
        pos: { ...pos }, p1: { ...pos }, p2: { x: pos.x + 8.0, y: pos.y },
        text: 'Línea de Edificación según C.I.P.',
        font: 'Swis721 Cn BT', textHeight: DXF_TEXT_MM.textLineM, bold: false, italic: false,
        layerId: ensureRefLayer('ARQ_DESLINDES'),
        lineLayerId: ensureRefLayer('ARQ_DESLINDES'),
        textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        scale: 1, rotation: 0, linetype: 'dashed'
      };
    }
    if (kind === 'level_plan') {
      return {
        id, type: 'blockRef', blockName: 'COTA_NIVEL_PLANTA', dynKind: 'level_plan',
        pos: { ...pos }, radius: 0.16, textHeight: 0.14, levelText: '+0.00', subText: 'N.P.T.',
        layerId: ensureRefLayer('ARQ_COTAS'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        flipX: false, flipY: false, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'level_elev') {
      return {
        id, type: 'blockRef', blockName: 'COTA_NIVEL_CORTE', dynKind: 'level_elev',
        pos: { ...pos }, size: 0.22, textHeight: 0.14, levelText: '+2.60', subText: 'N.P.T.',
        layerId: ensureRefLayer('ARQ_COTAS'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        flipX: false, flipY: false, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'grid_axis') {
      return {
        id, type: 'blockRef', blockName: 'EJE_ESTRUCTURAL', dynKind: 'grid_axis',
        pos: { ...pos }, p1: { ...pos }, p2: { x: pos.x, y: pos.y - 8.0 },
        label: 'A', radius: 0.28, bothEnds: true,
        layerId: ensureRefLayer('ARQ_EJES'), axisLayerId: ensureRefLayer('ARQ_EJES'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        scale: 1, rotation: 0, linetype: 'center'
      };
    }
    if (kind === 'tag_bubble') {
      return {
        id, type: 'blockRef', blockName: 'TAG_PUERTA_VENTANA', dynKind: 'tag_bubble',
        pos: { ...pos }, code: 'P-01', subText: '0.80×2.10', radius: 0.24, shape: 'circle',
        layerId: ensureRefLayer('ARQ_TEXTOS'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'north_arrow') {
      return {
        id, type: 'blockRef', blockName: 'NORTE_ARQ', dynKind: 'north_arrow',
        pos: { ...pos }, radius: 0.45,
        layerId: ensureRefLayer('ARQ_0.2'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'double_door_plan') {
      return {
        id, type: 'blockRef', blockName: 'PUERTA_DOBLE', dynKind: 'double_door_plan',
        doorWidth: sc(1.40), leafThick: sc(0.045), flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_PUERTAS'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'sliding_door_plan') {
      return {
        id, type: 'blockRef', blockName: 'PUERTA_CORREDERA', dynKind: 'sliding_door_plan',
        doorWidth: sc(0.90), mountMode: 'pocket', flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_PUERTAS'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'column_plan') {
      return {
        id, type: 'blockRef', blockName: 'PILAR_ESTRUCTURAL', dynKind: 'column_plan',
        width: 0.25, depth: 0.25, shape: 'rect', flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MUROS'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'sink_plan') {
      return {
        id, type: 'blockRef', blockName: 'LAVAMANOS', dynKind: 'sink_plan',
        width: 0.60, depth: 0.45, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'kitchen_sink') {
      return {
        id, type: 'blockRef', blockName: 'LAVAPLATOS_2C', dynKind: 'kitchen_sink',
        width: 1.05, depth: 0.50, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'stove_plan') {
      return {
        id, type: 'blockRef', blockName: 'COCINA_4P', dynKind: 'stove_plan',
        width: 0.60, depth: 0.60, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'wheelchair_turn') {
      return {
        id, type: 'blockRef', blockName: 'GIRO_ACCESIBILIDAD_150', dynKind: 'wheelchair_turn',
        diameter: 1.50, layerId: ensureRefLayer('ARQ_PROYECCIONES'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'parking_plan') {
      return {
        id, type: 'blockRef', blockName: 'ESTACIONAMIENTO', dynKind: 'parking_plan',
        width: 2.50, length: 5.00, accessible: false, label: 'EST.',
        layerId: ensureRefLayer('ARQ_PROYECCIONES'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'ramp_plan') {
      return {
        id, type: 'blockRef', blockName: 'RAMPA_ACCESIBLE', dynKind: 'ramp_plan',
        width: 1.20, length: 3.00, slopeText: 'RAMPA i = 8%', flipDir: false,
        layerId: ensureRefLayer('ARQ_0.2'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'bed_plan') {
      return {
        id, type: 'blockRef', blockName: 'CAMA_2P', dynKind: 'bed_plan',
        width: 1.50, length: 2.00, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'table_plan') {
      return {
        id, type: 'blockRef', blockName: 'MESA_COMEDOR', dynKind: 'table_plan',
        width: 1.60, depth: 0.90, seats: 6, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'person_elev') {
      return {
        id, type: 'blockRef', blockName: 'ESCALA_HUMANA_ELEV', dynKind: 'person_elev',
        height: 1.72, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.1'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'tree_elev') {
      return {
        id, type: 'blockRef', blockName: 'ARBOL_ELEV', dynKind: 'tree_elev',
        width: 2.80, height: 4.20, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.1'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'car_elev') {
      return {
        id, type: 'blockRef', blockName: 'AUTO_ELEV', dynKind: 'car_elev',
        width: 4.35, height: 1.48, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.2'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'double_door_elev') {
      return {
        id, type: 'blockRef', blockName: 'PUERTA_DOBLE_ELEV', dynKind: 'double_door_elev',
        width: sc(1.60), height: sc(2.15), flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_PUERTAS'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'sliding_win_elev') {
      return {
        id, type: 'blockRef', blockName: 'VENTANAL_CORREDERO_ELEV', dynKind: 'sliding_win_elev',
        width: sc(2.40), height: sc(2.20), leaves: 2, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_VENTANAS'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'railing_elev') {
      return {
        id, type: 'blockRef', blockName: 'BARANDA_ELEV', dynKind: 'railing_elev',
        width: 2.40, height: 1.05, barSpacing: 0.12, railStyle: 'bars', flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.2'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'stair_elev') {
      return {
        id, type: 'blockRef', blockName: 'ESCALERA_CORTE', dynKind: 'stair_elev',
        steps: 12, tread: 0.28, riser: 0.18, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.2'), pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'roof_slope') {
      return {
        id, type: 'blockRef', blockName: 'PENDIENTE_TECHO', dynKind: 'roof_slope',
        width: 1.10, slopePct: 25, label: 'i = 25%', flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.2'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: { ...pos }, scale: 1, rotation: 0, linetype: 'byLayer'
      };
    }
    if (kind === 'shower_plan') {
      return {
        id, type: 'blockRef', blockName: 'DUCHA_PLANTA', dynKind: 'shower_plan',
        width: 0.90, depth: 0.90, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'tub_plan') {
      return {
        id, type: 'blockRef', blockName: 'TINA_PLANTA', dynKind: 'tub_plan',
        width: 1.50, depth: 0.70, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'sofa_plan') {
      return {
        id, type: 'blockRef', blockName: 'SOFA_PLANTA', dynKind: 'sofa_plan',
        width: 2.10, depth: 0.85, seats: 3, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_MOBILIARIO'), pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    if (kind === 'stair_plan') {
      return {
        id, type: 'blockRef', blockName: 'ESCALERA_PLANTA', dynKind: 'stair_plan',
        width: 1.00, steps: 12, tread: 0.28, flipX: false, flipY: false,
        layerId: ensureRefLayer('ARQ_0.2'), textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: { ...pos }, scale: 1, rotation: deg, linetype: 'byLayer'
      };
    }
    return null;
  }

  // =========================================================================
  // 3. LAYOUT SMART BLOCKS (NOTA, PLANIMETRÍA, TABLAS OCUPACIÓN, MODIFICACIONES, MARCO CORTE)
  // =========================================================================
  function calcOccRowCap(row) {
    const sup = parseFloat(row.sup) || 0;
    const fac = parseFloat(row.factor) || 0;
    if (sup <= 0 || fac <= 0) return 0;
    return Math.ceil(sup / fac);
  }

  function calcOccTableTotal(pe) {
    if (!pe || !Array.isArray(pe.rows)) return 0;
    return pe.rows.reduce((acc, r) => acc + calcOccRowCap(r), 0);
  }

  function getLayoutOccTotals(cfg) {
    let exist = 0, prop = 0, hasExist = false, hasProp = false;
    if (cfg && Array.isArray(cfg.paperEntities)) {
      for (const pe of cfg.paperEntities) {
        if (pe.type === 'smartBlock' && pe.smartKind === 'occ_exist') {
          exist += calcOccTableTotal(pe); hasExist = true;
        } else if (pe.type === 'smartBlock' && pe.smartKind === 'occ_prop') {
          prop += calcOccTableTotal(pe); hasProp = true;
        }
      }
    }
    return { exist, prop, hasExist, hasProp };
  }

  function createLayoutSmartBlock(kind, posMm) {
    const B = bridge();
    const id = B ? B.uid() : ('sb_' + Date.now());
    const p = { x: Math.round(posMm.x), y: Math.round(posMm.y) };
    if (kind === 'nota') {
      return {
        id, type: 'smartBlock', smartKind: 'nota', layerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: p, wMm: 122, scale: 1,
        title: 'NOTA:',
        subtitle: 'El Presente Proyecto fue confeccionado según :',
        body: '- Levantamiento en Terreno.\n- Planos de Permiso de Edificación y Recepción Definitiva.\n- Certificado de Informaciones Previas (C.I.P.).'
      };
    }
    if (kind === 'planimetria_norte' || kind === 'planimetria') {
      return {
        id, type: 'smartBlock', smartKind: kind, layerId: ensureRefLayer('ARQ_TITULOS'),
        pos: p, title: 'PLANTA DE ARQUITECTURA', scaleText: 'Escala 1:50',
        northAngle: -45, hasNorth: kind === 'planimetria_norte', scale: 1
      };
    }
    if (kind === 'occ_exist') {
      return {
        id, type: 'smartBlock', smartKind: 'occ_exist', layerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: p, wMm: 112,
        headerTitle: 'CARGA DE OCUPACIÓN EXISTENTE',
        totalLabel: 'TOTAL CARGA DE OCUPACIÓN EXISTENTE',
        rows: [
          { destino: 'LOCAL COMERCIAL (EXISTENTE)', sup: 85.0, factor: 10 },
          { destino: 'OFICINA / ADMINISTRACIÓN', sup: 24.0, factor: 10 }
        ]
      };
    }
    if (kind === 'occ_prop') {
      return {
        id, type: 'smartBlock', smartKind: 'occ_prop', layerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: p, wMm: 112,
        headerTitle: 'CARGA DE OCUPACIÓN PROPUESTA',
        totalLabel: 'TOTAL CARGA DE OCUPACIÓN PROPUESTA POR NUEVO DESTINO',
        rows: [
          { destino: 'SALA DE VENTAS ÓPTICA', sup: 62.0, factor: 10 },
          { destino: 'BOX OFTALMOLOGÍA', sup: 18.5, factor: 10 },
          { destino: 'BODEGA / SERVICIOS', sup: 28.5, factor: 40 }
        ]
      };
    }
    if (kind === 'occ_total') {
      return {
        id, type: 'smartBlock', smartKind: 'occ_total', layerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: p, wMm: 112,
        autoLink: true, manualExist: 12, manualProp: 10
      };
    }
    if (kind === 'modificaciones') {
      return {
        id, type: 'smartBlock', smartKind: 'modificaciones',
        layerId: ensureRefLayer('ARQ_0.3'),
        lineLayerId: ensureRefLayer('ARQ_0.3'),
        hatchLayerId: ensureRefLayer('ARQ_ACHURADO_SUP_EXISTENTE'),
        textLayerId: ensureRefLayer('ARQ_TEXTOS'),
        pos: p, title: 'MODIFICACIONES', scale: 1
      };
    }
    if (kind === 'marco_corte') {
      return {
        id, type: 'smartBlock', smartKind: 'marco_corte',
        layerId: ensureRefLayer('ARQ_0.3'),
        pos: p, wMm: 180, hMm: 130, maskWidthMm: 4.0
      };
    }
    return null;
  }

  function getSmartBlockBoundsMm(pe) {
    const x = pe.pos?.x || 0, y = pe.pos?.y || 0;
    const sc = pe.scale || 1;
    if (pe.smartKind === 'nota') {
      const nLines = String(pe.body || '').split(/\r?\n/).length;
      return { x, y, w: (pe.wMm || 122) * sc, h: (26 + nLines * 5.2) * sc };
    }
    if (pe.smartKind === 'planimetria_norte' || pe.smartKind === 'planimetria') {
      return { x, y, w: 96 * sc, h: 17 * sc };
    }
    if (pe.smartKind === 'occ_exist' || pe.smartKind === 'occ_prop') {
      const n = (pe.rows || []).length;
      return { x, y, w: pe.wMm || 112, h: 16 + n * 6.5 + 7.5 };
    }
    if (pe.smartKind === 'occ_total') {
      return { x, y, w: pe.wMm || 112, h: 25 };
    }
    if (pe.smartKind === 'modificaciones') {
      return { x, y, w: 108 * sc, h: 35 * sc };
    }
    if (pe.smartKind === 'marco_corte') {
      return { x, y, w: Math.max(25, pe.wMm || 180), h: Math.max(25, pe.hMm || 130) };
    }
    return { x, y, w: 40, h: 20 };
  }

  function getSmartBlockGripsMm(pe) {
    const x = pe.pos?.x || 0, y = pe.pos?.y || 0;
    const sc = pe.scale || 1;
    if (pe.smartKind === 'planimetria_norte') {
      const cx = x + 7.2 * sc, cy = y + 8.5 * sc, r = 6.5 * sc;
      const rad = ((pe.northAngle ?? -45) * Math.PI) / 180;
      return [
        { x, y, _gripRole: 'base' },
        { x: cx + Math.cos(rad) * (r + 3.2 * sc), y: cy + Math.sin(rad) * (r + 3.2 * sc), _gripRole: 'northRot', _cx: cx, _cy: cy }
      ];
    }
    if (pe.smartKind === 'marco_corte') {
      const w = Math.max(25, pe.wMm || 180), h = Math.max(25, pe.hMm || 130);
      return [
        { x, y, _gripRole: 'topLeft' },
        { x: x + w, y: y + h, _gripRole: 'stretchCorner' }
      ];
    }
    return [{ x, y, _gripRole: 'base' }];
  }

  function updateSmartBlockGripMm(pe, idx, mmPt) {
    const B = bridge();
    if (pe.smartKind === 'planimetria_norte' && idx === 1) {
      const sc = pe.scale || 1;
      const cx = pe.pos.x + 7.2 * sc, cy = pe.pos.y + 8.5 * sc;
      let ang = (Math.atan2(mmPt.y - cy, mmPt.x - cx) * 180) / Math.PI;
      if (B && B.state && B.state.ortho) ang = Math.round(ang / 90) * 90;
      else if (B && B.state && B.state.polar) {
        const pStep = (B.state.polarIncrement > 0 && B.state.polarIncrement <= 90) ? B.state.polarIncrement : 45;
        const nearP = Math.round(ang / pStep) * pStep;
        const tolP = Math.min(6, pStep * 0.35);
        ang = Math.abs(ang - nearP) <= tolP ? nearP : Math.round(ang);
      } else ang = Math.round(ang);
      pe.northAngle = ang;
      return;
    }
    if (pe.smartKind === 'marco_corte') {
      if (idx === 0) {
        const right = pe.pos.x + (pe.wMm || 180);
        const bot = pe.pos.y + (pe.hMm || 130);
        pe.pos = { x: Math.min(mmPt.x, right - 25), y: Math.min(mmPt.y, bot - 25) };
        pe.wMm = Math.max(25, right - pe.pos.x);
        pe.hMm = Math.max(25, bot - pe.pos.y);
      } else {
        pe.wMm = Math.max(25, mmPt.x - pe.pos.x);
        pe.hMm = Math.max(25, mmPt.y - pe.pos.y);
      }
      return;
    }
    pe.pos = { ...mmPt };
  }

  function renderSmartBlockCanvas(ctx, pe, cfg, pToScr, pxPerMm, isSel, isHovErase) {
    const B = bridge();
    const x0 = pe.pos?.x || 0, y0 = pe.pos?.y || 0;
    const sc = pe.scale || 1;
    const pt = (dx, dy) => pToScr({ x: x0 + dx, y: y0 + dy });
    const colMain = isHovErase ? '#ef4444' : (isSel ? '#0284c7' : '#0f172a');

    ctx.save();
    ctx.setLineDash([]);
    ctx.strokeStyle = colMain;
    ctx.fillStyle = colMain;

    const fsMm = (mm) => Math.max(0.6, mm * CAP_TO_EM * pxPerMm);

    if (pe.smartKind === 'nota') {
      // Exact DXF CONFECCIONADO_POR: 5.26 mm bold NOTA: / 5.00 mm regular subtitle / 3.50 mm indented bullets
      const o = pt(0, 0);
      const fT = fsMm(DXF_TEXT_MM.notaTitle * sc);
      const fS = fsMm(DXF_TEXT_MM.notaSub * sc);
      const fB = fsMm(DXF_TEXT_MM.notaBody * sc);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.font = `700 ${fT}px ${SWISS_STACK}`;
      const tStr = pe.title || 'NOTA:';
      ctx.fillText(tStr, o.x, o.y);
      const tW = Math.max(ctx.measureText(tStr).width, 22.8 * sc * pxPerMm);
      ctx.lineWidth = Math.max(0.65, 0.25 * pxPerMm);
      ctx.beginPath(); ctx.moveTo(o.x, o.y + DXF_TEXT_MM.notaTitle * sc * 1.18 * pxPerMm); ctx.lineTo(o.x + tW, o.y + DXF_TEXT_MM.notaTitle * sc * 1.18 * pxPerMm); ctx.stroke();

      const subY = o.y + 11.8 * sc * pxPerMm;
      ctx.font = `400 ${fS}px ${SWISS_STACK}`;
      const sStr = pe.subtitle || 'El Presente Proyecto fue confeccionado según :';
      ctx.fillText(sStr, o.x, subY);
      const sW = ctx.measureText(sStr).width;
      ctx.beginPath(); ctx.moveTo(o.x, subY + DXF_TEXT_MM.notaSub * sc * 1.18 * pxPerMm); ctx.lineTo(o.x + sW, subY + DXF_TEXT_MM.notaSub * sc * 1.18 * pxPerMm); ctx.stroke();

      ctx.font = `400 ${fB}px ${SWISS_STACK}`;
      const lines = String(pe.body || '').split(/\r?\n/);
      lines.forEach((ln, idx) => {
        const yLn = subY + (9.0 + idx * 5.6) * sc * pxPerMm;
        const m = ln.match(/^\s*[-•]\s*(.*)$/);
        if (m) {
          ctx.fillText('-', o.x + 3.8 * sc * pxPerMm, yLn);
          ctx.fillText(m[1], o.x + 12.5 * sc * pxPerMm, yLn);
        } else {
          ctx.fillText(ln, o.x, yLn);
        }
      });
    } else if (pe.smartKind === 'planimetria_norte' || pe.smartKind === 'planimetria') {
      // Exact DXF TIPODEPLANODOSLINEAS3: fine circle (0.15mm) + thick rounded radius needle (0.85mm, NO arrowhead!) + 5.50mm Bold Italic title + 3.00/2.50mm Regular Italic scale
      let textOffMm = 0;
      if (pe.smartKind === 'planimetria_norte') {
        const ctr = pt(7.2 * sc, 8.5 * sc);
        const rPx = 6.5 * sc * pxPerMm;
        const rad = ((pe.northAngle ?? -145) * Math.PI) / 180;
        ctx.lineWidth = Math.max(0.65, 0.18 * pxPerMm);
        ctx.beginPath(); ctx.arc(ctr.x, ctr.y, rPx, 0, Math.PI * 2); ctx.stroke();
        // Clean thick rounded radius needle from center to circle edge (matching media_1795318476656_4e7244fe.png!)
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.8, 0.85 * sc * pxPerMm);
        ctx.beginPath();
        ctx.moveTo(ctr.x, ctr.y);
        ctx.lineTo(ctr.x + Math.cos(rad) * rPx * 0.96, ctr.y + Math.sin(rad) * rPx * 0.96);
        ctx.stroke();
        ctx.restore();
        textOffMm = 17.0 * sc;
      }
      const tp = pt(textOffMm, 1.5 * sc);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.font = `italic 700 ${fsMm(DXF_TEXT_MM.planTitle * sc)}px ${SWISS_STACK}`;
      ctx.fillText(String(pe.title || 'PLANTA ARQUITECTURA').toUpperCase(), tp.x, tp.y);
      const scaleH = (pe.smartKind === 'planimetria_norte' ? DXF_TEXT_MM.planScaleNorth : DXF_TEXT_MM.planScaleNoNorth) * sc;
      ctx.font = `italic 400 ${fsMm(scaleH)}px ${SWISS_STACK}`;
      ctx.fillText(String(pe.scaleText || 'ESCALA 1:50'), tp.x, tp.y + 8.0 * sc * pxPerMm);
    } else if (pe.smartKind === 'occ_exist' || pe.smartKind === 'occ_prop') {
      // image8.png — exact DXF: 2.01 mm uniform text height across all cells
      const W = (pe.wMm || 118);
      const cols = [0, 0.46, 0.62, 0.84, 1.0];
      const hTitle = 6.8, hCol = 9.8, hRow = 6.6, hTot = 7.6;
      const rows = Array.isArray(pe.rows) ? pe.rows : [];
      const totalH = hTitle + hCol + rows.length * hRow + hTot;
      const o = pt(0, 0);
      const wPx = W * pxPerMm, hPx = totalH * pxPerMm;
      const monoCol = isHovErase ? '#ef4444' : (isSel ? '#0284c7' : '#000000');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(o.x, o.y, wPx, hPx);
      ctx.strokeStyle = monoCol;
      ctx.lineWidth = Math.max(0.85, 0.28 * pxPerMm);
      ctx.strokeRect(o.x, o.y, wPx, hPx);

      const drawHL = (yy) => { ctx.beginPath(); ctx.moveTo(o.x, o.y + yy * pxPerMm); ctx.lineTo(o.x + wPx, o.y + yy * pxPerMm); ctx.stroke(); };
      const drawVL = (xx, yA, yB) => { ctx.beginPath(); ctx.moveTo(o.x + xx * pxPerMm, o.y + yA * pxPerMm); ctx.lineTo(o.x + xx * pxPerMm, o.y + yB * pxPerMm); ctx.stroke(); };

      ctx.lineWidth = Math.max(0.55, 0.18 * pxPerMm);
      drawHL(hTitle);
      drawHL(hTitle + hCol);
      for (let i = 1; i <= rows.length; i++) drawHL(hTitle + hCol + i * hRow);
      for (let c = 1; c < cols.length - 1; c++) {
        drawVL(W * cols[c], hTitle, hTitle + hCol + rows.length * hRow);
      }
      drawVL(W * cols[3], hTitle + hCol + rows.length * hRow, totalH);

      const fOcc = fsMm(DXF_TEXT_MM.occText);
      ctx.fillStyle = monoCol;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = `700 ${fOcc}px ${SWISS_STACK}`;
      ctx.fillText(pe.headerTitle || 'CARGA DE OCUPACIÓN', o.x + wPx / 2, o.y + (hTitle / 2) * pxPerMm, wPx - 4 * pxPerMm);

      const colY = o.y + (hTitle + hCol / 2) * pxPerMm;
      ctx.fillText('DESTINO', o.x + W * 0.23 * pxPerMm, colY, W * 0.43 * pxPerMm);
      ctx.fillText('SUP M2', o.x + W * 0.54 * pxPerMm, colY, W * 0.14 * pxPerMm);
      ctx.fillText('M2 X PERSONA', o.x + W * 0.73 * pxPerMm, colY - 1.7 * pxPerMm, W * 0.20 * pxPerMm);
      ctx.font = `400 ${fsMm(DXF_TEXT_MM.occText * 0.85)}px ${SWISS_STACK}`;
      ctx.fillText('Según Art. 4.2.4 O.G.U.C', o.x + W * 0.73 * pxPerMm, colY + 1.8 * pxPerMm, W * 0.20 * pxPerMm);
      ctx.font = `700 ${fOcc}px ${SWISS_STACK}`;
      ctx.fillText('CAPACIDAD', o.x + W * 0.92 * pxPerMm, colY, W * 0.14 * pxPerMm);

      ctx.font = `400 ${fOcc}px ${SWISS_STACK}`;
      rows.forEach((r, idx) => {
        const ry = o.y + (hTitle + hCol + (idx + 0.5) * hRow) * pxPerMm;
        ctx.textAlign = 'left';
        ctx.fillText(String(r.destino || ''), o.x + 2.0 * pxPerMm, ry, W * 0.42 * pxPerMm);
        ctx.textAlign = 'center';
        ctx.fillText((parseFloat(r.sup) || 0).toFixed(2), o.x + W * 0.54 * pxPerMm, ry, W * 0.14 * pxPerMm);
        ctx.fillText(String(parseFloat(r.factor) || 0), o.x + W * 0.73 * pxPerMm, ry, W * 0.19 * pxPerMm);
        ctx.font = `700 ${fOcc}px ${SWISS_STACK}`;
        ctx.fillText(String(calcOccRowCap(r)), o.x + W * 0.92 * pxPerMm, ry, W * 0.14 * pxPerMm);
        ctx.font = `400 ${fOcc}px ${SWISS_STACK}`;
      });

      const totY = o.y + (hTitle + hCol + rows.length * hRow + hTot / 2) * pxPerMm;
      ctx.font = `700 ${fOcc}px ${SWISS_STACK}`;
      ctx.textAlign = 'left';
      ctx.fillText(pe.totalLabel || 'TOTAL CARGA DE OCUPACIÓN', o.x + 2.0 * pxPerMm, totY, W * 0.80 * pxPerMm);
      ctx.textAlign = 'center';
      ctx.fillText(`${calcOccTableTotal(pe)} PERS.`, o.x + W * 0.92 * pxPerMm, totY, W * 0.14 * pxPerMm);
    } else if (pe.smartKind === 'occ_total') {
      // image8.png bottom summary block — exact DXF: 2.01 mm uniform text height!
      const W = pe.wMm || 118;
      const totals = getLayoutOccTotals(cfg);
      const exVal = (pe.autoLink !== false && totals.hasExist) ? totals.exist : (parseInt(pe.manualExist, 10) || 0);
      const prVal = (pe.autoLink !== false && totals.hasProp) ? totals.prop : (parseInt(pe.manualProp, 10) || 0);
      const diffVal = prVal - exVal;
      const o = pt(0, 0);
      const rH = 8.4;
      const H = rH * 3;
      const monoTotCol = isHovErase ? '#ef4444' : (isSel ? '#0284c7' : '#000000');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(o.x, o.y, W * pxPerMm, H * pxPerMm);
      ctx.strokeStyle = monoTotCol;
      ctx.lineWidth = Math.max(0.85, 0.28 * pxPerMm);
      ctx.strokeRect(o.x, o.y, W * pxPerMm, H * pxPerMm);
      ctx.lineWidth = Math.max(0.55, 0.18 * pxPerMm);
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + rH * pxPerMm); ctx.lineTo(o.x + W * pxPerMm, o.y + rH * pxPerMm);
      ctx.moveTo(o.x, o.y + rH * 2 * pxPerMm); ctx.lineTo(o.x + W * pxPerMm, o.y + rH * 2 * pxPerMm);
      ctx.moveTo(o.x + W * 0.84 * pxPerMm, o.y); ctx.lineTo(o.x + W * 0.84 * pxPerMm, o.y + H * pxPerMm);
      ctx.stroke();

      const fOcc = fsMm(DXF_TEXT_MM.occText);
      const lines = [
        ['TOTAL CARGA DE OCUPACIÓN EXISTENTE', `${exVal} PERS.`],
        ['TOTAL CARGA DE OCUPACIÓN PROPUESTA POR NUEVO DESTINO', `${prVal} PERS.`],
        ['DIFERENCIA DE CARGA DE OCUPACIÓN (PROPUESTA − ORIGINAL)', `${diffVal >= 0 ? '+' : ''}${diffVal} PERS.`]
      ];
      ctx.fillStyle = monoTotCol;
      ctx.textBaseline = 'middle';
      lines.forEach(([lbl, val], idx) => {
        const cy = o.y + (idx + 0.5) * rH * pxPerMm;
        ctx.textAlign = 'left';
        ctx.font = `${idx === 2 ? '700' : '600'} ${fOcc}px ${SWISS_STACK}`;
        ctx.fillText(lbl, o.x + 2.0 * pxPerMm, cy, W * 0.80 * pxPerMm);
        ctx.textAlign = 'center';
        ctx.font = `700 ${fOcc}px ${SWISS_STACK}`;
        ctx.fillText(val, o.x + W * 0.92 * pxPerMm, cy, W * 0.14 * pxPerMm);
      });
    } else if (pe.smartKind === 'modificaciones') {
      // image9.png — exact DXF: 5.50 mm title, 3.00 mm items
      const o = pt(0, 0);
      const lLay = B && B.getLayer ? B.getLayer(pe.lineLayerId || pe.layerId || '0') : null;
      const tLay = B && B.getLayer ? B.getLayer(pe.textLayerId || pe.layerId || '0') : null;
      const lCol = isHovErase ? '#ef4444' : (isSel ? '#0284c7' : (cfg.ctb === 'color' && lLay ? lLay.color : '#0f172a'));
      const tCol = isHovErase ? '#ef4444' : (isSel ? '#0284c7' : (cfg.ctb === 'color' && tLay ? tLay.color : '#0f172a'));

      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = tCol;
      ctx.font = `italic 700 ${fsMm(DXF_TEXT_MM.modTitle * sc)}px ${SWISS_STACK}`;
      ctx.fillText(pe.title || 'MODIFICACIONES', o.x + 2 * sc * pxPerMm, o.y);

      const swatches = [
        { yMm: 10.5, fill: '#2563eb', hatch: true, label: 'TABIQUE QUE SE AGREGA' },
        { yMm: 18.5, fill: '#dc2626', hatch: true, label: 'TABIQUE QUE SE ELIMINA' },
        { yMm: 26.5, fill: null, hatch: false, label: 'MURO EXISTENTE SEGUN PERMISO Y RECEPCIÓN' }
      ];
      const swW = 43.3 * sc * pxPerMm, swH = 3.9 * sc * pxPerMm;
      for (const sw of swatches) {
        const sp = pt(2 * sc, sw.yMm * sc);
        if (sw.hatch) {
          ctx.save();
          ctx.beginPath(); ctx.rect(sp.x, sp.y, swW, swH); ctx.clip();
          ctx.fillStyle = sw.fill; ctx.globalAlpha = 0.14;
          ctx.fillRect(sp.x, sp.y, swW, swH);
          ctx.globalAlpha = 0.9; ctx.strokeStyle = sw.fill;
          ctx.lineWidth = Math.max(0.6, 0.18 * pxPerMm);
          const step = Math.max(2.6, 1.8 * sc * pxPerMm);
          ctx.beginPath();
          for (let d = -swH; d < swW + swH; d += step) {
            ctx.moveTo(sp.x + d, sp.y + swH);
            ctx.lineTo(sp.x + d + swH, sp.y);
          }
          ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = sw.hatch ? sw.fill : lCol;
        ctx.lineWidth = Math.max(0.85, 0.28 * pxPerMm);
        ctx.strokeRect(sp.x, sp.y, swW, swH);
        ctx.fillStyle = tCol;
        ctx.font = `400 ${fsMm(DXF_TEXT_MM.modItem * sc)}px ${SWISS_STACK}`;
        ctx.textBaseline = 'middle';
        ctx.fillText(sw.label, sp.x + swW + 3.5 * sc * pxPerMm, sp.y + swH / 2);
      }
    } else if (pe.smartKind === 'marco_corte') {
      // 100% Exact ÁREA DE CORTE from REFERENCIAS.dxf:
      // Dash-dot (ACAD_ISO04W100) sides with corner cross-over extensions + exact vertical-step break symbol + 4 SOLID black right triangles!
      const W = Math.max(25, pe.wMm || 180), H = Math.max(25, pe.hMm || 130);
      const o = pt(0, 0);
      const wPx = W * pxPerMm, hPx = H * pxPerMm;
      const extPx = 4.2 * pxPerMm;  // DXF 6.76mm scaled neatly for corner cross-overs
      const zIn = 2.9 * pxPerMm;    // DXF: 2.88mm horizontal entry to vertical step
      const zOut = 3.4 * pxPerMm;   // DXF: 3.43mm horizontal exit from vertical step
      const zAmpA = 6.2 * pxPerMm;  // DXF: 7.04mm inward triangle peak
      const zAmpB = 3.8 * pxPerMm;  // DXF: 4.15mm outward peak

      const maskW = Math.max(3, (pe.maskWidthMm || 4.0) * pxPerMm);
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = maskW;
      ctx.strokeRect(o.x, o.y, wPx, hPx);
      ctx.restore();

      const drawBreakSeg = (ax, ay, bx, by, extA, extB) => {
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
        const ux = dx / L, uy = dy / L, nx = -uy, ny = ux; // inward normal for CW box
        const sx0 = ax - ux * extA, sy0 = ay - uy * extA;
        const ex0 = bx + ux * extB, ey0 = by + uy * extB;
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        const pA = { x: mx - ux * zIn, y: my - uy * zIn };
        const pTipIn = { x: mx + nx * zAmpA, y: my + ny * zAmpA };
        const pTipOut = { x: mx - nx * zAmpB, y: my - ny * zAmpB };
        const pB = { x: mx + ux * zOut, y: my + uy * zOut };

        // Dash-dot outer segments (ACAD_ISO04W100)
        ctx.setLineDash([7 * pxPerMm * 0.65, 2.4 * pxPerMm * 0.65, 1.4 * pxPerMm * 0.65, 2.4 * pxPerMm * 0.65]);
        ctx.beginPath();
        ctx.moveTo(sx0, sy0); ctx.lineTo(pA.x, pA.y);
        ctx.moveTo(pB.x, pB.y); ctx.lineTo(ex0, ey0);
        ctx.stroke();

        // Solid black right-triangle HATCH inside the break notch (exact DXF HATCH SOLID color 7!)
        ctx.setLineDash([]);
        ctx.fillStyle = colMain;
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(mx, my);
        ctx.lineTo(pTipIn.x, pTipIn.y);
        ctx.closePath();
        ctx.fill();

        // Solid crisp vertical-step break zigzag
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pTipIn.x, pTipIn.y);
        ctx.lineTo(pTipOut.x, pTipOut.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.stroke();
      };

      ctx.strokeStyle = colMain;
      ctx.lineWidth = Math.max(0.85, 0.25 * pxPerMm);
      // CW loop: top (left->right), right (top->bot), bottom (right->left), left (bot->top)
      drawBreakSeg(o.x, o.y, o.x + wPx, o.y, 0, 0);
      drawBreakSeg(o.x + wPx, o.y, o.x + wPx, o.y + hPx, extPx, extPx);
      drawBreakSeg(o.x + wPx, o.y + hPx, o.x, o.y + hPx, 0, 0);
      drawBreakSeg(o.x, o.y + hPx, o.x, o.y, extPx, extPx);
    }

    ctx.restore();
  }

  function emitSmartBlockPDF(ops, pe, cfg, ptH, MM2PT) {
    const x0 = (pe.pos?.x || 0) * MM2PT;
    const yTop = (mm) => +(ptH - ((pe.pos?.y || 0) + mm) * MM2PT).toFixed(2);
    const px = (mm) => +(x0 + mm * MM2PT).toFixed(2);
    const sc = pe.scale || 1;
    ops.push('q 0 0 0 RG 0 0 0 rg 0.6 w [] 0 d');

    const fPt = (mm) => +(mm * CAP_TO_EM * MM2PT).toFixed(2);
    if (pe.smartKind === 'nota') {
      const fT = fPt(DXF_TEXT_MM.notaTitle * sc);
      const fS = fPt(DXF_TEXT_MM.notaSub * sc);
      const fB = fPt(DXF_TEXT_MM.notaBody * sc);
      const tStr = pe.title || 'NOTA:';
      const tW = Math.max(pdfSwissMeasure(tStr, fT, { bold: true }), 22.8 * sc * MM2PT);
      pdfSwissText(ops, tStr, px(0), yTop(0), fT, { bold: true, align: 'left', vAlign: 'top' });
      const ulY1 = yTop(DXF_TEXT_MM.notaTitle * sc * 1.18);
      ops.push(`${(0.25 * MM2PT).toFixed(2)} w ${px(0)} ${ulY1} m ${(x0 + tW).toFixed(2)} ${ulY1} l S`);

      const subMm = 11.8 * sc;
      const sStr = pe.subtitle || 'El Presente Proyecto fue confeccionado según :';
      const sW = pdfSwissMeasure(sStr, fS, {});
      pdfSwissText(ops, sStr, px(0), yTop(subMm), fS, { align: 'left', vAlign: 'top' });
      const ulY2 = yTop(subMm + DXF_TEXT_MM.notaSub * sc * 1.18);
      ops.push(`${(0.25 * MM2PT).toFixed(2)} w ${px(0)} ${ulY2} m ${(x0 + sW).toFixed(2)} ${ulY2} l S`);

      String(pe.body || '').split(/\r?\n/).forEach((ln, idx) => {
        const yLn = yTop(subMm + (9.0 + idx * 5.6) * sc);
        const m = ln.match(/^\s*[-•]\s*(.*)$/);
        if (m) {
          pdfSwissText(ops, '-', px(3.8 * sc), yLn, fB, { align: 'left', vAlign: 'top' });
          pdfSwissText(ops, m[1], px(12.5 * sc), yLn, fB, { align: 'left', vAlign: 'top' });
        } else {
          pdfSwissText(ops, ln, px(0), yLn, fB, { align: 'left', vAlign: 'top' });
        }
      });
    } else if (pe.smartKind === 'planimetria_norte' || pe.smartKind === 'planimetria') {
      let txMm = 0;
      if (pe.smartKind === 'planimetria_norte') {
        const cx = px(7.2 * sc), cy = yTop(8.5 * sc), r = 6.5 * sc * MM2PT;
        ops.push(`${(0.18 * MM2PT).toFixed(2)} w`);
        for (let k = 0; k <= 40; k++) {
          const a = (k / 40) * Math.PI * 2;
          ops.push(`${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)} ${k === 0 ? 'm' : 'l'}`);
        }
        ops.push('S');
        // Exact DXF TIPODEPLANODOSLINEAS3 rounded radius needle (Canvas Y-down angle -> PDF Y-up negated sin!)
        const rad = ((pe.northAngle ?? -145) * Math.PI) / 180;
        ops.push(`q 1 J ${(0.85 * sc * MM2PT).toFixed(2)} w ${cx} ${cy} m ${(cx + Math.cos(rad) * r * 0.96).toFixed(2)} ${(cy - Math.sin(rad) * r * 0.96).toFixed(2)} l S Q`);
        txMm = 17.0 * sc;
      }
      const scaleH = (pe.smartKind === 'planimetria_norte' ? DXF_TEXT_MM.planScaleNorth : DXF_TEXT_MM.planScaleNoNorth) * sc;
      pdfSwissText(ops, String(pe.title || 'PLANTA ARQUITECTURA').toUpperCase(), px(txMm), yTop(1.5 * sc), fPt(DXF_TEXT_MM.planTitle * sc), { bold: true, italic: true, align: 'left', vAlign: 'top' });
      pdfSwissText(ops, String(pe.scaleText || 'ESCALA 1:50'), px(txMm), yTop((1.5 + 8.0) * sc), fPt(scaleH), { italic: true, align: 'left', vAlign: 'top' });
    } else if (pe.smartKind === 'occ_exist' || pe.smartKind === 'occ_prop') {
      const W = pe.wMm || 118, rows = Array.isArray(pe.rows) ? pe.rows : [];
      const cols = [0, 0.46, 0.62, 0.84, 1.0];
      const hT = 6.8, hC = 9.8, hR = 6.6, hTot = 7.6;
      const totH = hT + hC + rows.length * hR + hTot;
      const wPt = W * MM2PT, hPt = totH * MM2PT;
      const fO = fPt(DXF_TEXT_MM.occText);
      ops.push(`1 1 1 rg ${x0.toFixed(2)} ${yTop(totH)} ${wPt.toFixed(2)} ${hPt.toFixed(2)} re f 0 0 0 RG 0 0 0 rg`);
      ops.push(`${(0.28 * MM2PT).toFixed(2)} w ${x0.toFixed(2)} ${yTop(totH)} ${wPt.toFixed(2)} ${hPt.toFixed(2)} re S`);
      ops.push(`${(0.18 * MM2PT).toFixed(2)} w`);
      const emitHL = (yy) => ops.push(`${x0.toFixed(2)} ${yTop(yy)} m ${px(W)} ${yTop(yy)} l S`);
      const emitVL = (xx, yA, yB) => ops.push(`${px(xx)} ${yTop(yA)} m ${px(xx)} ${yTop(yB)} l S`);
      emitHL(hT);
      emitHL(hT + hC);
      for (let i = 1; i <= rows.length; i++) emitHL(hT + hC + i * hR);
      for (let c = 1; c < cols.length - 1; c++) emitVL(W * cols[c], hT, hT + hC + rows.length * hR);
      emitVL(W * cols[3], hT + hC + rows.length * hR, totH);

      pdfSwissText(ops, pe.headerTitle || 'CARGA DE OCUPACIÓN', px(W / 2), yTop(hT / 2), fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: (W - 4) * MM2PT });
      const colYMid = hT + hC / 2;
      pdfSwissText(ops, 'DESTINO', px(W * 0.23), yTop(colYMid), fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.43 * MM2PT });
      pdfSwissText(ops, 'SUP M2', px(W * 0.54), yTop(colYMid), fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.14 * MM2PT });
      pdfSwissText(ops, 'M2 X PERSONA', px(W * 0.73), yTop(colYMid - 1.7), fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.20 * MM2PT });
      pdfSwissText(ops, 'Según Art. 4.2.4 O.G.U.C', px(W * 0.73), yTop(colYMid + 1.8), fPt(DXF_TEXT_MM.occText * 0.85), { align: 'center', vAlign: 'middle', maxWidthPt: W * 0.20 * MM2PT });
      pdfSwissText(ops, 'CAPACIDAD', px(W * 0.92), yTop(colYMid), fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.14 * MM2PT });

      rows.forEach((r, idx) => {
        const ry = yTop(hT + hC + (idx + 0.5) * hR);
        pdfSwissText(ops, String(r.destino || ''), px(2.0), ry, fO, { align: 'left', vAlign: 'middle', maxWidthPt: W * 0.42 * MM2PT });
        pdfSwissText(ops, (parseFloat(r.sup) || 0).toFixed(2), px(W * 0.54), ry, fO, { align: 'center', vAlign: 'middle', maxWidthPt: W * 0.14 * MM2PT });
        pdfSwissText(ops, String(parseFloat(r.factor) || 0), px(W * 0.73), ry, fO, { align: 'center', vAlign: 'middle', maxWidthPt: W * 0.19 * MM2PT });
        pdfSwissText(ops, String(calcOccRowCap(r)), px(W * 0.92), ry, fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.14 * MM2PT });
      });
      const totY = yTop(hT + hC + rows.length * hR + hTot / 2);
      pdfSwissText(ops, pe.totalLabel || 'TOTAL CARGA DE OCUPACIÓN', px(2.0), totY, fO, { bold: true, align: 'left', vAlign: 'middle', maxWidthPt: W * 0.80 * MM2PT });
      pdfSwissText(ops, `${calcOccTableTotal(pe)} PERS.`, px(W * 0.92), totY, fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.14 * MM2PT });
    } else if (pe.smartKind === 'occ_total') {
      const W = pe.wMm || 118, totals = getLayoutOccTotals(cfg);
      const exVal = (pe.autoLink !== false && totals.hasExist) ? totals.exist : (parseInt(pe.manualExist, 10) || 0);
      const prVal = (pe.autoLink !== false && totals.hasProp) ? totals.prop : (parseInt(pe.manualProp, 10) || 0);
      const diff = prVal - exVal;
      const rH = 8.4, H = rH * 3;
      const fO = fPt(DXF_TEXT_MM.occText);
      ops.push(`1 1 1 rg ${x0.toFixed(2)} ${yTop(H)} ${(W * MM2PT).toFixed(2)} ${(H * MM2PT).toFixed(2)} re f 0 0 0 RG 0 0 0 rg`);
      ops.push(`${(0.28 * MM2PT).toFixed(2)} w ${x0.toFixed(2)} ${yTop(H)} ${(W * MM2PT).toFixed(2)} ${(H * MM2PT).toFixed(2)} re S`);
      ops.push(`${(0.18 * MM2PT).toFixed(2)} w ${x0.toFixed(2)} ${yTop(rH)} m ${px(W)} ${yTop(rH)} l ${x0.toFixed(2)} ${yTop(rH * 2)} m ${px(W)} ${yTop(rH * 2)} l ${px(W * 0.84)} ${yTop(0)} m ${px(W * 0.84)} ${yTop(H)} l S`);
      const lines = [
        ['TOTAL CARGA DE OCUPACIÓN EXISTENTE', `${exVal} PERS.`],
        ['TOTAL CARGA DE OCUPACIÓN PROPUESTA POR NUEVO DESTINO', `${prVal} PERS.`],
        ['DIFERENCIA DE CARGA DE OCUPACIÓN (PROPUESTA − ORIGINAL)', `${diff >= 0 ? '+' : ''}${diff} PERS.`]
      ];
      lines.forEach(([l, v], i) => {
        const cy = yTop((i + 0.5) * rH);
        pdfSwissText(ops, l, px(2.0), cy, fO, { bold: i === 2, align: 'left', vAlign: 'middle', maxWidthPt: W * 0.80 * MM2PT });
        pdfSwissText(ops, v, px(W * 0.92), cy, fO, { bold: true, align: 'center', vAlign: 'middle', maxWidthPt: W * 0.14 * MM2PT });
      });
    } else if (pe.smartKind === 'modificaciones') {
      pdfSwissText(ops, pe.title || 'MODIFICACIONES', px(2 * sc), yTop(0), fPt(DXF_TEXT_MM.modTitle * sc), { bold: true, italic: true, align: 'left', vAlign: 'top' });
      const swW = 43.3 * sc * MM2PT, swH = 3.9 * sc * MM2PT;
      const sws = [
        [10.5, '0.145 0.388 0.922', true, 'TABIQUE QUE SE AGREGA'],
        [18.5, '0.863 0.149 0.149', true, 'TABIQUE QUE SE ELIMINA'],
        [26.5, '0.06 0.09 0.16', false, 'MURO EXISTENTE SEGUN PERMISO Y RECEPCIÓN']
      ];
      sws.forEach(([yy, rgb, hasHatch, lbl]) => {
        const sxPt = px(2 * sc), syBot = yTop((yy + 3.9) * sc);
        if (hasHatch) {
          ops.push(`q ${sxPt} ${syBot} ${swW.toFixed(2)} ${swH.toFixed(2)} re W n`);
          ops.push(`${(0.18 * MM2PT).toFixed(2)} w ${rgb} RG`);
          const step = Math.max(2.6, 1.8 * sc * MM2PT);
          for (let d = -swH; d < swW + swH; d += step) {
            ops.push(`${(sxPt + d).toFixed(2)} ${syBot.toFixed(2)} m ${(sxPt + d + swH).toFixed(2)} ${(syBot + swH).toFixed(2)} l`);
          }
          ops.push('S Q');
        }
        ops.push(`${(0.28 * MM2PT).toFixed(2)} w ${rgb} RG ${sxPt} ${syBot} ${swW.toFixed(2)} ${swH.toFixed(2)} re S`);
        ops.push('0 0 0 rg');
        pdfSwissText(ops, lbl, px((2 + 43.3 + 3.5) * sc), yTop((yy + 3.9 / 2) * sc), fPt(DXF_TEXT_MM.modItem * sc), { align: 'left', vAlign: 'middle' });
      });
    } else if (pe.smartKind === 'marco_corte') {
      const W = Math.max(25, pe.wMm || 180), H = Math.max(25, pe.hMm || 130);
      const extPt = 4.2 * MM2PT, zIn = 2.9 * MM2PT, zOut = 3.4 * MM2PT, zAmpA = 6.2 * MM2PT, zAmpB = 3.8 * MM2PT;
      const emitSide = (ax, ay, bx, by, extA, extB) => {
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
        const ux = dx / L, uy = dy / L, nx = uy, ny = -ux; // inward normal in Y-up PDF coords
        const sx0 = ax - ux * extA, sy0 = ay - uy * extA;
        const ex0 = bx + ux * extB, ey0 = by + uy * extB;
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        const pAx = mx - ux * zIn, pAy = my - uy * zIn;
        const pInX = mx + nx * zAmpA, pInY = my + ny * zAmpA;
        const pOutX = mx - nx * zAmpB, pOutY = my - ny * zAmpB;
        const pBx = mx + ux * zOut, pBy = my + uy * zOut;
        ops.push(`[6 2 1.2 2] 0 d ${sx0.toFixed(2)} ${sy0.toFixed(2)} m ${pAx.toFixed(2)} ${pAy.toFixed(2)} l ${pBx.toFixed(2)} ${pBy.toFixed(2)} m ${ex0.toFixed(2)} ${ey0.toFixed(2)} l S`);
        ops.push(`[] 0 d 0.06 0.09 0.16 rg ${pAx.toFixed(2)} ${pAy.toFixed(2)} m ${mx.toFixed(2)} ${my.toFixed(2)} l ${pInX.toFixed(2)} ${pInY.toFixed(2)} l h f`);
        ops.push(`${pAx.toFixed(2)} ${pAy.toFixed(2)} m ${pInX.toFixed(2)} ${pInY.toFixed(2)} l ${pOutX.toFixed(2)} ${pOutY.toFixed(2)} l ${pBx.toFixed(2)} ${pBy.toFixed(2)} l S`);
      };
      const x1 = x0 + W * MM2PT, yT = yTop(0), yB = yTop(H);
      ops.push(`${(0.25 * MM2PT).toFixed(2)} w 0.06 0.09 0.16 RG`);
      emitSide(x0, yT, x1, yT, 0, 0);
      emitSide(x1, yT, x1, yB, extPt, extPt);
      emitSide(x1, yB, x0, yB, 0, 0);
      emitSide(x0, yB, x0, yT, extPt, extPt);
    }
    ops.push('Q');
  }

  // =========================================================================
  // 4. APPLE-PRO CONTEXTUAL EDITORS (Viñeta with +Propietario, Smart Blocks, Model Dyn Blocks)
  // =========================================================================
  let _editorModal = null;
  function ensureEditorModal() {
    if (_editorModal) return _editorModal;
    const el = document.createElement('div');
    el.id = 'sc-ref-editor-modal';
    el.className = 'sc-mac-modal-backdrop';
    el.style.zIndex = '9600';
    el.innerHTML = `
      <div class="sc-mac-window" style="width:min(94vw, 560px); max-height:88vh; display:flex; flex-direction:column;">
        <div class="sc-mac-titlebar" style="flex-shrink:0;">
          <div class="sc-title"><span class="sc-mac-badge" id="ref-ed-badge">BLOQUE</span><span id="ref-ed-title">Editor</span></div>
          <button class="sc-mac-btn" id="ref-ed-close" type="button">✕</button>
        </div>
        <div id="ref-ed-body" style="padding:14px; flex:1 1 auto; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:10px;"></div>
        <div style="padding:10px 14px; flex-shrink:0; border-top:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; gap:8px; background:rgba(20,23,30,0.98);" id="ref-ed-footer"></div>
      </div>
    `;
    document.body.appendChild(el);
    el.querySelector('#ref-ed-close').addEventListener('click', () => {
      if (el.dataset.lockClose === '1') return;
      el.classList.remove('open');
    });
    let _mdTarget = null;
    el.addEventListener('pointerdown', (e) => { _mdTarget = e.target; });
    el.addEventListener('click', (e) => {
      if (el.dataset.lockClose === '1') return;
      if (e.target === el && _mdTarget === el) el.classList.remove('open');
    });
    _editorModal = el;
    return el;
  }

  function buildLayerOptionsHtml(selectedId) {
    const B = bridge();
    const layers = (B && B.state && B.state.layers) || [];
    return layers.map(l => `<option value="${l.id}" ${l.id === selectedId ? 'selected' : ''}>${l.name}</option>`).join('');
  }

  function openFrancoVinietaEditor(cfg) {
    const B = bridge();
    if (!B || !cfg) return;
    const dims = B.getLayoutPaperDims(cfg);
    const tb = ensureFrancoTitleblock(cfg, dims.wMm, dims.hMm);
    const modal = ensureEditorModal();
    modal.dataset.lockClose = '0';
    const closeBtn = modal.querySelector('#ref-ed-close');
    if (closeBtn) closeBtn.style.display = '';
    modal.querySelector('#ref-ed-badge').textContent = 'VIÑETA';
    modal.querySelector('#ref-ed-title').textContent = 'Editor de Viñeta Arquitectónica (REFERENCIAS)';

    const body = modal.querySelector('#ref-ed-body');
    const footer = modal.querySelector('#ref-ed-footer');
    let draftOwners = (tb.owners || []).map(o => ({ ...o }));

    const renderOwnersUI = () => {
      const box = body.querySelector('#vin-owners-list');
      if (!box) return;
      box.innerHTML = draftOwners.map((ow, idx) => `
        <div class="vin-owner-row" data-idx="${idx}" style="display:grid; grid-template-columns:1.3fr 0.9fr auto; gap:6px; align-items:center; background:rgba(255,255,255,0.04); padding:6px 8px; border-radius:8px; border:1px solid rgba(255,255,255,0.07);">
          <input class="lp-input vin-ow-name" placeholder="Nombre Propietario ${idx + 1}" value="${(ow.name || '').replace(/"/g, '&quot;')}" />
          <input class="lp-input vin-ow-rut" placeholder="RUT (ej. 12.345.678-9)" value="${(ow.rut || '').replace(/"/g, '&quot;')}" />
          <button type="button" class="sc-mac-btn vin-ow-del" data-idx="${idx}" ${draftOwners.length <= 1 ? 'disabled style="opacity:0.35;"' : ''} title="Quitar propietario">−</button>
        </div>
      `).join('');
      const hLbl = body.querySelector('#vin-height-lbl');
      if (hLbl) hLbl.textContent = `Alto dinámico: ${computeVinietaHeightMm(draftOwners.length)} mm (${draftOwners.length} propietario${draftOwners.length > 1 ? 's' : ''})`;
      box.querySelectorAll('.vin-ow-name').forEach((inp, i) => inp.addEventListener('input', () => { draftOwners[i].name = inp.value; }));
      box.querySelectorAll('.vin-ow-rut').forEach((inp, i) => inp.addEventListener('input', () => { draftOwners[i].rut = inp.value; }));
      box.querySelectorAll('.vin-ow-del').forEach(btn => btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.idx, 10);
        if (draftOwners.length > 1) { draftOwners.splice(i, 1); renderOwnersUI(); }
      }));
    };

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <label class="lp-check-row" style="margin:0;"><span>Mostrar Viñeta</span><input type="checkbox" id="vin-enabled" ${tb.enabled !== false ? 'checked' : ''} /></label>
        <label class="lp-check-row" style="margin:0;"><span>Marco y guías de plegado (A1/NCh)</span><input type="checkbox" id="vin-guides" ${tb.showFrameGuides !== false ? 'checked' : ''} /></label>
        <span id="vin-height-lbl" style="font-size:11px; color:#94a3b8;"></span>
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <label class="lp-label" style="margin:0;">01 · PROYECTO (Título principal)</label>
          <div style="display:flex; gap:4px; align-items:center;">
            <button type="button" class="sc-mac-btn" id="vin-p-bold" style="padding:2px 7px; font-weight:700; ${tb.projectBold !== false ? 'background:#b86342;color:#fff;' : ''}">B</button>
            <select class="lp-input" id="vin-p-align" style="width:82px; padding:2px 4px; font-size:11px;">
              <option value="center" ${(tb.projectAlign || 'center') === 'center' ? 'selected' : ''}>Centro</option>
              <option value="left" ${tb.projectAlign === 'left' ? 'selected' : ''}>Izquierda</option>
              <option value="right" ${tb.projectAlign === 'right' ? 'selected' : ''}>Derecha</option>
            </select>
            <input class="lp-input" type="number" id="vin-p-size" step="0.2" min="2.2" max="7" value="${tb.projectSizeMm || 4.2}" style="width:54px; padding:2px 4px; font-size:11px;" title="Altura texto (mm)" />
          </div>
        </div>
        <textarea class="lp-input" id="vin-project" rows="2" style="resize:vertical;">${tb.project || ''}</textarea>
      </div>
      <div class="lp-grid-3" style="display:grid; grid-template-columns:1.3fr 1fr 0.9fr; gap:8px;">
        <div><label class="lp-label">02 · DIRECCIÓN</label><input class="lp-input" id="vin-address" value="${(tb.address || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">03 · COMUNA</label><input class="lp-input" id="vin-comuna" value="${(tb.comuna || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">04 · ROL DE AVALÚO</label><input class="lp-input" id="vin-rol" value="${(tb.rolAvaluo || '').replace(/"/g, '&quot;')}" /></div>
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <label class="lp-label" style="margin:0;">07–08 · PROPIETARIO(S) (crece hacia arriba automáticamente)</label>
          <button type="button" class="sc-mac-btn primary" id="vin-add-owner" style="padding:3px 9px; font-size:11px;">+ Propietario</button>
        </div>
        <div id="vin-owners-list" style="display:flex; flex-direction:column; gap:6px;"></div>
      </div>
      <div class="lp-grid-2">
        <div><label class="lp-label">ARQUITECTO</label><input class="lp-input" id="vin-arch" value="${(tb.architect || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">RUT ARQUITECTO</label><input class="lp-input" id="vin-arch-rut" value="${(tb.architectRut || '').replace(/"/g, '&quot;')}" /></div>
      </div>
      <div>
        <label class="lp-label">09 · CONTENIDO DE LÁMINA (una línea por ítem)</label>
        <textarea class="lp-input" id="vin-content" rows="3" style="resize:vertical;">${tb.sheetContent || ''}</textarea>
      </div>
      <div class="lp-grid-2">
        <div><label class="lp-label">10 · TIPO PROYECTO (HAB, LEY 20898...)</label><input class="lp-input" id="vin-ptype" value="${(tb.projectType || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">11 · COLABORADOR</label><input class="lp-input" id="vin-colab" value="${(tb.collaborator || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">12 · REVISIÓN</label><input class="lp-input" id="vin-rev" value="${(tb.revision || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">FECHA DE PLANO</label><input class="lp-input" id="vin-date" value="${(tb.date || '{FECHA}').replace(/"/g, '&quot;')}" /></div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 0.7fr 0.7fr 1.2fr; gap:8px;">
        <div><label class="lp-label">CÓDIGO LÁMINA</label><input class="lp-input" id="vin-code" value="${(tb.sheetCode || 'ARQ-01').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">PLANO N°</label><input class="lp-input" id="vin-n" placeholder="Auto" value="${(tb.sheetNo || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">DE (TOTAL)</label><input class="lp-input" id="vin-t" placeholder="Auto" value="${(tb.sheetTotal || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">ARCHIVO</label><input class="lp-input" id="vin-file" value="${(tb.fileName || '{ARCHIVO}').replace(/"/g, '&quot;')}" /></div>
      </div>
      <div>
        <label class="lp-label">13 · NOTAS GENERALES</label>
        <textarea class="lp-input" id="vin-notes" rows="2" style="resize:vertical;">${tb.generalNotes || ''}</textarea>
      </div>
      <div class="lp-grid-3" style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
        <div><label class="lp-label">X (mm)</label><input class="lp-input" type="number" id="vin-x" value="${Math.round(tb.xMm)}" /></div>
        <div><label class="lp-label">Y (mm)</label><input class="lp-input" type="number" id="vin-y" value="${Math.round(tb.yMm)}" /></div>
        <div><label class="lp-label">Ancho (mm)</label><input class="lp-input" type="number" id="vin-w" value="${Math.round(tb.wMm)}" /></div>
      </div>
    `;

    let pBold = tb.projectBold !== false;
    const boldBtn = body.querySelector('#vin-p-bold');
    boldBtn.addEventListener('click', () => {
      pBold = !pBold;
      boldBtn.style.background = pBold ? '#b86342' : '';
      boldBtn.style.color = pBold ? '#fff' : '';
    });
    body.querySelector('#vin-add-owner').addEventListener('click', () => {
      draftOwners.push({ name: `PROPIETARIO ${draftOwners.length + 1}`, rut: '', role: 'PROPIETARIO' });
      renderOwnersUI();
    });
    renderOwnersUI();

    footer.innerHTML = `
      <span style="font-size:10.5px; color:#94a3b8; align-self:center;">Tab: siguiente campo · Shift+Enter: salto de línea</span>
      <div style="display:flex; gap:8px;">
        <button type="button" class="sc-mac-btn" id="vin-apply-all">Aplicar a todos los Layouts</button>
        <button type="button" class="sc-mac-btn primary" id="vin-save">✓ Listo</button>
      </div>
    `;

    // Keyboard ergonomics inside Viñeta: Tab switches text boxes, Shift+Enter inserts newline inside paragraphs, Enter advances to next field (never exits!)
    if (body._vinKeyHandler) body.removeEventListener('keydown', body._vinKeyHandler);
    body._vinKeyHandler = (e) => {
      const target = e.target;
      const isField = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!isField) return;
      const getTextFields = () => Array.from(body.querySelectorAll('textarea, input:not([type="checkbox"])')).filter(el => !el.disabled && el.offsetParent !== null);
      if (e.key === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        const fields = getTextFields();
        const idx = fields.indexOf(target);
        if (idx >= 0 && fields.length > 0) {
          const next = fields[(idx + (e.shiftKey ? -1 : 1) + fields.length) % fields.length];
          next.focus();
          if (typeof next.select === 'function' && next.tagName === 'INPUT') next.select();
        }
        return;
      }
      if (e.key === 'Enter') {
        e.stopPropagation();
        if (e.shiftKey) {
          // Allow native newline in textarea; in single-line input keep cursor safely
          if (target.tagName !== 'TEXTAREA') e.preventDefault();
          return;
        }
        // Plain Enter -> advance to next text field (never closes Viñeta!)
        e.preventDefault();
        const fields = getTextFields();
        const idx = fields.indexOf(target);
        if (idx >= 0 && fields.length > 1) {
          const next = fields[(idx + 1) % fields.length];
          next.focus();
          if (typeof next.select === 'function' && next.tagName === 'INPUT') next.select();
        }
      }
    };
    body.addEventListener('keydown', body._vinKeyHandler);

    const applySave = (applyAll) => {
      try {
        const g = (id) => body.querySelector('#' + id)?.value ?? '';
        const prevOwnerCnt = Math.max(1, Array.isArray(tb.owners) ? tb.owners.length : 1);
        const oldBottom = (Number(tb.yMm) || 0) + (Number(tb.hMm) || computeVinietaHeightMm(prevOwnerCnt));
        const newH = computeVinietaHeightMm(Math.max(1, draftOwners.length));
        tb.enabled = !!body.querySelector('#vin-enabled')?.checked;
        tb.showFrameGuides = !!body.querySelector('#vin-guides')?.checked;
        tb.project = g('vin-project');
        tb.projectBold = pBold;
        tb.projectAlign = g('vin-p-align') || 'center';
        tb.projectSizeMm = parseFloat(g('vin-p-size')) || 4.2;
        tb.address = g('vin-address');
        tb.comuna = g('vin-comuna');
        tb.rolAvaluo = g('vin-rol');
        tb.owners = (draftOwners.length ? draftOwners : [{ name: '', rut: '', role: 'PROPIETARIO' }])
          .map(o => ({ name: o.name || '', rut: o.rut || '', role: o.role || 'PROPIETARIO' }));
        tb.architect = g('vin-arch');
        tb.architectRut = g('vin-arch-rut');
        tb.sheetContent = g('vin-content');
        tb.projectType = g('vin-ptype');
        tb.collaborator = g('vin-colab');
        tb.revision = g('vin-rev');
        tb.date = g('vin-date');
        tb.sheetCode = g('vin-code');
        tb.sheetNo = g('vin-n');
        tb.sheetTotal = g('vin-t');
        tb.fileName = g('vin-file');
        tb.generalNotes = g('vin-notes');
        tb.wMm = Math.max(60, parseFloat(g('vin-w')) || 100);
        const userX = parseFloat(g('vin-x'));
        if (Number.isFinite(userX)) tb.xMm = Math.max(0, userX);
        const userY = parseFloat(g('vin-y'));
        // If user didn't manually change Y, grow upward from anchored bottom!
        if (!Number.isFinite(userY) || Math.abs(userY - Math.round(tb.yMm || 0)) < 1) {
          tb.yMm = Math.max(0, oldBottom - newH);
        } else {
          tb.yMm = Math.max(0, userY);
        }
        tb.hMm = newH;

        if (applyAll && B.state && B.state.layouts) {
          let idx = 1;
          for (const lCfg of Object.values(B.state.layouts)) {
            lCfg.titleblock = JSON.parse(JSON.stringify(tb));
            lCfg.titleblock.sheetNo = '';
            lCfg.titleblock.sheetCode = `ARQ-${String(idx++).padStart(2, '0')}`;
          }
        }
        if (typeof B.autoSave === 'function') B.autoSave();
        if (typeof B.render === 'function') B.render();
      } catch (err) {
        console.error('[SOBRECOTA Viñeta Save]', err);
      } finally {
        modal.dataset.lockClose = '0';
        const cBtn = modal.querySelector('#ref-ed-close');
        if (cBtn) cBtn.style.display = '';
        modal.classList.remove('open');
      }
      if (typeof B.showToast === 'function') {
        B.showToast(applyAll ? 'Viñeta aplicada a todas las láminas' : 'Viñeta actualizada');
      }
    };

    const saveBtn = footer.querySelector('#vin-save');
    const allBtn = footer.querySelector('#vin-apply-all');
    if (saveBtn) {
      saveBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      saveBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); applySave(false); });
    }
    if (allBtn) {
      allBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      allBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); applySave(true); });
    }
    modal.classList.add('open');
  }

  function openSmartBlockEditor(pe, cfg) {
    const B = bridge();
    if (!B || !pe) return;
    const modal = ensureEditorModal();
    modal.dataset.lockClose = '0';
    const cBtnSb = modal.querySelector('#ref-ed-close');
    if (cBtnSb) cBtnSb.style.display = '';
    const body = modal.querySelector('#ref-ed-body');
    const footer = modal.querySelector('#ref-ed-footer');
    modal.querySelector('#ref-ed-badge').textContent = 'LAYOUT';

    if (pe.smartKind === 'nota') {
      modal.querySelector('#ref-ed-title').textContent = 'Editar Bloque NOTA';
      body.innerHTML = `
        <div><label class="lp-label">Título</label><input class="lp-input" id="sb-title" value="${(pe.title || 'NOTA:').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">Subtítulo</label><input class="lp-input" id="sb-sub" value="${(pe.subtitle || '').replace(/"/g, '&quot;')}" /></div>
        <div><label class="lp-label">Ítems (uno por línea)</label><textarea class="lp-input" id="sb-body" rows="5">${pe.body || ''}</textarea></div>
        <div class="lp-grid-2">
          <div><label class="lp-label">Escala</label><input class="lp-input" type="number" step="0.1" min="0.4" max="3" id="sb-sc" value="${pe.scale || 1}" /></div>
          <div><label class="lp-label">Capa</label><select class="lp-input" id="sb-lay">${buildLayerOptionsHtml(pe.layerId)}</select></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="sb-ok">Aplicar</button>`;
      footer.querySelector('#sb-ok').addEventListener('click', () => {
        B.pushUndo();
        pe.title = body.querySelector('#sb-title').value;
        pe.subtitle = body.querySelector('#sb-sub').value;
        pe.body = body.querySelector('#sb-body').value;
        pe.scale = Math.max(0.4, parseFloat(body.querySelector('#sb-sc').value) || 1);
        pe.layerId = body.querySelector('#sb-lay').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (pe.smartKind === 'planimetria_norte' || pe.smartKind === 'planimetria') {
      modal.querySelector('#ref-ed-title').textContent = pe.smartKind === 'planimetria_norte' ? 'Editar PLANIMETRÍA (Con Norte)' : 'Editar PLANIMETRÍA (Sin Norte)';
      body.innerHTML = `
        <div><label class="lp-label">Título de Planimetría</label><input class="lp-input" id="sb-title" value="${(pe.title || '').replace(/"/g, '&quot;')}" /></div>
        <div class="lp-grid-2">
          <div><label class="lp-label">Escala</label><input class="lp-input" id="sb-scale-txt" value="${(pe.scaleText || 'Escala 1:50').replace(/"/g, '&quot;')}" /></div>
          <div><label class="lp-label">Escala del Bloque</label><input class="lp-input" type="number" step="0.1" min="0.5" max="3" id="sb-sc" value="${pe.scale || 1}" /></div>
        </div>
        ${pe.smartKind === 'planimetria_norte' ? `<div><label class="lp-label">Ángulo del Norte (°) — también ajustable arrastrando el punto azul ●</label><input class="lp-input" type="number" id="sb-nang" value="${Math.round(pe.northAngle ?? -45)}" /></div>` : ''}
        <div><label class="lp-label">Capa</label><select class="lp-input" id="sb-lay">${buildLayerOptionsHtml(pe.layerId)}</select></div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="sb-ok">Aplicar</button>`;
      footer.querySelector('#sb-ok').addEventListener('click', () => {
        B.pushUndo();
        pe.title = body.querySelector('#sb-title').value;
        pe.scaleText = body.querySelector('#sb-scale-txt').value;
        pe.scale = Math.max(0.4, parseFloat(body.querySelector('#sb-sc').value) || 1);
        if (pe.smartKind === 'planimetria_norte') pe.northAngle = parseFloat(body.querySelector('#sb-nang').value) || 0;
        pe.layerId = body.querySelector('#sb-lay').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (pe.smartKind === 'occ_exist' || pe.smartKind === 'occ_prop') {
      modal.querySelector('#ref-ed-title').textContent = pe.headerTitle || 'Tabla de Carga de Ocupación';
      let draftRows = (pe.rows || []).map(r => ({ ...r }));
      const renderRows = () => {
        const list = body.querySelector('#occ-rows-box');
        if (!list) return;
        list.innerHTML = draftRows.map((r, i) => `
          <div style="display:grid; grid-template-columns:1.8fr 0.7fr 0.7fr 0.55fr auto; gap:5px; align-items:center;">
            <input class="lp-input occ-d" value="${(r.destino || '').replace(/"/g, '&quot;')}" placeholder="Destino" />
            <input class="lp-input occ-s" type="number" step="0.1" value="${r.sup || 0}" placeholder="m²" />
            <input class="lp-input occ-f" type="number" step="0.5" value="${r.factor || 10}" placeholder="m²/p" />
            <div style="text-align:center; font-weight:700; font-size:12px; color:#38bdf8;" class="occ-c">${calcOccRowCap(r)}</div>
            <button type="button" class="sc-mac-btn occ-del" data-i="${i}" ${draftRows.length <= 1 ? 'disabled style="opacity:0.35;"' : ''}>−</button>
          </div>
        `).join('');
        const tot = draftRows.reduce((a, r) => a + calcOccRowCap(r), 0);
        const totEl = body.querySelector('#occ-live-tot');
        if (totEl) totEl.textContent = `TOTAL CALCULADO: ${tot} PERSONAS`;
        list.querySelectorAll('.occ-d').forEach((inp, i) => inp.addEventListener('input', () => { draftRows[i].destino = inp.value; }));
        list.querySelectorAll('.occ-s').forEach((inp, i) => inp.addEventListener('input', () => {
          draftRows[i].sup = parseFloat(inp.value) || 0;
          list.querySelectorAll('.occ-c')[i].textContent = calcOccRowCap(draftRows[i]);
          if (totEl) totEl.textContent = `TOTAL CALCULADO: ${draftRows.reduce((a, r) => a + calcOccRowCap(r), 0)} PERSONAS`;
        }));
        list.querySelectorAll('.occ-f').forEach((inp, i) => inp.addEventListener('input', () => {
          draftRows[i].factor = parseFloat(inp.value) || 1;
          list.querySelectorAll('.occ-c')[i].textContent = calcOccRowCap(draftRows[i]);
          if (totEl) totEl.textContent = `TOTAL CALCULADO: ${draftRows.reduce((a, r) => a + calcOccRowCap(r), 0)} PERSONAS`;
        }));
        list.querySelectorAll('.occ-del').forEach(btn => btn.addEventListener('click', () => {
          if (draftRows.length > 1) { draftRows.splice(parseInt(btn.dataset.i, 10), 1); renderRows(); }
        }));
      };
      body.innerHTML = `
        <div class="lp-grid-2">
          <div><label class="lp-label">Encabezado</label><input class="lp-input" id="occ-hdr" value="${(pe.headerTitle || '').replace(/"/g, '&quot;')}" /></div>
          <div><label class="lp-label">Ancho Tabla (mm)</label><input class="lp-input" type="number" id="occ-w" value="${pe.wMm || 112}" /></div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11px; color:#94a3b8;">DESTINO · SUP. M² · M²/PERSONA (Art. 4.2.4 OGUC) · CAP.</span>
          <button type="button" class="sc-mac-btn primary" id="occ-add-row" style="padding:3px 9px; font-size:11px;">+ Añadir fila</button>
        </div>
        <div id="occ-rows-box" style="display:flex; flex-direction:column; gap:5px;"></div>
        <div id="occ-live-tot" style="font-size:12px; font-weight:700; color:#4ade80; text-align:right; padding-top:4px;"></div>
      `;
      body.querySelector('#occ-add-row').addEventListener('click', () => {
        draftRows.push({ destino: 'NUEVO RECINTO', sup: 20, factor: 10 });
        renderRows();
      });
      renderRows();
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="sb-ok">Guardar Tabla</button>`;
      footer.querySelector('#sb-ok').addEventListener('click', () => {
        B.pushUndo();
        pe.headerTitle = body.querySelector('#occ-hdr').value;
        pe.wMm = Math.max(70, parseFloat(body.querySelector('#occ-w').value) || 112);
        pe.rows = draftRows;
        B.autoSave(); B.render(); modal.classList.remove('open');
        B.showToast('Tabla de Carga de Ocupación actualizada');
      });
    } else if (pe.smartKind === 'occ_total') {
      const totals = getLayoutOccTotals(cfg);
      modal.querySelector('#ref-ed-title').textContent = 'Cuadro Total / Diferencia de Ocupación';
      body.innerHTML = `
        <label class="lp-check-row"><span>Vincular automáticamente con Tablas Existente y Propuesta de esta lámina</span><input type="checkbox" id="ot-auto" ${pe.autoLink !== false ? 'checked' : ''} /></label>
        <div style="font-size:11px; color:#94a3b8;">Detectado en lámina: Existente = <b>${totals.exist}</b> · Propuesta = <b>${totals.prop}</b> · Diferencia = <b>${totals.prop - totals.exist}</b></div>
        <div class="lp-grid-2">
          <div><label class="lp-label">Existente (manual)</label><input class="lp-input" type="number" id="ot-ex" value="${pe.manualExist || 0}" /></div>
          <div><label class="lp-label">Propuesta (manual)</label><input class="lp-input" type="number" id="ot-pr" value="${pe.manualProp || 0}" /></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="sb-ok">Aplicar</button>`;
      footer.querySelector('#sb-ok').addEventListener('click', () => {
        B.pushUndo();
        pe.autoLink = !!body.querySelector('#ot-auto').checked;
        pe.manualExist = parseInt(body.querySelector('#ot-ex').value, 10) || 0;
        pe.manualProp = parseInt(body.querySelector('#ot-pr').value, 10) || 0;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (pe.smartKind === 'modificaciones') {
      modal.querySelector('#ref-ed-title').textContent = 'Bloque MODIFICACIONES (Capas independientes)';
      body.innerHTML = `
        <div><label class="lp-label">Título</label><input class="lp-input" id="mod-t" value="${(pe.title || 'MODIFICACIONES').replace(/"/g, '&quot;')}" /></div>
        <div class="lp-grid-2">
          <div><label class="lp-label">Capa de Líneas / Marcos</label><select class="lp-input" id="mod-ll">${buildLayerOptionsHtml(pe.lineLayerId || pe.layerId)}</select></div>
          <div><label class="lp-label">Capa de Achurados</label><select class="lp-input" id="mod-hl">${buildLayerOptionsHtml(pe.hatchLayerId || pe.layerId)}</select></div>
          <div><label class="lp-label">Capa de Textos</label><select class="lp-input" id="mod-tl">${buildLayerOptionsHtml(pe.textLayerId || pe.layerId)}</select></div>
          <div><label class="lp-label">Escala</label><input class="lp-input" type="number" step="0.1" min="0.5" max="2.5" id="mod-sc" value="${pe.scale || 1}" /></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="sb-ok">Aplicar</button>`;
      footer.querySelector('#sb-ok').addEventListener('click', () => {
        B.pushUndo();
        pe.title = body.querySelector('#mod-t').value;
        pe.lineLayerId = body.querySelector('#mod-ll').value;
        pe.layerId = pe.lineLayerId;
        pe.hatchLayerId = body.querySelector('#mod-hl').value;
        pe.textLayerId = body.querySelector('#mod-tl').value;
        pe.scale = Math.max(0.5, parseFloat(body.querySelector('#mod-sc').value) || 1);
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (pe.smartKind === 'marco_corte') {
      modal.querySelector('#ref-ed-title').textContent = 'Marco de Corte (Layout)';
      body.innerHTML = `
        <div class="lp-grid-2">
          <div><label class="lp-label">Ancho (mm)</label><input class="lp-input" type="number" id="mc-w" value="${Math.round(pe.wMm || 180)}" /></div>
          <div><label class="lp-label">Alto (mm)</label><input class="lp-input" type="number" id="mc-h" value="${Math.round(pe.hMm || 130)}" /></div>
          <div><label class="lp-label">Banda Máscara Blanca (mm)</label><input class="lp-input" type="number" step="0.5" id="mc-m" value="${pe.maskWidthMm || 4}" /></div>
          <div><label class="lp-label">Capa</label><select class="lp-input" id="mc-lay">${buildLayerOptionsHtml(pe.layerId)}</select></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="sb-ok">Aplicar</button>`;
      footer.querySelector('#sb-ok').addEventListener('click', () => {
        B.pushUndo();
        pe.wMm = Math.max(25, parseFloat(body.querySelector('#mc-w').value) || 180);
        pe.hMm = Math.max(25, parseFloat(body.querySelector('#mc-h').value) || 130);
        pe.maskWidthMm = Math.max(0, parseFloat(body.querySelector('#mc-m').value) || 4);
        pe.layerId = body.querySelector('#mc-lay').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    }
    modal.classList.add('open');
  }

  function openModelDynBlockEditor(ent) {
    const B = bridge();
    if (!B || !ent || !ent.dynKind) return false;
    const modal = ensureEditorModal();
    modal.dataset.lockClose = '0';
    const cBtnMd = modal.querySelector('#ref-ed-close');
    if (cBtnMd) cBtnMd.style.display = '';
    const body = modal.querySelector('#ref-ed-body');
    const footer = modal.querySelector('#ref-ed-footer');
    modal.querySelector('#ref-ed-badge').textContent = 'MODELO 2D';

    if (ent.dynKind === 'text_line') {
      modal.querySelector('#ref-ed-title').textContent = 'Línea con Texto Extensible (Capas independientes)';
      body.innerHTML = `
        <div><label class="lp-label">Texto centrado en la línea</label><input class="lp-input" id="tl-txt" value="${(ent.text || '').replace(/"/g, '&quot;')}" /></div>
        <div class="lp-grid-2">
          <div><label class="lp-label">Capa de la LÍNEA</label><select class="lp-input" id="tl-ll">${buildLayerOptionsHtml(ent.lineLayerId || ent.layerId)}</select></div>
          <div><label class="lp-label">Capa del TEXTO</label><select class="lp-input" id="tl-tl">${buildLayerOptionsHtml(ent.textLayerId || ent.layerId)}</select></div>
          <div><label class="lp-label">Altura Texto (m)</label><input class="lp-input" type="number" step="0.02" min="0.05" id="tl-h" value="${ent.textHeight || 0.22}" /></div>
          <div><label class="lp-label">Tipo de Línea</label>
            <select class="lp-input" id="tl-lt">
              <option value="dashed" ${(ent.linetype || 'dashed') === 'dashed' ? 'selected' : ''}>Dashed</option>
              <option value="dashdot" ${ent.linetype === 'dashdot' ? 'selected' : ''}>DashDot</option>
              <option value="center" ${ent.linetype === 'center' ? 'selected' : ''}>Center</option>
              <option value="continuous" ${ent.linetype === 'continuous' ? 'selected' : ''}>Continuous</option>
            </select>
          </div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="mb-ok">Aplicar</button>`;
      footer.querySelector('#mb-ok').addEventListener('click', () => {
        B.pushUndo();
        ent.text = body.querySelector('#tl-txt').value;
        ent.lineLayerId = body.querySelector('#tl-ll').value;
        ent.layerId = ent.lineLayerId;
        ent.textLayerId = body.querySelector('#tl-tl').value;
        ent.textHeight = Math.max(0.05, parseFloat(body.querySelector('#tl-h').value) || 0.22);
        ent.linetype = body.querySelector('#tl-lt').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (ent.dynKind === 'section_line') {
      modal.querySelector('#ref-ed-title').textContent = 'Línea de Corte (Sección)';
      body.innerHTML = `
        <div class="lp-grid-2">
          <div><label class="lp-label">Etiqueta Inicio</label><input class="lp-input" id="sc-a" value="${(ent.labelStart || 'A').replace(/"/g, '&quot;')}" /></div>
          <div><label class="lp-label">Etiqueta Fin</label><input class="lp-input" id="sc-b" value="${(ent.labelEnd || "A'").replace(/"/g, '&quot;')}" /></div>
          <div><label class="lp-label">Capa de Línea de Corte</label><select class="lp-input" id="sc-ll">${buildLayerOptionsHtml(ent.layerId)}</select></div>
          <div><label class="lp-label">Capa de Etiquetas</label><select class="lp-input" id="sc-tl">${buildLayerOptionsHtml(ent.textLayerId || ent.layerId)}</select></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="mb-ok">Aplicar</button>`;
      footer.querySelector('#mb-ok').addEventListener('click', () => {
        B.pushUndo();
        ent.labelStart = body.querySelector('#sc-a').value || 'A';
        ent.labelEnd = body.querySelector('#sc-b').value || (ent.labelStart + "'");
        ent.layerId = body.querySelector('#sc-ll').value;
        ent.textLayerId = body.querySelector('#sc-tl').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (ent.dynKind === 'win_elev') {
      modal.querySelector('#ref-ed-title').textContent = 'Ventana en Elevación (Dinámica)';
      body.innerHTML = `
        <div class="lp-grid-2">
          <div><label class="lp-label">Ancho (m)</label><input class="lp-input" type="number" step="0.05" id="we-w" value="${ent.width || 1.5}" /></div>
          <div><label class="lp-label">Alto (m)</label><input class="lp-input" type="number" step="0.05" id="we-h" value="${ent.height || 1.2}" /></div>
          <div><label class="lp-label">Estado de Visibilidad (Hojas)</label>
            <select class="lp-input" id="we-lv">
              <option value="1" ${ent.leaves === 1 ? 'selected' : ''}>1 Hoja</option>
              <option value="2" ${(ent.leaves || 2) === 2 ? 'selected' : ''}>2 Hojas</option>
              <option value="3" ${ent.leaves === 3 ? 'selected' : ''}>3 Hojas</option>
            </select>
          </div>
          <div><label class="lp-label">Capa</label><select class="lp-input" id="we-lay">${buildLayerOptionsHtml(ent.layerId)}</select></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="mb-ok">Aplicar</button>`;
      footer.querySelector('#mb-ok').addEventListener('click', () => {
        B.pushUndo();
        ent.width = Math.max(0.45, parseFloat(body.querySelector('#we-w').value) || 1.5);
        ent.height = Math.max(0.40, parseFloat(body.querySelector('#we-h').value) || 1.2);
        ent.leaves = parseInt(body.querySelector('#we-lv').value, 10) || 2;
        ent.layerId = body.querySelector('#we-lay').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else if (ent.dynKind === 'door_elev' || ent.dynKind === 'win_plan' || ent.dynKind === 'door_plan') {
      modal.querySelector('#ref-ed-title').textContent = `Propiedades de ${ent.blockName || ent.dynKind}`;
      const isDP = ent.dynKind === 'door_plan';
      const isWP = ent.dynKind === 'win_plan';
      body.innerHTML = `
        <div class="lp-grid-2">
          <div><label class="lp-label">Ancho (m)</label><input class="lp-input" type="number" step="0.05" id="de-w" value="${isDP ? (ent.doorWidth || 0.8) : (ent.width || 1.0)}" /></div>
          ${isDP ? `<div><label class="lp-label">Rotación (°)</label><input class="lp-input" type="number" step="5" id="de-h" value="${Math.round(ent.rotation || 0)}" /></div>`
            : `<div><label class="lp-label">${isWP ? 'Espesor Muro (m)' : 'Alto (m)'}</label><input class="lp-input" type="number" step="0.01" id="de-h" value="${isWP ? (ent.depth || 0.15) : (ent.height || 2.1)}" /></div>`}
          <div style="grid-column:1/-1;"><label class="lp-label">Capa</label><select class="lp-input" id="de-lay">${buildLayerOptionsHtml(ent.layerId)}</select></div>
        </div>
      `;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="mb-ok">Aplicar</button>`;
      footer.querySelector('#mb-ok').addEventListener('click', () => {
        B.pushUndo();
        const wv = Math.max(0.4, parseFloat(body.querySelector('#de-w').value) || 0.8);
        const hv = parseFloat(body.querySelector('#de-h').value) || 0;
        if (isDP) { ent.doorWidth = wv; ent.rotation = hv; }
        else if (isWP) { ent.width = wv; ent.depth = Math.max(0.08, hv || 0.15); }
        else { ent.width = wv; ent.height = Math.max(1.2, hv || 2.1); }
        ent.layerId = body.querySelector('#de-lay').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    } else {
      const schema = getDynamicBlockSchema(ent);
      if (!schema) return false;
      modal.querySelector('#ref-ed-title').textContent = schema.title || ent.blockName || ent.dynKind;
      let fieldsHtml = '<div class="lp-grid-2">';
      for (const p of schema.params) {
        const curVal = ent[p.key] !== undefined ? ent[p.key] : p.def;
        if (p.type === 'number') {
          fieldsHtml += `<div><label class="lp-label">${p.label}</label><input class="lp-input" type="number" step="${p.step || 0.05}" min="${p.min ?? ''}" max="${p.max ?? ''}" data-gen-key="${p.key}" data-gen-type="number" value="${curVal}" /></div>`;
        } else if (p.type === 'select') {
          fieldsHtml += `<div><label class="lp-label">${p.label}</label><select class="lp-input" data-gen-key="${p.key}" data-gen-type="${p.isInt ? 'int' : 'str'}">` +
            p.options.map(([ov, ol]) => `<option value="${ov}" ${String(curVal) === String(ov) ? 'selected' : ''}>${ol}</option>`).join('') +
            `</select></div>`;
        } else {
          const safe = String(curVal || '').replace(/"/g, '&quot;');
          fieldsHtml += `<div><label class="lp-label">${p.label}</label><input class="lp-input" type="text" data-gen-key="${p.key}" data-gen-type="text" value="${safe}" /></div>`;
        }
      }
      fieldsHtml += `<div style="grid-column:1/-1;"><label class="lp-label">Capa</label><select class="lp-input" id="gen-lay">${buildLayerOptionsHtml(ent.layerId)}</select></div></div>`;
      body.innerHTML = fieldsHtml;
      footer.innerHTML = `<span></span><button type="button" class="sc-mac-btn primary" id="mb-ok">Aplicar</button>`;
      footer.querySelector('#mb-ok').addEventListener('click', () => {
        B.pushUndo();
        body.querySelectorAll('[data-gen-key]').forEach(inp => {
          const k = inp.dataset.genKey, tp = inp.dataset.genType;
          if (tp === 'number') { const v = parseFloat(inp.value); if (Number.isFinite(v)) ent[k] = v; }
          else if (tp === 'int') { const v = parseInt(inp.value, 10); if (Number.isFinite(v)) ent[k] = v; }
          else if (inp.value === 'true' || inp.value === 'false') { ent[k] = (inp.value === 'true'); }
          else { ent[k] = inp.value; }
        });
        if (ent.dynKind === 'parking_plan' && ent.accessible && (ent.width || 2.5) < 3.4) {
          ent.width = 3.60;
          if (!ent.label || ent.label === 'EST.') ent.label = 'EST. ACC. OGUC';
        }
        ent.layerId = body.querySelector('#gen-lay').value;
        B.autoSave(); B.render(); modal.classList.remove('open');
      });
    }
    modal.classList.add('open');
    return true;
  }

  function getDynamicBlockSchema(ent) {
    if (!ent) return null;
    const dk = ent.dynKind || (ent.isDynamicDoor ? 'door_plan' : null);
    if (!dk) return null;
    if (dk === 'door_plan') {
      return {
        kind: dk,
        title: 'Puerta en Planta',
        params: [
          { key: 'doorWidth', label: 'Ancho puerta (m)', type: 'number', min: 0.40, max: 3.0, step: 0.05, def: 0.80, presets: [0.70, 0.80, 0.90, 1.00] },
          { key: 'leafThick', label: 'Espesor hoja (m)', type: 'number', min: 0.02, max: 0.12, step: 0.005, def: 0.045 },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 },
          { key: 'arcLinetype', label: 'Tipo línea arco', type: 'select', def: 'dashed', options: [['dashed', 'Segmentada'], ['continuous', 'Continua'], ['dotted', 'Punteada']] }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [
          { key: 'layerId', label: 'Capa Base del Bloque', required: true },
          { key: 'frameLayerId', label: 'Marco / Jambas' },
          { key: 'leafLayerId', label: 'Hoja de Puerta' },
          { key: 'arcLayerId', label: 'Abatimiento (Arco)' }
        ]
      };
    }
    if (dk === 'door_elev') {
      return {
        kind: dk,
        title: 'Puerta en Elevación',
        params: [
          { key: 'width', label: 'Ancho (m)', type: 'number', min: 0.50, max: 3.0, step: 0.05, def: 0.90, presets: [0.70, 0.80, 0.90, 1.00] },
          { key: 'height', label: 'Alto (m)', type: 'number', min: 1.20, max: 3.5, step: 0.05, def: 2.10, presets: [2.00, 2.10, 2.20, 2.40] },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [
          { key: 'layerId', label: 'Capa Base del Bloque', required: true },
          { key: 'frameLayerId', label: 'Marco Exterior / Interior' },
          { key: 'swingLayerId', label: 'Líneas Abatimiento y Manilla' }
        ]
      };
    }
    if (dk === 'win_plan') {
      return {
        kind: dk,
        title: 'Ventana en Planta',
        params: [
          { key: 'width', label: 'Ancho (m)', type: 'number', min: 0.40, max: 6.0, step: 0.10, def: 1.20, presets: [0.80, 1.20, 1.50, 2.00] },
          { key: 'depth', label: 'Espesor muro (m)', type: 'number', min: 0.08, max: 0.60, step: 0.01, def: 0.15, presets: [0.10, 0.15, 0.20, 0.25] },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [
          { key: 'layerId', label: 'Capa Base del Bloque', required: true },
          { key: 'frameLayerId', label: 'Marco / Alféizar' },
          { key: 'capLayerId', label: 'Jambas Laterales' },
          { key: 'glassLayerId', label: 'Vidrios / Hojas' }
        ]
      };
    }
    if (dk === 'win_elev') {
      return {
        kind: dk,
        title: 'Ventana en Elevación',
        params: [
          { key: 'width', label: 'Ancho (m)', type: 'number', min: 0.50, max: 6.0, step: 0.10, def: 1.50, presets: [1.00, 1.20, 1.50, 2.00] },
          { key: 'height', label: 'Alto (m)', type: 'number', min: 0.40, max: 3.5, step: 0.10, def: 1.20, presets: [0.60, 1.00, 1.20, 1.50] },
          { key: 'leaves', label: 'Cantidad de hojas', type: 'select', def: '2', options: [['1', '1 Hoja'], ['2', '2 Hojas'], ['3', '3 Hojas']], isInt: true },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX'],
        componentLayers: [
          { key: 'layerId', label: 'Capa Base del Bloque', required: true },
          { key: 'frameLayerId', label: 'Marco y Alféizar' },
          { key: 'sashLayerId', label: 'Palillos / Hojas' }
        ]
      };
    }
    if (dk === 'section_line') {
      return {
        kind: dk,
        title: 'Línea de Corte',
        params: [
          { key: 'labelStart', label: 'Etiqueta inicio', type: 'text', def: 'A' },
          { key: 'labelEnd', label: 'Etiqueta fin', type: 'text', def: "A'" },
          { key: 'textHeight', label: 'Altura texto (m)', type: 'number', min: 0.08, max: 1.0, step: 0.02, def: DXF_TEXT_MM.sectionLabelM },
          { key: 'barLen', label: 'Largo barra (m)', type: 'number', min: 0.25, max: 1.5, step: 0.05, def: 0.65 }
        ],
        flips: ['flipDir'],
        componentLayers: [
          { key: 'layerId', label: 'Capa Base del Bloque', required: true },
          { key: 'axisLayerId', label: 'Eje de Corte y Colas' },
          { key: 'barLayerId', label: 'Barras Gruesas Extremos' },
          { key: 'textLayerId', label: 'Etiquetas A / A\'' }
        ]
      };
    }
    if (dk === 'text_line') {
      return {
        kind: dk,
        title: 'Línea con Texto',
        params: [
          { key: 'text', label: 'Texto centrado', type: 'text', def: 'Línea de Edificación según C.I.P.' },
          { key: 'textHeight', label: 'Altura texto (m)', type: 'number', min: 0.05, max: 1.0, step: 0.01, def: DXF_TEXT_MM.textLineM },
          { key: 'linetype', label: 'Tipo de línea', type: 'select', def: 'dashed', options: [['dashed', 'Segmentada'], ['center', 'Eje / Centro'], ['dashdotx2', 'Corte REFERENCIAS'], ['continuous', 'Continua']] }
        ],
        flips: [],
        componentLayers: [
          { key: 'lineLayerId', label: 'Capa de la Línea', required: true },
          { key: 'textLayerId', label: 'Capa del Texto', required: true }
        ]
      };
    }
    if (dk === 'level_plan') {
      return {
        kind: dk, title: 'Cota de Nivel Planta',
        params: [
          { key: 'levelText', label: 'Nivel (ej: +0.00)', type: 'text', def: '+0.00' },
          { key: 'subText', label: 'Referencia (ej: N.P.T.)', type: 'text', def: 'N.P.T.' },
          { key: 'radius', label: 'Radio símbolo (m)', type: 'number', min: 0.08, max: 0.6, step: 0.02, def: 0.16 },
          { key: 'textHeight', label: 'Altura texto (m)', type: 'number', min: 0.06, max: 0.6, step: 0.02, def: 0.14 },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Símbolo', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'level_elev') {
      return {
        kind: dk, title: 'Cota de Nivel Corte/Elev.',
        params: [
          { key: 'levelText', label: 'Nivel (ej: +2.60)', type: 'text', def: '+2.60' },
          { key: 'subText', label: 'Referencia (ej: N.P.T.)', type: 'text', def: 'N.P.T.' },
          { key: 'size', label: 'Tamaño triángulo (m)', type: 'number', min: 0.10, max: 0.8, step: 0.02, def: 0.22 },
          { key: 'textHeight', label: 'Altura texto (m)', type: 'number', min: 0.06, max: 0.6, step: 0.02, def: 0.14 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Símbolo', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'grid_axis') {
      return {
        kind: dk, title: 'Eje Estructural',
        params: [
          { key: 'label', label: 'Etiqueta eje (A, 1...)', type: 'text', def: 'A' },
          { key: 'radius', label: 'Radio burbuja (m)', type: 'number', min: 0.14, max: 0.8, step: 0.02, def: 0.28 },
          { key: 'bothEnds', label: 'Burbuja en ambos extremos', type: 'select', def: 'true', options: [['true', 'Ambos extremos'], ['false', 'Solo inicio']] }
        ],
        flips: [],
        componentLayers: [{ key: 'axisLayerId', label: 'Capa Eje' }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'tag_bubble') {
      return {
        kind: dk, title: 'Tag Puerta / Ventana',
        params: [
          { key: 'code', label: 'Código (ej: P-01, V-01)', type: 'text', def: 'P-01' },
          { key: 'subText', label: 'Medida (opcional)', type: 'text', def: '0.80×2.10' },
          { key: 'shape', label: 'Forma', type: 'select', def: 'circle', options: [['circle', 'Circular'], ['hex', 'Hexagonal']] },
          { key: 'radius', label: 'Radio (m)', type: 'number', min: 0.12, max: 0.8, step: 0.02, def: 0.24 }
        ],
        flips: [],
        componentLayers: [{ key: 'layerId', label: 'Capa Tag', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'north_arrow') {
      return {
        kind: dk, title: 'Norte Arquitectónico',
        params: [
          { key: 'radius', label: 'Radio (m)', type: 'number', min: 0.20, max: 2.0, step: 0.05, def: 0.45 },
          { key: 'rotation', label: 'Ángulo Norte (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: [],
        componentLayers: [{ key: 'layerId', label: 'Capa Norte', required: true }, { key: 'textLayerId', label: 'Capa Letra N' }]
      };
    }
    if (dk === 'double_door_plan') {
      return {
        kind: dk, title: 'Puerta Doble Hoja',
        params: [
          { key: 'doorWidth', label: 'Ancho vano total (m)', type: 'number', min: 0.90, max: 4.0, step: 0.10, def: 1.40, presets: [1.20, 1.40, 1.60, 1.80] },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Base', required: true }, { key: 'jambLayerId', label: 'Jambas' }, { key: 'leafLayerId', label: 'Hojas' }, { key: 'arcLayerId', label: 'Arcos Abatimiento' }]
      };
    }
    if (dk === 'sliding_door_plan') {
      return {
        kind: dk, title: 'Puerta Corredera',
        params: [
          { key: 'doorWidth', label: 'Ancho vano (m)', type: 'number', min: 0.60, max: 4.0, step: 0.10, def: 0.90, presets: [0.80, 0.90, 1.20, 1.50] },
          { key: 'mountMode', label: 'Tipo montaje', type: 'select', def: 'pocket', options: [['pocket', 'Embutida en tabique'], ['surface', 'Sobre muro']] },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Base', required: true }, { key: 'leafLayerId', label: 'Hoja' }]
      };
    }
    if (dk === 'column_plan') {
      return {
        kind: dk, title: 'Pilar / Columna Estructural',
        params: [
          { key: 'shape', label: 'Sección', type: 'select', def: 'rect', options: [['rect', 'Rectangular'], ['circle', 'Circular']] },
          { key: 'width', label: 'Ancho / Diámetro (m)', type: 'number', min: 0.12, max: 2.0, step: 0.05, def: 0.25, presets: [0.20, 0.25, 0.30, 0.40] },
          { key: 'depth', label: 'Largo (m)', type: 'number', min: 0.12, max: 2.0, step: 0.05, def: 0.25, presets: [0.20, 0.25, 0.40, 0.60] },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: [],
        componentLayers: [{ key: 'layerId', label: 'Capa Pilar', required: true }]
      };
    }
    if (dk === 'sink_plan' || dk === 'kitchen_sink' || dk === 'stove_plan') {
      return {
        kind: dk, title: dk === 'sink_plan' ? 'Lavamanos' : (dk === 'kitchen_sink' ? 'Lavaplatos 2 Cubetas' : 'Cocina / Encimera 4P'),
        params: [
          { key: 'width', label: 'Ancho (m)', type: 'number', min: 0.40, max: 2.4, step: 0.05, def: dk === 'kitchen_sink' ? 1.05 : 0.60, presets: dk === 'kitchen_sink' ? [0.80, 1.00, 1.20] : [0.50, 0.60, 0.75, 0.90] },
          { key: 'depth', label: 'Profundidad (m)', type: 'number', min: 0.32, max: 0.90, step: 0.05, def: dk === 'stove_plan' ? 0.60 : 0.50 },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Mobiliario', required: true }]
      };
    }
    if (dk === 'wheelchair_turn') {
      return {
        kind: dk, title: 'Giro Accesibilidad Universal (OGUC)',
        params: [
          { key: 'diameter', label: 'Diámetro giro (m)', type: 'number', min: 1.00, max: 2.50, step: 0.05, def: 1.50, presets: [1.20, 1.50] },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: [],
        componentLayers: [{ key: 'axisLayerId', label: 'Capa Círculo Proyección' }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'parking_plan') {
      return {
        kind: dk, title: 'Estacionamiento (Normal / OGUC)',
        params: [
          { key: 'accessible', label: 'Estacionamiento Accesible OGUC', type: 'select', def: 'false', options: [['false', 'Normal (2.50×5.00 m)'], ['true', 'Accesible OGUC (3.60×5.00 m)']] },
          { key: 'width', label: 'Ancho total (m)', type: 'number', min: 2.20, max: 4.50, step: 0.10, def: 2.50, presets: [2.50, 3.60] },
          { key: 'length', label: 'Largo (m)', type: 'number', min: 4.50, max: 6.50, step: 0.10, def: 5.00 },
          { key: 'label', label: 'Etiqueta', type: 'text', def: 'EST.' },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Estacionamiento', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'ramp_plan') {
      return {
        kind: dk, title: 'Rampa Accesible OGUC',
        params: [
          { key: 'width', label: 'Ancho libre (m)', type: 'number', min: 0.90, max: 3.0, step: 0.10, def: 1.20, presets: [1.20, 1.50] },
          { key: 'length', label: 'Largo desarrollo (m)', type: 'number', min: 1.00, max: 15.0, step: 0.25, def: 3.00, presets: [2.00, 3.00, 5.00] },
          { key: 'slopeText', label: 'Texto pendiente', type: 'text', def: 'RAMPA i = 8%' },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipDir'],
        componentLayers: [{ key: 'layerId', label: 'Capa Rampa', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'bed_plan') {
      return {
        kind: dk, title: 'Cama (1P / 2P / King)',
        params: [
          { key: 'width', label: 'Ancho (m)', type: 'number', min: 0.80, max: 2.20, step: 0.10, def: 1.50, presets: [0.90, 1.50, 1.80, 2.00] },
          { key: 'length', label: 'Largo (m)', type: 'number', min: 1.80, max: 2.20, step: 0.05, def: 2.00 },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Mobiliario', required: true }]
      };
    }
    if (dk === 'table_plan') {
      return {
        kind: dk, title: 'Mesa Comedor + Sillas',
        params: [
          { key: 'width', label: 'Largo mesa (m)', type: 'number', min: 0.80, max: 4.0, step: 0.10, def: 1.60, presets: [1.20, 1.60, 2.00, 2.40] },
          { key: 'depth', label: 'Ancho mesa (m)', type: 'number', min: 0.60, max: 1.50, step: 0.05, def: 0.90 },
          { key: 'seats', label: 'Cantidad de sillas', type: 'select', def: '6', options: [['4', '4 Sillas'], ['6', '6 Sillas'], ['8', '8 Sillas']], isInt: true },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: [],
        componentLayers: [{ key: 'layerId', label: 'Capa Mobiliario', required: true }]
      };
    }
    if (dk === 'person_elev') {
      return {
        kind: dk, title: 'Figura Humana (Elevación)',
        params: [
          { key: 'height', label: 'Estatura (m)', type: 'number', min: 0.90, max: 2.20, step: 0.05, def: 1.72, presets: [1.20, 1.65, 1.72, 1.80] }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Silueta', required: true }]
      };
    }
    if (dk === 'tree_elev') {
      return {
        kind: dk, title: 'Árbol (Elevación)',
        params: [
          { key: 'width', label: 'Ancho copa (m)', type: 'number', min: 1.0, max: 10.0, step: 0.2, def: 2.80, presets: [2.0, 2.8, 4.0] },
          { key: 'height', label: 'Altura total (m)', type: 'number', min: 1.5, max: 12.0, step: 0.2, def: 4.20, presets: [3.0, 4.2, 6.0] }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Vegetación', required: true }]
      };
    }
    if (dk === 'car_elev') {
      return {
        kind: dk, title: 'Automóvil (Elevación)',
        params: [
          { key: 'width', label: 'Largo (m)', type: 'number', min: 2.6, max: 6.0, step: 0.1, def: 4.35, presets: [3.80, 4.35, 5.10] },
          { key: 'height', label: 'Alto (m)', type: 'number', min: 1.1, max: 2.4, step: 0.05, def: 1.48, presets: [1.45, 1.65, 1.85] }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Vehículo', required: true }]
      };
    }
    if (dk === 'double_door_elev') {
      return {
        kind: dk, title: 'Puerta Doble (Elevación)',
        params: [
          { key: 'width', label: 'Ancho vano (m)', type: 'number', min: 1.0, max: 3.6, step: 0.10, def: 1.60, presets: [1.40, 1.60, 1.80, 2.00] },
          { key: 'height', label: 'Alto vano (m)', type: 'number', min: 1.8, max: 3.2, step: 0.05, def: 2.15, presets: [2.05, 2.15, 2.40] }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Puertas', required: true }]
      };
    }
    if (dk === 'sliding_win_elev') {
      return {
        kind: dk, title: 'Ventanal Corredero (Elevación)',
        params: [
          { key: 'width', label: 'Ancho (m)', type: 'number', min: 1.0, max: 8.0, step: 0.10, def: 2.40, presets: [1.80, 2.40, 3.00, 3.60] },
          { key: 'height', label: 'Alto (m)', type: 'number', min: 0.8, max: 3.5, step: 0.10, def: 2.20, presets: [1.20, 2.10, 2.20, 2.40] },
          { key: 'leaves', label: 'Hojas', type: 'select', def: '2', options: [['2', '2 Hojas'], ['3', '3 Hojas'], ['4', '4 Hojas']], isInt: true }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Ventanas', required: true }]
      };
    }
    if (dk === 'railing_elev') {
      return {
        kind: dk, title: 'Baranda / Balcón (Elevación)',
        params: [
          { key: 'width', label: 'Largo tramo (m)', type: 'number', min: 0.6, max: 12.0, step: 0.10, def: 2.40, presets: [1.50, 2.40, 3.60] },
          { key: 'height', label: 'Altura OGUC (m)', type: 'number', min: 0.85, max: 1.50, step: 0.05, def: 1.05, presets: [0.95, 1.05, 1.10] },
          { key: 'railStyle', label: 'Estilo', type: 'select', def: 'bars', options: [['bars', 'Barrotes metálicos'], ['glass', 'Paños de vidrio']] },
          { key: 'barSpacing', label: 'Sep. barrotes (m)', type: 'number', min: 0.08, max: 0.25, step: 0.01, def: 0.12 }
        ],
        flips: [],
        componentLayers: [{ key: 'layerId', label: 'Capa Baranda', required: true }]
      };
    }
    if (dk === 'stair_elev') {
      return {
        kind: dk, title: 'Escalera en Corte / Elevación',
        params: [
          { key: 'steps', label: 'Peldaños', type: 'number', min: 3, max: 24, step: 1, def: 12, presets: [8, 12, 14, 16] },
          { key: 'tread', label: 'Huella (m)', type: 'number', min: 0.22, max: 0.36, step: 0.01, def: 0.28 },
          { key: 'riser', label: 'Contrahuella (m)', type: 'number', min: 0.14, max: 0.22, step: 0.01, def: 0.18 }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Escalera', required: true }]
      };
    }
    if (dk === 'roof_slope') {
      return {
        kind: dk, title: 'Pendiente de Techumbre',
        params: [
          { key: 'slopePct', label: 'Pendiente (%)', type: 'number', min: 2, max: 150, step: 1, def: 25, presets: [10, 20, 25, 35, 45] },
          { key: 'label', label: 'Etiqueta', type: 'text', def: 'i = 25%' },
          { key: 'width', label: 'Ancho símbolo (m)', type: 'number', min: 0.5, max: 3.0, step: 0.1, def: 1.10 }
        ],
        flips: ['flipX'],
        componentLayers: [{ key: 'layerId', label: 'Capa Símbolo', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    if (dk === 'shower_plan' || dk === 'tub_plan') {
      return {
        kind: dk, title: dk === 'shower_plan' ? 'Ducha / Receptáculo' : 'Tina / Bañera',
        params: [
          { key: 'width', label: 'Largo (m)', type: 'number', min: 0.70, max: 2.20, step: 0.05, def: dk === 'shower_plan' ? 0.90 : 1.50 },
          { key: 'depth', label: 'Ancho (m)', type: 'number', min: 0.60, max: 1.50, step: 0.05, def: dk === 'shower_plan' ? 0.90 : 0.70 },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Baño', required: true }]
      };
    }
    if (dk === 'sofa_plan') {
      return {
        kind: dk, title: 'Sofá (Planta)',
        params: [
          { key: 'width', label: 'Largo (m)', type: 'number', min: 1.20, max: 3.60, step: 0.10, def: 2.10, presets: [1.50, 2.10, 2.60] },
          { key: 'depth', label: 'Fondo (m)', type: 'number', min: 0.75, max: 1.15, step: 0.05, def: 0.85 },
          { key: 'seats', label: 'Cuerpos', type: 'select', def: '3', options: [['2', '2 Cuerpos'], ['3', '3 Cuerpos'], ['4', '4 Cuerpos']], isInt: true },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Mobiliario', required: true }]
      };
    }
    if (dk === 'stair_plan') {
      return {
        kind: dk, title: 'Escalera en Planta',
        params: [
          { key: 'width', label: 'Ancho tramo (m)', type: 'number', min: 0.80, max: 2.40, step: 0.05, def: 1.00, presets: [0.90, 1.00, 1.20] },
          { key: 'steps', label: 'Peldaños', type: 'number', min: 4, max: 22, step: 1, def: 12, presets: [8, 12, 14, 16] },
          { key: 'tread', label: 'Huella (m)', type: 'number', min: 0.22, max: 0.35, step: 0.01, def: 0.28 },
          { key: 'rotation', label: 'Rotación (°)', type: 'number', min: -360, max: 360, step: 15, def: 0 }
        ],
        flips: ['flipX', 'flipY'],
        componentLayers: [{ key: 'layerId', label: 'Capa Escalera', required: true }, { key: 'textLayerId', label: 'Capa Texto' }]
      };
    }
    return null;
  }

  // =========================================================================
  // 5. GENERADOR DE PERFIL OFICIAL CIP & DESLINDES SEGÚN ESCRITURA (v111)
  // =========================================================================
  function solveEscrituraLotPolygon(lenN, lenS, lenE, lenW) {
    const S = Math.max(1, parseFloat(lenS) || 15);
    const N = Math.max(1, parseFloat(lenN) || S);
    const E = Math.max(1, parseFloat(lenE) || 12);
    const W = Math.max(1, parseFloat(lenW) || E);
    const sw = { x: 0, y: 0 };
    const se = { x: S, y: 0 };
    if (Math.abs(N - S) < 0.005 && Math.abs(E - W) < 0.005) {
      return [sw, se, { x: S, y: E }, { x: 0, y: W }];
    }
    const nw = { x: 0, y: W };
    const dx = se.x - nw.x, dy = se.y - nw.y;
    const d = Math.hypot(dx, dy);
    if (d > 1e-4 && d < (N + E) - 1e-4 && d > Math.abs(N - E) + 1e-4) {
      const a = (N * N - E * E + d * d) / (2 * d);
      const hSq = Math.max(0, N * N - a * a);
      const h = Math.sqrt(hSq);
      const mx = nw.x + (a * dx) / d;
      const my = nw.y + (a * dy) / d;
      const c1 = { x: mx - (h * dy) / d, y: my + (h * dx) / d };
      const c2 = { x: mx + (h * dy) / d, y: my - (h * dx) / d };
      const ne = (c1.x + c1.y >= c2.x + c2.y) ? c1 : c2;
      return [sw, se, ne, nw];
    }
    const avgH = Math.max(1, (E + W) * 0.5);
    const offX = (S - N) * 0.5;
    const h = Math.max(1, Math.sqrt(Math.max(1, avgH * avgH - offX * offX)));
    return [sw, se, { x: S - offX, y: h }, { x: offX, y: h }];
  }

  function computePolyAreaPerim(pts) {
    let a2 = 0, p = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      a2 += a.x * b.y - b.x * a.y;
      p += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return { area: Math.abs(a2) * 0.5, perim: p };
  }

  function generateCipEscrituraPlan(spec) {
    const B = bridge();
    if (!B || !B.state || typeof B.uid !== 'function') return;
    const st = B.state;
    const uidFn = B.uid;

    // Convertir TODAS las dimensiones (metros en CIP) a unidades reales del dibujo (m=1, cm=100, mm=1000)
    const uMul = (typeof B.getProjectUnitsPerMeter === 'function') ? B.getProjectUnitsPerMeter() : 1;
    const M = (meters) => meters * uMul;

    const rawPtsM = solveEscrituraLotPolygon(spec.sides.N.len, spec.sides.S.len, spec.sides.E.len, spec.sides.W.len);
    const sideOrder = ['S', 'E', 'N', 'W'];
    const sidesArr = sideOrder.map(k => spec.sides[k]);

    let offX = 0, offY = 0;
    if (st.entities && st.entities.length > 0) {
      let maxX = -Infinity, minY = Infinity;
      for (const e of st.entities) {
        const pts = e.p1 && e.p2 ? [e.p1, e.p2] : (e.points ? e.points : (e.pos ? [e.pos] : (e.center ? [e.center] : [])));
        for (const p of pts) {
          if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
            if (p.x > maxX) maxX = p.x;
            if (p.y < minY) minY = p.y;
          }
        }
      }
      if (Number.isFinite(maxX)) {
        offX = Math.round(maxX + M(14));
        offY = Number.isFinite(minY) ? Math.round(minY) : 0;
      }
    }
    const T = (p) => ({ x: p.x * uMul + offX, y: p.y * uMul + offY });
    const basePts = rawPtsM.map(T);

    const layLot = ensureRefLayer('ARQ_0.5');
    const layLO = ensureRefLayer('ARQ_PROYECCIONES');
    const laySol = ensureRefLayer('ARQ_0.2');
    const layEje = ensureRefLayer('ARQ_EJES');
    const layCota = ensureRefLayer('ARQ_COTAS');
    const layTxt = ensureRefLayer('ARQ_TEXTOS');

    const annotSc = (typeof B.getActiveAnnotScale === 'function') ? B.getActiveAnnotScale() : (Number(st.annotScale) || 50);
    const dimStyleName = (typeof B.ensureArquiDimStyle === 'function') ? B.ensureArquiDimStyle(annotSc) : `ARQUI-${annotSc}`;
    const nchMinMm = (typeof B.NCH15_MIN_TEXT_MM === 'number') ? B.NCH15_MIN_TEXT_MM : 2.5;
    const hMin = M((nchMinMm * annotSc) / 1000); // Altura mínima NCh 15 (2,5 mm impreso) en unidades reales del modelo (m/cm/mm)

    const created = [];
    const addLine = (a, b, layerId, extra = {}) => created.push(Object.assign({ id: uidFn(), type: 'line', layerId, p1: { x: a.x, y: a.y }, p2: { x: b.x, y: b.y }, linetype: 'byLayer' }, extra));
    const addPoly = (pts, closed, layerId, extra = {}) => created.push(Object.assign({ id: uidFn(), type: 'polyline', layerId, closed, points: pts.map(p => ({ x: p.x, y: p.y })), linetype: 'byLayer' }, extra));
    const addDim = (p1, p2, offPt) => created.push({
      id: uidFn(), type: 'dim', dimKind: 'linear', layerId: layCota,
      p1: { x: p1.x, y: p1.y }, p2: { x: p2.x, y: p2.y }, offsetPt: { x: offPt.x, y: offPt.y },
      dimStyle: dimStyleName, annotative: true, paperHeightMm: nchMinMm, textOverride: ''
    });
    // paperMm sigue NCh 15 / ISO 3098: 2,5 mm mínimo (notas/deslindes/L.O.), 3,5 mm subtítulos/calles, 4,5-5,0 mm títulos
    const addText = (pos, text, paperMm, opts = {}) => {
      const mm = Math.max(nchMinMm, parseFloat(paperMm) || nchMinMm);
      return created.push(Object.assign({
        id: uidFn(), type: 'text', kind: 'text', layerId: layTxt,
        pos: { x: pos.x, y: pos.y }, text: String(text || ''),
        height: +M((mm * annotSc) / 1000).toFixed(4),
        annotative: true, paperHeightMm: mm, annotScale: annotSc,
        font: 'Swis721 Cn BT', align: 'mc', hAlign: 'center',
        rotation: 0, widthFactor: 1.0, bold: false
      }, opts));
    };

    const edgeInfo = (i) => {
      const a = basePts[i], b = basePts[(i + 1) % 4];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      return { i, key: sideOrder[i], side: sidesArr[i], a, b, ux, uy, len, lenM: len / uMul, nx: uy, ny: -ux };
    };
    const edges = [0, 1, 2, 3].map(edgeInfo);

    const ochavoM = Math.max(0, parseFloat(spec.ochavo) || 0);
    const ochavo = M(ochavoM);
    const lotPolyPts = [];
    const ochavoSegs = [];
    for (let i = 0; i < 4; i++) {
      const prevE = edges[(i + 3) % 4];
      const currE = edges[i];
      const corner = basePts[i];
      const wantOch = ochavoM > 0.2 && prevE.side.isStreet && currE.side.isStreet;
      if (wantOch) {
        const dTrim = Math.min(ochavo / Math.SQRT2, prevE.len * 0.35, currE.len * 0.35);
        const pBefore = { x: corner.x - prevE.ux * dTrim, y: corner.y - prevE.uy * dTrim };
        const pAfter = { x: corner.x + currE.ux * dTrim, y: corner.y + currE.uy * dTrim };
        lotPolyPts.push(pBefore, pAfter);
        const segLen = Math.hypot(pAfter.x - pBefore.x, pAfter.y - pBefore.y);
        ochavoSegs.push({ a: pBefore, b: pAfter, len: segLen, lenM: segLen / uMul });
      } else {
        lotPolyPts.push(corner);
      }
    }
    addPoly(lotPolyPts, true, layLot);
    for (const oc of ochavoSegs) {
      addLine(oc.a, oc.b, layLO, { customColor: '#facc15', linetype: 'continuous' });
      if (spec.includeDims) {
        const mx = (oc.a.x + oc.b.x) * 0.5, my = (oc.a.y + oc.b.y) * 0.5;
        const dx = oc.b.x - oc.a.x, dy = oc.b.y - oc.a.y, L = Math.hypot(dx, dy) || 1;
        const inX = -dy / L, inY = dx / L;
        const ochOff = Math.max(M(0.65), hMin * 3.4);
        addText({ x: mx + inX * ochOff, y: my + inY * ochOff }, `OCHAVO ${oc.lenM.toFixed(2)} m`, 3.5, { bold: true, customColor: '#facc15' });
      }
    }

    // Métricas siempre en metros reales (m² y m lineales) independientemente de m/cm/mm
    const lotPolyPtsM = lotPolyPts.map(p => ({ x: (p.x - offX) / uMul, y: (p.y - offY) / uMul }));
    const metrics = computePolyAreaPerim(lotPolyPtsM);
    let cenX = 0, cenY = 0;
    for (const p of lotPolyPts) { cenX += p.x / lotPolyPts.length; cenY += p.y / lotPolyPts.length; }
    if (spec.includeDims) {
      const lotHdr = spec.rol ? `TERRENO PROYECTO · ROL ${spec.rol}` : 'TERRENO PROYECTO';
      const supLine = spec.supDecl > 0
        ? `SUP. CALC: ${metrics.area.toFixed(2)} m² (ESC: ${spec.supDecl.toFixed(2)} m²)`
        : `SUPERFICIE: ${metrics.area.toFixed(2)} m² · PERÍM: ${metrics.perim.toFixed(2)} m`;
      addText({ x: cenX, y: cenY }, `${lotHdr}\n${supLine}`, 5.0, { kind: 'mtext', bold: true, lineSpacing: 1.38, align: 'mc', hAlign: 'center' });
    }

    const curbRM = Math.max(0, parseFloat(spec.curbR) || 0);
    const curbR = M(curbRM);
    const streetSpanExt = M(6.5);
    for (let i = 0; i < 4; i++) {
      const e = edges[i];
      const prevE = edges[(i + 3) % 4];
      const nextE = edges[(i + 1) % 4];
      const s = e.side;
      let txtAng = (Math.atan2(e.uy, e.ux) * 180) / Math.PI;
      if (txtAng > 90 || txtAng <= -90) txtAng = ((txtAng + 180) % 360);

      if (!s.isStreet) {
        if (spec.includeDims) {
          const dOff = Math.max(M(0.95), hMin * 4.2);
          const cOff = dOff + Math.max(M(1.15), hMin * 4.8);
          const dimOff = { x: e.a.x + e.nx * dOff, y: e.a.y + e.ny * dOff };
          addDim(e.a, e.b, dimOff);
          const colTxt = `${s.cardinal}: ${e.lenM.toFixed(2)} m${s.colindante ? ' · ' + s.colindante.toUpperCase() : ''}`;
          addText(
            { x: (e.a.x + e.b.x) * 0.5 + e.nx * cOff, y: (e.a.y + e.b.y) * 0.5 + e.ny * cOff },
            colTxt, 3.5, { rotation: txtAng }
          );
        }
        continue;
      }

      const loWM = Math.max(4.0, parseFloat(s.lo) || 14.0);
      const solM = Math.max(0, Math.min(loWM * 0.42, parseFloat(s.sol) || 2.5));
      const antM = Math.max(0, Math.min(e.lenM * 0.45, parseFloat(s.ant) || 0));
      const loW = M(loWM), sol = M(solM), ant = M(antM);

      const extA = prevE.side.isStreet ? (M(Math.max(4, parseFloat(prevE.side.lo) || 14)) + streetSpanExt) : streetSpanExt;
      const extB = nextE.side.isStreet ? (M(Math.max(4, parseFloat(nextE.side.lo) || 14)) + streetSpanExt) : streetSpanExt;

      const ptOn = (tAlong, dOut) => ({
        x: e.a.x + e.ux * tAlong + e.nx * dOut,
        y: e.a.y + e.uy * tAlong + e.ny * dOut
      });

      const loNearA = ptOn(prevE.side.isStreet ? 0 : -streetSpanExt, 0);
      const loNearB = ptOn(nextE.side.isStreet ? e.len : (e.len + streetSpanExt), 0);
      addLine(loNearA, loNearB, layLO, { linetype: 'dashed', customColor: '#ef4444' });

      const loFarA = ptOn(prevE.side.isStreet ? -extA : -streetSpanExt, loW);
      const loFarB = ptOn(nextE.side.isStreet ? (e.len + extB) : (e.len + streetSpanExt), loW);
      addLine(loFarA, loFarB, layLO, { linetype: 'dashed', customColor: '#ef4444' });

      addLine(ptOn(-extA, loW * 0.5), ptOn(e.len + extB, loW * 0.5), layEje, { linetype: 'center', customColor: '#22c55e' });

      if (solM > 0.05) {
        const sPrevSol = prevE.side.isStreet ? M(Math.max(0, parseFloat(prevE.side.sol) || 2.5)) : 0;
        const sNextSol = nextE.side.isStreet ? M(Math.max(0, parseFloat(nextE.side.sol) || 2.5)) : 0;
        const rStart = prevE.side.isStreet ? Math.min(curbR, e.len * 0.25) : 0;
        const rEnd = nextE.side.isStreet ? Math.min(curbR, e.len * 0.25) : 0;
        const nearStartT = prevE.side.isStreet ? (-sPrevSol + rStart) : -streetSpanExt;
        const nearEndT = nextE.side.isStreet ? (e.len + sNextSol - rEnd) : (e.len + streetSpanExt);
        addLine(ptOn(nearStartT, sol), ptOn(nearEndT, sol), laySol, { customColor: '#93c5fd' });

        if (!prevE.side.isStreet && !nextE.side.isStreet) {
          addLine(ptOn(-streetSpanExt, loW - sol), ptOn(e.len + streetSpanExt, loW - sol), laySol, { customColor: '#93c5fd' });
        } else {
          if (prevE.side.isStreet) {
            addLine(ptOn(-extA, loW - sol), ptOn(-M(Math.max(4, parseFloat(prevE.side.lo) || 14)) + sPrevSol, loW - sol), laySol, { customColor: '#93c5fd' });
            addLine(ptOn(-sPrevSol, loW - sol), ptOn(nextE.side.isStreet ? (e.len + sNextSol) : (e.len + streetSpanExt), loW - sol), laySol, { customColor: '#93c5fd' });
          } else {
            addLine(ptOn(-streetSpanExt, loW - sol), ptOn(e.len + sNextSol, loW - sol), laySol, { customColor: '#93c5fd' });
          }
          if (nextE.side.isStreet) {
            addLine(ptOn(e.len + M(Math.max(4, parseFloat(nextE.side.lo) || 14)) - sNextSol, loW - sol), ptOn(e.len + extB, loW - sol), laySol, { customColor: '#93c5fd' });
          }
        }

        if (prevE.side.isStreet && curbRM > 0.2) {
          const pArc1 = ptOn(-sPrevSol + rStart, sol);
          const pArc2 = {
            x: prevE.b.x - prevE.ux * (-sol + rStart) + prevE.nx * sPrevSol,
            y: prevE.b.y - prevE.uy * (-sol + rStart) + prevE.ny * sPrevSol
          };
          const cSol = ptOn(-sPrevSol, sol);
          const arcPts = [];
          for (let k = 0; k <= 10; k++) {
            const t = k / 10, omt = 1 - t;
            arcPts.push({
              x: omt * omt * pArc2.x + 2 * omt * t * cSol.x + t * t * pArc1.x,
              y: omt * omt * pArc2.y + 2 * omt * t * cSol.y + t * t * pArc1.y
            });
          }
          addPoly(arcPts, false, laySol, { customColor: '#93c5fd' });
        }
      }

      if (antM > 0.05) {
        addLine(ptOn(M(0.02), -ant), ptOn(e.len - M(0.02), -ant), layLO, { linetype: 'dashed', customColor: '#38bdf8' });
        if (spec.includeDims) {
          addDim(ptOn(e.len * 0.22, 0), ptOn(e.len * 0.22, -ant), ptOn(e.len * 0.22 - Math.max(M(0.55), hMin * 3.4), -ant * 0.5));
          addText(ptOn(e.len * 0.5, -ant - Math.max(M(0.36), hMin * 2.0)), `L.E. (ANTEJARDÍN ${antM.toFixed(2)} m)`, 3.5, { rotation: txtAng, customColor: '#38bdf8' });
        }
      }

      if (spec.includeDims) {
        const lblGap = Math.max(M(0.34), hMin * 2.0);
        const stTitle = s.clasif ? `${s.name.toUpperCase()} (${s.clasif.toUpperCase()})` : s.name.toUpperCase();
        addText(ptOn(e.len * 0.5, loW * 0.5 + Math.max(M(0.55), hMin * 3.0)), stTitle || `CALLE ${s.cardinal}`, 5.0, { bold: true, rotation: txtAng });
        addText(ptOn(e.len * 0.16, lblGap), 'L.O. (LÍNEA OFICIAL)', 3.5, { rotation: txtAng, customColor: '#ef4444' });
        addText(ptOn(e.len * 0.16, loW + lblGap), 'L.O. (LÍNEA OFICIAL)', 3.5, { rotation: txtAng, customColor: '#ef4444' });
        addText(ptOn(e.len * 0.84, loW * 0.5 - lblGap), 'EJE DE CALZADA', 3.5, { rotation: txtAng, customColor: '#22c55e' });
        if (solM > 0.4) {
          addText(ptOn(e.len * 0.5, sol * 0.5), 'VEREDA / SOLERA', 3.5, { rotation: txtAng, customColor: '#93c5fd' });
        }
        addDim(e.a, e.b, ptOn(e.len * 0.5, -Math.max(M(0.75), hMin * 3.8)));
        const dimT = prevE.side.isStreet ? (e.len * 0.82) : (-streetSpanExt * 0.62);
        const dimSideOff = (prevE.side.isStreet ? 1 : -1) * Math.max(M(1.20), hMin * 4.6);
        if (solM > 0.05 && (loWM - solM * 2) > 0.5) {
          addDim(ptOn(dimT, 0), ptOn(dimT, sol), ptOn(dimT + dimSideOff, sol * 0.5));
          addDim(ptOn(dimT, sol), ptOn(dimT, loW - sol), ptOn(dimT + dimSideOff, loW * 0.5));
          addDim(ptOn(dimT, loW - sol), ptOn(dimT, loW), ptOn(dimT + dimSideOff, loW - sol * 0.5));
          addDim(ptOn(dimT, 0), ptOn(dimT, loW), ptOn(dimT + dimSideOff * 2.35, loW * 0.5));
        } else {
          addDim(ptOn(dimT, 0), ptOn(dimT, loW), ptOn(dimT + dimSideOff, loW * 0.5));
        }
      }
    }

    // Optional Normative CIP Summary Sheet placed neatly beside the Lot in Planta (single annotative MTEXT = zero line collision across scales)
    if (spec.includeNormaBox && spec.cipData) {
      const cd = spec.cipData;
      const effArea = (spec.supDecl > 0) ? spec.supDecl : metrics.area;
      const lines = [];
      const cipHdr = cd.cipNum ? `FICHA NORMATIVA · C.I.P. N° ${cd.cipNum}${cd.cipDate ? ' (' + cd.cipDate + ')' : ''}` : 'FICHA NORMATIVA · C.I.P.';
      lines.push(cipHdr);
      if (cd.zona) lines.push(`ZONA PRC: ${String(cd.zona).toUpperCase()}`);
      if (spec.rol) lines.push(`ROL SII: ${spec.rol} · SUP. TERRENO: ${effArea.toFixed(2).replace('.', ',')} m²`);
      else lines.push(`SUP. TERRENO: ${effArea.toFixed(2).replace('.', ',')} m²`);
      lines.push(`OCUPACIÓN SUELO (COS): ${parseFloat(cd.cosPct || 60).toFixed(0)}% · CONSTRUCTIBILIDAD: ${(parseFloat(cd.constr || 1.2)).toFixed(2).replace('.', ',')}`);
      const hMaxTag = (parseFloat(cd.rasMaxH) > 0) ? ` · H MÁX: ${parseFloat(cd.rasMaxH).toFixed(2).replace('.', ',')} m` : '';
      const h0Tag = (parseFloat(cd.rasBaseH) > 0) ? ` · H0: ${parseFloat(cd.rasBaseH).toFixed(2).replace('.', ',')} m` : '';
      lines.push(`RASANTE OGUC: ${parseFloat(cd.rasAngle || 70).toFixed(0)}°${hMaxTag}${h0Tag}`);
      const extraNorm = [];
      if (parseFloat(cd.dist) > 0) extraNorm.push(`DIST.: ${parseFloat(cd.dist).toFixed(2).replace('.', ',')} m`);
      if (parseFloat(cd.antMin) > 0) extraNorm.push(`ANTEJ.: ${parseFloat(cd.antMin).toFixed(2).replace('.', ',')} m`);
      if (cd.agrup) extraNorm.push(`AGRUP.: ${String(cd.agrup).toUpperCase()}`);
      if (extraNorm.length) lines.push(extraNorm.join(' · '));
      if (cd.notaria || cd.cbr) lines.push(`ESCRITURA: ${[cd.notaria, cd.cbr].filter(Boolean).join(' · ')}`);

      const minLotX = Math.min(...basePts.map(p => p.x));
      const minLotY = Math.min(...basePts.map(p => p.y));
      const boxY = minLotY - Math.max(M(2.9), hMin * 13);
      addText(
        { x: minLotX, y: boxY },
        lines.join('\n'),
        3.2,
        { kind: 'mtext', bold: false, lineSpacing: 1.38, align: 'tl', hAlign: 'left' }
      );
    }

    if (typeof B.pushUndo === 'function') B.pushUndo();
    st.entities.push(...created);
    if (typeof B.rebuildSpatialIndex === 'function') B.rebuildSpatialIndex();
    if (typeof B.autoSave === 'function') B.autoSave();
    if (typeof B.zoomExtents === 'function') B.zoomExtents();
    else if (typeof B.render === 'function') B.render();
    if (typeof B.showToast === 'function') {
      const uTag = st.projectUnit || 'm';
      B.showToast(`${spec.mode === 'escritura' ? 'Escritura' : 'Perfil CIP'} insertado (${metrics.area.toFixed(2)} m² · ${uTag} · Esc. 1:${annotSc} · NCh 15)`);
    }
  }

  let _cipModalWired = false;
  function wireCipGeneratorModal() {
    if (_cipModalWired) return;
    const modal = document.getElementById('cip-modal');
    if (!modal) return;
    _cipModalWired = true;
    let activeMode = 'norma';
    let streetCount = 2;

    const closeModal = () => modal.classList.remove('open');
    document.getElementById('cip-close')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    const valNum = (id, def) => { const v = parseFloat(document.getElementById(id)?.value); return Number.isFinite(v) ? v : def; };
    const valStr = (id, def = '') => String(document.getElementById(id)?.value ?? def).trim();
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null) el.value = String(v); };

    const updateLivePreviews = () => {
      const n = valNum('esc-n-len', 16), s = valNum('esc-s-len', 16), e = valNum('esc-e-len', 14), w = valNum('esc-w-len', 14);
      const pts = solveEscrituraLotPolygon(n, s, e, w);
      const m = computePolyAreaPerim(pts);
      const badge = document.getElementById('esc-calc-badge');
      if (badge) badge.textContent = `Calc: ${m.area.toFixed(2)} m² · Perím: ${m.perim.toFixed(2)} m`;

      const cipN = valStr('cip-num'), cipD = valStr('cip-date'), zona = valStr('cip-zona');
      const ang = valNum('cip-ras-angle', 70), maxH = valNum('cip-ras-maxh', 0), cos = valNum('cip-cos-pct', 60), con = valNum('cip-constr', 1.2);
      const cipStr = cipN ? `C.I.P. N° ${cipN}${cipD ? ' del ' + cipD : ''}` : 'C.I.P.';
      const pNorm = document.getElementById('cip-norma-preview-txt');
      if (pNorm) {
        pNorm.textContent = `${cipStr}${zona ? ' (' + zona + ')' : ''} · Rasante ${ang}°${maxH > 0 ? ' (Hmáx ' + maxH + ' m)' : ''} · COS ${cos}% · Constr. ${con.toFixed(2).replace('.', ',')}`;
      }
      modal.querySelectorAll('.cip-mini-pill[data-cipras]').forEach(p => {
        p.classList.toggle('active', Math.abs(parseFloat(p.dataset.cipras) - ang) < 0.1);
      });

      const peN = valStr('doc-pe-num'), peD = valStr('doc-pe-date'), rdN = valStr('doc-rd-num'), rdD = valStr('doc-rd-date');
      const pParts = [];
      if (peN) pParts.push(`P.E. N° ${peN}${peD ? ' del ' + peD : ''}`);
      if (rdN) pParts.push(`R.D. N° ${rdN}${rdD ? ' del ' + rdD : ''}`);
      const pDoc = document.getElementById('doc-permiso-preview-txt');
      if (pDoc) pDoc.textContent = pParts.length ? `según ${pParts.join(' y ')}` : '(Sin P.E. / R.D. — conservará el texto actual de HHH)';
    };

    const collectFullCipData = () => {
      const n = valNum('esc-n-len', 16), s = valNum('esc-s-len', 16), e = valNum('esc-e-len', 14), w = valNum('esc-w-len', 14);
      const escArea = computePolyAreaPerim(solveEscrituraLotPolygon(n, s, e, w)).area;
      const lotW = Math.max(2, valNum('cip-lot-w', 16));
      const lotD = Math.max(2, valNum('cip-lot-d', 14));
      const supDecl = Math.max(0, valNum('esc-sup-decl', 0));
      const terrenoM2 = supDecl > 0 ? supDecl : (activeMode === 'escritura' ? escArea : (lotW * lotD));
      const rol = valStr('esc-rol') || valStr('cip-rol');
      return {
        cipNum: valStr('cip-num'),
        cipDate: valStr('cip-date'),
        zona: valStr('cip-zona'),
        rasAngle: Math.max(15, Math.min(89, valNum('cip-ras-angle', 70))),
        rasMaxH: Math.max(0, valNum('cip-ras-maxh', 0)),
        rasBaseH: Math.max(0, valNum('cip-ras-baseh', 0)),
        rasAxis: document.getElementById('cip-ras-axis')?.value === 'EW' ? 'EW' : 'NS',
        dist: Math.max(0, valNum('cip-dist', 3)),
        cosPct: Math.max(0, Math.min(100, valNum('cip-cos-pct', 60))),
        constr: Math.max(0, valNum('cip-constr', 1.2)),
        agrup: valStr('cip-agrup', 'Aislado / Pareado'),
        antMin: Math.max(0, valNum('cip-ant-min', 0)),
        densidad: valStr('cip-densidad'),
        estac: valStr('cip-estac'),
        streetCount,
        s1: { name: valStr('cip-s1-name', 'BARROS ARANA'), clasif: valStr('cip-s1-clasif'), lo: valNum('cip-s1-lo', 18), sol: valNum('cip-s1-sol', 3), ant: valNum('cip-s1-ant', 0) },
        s2: { name: valStr('cip-s2-name', 'COLO COLO'), clasif: valStr('cip-s2-clasif'), lo: valNum('cip-s2-lo', 13.7), sol: valNum('cip-s2-sol', 3.2), ant: valNum('cip-s2-ant', 0) },
        lotW, lotD, rol, supDecl, terrenoM2,
        ochavo: Math.max(0, valNum(activeMode === 'escritura' ? 'esc-ochavo' : 'cip-ochavo', 4)),
        curbR: Math.max(0, valNum(activeMode === 'escritura' ? 'esc-curb-r' : 'cip-curb-r', 4)),
        notaria: valStr('esc-notaria'),
        cbr: valStr('esc-cbr'),
        escritura: {
          N: { len: n, col: valStr('esc-n-col'), isStreet: Boolean(document.getElementById('esc-n-st')?.checked), lo: valNum('esc-n-lo', 18), sol: valNum('esc-n-sol', 3), ant: valNum('esc-n-ant', 0) },
          S: { len: s, col: valStr('esc-s-col'), isStreet: Boolean(document.getElementById('esc-s-st')?.checked), lo: valNum('esc-s-lo', 12), sol: valNum('esc-s-sol', 2.5), ant: valNum('esc-s-ant', 0) },
          E: { len: e, col: valStr('esc-e-col'), isStreet: Boolean(document.getElementById('esc-e-st')?.checked), lo: valNum('esc-e-lo', 13.7), sol: valNum('esc-e-sol', 3.2), ant: valNum('esc-e-ant', 0) },
          W: { len: w, col: valStr('esc-w-col'), isStreet: Boolean(document.getElementById('esc-w-st')?.checked), lo: valNum('esc-w-lo', 12), sol: valNum('esc-w-sol', 2.5), ant: valNum('esc-w-ant', 0) }
        },
        project: valStr('doc-project'),
        address: valStr('doc-address'),
        comuna: valStr('doc-comuna'),
        owner: valStr('doc-owner'),
        ownerRut: valStr('doc-owner-rut'),
        architect: valStr('doc-arch'),
        architectRut: valStr('doc-arch-rut'),
        peNum: valStr('doc-pe-num'),
        peDate: valStr('doc-pe-date'),
        rdNum: valStr('doc-rd-num'),
        rdDate: valStr('doc-rd-date'),
        existM2: Math.max(0, valNum('doc-exist-m2', 0)),
        agua: valStr('doc-agua'),
        certNum: valStr('doc-cert-num'),
        otrosNotas: valStr('doc-otros')
      };
    };

    const hydrateModalFromProject = () => {
      const B = bridge();
      const st = B && B.state;
      if (!st) return;
      const pm = st.projectMeta || {};
      const cd = pm.cipData || {};
      const firstLay = Object.values(st.layouts || {})[0];
      const tb = firstLay && firstLay.titleblock ? firstLay.titleblock : {};
      const ow0 = (Array.isArray(tb.owners) && tb.owners[0]) || {};

      setVal('cip-num', cd.cipNum ?? '');
      setVal('cip-date', cd.cipDate ?? '');
      setVal('cip-zona', cd.zona ?? '');
      setVal('cip-ras-angle', cd.rasAngle ?? st.rasanteCfg?.angle ?? 70);
      setVal('cip-ras-maxh', cd.rasMaxH ?? st.rasanteCfg?.maxHeightM ?? 0);
      setVal('cip-ras-baseh', cd.rasBaseH ?? st.rasanteCfg?.baseHeightM ?? 0);
      setVal('cip-ras-axis', cd.rasAxis || 'NS');
      setVal('cip-dist', cd.dist ?? 3.0);
      setVal('cip-cos-pct', cd.cosPct ?? st.csupCfg?.cipCosPct ?? 60);
      setVal('cip-constr', cd.constr ?? st.csupCfg?.cipConstr ?? 1.2);
      setVal('cip-agrup', cd.agrup ?? 'Aislado / Pareado');
      setVal('cip-ant-min', cd.antMin ?? 0);
      setVal('cip-densidad', cd.densidad ?? '');
      setVal('cip-estac', cd.estac ?? '');

      if (cd.streetCount === 1 || cd.streetCount === 2) {
        streetCount = cd.streetCount;
        modal.querySelectorAll('.cip-sub-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.cipstreets, 10) === streetCount));
        const s2Box = document.getElementById('cip-s2-box');
        if (s2Box) s2Box.style.display = streetCount === 2 ? '' : 'none';
      }
      if (cd.s1) { setVal('cip-s1-name', cd.s1.name); setVal('cip-s1-clasif', cd.s1.clasif); setVal('cip-s1-lo', cd.s1.lo); setVal('cip-s1-sol', cd.s1.sol); setVal('cip-s1-ant', cd.s1.ant); }
      if (cd.s2) { setVal('cip-s2-name', cd.s2.name); setVal('cip-s2-clasif', cd.s2.clasif); setVal('cip-s2-lo', cd.s2.lo); setVal('cip-s2-sol', cd.s2.sol); setVal('cip-s2-ant', cd.s2.ant); }
      if (cd.lotW) setVal('cip-lot-w', cd.lotW);
      if (cd.lotD) setVal('cip-lot-d', cd.lotD);
      const rolVal = cd.rol || pm.rolAvaluo || (tb.rolAvaluo && tb.rolAvaluo !== '0000-00' ? tb.rolAvaluo : '') || '';
      setVal('cip-rol', rolVal);
      setVal('esc-rol', rolVal);
      // Nunca inyectar 200 m² por defecto en esc-sup-decl: solo mostrar si el usuario lo declaró explícitamente
      setVal('esc-sup-decl', cd.supDecl > 0 ? cd.supDecl : '');
      setVal('esc-notaria', cd.notaria ?? '');
      setVal('esc-cbr', cd.cbr ?? '');
      if (cd.escritura) {
        for (const [k, sideKey] of [['n', 'N'], ['s', 'S'], ['e', 'E'], ['w', 'W']]) {
          const sd = cd.escritura[sideKey];
          if (!sd) continue;
          setVal(`esc-${k}-len`, sd.len);
          setVal(`esc-${k}-col`, sd.col);
          setVal(`esc-${k}-lo`, sd.lo);
          setVal(`esc-${k}-sol`, sd.sol);
          setVal(`esc-${k}-ant`, sd.ant);
          const chk = document.getElementById(`esc-${k}-st`);
          const box = document.getElementById(`esc-${k}-cip`);
          if (chk) chk.checked = Boolean(sd.isStreet);
          if (box) box.style.display = sd.isStreet ? 'grid' : 'none';
        }
      } else {
        // Proyecto limpio: resetear deslindes Tab 3 sin residuos de ejemplo ("CALLE COLO COLO")
        setVal('esc-n-col', ''); setVal('esc-s-col', ''); setVal('esc-e-col', ''); setVal('esc-w-col', '');
      }
      let archProf = null;
      try { archProf = JSON.parse(localStorage.getItem('sobrecota_architect_profile_v2') || 'null'); } catch (_) {}
      setVal('doc-project', cd.project || pm.project || st.currentProjectName || '');
      setVal('doc-address', cd.address || pm.address || '');
      setVal('doc-comuna', cd.comuna || pm.comuna || '');
      setVal('doc-owner', cd.owner || pm.owner || '');
      setVal('doc-owner-rut', cd.ownerRut || pm.ownerRut || '');
      setVal('doc-arch', cd.architect || pm.architect || (archProf && archProf.arquitecto) || 'FRANCO ADRIANO CARTES MARTÍNEZ');
      setVal('doc-arch-rut', cd.architectRut || pm.architectRut || (archProf && archProf.arquitectoRut) || '20.516.434-0');
      setVal('doc-pe-num', cd.peNum ?? '');
      setVal('doc-pe-date', cd.peDate ?? '');
      setVal('doc-rd-num', cd.rdNum ?? '');
      setVal('doc-rd-date', cd.rdDate ?? '');
      setVal('doc-exist-m2', cd.existM2 > 0 ? cd.existM2 : '');
      setVal('doc-agua', cd.agua ?? '');
      setVal('doc-cert-num', cd.certNum ?? '');
      setVal('doc-otros', cd.otrosNotas ?? '');
      updateLivePreviews();
    };
    modal._hydrateCipModal = hydrateModalFromProject;

    modal.querySelectorAll('.cip-mode-btn').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        activeMode = btn.dataset.cipmode || 'norma';
        modal.querySelectorAll('.cip-mode-btn').forEach(b => {
          const isAct = (b.dataset.cipmode === activeMode);
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        modal.querySelectorAll('.cip-pane').forEach(p => p.classList.toggle('active', p.id === 'cip-pane-' + activeMode));
        try { btn.blur(); } catch (_) {}
        updateLivePreviews();
      });
    });

    modal.querySelectorAll('.cip-sub-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        streetCount = parseInt(btn.dataset.cipstreets, 10) === 1 ? 1 : 2;
        modal.querySelectorAll('.cip-sub-btn').forEach(b => b.classList.toggle('active', b === btn));
        const s2Box = document.getElementById('cip-s2-box');
        if (s2Box) s2Box.style.display = streetCount === 2 ? '' : 'none';
      });
    });

    modal.querySelectorAll('.cip-mini-pill[data-cipras]').forEach(btn => {
      btn.addEventListener('click', () => {
        setVal('cip-ras-angle', btn.dataset.cipras);
        updateLivePreviews();
      });
    });

    // Keep ROL SII synchronized between Calles and Escritura tabs
    document.getElementById('cip-rol')?.addEventListener('input', (e) => { setVal('esc-rol', e.target.value); });
    document.getElementById('esc-rol')?.addEventListener('input', (e) => { setVal('cip-rol', e.target.value); });

    ['esc-n-len', 'esc-s-len', 'esc-e-len', 'esc-w-len', 'cip-num', 'cip-date', 'cip-zona', 'cip-ras-angle', 'cip-ras-maxh', 'cip-cos-pct', 'cip-constr', 'doc-pe-num', 'doc-pe-date', 'doc-rd-num', 'doc-rd-date'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', updateLivePreviews);
    });
    ['n', 's', 'e', 'w'].forEach(k => {
      const chk = document.getElementById(`esc-${k}-st`);
      const box = document.getElementById(`esc-${k}-cip`);
      if (chk && box) {
        chk.addEventListener('change', () => { box.style.display = chk.checked ? 'grid' : 'none'; });
      }
    });

    // Action 1: Guardar y Aplicar a Todo (RAS + CSUP + HHH + Viñetas)
    document.getElementById('cip-apply-all-btn')?.addEventListener('click', () => {
      const B = bridge();
      const cd = collectFullCipData();
      const syncEx = document.getElementById('cip-sync-existing')?.checked !== false;
      const res = (B && typeof B.applyCipNormativeSync === 'function') ? B.applyCipNormativeSync(cd, syncEx) : null;
      closeModal();
      if (B && typeof B.showToast === 'function') {
        const parts = res && res.synced ? res.synced.join(' · ') : 'Proyecto';
        B.showToast(`✓ Expediente CIP aplicado a ${parts}`);
      }
    });

    // Action 2: Insertar Rasante OGUC con datos del CIP + Deslindes de Escritura
    document.getElementById('cip-insert-ras-btn')?.addEventListener('click', () => {
      const B = bridge();
      const cd = collectFullCipData();
      closeModal();
      if (B && typeof B.insertRasanteFromCip === 'function') {
        B.insertRasanteFromCip(cd);
      }
    });

    // Action 3: Insertar Perfil Oficial en Planta (y aplicar sincronización CIP)
    document.getElementById('cip-insert-btn')?.addEventListener('click', () => {
      const B = bridge();
      const cd = collectFullCipData();
      const syncEx = document.getElementById('cip-sync-existing')?.checked !== false;
      if (B && typeof B.applyCipNormativeSync === 'function') B.applyCipNormativeSync(cd, syncEx);

      const useEsc = (activeMode === 'escritura');
      let spec;
      if (!useEsc) {
        const eastCol = (!cd.escritura.E.isStreet && cd.escritura.E.col && !/colo\s*colo/i.test(cd.escritura.E.col))
          ? cd.escritura.E.col : 'DESLINDE ORIENTE';
        const southCol = (cd.escritura.S.col && !/propiedad\s*vecina/i.test(cd.escritura.S.col))
          ? cd.escritura.S.col : 'DESLINDE SUR';
        const westCol = (cd.escritura.W.col && !/lote\s*n/i.test(cd.escritura.W.col))
          ? cd.escritura.W.col : 'DESLINDE PONIENTE';
        spec = {
          mode: 'cip',
          rol: cd.rol,
          supDecl: 0, // En modo Calles·Planta manda siempre Ancho × Fondo real del lote
          ochavo: streetCount === 2 ? Math.max(0, valNum('cip-ochavo', 4)) : 0,
          curbR: Math.max(0, valNum('cip-curb-r', 4)),
          includeDims: document.getElementById('cip-dims-on')?.checked !== false,
          includeNormaBox: document.getElementById('cip-norma-box-on')?.checked !== false,
          cipData: cd,
          sides: {
            N: { cardinal: 'AL NORTE', len: cd.lotW, isStreet: true, name: cd.s1.name || 'CALLE 1', clasif: cd.s1.clasif, lo: cd.s1.lo, sol: cd.s1.sol, ant: cd.s1.ant, colindante: '' },
            E: { cardinal: 'AL ORIENTE', len: cd.lotD, isStreet: streetCount === 2, name: cd.s2.name || 'CALLE 2', clasif: cd.s2.clasif, lo: cd.s2.lo, sol: cd.s2.sol, ant: cd.s2.ant, colindante: eastCol },
            S: { cardinal: 'AL SUR', len: cd.lotW, isStreet: false, name: '', clasif: '', lo: 12, sol: 2.5, ant: 0, colindante: southCol },
            W: { cardinal: 'AL PONIENTE', len: cd.lotD, isStreet: false, name: '', clasif: '', lo: 12, sol: 2.5, ant: 0, colindante: westCol }
          }
        };
      } else {
        const mkSide = (sideKey, card) => {
          const sd = cd.escritura[sideKey];
          return {
            cardinal: card,
            len: Math.max(1, sd.len || 15),
            isStreet: Boolean(sd.isStreet),
            name: sd.isStreet ? (sd.col || `CALLE ${card}`) : '',
            clasif: '',
            lo: sd.lo || 14,
            sol: sd.sol || 2.5,
            ant: sd.ant || 0,
            colindante: sd.col || ''
          };
        };
        spec = {
          mode: 'escritura',
          rol: cd.rol,
          supDecl: cd.supDecl,
          ochavo: Math.max(0, valNum('esc-ochavo', 4)),
          curbR: Math.max(0, valNum('esc-curb-r', 4)),
          includeDims: document.getElementById('esc-dims-on')?.checked !== false,
          includeNormaBox: document.getElementById('cip-norma-box-on')?.checked !== false,
          cipData: cd,
          sides: {
            N: mkSide('N', 'AL NORTE'),
            S: mkSide('S', 'AL SUR'),
            E: mkSide('E', 'AL ORIENTE'),
            W: mkSide('W', 'AL PONIENTE')
          }
        };
      }
      closeModal();
      if (B && B.state && B.state.activeSpace !== 'model' && typeof B.switchSpace === 'function') B.switchSpace('model');
      generateCipEscrituraPlan(spec);
    });
  }

  function openCipGeneratorModal(initialMode) {
    wireCipGeneratorModal();
    const modal = document.getElementById('cip-modal');
    if (!modal) return;
    if (typeof modal._hydrateCipModal === 'function') modal._hydrateCipModal();
    const valid = ['norma', 'cip', 'escritura', 'docs'];
    const targetMode = valid.includes(initialMode) ? initialMode : 'norma';
    modal.querySelector(`.cip-mode-btn[data-cipmode="${targetMode}"]`)?.click();
    modal.classList.add('open');
  }

  // Expose API globally
  window.SOBRECOTA_REF = {
    SWISS_STACK,
    DXF_TEXT_MM,
    CAP_TO_EM,
    REF_LAYERS,
    REF_TEXT_STYLES,
    ensureRefLayer,
    importAllRefLayers,
    ensureRefTextStyles,
    ensureFrancoTitleblock,
    computeVinietaHeightMm,
    resolveVinietaText,
    renderFrancoTitleblockCanvas,
    emitFrancoTitleblockPDF,
    getDynamicBlockWorldEntities,
    getDynamicBlockSchema,
    getDynamicBlockSnapPoints,
    getDynamicBlockGrips,
    handleDynamicBlockInstantGrip,
    updateDynamicBlockGrip,
    createModelDynBlock,
    createLayoutSmartBlock,
    getSmartBlockBoundsMm,
    getSmartBlockSnapPointsMm,
    getSmartBlockGripsMm,
    updateSmartBlockGripMm,
    renderSmartBlockCanvas,
    emitSmartBlockPDF,
    calcOccTableTotal,
    getLayoutOccTotals,
    openFrancoVinietaEditor,
    openSmartBlockEditor,
    openModelDynBlockEditor,
    openCipGeneratorModal
  };

    // Load bundled Swis721 Cn BT TTFs via FontFace ArrayBuffer (100% reliable on iPadOS Safari, Chrome & Canvas 2D)
    (async function preloadSwissFontsForCanvas() {
      const specs = [
        { url: './fonts/swissc.ttf?v=120',   weight: '400', style: 'normal' },
        { url: './fonts/swissci.ttf?v=120',  weight: '400', style: 'italic' },
        { url: './fonts/swisscb.ttf?v=120',  weight: '700', style: 'normal' },
        { url: './fonts/swisscbi.ttf?v=120', weight: '700', style: 'italic' }
      ];
      try {
        if (typeof FontFace === 'function' && document.fonts && typeof fetch === 'function') {
          await Promise.all(specs.map(async (sp) => {
            const resp = await fetch(sp.url);
            if (!resp.ok) return;
            const buf = await resp.arrayBuffer();
            const ff1 = new FontFace('Swis721 Cn BT', buf.slice(0), { weight: sp.weight, style: sp.style });
            const ff2 = new FontFace('Swiss 721 Cn BT', buf.slice(0), { weight: sp.weight, style: sp.style });
            const [l1, l2] = await Promise.all([ff1.load(), ff2.load()]);
            document.fonts.add(l1);
            document.fonts.add(l2);
          }));
        } else if (document.fonts && typeof document.fonts.load === 'function') {
          await Promise.all(specs.map(sp => document.fonts.load(`${sp.style} ${sp.weight} 16px "Swis721 Cn BT"`)));
        }
      } catch (_) {}
      const B = bridge();
      if (B) {
        if (typeof B.invalidateModelCache === 'function') B.invalidateModelCache();
        if (typeof B.render === 'function') B.render();
      }
    })();
  // Auto-ensure Swis721 project text styles once bridge is ready
  setTimeout(ensureRefTextStyles, 150);
})();
