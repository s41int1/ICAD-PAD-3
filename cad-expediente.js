// =========================================================================
// SOBRECOTA CAD — MÓDULO EXPEDIENTE DOM (FASE 1 · v151)
// Formulario Oficial MINVU 1-1.2 (S.OM - Mod 5.1.4. 1B · 5 páginas)
// + EETT + Presupuesto + Chequeo DOM · 100% offline · Sincronizado con plano
// =========================================================================
(function initSobrecotaExpediente() {
  'use strict';

  const B = () => window.SOBRECOTA_EXP_BRIDGE || null;

  // -----------------------------------------------------------------------
  // 1. DEFAULT TEMPLATES (Chilean Obra Menor sin alteración de estructura)
  // -----------------------------------------------------------------------
  function createDefaultEettItems() {
    return [
      { id: 'e0', isChapter: true, code: '0.', title: 'GENERALIDADES', desc: '' },
      { id: 'e01', isChapter: false, code: '0.1', title: 'Alcance de las Obras', desc: 'Las presentes Especificaciones Técnicas corresponden a la ejecución de Obra Menor sin alteración de estructura (Art. 5.1.4 N°1 OGUC), comprendiendo habilitación interior, tabiquería no estructural, terminaciones e instalaciones interiores conforme a planimetría aprobada.' },
      { id: 'e02', isChapter: false, code: '0.2', title: 'Normativa Aplicable', desc: 'Los trabajos se ejecutarán conforme a la LGUC, OGUC, normas NCh vigentes, reglamentos SEC y RIDAA, respetando condiciones del C.I.P. y buenas prácticas constructivas.' },
      { id: 'e1', isChapter: true, code: '1.', title: 'OBRAS PREVIAS Y DESARMES', desc: '' },
      { id: 'e11', isChapter: false, code: '1.1', title: 'Instalación de Faenas y Protecciones', desc: 'Protección de pavimentos, muros existentes y áreas colindantes mediante polietileno y planchas de protección. Señalética de seguridad y control de polvo/ruido.' },
      { id: 'e12', isChapter: false, code: '1.2', title: 'Desarme Tabiquería No Estructural y Retiro de Escombros', desc: 'Desarme cuidadoso de tabiques interiores no soportantes según plano de modificaciones, sin intervenir elementos estructurales. Retiro de escombros a botadero autorizado.' },
      { id: 'e2', isChapter: true, code: '2.', title: 'TABIQUERÍA NO ESTRUCTURAL', desc: '' },
      { id: 'e21', isChapter: false, code: '2.1', title: 'Tabiques Interiores Metalcon / Volcometal', desc: 'Estructura de acero galvanizado canal 61x25x0,5 mm y montantes 60x38x0,5 mm cada 40 cm, aislación interior lana mineral 50 mm y revestimiento en ambas caras con plancha yeso-cartón 15 mm (ST en zonas secas, RH en zonas húmedas).' },
      { id: 'e3', isChapter: true, code: '3.', title: 'REVESTIMIENTOS Y TERMINACIONES', desc: '' },
      { id: 'e31', isChapter: false, code: '3.1', title: 'Empaste y Pintura Interior', desc: 'Junta invisible en uniones de planchas, sellador acrílico y dos manos de esmalte al agua satinado lavable en muros interiores; látex blanco mate en cielos.' },
      { id: 'e32', isChapter: false, code: '3.2', title: 'Revestimiento Cerámico Zonas Húmedas', desc: 'Cerámica esmaltada o porcelanato muro en baño/zonas húmedas adherida con adhesivo cerámico flexible y fragüe antihongos.' },
      { id: 'e4', isChapter: true, code: '4.', title: 'PAVIMENTOS', desc: '' },
      { id: 'e41', isChapter: false, code: '4.1', title: 'Revestimiento de Piso y Guardapolvos', desc: 'Nivelación con pasta niveladora e instalación de porcelanato tráfico comercial o piso vinílico SPC de 5 mm con manta acústica. Guardapolvos MDF hidrófugo o porcelanato h=7 cm.' },
      { id: 'e5', isChapter: true, code: '5.', title: 'CIELOS', desc: '' },
      { id: 'e51', isChapter: false, code: '5.1', title: 'Cielo Falso Yeso-Cartón', desc: 'Estructura metálica portante nivelada suspendida y plancha yeso-cartón 10 mm con junta invisible, pasta muro y dos manos de pintura blanca mate.' },
      { id: 'e6', isChapter: true, code: '6.', title: 'PUERTAS Y VENTANAS', desc: '' },
      { id: 'e61', isChapter: false, code: '6.1', title: 'Puertas Interiores y Quincallería', desc: 'Puertas placarol o madera sólida con marco, pilastras, 3 bisagras acero inoxidable 3,5" y cerradura de manilla certificada según normativa de accesibilidad.' },
      { id: 'e7', isChapter: true, code: '7.', title: 'INSTALACIONES INTERIORES', desc: '' },
      { id: 'e71', isChapter: false, code: '7.1', title: 'Instalación Eléctrica e Iluminación', desc: 'Adecuación de circuitos de alumbrado y enchufes en ducto embutido según normativa SEC vigente (RIC), tablero con protecciones diferenciales y luminarias LED.' },
      { id: 'e72', isChapter: false, code: '7.2', title: 'Instalaciones Sanitarias', desc: 'Adecuación interior de arranques de agua potable en PPR y descargas en PVC sanitario, manteniendo matrices existentes. Artefactos sanitarios y griferías con certificación.' },
      { id: 'e8', isChapter: true, code: '8.', title: 'ASEO Y ENTREGA FINAL', desc: '' },
      { id: 'e81', isChapter: false, code: '8.1', title: 'Aseo General y Entrega', desc: 'Retiro total de excedentes, limpieza profunda de vidrios, pisos, artefactos y entrega de obra completamente operativa.' }
    ];
  }

  function createDefaultBudgetRows(defaultM2 = 30) {
    const m2 = Math.max(1, Math.round((parseFloat(defaultM2) || 30) * 100) / 100);
    return [
      { id: 'b1', item: '1', desc: 'Obras previas, desarmes y retiro de escombros', unit: 'gl', qty: 1, price: 650000, linkM2: false },
      { id: 'b2', item: '2', desc: 'Tabiquería no estructural Metalcon + yeso-cartón', unit: 'm²', qty: m2, price: 48000, linkM2: true },
      { id: 'b3', item: '3', desc: 'Empaste, pintura interior y revestimientos húmedos', unit: 'm²', qty: m2, price: 24000, linkM2: true },
      { id: 'b4', item: '4', desc: 'Pavimentos y guardapolvos', unit: 'm²', qty: m2, price: 38000, linkM2: true },
      { id: 'b5', item: '5', desc: 'Cielo falso yeso-cartón y terminación', unit: 'm²', qty: m2, price: 26000, linkM2: true },
      { id: 'b6', item: '6', desc: 'Puertas interiores y quincallería', unit: 'un', qty: 2, price: 220000, linkM2: false },
      { id: 'b7', item: '7', desc: 'Adecuación instalaciones eléctricas e iluminación LED', unit: 'gl', qty: 1, price: 950000, linkM2: false },
      { id: 'b8', item: '8', desc: 'Adecuación instalaciones sanitarias y artefactos', unit: 'gl', qty: 1, price: 680000, linkM2: false },
      { id: 'b9', item: '9', desc: 'Aseo grueso, fino y entrega', unit: 'gl', qty: 1, price: 250000, linkM2: false }
    ];
  }

  // -----------------------------------------------------------------------
  // 2. LIVE SNAPSHOT EXTRACTOR (CIP + CSUP + COCUP + RAS + HHH + VIÑETA)
  // -----------------------------------------------------------------------
  function collectLivePlanSnapshot() {
    const bridge = B();
    const st = bridge ? bridge.getState() : null;
    const cd = (st && st.projectMeta && st.projectMeta.cipData) ? st.projectMeta.cipData : {};
    const ents = (st && Array.isArray(st.entities)) ? st.entities : [];

    // Collect CSUP
    let csupLay = null;
    const csupEnts = ents.filter(e => e && e.type === 'csup');
    if (csupEnts.length > 0 && bridge && typeof bridge.computeCsupLayout === 'function') {
      csupLay = bridge.computeCsupLayout(csupEnts[csupEnts.length - 1]);
    }

    // Collect HHH existing area fallback
    let hhhTotalM2 = 0, hhhCount = 0, hhhNote = '';
    for (const e of ents) {
      if (e && e.type === 'hatch' && e.isRecepcion) {
        hhhCount++;
        if (e.recNote && !hhhNote) hhhNote = String(e.recNote);
        if (bridge && typeof bridge.parseRecepcionNumericM2 === 'function') {
          hhhTotalM2 += bridge.parseRecepcionNumericM2(e) || 0;
        }
      }
    }

    // Collect COCUP
    let cocupLay = null;
    const cocupEnts = ents.filter(e => e && e.type === 'cocup');
    if (cocupEnts.length > 0 && bridge && typeof bridge.computeCocupLayout === 'function') {
      cocupLay = bridge.computeCocupLayout(cocupEnts[cocupEnts.length - 1]);
    }

    // Collect RASANTE
    const rasEnts = ents.filter(e => e && e.type === 'rasante');
    let rasSummary = { count: rasEnts.length, angle: parseFloat(cd.rasAngle || cd.rasanteAng) || 70, maxH: 0, violations: 0 };
    if (rasEnts.length > 0 && bridge && typeof bridge.computeRasanteMetrics === 'function') {
      let maxV = 0, maxH = 0, lastAng = rasSummary.angle;
      for (const r of rasEnts) {
        const rm = bridge.computeRasanteMetrics(r);
        if (rm) {
          lastAng = r.angle || lastAng;
          if (rm.peakH > maxH) maxH = rm.peakH;
          if (Array.isArray(rm.violations)) maxV += rm.violations.length;
        }
      }
      rasSummary = { count: rasEnts.length, angle: lastAng, maxH, violations: maxV };
    }

    // Collect PREDIO (herramienta dedicada Superficie Total del Predio SUPRED)
    const predEnts = ents.filter(e => e && e.type === 'predio' && (Number(e.areaM2) || 0) > 0);
    const lastPred = predEnts.length > 0 ? predEnts[predEnts.length - 1] : null;
    const predAreaM2 = lastPred ? (Number(lastPred.areaM2) || 0) : 0;

    // Collect AMPLIACIÓN AAA (únicamente para contabilizar en el Formulario, invisible en plano/impresión)
    const aaaEnts = ents.filter(e => e && e.type === 'ampliacion' && (Number(e.areaM2) || 0) > 0);
    let aaaTotalM2 = 0;
    const aaaByFloor = { 1: 0, 2: 0, 3: 0 };
    for (const ae of aaaEnts) {
      const aVal = Number(ae.areaM2) || 0;
      const fl = Math.max(1, parseInt(ae.floor, 10) || 1);
      aaaTotalM2 += aVal;
      aaaByFloor[fl] = +((aaaByFloor[fl] || 0) + aVal).toFixed(2);
    }
    aaaTotalM2 = +aaaTotalM2.toFixed(2);
    const hasAaa = aaaEnts.length > 0 && aaaTotalM2 > 0;

    // Surface numbers (Predio -> CSUP -> CIP; Existente = CSUP/HHH; Ampliación = AAA -> CSUP)
    const terrenoM2 = predAreaM2 > 0 ? predAreaM2 : (csupLay && csupLay.terrenoM2 > 0 ? csupLay.terrenoM2 : (parseFloat(cd.terrenoM2) || 0));
    const existM2 = csupLay ? csupLay.existTotalM2 : (hhhTotalM2 > 0 ? hhhTotalM2 : (parseFloat(cd.existM2) || 0));
    const obraMenorM2 = hasAaa ? aaaTotalM2 : (csupLay ? csupLay.ampTotalM2 : 0);
    const totalEdifM2 = hasAaa ? +(existM2 + obraMenorM2).toFixed(2) : (csupLay ? csupLay.edifTotalM2 : +(existM2 + obraMenorM2).toFixed(2));
    let csupByFloor = (csupLay && csupLay.byFloor) ? JSON.parse(JSON.stringify(csupLay.byFloor)) : null;
    if (hasAaa) {
      if (!csupByFloor) {
        csupByFloor = {
          1: { existM2: existM2, ampM2: 0, totalM2: existM2 },
          2: { existM2: 0, ampM2: 0, totalM2: 0 },
          3: { existM2: 0, ampM2: 0, totalM2: 0 }
        };
      } else {
        for (const flObj of Object.values(csupByFloor)) {
          if (flObj) flObj.ampM2 = 0;
        }
      }
      for (const [kStr, ampVal] of Object.entries(aaaByFloor)) {
        const k = parseInt(kStr, 10) || 1;
        if (!csupByFloor[k]) csupByFloor[k] = { existM2: 0, ampM2: 0, totalM2: 0 };
        csupByFloor[k].ampM2 = +Number(ampVal || 0).toFixed(2);
        csupByFloor[k].totalM2 = +((Number(csupByFloor[k].existM2) || 0) + csupByFloor[k].ampM2).toFixed(2);
      }
    }
    const csupPiso1M2 = hasAaa
      ? +((Number(csupByFloor[1]?.existM2) || 0) + (Number(csupByFloor[1]?.ampM2) || 0)).toFixed(2)
      : ((csupLay && csupLay.piso1M2 > 0) ? csupLay.piso1M2 : 0);
    const cosProyPct = (terrenoM2 > 0 && csupPiso1M2 > 0)
      ? (csupPiso1M2 / terrenoM2) * 100
      : (csupLay ? csupLay.cosPct : (terrenoM2 > 0 ? (totalEdifM2 / terrenoM2) * 100 : 0));
    const constrProy = (terrenoM2 > 0 && hasAaa)
      ? (totalEdifM2 / terrenoM2)
      : (csupLay ? csupLay.constr : (terrenoM2 > 0 ? (totalEdifM2 / terrenoM2) : 0));
    const cosCipPct = csupLay ? csupLay.cipCosPct : (parseFloat(cd.cosPct) || 60);
    const constrCip = csupLay ? csupLay.cipConstr : (parseFloat(cd.constr || cd.constructibilidad) || 1.2);

    // Permiso anterior note (supports both CIP modal keys peDate/rdDate and peFecha/rdFecha)
    const peDate = cd.peDate || cd.peFecha || '';
    const rdDate = cd.rdDate || cd.rdFecha || '';
    const pePart = [cd.peNum ? `P.E. N° ${cd.peNum}` : '', peDate ? `(${peDate})` : ''].filter(Boolean).join(' ');
    const rdPart = [cd.rdNum ? `R.D. N° ${cd.rdNum}` : '', rdDate ? `(${rdDate})` : ''].filter(Boolean).join(' ');
    const permPrev = [pePart, rdPart].filter(Boolean).join(' · ') || hhhNote || '';

    // Parse CBR string if provided as single text in CIP Escritura tab (e.g. "Fojas 123 N° 456 Año 2021")
    const cbrRaw = String(cd.cbr || '').trim();
    const cbrFojasM = cbrRaw.match(/f(?:ojas|js\.?)\s*[:.]?\s*([0-9vta.-]+)/i);
    const cbrNumM = cbrRaw.match(/(?:n[°ºo]\.?|num\.?)\s*[:.]?\s*([0-9.-]+)/i);
    const cbrAnioM = cbrRaw.match(/(?:a[ñn]o\s*)?((?:19|20)\d{2})/i);
    const ownStr = (obj, k) => (obj && Object.prototype.hasOwnProperty.call(obj, k) && typeof obj[k] === 'string') ? obj[k] : '';

    const proyecto = cd.project || cd.proyecto || (st && st.currentProjectName) || 'OBRA MENOR SIN ALTERACIÓN DE ESTRUCTURA';
    const direccion = cd.address || cd.direccion || '';
    const comuna = cd.comuna || '';
    const rolSii = cd.rol || cd.rolSii || '';
    const cipFecha = cd.cipDate || cd.cipFecha || '';
    const zonaPrc = cd.zona || cd.zonaPrc || '';
    const propietario = cd.owner || cd.propietario || '';
    const propietarioRut = cd.ownerRut || cd.propietarioRut || '';
    const arquitecto = cd.architect || cd.arquitecto || '';
    const arquitectoRut = cd.architectRut || cd.arquitectoRut || '';

    return {
      hasCip: Boolean(cd && (cd.cipNum || direccion || comuna || rolSii || propietario || arquitecto)),
      hasCsup: Boolean(csupLay),
      hasCocup: Boolean(cocupLay),
      hasRas: rasEnts.length > 0,
      hasHhh: hhhCount > 0,
      proyecto,
      direccion,
      comuna,
      region: ownStr(cd, 'region') || '',
      rolSii,
      manzana: ownStr(cd, 'manzana'),
      lote: ownStr(cd, 'lote'),
      poblacion: ownStr(cd, 'poblacion'),
      cipNum: cd.cipNum || '',
      cipFecha,
      zonaPrc,
      usoSuelo: ownStr(cd, 'usoSuelo'),
      propietario,
      propietarioRut,
      propietarioDir: ownStr(cd, 'propietarioDir') || direccion,
      propietarioTel: ownStr(cd, 'propietarioTel'),
      propietarioEmail: ownStr(cd, 'propietarioEmail'),
      arquitecto,
      arquitectoRut,
      arquitectoPatente: ownStr(cd, 'arquitectoPatente'),
      arquitectoEmail: ownStr(cd, 'arquitectoEmail'),
      arquitectoTel: ownStr(cd, 'arquitectoTel'),
      constructor: ownStr(cd, 'constructorName'),
      constructorRut: ownStr(cd, 'constructorRut'),
      cbrFojas: ownStr(cd, 'cbrFojas') || (cbrFojasM ? cbrFojasM[1] : ''),
      cbrNum: ownStr(cd, 'cbrNum') || (cbrNumM ? cbrNumM[1] : ''),
      cbrAnio: ownStr(cd, 'cbrAnio') || (cbrAnioM ? cbrAnioM[1] : ''),
      cbrCiudad: ownStr(cd, 'cbrCiudad') || comuna,
      peNum: cd.peNum || '',
      peDate,
      rdNum: cd.rdNum || '',
      rdDate,
      permPrev,
      terrenoM2: +terrenoM2.toFixed(2),
      existM2: +existM2.toFixed(2),
      obraMenorM2: +obraMenorM2.toFixed(2),
      totalEdifM2: +totalEdifM2.toFixed(2),
      csupByFloor,
      csupPiso1M2: +csupPiso1M2.toFixed(2),
      hasPredio: predAreaM2 > 0,
      hasAaa,
      aaaTotalM2,
      cosProyPct: +cosProyPct.toFixed(2),
      constrProy: +constrProy.toFixed(2),
      cosCipPct: +cosCipPct.toFixed(2),
      constrCip: +constrCip.toFixed(2),
      ocupExist: cocupLay ? cocupLay.existTotal : 0,
      ocupProp: cocupLay ? cocupLay.propTotal : 0,
      ocupDiff: cocupLay ? cocupLay.diff : 0,
      ras: rasSummary
    };
  }

  const ARCHITECT_PROFILE_KEY = 'sobrecota_architect_profile_v2';

  const PERMIT_PROFILES = {
    '1-1.2': {
      id: '1-1.2',
      shortLabel: 'Form. 1-1.2',
      fullLabel: 'Form. 1-1.2 · Modificación sin alterar estructura',
      subtitle: 'S.OM - Mod 5.1.4. 1B · 5 páginas',
      pages: 5,
      box: [0, 0, 595.2, 841.92],
      requiresCip: true,
      maxTotalM2: null
    },
    '1-1.3': {
      id: '1-1.3',
      shortLabel: 'Form. 1-1.3',
      fullLabel: 'Form. 1-1.3 · Ampliación Vivienda Social y Otras',
      subtitle: 'S.OM - 5.1.4. 2A · 4 páginas · ≤ 140 m²',
      pages: 4,
      box: [-11.9622, 11.9906, 600.038, 803.991],
      requiresCip: true,
      maxTotalM2: 140
    },
    'free': {
      id: 'free',
      shortLabel: 'Sin trámite',
      fullLabel: 'Dibujo libre (sin formulario asignado)',
      subtitle: 'Puedes cambiar a un formulario cuando quieras',
      pages: 0,
      box: [0, 0, 595.2, 841.92],
      requiresCip: false,
      maxTotalM2: null
    }
  };

  function loadArchitectProfile() {
    try {
      const raw = localStorage.getItem(ARCHITECT_PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function saveArchitectProfile(form) {
    if (!form) return false;
    const prof = {
      empresaArq: form.empresaArq || '',
      empresaArqRut: form.empresaArqRut || '',
      arquitecto: form.arquitecto || '',
      arquitectoRut: form.arquitectoRut || '',
      arquitectoPatente: form.arquitectoPatente || '',
      arquitectoDir: form.arquitectoDir || '',
      arquitectoComuna: form.arquitectoComuna || '',
      arquitectoEmail: form.arquitectoEmail || '',
      arquitectoTelFijo: form.arquitectoTelFijo || '',
      arquitectoTel: form.arquitectoTel || ''
    };
    try {
      localStorage.setItem(ARCHITECT_PROFILE_KEY, JSON.stringify(prof));
      return true;
    } catch (_) { return false; }
  }

  function getActivePermitId() {
    const bridge = B();
    const st = bridge ? bridge.getState() : null;
    const raw = st?.projectMeta?.permitType;
    if (raw && PERMIT_PROFILES[raw]) return raw;
    return '1-1.2';
  }

  function getEffectiveFormId() {
    const pid = getActivePermitId();
    return pid === 'free' ? '1-1.2' : pid;
  }

  function setActivePermitId(nextId, silent = false) {
    if (!PERMIT_PROFILES[nextId]) return;
    const bridge = B();
    const st = bridge ? bridge.getState() : null;
    if (!st) return;
    if (!st.projectMeta || typeof st.projectMeta !== 'object') st.projectMeta = {};
    st.projectMeta.permitType = nextId;
    ensureExpedienteState();
    syncExpedienteFromPlan(true, true);
    updateTopExpIndicator();
    if (bridge && typeof bridge.autoSave === 'function') {
      _isPushingToModel = true;
      try { bridge.autoSave(); } finally { _isPushingToModel = false; }
    }
    if (!silent && bridge && typeof bridge.showToast === 'function') {
      bridge.showToast(`✓ Trámite cambiado a ${PERMIT_PROFILES[nextId].fullLabel} (datos conservados)`, 2800);
    }
  }

  function onNewProjectCreated(permitType = '1-1.2') {
    const bridge = B();
    const st = bridge ? bridge.getState() : null;
    if (!st) return;
    if (!st.projectMeta || typeof st.projectMeta !== 'object') st.projectMeta = {};
    st.projectMeta.permitType = PERMIT_PROFILES[permitType] ? permitType : '1-1.2';
    const prof = loadArchitectProfile();
    if (prof) {
      if (!st.projectMeta.cipData || typeof st.projectMeta.cipData !== 'object') st.projectMeta.cipData = {};
      const cd = st.projectMeta.cipData;
      if (prof.arquitecto && !cd.architect) cd.architect = prof.arquitecto;
      if (prof.arquitectoRut && !cd.architectRut) cd.architectRut = prof.arquitectoRut;
      if (prof.arquitectoPatente && !cd.arquitectoPatente) cd.arquitectoPatente = prof.arquitectoPatente;
      if (prof.arquitectoEmail && !cd.arquitectoEmail) cd.arquitectoEmail = prof.arquitectoEmail;
      if (prof.arquitectoTel && !cd.arquitectoTel) cd.arquitectoTel = prof.arquitectoTel;
    }
    if (permitType !== 'free') {
      const exp = ensureExpedienteState();
      if (exp && prof) {
        for (const k of Object.keys(prof)) {
          if (prof[k] && !exp.form[k]) exp.form[k] = prof[k];
        }
      }
    }
    updateTopExpIndicator();
  }

  const CHILE_REGIONS = [
    'Región de Arica y Parinacota',
    'Región de Tarapacá',
    'Región de Antofagasta',
    'Región de Atacama',
    'Región de Coquimbo',
    'Región de Valparaíso',
    'Región Metropolitana de Santiago',
    "Región del Libertador Gral. Bernardo O'Higgins",
    'Región del Maule',
    'Región de Ñuble',
    'Región del Biobío',
    'Región de La Araucanía',
    'Región de Los Ríos',
    'Región de Los Lagos',
    'Región de Aysén del Gral. Carlos Ibáñez del Campo',
    'Región de Magallanes y de la Antártica Chilena'
  ];

  // Auto-detección de Región chilena a partir de la Comuna (insensible a tildes/mayúsculas)
  const CHILE_COMUNA_TO_REGION_IDX = (() => {
    const groups = [
      [0, ['arica', 'putre', 'camarones']],
      [1, ['iquique', 'alto hospicio', 'pozo almonte', 'pica']],
      [2, ['antofagasta', 'calama', 'tocopilla', 'mejillones', 'san pedro de atacama', 'taltal']],
      [3, ['copiapo', 'vallenar', 'caldera', 'chanaral', 'tierra amarilla', 'huasco']],
      [4, ['la serena', 'coquimbo', 'ovalle', 'illapel', 'vicuna', 'los vilos', 'salamanca', 'andacollo']],
      [5, ['valparaiso', 'vina del mar', 'quilpue', 'villa alemana', 'concon', 'san antonio', 'quillota', 'la calera', 'los andes', 'san felipe', 'limache', 'olmue', 'casablanca', 'algarrobo', 'el quisco', 'cartagena', 'zapallar', 'papudo', 'quintero', 'puchuncavi']],
      [6, ['santiago', 'providencia', 'las condes', 'vitacura', 'lo barnechea', 'nunoa', 'la reina', 'macul', 'penalolen', 'la florida', 'puente alto', 'maipu', 'san bernardo', 'san miguel', 'la cisterna', 'el bosque', 'la pintana', 'la granja', 'san ramon', 'san joaquin', 'pedro aguirre cerda', 'lo espejo', 'cerrillos', 'estacion central', 'quinta normal', 'lo prado', 'pudahuel', 'cerro navia', 'renca', 'quilicura', 'conchali', 'huechuraba', 'independencia', 'recoleta', 'colina', 'lampa', 'tiltil', 'buin', 'paine', 'pirque', 'san jose de maipo', 'melipilla', 'talagante', 'penaflor', 'padre hurtado', 'isla de maipo', 'el monte', 'calera de tango', 'curacavi']],
      [7, ['rancagua', 'machali', 'san fernando', 'rengo', 'graneros', 'san vicente', 'santa cruz', 'pichilemu', 'chimbarongo', 'requinoa', 'mostazal']],
      [8, ['talca', 'curico', 'linares', 'constitucion', 'cauquenes', 'parral', 'molina', 'san javier', 'san clemente', 'maule', 'longavi']],
      [9, ['chillan', 'chillan viejo', 'san carlos', 'bulnes', 'coelemu', 'yungay', 'quirihue', 'el carmen', 'pinto', 'san ignacio']],
      [10, ['concepcion', 'talcahuano', 'san pedro de la paz', 'chiguayante', 'hualpen', 'coronel', 'lota', 'penco', 'tome', 'hualqui', 'florida', 'santa juana', 'los angeles', 'arauco', 'lebu', 'canete', 'curanilahue', 'mulchen', 'nacimiento', 'laja', 'cabrero', 'yumbel', 'tucapel', 'santa barbara']],
      [11, ['temuco', 'padre las casas', 'villarrica', 'pucon', 'angol', 'victoria', 'lautaro', 'nueva imperial', 'carahue', 'pitrufquen', 'freire', 'gorbea', 'loncoche', 'traiguen', 'collipulli', 'curacautin']],
      [12, ['valdivia', 'la union', 'panguipulli', 'rio bueno', 'paillaco', 'los lagos', 'mariquina', 'lanco', 'futrono', 'lago ranco', 'corral']],
      [13, ['puerto montt', 'puerto varas', 'osorno', 'castro', 'ancud', 'quellon', 'calbuco', 'frutillar', 'llanquihue', 'purranque', 'rio negro', 'maullin', 'los muermos', 'chaiten']],
      [14, ['coyhaique', 'coihaique', 'puerto aysen', 'aysen', 'chile chico', 'cochrane', 'cisnes']],
      [15, ['punta arenas', 'puerto natales', 'natales', 'porvenir', 'cabo de hornos', 'puerto williams']]
    ];
    const map = {};
    for (const [idx, list] of groups) {
      for (const name of list) map[name] = idx;
    }
    return map;
  })();

  function inferChileRegionFromComuna(comuna) {
    if (!comuna) return '';
    const norm = String(comuna).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s']/g, ' ').replace(/\s+/g, ' ').trim();
    if (!norm) return '';
    const idx = CHILE_COMUNA_TO_REGION_IDX[norm];
    return (typeof idx === 'number' && CHILE_REGIONS[idx]) ? CHILE_REGIONS[idx] : '';
  }

  // Datos oficiales fijos de Profesional Arquitecto y Constructor (auto-relleno en todos los formularios)
  const DEFAULT_FRANCO_PROFILE = {
    empresaArq: '-',
    empresaArqRut: '',
    arquitecto: 'FRANCO ADRIANO CARTES MARTÍNEZ',
    arquitectoRut: '20.516.434-0',
    arquitectoDir: 'EJÉRCITO 1665',
    arquitectoLocal: '-',
    arquitectoComuna: 'CONCEPCIÓN',
    arquitectoEmail: 'francocartesmartinez@gmail.com',
    arquitectoTelFijo: '',
    arquitectoTel: '+56948924854',
    arquitectoPatente: '3-7221',
    constructorEmpresa: '-',
    constructorEmpresaRut: '',
    constructor: 'FRANCO ADRIANO CARTES MARTÍNEZ',
    constructorRut: '20.516.434-0',
    constructorDir: 'EJÉRCITO 1665',
    constructorLocal: '-',
    constructorComuna: 'CONCEPCIÓN',
    constructorEmail: 'francocartesmartinez@gmail.com',
    constructorTelFijo: '',
    constructorTel: '+56948924854',
    constructorPatente: '3-7221'
  };

  function createDefaultForm112(snap) {
    const inferredReg = inferChileRegionFromComuna(snap.comuna);
    const snapReg = (snap.region && snap.region !== 'Región Metropolitana' && snap.region !== 'Región Metropolitana de Santiago') ? snap.region : '';
    const resolvedRegion = inferredReg || snapReg || (snap.region === 'Región Metropolitana' ? 'Región Metropolitana de Santiago' : (snap.region || 'Región Metropolitana de Santiago'));
    const fp = DEFAULT_FRANCO_PROFILE;
    return {
      proyecto: snap.proyecto,
      direccion: snap.direccion,
      deptoLocal: '',
      comuna: snap.comuna,
      region: resolvedRegion,
      codigoRpi: '',
      rolSii: snap.rolSii,
      manzana: snap.manzana,
      lote: snap.lote,
      poblacion: snap.poblacion,
      localidad: '',
      planoLoteo: '',
      cipNum: snap.cipNum,
      cipFecha: snap.cipFecha,
      zonaPrc: snap.zonaPrc,
      propietario: snap.propietario,
      propietarioRut: snap.propietarioRut,
      repLegal: '',
      repLegalRut: '',
      propietarioDir: snap.propietarioDir,
      propietarioTelFijo: '',
      propietarioTel: snap.propietarioTel,
      propietarioEmail: snap.propietarioEmail,
      empresaArq: fp.empresaArq,
      empresaArqRut: fp.empresaArqRut,
      arquitecto: snap.arquitecto || fp.arquitecto,
      arquitectoRut: snap.arquitectoRut || fp.arquitectoRut,
      arquitectoDir: fp.arquitectoDir,
      arquitectoLocal: fp.arquitectoLocal,
      arquitectoComuna: fp.arquitectoComuna,
      arquitectoPatente: snap.arquitectoPatente || fp.arquitectoPatente,
      arquitectoTelFijo: fp.arquitectoTelFijo,
      arquitectoTel: snap.arquitectoTel || fp.arquitectoTel,
      arquitectoEmail: snap.arquitectoEmail || fp.arquitectoEmail,
      constructorEmpresa: fp.constructorEmpresa,
      constructorEmpresaRut: fp.constructorEmpresaRut,
      constructor: snap.constructor || fp.constructor,
      constructorRut: snap.constructorRut || fp.constructorRut,
      constructorDir: fp.constructorDir,
      constructorLocal: fp.constructorLocal,
      constructorComuna: fp.constructorComuna,
      constructorEmail: fp.constructorEmail,
      constructorTelFijo: fp.constructorTelFijo,
      constructorTel: fp.constructorTel,
      constructorPatente: fp.constructorPatente,
      hasIto: false,
      hasRevisor: false,
      cbrFojas: snap.cbrFojas,
      cbrNum: snap.cbrNum,
      cbrAnio: snap.cbrAnio,
      cbrCiudad: snap.cbrCiudad,
      peTipo: 'Permiso de Edificación',
      peNum: snap.peNum || '',
      peDate: snap.peDate || '',
      rdTipo: snap.rdNum ? `Total (R.D. N° ${snap.rdNum})` : 'Total',
      rdSup: snap.existM2 > 0 ? String(snap.existM2) : '',
      permPrev: snap.permPrev,
      usoPublico: 'parte', // 'todo' | 'parte' | 'no'
      tipoObrasRows: [
        { tipo: 'Modificación tabiquería no estructural y habilitación', piso: '1° Piso', sector: 'Interior' },
        { tipo: 'Terminaciones, pavimentos, cielos e instalaciones', piso: '1° Piso', sector: 'Interior' },
        { tipo: '', piso: '', sector: '' }
      ],
      proteccionOficial: 'no', // 'no' | 'zch' | 'ich' | 'zoit' | 'otro'
      proteccionOtro: '',
      antChks: {
        patentes: true,
        certRevIto: false,
        cip: true,
        infRev: false,
        declEettPresup: true,
        imiv: false,
        avaluo: false,
        croquis: true
      },
      notasEspeciales: '',
      destinoExist: 'Comercio / Local Comercial',
      destinoProp: 'Comercio / Local Comercial (Habilitación)',
      chkModNoEst: true,
      chkHabilitacion: true,
      chkCambioDestino: false,
      chkAmpliacion100: false,
      chkRegularizacion: false,
      descripcionObra: 'Habilitación interior y modificación de tabiquería no estructural, terminaciones e instalaciones interiores sin alterar elementos estructurales de la edificación existente (Art. 5.1.4 N°1 OGUC).',
      terrenoM2: snap.terrenoM2,
      existM2: snap.existM2,
      obraMenorM2: snap.obraMenorM2,
      totalEdifM2: snap.totalEdifM2,
      cosProyPct: snap.cosProyPct,
      constrProy: snap.constrProy,
      cosCipPct: snap.cosCipPct,
      constrCip: snap.constrCip,
      ocupExist: snap.ocupExist,
      ocupProp: snap.ocupProp,
      rasAngle: snap.ras.angle,
      rasViolations: snap.ras.violations,
      fechaDoc: new Date().toLocaleDateString('es-CL'),
      // --- Form 1-1.3 (Ampliación Vivienda Social y Otras · S.OM - 5.1.4. 2A) ---
      f113_alt: false,
      f113_demo: false,
      f113_estCap6: true,
      f113_calculista: '',
      f113_calculistaRut: '',
      f113_hasRevCalc: false,
      f113_tipoAmp: 'vivienda_social', // 'vivienda_social' | 'infra_sanitaria' | 'vivienda_progresiva' | 'hasta_520uf'
      f113_supOcupP1: snap.totalEdifM2 > 0 ? snap.totalEdifM2 : 0,
      f113_p1Exist: snap.existM2 > 0 ? snap.existM2 : 0,
      f113_p1Amp: snap.obraMenorM2 > 0 ? snap.obraMenorM2 : 0,
      f113_p2Exist: 0,
      f113_p2Amp: 0,
      f113_p3Exist: 0,
      f113_p3Amp: 0,
      f113_normRes: 'si',       // 'si' | 'no'
      f113_normRiesgo: 'no',    // 'no' | 'si' | 'parcial'
      f113_normProt: 'no',      // 'no' | 'si' | 'parcial'
      f113_normUtil: 'no',      // 'no' | 'si' | 'parcial'
      f113_condominio: false,
      f113_dfl2: true,
      f113_clasif1: 'E-3',
      f113_clasif1M2: snap.obraMenorM2 > 0 ? String(snap.obraMenorM2) : '',
      f113_clasif2: '',
      f113_clasif2M2: '',
      f113_ant: {
        patentes: true,
        certRevIto: false,
        cip: true,
        infRev: false,
        infRevCalc: false,
        infProf: true,
        demo: false,
        croquis: true,
        planos150: true,
        eettRes: true
      }
    };
  }

  function ensureExpedienteState() {
    const bridge = B();
    const st = bridge ? bridge.getState() : null;
    if (!st) return null;
    if (!st.projectMeta || typeof st.projectMeta !== 'object') st.projectMeta = {};
    const snap = collectLivePlanSnapshot();
    const archProf = loadArchitectProfile();
    if (!st.projectMeta.expediente || typeof st.projectMeta.expediente !== 'object') {
      const formInit = createDefaultForm112(snap);
      if (archProf) {
        for (const k of Object.keys(archProf)) {
          if (archProf[k] && !formInit[k]) formInit[k] = archProf[k];
        }
      }
      st.projectMeta.expediente = {
        form: formInit,
        eett: createDefaultEettItems(),
        budget: {
          rows: createDefaultBudgetRows(snap.obraMenorM2 || snap.existM2 || 30),
          ggPct: 10,
          utilPct: 10,
          includeIva: true,
          minvuCat: 'E-3 / Habilitación Interior',
          minvuUnitClp: 195000,
          minvuM2: snap.obraMenorM2 || snap.existM2 || 30
        }
      };
    } else {
      // Backward-compatible migration for v150..v153 saves -> v154 multi-form fields
      const defs = createDefaultForm112(snap);
      const f = st.projectMeta.expediente.form || (st.projectMeta.expediente.form = {});
      for (const k of Object.keys(defs)) {
        if (f[k] === undefined) f[k] = defs[k];
      }
      // Auto-completar datos oficiales de Arquitecto y Constructor cuando estén vacíos o con formato antiguo
      const legacyArchNames = new Set(['franco cartes · arquitecto', 'arq. franco cartes', 'franco cartes martínez', 'franco cartes martinez']);
      if (f.arquitecto && legacyArchNames.has(String(f.arquitecto).trim().toLowerCase())) {
        f.arquitecto = DEFAULT_FRANCO_PROFILE.arquitecto;
      }
      if (f.constructor && legacyArchNames.has(String(f.constructor).trim().toLowerCase())) {
        f.constructor = DEFAULT_FRANCO_PROFILE.constructor;
      }
      for (const [k, v] of Object.entries(DEFAULT_FRANCO_PROFILE)) {
        if (v && (!f[k] || String(f[k]).trim() === '')) f[k] = v;
      }
      if (!Array.isArray(f.tipoObrasRows) || f.tipoObrasRows.length < 3) {
        f.tipoObrasRows = defs.tipoObrasRows;
      }
      if (!f.antChks || typeof f.antChks !== 'object') {
        f.antChks = defs.antChks;
      }
      if (!f.f113_ant || typeof f.f113_ant !== 'object') {
        f.f113_ant = defs.f113_ant;
      }
    }
    return st.projectMeta.expediente;
  }

  // Live bidirectional sync tracking (Model <-> Formulario)
  let _lastSyncedKeys = new Set();
  let _isPushingToModel = false;
  let _modelSyncTimer = null;
  let _pushModelTimer = null;

  function syncExpedienteFromPlan(silent = false, skipAutoSave = false) {
    const exp = ensureExpedienteState();
    if (!exp) return null;
    const snap = collectLivePlanSnapshot();
    const f = exp.form;
    const changed = new Set();

    const fillIf = (k, val) => {
      if (val !== '' && val !== null && val !== undefined) {
        const nextVal = (k === 'region' && val === 'Región Metropolitana') ? 'Región Metropolitana de Santiago' : val;
        if (String(f[k] ?? '') !== String(nextVal)) {
          f[k] = nextVal;
          changed.add(k);
        }
      }
    };
    fillIf('proyecto', snap.proyecto);
    fillIf('direccion', snap.direccion);
    const prevComuna = String(f.comuna || '');
    fillIf('comuna', snap.comuna);
    const inferredReg = inferChileRegionFromComuna(f.comuna || snap.comuna);
    const isDefaultRm = (!f.region || f.region === 'Región Metropolitana' || f.region === 'Región Metropolitana de Santiago');
    const isSnapRm = (!snap.region || snap.region === 'Región Metropolitana' || snap.region === 'Región Metropolitana de Santiago');
    if (inferredReg && (isDefaultRm || String(f.comuna || '') !== prevComuna)) {
      if (f.region !== inferredReg) { f.region = inferredReg; changed.add('region'); }
    } else if (snap.region && (!inferredReg || !isSnapRm)) {
      fillIf('region', snap.region);
    }
    fillIf('rolSii', snap.rolSii);
    fillIf('manzana', snap.manzana);
    fillIf('lote', snap.lote);
    fillIf('poblacion', snap.poblacion);
    fillIf('cipNum', snap.cipNum);
    fillIf('cipFecha', snap.cipFecha);
    fillIf('zonaPrc', snap.zonaPrc);
    fillIf('propietario', snap.propietario);
    fillIf('propietarioRut', snap.propietarioRut);
    fillIf('propietarioDir', snap.propietarioDir);
    fillIf('propietarioTel', snap.propietarioTel);
    fillIf('propietarioEmail', snap.propietarioEmail);
    // Si cambió el Arquitecto desde CIP a otra persona distinta del perfil previo, limpiar datos de contacto ajenos
    const prevArch = String(f.arquitecto || '').trim().toLowerCase();
    const nextArch = String(snap.arquitecto || '').trim().toLowerCase();
    if (nextArch && prevArch && nextArch !== prevArch && !nextArch.includes(prevArch) && !prevArch.includes(nextArch)) {
      f.arquitectoDir = '';
      f.arquitectoComuna = f.comuna || '';
      f.arquitectoPatente = '';
      f.arquitectoTel = '';
      f.arquitectoTelFijo = '';
      f.arquitectoEmail = '';
    }
    fillIf('arquitecto', snap.arquitecto);
    fillIf('arquitectoRut', snap.arquitectoRut);
    fillIf('arquitectoPatente', snap.arquitectoPatente);
    fillIf('arquitectoTel', snap.arquitectoTel);
    fillIf('arquitectoEmail', snap.arquitectoEmail);
    fillIf('constructor', snap.constructor);
    fillIf('constructorRut', snap.constructorRut);
    fillIf('cbrFojas', snap.cbrFojas);
    fillIf('cbrNum', snap.cbrNum);
    fillIf('cbrAnio', snap.cbrAnio);
    fillIf('cbrCiudad', snap.cbrCiudad);
    fillIf('peNum', snap.peNum);
    fillIf('peDate', snap.peDate);
    if (snap.rdNum && (!f.rdTipo || f.rdTipo === 'Total')) {
      const nextRd = `Total (R.D. N° ${snap.rdNum})`;
      if (f.rdTipo !== nextRd) { f.rdTipo = nextRd; changed.add('rdTipo'); }
    }
    fillIf('permPrev', snap.permPrev);

    if (snap.hasCsup || snap.terrenoM2 > 0) {
      if (Number(f.terrenoM2) !== Number(snap.terrenoM2)) { f.terrenoM2 = snap.terrenoM2; changed.add('terrenoM2'); }
    }
    if (snap.hasCsup || snap.hasHhh || snap.existM2 > 0) {
      if (Number(f.existM2) !== Number(snap.existM2)) { f.existM2 = snap.existM2; changed.add('existM2'); }
      if (snap.existM2 > 0) {
        const supTxt = `${fmtNum(snap.existM2)} m²`;
        if (f.rdSup !== supTxt) { f.rdSup = supTxt; changed.add('rdSup'); }
        if (!f.f113_p2Exist && !f.f113_p3Exist && Number(f.f113_p1Exist) !== Number(snap.existM2)) {
          f.f113_p1Exist = snap.existM2;
          changed.add('f113_p1Exist');
        }
      }
    }
    if (snap.hasCsup || snap.hasAaa) {
      f.obraMenorM2 = snap.obraMenorM2;
      f.totalEdifM2 = snap.totalEdifM2;
      f.cosProyPct = snap.cosProyPct;
      f.constrProy = snap.constrProy;
      f.cosCipPct = snap.cosCipPct;
      f.constrCip = snap.constrCip;
      if (snap.csupByFloor) {
        const bf = snap.csupByFloor;
        const p1E = +(bf[1]?.existM2 || 0), p1A = +(bf[1]?.ampM2 || 0);
        const p2E = +(bf[2]?.existM2 || 0), p2A = +(bf[2]?.ampM2 || 0);
        let p3E = 0, p3A = 0;
        for (const [kStr, flObj] of Object.entries(bf)) {
          if (parseInt(kStr, 10) >= 3 && flObj) {
            p3E += Number(flObj.existM2) || 0;
            p3A += Number(flObj.ampM2) || 0;
          }
        }
        p3E = +p3E.toFixed(2);
        p3A = +p3A.toFixed(2);
        if (Number(f.f113_p1Exist) !== p1E) { f.f113_p1Exist = p1E; changed.add('f113_p1Exist'); }
        if (Number(f.f113_p1Amp) !== p1A) { f.f113_p1Amp = p1A; changed.add('f113_p1Amp'); }
        if (Number(f.f113_p2Exist) !== p2E) { f.f113_p2Exist = p2E; changed.add('f113_p2Exist'); }
        if (Number(f.f113_p2Amp) !== p2A) { f.f113_p2Amp = p2A; changed.add('f113_p2Amp'); }
        if (Number(f.f113_p3Exist) !== p3E) { f.f113_p3Exist = p3E; changed.add('f113_p3Exist'); }
        if (Number(f.f113_p3Amp) !== p3A) { f.f113_p3Amp = p3A; changed.add('f113_p3Amp'); }
        const occP1 = snap.csupPiso1M2 > 0 ? +snap.csupPiso1M2.toFixed(2) : +(p1E + p1A).toFixed(2);
        if (occP1 > 0 && Number(f.f113_supOcupP1) !== occP1) {
          f.f113_supOcupP1 = occP1;
          changed.add('f113_supOcupP1');
        }
        const activeFloors = Object.entries(bf)
          .filter(([, o]) => (Number(o.ampM2) || 0) > 0 || (Number(o.existM2) || 0) > 0)
          .map(([k]) => `${k}° Piso`);
        if (activeFloors.length > 0 && Array.isArray(f.tipoObrasRows) && f.tipoObrasRows[0]) {
          const flLabel = activeFloors.join(', ');
          if (!f.tipoObrasRows[0].piso || /^[1-9]°\s*Piso/i.test(f.tipoObrasRows[0].piso)) {
            f.tipoObrasRows[0].piso = flLabel;
          }
        }
      } else {
        if (!f.f113_p2Amp && !f.f113_p3Amp && Number(f.f113_p1Amp) !== Number(snap.obraMenorM2)) {
          f.f113_p1Amp = snap.obraMenorM2;
          changed.add('f113_p1Amp');
        }
        if (snap.totalEdifM2 > 0 && Number(f.f113_supOcupP1) !== Number(snap.totalEdifM2)) {
          f.f113_supOcupP1 = snap.totalEdifM2;
          changed.add('f113_supOcupP1');
        }
      }
    }
    if (snap.hasCocup) {
      if (Number(f.ocupExist) !== Number(snap.ocupExist) || Number(f.ocupProp) !== Number(snap.ocupProp)) {
        f.ocupExist = snap.ocupExist;
        f.ocupProp = snap.ocupProp;
        f.aumentoOcupOverride = null;
        changed.add('aumentoOcup');
        changed.add('densidadOcup');
      }
    }
    if (snap.hasRas) {
      f.rasAngle = snap.ras.angle;
      f.rasViolations = snap.ras.violations;
    }
    const targetM2 = snap.obraMenorM2 > 0 ? snap.obraMenorM2 : (snap.existM2 > 0 ? snap.existM2 : 0);
    if (targetM2 > 0 && exp.budget) {
      exp.budget.minvuM2 = targetM2;
    }

    if (changed.size > 0) {
      changed.forEach(k => _lastSyncedKeys.add(k));
    }

    const bridge = B();
    if (!skipAutoSave && bridge && typeof bridge.autoSave === 'function') {
      _isPushingToModel = true;
      try { bridge.autoSave(); } finally { _isPushingToModel = false; }
    }
    updateTopExpIndicator();
    if (!silent && bridge && typeof bridge.showToast === 'function') {
      const src = [
        snap.hasCip ? 'CIP/Escritura' : '',
        snap.hasCsup ? 'CSUP' : '',
        snap.hasCocup ? 'COCUP' : '',
        snap.hasRas ? 'RAS' : '',
        snap.hasHhh ? 'HHH' : ''
      ].filter(Boolean);
      bridge.showToast(src.length ? `✓ Sincronizado: ${src.join(' · ')}` : '✓ Formulario actualizado', 2600);
    }
    return exp;
  }

  // Push direct edits made on the interactive PDF form BACK into the CAD model (CIP / Viñeta / CSUP)
  function schedulePushFormToModel() {
    clearTimeout(_pushModelTimer);
    _pushModelTimer = setTimeout(() => {
      const bridge = B();
      const st = bridge ? bridge.getState() : null;
      const exp = ensureExpedienteState();
      if (!st || !exp) return;
      const f = exp.form;
      if (!st.projectMeta || typeof st.projectMeta !== 'object') st.projectMeta = {};
      const cd = Object.assign({}, st.projectMeta.cipData || {});
      if (f.proyecto) cd.project = f.proyecto;
      if (f.direccion !== undefined) cd.address = f.direccion;
      if (f.comuna !== undefined) cd.comuna = f.comuna;
      if (f.region) cd.region = f.region;
      if (f.rolSii !== undefined) cd.rol = f.rolSii;
      if (f.manzana !== undefined) cd.manzana = f.manzana;
      if (f.lote !== undefined) cd.lote = f.lote;
      if (f.poblacion !== undefined) cd.poblacion = f.poblacion;
      if (f.cipNum !== undefined) cd.cipNum = f.cipNum;
      if (f.cipFecha !== undefined) cd.cipDate = f.cipFecha;
      if (f.propietario !== undefined) cd.owner = f.propietario;
      if (f.propietarioRut !== undefined) cd.ownerRut = f.propietarioRut;
      if (f.propietarioEmail !== undefined) cd.propietarioEmail = f.propietarioEmail;
      if (f.propietarioTel !== undefined) cd.propietarioTel = f.propietarioTel;
      if (f.arquitecto !== undefined) cd.architect = f.arquitecto;
      if (f.arquitectoRut !== undefined) cd.architectRut = f.arquitectoRut;
      if (f.arquitectoPatente !== undefined) cd.arquitectoPatente = f.arquitectoPatente;
      if (f.arquitectoEmail !== undefined) cd.arquitectoEmail = f.arquitectoEmail;
      if (f.arquitectoTel !== undefined) cd.arquitectoTel = f.arquitectoTel;
      if (f.constructor !== undefined) cd.constructorName = f.constructor;
      if (f.constructorRut !== undefined) cd.constructorRut = f.constructorRut;
      if (f.cbrFojas || f.cbrNum || f.cbrAnio) {
        cd.cbrFojas = f.cbrFojas || '';
        cd.cbrNum = f.cbrNum || '';
        cd.cbrAnio = f.cbrAnio || '';
        cd.cbrCiudad = f.cbrCiudad || f.comuna || '';
        cd.cbr = [f.cbrFojas ? `Fojas ${f.cbrFojas}` : '', f.cbrNum ? `N° ${f.cbrNum}` : '', f.cbrAnio ? `Año ${f.cbrAnio}` : ''].filter(Boolean).join(' ');
      }
      if (f.peNum !== undefined) cd.peNum = f.peNum;
      if (f.peDate !== undefined) cd.peDate = f.peDate;
      if (f.terrenoM2 > 0) cd.terrenoM2 = String(f.terrenoM2);
      if (f.existM2 > 0) cd.existM2 = String(f.existM2);

      _isPushingToModel = true;
      try {
        if (typeof bridge.applyCipNormativeSync === 'function') {
          bridge.applyCipNormativeSync(cd, true);
        } else {
          st.projectMeta.cipData = cd;
        }
        if (typeof bridge.scheduleRender === 'function') bridge.scheduleRender();
        if (typeof bridge.autoSave === 'function') bridge.autoSave();
      } finally {
        _isPushingToModel = false;
      }
    }, 260);
  }

  // Called automatically from cad-app.js whenever the CAD model changes (autoSave)
  function onModelChanged() {
    if (_isPushingToModel) return;
    clearTimeout(_modelSyncTimer);
    _modelSyncTimer = setTimeout(() => {
      if (_isPushingToModel) return;
      syncExpedienteFromPlan(true, true);
      const modal = document.getElementById('expediente-modal');
      if (modal && modal.classList.contains('open')) {
        if (_activeTab === 'form') {
          patchInteractivePdfValues(_formViewMode === 'edit');
          patchLeftInspectorValues();
        }
      }
    }, 140);
  }

  // -----------------------------------------------------------------------
  // 3. BUDGET CALCULATION HELPERS
  // -----------------------------------------------------------------------
  function computeBudgetTotals(budget) {
    const rows = (budget && Array.isArray(budget.rows)) ? budget.rows : [];
    let direct = 0;
    for (const r of rows) {
      const q = Math.max(0, parseFloat(r.qty) || 0);
      const p = Math.max(0, parseFloat(r.price) || 0);
      direct += q * p;
    }
    const ggPct = Math.max(0, parseFloat(budget && budget.ggPct) || 0);
    const utilPct = Math.max(0, parseFloat(budget && budget.utilPct) || 0);
    const gg = direct * (ggPct / 100);
    const util = direct * (utilPct / 100);
    const net = direct + gg + util;
    const iva = (budget && budget.includeIva !== false) ? (net * 0.19) : 0;
    const total = net + iva;

    const minvuM2 = Math.max(0, parseFloat(budget && budget.minvuM2) || 0);
    const minvuUnit = Math.max(0, parseFloat(budget && budget.minvuUnitClp) || 0);
    const minvuTotal = minvuM2 * minvuUnit;
    const derechosRef = Math.max(minvuTotal, total) * 0.01; // 1.0% Obra Menor Art. 130 LGUC
    return { direct, ggPct, gg, utilPct, util, net, iva, total, minvuM2, minvuUnit, minvuTotal, derechosRef };
  }

  function fmtClp(n) {
    const v = Math.round(Number(n) || 0);
    return '$ ' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function fmtNum(n, dec = 2) {
    return (Number(n) || 0).toFixed(dec).replace('.', ',');
  }
  function escHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // -----------------------------------------------------------------------
  // 4. STANDALONE OFFLINE VECTOR MULTI-PAGE PDF BUILDER (A4 · WinAnsi)
  // -----------------------------------------------------------------------
  const WINANSI_MAP = {
    '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '•': 0x95, '–': 0x96, '—': 0x97,
    '¡': 0xA1, '¢': 0xA2, '£': 0xA3, '§': 0xA7, '©': 0xA9, 'ª': 0xAA, '«': 0xAB,
    '®': 0xAE, '°': 0xB0, '±': 0xB1, '²': 0xB2, '³': 0xB3, 'µ': 0xB5, '·': 0xB7,
    'º': 0xBA, '»': 0xBB, '¿': 0xBF,
    'Á': 0xC1, 'É': 0xC9, 'Í': 0xCD, 'Ñ': 0xD1, 'Ó': 0xD3, 'Ú': 0xDA, 'Ü': 0xDC,
    'á': 0xE1, 'é': 0xE9, 'í': 0xED, 'ñ': 0xF1, 'ó': 0xF3, 'ú': 0xFA, 'ü': 0xFC
  };

  function pdfEncodeStr(str) {
    let out = '';
    const clean = String(str ?? '')
      .replace(/\r?\n/g, ' ')
      .replace(/≤/g, '<=')
      .replace(/≥/g, '>=')
      .replace(/→/g, '->');
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      let code = clean.charCodeAt(i);
      if (WINANSI_MAP[ch] !== undefined) code = WINANSI_MAP[ch];
      else if (code > 255) code = 0x3F; // '?'
      if (code === 0x28 || code === 0x29 || code === 0x5C) {
        out += '\\' + String.fromCharCode(code);
      } else if (code >= 0x20 && code <= 0x7E) {
        out += String.fromCharCode(code);
      } else {
        out += '\\' + code.toString(8).padStart(3, '0');
      }
    }
    return '(' + out + ')';
  }

  function wrapChars(text, maxChars) {
    const raw = String(text ?? '').trim();
    if (!raw) return [''];
    const paragraphs = raw.split(/\r?\n/);
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); continue; }
      let cur = '';
      for (const w of words) {
        if (!cur) cur = w;
        else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
        else { lines.push(cur); cur = w; }
      }
      if (cur) lines.push(cur);
    }
    return lines.length ? lines : [''];
  }

  function createDocPdf() {
    const PW = 595.28, PH = 841.89; // A4 portrait in points
    const ML = 36, MR = 36, MT = 36, MB = 42;
    const CW = PW - ML - MR;
    const pages = [];
    let ops = [];
    let y = PH - MT;

    const newPage = () => {
      if (ops.length) pages.push(ops);
      ops = ['0 0 0 RG 0 0 0 rg [] 0 d'];
      y = PH - MT;
    };
    newPage();

    const ensureSpace = (needH) => {
      if (y - needH < MB) newPage();
    };
    const rect = (x, yTop, w, h, lw = 0.6, fillGray = null) => {
      const yBot = yTop - h;
      if (fillGray !== null) {
        ops.push(`q ${fillGray.toFixed(2)} g ${x.toFixed(2)} ${yBot.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f Q`);
      }
      if (lw > 0) {
        ops.push(`${lw.toFixed(2)} w ${x.toFixed(2)} ${yBot.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
      }
    };
    const line = (x1, y1, x2, y2, lw = 0.5) => {
      ops.push(`${lw.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    };
    const text = (str, x, yBaseline, size = 9, bold = false, align = 'left', maxWidthPt = 0) => {
      const s = String(str ?? '');
      if (!s) return;
      const fontRef = bold ? '/F2' : '/F1';
      // Approximate Helvetica width (~0.52 * size per char) for right/center alignment
      const estW = s.length * size * (bold ? 0.54 : 0.50);
      let drawX = x;
      if (align === 'center') drawX = x - estW * 0.5;
      else if (align === 'right') drawX = x - estW;
      if (maxWidthPt > 0 && estW > maxWidthPt) {
        const clipped = s.slice(0, Math.max(4, Math.floor(maxWidthPt / (size * 0.52)) - 1)) + '...';
        const cW = clipped.length * size * (bold ? 0.54 : 0.50);
        if (align === 'center') drawX = x - cW * 0.5;
        else if (align === 'right') drawX = x - cW;
        ops.push(`BT ${fontRef} ${size.toFixed(1)} Tf ${drawX.toFixed(2)} ${yBaseline.toFixed(2)} Td ${pdfEncodeStr(clipped)} Tj ET`);
        return;
      }
      ops.push(`BT ${fontRef} ${size.toFixed(1)} Tf ${drawX.toFixed(2)} ${yBaseline.toFixed(2)} Td ${pdfEncodeStr(s)} Tj ET`);
    };
    const checkbox = (x, yTop, checked, label, size = 8.5) => {
      const sz = 9;
      rect(x, yTop, sz, sz, 0.7, null);
      if (checked) {
        line(x + 1.5, yTop - 1.5, x + sz - 1.5, yTop - sz + 1.5, 1.0);
        line(x + sz - 1.5, yTop - 1.5, x + 1.5, yTop - sz + 1.5, 1.0);
      }
      text(label, x + sz + 5, yTop - sz + 1.8, size, false, 'left');
    };
    const sectionHeader = (numTitle) => {
      ensureSpace(24);
      rect(ML, y, CW, 16, 0.7, 0.92);
      text(numTitle, ML + 6, y - 11.5, 8.8, true, 'left');
      y -= 16;
    };
    const drawKVRow = (cells, rowH = 22) => {
      ensureSpace(rowH + 4);
      let cx = ML;
      for (const cell of cells) {
        const w = CW * (cell.w || (1 / cells.length));
        rect(cx, y, w, rowH, 0.55, null);
        text(cell.label || '', cx + 4, y - 7.5, 6.4, true, 'left', w - 8);
        text(cell.value || '-', cx + 4, y - rowH + 5.5, 8.6, Boolean(cell.bold), cell.align || 'left', w - 8);
        cx += w;
      }
      y -= rowH;
    };

    const buildBlob = (docFooterTitle) => {
      if (ops.length) pages.push(ops);
      const totalPages = pages.length;
      // Add subtle footer with page numbering to every page
      pages.forEach((pOps, idx) => {
        pOps.push(`0.4 w ${ML.toFixed(2)} 28.00 m ${(PW - MR).toFixed(2)} 28.00 l S`);
        pOps.push(`BT /F1 7.2 Tf ${ML.toFixed(2)} 18.00 Td ${pdfEncodeStr(docFooterTitle || 'SOBRECOTA CAD · Expediente DOM')} Tj ET`);
        const pgTxt = `Pagina ${idx + 1} de ${totalPages}`;
        pOps.push(`BT /F1 7.2 Tf ${(PW - MR - pgTxt.length * 3.8).toFixed(2)} 18.00 Td ${pdfEncodeStr(pgTxt)} Tj ET`);
      });

      const objs = [];
      const addObj = (body) => { objs.push(body); return objs.length; };
      const f1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      const f2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      const pagesId = addObj(''); // placeholder
      const pageIds = [];

      for (const pOps of pages) {
        const streamStr = pOps.join('\n');
        const streamId = addObj(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream`);
        const pId = addObj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${streamId} 0 R >>`);
        pageIds.push(pId);
      }
      objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => id + ' 0 R').join(' ')}] /Count ${pageIds.length} >>`;
      const catId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

      let pdf = '%PDF-1.4\n';
      const offsets = [0];
      for (let i = 0; i < objs.length; i++) {
        offsets.push(pdf.length);
        pdf += `${i + 1} 0 obj\n${objs[i]}\nendobj\n`;
      }
      const xrefStart = pdf.length;
      pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
      for (let i = 1; i <= objs.length; i++) {
        pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
      }
      pdf += `trailer\n<< /Size ${objs.length + 1} /Root ${catId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

      const bytes = new Uint8Array(pdf.length);
      for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xFF;
      return new Blob([bytes], { type: 'application/pdf' });
    };

    return {
      PW, PH, ML, MR, MT, MB, CW,
      getY: () => y,
      setY: (ny) => { y = ny; },
      moveY: (dy) => { y -= dy; },
      newPage, ensureSpace, rect, line, text, checkbox, sectionHeader, drawKVRow, buildBlob
    };
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }

  // -----------------------------------------------------------------------
  // 5. PERMANENT OFFLINE PLANTILLAS CACHE + OFFICIAL MINVU PDF FILLERS (v165)
  //    Ensures all Form 1-1.2 & 1-1.3 PNG pages + official PDFs stay cached
  //    permanently in 'sobrecota-plantillas-v1' (never broken [?] on iPad!).
  // -----------------------------------------------------------------------
  const PLANTILLAS_CACHE_NAME = 'sobrecota-plantillas-v1';
  const PLANTILLAS_PRECACHE_URLS = [
    './plantillas/f112_p1.png',
    './plantillas/f112_p2.png',
    './plantillas/f112_p3.png',
    './plantillas/f112_p4.png',
    './plantillas/f112_p5.png',
    './plantillas/f113_p1.png',
    './plantillas/f113_p2.png',
    './plantillas/f113_p3.png',
    './plantillas/f113_p4.png',
    './plantillas/formulario_1_1_2.pdf',
    './plantillas/formulario_1_1_3.pdf'
  ];
  const _tplBlobUrlMap = new Map();
  let _plantillasWarmPromise = null;

  async function fetchTemplateResilient(relUrl) {
    const absUrl = new URL(relUrl, window.location.href).href;
    // 1. Check permanent PLANTILLAS_CACHE first (instant offline hit)
    if (typeof caches !== 'undefined') {
      try {
        const c = await caches.open(PLANTILLAS_CACHE_NAME);
        const hit = (await c.match(absUrl, { ignoreSearch: true }))
          || (await c.match(relUrl, { ignoreSearch: true }))
          || (await caches.match(absUrl, { ignoreSearch: true }));
        if (hit && hit.status === 200) return hit;
      } catch (_) {}
    }
    // 2. Fetch from network and persist permanently into PLANTILLAS_CACHE
    const res = await fetch(absUrl, { cache: 'default' });
    if (!res || !res.ok) throw new Error(`HTTP ${res ? res.status : 0} al cargar ${relUrl}`);
    if (typeof caches !== 'undefined') {
      try {
        const c = await caches.open(PLANTILLAS_CACHE_NAME);
        await c.put(absUrl, res.clone());
      } catch (_) {}
    }
    return res;
  }

  async function resolveTemplateBlobUrl(relUrl) {
    if (_tplBlobUrlMap.has(relUrl)) return _tplBlobUrlMap.get(relUrl);
    const res = await fetchTemplateResilient(relUrl);
    const blob = await res.blob();
    if (!blob || blob.size < 256) throw new Error('Plantilla vacía');
    const objUrl = URL.createObjectURL(blob);
    _tplBlobUrlMap.set(relUrl, objUrl);
    return objUrl;
  }

  function warmPlantillasCache() {
    if (_plantillasWarmPromise) return _plantillasWarmPromise;
    _plantillasWarmPromise = (async () => {
      if (typeof caches === 'undefined') return;
      try {
        const c = await caches.open(PLANTILLAS_CACHE_NAME);
        for (let i = 0; i < PLANTILLAS_PRECACHE_URLS.length; i += 2) {
          const chunk = PLANTILLAS_PRECACHE_URLS.slice(i, i + 2);
          await Promise.all(chunk.map(async (rel) => {
            try {
              const abs = new URL(rel, window.location.href).href;
              const hit = await c.match(abs, { ignoreSearch: true });
              if (hit && hit.status === 200) return;
              const res = await fetch(abs, { cache: 'default' });
              if (res && res.ok) await c.put(abs, res.clone());
            } catch (_) {}
          }));
        }
      } catch (_) {}
    })();
    return _plantillasWarmPromise;
  }

  function hydrateFormBgImages(stageEl) {
    if (!stageEl) return;
    stageEl.querySelectorAll('img.exp-pdf-bg[data-tplsrc]').forEach(img => {
      const rel = img.dataset.tplsrc;
      if (!rel) return;
      const loadFromCache = async () => {
        try {
          const bUrl = await resolveTemplateBlobUrl(rel);
          if (img.src !== bUrl) img.src = bUrl;
        } catch (_) {}
      };
      // If already in memory blob cache, assign immediately; otherwise also attach resilient onerror recovery
      if (_tplBlobUrlMap.has(rel)) {
        img.src = _tplBlobUrlMap.get(rel);
      } else {
        img.addEventListener('error', () => {
          if (img.dataset.retried === '2') return;
          img.dataset.retried = String((parseInt(img.dataset.retried || '0', 10) || 0) + 1);
          loadFromCache();
        });
        // Warm & switch cleanly to cached blob URL if image failed or hasn't decoded yet
        loadFromCache();
      }
    });
  }

  let _form112TemplateBytes = null;

  async function loadForm112TemplateBytes() {
    if (_form112TemplateBytes) return _form112TemplateBytes;
    const res = await fetchTemplateResilient('./plantillas/formulario_1_1_2.pdf');
    const buf = await res.arrayBuffer();
    _form112TemplateBytes = new Uint8Array(buf);
    return _form112TemplateBytes;
  }

  function splitAddressViaNum(addr) {
    const s = String(addr ?? '').trim();
    if (!s) return { via: '', num: '' };
    const m = s.match(/^(.*?)\s+(?:N[°ºo]\.?\s*)?(\d+[A-Za-z0-9/-]*|S\/N)$/i);
    if (m && m[1].trim().length >= 2) {
      return { via: m[1].trim(), num: m[2].trim() };
    }
    return { via: s, num: '' };
  }

  function fmtClpNoSign(n) {
    const v = Math.round(Number(n) || 0);
    return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function computeForm112Metrics(exp) {
    const f = exp.form || {};
    const bt = computeBudgetTotals(exp.budget);
    const ocupExist = parseInt(f.ocupExist, 10) || 0;
    const ocupProp = parseInt(f.ocupProp, 10) || 0;
    const hasOverride = f.aumentoOcupOverride !== null && f.aumentoOcupOverride !== undefined && f.aumentoOcupOverride !== '';
    const aumentoOcup = hasOverride ? Math.max(0, parseInt(f.aumentoOcupOverride, 10) || 0) : Math.max(0, ocupProp - ocupExist);
    const terrenoM2 = parseFloat(f.terrenoM2) || 0;
    const densidadOcup = (aumentoOcup > 0 && terrenoM2 > 0)
      ? Math.round((aumentoOcup * 10000 / terrenoM2) * 100) / 100
      : 0;
    const cesionPrelimPct = densidadOcup > 0
      ? (densidadOcup <= 8000 ? Math.min(44, Math.round((densidadOcup * 11 / 2000) * 100) / 100) : 44)
      : 0;
    const presupBase = Math.round(bt.total > 0 ? bt.total : bt.minvuTotal);
    const subtotalDer = Math.round(presupBase * 0.01);
    const descRevisor = f.hasRevisor ? Math.round(subtotalDer * 0.30) : 0;
    const totalDer = Math.max(0, subtotalDer - descRevisor);
    const consignado10 = Math.round(totalDer * 0.10);
    return {
      ocupExist, ocupProp, aumentoOcup, densidadOcup, cesionPrelimPct,
      presupBase, subtotalDer, descRevisor, totalDer, consignado10
    };
  }

  // === FORM TEXT STYLE ENGINE (v161 · Barra de Texto estilo Modelo -> Pantalla + PDF) ===
  const EXP_DEFAULT_TEXT_STYLE = {
    font: 'Arial',
    sizePt: 0, // 0 = Auto (8.2–8.5 pt estándar MINVU)
    bold: false,
    italic: false,
    underline: false,
    align: '', // '' = auto de la casilla
    color: '#000000',
    lineHeight: 1.24,
    letterSpacing: 0,
    upper: false
  };
  const _expRectBindMap = new Map();

  function _rectKey(fid, rect) {
    if (!Array.isArray(rect) || rect.length < 2) return '';
    return `${fid}:${Math.round(rect[0])},${Math.round(rect[1])}`;
  }
  function recordExpRectBind(fid, rect, bind) {
    const k = _rectKey(fid, rect);
    if (k && bind) _expRectBindMap.set(k, bind);
  }
  function lookupExpRectBind(fid, rect) {
    const k = _rectKey(fid, rect);
    return k ? (_expRectBindMap.get(k) || '') : '';
  }

  function resolveExpFieldStyle(exp, bind) {
    const f = exp && exp.form ? exp.form : {};
    const g = (f.globalTextStyle && typeof f.globalTextStyle === 'object') ? f.globalTextStyle : {};
    const p = (bind && f.fieldStyles && f.fieldStyles[bind] && typeof f.fieldStyles[bind] === 'object') ? f.fieldStyles[bind] : {};
    return {
      ...EXP_DEFAULT_TEXT_STYLE,
      ...g,
      ...p
    };
  }

  function fontCssForExpFont(fontName) {
    const fn = String(fontName || 'Arial');
    if (fn === 'Times New Roman') return '"Times New Roman", Times, Georgia, serif';
    if (fn === 'Courier New') return '"Courier New", Courier, monospace';
    return 'Arial, Helvetica, sans-serif';
  }

  function pdfFontRefForStyle(st) {
    const fn = String(st?.font || 'Arial');
    const b = Boolean(st?.bold);
    const it = Boolean(st?.italic);
    if (fn === 'Times New Roman') return b ? (it ? '/F8' : '/F6') : (it ? '/F7' : '/F5');
    if (fn === 'Courier New') return b ? (it ? '/F12' : '/F10') : (it ? '/F11' : '/F9');
    return b ? (it ? '/F4' : '/F2') : (it ? '/F3' : '/F1');
  }

  function hexToPdfRgbTriplet(hex) {
    const s = String(hex || '#000000').trim().replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return '0 0 0';
    const r = (parseInt(s.slice(0, 2), 16) / 255).toFixed(3);
    const g = (parseInt(s.slice(2, 4), 16) / 255).toFixed(3);
    const b = (parseInt(s.slice(4, 6), 16) / 255).toFixed(3);
    return `${r} ${g} ${b}`;
  }

  function buildExpFieldInlineCss(st) {
    if (!st) return '';
    const parts = [];
    if (st.font && st.font !== 'Arial') parts.push(`font-family:${fontCssForExpFont(st.font)}`);
    if (Number(st.sizePt) > 0) {
      // Scale pt cleanly relative to A4/Letter 595pt page width -> cqi
      const cqi = (Number(st.sizePt) / 595.2) * 100;
      parts.push(`font-size:${cqi.toFixed(3)}cqi`);
    }
    if (st.bold) parts.push('font-weight:700');
    if (st.italic) parts.push('font-style:italic');
    if (st.underline) parts.push('text-decoration:underline');
    if (st.align) parts.push(`text-align:${st.align}`);
    if (st.color && st.color.toLowerCase() !== '#000000') parts.push(`color:${st.color}`);
    if (Number(st.lineHeight) > 0 && Math.abs(Number(st.lineHeight) - 1.24) > 0.01) parts.push(`line-height:${Number(st.lineHeight).toFixed(2)}`);
    if (Number(st.letterSpacing) && Math.abs(Number(st.letterSpacing)) > 0.01) parts.push(`letter-spacing:${Number(st.letterSpacing).toFixed(2)}px`);
    if (st.upper) parts.push('text-transform:uppercase');
    return parts.length ? (parts.join(';') + ';') : '';
  }

  function applyLiveStyleToSheetEl(el, st) {
    if (!el || !st) return;
    el.style.fontFamily = st.font && st.font !== 'Arial' ? fontCssForExpFont(st.font) : '';
    if (Number(st.sizePt) > 0) {
      const cqi = (Number(st.sizePt) / 595.2) * 100;
      el.style.fontSize = `${cqi.toFixed(3)}cqi`;
      el.dataset.manualSize = '1';
    } else {
      el.style.fontSize = '';
      delete el.dataset.manualSize;
    }
    el.style.fontWeight = st.bold ? '700' : '';
    el.style.fontStyle = st.italic ? 'italic' : '';
    el.style.textDecoration = st.underline ? 'underline' : '';
    el.style.textAlign = st.align || '';
    el.style.color = (st.color && st.color.toLowerCase() !== '#000000') ? st.color : '';
    el.style.lineHeight = (Number(st.lineHeight) > 0 && Math.abs(Number(st.lineHeight) - 1.24) > 0.01) ? Number(st.lineHeight).toFixed(2) : '';
    el.style.letterSpacing = (Number(st.letterSpacing) && Math.abs(Number(st.letterSpacing)) > 0.01) ? `${Number(st.letterSpacing).toFixed(2)}px` : '';
    el.style.textTransform = st.upper ? 'uppercase' : '';
    if (!el.dataset.manualSize) autoFitExpInputEl(el);
  }

  let _expMeasureCtx = null;
  function autoFitExpInputEl(el) {
    if (!el || el.tagName !== 'INPUT' || el.dataset.manualSize === '1') return;
    const val = String(el.value || '').trim();
    if (!val) { el.style.fontSize = ''; return; }
    // Reset to uniform Arial base size (1.26cqi) before measuring overflow
    el.style.fontSize = '';
    const pageEl = el.closest('.exp-pdf-page');
    const pageW = pageEl ? pageEl.clientWidth : 0;
    const boxW = el.clientWidth;
    if (pageW <= 0 || boxW <= 8) return;
    const baseCqi = 1.26;
    const basePx = (baseCqi / 100) * pageW;
    const cs = window.getComputedStyle(el);
    if (!_expMeasureCtx) {
      const c = document.createElement('canvas');
      _expMeasureCtx = c.getContext('2d');
    }
    let textW = 0;
    if (_expMeasureCtx) {
      const fw = cs.fontWeight || '400';
      const fs = cs.fontStyle || 'normal';
      const ff = cs.fontFamily || 'Arial, Helvetica, sans-serif';
      const txt = cs.textTransform === 'uppercase' ? val.toUpperCase() : val;
      _expMeasureCtx.font = `${fs} ${fw} ${basePx.toFixed(2)}px ${ff}`;
      textW = _expMeasureCtx.measureText(txt).width;
    }
    const availPx = Math.max(12, boxW - 7);
    if (textW > availPx) {
      const fitCqi = Math.max(0.72, Math.min(baseCqi, baseCqi * (availPx / textW) * 0.96));
      el.style.fontSize = `${fitCqi.toFixed(3)}cqi`;
    } else if (el.scrollWidth > el.clientWidth + 2) {
      const fitCqi = Math.max(0.72, Math.min(baseCqi, baseCqi * ((el.clientWidth - 4) / el.scrollWidth) * 0.96));
      el.style.fontSize = `${fitCqi.toFixed(3)}cqi`;
    }
  }

  function autoFitAllExpFields(stageEl) {
    if (!stageEl) return;
    stageEl.querySelectorAll('input.exp-f').forEach(el => autoFitExpInputEl(el));
  }

  // === FORM IMAGES ENGINE (v163 · Pegar / Insertar Imágenes -> Pantalla + PDF Oficial DCTDecode) ===
  function prepareFormImageData(blob) {
    return new Promise((resolve, reject) => {
      if (!blob) return reject(new Error('Imagen vacía'));
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        try {
          const maxSide = 1400;
          let w = img.naturalWidth || img.width || 400;
          let h = img.naturalHeight || img.height || 200;
          if (w > maxSide || h > maxSide) {
            const sc = maxSide / Math.max(w, h);
            w = Math.max(16, Math.round(w * sc));
            h = Math.max(16, Math.round(h * sc));
          }
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const g = c.getContext('2d');
          // White fill underneath so transparent PNG signatures become crisp white-backed JPEGs
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, w, h);
          g.drawImage(img, 0, 0, w, h);
          const dataUrl = c.toDataURL('image/jpeg', 0.90);
          URL.revokeObjectURL(url);
          resolve({ dataUrl, natW: w, natH: h });
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('No se pudo decodificar la imagen'));
      };
      img.src = url;
    });
  }

  function getFormImagesForId(exp, fid) {
    const arr = (exp && exp.form && Array.isArray(exp.form.images)) ? exp.form.images : [];
    return arr.filter(im => im && im.formId === fid && im.dataUrl && String(im.dataUrl).startsWith('data:image/'));
  }

  function buildFormPageImagesHtml(exp, fid, pageNum, selectedImgId = '') {
    const imgs = getFormImagesForId(exp, fid).filter(im => Number(im.page) === Number(pageNum));
    if (!imgs.length) return '';
    return imgs.map(im => {
      const selCls = (selectedImgId && im.id === selectedImgId) ? ' is-selected' : '';
      const mulOn = im.multiply !== false;
      const st = `left:${Number(im.xPct).toFixed(3)}%;top:${Number(im.yPct).toFixed(3)}%;width:${Number(im.wPct).toFixed(3)}%;height:${Number(im.hPct).toFixed(3)}%;`;
      return `
        <div class="exp-img-item${selCls}" data-expimg="${escHtml(im.id)}" style="${st}">
          <img class="exp-img-pic${mulOn ? ' is-mul' : ''}" src="${im.dataUrl}" alt="Imagen en formulario" draggable="false" />
          <div class="exp-img-bar">
            <button type="button" class="${mulOn ? 'active' : ''}" data-imgact="mul" title="Quitar fondo blanco (ideal para firmas)">${mulOn ? '◐ Sin fondo' : '■ Con fondo'}</button>
            <button type="button" data-imgact="dup" title="Duplicar imagen (ej. repetir firma)">⧉</button>
            <button type="button" class="danger" data-imgact="del" title="Eliminar imagen (Supr)">✕</button>
          </div>
          <span class="exp-img-hdl nw" data-imghdl="nw"></span>
          <span class="exp-img-hdl ne" data-imghdl="ne"></span>
          <span class="exp-img-hdl sw" data-imghdl="sw"></span>
          <span class="exp-img-hdl se" data-imghdl="se"></span>
        </div>
      `;
    }).join('');
  }

  function collectFormPdfImages(exp, fid, box, pageOpsArr) {
    const [bx1, by1, bx2, by2] = box;
    const bw = bx2 - bx1;
    const bh = by2 - by1;
    const imgs = getFormImagesForId(exp, fid).filter(im => String(im.dataUrl).startsWith('data:image/jpeg;base64,'));
    const out = [];
    imgs.forEach((im, idx) => {
      const pgIdx = Math.max(0, Math.min(pageOpsArr.length - 1, (parseInt(im.page, 10) || 1) - 1));
      const pdfW = Math.max(4, (Number(im.wPct) / 100) * bw);
      const pdfH = Math.max(4, (Number(im.hPct) / 100) * bh);
      const pdfX = bx1 + (Number(im.xPct) / 100) * bw;
      const pdfY = by2 - ((Number(im.yPct) + Number(im.hPct)) / 100) * bh;
      const name = `Im${idx}`;
      const mulCmd = (im.multiply !== false) ? '/GS_MUL gs ' : '';
      const ops = pageOpsArr[pgIdx];
      if (Array.isArray(ops)) {
        ops.push(`q ${mulCmd}${pdfW.toFixed(2)} 0 0 ${pdfH.toFixed(2)} ${pdfX.toFixed(2)} ${pdfY.toFixed(2)} cm /${name} Do Q`);
      }
      out.push({ name, pgIdx, im });
    });
    return out;
  }

  function makeDrawInBoxPdf(exp, fid, defaultPadX, defaultMaxSz, defaultMinSz) {
    return (ops, rawText, rect, opts = {}) => {
      const bind = opts.bind || lookupExpRectBind(fid, rect);
      const st = resolveExpFieldStyle(exp, bind);
      let s = String(rawText ?? '').trim();
      if (!s) return;
      if (st.upper) s = s.toUpperCase();
      const [x1, y1, x2, y2] = rect;
      const w = Math.max(4, x2 - x1);
      const h = Math.max(4, y2 - y1);
      const padX = opts.padX !== undefined ? opts.padX : defaultPadX;
      const fontRef = pdfFontRefForStyle(st);
      const align = st.align || opts.align || 'left';
      const charFactor = st.font === 'Courier New' ? 0.60 : (st.bold ? 0.53 : 0.50);
      const rgb = hexToPdfRgbTriplet(st.color);
      const customColor = rgb !== '0 0 0';
      const tcVal = Number(st.letterSpacing) ? +(Number(st.letterSpacing) * 0.65).toFixed(2) : 0;

      if (customColor) ops.push(`${rgb} rg ${rgb} RG`);

      if (opts.multiline) {
        const sz = (Number(st.sizePt) > 0) ? Math.max(5.0, Math.min(16.0, Number(st.sizePt))) : 8.2;
        const lhMul = Number(st.lineHeight) > 0 ? Number(st.lineHeight) : 1.24;
        const lineH = opts.lineH && Math.abs(lhMul - 1.24) < 0.01 && !(Number(st.sizePt) > 0) ? opts.lineH : (sz * lhMul);
        const maxChars = Math.max(10, Math.floor((w - padX * 2) / (sz * charFactor + Math.max(0, tcVal))));
        const lines = wrapChars(s, maxChars);
        let cy = y2 - sz - 2.2;
        for (const ln of lines) {
          if (cy < y1 + 1.5) break;
          const estW = ln.length * (sz * charFactor + Math.max(0, tcVal));
          let dx = x1 + padX;
          if (align === 'center') dx = x1 + Math.max(padX, (w - estW) * 0.5);
          else if (align === 'right') dx = Math.max(x1 + padX, x2 - padX - estW);
          ops.push(`BT ${fontRef} ${sz.toFixed(1)} Tf ${tcVal ? tcVal + ' Tc ' : ''}${dx.toFixed(2)} ${cy.toFixed(2)} Td ${pdfEncodeStr(ln)} Tj${tcVal ? ' 0 Tc' : ''} ET`);
          if (st.underline) {
            ops.push(`0.45 w ${dx.toFixed(2)} ${(cy - 1.1).toFixed(2)} m ${(dx + Math.min(w - padX * 2, estW)).toFixed(2)} ${(cy - 1.1).toFixed(2)} l S`);
          }
          cy -= lineH;
        }
        if (customColor) ops.push('0 0 0 rg 0 0 0 RG');
        return;
      }

      let sz = (Number(st.sizePt) > 0)
        ? Math.max(5.0, Math.min(16.0, Number(st.sizePt)))
        : Math.min(8.2, Math.max(7.6, h * 0.72));
      const availW = Math.max(4, w - padX * 2);
      const effCharW = sz * charFactor + Math.max(0, tcVal);
      let estW = s.length * effCharW;
      if (estW > availW) {
        // Reduce automáticamente lo justo para correos o textos largos sin recortar con ".."
        const minFit = Number(st.sizePt) > 0 ? Math.max(4.6, sz * 0.60) : 4.6;
        sz = Math.max(minFit, sz * (availW / estW) * 0.97);
        estW = s.length * (sz * charFactor + Math.max(0, tcVal));
      }
      let outStr = s;
      if (estW > availW) {
        const maxCh = Math.max(3, Math.floor(availW / (sz * charFactor + Math.max(0, tcVal))) - 1);
        outStr = s.slice(0, maxCh) + '..';
        estW = outStr.length * (sz * charFactor + Math.max(0, tcVal));
      }
      let drawX = x1 + padX;
      if (align === 'center') drawX = x1 + (w - estW) * 0.5;
      else if (align === 'right') drawX = x2 - padX - estW;
      const yBase = y1 + (h - sz * 0.72) * 0.5;
      ops.push(`BT ${fontRef} ${sz.toFixed(1)} Tf ${tcVal ? tcVal + ' Tc ' : ''}${drawX.toFixed(2)} ${yBase.toFixed(2)} Td ${pdfEncodeStr(outStr)} Tj${tcVal ? ' 0 Tc' : ''} ET`);
      if (st.underline) {
        ops.push(`0.45 w ${drawX.toFixed(2)} ${(yBase - 1.1).toFixed(2)} m ${(drawX + estW).toFixed(2)} ${(yBase - 1.1).toFixed(2)} l S`);
      }
      if (customColor) ops.push('0 0 0 rg 0 0 0 RG');
    };
  }

  function buildForm112OverlayStreams(exp) {
    const f = exp.form || {};
    const m = computeForm112Metrics(exp);
    const addrProp = splitAddressViaNum(f.direccion);
    const addrOwner = splitAddressViaNum(f.propietarioDir || f.direccion);
    const addrArq = splitAddressViaNum(f.arquitectoDir || '');
    const addrConst = splitAddressViaNum(f.constructorDir || f.arquitectoDir || '');

    // Tipografía unificada por defecto (Arial/Helvetica Regular negro puro), con soporte total de la Barra de Texto superior
    const drawInBox = makeDrawInBoxPdf(exp, '1-1.2', 2.6, 8.5, 7.2);

    const drawCheckX = (ops, rect, checked) => {
      if (!checked) return;
      const [x1, y1, x2, y2] = rect;
      const p = 1.15;
      ops.push(
        `1.20 w 1 J ${(x1 + p).toFixed(2)} ${(y1 + p).toFixed(2)} m ${(x2 - p).toFixed(2)} ${(y2 - p).toFixed(2)} l S`,
        `${(x1 + p).toFixed(2)} ${(y2 - p).toFixed(2)} m ${(x2 - p).toFixed(2)} ${(y1 + p).toFixed(2)} l S`
      );
    };

    // Negro puro limpio (idéntico al formulario oficial)
    const headerOps = () => ['Q', 'q', '0 0 0 RG 0 0 0 rg [] 0 d 1 w'];

    // ---------------- PAGE 1 (obj 4) ----------------
    const p1 = headerOps();
    drawInBox(p1, (f.comuna || '').toUpperCase(), [176.0, 707.0, 359.5, 725.5], { size: 9.8, bold: true, align: 'center' });
    drawInBox(p1, f.codigoRpi, [418.7, 695.8, 538.9, 707.5], { align: 'center' });
    drawInBox(p1, f.region, [175.3, 681.0, 415.0, 699.5], { size: 9.0, bold: true, align: 'left' });
    // CIP N° y Fecha
    drawInBox(p1, f.cipNum, [357.7, 641.7, 417.0, 653.5], { bold: true, align: 'center' });
    drawInBox(p1, f.cipFecha, [479.0, 641.4, 538.9, 653.2], { align: 'center' });

    // 1. DATOS DE LA PROPIEDAD
    drawInBox(p1, addrProp.via, [56.9, 601.8, 236.9, 613.6], { bold: true });
    drawInBox(p1, addrProp.num, [238.7, 601.8, 297.1, 613.6], { bold: true, align: 'center' });
    drawInBox(p1, f.deptoLocal, [298.9, 601.8, 416.9, 613.6], { align: 'center' });
    drawInBox(p1, f.rolSii, [418.7, 601.8, 538.9, 613.6], { bold: true, align: 'center' });
    drawInBox(p1, f.manzana, [56.9, 575.4, 116.3, 587.2], { align: 'center' });
    drawInBox(p1, f.lote, [118.1, 575.4, 176.6, 587.2], { align: 'center' });
    drawInBox(p1, f.poblacion, [178.4, 575.4, 297.1, 587.2]);
    drawInBox(p1, f.localidad || f.comuna, [298.9, 575.4, 416.9, 587.2]);
    drawInBox(p1, f.planoLoteo, [418.7, 575.4, 538.9, 587.2], { align: 'center' });

    // 2. DECLARACIÓN JURADA DEL PROPIETARIO
    const declNombre = f.repLegal || f.propietario;
    const declRut = f.repLegal ? (f.repLegalRut || f.propietarioRut) : f.propietarioRut;
    drawInBox(p1, declNombre, [62.2, 549.0, 301.0, 558.9], { size: 7.6, bold: true });
    drawInBox(p1, declRut, [409.2, 549.0, 488.2, 560.8], { size: 7.6, align: 'center' });
    drawInBox(p1, addrProp.via, [60.3, 522.2, 302.3, 534.7], { size: 7.6 });
    drawInBox(p1, addrProp.num, [323.4, 522.2, 390.6, 535.3], { size: 7.6, align: 'center' });
    drawInBox(p1, f.deptoLocal, [473.9, 522.9, 535.5, 534.7], { size: 7.4, align: 'center' });
    drawInBox(p1, f.rolSii, [131.2, 509.8, 187.8, 520.4], { size: 7.4, align: 'center' });
    drawInBox(p1, f.comuna, [260.0, 507.9, 403.6, 519.8], { size: 7.6 });
    drawInBox(p1, f.cbrFojas, [475.8, 507.9, 536.1, 520.4], { size: 7.6, align: 'center' });
    drawInBox(p1, f.cbrNum, [73.4, 496.7, 134.3, 506.7], { size: 7.6, align: 'center' });
    drawInBox(p1, f.cbrAnio, [177.3, 496.1, 237.6, 507.3], { size: 7.6, align: 'center' });
    drawInBox(p1, f.cbrCiudad || f.comuna, [58.5, 482.4, 210.8, 493.6], { size: 7.6 });

    // 3. DATOS DEL PROPIETARIO
    drawInBox(p1, f.propietario, [56.9, 390.1, 297.1, 401.9], { bold: true });
    drawInBox(p1, f.propietarioRut, [298.9, 390.1, 416.9, 401.9], { align: 'center' });
    drawInBox(p1, f.repLegal, [56.9, 363.7, 297.1, 375.5]);
    drawInBox(p1, f.repLegalRut, [298.9, 363.7, 416.9, 375.5], { align: 'center' });
    drawInBox(p1, addrOwner.via, [56.9, 337.3, 236.9, 349.1]);
    drawInBox(p1, addrOwner.num, [238.7, 337.3, 297.1, 349.1], { align: 'center' });
    drawInBox(p1, f.deptoLocal, [298.9, 337.3, 356.6, 349.1], { align: 'center' });
    drawInBox(p1, f.localidad || '', [358.4, 337.3, 416.9, 349.1]);
    drawInBox(p1, f.comuna, [55.4, 310.8, 176.6, 323.8]);
    drawInBox(p1, f.propietarioEmail, [178.4, 311.2, 297.1, 322.7], { size: 7.2 });
    drawInBox(p1, f.propietarioTelFijo, [298.9, 311.2, 416.9, 322.7], { align: 'center' });
    drawInBox(p1, f.propietarioTel, [418.7, 311.2, 538.9, 322.7], { align: 'center' });

    // 4. DATOS PROFESIONALES RESPONSABLES (ARQUITECTO)
    drawInBox(p1, f.empresaArq, [56.9, 163.2, 416.9, 175.0], { align: 'center' });
    drawInBox(p1, f.empresaArqRut, [418.7, 163.2, 538.9, 175.0], { align: 'center' });
    drawInBox(p1, f.arquitecto, [56.9, 136.8, 297.1, 148.6]);
    drawInBox(p1, f.arquitectoRut, [298.9, 136.8, 416.9, 148.6], { align: 'center' });
    drawInBox(p1, addrArq.via, [56.9, 110.4, 176.6, 122.2]);
    drawInBox(p1, addrArq.num, [178.4, 110.4, 236.9, 122.2], { align: 'center' });
    drawInBox(p1, f.arquitectoLocal, [238.7, 110.4, 297.1, 122.2], { align: 'center' });
    drawInBox(p1, f.arquitectoComuna || f.comuna, [298.9, 110.4, 416.9, 122.2]);
    drawInBox(p1, f.arquitectoEmail, [56.8, 85.2, 176.8, 95.9]);
    drawInBox(p1, f.arquitectoTelFijo, [178.3, 85.2, 297.2, 95.9], { align: 'center' });
    drawInBox(p1, f.arquitectoTel, [298.8, 85.2, 417.0, 95.9], { align: 'center' });
    drawInBox(p1, f.arquitectoPatente, [418.6, 84.4, 539.2, 97.4], { align: 'center' });
    p1.push('Q');

    // ---------------- PAGE 2 (obj 12) ----------------
    const p2 = headerOps();
    // Constructor (Empresa + Profesional Responsable completo) & ITO & Revisor
    drawInBox(p2, f.constructorEmpresa, [56.9, 755.3, 416.9, 767.0], { align: 'center' });
    drawInBox(p2, f.constructorEmpresaRut, [418.7, 755.3, 538.9, 767.0], { align: 'center' });
    drawInBox(p2, f.constructor, [56.9, 728.2, 297.1, 739.9]);
    drawInBox(p2, f.constructorRut, [298.9, 728.2, 416.9, 739.9], { align: 'center' });
    drawInBox(p2, addrConst.via, [56.9, 701.8, 176.6, 713.5]);
    drawInBox(p2, addrConst.num, [178.4, 701.8, 236.9, 713.5], { align: 'center' });
    drawInBox(p2, f.constructorLocal, [238.7, 701.8, 297.1, 713.5], { align: 'center' });
    drawInBox(p2, f.constructorComuna || f.comuna, [298.9, 701.8, 416.9, 713.5]);
    drawInBox(p2, f.constructorEmail, [56.9, 675.4, 176.6, 687.1]);
    drawInBox(p2, f.constructorTelFijo, [178.4, 675.4, 297.1, 687.1], { align: 'center' });
    drawInBox(p2, f.constructorTel, [298.9, 675.4, 416.9, 687.1], { align: 'center' });
    drawInBox(p2, f.constructorPatente, [418.7, 675.4, 538.9, 687.1], { align: 'center' });
    drawCheckX(p2, [433.6, 659.1, 440.5, 666.5], Boolean(f.hasIto));
    drawCheckX(p2, [489.7, 659.1, 496.6, 666.5], !f.hasIto);
    drawCheckX(p2, [371.4, 496.9, 378.2, 504.4], !f.hasRevisor);
    drawCheckX(p2, [371.4, 484.2, 378.2, 491.7], Boolean(f.hasRevisor));

    // 6. CARACTERÍSTICAS PROYECTO DE OBRA MENOR
    drawCheckX(p2, [246.7, 346.2, 253.6, 353.7], f.usoPublico === 'todo');
    drawCheckX(p2, [306.4, 345.4, 313.2, 352.8], f.usoPublico === 'parte');
    drawCheckX(p2, [375.4, 345.7, 382.2, 353.1], f.usoPublico === 'no');
    drawInBox(p2, String(m.aumentoOcup), [299.2, 316.4, 357.0, 338.1], { size: 9.5, bold: true, align: 'center' });
    drawInBox(p2, m.densidadOcup > 0 ? fmtNum(m.densidadOcup, 1) : '0', [478.3, 316.4, 539.9, 336.9], { size: 9.0, bold: true, align: 'center' });

    // 6.1 DESCRIPCIÓN DE LAS OBRAS
    drawInBox(p2, f.descripcionObra, [177.4, 249.2, 538.4, 303.9], { size: 8.0, multiline: true, lineH: 9.8 });
    const rows61 = Array.isArray(f.tipoObrasRows) ? f.tipoObrasRows : [];
    const yRows = [[203.0, 214.8], [189.8, 201.6], [176.6, 188.4]];
    for (let i = 0; i < 3; i++) {
      const r = rows61[i];
      if (!r) continue;
      const [ry1, ry2] = yRows[i];
      drawInBox(p2, r.tipo, [56.9, ry1, 297.1, ry2]);
      drawInBox(p2, r.piso, [298.9, ry1, 416.9, ry2], { align: 'center' });
      drawInBox(p2, r.sector, [418.7, ry1, 538.9, ry2], { align: 'center' });
    }

    // 6.2 SUPERFICIES
    if (f.terrenoM2 > 0) {
      drawInBox(p2, `${fmtNum(f.terrenoM2)} m²`, [356.8, 149.6, 416.9, 161.4], { bold: true, align: 'center' });
    }

    // 6.3 PROTECCIONES OFICIALES
    const prot = f.proteccionOficial || 'no';
    drawCheckX(p2, [62.7, 127.2, 70.2, 134.6], prot === 'no');
    drawCheckX(p2, [121.7, 126.4, 128.6, 133.9], prot !== 'no');
    drawCheckX(p2, [186.8, 125.9, 193.7, 133.3], prot === 'zch');
    drawCheckX(p2, [249.7, 126.6, 256.6, 134.0], prot === 'ich');
    drawCheckX(p2, [309.8, 126.6, 316.7, 134.0], prot === 'zoit');
    drawCheckX(p2, [376.0, 126.6, 382.8, 134.0], prot === 'otro');
    if (prot === 'otro' && f.proteccionOtro) {
      drawInBox(p2, f.proteccionOtro, [476.1, 123.8, 538.9, 135.6], { size: 7.0 });
    }
    p2.push('Q');

    // ---------------- PAGE 3 (obj 14) ----------------
    const p3 = headerOps();
    // 6.5 CÁLCULO PRELIMINAR CESIÓN (sólo si hay aumento de carga de ocupación)
    if (m.densidadOcup > 0) {
      if (m.densidadOcup <= 8000) {
        drawCheckX(p3, [63.9, 728.5, 70.7, 736.0], true);
        drawInBox(p3, fmtNum(m.densidadOcup, 1), [296.0, 723.8, 357.6, 737.4], { align: 'center', bold: true });
        drawInBox(p3, fmtNum(m.cesionPrelimPct, 2), [416.7, 722.5, 478.9, 735.6], { align: 'center', bold: true });
      } else {
        drawCheckX(p3, [62.8, 695.5, 69.6, 703.0], true);
      }
    }

    // 7.1 PERMISO Y RECEPCIÓN ORIGINAL (two sub-cells [56.9..116.3] and [118.1..176.6])
    if (f.peNum || f.peDate || f.rdSup || f.existM2 > 0) {
      const peRaw = String(f.peTipo || 'Permiso Edificación').trim();
      const peWords = peRaw.split(/\s+/).filter(Boolean);
      if (peWords.length >= 2 && peRaw.length > 10) {
        const half = Math.ceil(peWords.length / 2);
        drawInBox(p3, peWords.slice(0, half).join(' '), [56.9, 341.2, 116.3, 353.6], { align: 'center' });
        drawInBox(p3, peWords.slice(half).join(' '), [118.1, 341.2, 176.6, 353.6], { align: 'center' });
      } else {
        drawInBox(p3, peRaw, [56.9, 341.2, 116.3, 353.6], { align: 'center' });
      }
      drawInBox(p3, f.peNum, [178.4, 341.2, 236.9, 353.6], { align: 'center' });
      drawInBox(p3, f.peDate, [238.7, 341.2, 297.1, 353.6], { align: 'center' });
      drawInBox(p3, f.rdTipo || 'Total', [298.9, 341.2, 416.9, 353.6], { align: 'center' });
      drawInBox(p3, f.rdSup || (f.existM2 > 0 ? `${fmtNum(f.existM2)} m²` : ''), [418.7, 341.2, 538.9, 353.6], { align: 'center' });
    }

    // 8. ANTECEDENTES QUE SE ADJUNTAN
    const ac = f.antChks || {};
    drawCheckX(p3, [123.1, 186.4, 130.0, 193.8], Boolean(ac.patentes));
    drawCheckX(p3, [123.1, 173.7, 130.0, 181.1], Boolean(ac.certRevIto || f.hasRevisor || f.hasIto));
    drawCheckX(p3, [123.1, 160.0, 130.0, 167.4], Boolean(ac.cip));
    drawCheckX(p3, [123.1, 147.3, 130.0, 154.7], Boolean(ac.infRev || f.hasRevisor));
    drawCheckX(p3, [123.1, 131.6, 130.0, 139.0], Boolean(ac.declEettPresup));
    drawCheckX(p3, [123.1, 111.6, 130.6, 120.3], Boolean(ac.imiv));
    drawCheckX(p3, [123.1, 96.1, 130.0, 103.6], Boolean(ac.avaluo));
    p3.push('Q');

    // ---------------- PAGE 4 (obj 16) ----------------
    const p4 = headerOps();
    drawCheckX(p4, [121.9, 764.8, 129.3, 772.2], ac.croquis !== false);

    // 9. MONTO A CONSIGNAR AL INGRESO
    if (m.presupBase > 0) {
      drawInBox(p4, fmtClpNoSign(m.presupBase), [480.3, 568.7, 539.9, 580.0], { bold: true, align: 'right' });
      drawInBox(p4, fmtClpNoSign(m.subtotalDer), [480.3, 555.5, 539.9, 567.2], { align: 'right' });
      drawInBox(p4, fmtClpNoSign(m.descRevisor), [480.3, 542.3, 539.9, 554.0], { align: 'right' });
      drawInBox(p4, fmtClpNoSign(m.totalDer), [479.9, 529.1, 541.9, 540.8], { bold: true, align: 'right' });
      drawInBox(p4, fmtClpNoSign(m.consignado10), [480.1, 512.9, 540.5, 527.2], { bold: true, align: 'right' });
    }
    if (f.notasEspeciales) {
      drawInBox(p4, f.notasEspeciales, [55.4, 66.3, 539.2, 328.0], { size: 8.4, multiline: true, lineH: 11.4, padX: 5 });
    }
    p4.push('Q');

    // ---------------- PAGE 5 (obj 18 — Comprobante de Ingreso) ----------------
    const p5 = headerOps();
    drawInBox(p5, (f.comuna || '').toUpperCase(), [237.7, 695.5, 357.8, 708.4], { size: 8.8, bold: true, align: 'center' });
    drawInBox(p5, addrProp.via, [38.3, 616.9, 417.0, 626.9], { bold: true });
    drawInBox(p5, addrProp.num + (f.deptoLocal ? ` (${f.deptoLocal})` : ''), [418.6, 616.9, 539.0, 626.9], { bold: true, align: 'center' });

    const pageOpsArr = [p1, p2, p3, p4, p5];
    const pdfImages = collectFormPdfImages(exp, '1-1.2', PERMIT_PROFILES['1-1.2'].box, pageOpsArr);
    // Close Q on pages that don't have it yet (p1..p4 already pushed 'Q', insert images before final 'Q'!)
    // Ensure images are placed BEFORE the closing 'Q' of each page stream:
    for (let i = 0; i < 4; i++) {
      const ops = pageOpsArr[i];
      const qIdx = ops.lastIndexOf('Q');
      if (qIdx >= 0 && qIdx < ops.length - 1) {
        const trailingImgs = ops.splice(qIdx + 1);
        ops.splice(qIdx, 0, ...trailingImgs);
      }
    }
    p5.push('Q');

    return { streams: [p1.join('\n'), p2.join('\n'), p3.join('\n'), p4.join('\n'), p5.join('\n')], pdfImages };
  }

  function buildIncrementalForm112PdfBlob(baseBytes, pageStreams, pdfImages = []) {
    // Classic PDF Incremental Update on top of official MINVU formulario_1_1_2.pdf
    // (unencrypted PDF-1.6, /Size 16491, startxref 1054221, Pages 4,12,14,16,18)
    const baseLen = baseBytes.length;
    // Detect previous startxref from tail dynamically for rock-solid safety
    let prevXref = 1054221;
    const tailStr = String.fromCharCode(...baseBytes.slice(Math.max(0, baseLen - 128)));
    const sxMatch = tailStr.match(/startxref\s+(\d+)/);
    if (sxMatch) prevXref = parseInt(sxMatch[1], 10);

    let suffix = '\n';
    const objOffsets = new Map();
    const writeObj = (num, body) => {
      objOffsets.set(num, baseLen + suffix.length);
      suffix += `${num} 0 obj\n${body}\nendobj\n`;
    };

    // New standard Type1 fonts with WinAnsiEncoding (Helvetica, Times, Courier × Regular/Bold/Italic/BoldItalic)
    const preStr = 'q\n';
    writeObj(16491, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    writeObj(16492, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    writeObj(16493, `<< /Length ${preStr.length} >>\nstream\n${preStr}\nendstream`);

    // 5 Overlay Content Streams (16494..16498)
    for (let i = 0; i < 5; i++) {
      const s = pageStreams[i] || 'Q\n';
      writeObj(16494 + i, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
    }
    // Extra Type1 Font variants (16499..16508 -> /F3../F12)
    const extraFonts112 = [
      'Helvetica-Oblique', 'Helvetica-BoldOblique',
      'Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic',
      'Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique'
    ];
    extraFonts112.forEach((bf, idx) => {
      writeObj(16499 + idx, `<< /Type /Font /Subtype /Type1 /BaseFont /${bf} /Encoding /WinAnsiEncoding >>`);
    });
    const fDict112 = '/F1 16491 0 R/F2 16492 0 R/F3 16499 0 R/F4 16500 0 R/F5 16501 0 R/F6 16502 0 R/F7 16503 0 R/F8 16504 0 R/F9 16505 0 R/F10 16506 0 R/F11 16507 0 R/F12 16508 0 R';

    // Optional Image XObjects + Multiply ExtGState (16509+)
    let nextObj = 16509;
    let gsMulObj = 0;
    const pageXObjs = [[], [], [], [], []];
    if (Array.isArray(pdfImages) && pdfImages.length > 0) {
      gsMulObj = nextObj++;
      writeObj(gsMulObj, '<< /Type /ExtGState /BM /Multiply >>');
      for (const item of pdfImages) {
        try {
          const b64 = String(item.im.dataUrl || '').split(',')[1] || '';
          const bin = atob(b64);
          const w = Math.max(1, parseInt(item.im.natW, 10) || 400);
          const h = Math.max(1, parseInt(item.im.natH, 10) || 200);
          const objNum = nextObj++;
          writeObj(objNum, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bin.length} >>\nstream\n${bin}\nendstream`);
          if (pageXObjs[item.pgIdx]) pageXObjs[item.pgIdx].push(`/${item.name} ${objNum} 0 R`);
        } catch (_) {}
      }
    }
    const imgResFor = (pgIdx) => {
      const list = pageXObjs[pgIdx];
      if (!list || !list.length) return '/ProcSet[/PDF/Text]';
      return `/XObject<<${list.join('')}>>/ExtGState<</GS_MUL ${gsMulObj} 0 R>>/ProcSet[/PDF/Text/ImageC]`;
    };

    // Updated Catalog (1) without /AcroForm so stale widgets / "seleccionar región" never appear
    writeObj(1, '<</MarkInfo<</Marked true>>/Metadata 1025 0 R/Pages 2 0 R/StructTreeRoot 20 0 R/Type/Catalog/Lang(es-CL)/OutputIntents[<</Info(Creator: HP     Manufacturer:IEC    Model:sRGB)/S/GTS_PDFA1/OutputConditionIdentifier(sRGB)/DestOutputProfile 1024 0 R/Type/OutputIntent/RegistryName(http://www.color.org)>>]>>');

    // Updated Page dicts (4, 12, 14, 16, 18) with [16493 orig overlay], /F1../F12, optional /XObject images, and /Annots removed
    writeObj(4,  `<</Parent 2 0 R/StructParents 0/Contents [16493 0 R 16486 0 R 16494 0 R]/MediaBox[0 0 595.2 841.92]/Resources<</Font<</TT0 6 0 R/TT1 8 0 R/TT2 10 0 R${fDict112}>>${imgResFor(0)}>>/Type/Page>>`);
    writeObj(12, `<</Parent 2 0 R/StructParents 1/Contents [16493 0 R 16487 0 R 16495 0 R]/MediaBox[0 0 595.2 841.92]/Resources<</Font<</TT0 6 0 R/TT1 8 0 R/TT2 1646 0 R${fDict112}>>${imgResFor(1)}>>/Type/Page>>`);
    writeObj(14, `<</Parent 2 0 R/StructParents 2/Contents [16493 0 R 16488 0 R 16496 0 R]/MediaBox[0 0 595.2 841.92]/Resources<</Font<</TT0 6 0 R/TT1 8 0 R${fDict112}>>${imgResFor(2)}>>/Type/Page>>`);
    writeObj(16, `<</Parent 2 0 R/StructParents 3/Contents [16493 0 R 16489 0 R 16497 0 R]/MediaBox[0 0 595.2 841.92]/Resources<</Font<</TT0 6 0 R/TT1 8 0 R${fDict112}>>${imgResFor(3)}>>/Type/Page>>`);
    writeObj(18, `<</Parent 2 0 R/StructParents 4/Contents [16493 0 R 16490 0 R 16498 0 R]/MediaBox[0 0 595.2 841.92]/Resources<</Font<</TT0 6 0 R/TT1 8 0 R${fDict112}>>${imgResFor(4)}>>/Type/Page>>`);

    // Build multi-subsection classic xref
    const xrefOffset = baseLen + suffix.length;
    const fmtEntry = (num) => String(objOffsets.get(num)).padStart(10, '0') + ' 00000 n \n';
    suffix += 'xref\n';
    for (const singleNum of [1, 4, 12, 14, 16, 18]) {
      suffix += `${singleNum} 1\n${fmtEntry(singleNum)}`;
    }
    const newCount = nextObj - 16491;
    suffix += `16491 ${newCount}\n`;
    for (let n = 16491; n < nextObj; n++) suffix += fmtEntry(n);

    suffix += `trailer\n<</Size ${nextObj} /Root 1 0 R /Info 3 0 R /Prev ${prevXref}>>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    const out = new Uint8Array(baseLen + suffix.length);
    out.set(baseBytes, 0);
    for (let i = 0; i < suffix.length; i++) out[baseLen + i] = suffix.charCodeAt(i) & 0xFF;
    return new Blob([out], { type: 'application/pdf' });
  }

  async function generateOfficialForm112PdfBlob() {
    const exp = ensureExpedienteState();
    if (!exp) return null;
    const baseBytes = await loadForm112TemplateBytes();
    const built = buildForm112OverlayStreams(exp);
    return buildIncrementalForm112PdfBlob(baseBytes, built.streams, built.pdfImages);
  }

  async function exportOfficialForm112Pdf() {
    const exp = ensureExpedienteState();
    if (!exp) return null;
    const bridge = B();
    try {
      const blob = await generateOfficialForm112PdfBlob();
      const safeName = (exp.form.proyecto || 'Obra_Menor').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32);
      downloadBlob(blob, `Formulario_1-1.2_MINVU_${safeName}.pdf`);
      bridge?.showToast?.('✓ Formulario Oficial 1-1.2 MINVU (5 págs.) exportado', 3400);
      return blob;
    } catch (err) {
      console.warn('[SOBRECOTA EXP] Error plantilla oficial 1-1.2, usando fallback:', err);
      exportFormularioPdf();
      bridge?.showToast?.('⚠ Plantilla oficial no disponible offline, exportado resumen alternativo', 3600);
      return null;
    }
  }

  // -----------------------------------------------------------------------
  // 5A-2. OFFICIAL 4-PAGE MINVU FORMULARIO 1-1.3 INCREMENTAL PDF FILLER (v154)
  //       S.OM - 5.1.4. 2A · Ampliación de Vivienda Social y Otras
  //       Normalized base PDF: ./plantillas/formulario_1_1_3.pdf (objs 1..102)
  // -----------------------------------------------------------------------
  let _form113TemplateBytes = null;

  async function loadForm113TemplateBytes() {
    if (_form113TemplateBytes) return _form113TemplateBytes;
    const res = await fetchTemplateResilient('./plantillas/formulario_1_1_3.pdf');
    const buf = await res.arrayBuffer();
    _form113TemplateBytes = new Uint8Array(buf);
    return _form113TemplateBytes;
  }

  function computeForm113Metrics(exp) {
    const f = exp.form || {};
    const m112 = computeForm112Metrics(exp);
    const num = (v) => Math.max(0, parseFloat(v) || 0);
    const p1E = num(f.f113_p1Exist), p1A = num(f.f113_p1Amp), p1T = +(p1E + p1A).toFixed(2);
    const p2E = num(f.f113_p2Exist), p2A = num(f.f113_p2Amp), p2T = +(p2E + p2A).toFixed(2);
    const p3E = num(f.f113_p3Exist), p3A = num(f.f113_p3Amp), p3T = +(p3E + p3A).toFixed(2);
    const totE = +(p1E + p2E + p3E).toFixed(2);
    const totA = +(p1A + p2A + p3A).toFixed(2);
    const totAll = +(totE + totA).toFixed(2);
    const supOcupP1 = num(f.f113_supOcupP1) > 0 ? num(f.f113_supOcupP1) : p1T;
    return {
      aumentoOcup: m112.aumentoOcup,
      p1E, p1A, p1T, p2E, p2A, p2T, p3E, p3A, p3T,
      totE, totA, totAll, supOcupP1,
      exceeds140: totAll > 140.001
    };
  }

  function buildForm113OverlayStreams(exp) {
    const f = exp.form || {};
    const m = computeForm113Metrics(exp);
    const addrProp = splitAddressViaNum(f.direccion);
    const addrOwner = splitAddressViaNum(f.propietarioDir || f.direccion);
    const addrArq = splitAddressViaNum(f.arquitectoDir || '');
    const addrConst = splitAddressViaNum(f.constructorDir || f.arquitectoDir || '');
    const ant = f.f113_ant || {};

    // Tipografía unificada por defecto (Arial/Helvetica Regular negro puro), con soporte total de la Barra de Texto superior
    const drawInBox = makeDrawInBoxPdf(exp, '1-1.3', 2.4, 8.4, 7.0);

    // Form 1-1.3 normalized base strips AcroForm borders -> draw crisp white square + black frame + X if checked
    const drawBoxCheck = (ops, rect, checked) => {
      const [x1, y1, x2, y2] = rect;
      const w = x2 - x1, h = y2 - y1;
      const side = Math.min(w, h, 10.5);
      const bx = x1 + (w - side) * 0.5;
      const by = y1 + (h - side) * 0.5;
      ops.push(
        `q 1 1 1 rg ${bx.toFixed(2)} ${by.toFixed(2)} ${side.toFixed(2)} ${side.toFixed(2)} re f Q`,
        `q 0 0 0 RG 0.65 w ${bx.toFixed(2)} ${by.toFixed(2)} ${side.toFixed(2)} ${side.toFixed(2)} re S Q`
      );
      if (checked) {
        const p = 1.6;
        ops.push(
          `1.20 w 1 J ${(bx + p).toFixed(2)} ${(by + p).toFixed(2)} m ${(bx + side - p).toFixed(2)} ${(by + side - p).toFixed(2)} l S`,
          `${(bx + p).toFixed(2)} ${(by + side - p).toFixed(2)} m ${(bx + side - p).toFixed(2)} ${(by + p).toFixed(2)} l S`
        );
      }
    };

    const headerOps = () => ['Q', 'q', '0 0 0 RG 0 0 0 rg [] 0 d 1 w'];
    const fmtM2 = (v) => (v > 0 ? fmtNum(v) : '');

    // ---------------- PAGE 1 (obj 3) ----------------
    const p1 = headerOps();
    drawInBox(p1, (f.comuna || '').toUpperCase(), [164.8, 690.4, 329.8, 706.5], { size: 9.4, bold: true, align: 'center' });
    drawInBox(p1, f.region, [165.4, 665.5, 330.4, 683.5], { size: 8.8, bold: true });
    drawBoxCheck(p1, [156.9, 612.5, 171.4, 625.8], Boolean(f.f113_alt));
    drawBoxCheck(p1, [308.1, 612.3, 323.1, 624.6], Boolean(f.f113_demo));
    drawInBox(p1, f.cipNum, [329.1, 579.7, 383.5, 591.7], { bold: true, align: 'center' });
    drawInBox(p1, f.cipFecha, [439.0, 579.4, 496.1, 591.7], { align: 'center' });

    // Sec 1 Propiedad
    drawInBox(p1, addrProp.via, [54.1, 543.7, 219.9, 556.6], { bold: true });
    drawInBox(p1, addrProp.num, [219.1, 543.7, 274.2, 555.9], { bold: true, align: 'center' });
    drawInBox(p1, f.deptoLocal, [274.7, 543.7, 384.8, 555.9], { align: 'center' });
    drawInBox(p1, f.rolSii, [384.0, 544.4, 494.8, 555.9], { bold: true, align: 'center' });
    drawInBox(p1, f.manzana, [54.1, 521.5, 110.5, 532.4], { align: 'center' });
    drawInBox(p1, f.lote, [110.4, 520.8, 164.2, 532.4], { align: 'center' });
    drawInBox(p1, f.poblacion, [164.8, 521.5, 274.8, 533.0]);
    drawInBox(p1, f.localidad || f.comuna, [273.4, 520.8, 384.8, 532.4]);
    drawInBox(p1, f.planoLoteo, [383.4, 520.8, 494.8, 533.7], { align: 'center' });

    // Sec 2 Declaración Jurada
    const declNombre = f.repLegal || f.propietario;
    const declRut = f.repLegal ? (f.repLegalRut || f.propietarioRut) : f.propietarioRut;
    drawInBox(p1, declNombre, [54.1, 496.0, 274.8, 509.4], { size: 7.6, bold: true });
    drawInBox(p1, declRut, [373.6, 496.6, 460.1, 508.8], { size: 7.6, align: 'center' });
    drawInBox(p1, addrProp.via, [54.1, 469.8, 274.2, 482.6], { size: 7.6 });
    drawInBox(p1, addrProp.num, [285.2, 470.4, 329.8, 483.9], { size: 7.6, align: 'center' });
    drawInBox(p1, f.deptoLocal, [396.5, 469.8, 496.1, 483.9], { size: 7.4, align: 'center' });
    drawInBox(p1, f.rolSii, [122.9, 458.6, 164.9, 470.2], { size: 7.4, align: 'center' });
    drawInBox(p1, f.comuna, [230.2, 459.3, 384.1, 470.8], { size: 7.6 });
    drawInBox(p1, f.cbrFojas, [439.0, 458.6, 495.0, 470.2], { size: 7.6, align: 'center' });
    drawInBox(p1, f.cbrNum, [64.0, 446.9, 109.2, 459.7], { size: 7.6, align: 'center' });
    drawInBox(p1, f.cbrAnio, [164.1, 447.5, 217.9, 458.4], { size: 7.6, align: 'center' });
    drawInBox(p1, f.cbrCiudad || f.comuna, [54.1, 435.7, 165.5, 447.9], { size: 7.6 });

    // Declaración sobre la estructura (Cap. 6 Tít. 5 OGUC)
    drawBoxCheck(p1, [389.9, 351.5, 402.5, 365.4], f.f113_estCap6 !== false);
    drawBoxCheck(p1, [444.9, 351.5, 459.2, 365.4], f.f113_estCap6 === false);

    // Sec 3 Propietario
    drawInBox(p1, f.propietario, [53.5, 289.8, 274.8, 301.3], { bold: true });
    drawInBox(p1, f.propietarioRut, [274.7, 288.5, 384.1, 300.6], { align: 'center' });
    drawInBox(p1, f.repLegal, [54.1, 264.9, 274.2, 277.1]);
    drawInBox(p1, f.repLegalRut, [274.7, 264.9, 384.1, 277.1], { align: 'center' });
    drawInBox(p1, addrOwner.via, [54.1, 240.7, 219.9, 252.9]);
    drawInBox(p1, addrOwner.num, [219.7, 240.7, 274.2, 253.5], { align: 'center' });
    drawInBox(p1, f.deptoLocal, [274.7, 241.3, 329.2, 253.5], { align: 'center' });
    drawInBox(p1, f.localidad || '', [328.4, 242.0, 384.8, 252.9]);
    drawInBox(p1, f.comuna, [54.1, 217.1, 164.2, 229.3]);
    drawInBox(p1, f.propietarioEmail, [164.1, 217.1, 274.8, 230.6], { size: 7.2 });
    drawInBox(p1, f.propietarioTelFijo, [273.4, 217.8, 383.5, 230.0], { align: 'center' });
    drawInBox(p1, f.propietarioTel, [383.4, 217.8, 494.8, 230.0], { align: 'center' });

    // Sec 4 Empresa
    drawInBox(p1, f.empresaArq, [54.1, 80.3, 383.5, 92.5], { align: 'center' });
    drawInBox(p1, f.empresaArqRut, [384.0, 80.3, 495.4, 92.5], { align: 'center' });
    p1.push('Q');

    // ---------------- PAGE 2 (obj 4) ----------------
    const p2 = headerOps();
    // Profesional Competente (Arquitecto)
    drawInBox(p2, f.arquitecto, [54.1, 715.2, 275.5, 732.6]);
    drawInBox(p2, f.arquitectoRut, [275.4, 715.2, 384.1, 732.6], { align: 'center' });
    drawInBox(p2, addrArq.via, [54.1, 674.6, 164.9, 686.8]);
    drawInBox(p2, addrArq.num, [164.1, 674.6, 219.9, 686.2], { align: 'center' });
    drawInBox(p2, f.arquitectoLocal, [218.4, 675.3, 274.8, 686.2], { align: 'center' });
    drawInBox(p2, f.arquitectoComuna || f.comuna, [274.1, 675.3, 384.1, 686.8]);
    drawInBox(p2, f.arquitectoEmail, [54.1, 650.4, 164.9, 662.0]);
    drawInBox(p2, f.arquitectoTelFijo, [164.1, 650.4, 275.5, 662.6], { align: 'center' });
    drawInBox(p2, f.arquitectoTel, [275.4, 650.4, 384.8, 662.0], { align: 'center' });
    drawInBox(p2, f.arquitectoPatente, [384.7, 651.1, 495.4, 662.6], { align: 'center' });
    // Calculista & Constructor completo
    drawInBox(p2, f.f113_calculista, [53.5, 622.3, 384.1, 633.8]);
    drawInBox(p2, f.f113_calculistaRut, [382.7, 621.6, 495.4, 633.8], { align: 'center' });
    drawInBox(p2, f.constructorEmpresa, [54.1, 511.0, 384.8, 522.5], { align: 'center' });
    drawInBox(p2, f.constructorEmpresaRut, [384.7, 511.0, 496.1, 522.5], { align: 'center' });
    drawInBox(p2, f.constructor, [53.5, 486.8, 274.8, 498.3]);
    drawInBox(p2, f.constructorRut, [274.7, 486.8, 383.5, 499.0], { align: 'center' });
    drawInBox(p2, addrConst.via, [54.1, 463.9, 164.9, 475.4]);
    drawInBox(p2, addrConst.num, [164.1, 463.9, 220.5, 475.4], { align: 'center' });
    drawInBox(p2, f.constructorLocal, [219.7, 463.2, 274.8, 475.4], { align: 'center' });
    drawInBox(p2, f.constructorComuna || f.comuna, [274.7, 463.2, 383.5, 474.8]);
    drawInBox(p2, f.constructorEmail, [54.1, 439.7, 164.9, 451.2]);
    drawInBox(p2, f.constructorTelFijo, [163.5, 439.7, 274.8, 451.2], { align: 'center' });
    drawInBox(p2, f.constructorTel, [274.7, 439.7, 384.1, 451.8], { align: 'center' });
    drawInBox(p2, f.constructorPatente, [384.0, 439.0, 494.8, 452.5], { align: 'center' });
    // Sec 5 Revisores
    drawBoxCheck(p2, [340.2, 416.7, 354.3, 425.2], !f.hasRevisor);
    drawBoxCheck(p2, [339.5, 404.4, 354.3, 413.9], Boolean(f.hasRevisor));
    drawBoxCheck(p2, [331.7, 289.2, 345.8, 297.6], !f.f113_hasRevCalc);
    drawBoxCheck(p2, [331.7, 277.4, 345.8, 286.3], Boolean(f.f113_hasRevCalc));
    // Sec 6 Tipo Ampliación Art. 166 LGUC
    const tAmp = f.f113_tipoAmp || 'vivienda_social';
    drawBoxCheck(p2, [61.3, 118.4, 76.5, 130.4], tAmp === 'vivienda_social');
    drawBoxCheck(p2, [282.6, 119.1, 297.6, 130.4], tAmp === 'infra_sanitaria');
    drawBoxCheck(p2, [62.0, 100.7, 76.3, 113.4], tAmp === 'vivienda_progresiva');
    drawBoxCheck(p2, [281.9, 100.7, 296.8, 113.4], tAmp === 'hasta_520uf');
    p2.push('Q');

    // ---------------- PAGE 3 (obj 5) ----------------
    const p3 = headerOps();
    drawInBox(p3, String(m.aumentoOcup), [438.4, 737.5, 496.1, 749.7], { bold: true, align: 'center' });
    // 6.1 Superficies
    if (m.supOcupP1 > 0) drawInBox(p3, `${fmtNum(m.supOcupP1)} m²`, [329.1, 702.1, 384.1, 714.3], { bold: true, align: 'center' });
    if (f.terrenoM2 > 0) drawInBox(p3, `${fmtNum(f.terrenoM2)} m²`, [328.4, 685.8, 383.5, 696.6], { bold: true, align: 'center' });
    // Table 1°, 2°, 3°, TOTAL
    drawInBox(p3, fmtM2(m.p1E), [164.1, 649.8, 274.2, 662.0], { align: 'center' });
    drawInBox(p3, fmtM2(m.p1A), [274.7, 649.8, 383.5, 661.3], { align: 'center' });
    drawInBox(p3, fmtM2(m.p1T), [384.0, 649.1, 495.4, 661.3], { bold: true, align: 'center' });
    drawInBox(p3, fmtM2(m.p2E), [164.8, 638.0, 274.2, 649.5], { align: 'center' });
    drawInBox(p3, fmtM2(m.p2A), [273.4, 637.3, 383.5, 649.5], { align: 'center' });
    drawInBox(p3, fmtM2(m.p2T), [383.4, 637.3, 495.4, 649.5], { bold: true, align: 'center' });
    drawInBox(p3, fmtM2(m.p3E), [164.8, 626.2, 274.8, 637.7], { align: 'center' });
    drawInBox(p3, fmtM2(m.p3A), [272.8, 625.6, 384.1, 638.4], { align: 'center' });
    drawInBox(p3, fmtM2(m.p3T), [384.0, 626.9, 494.8, 638.4], { bold: true, align: 'center' });
    drawInBox(p3, fmtM2(m.totE), [164.1, 613.8, 274.2, 626.0], { bold: true, align: 'center' });
    drawInBox(p3, fmtM2(m.totA), [274.1, 613.8, 384.1, 627.3], { bold: true, align: 'center' });
    drawInBox(p3, fmtM2(m.totAll), [384.0, 614.4, 494.8, 627.3], { bold: true, align: 'center' });

    // 6.2 Normas Urbanísticas
    drawBoxCheck(p3, [338.9, 592.2, 351.5, 600.9], f.f113_normRes === 'no');
    drawBoxCheck(p3, [392.5, 592.2, 405.4, 600.9], f.f113_normRes !== 'no');
    drawBoxCheck(p3, [338.9, 580.5, 351.5, 589.6], (f.f113_normRiesgo || 'no') === 'no');
    drawBoxCheck(p3, [392.5, 579.2, 405.4, 589.6], f.f113_normRiesgo === 'si');
    drawBoxCheck(p3, [444.3, 580.5, 459.2, 589.6], f.f113_normRiesgo === 'parcial');
    drawBoxCheck(p3, [338.9, 568.7, 351.5, 578.3], (f.f113_normProt || 'no') === 'no');
    drawBoxCheck(p3, [392.5, 568.0, 405.4, 578.3], f.f113_normProt === 'si');
    drawBoxCheck(p3, [444.3, 568.7, 459.2, 578.3], f.f113_normProt === 'parcial');
    drawBoxCheck(p3, [338.9, 556.2, 351.5, 566.9], (f.f113_normUtil || 'no') === 'no');
    drawBoxCheck(p3, [392.5, 556.2, 405.4, 566.9], f.f113_normUtil === 'si');
    drawBoxCheck(p3, [444.3, 555.6, 459.2, 566.3], f.f113_normUtil === 'parcial');

    // 6.3 Declaraciones Art. 6.1.11 OGUC
    drawBoxCheck(p3, [392.5, 532.7, 405.4, 541.4], Boolean(f.f113_condominio));
    drawBoxCheck(p3, [444.3, 532.0, 459.2, 541.4], !f.f113_condominio);
    drawBoxCheck(p3, [392.5, 520.2, 405.4, 530.1], f.f113_dfl2 !== false);
    drawBoxCheck(p3, [443.6, 520.9, 459.0, 530.1], f.f113_dfl2 === false);

    // 6.4 Clasificación Construcción
    drawInBox(p3, f.f113_clasif1, [53.5, 471.1, 109.9, 483.3], { align: 'center' });
    drawInBox(p3, f.f113_clasif1M2, [109.1, 471.1, 164.2, 482.6], { align: 'center' });
    drawInBox(p3, f.f113_clasif2, [219.1, 469.8, 275.5, 482.6], { align: 'center' });
    drawInBox(p3, f.f113_clasif2M2, [274.7, 469.8, 329.2, 483.3], { align: 'center' });

    // 7.1 Permiso y Recepción Original
    if (f.peNum || f.peDate || f.rdSup || m.totE > 0) {
      drawInBox(p3, f.peTipo || 'Permiso de Edificación', [53.5, 423.3, 164.9, 434.8]);
      drawInBox(p3, f.peNum, [164.8, 423.3, 220.5, 434.8], { align: 'center' });
      drawInBox(p3, f.peDate, [220.4, 424.0, 275.5, 434.8], { align: 'center' });
      drawInBox(p3, f.rdTipo || 'Total', [274.7, 423.3, 383.5, 434.8], { align: 'center' });
      drawInBox(p3, f.rdSup || (m.totE > 0 ? `${fmtNum(m.totE)} m²` : ''), [383.4, 423.3, 496.1, 435.5], { align: 'center' });
    }

    // 9. Antecedentes que se adjuntan
    drawBoxCheck(p3, [70.0, 239.8, 85.0, 249.4], Boolean(ant.patentes));
    drawBoxCheck(p3, [70.0, 223.9, 85.0, 235.3], Boolean(ant.certRevIto || f.hasRevisor));
    drawBoxCheck(p3, [70.0, 209.8, 85.0, 221.1], Boolean(ant.cip));
    drawBoxCheck(p3, [70.0, 198.4, 85.0, 206.9], Boolean(ant.infRev || f.hasRevisor));
    drawBoxCheck(p3, [70.9, 186.8, 85.0, 195.6], Boolean(ant.infRevCalc || f.f113_hasRevCalc));
    drawBoxCheck(p3, [70.9, 170.1, 85.0, 181.4], Boolean(ant.infProf));
    drawBoxCheck(p3, [70.9, 155.9, 85.0, 164.4], Boolean(ant.demo || f.f113_demo));
    drawBoxCheck(p3, [70.9, 121.9, 85.0, 130.4], Boolean(ant.croquis));
    drawBoxCheck(p3, [70.6, 104.9, 85.0, 116.2], Boolean(ant.planos150));
    drawBoxCheck(p3, [69.9, 90.7, 85.0, 99.2], Boolean(ant.eettRes));
    p3.push('Q');

    // ---------------- PAGE 4 (obj 6 — Notas + Comprobante de Ingreso) ----------------
    const p4 = headerOps();
    if (f.notasEspeciales) {
      drawInBox(p4, f.notasEspeciales, [54.1, 266.2, 495.4, 420.0], { size: 8.2, multiline: true, lineH: 11.0, padX: 4 });
    }
    drawInBox(p4, (f.comuna || '').toUpperCase(), [194.9, 161.5, 344.9, 178.9], { size: 8.8, bold: true, align: 'center' });
    drawInBox(p4, addrProp.via, [37.1, 102.6, 384.1, 111.5], { bold: true });
    drawInBox(p4, addrProp.num + (f.deptoLocal ? ` (${f.deptoLocal})` : ''), [384.0, 101.9, 495.4, 111.5], { bold: true, align: 'center' });

    const pageOpsArr113 = [p1, p2, p3, p4];
    const pdfImages113 = collectFormPdfImages(exp, '1-1.3', PERMIT_PROFILES['1-1.3'].box, pageOpsArr113);
    for (let i = 0; i < 3; i++) {
      const ops = pageOpsArr113[i];
      const qIdx = ops.lastIndexOf('Q');
      if (qIdx >= 0 && qIdx < ops.length - 1) {
        const trailingImgs = ops.splice(qIdx + 1);
        ops.splice(qIdx, 0, ...trailingImgs);
      }
    }
    p4.push('Q');

    return { streams: [p1.join('\n'), p2.join('\n'), p3.join('\n'), p4.join('\n')], pdfImages: pdfImages113 };
  }

  function buildIncrementalForm113PdfBlob(baseBytes, pageStreams, pdfImages = []) {
    // Classic PDF Incremental Update on top of normalized formulario_1_1_3.pdf
    // (102 objs: 1=Catalog, 2=Pages, 3..6=Pages 1..4, Contents=[84, 62, 102, 10])
    const baseLen = baseBytes.length;
    let prevXref = 524336;
    const tailStr = String.fromCharCode(...baseBytes.slice(Math.max(0, baseLen - 128)));
    const sxMatch = tailStr.match(/startxref\s+(\d+)/);
    if (sxMatch) prevXref = parseInt(sxMatch[1], 10);

    let suffix = '\n';
    const objOffsets = new Map();
    const writeObj = (num, body) => {
      objOffsets.set(num, baseLen + suffix.length);
      suffix += `${num} 0 obj\n${body}\nendobj\n`;
    };

    const preStr = 'q\n';
    writeObj(103, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    writeObj(104, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    writeObj(105, `<< /Length ${preStr.length} >>\nstream\n${preStr}\nendstream`);
    for (let i = 0; i < 4; i++) {
      const s = pageStreams[i] || 'Q\n';
      writeObj(106 + i, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
    }
    const extraFonts113 = [
      'Helvetica-Oblique', 'Helvetica-BoldOblique',
      'Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic',
      'Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique'
    ];
    extraFonts113.forEach((bf, idx) => {
      writeObj(110 + idx, `<< /Type /Font /Subtype /Type1 /BaseFont /${bf} /Encoding /WinAnsiEncoding >>`);
    });
    const fDict113 = '/F1 103 0 R/F2 104 0 R/F3 110 0 R/F4 111 0 R/F5 112 0 R/F6 113 0 R/F7 114 0 R/F8 115 0 R/F9 116 0 R/F10 117 0 R/F11 118 0 R/F12 119 0 R';

    // Optional Image XObjects + Multiply ExtGState (120+)
    let nextObj = 120;
    let gsMulObj = 0;
    const pageXObjs = [[], [], [], []];
    if (Array.isArray(pdfImages) && pdfImages.length > 0) {
      gsMulObj = nextObj++;
      writeObj(gsMulObj, '<< /Type /ExtGState /BM /Multiply >>');
      for (const item of pdfImages) {
        try {
          const b64 = String(item.im.dataUrl || '').split(',')[1] || '';
          const bin = atob(b64);
          const w = Math.max(1, parseInt(item.im.natW, 10) || 400);
          const h = Math.max(1, parseInt(item.im.natH, 10) || 200);
          const objNum = nextObj++;
          writeObj(objNum, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bin.length} >>\nstream\n${bin}\nendstream`);
          if (pageXObjs[item.pgIdx]) pageXObjs[item.pgIdx].push(`/${item.name} ${objNum} 0 R`);
        } catch (_) {}
      }
    }
    const imgResFor = (pgIdx) => {
      const list = pageXObjs[pgIdx];
      if (!list || !list.length) return '/ProcSet[/PDF/Text]';
      return `/XObject<<${list.join('')}>>/ExtGState<</GS_MUL ${gsMulObj} 0 R>>/ProcSet[/PDF/Text/ImageC]`;
    };

    const mb = '[-11.9622 11.9906 600.038 803.991]';
    writeObj(3, `<</Contents [105 0 R 84 0 R 106 0 R]/CropBox${mb}/MediaBox${mb}/Parent 2 0 R/Resources<</Font<</C2_0 59 0 R/C2_1 60 0 R/TT0 61 0 R${fDict113}>>${imgResFor(0)}>>/Rotate 0/Tabs/S/Type/Page>>`);
    writeObj(4, `<</Contents [105 0 R 62 0 R 107 0 R]/CropBox${mb}/MediaBox${mb}/Parent 2 0 R/Resources<</Font<</C2_0 8 0 R/C2_1 9 0 R/C2_2 32 0 R/C2_3 56 0 R/C2_4 34 0 R/C2_5 58 0 R/C2_6 57 0 R${fDict113}>>${imgResFor(1)}>>/Rotate 0/Tabs/S/Type/Page>>`);
    writeObj(5, `<</Contents [105 0 R 102 0 R 108 0 R]/CropBox${mb}/MediaBox${mb}/Parent 2 0 R/Resources<</Font<</C2_0 8 0 R/C2_1 9 0 R/C2_2 33 0 R/C2_3 7 0 R${fDict113}>>${imgResFor(2)}>>/Rotate 0/Tabs/S/Type/Page>>`);
    writeObj(6, `<</Contents [105 0 R 10 0 R 109 0 R]/CropBox${mb}/MediaBox${mb}/Parent 2 0 R/Resources<</Font<</C2_0 8 0 R/C2_1 9 0 R${fDict113}>>${imgResFor(3)}>>/Rotate 0/Tabs/S/Type/Page>>`);

    const xrefOffset = baseLen + suffix.length;
    const fmtEntry = (num) => String(objOffsets.get(num)).padStart(10, '0') + ' 00000 n \n';
    suffix += 'xref\n3 4\n';
    for (let n = 3; n <= 6; n++) suffix += fmtEntry(n);
    const newCount = nextObj - 103;
    suffix += `103 ${newCount}\n`;
    for (let n = 103; n < nextObj; n++) suffix += fmtEntry(n);

    suffix += `trailer\n<</Size ${nextObj} /Root 1 0 R /Prev ${prevXref}>>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    const out = new Uint8Array(baseLen + suffix.length);
    out.set(baseBytes, 0);
    for (let i = 0; i < suffix.length; i++) out[baseLen + i] = suffix.charCodeAt(i) & 0xFF;
    return new Blob([out], { type: 'application/pdf' });
  }

  async function generateOfficialForm113PdfBlob() {
    const exp = ensureExpedienteState();
    if (!exp) return null;
    const baseBytes = await loadForm113TemplateBytes();
    const built = buildForm113OverlayStreams(exp);
    return buildIncrementalForm113PdfBlob(baseBytes, built.streams, built.pdfImages);
  }

  async function generateActiveFormPdfBlob() {
    const fid = getEffectiveFormId();
    if (fid === '1-1.3') return generateOfficialForm113PdfBlob();
    return generateOfficialForm112PdfBlob();
  }

  async function exportActiveFormPdf() {
    const exp = ensureExpedienteState();
    if (!exp) return null;
    const fid = getEffectiveFormId();
    const prof = PERMIT_PROFILES[fid] || PERMIT_PROFILES['1-1.2'];
    const bridge = B();
    try {
      const blob = await generateActiveFormPdfBlob();
      const safeName = (exp.form.proyecto || 'Obra_Menor').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32);
      downloadBlob(blob, `Formulario_${fid}_MINVU_${safeName}.pdf`);
      bridge?.showToast?.(`✓ ${prof.shortLabel} MINVU (${prof.pages} págs.) exportado`, 3400);
      return blob;
    } catch (err) {
      console.warn(`[SOBRECOTA EXP] Error plantilla oficial ${fid}:`, err);
      exportFormularioPdf();
      bridge?.showToast?.('⚠ Plantilla oficial no disponible offline, exportado resumen alternativo', 3600);
      return null;
    }
  }

  // -----------------------------------------------------------------------
  // 5B. SUMMARY & COMPLEMENTARY PDF EXPORTERS (RESUMEN · EETT · PRESUPUESTO)
  // -----------------------------------------------------------------------
  function exportFormularioPdf() {
    const exp = ensureExpedienteState();
    if (!exp) return;
    const f = exp.form;
    const bt = computeBudgetTotals(exp.budget);
    const doc = createDocPdf();
    const { ML, CW } = doc;

    // Header banner (MINVU / DOM Style)
    const y0 = doc.getY();
    doc.rect(ML, y0, CW * 0.72, 46, 0.9, null);
    doc.rect(ML + CW * 0.72, y0, CW * 0.28, 46, 0.9, 0.95);
    doc.text('SOLICITUD DE PERMISO DE OBRA MENOR', ML + 8, y0 - 15, 11.5, true);
    doc.text('ART. 5.1.4 N°1 O.G.U.C. — SIN ALTERACION DE ESTRUCTURA', ML + 8, y0 - 28, 8.2, true);
    doc.text('DIRECCION DE OBRAS MUNICIPALES · ' + (f.comuna || 'COMUNA').toUpperCase(), ML + 8, y0 - 40, 7.6, false);

    doc.text('USO EXCLUSIVO D.O.M.', ML + CW * 0.72 + CW * 0.14, y0 - 11, 7.0, true, 'center');
    doc.line(ML + CW * 0.72, y0 - 15, ML + CW, y0 - 15, 0.5);
    doc.text('N° SOLICITUD:', ML + CW * 0.72 + 5, y0 - 27, 7.0, false);
    doc.text('FECHA INGRESO:', ML + CW * 0.72 + 5, y0 - 40, 7.0, false);
    doc.setY(y0 - 52);

    // 1. DIRECCIÓN DE LA PROPIEDAD
    doc.sectionHeader('1. DIRECCION DE LA PROPIEDAD');
    doc.drawKVRow([
      { label: 'CALLE / AVENIDA / NUMERO', value: f.direccion, w: 0.58, bold: true },
      { label: 'DEPTO / LOCAL / OF.', value: f.deptoLocal || '-', w: 0.17 },
      { label: 'ROL S.I.I.', value: f.rolSii, w: 0.25, bold: true }
    ]);
    doc.drawKVRow([
      { label: 'MANZANA', value: f.manzana || '-', w: 0.16 },
      { label: 'LOTE', value: f.lote || '-', w: 0.16 },
      { label: 'POBLACION / VILLA / SECTOR', value: f.poblacion || '-', w: 0.28 },
      { label: 'COMUNA', value: f.comuna, w: 0.20, bold: true },
      { label: 'REGION', value: f.region, w: 0.20 }
    ]);
    doc.moveY(6);

    // 2. DECLARACIÓN JURADA Y DOMINIO (ESCRITURA / CBR)
    doc.sectionHeader('2. DECLARACION JURADA PROPIETARIO E INSCRIPCION DE DOMINIO (C.B.R.)');
    doc.drawKVRow([
      { label: 'NOMBRE PROPIETARIO', value: f.propietario, w: 0.50, bold: true },
      { label: 'R.U.T. PROPIETARIO', value: f.propietarioRut, w: 0.22, bold: true },
      { label: 'TELEFONO', value: f.propietarioTel || '-', w: 0.28 }
    ]);
    doc.drawKVRow([
      { label: 'DOMICILIO PROPIETARIO', value: f.propietarioDir || f.direccion, w: 0.55 },
      { label: 'CORREO ELECTRONICO', value: f.propietarioEmail || '-', w: 0.45 }
    ]);
    doc.drawKVRow([
      { label: 'INSCRIPCION C.B.R. FOJAS', value: f.cbrFojas || '-', w: 0.22 },
      { label: 'NUMERO', value: f.cbrNum || '-', w: 0.22 },
      { label: 'ANO', value: f.cbrAnio || '-', w: 0.18 },
      { label: 'CONSERVADOR DE BIENES RAICES DE', value: f.cbrCiudad || f.comuna || '-', w: 0.38 }
    ]);
    doc.moveY(6);

    // 3. PROFESIONALES COMPETENTES
    doc.sectionHeader('3. PROFESIONALES COMPETENTES');
    doc.drawKVRow([
      { label: 'ARQUITECTO PROYECTISTA', value: f.arquitecto, w: 0.44, bold: true },
      { label: 'R.U.T.', value: f.arquitectoRut, w: 0.18 },
      { label: 'PATENTE PROFESIONAL', value: f.arquitectoPatente || '-', w: 0.18 },
      { label: 'CORREO / TELEFONO', value: [f.arquitectoEmail, f.arquitectoTel].filter(Boolean).join(' · ') || '-', w: 0.20 }
    ]);
    doc.drawKVRow([
      { label: 'CONSTRUCTOR / EMPRESA CONSTRUCTORA (SI CORRESPONDE)', value: f.constructor || 'Por definir antes de inicio de obras', w: 0.72 },
      { label: 'R.U.T. CONSTRUCTOR', value: f.constructorRut || '-', w: 0.28 }
    ]);
    doc.moveY(6);

    // 4. CARACTERÍSTICAS DE LA OBRA MENOR
    doc.sectionHeader('4. CARACTERISTICAS DEL PROYECTO DE OBRA MENOR');
    const yChk = doc.getY();
    doc.rect(ML, yChk, CW, 36, 0.55, null);
    doc.checkbox(ML + 8, yChk - 7, Boolean(f.chkModNoEst), 'Modificacion sin alterar estructura (Art. 5.1.4 N°1)', 7.8);
    doc.checkbox(ML + 265, yChk - 7, Boolean(f.chkHabilitacion), 'Habilitacion interior / Local comercial', 7.8);
    doc.checkbox(ML + 8, yChk - 21, Boolean(f.chkCambioDestino), 'Cambio de destino', 7.8);
    doc.checkbox(ML + 145, yChk - 21, Boolean(f.chkAmpliacion100), 'Ampliacion <= 100 m2', 7.8);
    doc.checkbox(ML + 265, yChk - 21, Boolean(f.chkRegularizacion), 'Regularizacion obra menor', 7.8);
    doc.setY(yChk - 36);

    doc.drawKVRow([
      { label: 'DESTINO EXISTENTE', value: f.destinoExist || '-', w: 0.50 },
      { label: 'DESTINO PROPUESTO', value: f.destinoProp || '-', w: 0.50, bold: true }
    ]);

    const descLines = wrapChars(f.descripcionObra || '', 96).slice(0, 4);
    const descH = Math.max(28, 13 + descLines.length * 10);
    doc.ensureSpace(descH);
    const yD = doc.getY();
    doc.rect(ML, yD, CW, descH, 0.55, null);
    doc.text('DESCRIPCION BREVE DE LAS OBRAS:', ML + 4, yD - 8, 6.4, true);
    descLines.forEach((ln, i) => doc.text(ln, ML + 4, yD - 18 - i * 9.5, 8.0, false));
    doc.setY(yD - descH);
    doc.moveY(6);

    // 5. ANTECEDENTES NORMATIVOS (CIP) Y CUADRO DE SUPERFICIES
    doc.sectionHeader('5. ANTECEDENTES C.I.P., PERMISOS ANTERIORES Y SUPERFICIES (SINCRONIZADO CON PLANO)');
    doc.drawKVRow([
      { label: 'C.I.P. NUMERO', value: f.cipNum || '-', w: 0.22, bold: true },
      { label: 'FECHA C.I.P.', value: f.cipFecha || '-', w: 0.20 },
      { label: 'ZONA P.R.C.', value: f.zonaPrc || '-', w: 0.20 },
      { label: 'PERMISOS / RECEPCIONES ANTERIORES', value: f.permPrev || '-', w: 0.38 }
    ]);
    doc.drawKVRow([
      { label: 'SUPERFICIE TERRENO', value: `${fmtNum(f.terrenoM2)} m²`, w: 0.25, bold: true },
      { label: 'SUP. EXISTENTE', value: `${fmtNum(f.existM2)} m²`, w: 0.25 },
      { label: 'SUP. OBRA MENOR / AMP.', value: `${fmtNum(f.obraMenorM2)} m²`, w: 0.25, bold: true },
      { label: 'SUP. TOTAL EDIFICADA', value: `${fmtNum(f.totalEdifM2)} m²`, w: 0.25, bold: true }
    ]);
    doc.drawKVRow([
      { label: '% OCUPACION SUELO PROYECTADO', value: `${fmtNum(f.cosProyPct)} %`, w: 0.25, bold: true },
      { label: '% OCUPACION SEGUN C.I.P.', value: `${fmtNum(f.cosCipPct, 0)} %`, w: 0.25 },
      { label: 'COEF. CONSTRUCTIBILIDAD PROY.', value: fmtNum(f.constrProy), w: 0.25, bold: true },
      { label: 'COEF. CONSTRUCTIBILIDAD C.I.P.', value: fmtNum(f.constrCip), w: 0.25 }
    ]);
    doc.moveY(6);

    // 6. CARGA DE OCUPACIÓN (ART. 4.2.4 OGUC) Y RASANTES
    doc.sectionHeader('6. CARGA DE OCUPACION (ART. 4.2.4 OGUC) Y RASANTES');
    const diffOc = (parseInt(f.ocupProp, 10) || 0) - (parseInt(f.ocupExist, 10) || 0);
    const diffLbl = diffOc < 0 ? `Disminucion: ${Math.abs(diffOc)} pers.` : (diffOc > 0 ? `Aumento: +${diffOc} pers.` : 'Sin variacion (0 pers.)');
    const rasTxt = f.rasViolations > 0 ? `${f.rasAngle || 70}° OGUC (Revisar: ${f.rasViolations} pt)` : `${f.rasAngle || 70}° OGUC (Cumple)`;
    doc.drawKVRow([
      { label: 'CARGA OCUP. EXISTENTE', value: `${parseInt(f.ocupExist, 10) || 0} personas`, w: 0.24 },
      { label: 'CARGA OCUP. PROPUESTA', value: `${parseInt(f.ocupProp, 10) || 0} personas`, w: 0.24, bold: true },
      { label: 'VARIACION CARGA OCUPACION', value: diffLbl, w: 0.28, bold: true },
      { label: 'RASANTE APLICADA', value: rasTxt, w: 0.24 }
    ]);
    doc.moveY(6);

    // 7. PRESUPUESTO ESTIMADO Y DERECHOS MUNICIPALES
    doc.sectionHeader('7. PRESUPUESTO ESTIMADO Y DERECHOS MUNICIPALES (ART. 130 LGUC)');
    doc.drawKVRow([
      { label: 'PRESUPUESTO DETALLADO (CON IVA)', value: fmtClp(bt.total), w: 0.34, bold: true },
      { label: 'PRESUPUESTO TABLA MINVU (REF.)', value: fmtClp(bt.minvuTotal), w: 0.34 },
      { label: 'DERECHOS MUNICIPALES EST. (1%)', value: fmtClp(bt.derechosRef), w: 0.32, bold: true }
    ]);
    doc.moveY(18);

    // 8. FIRMAS
    doc.ensureSpace(64);
    const ySig = doc.getY();
    doc.line(ML + 26, ySig - 30, ML + CW * 0.44, ySig - 30, 0.7);
    doc.text('FIRMA PROPIETARIO', ML + CW * 0.24, ySig - 41, 8.0, true, 'center');
    doc.text(`${f.propietario || ''} · RUT ${f.propietarioRut || ''}`, ML + CW * 0.24, ySig - 51, 7.2, false, 'center');

    doc.line(ML + CW * 0.56, ySig - 30, ML + CW - 26, ySig - 30, 0.7);
    doc.text('FIRMA ARQUITECTO PROYECTISTA', ML + CW * 0.76, ySig - 41, 8.0, true, 'center');
    doc.text(`${f.arquitecto || ''} · RUT ${f.arquitectoRut || ''}`, ML + CW * 0.76, ySig - 51, 7.2, false, 'center');

    const safeName = (f.proyecto || 'Obra_Menor').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32);
    downloadBlob(doc.buildBlob(`Formulario Obra Menor · ${f.direccion || f.proyecto} · ${f.fechaDoc || ''}`), `Formulario_Obra_Menor_${safeName}.pdf`);
  }

  function exportEettPdf() {
    const exp = ensureExpedienteState();
    if (!exp) return;
    const f = exp.form;
    const items = Array.isArray(exp.eett) ? exp.eett : [];
    const doc = createDocPdf();
    const { ML, CW } = doc;

    // Cover Header Box
    const y0 = doc.getY();
    doc.rect(ML, y0, CW, 56, 0.9, 0.96);
    doc.text('ESPECIFICACIONES TECNICAS (E.E.T.T.)', ML + CW * 0.5, y0 - 16, 12.5, true, 'center');
    doc.text(String(f.proyecto || 'OBRA MENOR SIN ALTERACION DE ESTRUCTURA').toUpperCase(), ML + CW * 0.5, y0 - 30, 9.2, true, 'center', CW - 20);
    doc.text(`DIRECCION: ${f.direccion || '-'} · COMUNA: ${f.comuna || '-'} · ROL SII: ${f.rolSii || '-'}`, ML + CW * 0.5, y0 - 42, 7.8, false, 'center', CW - 20);
    doc.text(`PROPIETARIO: ${f.propietario || '-'} · ARQUITECTO: ${f.arquitecto || '-'} · FECHA: ${f.fechaDoc || ''}`, ML + CW * 0.5, y0 - 52, 7.4, false, 'center', CW - 20);
    doc.setY(y0 - 66);

    for (const it of items) {
      if (it.isChapter) {
        doc.moveY(4);
        doc.sectionHeader(`${it.code || ''} ${String(it.title || '').toUpperCase()}`.trim());
        doc.moveY(6);
      } else {
        const descLines = wrapChars(it.desc || '', 96);
        const needH = 16 + descLines.length * 10.8 + 8;
        doc.ensureSpace(needH);
        const yI = doc.getY();
        doc.text(`${it.code || ''}  ${it.title || ''}`.trim(), ML + 4, yI - 9, 9.0, true);
        let cy = yI - 21;
        for (const ln of descLines) {
          doc.text(ln, ML + 12, cy, 8.3, false);
          cy -= 10.6;
        }
        doc.setY(cy - 4);
      }
    }

    doc.ensureSpace(64);
    doc.moveY(14);
    const ySig = doc.getY();
    doc.line(ML + 26, ySig - 28, ML + CW * 0.44, ySig - 28, 0.7);
    doc.text('PROPIETARIO', ML + CW * 0.24, ySig - 39, 8.0, true, 'center');
    doc.text(f.propietario || '', ML + CW * 0.24, ySig - 49, 7.2, false, 'center');

    doc.line(ML + CW * 0.56, ySig - 28, ML + CW - 26, ySig - 28, 0.7);
    doc.text('ARQUITECTO PROYECTISTA', ML + CW * 0.76, ySig - 39, 8.0, true, 'center');
    doc.text(f.arquitecto || '', ML + CW * 0.76, ySig - 49, 7.2, false, 'center');

    const safeName = (f.proyecto || 'Obra_Menor').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32);
    downloadBlob(doc.buildBlob(`Especificaciones Tecnicas · ${f.proyecto}`), `EETT_${safeName}.pdf`);
  }

  function exportBudgetPdf() {
    const exp = ensureExpedienteState();
    if (!exp) return;
    const f = exp.form;
    const b = exp.budget || { rows: [] };
    const bt = computeBudgetTotals(b);
    const doc = createDocPdf();
    const { ML, CW } = doc;

    // Header
    const y0 = doc.getY();
    doc.rect(ML, y0, CW, 52, 0.9, 0.96);
    doc.text('PRESUPUESTO ESTIMATIVO DE OBRA MENOR', ML + CW * 0.5, y0 - 16, 12.2, true, 'center');
    doc.text(String(f.proyecto || 'OBRA MENOR SIN ALTERACION DE ESTRUCTURA').toUpperCase(), ML + CW * 0.5, y0 - 29, 8.8, true, 'center', CW - 20);
    doc.text(`DIRECCION: ${f.direccion || '-'} · COMUNA: ${f.comuna || '-'} · SUPERFICIE: ${fmtNum(f.obraMenorM2 || f.existM2)} m²`, ML + CW * 0.5, y0 - 42, 7.6, false, 'center', CW - 20);
    doc.setY(y0 - 62);

    // Table Header
    const colW = [0.08, 0.45, 0.08, 0.10, 0.14, 0.15];
    const drawRow = (vals, rowH = 18, bold = false, fillGray = null) => {
      doc.ensureSpace(rowH + 4);
      const ry = doc.getY();
      let cx = ML;
      vals.forEach((v, i) => {
        const w = CW * colW[i];
        doc.rect(cx, ry, w, rowH, 0.55, fillGray);
        const align = (i === 1) ? 'left' : (i >= 3 ? 'right' : 'center');
        const tx = align === 'left' ? (cx + 4) : (align === 'right' ? (cx + w - 4) : (cx + w * 0.5));
        doc.text(v, tx, ry - rowH * 0.64, bold ? 8.2 : 8.0, bold, align, w - 7);
        cx += w;
      });
      doc.setY(ry - rowH);
    };

    drawRow(['ITEM', 'DESCRIPCION DE PARTIDA', 'UN.', 'CANT.', 'P. UNIT. ($)', 'SUBTOTAL ($)'], 20, true, 0.92);
    for (const r of (b.rows || [])) {
      const q = Math.max(0, parseFloat(r.qty) || 0);
      const p = Math.max(0, parseFloat(r.price) || 0);
      drawRow([
        String(r.item || ''),
        String(r.desc || ''),
        String(r.unit || 'gl'),
        fmtNum(q, q % 1 === 0 ? 0 : 2),
        fmtClp(p),
        fmtClp(q * p)
      ], 18, false, null);
    }

    // Totals block
    const drawTotalRow = (lbl, val, bold = false, fillGray = null) => {
      doc.ensureSpace(19);
      const ry = doc.getY();
      const leftW = CW * 0.85, rightW = CW * 0.15;
      doc.rect(ML, ry, leftW, 18, 0.55, fillGray);
      doc.rect(ML + leftW, ry, rightW, 18, 0.55, fillGray);
      doc.text(lbl, ML + leftW - 6, ry - 11.5, bold ? 8.8 : 8.2, bold, 'right');
      doc.text(val, ML + CW - 4, ry - 11.5, bold ? 8.8 : 8.2, bold, 'right');
      doc.setY(ry - 18);
    };
    drawTotalRow('COSTO DIRECTO', fmtClp(bt.direct), true, 0.96);
    if (bt.ggPct > 0) drawTotalRow(`GASTOS GENERALES (${fmtNum(bt.ggPct, 1)}%)`, fmtClp(bt.gg), false, null);
    if (bt.utilPct > 0) drawTotalRow(`UTILIDAD (${fmtNum(bt.utilPct, 1)}%)`, fmtClp(bt.util), false, null);
    drawTotalRow('SUBTOTAL NETO', fmtClp(bt.net), true, 0.96);
    if (b.includeIva !== false) drawTotalRow('I.V.A. (19%)', fmtClp(bt.iva), false, null);
    drawTotalRow('TOTAL PRESUPUESTO ESTIMADO', fmtClp(bt.total), true, 0.90);

    doc.moveY(12);
    doc.sectionHeader('REFERENCIA TABLA COSTOS UNITARIOS MINVU Y DERECHOS MUNICIPALES');
    doc.drawKVRow([
      { label: 'CATEGORIA / DESTINO MINVU', value: b.minvuCat || 'E-3', w: 0.34 },
      { label: 'SUPERFICIE', value: `${fmtNum(bt.minvuM2)} m²`, w: 0.16 },
      { label: 'COSTO UNITARIO', value: `${fmtClp(bt.minvuUnit)}/m²`, w: 0.22 },
      { label: 'PRESUPUESTO MINVU', value: fmtClp(bt.minvuTotal), w: 0.28, bold: true }
    ]);
    doc.drawKVRow([
      { label: 'DERECHOS MUNICIPALES ESTIMADOS OBRA MENOR (1,0% ART. 130 LGUC)', value: fmtClp(bt.derechosRef), w: 1.0, bold: true }
    ]);

    doc.ensureSpace(64);
    doc.moveY(16);
    const ySig = doc.getY();
    doc.line(ML + 26, ySig - 28, ML + CW * 0.44, ySig - 28, 0.7);
    doc.text('PROPIETARIO', ML + CW * 0.24, ySig - 39, 8.0, true, 'center');
    doc.text(f.propietario || '', ML + CW * 0.24, ySig - 49, 7.2, false, 'center');

    doc.line(ML + CW * 0.56, ySig - 28, ML + CW - 26, ySig - 28, 0.7);
    doc.text('ARQUITECTO PROYECTISTA', ML + CW * 0.76, ySig - 39, 8.0, true, 'center');
    doc.text(f.arquitecto || '', ML + CW * 0.76, ySig - 49, 7.2, false, 'center');

    const safeName = (f.proyecto || 'Obra_Menor').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32);
    downloadBlob(doc.buildBlob(`Presupuesto Obra Menor · ${f.proyecto}`), `Presupuesto_${safeName}.pdf`);
  }

  // -----------------------------------------------------------------------
  // 6. DOM COHERENCE CHECKER (Tab 4)
  // -----------------------------------------------------------------------
  function buildDomAudit(exp) {
    const f = exp.form || {};
    const snap = collectLivePlanSnapshot();
    const fid = getEffectiveFormId();
    const prof = PERMIT_PROFILES[fid] || PERMIT_PROFILES['1-1.2'];
    const checks = [];
    const add = (status, title, detail, actionTab = null, actionType = null) => checks.push({ status, title, detail, actionTab, actionType });

    // 1. Property & CIP (if required by active permit)
    if (f.direccion && f.comuna && f.rolSii) {
      add('ok', 'Identificación de la propiedad', `${f.direccion}, ${f.comuna} · Rol ${f.rolSii}`);
    } else {
      add('warn', 'Faltan datos de propiedad (Dirección / Comuna / Rol SII)', 'Complétalos en CIP o en el panel del Formulario.', 'form');
    }
    if (prof.requiresCip) {
      if (f.cipNum) {
        add('ok', 'Certificado de Informaciones Previas (C.I.P.)', `C.I.P. N° ${f.cipNum}${f.cipFecha ? ' del ' + f.cipFecha : ''}${f.zonaPrc ? ' · Zona ' + f.zonaPrc : ''}`);
      } else {
        add('warn', 'Sin número de C.I.P. ingresado', 'Abre el menú CIP para registrar N°, fecha y normativa del PRC.', null, 'cip');
      }
    }

    // 2. Owner & Architect
    if (f.propietario && f.propietarioRut) {
      add('ok', 'Propietario y RUT completos', `${f.propietario} · RUT ${f.propietarioRut}`);
    } else {
      add('err', 'Falta Propietario o RUT', 'Obligatorio para la Declaración Jurada del Formulario MINVU.', 'form');
    }
    if (f.arquitecto && f.arquitectoRut) {
      add('ok', 'Profesional Competente / Arquitecto', `${f.arquitecto} · RUT ${f.arquitectoRut}${f.arquitectoPatente ? ' · Patente ' + f.arquitectoPatente : ''}`);
    } else {
      add('err', 'Falta Arquitecto / Profesional o RUT', 'Obligatorio para patrocinio y firma (puedes guardar tu Perfil Arquitecto).', 'form');
    }

    // 3. CBR / Escritura
    if (f.cbrFojas && f.cbrNum && f.cbrAnio) {
      add('ok', 'Inscripción de Dominio (C.B.R.)', `Fojas ${f.cbrFojas} N° ${f.cbrNum} Año ${f.cbrAnio} (${f.cbrCiudad || f.comuna || ''})`);
    } else {
      add('warn', 'Inscripción C.B.R. incompleta', 'Agrega Fojas, N° y Año desde la escritura o certificado de dominio.', 'form');
    }

    if (fid === '1-1.3') {
      // Form 1-1.3 specific checks (Art. 166 LGUC & Art. 6.1.11 OGUC <= 140 m²)
      const m113 = computeForm113Metrics(exp);
      const tipoLabels = {
        vivienda_social: 'Vivienda Social',
        infra_sanitaria: 'Infraestructura Sanitaria',
        vivienda_progresiva: 'Vivienda Progresiva',
        hasta_520uf: 'Vivienda de hasta 520 UF'
      };
      add('ok', 'Tipología Art. 166 LGUC seleccionada', `Ampliación de ${tipoLabels[f.f113_tipoAmp] || 'Vivienda Social'} · Estructura Cap. 6 Tít. 5: ${f.f113_estCap6 !== false ? 'SÍ' : 'NO'}`);

      if (m113.totAll > 0) {
        if (m113.exceeds140) {
          add('err', `Superficie total excede límite 140 m² (${fmtNum(m113.totAll)} m²)`, 'Según Art. 6.1.11 OGUC no puede acogerse al Form. 1-1.3 si supera 140 m² totales.', 'form');
        } else {
          add('ok', `Superficie Total cumple límite ≤ 140 m² (${fmtNum(m113.totAll)} m²)`, `Existente: ${fmtNum(m113.totE)} m² + Ampliación: ${fmtNum(m113.totA)} m² · Ocupación 1° Piso: ${fmtNum(m113.supOcupP1)} m²`);
        }
      } else {
        add('warn', 'Tabla 6.1 de Superficies por Piso vacía', 'Crea un CSUP en el plano o ingresa las superficies de 1°/2°/3° piso en Página 3.', 'form');
      }

      if (f.peNum) {
        add('ok', 'Permiso Original (7.1)', `${f.peTipo || 'P.E.'} N° ${f.peNum}${f.peDate ? ' del ' + f.peDate : ''}`);
      } else {
        add('warn', 'Sin Permiso Original (7.1)', 'Registra N° y fecha del permiso original de la vivienda.', 'form');
      }
    } else {
      // Form 1-1.2 specific checks
      if (f.terrenoM2 > 0 && f.totalEdifM2 > 0) {
        const cosOk = f.cosCipPct <= 0 || f.cosProyPct <= f.cosCipPct + 0.01;
        const conOk = f.constrCip <= 0 || f.constrProy <= f.constrCip + 0.005;
        if (cosOk && conOk) {
          add('ok', 'Normas Urbanísticas (COS y Constructibilidad)', `COS ${fmtNum(f.cosProyPct)}% ≤ ${fmtNum(f.cosCipPct, 0)}% · Constr. ${fmtNum(f.constrProy)} ≤ ${fmtNum(f.constrCip)} (${snap.hasCsup ? 'sincronizado con CSUP' : 'manual'})`);
        } else {
          add('err', 'Exceso de Normativa C.I.P.', `COS ${fmtNum(f.cosProyPct)}% (máx. ${fmtNum(f.cosCipPct, 0)}%) · Constr. ${fmtNum(f.constrProy)} (máx. ${fmtNum(f.constrCip)})`, 'form');
        }
      } else {
        add('warn', 'Cuadro de Superficies (CSUP) sin superficie registrada', 'Genera un CSUP en el plano o ingresa la superficie del predio.', 'form');
      }

      if (snap.hasCocup || f.ocupExist > 0 || f.ocupProp > 0) {
        const d = (f.ocupProp || 0) - (f.ocupExist || 0);
        add('ok', 'Carga de Ocupación (Art. 4.2.4 OGUC)', `Existente: ${f.ocupExist || 0} · Propuesta: ${f.ocupProp || 0} · Variación: ${d >= 0 ? '+' : ''}${d} pers.`);
      } else {
        add('warn', 'Sin Cálculo de Carga de Ocupación (COCUP)', 'Usa la herramienta Ocupac. (COCUP) si el proyecto requiere acreditar Art. 4.2.4 OGUC.', 'form');
      }
    }

    // Rasante (if drawn in plan)
    if (snap.hasRas) {
      if (snap.ras.violations > 0) {
        add('err', `Rasante OGUC (${snap.ras.angle}°) excedida`, `Se detectaron ${snap.ras.violations} punto(s) fuera de rasante en el dibujo.`);
      } else {
        add('ok', `Rasante OGUC (${snap.ras.angle}°) verificada`, 'Sin excesos detectados en el plano.');
      }
    }

    return checks;
  }

  // -----------------------------------------------------------------------
  // 7. APPLE PRO INTERACTIVE MODAL UI (DIRECT 5-PAGE OFFICIAL MINVU 1-1.2)
  // -----------------------------------------------------------------------
  let _activeTab = 'form';
  let _formViewMode = 'edit'; // 'edit' | 'pdf'
  let _showLeftPanel = false; // v156: Formulario a pantalla completa por defecto + Barra superior de escritura Apple
  let _showSyncMarks = true;
  let _pdfZoomPct = 100;
  let _previewBlobUrl = null;
  let _pageObserver = null;

  // Etiquetas legibles para la Barra Superior de Escritura (Forms 1-1.2 y 1-1.3)
  const EXP_FIELD_LABELS = {
    comunaUpper: 'Comuna D.O.M.',
    comuna: 'Comuna',
    region: 'Región',
    codigoRpi: 'Código RPI',
    cipNum: 'C.I.P. · Número',
    cipFecha: 'C.I.P. · Fecha',
    propVia: '1. Dirección · Vía',
    propNum: '1. Dirección · N°',
    deptoLocal: '1. Local / Of. / Depto',
    propNumLocal: '1. N° / Local',
    rolSii: '1. Rol S.I.I.',
    manzana: '1. Manzana',
    lote: '1. Lote',
    poblacion: '1. Población / Villa / Loteo',
    localidad: '1. Localidad',
    localidadAuto: '1. Localidad',
    planoLoteo: '1. Plano de Loteo N°',
    declNombre: '2. Declaración · Propietario',
    declRut: '2. Declaración · Cédula',
    cbrFojas: '2. C.B.R. · Fojas',
    cbrNum: '2. C.B.R. · Número',
    cbrAnio: '2. C.B.R. · Año',
    cbrCiudadAuto: '2. C.B.R. · Comuna',
    propietario: '3. Propietario · Nombre',
    propietarioRut: '3. Propietario · R.U.T.',
    repLegal: '3. Representante Legal',
    repLegalRut: '3. Rep. Legal · R.U.T.',
    ownerVia: '3. Domicilio · Vía',
    ownerNum: '3. Domicilio · N°',
    propietarioEmail: '3. Correo Electrónico',
    propietarioTelFijo: '3. Teléfono Fijo',
    propietarioTel: '3. Teléfono Celular',
    empresaArq: '4. Empresa / Razón Social',
    empresaArqRut: '4. Empresa · R.U.T.',
    arquitecto: '4. Arquitecto · Nombre',
    arquitectoRut: '4. Arquitecto · R.U.T.',
    arquitectoPatente: '4. Arquitecto · Patente',
    arqVia: '4. Arquitecto · Dirección',
    arqNum: '4. Arquitecto · N°',
    arquitectoLocal: '4. Arquitecto · Local/Of/Depto',
    arqComunaAuto: '4. Arquitecto · Comuna',
    arquitectoEmail: '4. Arquitecto · Correo',
    arquitectoTelFijo: '4. Arquitecto · Tel. Fijo',
    arquitectoTel: '4. Arquitecto · Celular',
    constructorEmpresa: '4. Constructor · Empresa',
    constructorEmpresaRut: '4. Constructor · R.U.T. Empresa',
    constructor: '4. Constructor · Profesional',
    constructorRut: '4. Constructor · R.U.T.',
    constVia: '4. Constructor · Dirección',
    constNum: '4. Constructor · N°',
    constructorLocal: '4. Constructor · Local/Of/Depto',
    constComunaAuto: '4. Constructor · Comuna',
    constructorEmail: '4. Constructor · Correo',
    constructorTelFijo: '4. Constructor · Tel. Fijo',
    constructorTel: '4. Constructor · Celular',
    constructorPatente: '4. Constructor · Patente',
    f113_calculista: '4. Calculista · Nombre',
    f113_calculistaRut: '4. Calculista · R.U.T.',
    aumentoOcup: '6. Aumento Carga Ocupación',
    densidadOcup: '6. Densidad de Ocupación',
    descripcionObra: '6.1 Descripción de Obras',
    r61_0_tipo: '6.1 Obra 1 · Tipo',
    r61_0_piso: '6.1 Obra 1 · Piso',
    r61_0_sector: '6.1 Obra 1 · Sector',
    r61_1_tipo: '6.1 Obra 2 · Tipo',
    r61_1_piso: '6.1 Obra 2 · Piso',
    r61_1_sector: '6.1 Obra 2 · Sector',
    r61_2_tipo: '6.1 Obra 3 · Tipo',
    r61_2_piso: '6.1 Obra 3 · Piso',
    r61_2_sector: '6.1 Obra 3 · Sector',
    terrenoM2Str: '6.2 Superficie Predio (m²)',
    proteccionOtro: '6.3 Otra Protección',
    cesionDens: '6.5 Densidad Cesión',
    cesionPct: '6.5 % Cesión',
    f113_p1E: '6.1 Piso 1 · Existente (m²)',
    f113_p1A: '6.1 Piso 1 · Ampliación (m²)',
    f113_p2E: '6.1 Piso 2 · Existente (m²)',
    f113_p2A: '6.1 Piso 2 · Ampliación (m²)',
    f113_p3E: '6.1 Piso 3 · Existente (m²)',
    f113_p3A: '6.1 Piso 3 · Ampliación (m²)',
    f113_supOcupP1Str: '6.1 Ocupación 1° Piso (m²)',
    f113_clasif1: '6.2 Clasificación 1',
    f113_clasif1M2: '6.2 Clasif. 1 · m²',
    f113_clasif2: '6.2 Clasificación 2',
    f113_clasif2M2: '6.2 Clasif. 2 · m²',
    peTipoLeft: '7. Tipo Permiso Original',
    peTipoRight: '7. Tipo Permiso (cont.)',
    peTipoFull: '7. Tipo Permiso Original',
    peNum: '7. Permiso Original · N°',
    peDate: '7. Permiso Original · Fecha',
    rdTipo: '7. Recepción Definitiva',
    rdSupAuto: '7. Superficie Existente',
    notasEspeciales: 'Notas Especiales'
  };

  function getFormJumpSections(fid) {
    if (fid === '1-1.3') {
      return [
        { label: '1. Encabezado, Propiedad y C.I.P.', bind: 'comunaUpper', page: 1 },
        { label: '2. Declaración Jurada y C.B.R.', bind: 'cbrFojas', page: 1 },
        { label: '3. Datos del Propietario', bind: 'propietario', page: 1 },
        { label: '4. Profesionales Responsables', bind: 'arquitecto', page: 2 },
        { label: '6. Superficies y Clasificación', bind: 'f113_p1E', page: 2 },
        { label: '7. Permiso / Recepción Anterior', bind: 'peNum', page: 3 },
        { label: 'Notas Especiales (Pág. 4)', bind: 'notasEspeciales', page: 4 }
      ];
    }
    return [
      { label: '1. Encabezado, Propiedad y C.I.P.', bind: 'comunaUpper', page: 1 },
      { label: '2. Declaración Jurada y C.B.R.', bind: 'cbrFojas', page: 1 },
      { label: '3. Datos del Propietario', bind: 'propietario', page: 1 },
      { label: '4. Profesionales Responsables', bind: 'arquitecto', page: 2 },
      { label: '6. Descripción y Superficies', bind: 'descripcionObra', page: 2 },
      { label: '7. Permiso / Recepción Anterior', bind: 'peNum', page: 3 },
      { label: 'Notas Especiales (Pág. 4)', bind: 'notasEspeciales', page: 4 }
    ];
  }

  function updateTopExpIndicator() {
    const btn = document.getElementById('btn-top-expediente');
    const bridge = B();
    const st = bridge ? bridge.getState() : null;
    const pid = getActivePermitId();
    const prof = PERMIT_PROFILES[pid] || PERMIT_PROFILES['1-1.2'];
    const hasExp = Boolean(st && st.projectMeta && (st.projectMeta.expediente || pid !== 'free'));
    if (btn) {
      btn.classList.toggle('has-cip', hasExp);
      btn.title = `Expediente DOM · ${prof.fullLabel}`;
    }
  }

  function closeAllExpDropdowns(exceptWrap = null) {
    document.querySelectorAll('.exp-dd-wrap.open').forEach(w => {
      if (w !== exceptWrap) w.classList.remove('open');
    });
  }

  function pdfBoxStyle(rect, box = [0, 0, 595.2, 841.92]) {
    const [x1, y1, x2, y2] = rect;
    const [minX, minY, maxX, maxY] = box;
    const bw = maxX - minX, bh = maxY - minY;
    const left = ((x1 - minX) / bw) * 100;
    const top = ((maxY - y2) / bh) * 100;
    const width = ((x2 - x1) / bw) * 100;
    const height = ((y2 - y1) / bh) * 100;
    return `left:${left.toFixed(3)}%;top:${top.toFixed(3)}%;width:${width.toFixed(3)}%;height:${height.toFixed(3)}%;`;
  }

  const CHK_X_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2L10 10M10 2L2 10" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';

  function getInteractiveFieldValue(exp, m, bind) {
    const f = exp.form;
    const m113 = computeForm113Metrics(exp);
    const fmtM2 = (v) => (v > 0 ? fmtNum(v) : '');
    const addrProp = splitAddressViaNum(f.direccion);
    const addrOwner = splitAddressViaNum(f.propietarioDir || f.direccion);
    const addrArq = splitAddressViaNum(f.arquitectoDir || '');
    const addrConst = splitAddressViaNum(f.constructorDir || f.arquitectoDir || '');
    switch (bind) {
      case 'comunaUpper': return (f.comuna || '').toUpperCase();
      case 'propVia': return addrProp.via;
      case 'propNum': return addrProp.num;
      case 'propNumLocal': return addrProp.num + (f.deptoLocal ? ` (${f.deptoLocal})` : '');
      case 'ownerVia': return addrOwner.via;
      case 'ownerNum': return addrOwner.num;
      case 'arqVia': return addrArq.via;
      case 'arqNum': return addrArq.num;
      case 'constVia': return addrConst.via;
      case 'constNum': return addrConst.num;
      case 'constComunaAuto': return f.constructorComuna || f.arquitectoComuna || f.comuna || '';
      case 'declNombre': return f.repLegal || f.propietario || '';
      case 'declRut': return f.repLegal ? (f.repLegalRut || f.propietarioRut || '') : (f.propietarioRut || '');
      case 'cbrCiudadAuto': return f.cbrCiudad || f.comuna || '';
      case 'localidadAuto': return f.localidad || f.comuna || '';
      case 'arqComunaAuto': return f.arquitectoComuna || f.comuna || '';
      case 'aumentoOcup': return String(m.aumentoOcup);
      case 'densidadOcup': return m.densidadOcup > 0 ? fmtNum(m.densidadOcup, 1) : '0';
      case 'cesionDens': return (m.densidadOcup > 0 && m.densidadOcup <= 8000) ? fmtNum(m.densidadOcup, 1) : '';
      case 'cesionPct': return (m.densidadOcup > 0 && m.densidadOcup <= 8000) ? fmtNum(m.cesionPrelimPct, 2) : '';
      case 'terrenoM2Str': return f.terrenoM2 > 0 ? `${fmtNum(f.terrenoM2)} m²` : '';
      case 'rdSupAuto': return f.rdSup || (f.existM2 > 0 ? `${fmtNum(f.existM2)} m²` : (m113.totE > 0 ? `${fmtNum(m113.totE)} m²` : ''));
      case 'peTipoFull': return f.peTipo || 'Permiso de Edificación';
      case 'peTipoLeft': {
        const raw = String(f.peTipo || 'Permiso de Edificación').trim();
        const ws = raw.split(/\s+/).filter(Boolean);
        return (ws.length >= 2 && raw.length > 10) ? ws.slice(0, Math.ceil(ws.length / 2)).join(' ') : raw;
      }
      case 'peTipoRight': {
        const raw = String(f.peTipo || 'Permiso de Edificación').trim();
        const ws = raw.split(/\s+/).filter(Boolean);
        return (ws.length >= 2 && raw.length > 10) ? ws.slice(Math.ceil(ws.length / 2)).join(' ') : '';
      }
      case 'r61_0_tipo': return (f.tipoObrasRows?.[0]?.tipo) || '';
      case 'r61_0_piso': return (f.tipoObrasRows?.[0]?.piso) || '';
      case 'r61_0_sector': return (f.tipoObrasRows?.[0]?.sector) || '';
      case 'r61_1_tipo': return (f.tipoObrasRows?.[1]?.tipo) || '';
      case 'r61_1_piso': return (f.tipoObrasRows?.[1]?.piso) || '';
      case 'r61_1_sector': return (f.tipoObrasRows?.[1]?.sector) || '';
      case 'r61_2_tipo': return (f.tipoObrasRows?.[2]?.tipo) || '';
      case 'r61_2_piso': return (f.tipoObrasRows?.[2]?.piso) || '';
      case 'r61_2_sector': return (f.tipoObrasRows?.[2]?.sector) || '';
      case 'sec9_presup': return m.presupBase > 0 ? fmtClpNoSign(m.presupBase) : '';
      case 'sec9_sub': return m.presupBase > 0 ? fmtClpNoSign(m.subtotalDer) : '';
      case 'sec9_desc': return m.presupBase > 0 ? fmtClpNoSign(m.descRevisor) : '';
      case 'sec9_tot': return m.presupBase > 0 ? fmtClpNoSign(m.totalDer) : '';
      case 'sec9_cons': return m.presupBase > 0 ? fmtClpNoSign(m.consignado10) : '';
      // Form 1-1.3 surfaces & totals
      case 'f113_supOcupP1Str': return m113.supOcupP1 > 0 ? `${fmtNum(m113.supOcupP1)} m²` : '';
      case 'f113_p1E': return fmtM2(m113.p1E);
      case 'f113_p1A': return fmtM2(m113.p1A);
      case 'f113_p1T': return fmtM2(m113.p1T);
      case 'f113_p2E': return fmtM2(m113.p2E);
      case 'f113_p2A': return fmtM2(m113.p2A);
      case 'f113_p2T': return fmtM2(m113.p2T);
      case 'f113_p3E': return fmtM2(m113.p3E);
      case 'f113_p3A': return fmtM2(m113.p3A);
      case 'f113_p3T': return fmtM2(m113.p3T);
      case 'f113_totE': return fmtM2(m113.totE);
      case 'f113_totA': return fmtM2(m113.totA);
      case 'f113_totAll': return fmtM2(m113.totAll);
      default: return String(f[bind] ?? '');
    }
  }

  function applyInteractiveFieldEdit(exp, bind, value) {
    const f = exp.form;
    const rows61 = Array.isArray(f.tipoObrasRows) ? f.tipoObrasRows : (f.tipoObrasRows = [{ tipo: '', piso: '', sector: '' }, { tipo: '', piso: '', sector: '' }, { tipo: '', piso: '', sector: '' }]);
    while (rows61.length < 3) rows61.push({ tipo: '', piso: '', sector: '' });

    let pushesToModel = false;
    switch (bind) {
      case 'comunaUpper':
      case 'comuna': {
        f.comuna = value.trim();
        const infR = inferChileRegionFromComuna(f.comuna);
        if (infR) f.region = infR;
        pushesToModel = true;
        break;
      }
      case 'propVia': {
        const cur = splitAddressViaNum(f.direccion);
        f.direccion = [value.trim(), cur.num].filter(Boolean).join(' ');
        pushesToModel = true;
        break;
      }
      case 'propNum': {
        const cur = splitAddressViaNum(f.direccion);
        f.direccion = [cur.via, value.trim()].filter(Boolean).join(' ');
        pushesToModel = true;
        break;
      }
      case 'ownerVia': {
        const cur = splitAddressViaNum(f.propietarioDir || f.direccion);
        f.propietarioDir = [value.trim(), cur.num].filter(Boolean).join(' ');
        break;
      }
      case 'ownerNum': {
        const cur = splitAddressViaNum(f.propietarioDir || f.direccion);
        f.propietarioDir = [cur.via, value.trim()].filter(Boolean).join(' ');
        break;
      }
      case 'arqVia': {
        const cur = splitAddressViaNum(f.arquitectoDir || '');
        f.arquitectoDir = [value.trim(), cur.num].filter(Boolean).join(' ');
        break;
      }
      case 'arqNum': {
        const cur = splitAddressViaNum(f.arquitectoDir || '');
        f.arquitectoDir = [cur.via, value.trim()].filter(Boolean).join(' ');
        break;
      }
      case 'constVia': {
        const cur = splitAddressViaNum(f.constructorDir || '');
        f.constructorDir = [value.trim(), cur.num].filter(Boolean).join(' ');
        break;
      }
      case 'constNum': {
        const cur = splitAddressViaNum(f.constructorDir || '');
        f.constructorDir = [cur.via, value.trim()].filter(Boolean).join(' ');
        break;
      }
      case 'constComunaAuto':
        f.constructorComuna = value; break;
      case 'declNombre':
        if (f.repLegal) f.repLegal = value;
        else { f.propietario = value; pushesToModel = true; }
        break;
      case 'declRut':
        if (f.repLegal) f.repLegalRut = value;
        else { f.propietarioRut = value; pushesToModel = true; }
        break;
      case 'cbrCiudadAuto':
        f.cbrCiudad = value; pushesToModel = true; break;
      case 'localidadAuto':
        f.localidad = value; break;
      case 'arqComunaAuto':
        f.arquitectoComuna = value; break;
      case 'aumentoOcup': {
        const clean = value.replace(/[^0-9]/g, '');
        f.aumentoOcupOverride = clean === '' ? null : parseInt(clean, 10);
        break;
      }
      case 'terrenoM2Str': {
        const num = parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0;
        f.terrenoM2 = num;
        pushesToModel = true;
        break;
      }
      case 'rdSupAuto': {
        f.rdSup = value;
        const num = parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, ''));
        if (!Number.isNaN(num) && num >= 0) { f.existM2 = num; pushesToModel = true; }
        break;
      }
      case 'peTipoLeft':
      case 'peTipoRight': {
        const stage = document.getElementById('exp-pdf-stage');
        const lVal = stage?.querySelector('[data-bind="peTipoLeft"]')?.value || '';
        const rVal = stage?.querySelector('[data-bind="peTipoRight"]')?.value || '';
        f.peTipo = [lVal.trim(), rVal.trim()].filter(Boolean).join(' ');
        break;
      }
      case 'peTipoFull':
        f.peTipo = value;
        break;
      case 'f113_supOcupP1Str': {
        f.f113_supOcupP1 = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0);
        break;
      }
      case 'f113_p1E': f.f113_p1Exist = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0); break;
      case 'f113_p1A': f.f113_p1Amp = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0); break;
      case 'f113_p2E': f.f113_p2Exist = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0); break;
      case 'f113_p2A': f.f113_p2Amp = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0); break;
      case 'f113_p3E': f.f113_p3Exist = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0); break;
      case 'f113_p3A': f.f113_p3Amp = Math.max(0, parseFloat(String(value).replace(',', '.').replace(/[^0-9.]/g, '')) || 0); break;
      case 'r61_0_tipo': rows61[0].tipo = value; break;
      case 'r61_0_piso': rows61[0].piso = value; break;
      case 'r61_0_sector': rows61[0].sector = value; break;
      case 'r61_1_tipo': rows61[1].tipo = value; break;
      case 'r61_1_piso': rows61[1].piso = value; break;
      case 'r61_1_sector': rows61[1].sector = value; break;
      case 'r61_2_tipo': rows61[2].tipo = value; break;
      case 'r61_2_piso': rows61[2].piso = value; break;
      case 'r61_2_sector': rows61[2].sector = value; break;
      default:
        f[bind] = value;
        if (['region', 'rolSii', 'manzana', 'lote', 'poblacion', 'cipNum', 'cipFecha', 'propietario', 'propietarioRut', 'propietarioEmail', 'propietarioTel', 'arquitecto', 'arquitectoRut', 'arquitectoPatente', 'arquitectoEmail', 'arquitectoTel', 'constructor', 'constructorRut', 'cbrFojas', 'cbrNum', 'cbrAnio', 'peNum', 'peDate'].includes(bind)) {
          pushesToModel = true;
        }
        break;
    }
    return pushesToModel;
  }

  function buildInteractivePdfPagesHtml(exp, snap) {
    const f = exp.form;
    const m = computeForm112Metrics(exp);
    const ac = f.antChks || {};

    const syncMap = {
      comunaUpper: snap.hasCip ? 'CIP' : '',
      comuna: snap.hasCip ? 'CIP' : '',
      region: snap.hasCip ? 'CIP' : '',
      cipNum: snap.cipNum ? 'CIP' : '',
      cipFecha: snap.cipFecha ? 'CIP' : '',
      propVia: snap.direccion ? 'CIP' : '',
      propNum: snap.direccion ? 'CIP' : '',
      propNumLocal: snap.direccion ? 'CIP' : '',
      rolSii: snap.rolSii ? 'CIP' : '',
      manzana: snap.manzana ? 'CIP' : '',
      lote: snap.lote ? 'CIP' : '',
      poblacion: snap.poblacion ? 'CIP' : '',
      propietario: snap.propietario ? 'CIP / Escritura' : '',
      propietarioRut: snap.propietarioRut ? 'CIP / Escritura' : '',
      declNombre: snap.propietario ? 'CIP / Escritura' : '',
      declRut: snap.propietarioRut ? 'CIP / Escritura' : '',
      cbrFojas: snap.cbrFojas ? 'Escritura CBR' : '',
      cbrNum: snap.cbrNum ? 'Escritura CBR' : '',
      cbrAnio: snap.cbrAnio ? 'Escritura CBR' : '',
      cbrCiudadAuto: (snap.cbrCiudad || snap.comuna) ? 'Escritura CBR' : '',
      arquitecto: snap.arquitecto ? 'CIP' : '',
      arquitectoRut: snap.arquitectoRut ? 'CIP' : '',
      arquitectoPatente: snap.arquitectoPatente ? 'CIP' : '',
      arquitectoEmail: snap.arquitectoEmail ? 'CIP' : '',
      arquitectoTel: snap.arquitectoTel ? 'CIP' : '',
      aumentoOcup: snap.hasCocup ? 'COCUP (Art. 4.2.4)' : '',
      densidadOcup: (snap.hasCocup || m.densidadOcup > 0) ? 'Cálculo COCUP + CSUP' : '',
      cesionDens: m.densidadOcup > 0 ? 'Cálculo automático' : '',
      cesionPct: m.densidadOcup > 0 ? 'Cálculo automático' : '',
      terrenoM2Str: (snap.hasCsup || snap.terrenoM2 > 0) ? (snap.hasCsup ? 'CSUP' : 'CIP') : '',
      peNum: snap.peNum ? 'CIP / Documentos' : '',
      peDate: snap.peDate ? 'CIP / Documentos' : '',
      rdSupAuto: (snap.hasCsup || snap.hasHhh || snap.existM2 > 0) ? (snap.hasHhh ? 'HHH' : 'CSUP') : '',
      sec9_presup: m.presupBase > 0 ? 'Presupuesto' : '',
      sec9_sub: m.presupBase > 0 ? '1% Art. 130 LGUC' : '',
      sec9_desc: m.presupBase > 0 ? 'Revisor (-30%)' : '',
      sec9_tot: m.presupBase > 0 ? 'Cálculo Derechos' : '',
      sec9_cons: m.presupBase > 0 ? '10% al ingreso' : ''
    };

    const inp = (bind, rect, opts = {}) => {
      recordExpRectBind('1-1.2', rect, bind);
      const val = getInteractiveFieldValue(exp, m, bind);
      const src = Object.prototype.hasOwnProperty.call(syncMap, bind) ? syncMap[bind] : '';
      const cls = ['exp-f'];
      if (opts.bold) cls.push('bold');
      if (opts.center) cls.push('center');
      if (opts.right) cls.push('right');
      if (opts.sm) cls.push('sm');
      if (opts.lg) cls.push('lg');
      if (opts.calc) cls.push('is-calc');
      else if (src) cls.push('is-synced');
      const tip = src ? `Sincronizado automáticamente · ${src} (clic para editar)` : (opts.ph || 'Clic para escribir');
      const ro = opts.readonly ? 'readonly tabindex="-1"' : '';
      const stObj = resolveExpFieldStyle(exp, bind);
      const stCss = buildExpFieldInlineCss(stObj);
      const msAttr = Number(stObj.sizePt) > 0 ? ' data-manual-size="1"' : '';
      return `<input type="text" class="${cls.join(' ')}" data-bind="${bind}"${msAttr} style="${pdfBoxStyle(rect)}${stCss}" value="${escHtml(val)}" placeholder="${escHtml(opts.ph || '')}" title="${escHtml(tip)}" ${ro} />`;
    };

    const ta = (bind, rect, opts = {}) => {
      recordExpRectBind('1-1.2', rect, bind);
      const val = getInteractiveFieldValue(exp, m, bind);
      const cls = ['exp-f', 'ta'];
      const stCss = buildExpFieldInlineCss(resolveExpFieldStyle(exp, bind));
      return `<textarea class="${cls.join(' ')}" data-bind="${bind}" style="${pdfBoxStyle(rect)}${stCss}" placeholder="${escHtml(opts.ph || '')}" title="${escHtml(opts.ph || 'Clic para escribir')}">${escHtml(val)}</textarea>`;
    };

    const selRegion = (rect) => {
      recordExpRectBind('1-1.2', rect, 'region');
      const src = syncMap.region || '';
      const stCss = buildExpFieldInlineCss(resolveExpFieldStyle(exp, 'region'));
      if (_formViewMode === 'pdf') {
        return `<input type="text" class="exp-f bold" data-bind="region" style="${pdfBoxStyle(rect)}${stCss}" value="${escHtml(f.region || '')}" readonly tabindex="-1" />`;
      }
      const cls = ['exp-f', 'sel', 'bold'];
      if (src) cls.push('is-synced');
      return `<select class="${cls.join(' ')}" data-bind="region" style="${pdfBoxStyle(rect)}${stCss}" title="Región · Sincronizado con CIP">
        ${CHILE_REGIONS.map(r => `<option value="${escHtml(r)}" ${f.region === r ? 'selected' : ''}>${escHtml(r)}</option>`).join('')}
      </select>`;
    };

    const chk = (chkId, rect, checked, title, synced = false) => {
      const cls = ['exp-chk-hit'];
      if (checked) cls.push('checked');
      if (synced) cls.push('is-synced');
      return `<button type="button" class="${cls.join(' ')}" data-chk="${chkId}" style="${pdfBoxStyle(rect)}" title="${escHtml(title)}">${checked ? CHK_X_SVG : ''}</button>`;
    };

    // PAGE 1 OVERLAY
    const p1Fields = [
      inp('comunaUpper', [176.0, 707.0, 359.5, 725.5], { bold: true, center: true, lg: true, ph: 'COMUNA' }),
      inp('codigoRpi', [418.7, 695.8, 538.9, 707.5], { center: true, sm: true }),
      selRegion([175.3, 681.0, 415.0, 699.5]),
      inp('cipNum', [357.7, 641.7, 417.0, 653.5], { bold: true, center: true, sm: true }),
      inp('cipFecha', [479.0, 641.4, 538.9, 653.2], { center: true, sm: true }),
      // Sec 1
      inp('propVia', [56.9, 601.8, 236.9, 613.6], { bold: true }),
      inp('propNum', [238.7, 601.8, 297.1, 613.6], { bold: true, center: true }),
      inp('deptoLocal', [298.9, 601.8, 416.9, 613.6], { center: true }),
      inp('rolSii', [418.7, 601.8, 538.9, 613.6], { bold: true, center: true }),
      inp('manzana', [56.9, 575.4, 116.3, 587.2], { center: true, sm: true }),
      inp('lote', [118.1, 575.4, 176.6, 587.2], { center: true, sm: true }),
      inp('poblacion', [178.4, 575.4, 297.1, 587.2], { sm: true }),
      inp('localidadAuto', [298.9, 575.4, 416.9, 587.2], { sm: true }),
      inp('planoLoteo', [418.7, 575.4, 538.9, 587.2], { center: true, sm: true }),
      // Sec 2 Declaración Jurada
      inp('declNombre', [62.2, 549.0, 301.0, 560.2], { bold: true, sm: true }),
      inp('declRut', [409.2, 549.0, 488.2, 560.8], { center: true, sm: true }),
      inp('propVia', [60.3, 522.2, 302.3, 534.7], { sm: true }),
      inp('propNum', [323.4, 522.2, 390.6, 535.3], { center: true, sm: true }),
      inp('deptoLocal', [473.9, 522.9, 535.5, 534.7], { center: true, sm: true }),
      inp('rolSii', [131.2, 509.8, 187.8, 520.4], { center: true, sm: true }),
      inp('comuna', [260.0, 507.9, 403.6, 519.8], { sm: true }),
      inp('cbrFojas', [475.8, 507.9, 536.1, 520.4], { center: true, sm: true }),
      inp('cbrNum', [73.4, 496.7, 134.3, 507.5], { center: true, sm: true }),
      inp('cbrAnio', [177.3, 496.1, 237.6, 507.3], { center: true, sm: true }),
      inp('cbrCiudadAuto', [58.5, 482.4, 210.8, 493.6], { sm: true }),
      // Sec 3 Propietario
      inp('propietario', [56.9, 390.1, 297.1, 401.9], { bold: true }),
      inp('propietarioRut', [298.9, 390.1, 416.9, 401.9], { center: true }),
      inp('repLegal', [56.9, 363.7, 297.1, 375.5]),
      inp('repLegalRut', [298.9, 363.7, 416.9, 375.5], { center: true }),
      inp('ownerVia', [56.9, 337.3, 236.9, 349.1]),
      inp('ownerNum', [238.7, 337.3, 297.1, 349.1], { center: true }),
      inp('deptoLocal', [298.9, 337.3, 356.6, 349.1], { center: true, sm: true }),
      inp('localidad', [358.4, 337.3, 416.9, 349.1], { sm: true }),
      inp('comuna', [55.4, 310.8, 176.6, 323.8]),
      inp('propietarioEmail', [178.4, 311.2, 297.1, 322.7], { sm: true }),
      inp('propietarioTelFijo', [298.9, 311.2, 416.9, 322.7], { center: true, sm: true }),
      inp('propietarioTel', [418.7, 311.2, 538.9, 322.7], { center: true, sm: true }),
      // Sec 4 Arquitecto
      inp('empresaArq', [56.9, 163.2, 416.9, 175.0], { center: true }),
      inp('empresaArqRut', [418.7, 163.2, 538.9, 175.0], { center: true }),
      inp('arquitecto', [56.9, 136.8, 297.1, 148.6]),
      inp('arquitectoRut', [298.9, 136.8, 416.9, 148.6], { center: true }),
      inp('arqVia', [56.9, 110.4, 176.6, 122.2]),
      inp('arqNum', [178.4, 110.4, 236.9, 122.2], { center: true }),
      inp('arquitectoLocal', [238.7, 110.4, 297.1, 122.2], { center: true }),
      inp('arqComunaAuto', [298.9, 110.4, 416.9, 122.2]),
      inp('arquitectoEmail', [56.8, 85.2, 176.8, 95.9]),
      inp('arquitectoTelFijo', [178.3, 85.2, 297.2, 95.9], { center: true }),
      inp('arquitectoTel', [298.8, 85.2, 417.0, 95.9], { center: true }),
      inp('arquitectoPatente', [418.6, 84.4, 539.2, 97.4], { center: true })
    ].join('');

    // PAGE 2 OVERLAY
    const prot = f.proteccionOficial || 'no';
    const p2Fields = [
      inp('constructorEmpresa', [56.9, 755.3, 416.9, 767.0], { center: true }),
      inp('constructorEmpresaRut', [418.7, 755.3, 538.9, 767.0], { center: true }),
      inp('constructor', [56.9, 728.2, 297.1, 739.9]),
      inp('constructorRut', [298.9, 728.2, 416.9, 739.9], { center: true }),
      inp('constVia', [56.9, 701.8, 176.6, 713.5]),
      inp('constNum', [178.4, 701.8, 236.9, 713.5], { center: true }),
      inp('constructorLocal', [238.7, 701.8, 297.1, 713.5], { center: true }),
      inp('constComunaAuto', [298.9, 701.8, 416.9, 713.5]),
      inp('constructorEmail', [56.9, 675.4, 176.6, 687.1]),
      inp('constructorTelFijo', [178.4, 675.4, 297.1, 687.1], { center: true }),
      inp('constructorTel', [298.9, 675.4, 416.9, 687.1], { center: true }),
      inp('constructorPatente', [418.7, 675.4, 538.9, 687.1], { center: true }),
      chk('ito_si', [433.6, 659.1, 440.5, 666.5], Boolean(f.hasIto), 'Cuenta con ITO: SÍ'),
      chk('ito_no', [489.7, 659.1, 496.6, 666.5], !f.hasIto, 'Cuenta con ITO: NO'),
      chk('rev_no', [371.4, 496.9, 378.2, 504.4], !f.hasRevisor, 'Revisor Independiente: NO'),
      chk('rev_si', [371.4, 484.2, 378.2, 491.7], Boolean(f.hasRevisor), 'Revisor Independiente: SÍ (-30% derechos)'),
      // Sec 6
      chk('uso_todo', [246.7, 346.2, 253.6, 353.7], f.usoPublico === 'todo', 'Uso público: TODO'),
      chk('uso_parte', [306.4, 345.4, 313.2, 352.8], f.usoPublico === 'parte', 'Uso público: PARTE'),
      chk('uso_no', [375.4, 345.7, 382.2, 353.1], f.usoPublico === 'no', 'NO es edificio de uso público'),
      inp('aumentoOcup', [299.2, 316.4, 357.0, 338.1], { bold: true, center: true, lg: true }),
      inp('densidadOcup', [478.3, 316.4, 539.9, 336.9], { bold: true, center: true, calc: true, readonly: true }),
      // Sec 6.1
      ta('descripcionObra', [177.4, 249.2, 538.4, 303.9], { ph: 'Breve descripción de las obras...' }),
      inp('r61_0_tipo', [56.9, 203.0, 297.1, 214.8]),
      inp('r61_0_piso', [298.9, 203.0, 416.9, 214.8], { center: true }),
      inp('r61_0_sector', [418.7, 203.0, 538.9, 214.8], { center: true }),
      inp('r61_1_tipo', [56.9, 189.8, 297.1, 201.6]),
      inp('r61_1_piso', [298.9, 189.8, 416.9, 201.6], { center: true }),
      inp('r61_1_sector', [418.7, 189.8, 538.9, 201.6], { center: true }),
      inp('r61_2_tipo', [56.9, 176.6, 297.1, 188.4]),
      inp('r61_2_piso', [298.9, 176.6, 416.9, 188.4], { center: true }),
      inp('r61_2_sector', [418.7, 176.6, 538.9, 188.4], { center: true }),
      // Sec 6.2 & 6.3
      inp('terrenoM2Str', [356.8, 149.6, 416.9, 161.4], { bold: true, center: true }),
      chk('prot_no', [62.7, 127.2, 70.2, 134.6], prot === 'no', 'Sin protecciones oficiales'),
      chk('prot_si', [121.7, 126.4, 128.6, 133.9], prot !== 'no', 'Con protección oficial'),
      chk('prot_zch', [186.8, 125.9, 193.7, 133.3], prot === 'zch', 'ZCH · Zona Conservación Histórica'),
      chk('prot_ich', [249.7, 126.6, 256.6, 134.0], prot === 'ich', 'ICH · Inmueble Conservación Histórica'),
      chk('prot_zoit', [309.8, 126.6, 316.7, 134.0], prot === 'zoit', 'ZOIT'),
      chk('prot_otro', [376.0, 126.6, 382.8, 134.0], prot === 'otro', 'Otra protección oficial'),
      inp('proteccionOtro', [476.1, 123.8, 538.9, 135.6], { sm: true })
    ].join('');

    // PAGE 3 OVERLAY
    const p3Fields = [
      chk('ces_a', [63.9, 728.5, 70.7, 736.0], m.densidadOcup > 0 && m.densidadOcup <= 8000, 'Calculado automáticamente (Densidad ≤ 8.000 p/ha)', m.densidadOcup > 0),
      inp('cesionDens', [296.0, 723.8, 357.6, 737.4], { bold: true, center: true, calc: true, readonly: true }),
      inp('cesionPct', [416.7, 722.5, 478.9, 735.6], { bold: true, center: true, calc: true, readonly: true }),
      chk('ces_b', [62.8, 695.5, 69.6, 703.0], m.densidadOcup > 8000, 'Calculado automáticamente (Densidad > 8.000 p/ha)', m.densidadOcup > 8000),
      // Sec 7.1 Permiso Original
      inp('peTipoLeft', [56.9, 341.2, 116.3, 353.6], { center: true, sm: true }),
      inp('peTipoRight', [118.1, 341.2, 176.6, 353.6], { center: true, sm: true }),
      inp('peNum', [178.4, 341.2, 236.9, 353.6], { center: true }),
      inp('peDate', [238.7, 341.2, 297.1, 353.6], { center: true }),
      inp('rdTipo', [298.9, 341.2, 416.9, 353.6], { center: true, sm: true }),
      inp('rdSupAuto', [418.7, 341.2, 538.9, 353.6], { center: true }),
      // Sec 8 Antecedentes
      chk('ant_patentes', [123.1, 186.4, 130.0, 193.8], Boolean(ac.patentes), 'Patentes profesionales'),
      chk('ant_certRevIto', [123.1, 173.7, 130.0, 181.1], Boolean(ac.certRevIto || f.hasRevisor || f.hasIto), 'Certificados Revisor / ITO'),
      chk('ant_cip', [123.1, 160.0, 130.0, 167.4], Boolean(ac.cip), 'Fotocopia C.I.P. vigente'),
      chk('ant_infRev', [123.1, 147.3, 130.0, 154.7], Boolean(ac.infRev || f.hasRevisor), 'Informe Revisor Independiente'),
      chk('ant_declEettPresup', [123.1, 131.6, 130.0, 139.0], Boolean(ac.declEettPresup), 'Declaración Simple + EETT + Presupuesto'),
      chk('ant_imiv', [123.1, 111.6, 130.6, 120.3], Boolean(ac.imiv), 'Certificado IMIV en el SEIM'),
      chk('ant_avaluo', [123.1, 96.1, 130.0, 103.6], Boolean(ac.avaluo), 'Certificado de avalúo fiscal vigente')
    ].join('');

    // PAGE 4 OVERLAY
    const p4Fields = [
      chk('ant_croquis', [121.9, 764.8, 129.3, 772.2], ac.croquis !== false, 'Croquis a escala y planimetría'),
      inp('sec9_presup', [480.3, 568.7, 539.9, 580.0], { bold: true, right: true, calc: true, readonly: true }),
      inp('sec9_sub', [480.3, 555.5, 539.9, 567.2], { right: true, calc: true, readonly: true }),
      inp('sec9_desc', [480.3, 542.3, 539.9, 554.0], { right: true, calc: true, readonly: true }),
      inp('sec9_tot', [479.9, 529.1, 541.9, 540.8], { bold: true, right: true, calc: true, readonly: true }),
      inp('sec9_cons', [480.1, 512.9, 540.5, 527.2], { bold: true, right: true, calc: true, readonly: true }),
      ta('notasEspeciales', [55.4, 66.3, 539.2, 328.0], { ph: 'Notas (solo para situaciones especiales)...' })
    ].join('');

    // PAGE 5 OVERLAY (Comprobante de Ingreso)
    const p5Fields = [
      inp('comunaUpper', [237.7, 695.5, 357.8, 708.4], { bold: true, center: true }),
      inp('propVia', [38.3, 616.9, 417.0, 626.9], { bold: true }),
      inp('propNumLocal', [418.6, 616.9, 539.0, 626.9], { bold: true, center: true, readonly: true })
    ].join('');

    const pagesHtml = [p1Fields, p2Fields, p3Fields, p4Fields, p5Fields].map((fieldsHtml, i) => {
      const rel = `./plantillas/f112_p${i + 1}.png`;
      const src = _tplBlobUrlMap.get(rel) || rel;
      return `
      <div class="exp-pdf-page" id="exp-p${i + 1}" data-page="${i + 1}">
        <img class="exp-pdf-bg" src="${src}" data-tplsrc="${rel}" alt="Formulario 1-1.2 Página ${i + 1}" draggable="false" />
        <span class="exp-page-chip">${i + 1} / 5</span>
        <div class="exp-pdf-overlay">${fieldsHtml}</div>
        <div class="exp-img-layer" data-imglayer="${i + 1}">${buildFormPageImagesHtml(exp, '1-1.2', i + 1)}</div>
      </div>
    `;
    }).join('');

    return `
      <div class="exp-sync-legend">
        <span><i style="background:rgba(48,209,88,0.65);"></i>Sincronizado con el plano (sólo en pantalla)</span>
        <span><i style="background:rgba(10,132,255,0.65);"></i>Calculado automático</span>
        <span>Haz clic en cualquier casilla para editar</span>
      </div>
      ${pagesHtml}
    `;
  }

  function buildInteractivePdfPages113Html(exp, snap) {
    const f = exp.form;
    const m112 = computeForm112Metrics(exp);
    const m = computeForm113Metrics(exp);
    const ant = f.f113_ant || {};
    const box = PERMIT_PROFILES['1-1.3'].box;

    const syncMap = {
      comunaUpper: snap.hasCip ? 'CIP' : '',
      comuna: snap.hasCip ? 'CIP' : '',
      region: snap.hasCip ? 'CIP' : '',
      cipNum: snap.cipNum ? 'CIP' : '',
      cipFecha: snap.cipFecha ? 'CIP' : '',
      propVia: snap.direccion ? 'CIP' : '',
      propNum: snap.direccion ? 'CIP' : '',
      propNumLocal: snap.direccion ? 'CIP' : '',
      rolSii: snap.rolSii ? 'CIP' : '',
      manzana: snap.manzana ? 'CIP' : '',
      lote: snap.lote ? 'CIP' : '',
      poblacion: snap.poblacion ? 'CIP' : '',
      propietario: snap.propietario ? 'CIP / Escritura' : '',
      propietarioRut: snap.propietarioRut ? 'CIP / Escritura' : '',
      declNombre: snap.propietario ? 'CIP / Escritura' : '',
      declRut: snap.propietarioRut ? 'CIP / Escritura' : '',
      cbrFojas: snap.cbrFojas ? 'Escritura CBR' : '',
      cbrNum: snap.cbrNum ? 'Escritura CBR' : '',
      cbrAnio: snap.cbrAnio ? 'Escritura CBR' : '',
      cbrCiudadAuto: (snap.cbrCiudad || snap.comuna) ? 'Escritura CBR' : '',
      arquitecto: snap.arquitecto ? 'CIP' : '',
      arquitectoRut: snap.arquitectoRut ? 'CIP' : '',
      arquitectoPatente: snap.arquitectoPatente ? 'CIP' : '',
      arquitectoEmail: snap.arquitectoEmail ? 'CIP' : '',
      arquitectoTel: snap.arquitectoTel ? 'CIP' : '',
      aumentoOcup: snap.hasCocup ? 'COCUP (Art. 4.2.4)' : '',
      terrenoM2Str: (snap.hasPredio || snap.hasCsup || snap.terrenoM2 > 0) ? (snap.hasPredio ? 'Predio' : (snap.hasCsup ? 'CSUP' : 'CIP')) : '',
      f113_supOcupP1Str: (snap.hasAaa || snap.hasCsup) ? (snap.hasAaa ? 'AAA / HHH' : 'CSUP') : '',
      f113_p1E: (snap.hasCsup || snap.hasHhh) ? (snap.hasHhh ? 'HHH' : 'CSUP') : '',
      f113_p1A: (snap.hasAaa || snap.hasCsup) ? (snap.hasAaa ? 'AAA' : 'CSUP') : '',
      f113_p2A: (snap.hasAaa || snap.hasCsup) ? (snap.hasAaa ? 'AAA' : 'CSUP') : '',
      f113_p3A: (snap.hasAaa || snap.hasCsup) ? (snap.hasAaa ? 'AAA' : 'CSUP') : '',
      peNum: snap.peNum ? 'CIP / Documentos' : '',
      peDate: snap.peDate ? 'CIP / Documentos' : '',
      rdSupAuto: (snap.hasCsup || snap.hasHhh || snap.existM2 > 0) ? (snap.hasHhh ? 'HHH' : 'CSUP') : ''
    };

    const inp = (bind, rect, opts = {}) => {
      recordExpRectBind('1-1.3', rect, bind);
      const val = getInteractiveFieldValue(exp, m112, bind);
      const src = Object.prototype.hasOwnProperty.call(syncMap, bind) ? syncMap[bind] : '';
      const cls = ['exp-f'];
      if (opts.bold) cls.push('bold');
      if (opts.center) cls.push('center');
      if (opts.right) cls.push('right');
      if (opts.sm) cls.push('sm');
      if (opts.lg) cls.push('lg');
      if (opts.calc) cls.push('is-calc');
      else if (src) cls.push('is-synced');
      const tip = src ? `Sincronizado automáticamente · ${src} (clic para editar)` : (opts.ph || 'Clic para escribir');
      const ro = opts.readonly ? 'readonly tabindex="-1"' : '';
      const stObj = resolveExpFieldStyle(exp, bind);
      const stCss = buildExpFieldInlineCss(stObj);
      const msAttr = Number(stObj.sizePt) > 0 ? ' data-manual-size="1"' : '';
      return `<input type="text" class="${cls.join(' ')}" data-bind="${bind}"${msAttr} style="${pdfBoxStyle(rect, box)}${stCss}" value="${escHtml(val)}" placeholder="${escHtml(opts.ph || '')}" title="${escHtml(tip)}" ${ro} />`;
    };

    const ta = (bind, rect, opts = {}) => {
      recordExpRectBind('1-1.3', rect, bind);
      const val = getInteractiveFieldValue(exp, m112, bind);
      const stCss = buildExpFieldInlineCss(resolveExpFieldStyle(exp, bind));
      return `<textarea class="exp-f ta" data-bind="${bind}" style="${pdfBoxStyle(rect, box)}${stCss}" placeholder="${escHtml(opts.ph || '')}" title="${escHtml(opts.ph || 'Clic para escribir')}">${escHtml(val)}</textarea>`;
    };

    const selRegion = (rect) => {
      recordExpRectBind('1-1.3', rect, 'region');
      const stCss = buildExpFieldInlineCss(resolveExpFieldStyle(exp, 'region'));
      if (_formViewMode === 'pdf') {
        return `<input type="text" class="exp-f bold" data-bind="region" style="${pdfBoxStyle(rect, box)}${stCss}" value="${escHtml(f.region || '')}" readonly tabindex="-1" />`;
      }
      const cls = ['exp-f', 'sel', 'bold'];
      if (syncMap.region) cls.push('is-synced');
      return `<select class="${cls.join(' ')}" data-bind="region" style="${pdfBoxStyle(rect, box)}${stCss}" title="Región · Sincronizado con CIP">
        ${CHILE_REGIONS.map(r => `<option value="${escHtml(r)}" ${f.region === r ? 'selected' : ''}>${escHtml(r)}</option>`).join('')}
      </select>`;
    };

    // Centered crisp square checkbox (authentic MINVU boxed square)
    const chk = (chkId, rect, checked, title) => {
      const [x1, y1, x2, y2] = rect;
      const w = x2 - x1, h = y2 - y1;
      const side = Math.min(w, h, 10.5);
      const bx = x1 + (w - side) * 0.5;
      const by = y1 + (h - side) * 0.5;
      const cls = ['exp-chk-hit', 'boxed'];
      if (checked) cls.push('checked');
      return `<button type="button" class="${cls.join(' ')}" data-chk="${chkId}" style="${pdfBoxStyle([bx, by, bx + side, by + side], box)}" title="${escHtml(title)}">${checked ? CHK_X_SVG : ''}</button>`;
    };

    // PAGE 1
    const p1Fields = [
      inp('comunaUpper', [164.8, 690.4, 329.8, 706.5], { bold: true, center: true, lg: true, ph: 'COMUNA' }),
      selRegion([165.4, 665.5, 330.4, 683.5]),
      chk('f113_alt', [156.9, 612.5, 171.4, 625.8], Boolean(f.f113_alt), 'Tramita conjuntamente: ALTERACIÓN'),
      chk('f113_demo', [308.1, 612.3, 323.1, 624.6], Boolean(f.f113_demo), 'Tramita conjuntamente: DEMOLICIÓN'),
      inp('cipNum', [329.1, 579.7, 383.5, 591.7], { bold: true, center: true, sm: true }),
      inp('cipFecha', [439.0, 579.4, 496.1, 591.7], { center: true, sm: true }),
      // Sec 1 Propiedad
      inp('propVia', [54.1, 543.7, 219.9, 556.6], { bold: true }),
      inp('propNum', [219.1, 543.7, 274.2, 555.9], { bold: true, center: true }),
      inp('deptoLocal', [274.7, 543.7, 384.8, 555.9], { center: true }),
      inp('rolSii', [384.0, 544.4, 494.8, 555.9], { bold: true, center: true }),
      inp('manzana', [54.1, 521.5, 110.5, 532.4], { center: true, sm: true }),
      inp('lote', [110.4, 520.8, 164.2, 532.4], { center: true, sm: true }),
      inp('poblacion', [164.8, 521.5, 274.8, 533.0], { sm: true }),
      inp('localidadAuto', [273.4, 520.8, 384.8, 532.4], { sm: true }),
      inp('planoLoteo', [383.4, 520.8, 494.8, 533.7], { center: true, sm: true }),
      // Sec 2 Declaración Jurada
      inp('declNombre', [54.1, 496.0, 274.8, 509.4], { bold: true, sm: true }),
      inp('declRut', [373.6, 496.6, 460.1, 508.8], { center: true, sm: true }),
      inp('propVia', [54.1, 469.8, 274.2, 482.6], { sm: true }),
      inp('propNum', [285.2, 470.4, 329.8, 483.9], { center: true, sm: true }),
      inp('deptoLocal', [396.5, 469.8, 496.1, 483.9], { center: true, sm: true }),
      inp('rolSii', [122.9, 458.6, 164.9, 470.2], { center: true, sm: true }),
      inp('comuna', [230.2, 459.3, 384.1, 470.8], { sm: true }),
      inp('cbrFojas', [439.0, 458.6, 495.0, 470.2], { center: true, sm: true }),
      inp('cbrNum', [64.0, 446.9, 109.2, 459.7], { center: true, sm: true }),
      inp('cbrAnio', [164.1, 447.5, 217.9, 458.4], { center: true, sm: true }),
      inp('cbrCiudadAuto', [54.1, 435.7, 165.5, 447.9], { sm: true }),
      // Declaración Estructura
      chk('f113_est_si', [389.9, 351.5, 402.5, 365.4], f.f113_estCap6 !== false, 'Conforme a Cap. 6 Tít. 5 OGUC: SÍ'),
      chk('f113_est_no', [444.9, 351.5, 459.2, 365.4], f.f113_estCap6 === false, 'Conforme a Cap. 6 Tít. 5 OGUC: NO'),
      // Sec 3 Propietario
      inp('propietario', [53.5, 289.8, 274.8, 301.3], { bold: true }),
      inp('propietarioRut', [274.7, 288.5, 384.1, 300.6], { center: true }),
      inp('repLegal', [54.1, 264.9, 274.2, 277.1]),
      inp('repLegalRut', [274.7, 264.9, 384.1, 277.1], { center: true }),
      inp('ownerVia', [54.1, 240.7, 219.9, 252.9]),
      inp('ownerNum', [219.7, 240.7, 274.2, 253.5], { center: true }),
      inp('deptoLocal', [274.7, 241.3, 329.2, 253.5], { center: true, sm: true }),
      inp('localidad', [328.4, 242.0, 384.8, 252.9], { sm: true }),
      inp('comuna', [54.1, 217.1, 164.2, 229.3]),
      inp('propietarioEmail', [164.1, 217.1, 274.8, 230.6], { sm: true }),
      inp('propietarioTelFijo', [273.4, 217.8, 383.5, 230.0], { center: true, sm: true }),
      inp('propietarioTel', [383.4, 217.8, 494.8, 230.0], { center: true, sm: true }),
      // Sec 4 Empresa
      inp('empresaArq', [54.1, 80.3, 383.5, 92.5], { center: true }),
      inp('empresaArqRut', [384.0, 80.3, 495.4, 92.5], { center: true })
    ].join('');

    // PAGE 2
    const tAmp = f.f113_tipoAmp || 'vivienda_social';
    const p2Fields = [
      inp('arquitecto', [54.1, 715.2, 275.5, 732.6]),
      inp('arquitectoRut', [275.4, 715.2, 384.1, 732.6], { center: true }),
      inp('arqVia', [54.1, 674.6, 164.9, 686.8]),
      inp('arqNum', [164.1, 674.6, 219.9, 686.2], { center: true }),
      inp('arquitectoLocal', [218.4, 675.3, 274.8, 686.2], { center: true }),
      inp('arqComunaAuto', [274.1, 675.3, 384.1, 686.8]),
      inp('arquitectoEmail', [54.1, 650.4, 164.9, 662.0], { sm: true }),
      inp('arquitectoTelFijo', [164.1, 650.4, 275.5, 662.6], { center: true }),
      inp('arquitectoTel', [275.4, 650.4, 384.8, 662.0], { center: true }),
      inp('arquitectoPatente', [384.7, 651.1, 495.4, 662.6], { center: true }),
      inp('f113_calculista', [53.5, 622.3, 384.1, 633.8]),
      inp('f113_calculistaRut', [382.7, 621.6, 495.4, 633.8], { center: true }),
      inp('constructorEmpresa', [54.1, 511.0, 384.8, 522.5], { center: true }),
      inp('constructorEmpresaRut', [384.7, 511.0, 496.1, 522.5], { center: true }),
      inp('constructor', [53.5, 486.8, 274.8, 498.3]),
      inp('constructorRut', [274.7, 486.8, 383.5, 499.0], { center: true }),
      inp('constVia', [54.1, 463.9, 164.9, 475.4]),
      inp('constNum', [164.1, 463.9, 220.5, 475.4], { center: true }),
      inp('constructorLocal', [219.7, 463.2, 274.8, 475.4], { center: true }),
      inp('constComunaAuto', [274.7, 463.2, 383.5, 474.8]),
      inp('constructorEmail', [54.1, 439.7, 164.9, 451.2], { sm: true }),
      inp('constructorTelFijo', [163.5, 439.7, 274.8, 451.2], { center: true }),
      inp('constructorTel', [274.7, 439.7, 384.1, 451.8], { center: true }),
      inp('constructorPatente', [384.0, 439.0, 494.8, 452.5], { center: true }),
      // Sec 5 Revisores
      chk('rev_no', [340.2, 416.7, 354.3, 425.2], !f.hasRevisor, 'Revisor Independiente: NO'),
      chk('rev_si', [339.5, 404.4, 354.3, 413.9], Boolean(f.hasRevisor), 'Revisor Independiente: SÍ'),
      chk('f113_revc_no', [331.7, 289.2, 345.8, 297.6], !f.f113_hasRevCalc, 'Revisor Cálculo Estructural: NO'),
      chk('f113_revc_si', [331.7, 277.4, 345.8, 286.3], Boolean(f.f113_hasRevCalc), 'Revisor Cálculo Estructural: SÍ'),
      // Sec 6 Tipo Ampliación
      chk('f113_t_vs', [61.3, 118.4, 76.5, 130.4], tAmp === 'vivienda_social', 'Ampliación de Vivienda Social'),
      chk('f113_t_is', [282.6, 119.1, 297.6, 130.4], tAmp === 'infra_sanitaria', 'Ampliación de Infraestructura Sanitaria'),
      chk('f113_t_vp', [62.0, 100.7, 76.3, 113.4], tAmp === 'vivienda_progresiva', 'Ampliación de Vivienda Progresiva'),
      chk('f113_t_520', [281.9, 100.7, 296.8, 113.4], tAmp === 'hasta_520uf', 'Ampliación de Vivienda hasta 520 UF')
    ].join('');

    // PAGE 3
    const p3Fields = [
      inp('aumentoOcup', [438.4, 737.5, 496.1, 749.7], { bold: true, center: true }),
      inp('f113_supOcupP1Str', [329.1, 702.1, 384.1, 714.3], { bold: true, center: true }),
      inp('terrenoM2Str', [328.4, 685.8, 383.5, 696.6], { bold: true, center: true }),
      // Table 6.1
      inp('f113_p1E', [164.1, 649.8, 274.2, 662.0], { center: true }),
      inp('f113_p1A', [274.7, 649.8, 383.5, 661.3], { center: true }),
      inp('f113_p1T', [384.0, 649.1, 495.4, 661.3], { bold: true, center: true, calc: true, readonly: true }),
      inp('f113_p2E', [164.8, 638.0, 274.2, 649.5], { center: true }),
      inp('f113_p2A', [273.4, 637.3, 383.5, 649.5], { center: true }),
      inp('f113_p2T', [383.4, 637.3, 495.4, 649.5], { bold: true, center: true, calc: true, readonly: true }),
      inp('f113_p3E', [164.8, 626.2, 274.8, 637.7], { center: true }),
      inp('f113_p3A', [272.8, 625.6, 384.1, 638.4], { center: true }),
      inp('f113_p3T', [384.0, 626.9, 494.8, 638.4], { bold: true, center: true, calc: true, readonly: true }),
      inp('f113_totE', [164.1, 613.8, 274.2, 626.0], { bold: true, center: true, calc: true, readonly: true }),
      inp('f113_totA', [274.1, 613.8, 384.1, 627.3], { bold: true, center: true, calc: true, readonly: true }),
      inp('f113_totAll', [384.0, 614.4, 494.8, 627.3], { bold: true, center: true, calc: true, readonly: true }),
      // Sec 6.2 Normas
      chk('f113_nres_no', [338.9, 592.2, 351.5, 600.9], f.f113_normRes === 'no', 'Uso Residencial: NO'),
      chk('f113_nres_si', [392.5, 592.2, 405.4, 600.9], f.f113_normRes !== 'no', 'Uso Residencial: SÍ'),
      chk('f113_nrie_no', [338.9, 580.5, 351.5, 589.6], (f.f113_normRiesgo || 'no') === 'no', 'Área Riesgo: NO'),
      chk('f113_nrie_si', [392.5, 579.2, 405.4, 589.6], f.f113_normRiesgo === 'si', 'Área Riesgo: SÍ'),
      chk('f113_nrie_pa', [444.3, 580.5, 459.2, 589.6], f.f113_normRiesgo === 'parcial', 'Área Riesgo: PARCIAL'),
      chk('f113_npro_no', [338.9, 568.7, 351.5, 578.3], (f.f113_normProt || 'no') === 'no', 'Área Protección: NO'),
      chk('f113_npro_si', [392.5, 568.0, 405.4, 578.3], f.f113_normProt === 'si', 'Área Protección: SÍ'),
      chk('f113_npro_pa', [444.3, 568.7, 459.2, 578.3], f.f113_normProt === 'parcial', 'Área Protección: PARCIAL'),
      chk('f113_nuti_no', [338.9, 556.2, 351.5, 566.9], (f.f113_normUtil || 'no') === 'no', 'Utilidad Pública: NO'),
      chk('f113_nuti_si', [392.5, 556.2, 405.4, 566.9], f.f113_normUtil === 'si', 'Utilidad Pública: SÍ'),
      chk('f113_nuti_pa', [444.3, 555.6, 459.2, 566.3], f.f113_normUtil === 'parcial', 'Utilidad Pública: PARCIAL'),
      // Sec 6.3 Declaraciones
      chk('f113_cond_si', [392.5, 532.7, 405.4, 541.4], Boolean(f.f113_condominio), 'Condominio Ley 21.442: SÍ'),
      chk('f113_cond_no', [444.3, 532.0, 459.2, 541.4], !f.f113_condominio, 'Condominio Ley 21.442: NO'),
      chk('f113_dfl2_si', [392.5, 520.2, 405.4, 530.1], f.f113_dfl2 !== false, 'Mantiene Vivienda Económica ≤ 140 m² DFL-2: SÍ'),
      chk('f113_dfl2_no', [443.6, 520.9, 459.0, 530.1], f.f113_dfl2 === false, 'Mantiene Vivienda Económica ≤ 140 m² DFL-2: NO'),
      // Sec 6.4 Clasificación
      inp('f113_clasif1', [53.5, 471.1, 109.9, 483.3], { center: true, sm: true }),
      inp('f113_clasif1M2', [109.1, 471.1, 164.2, 482.6], { center: true, sm: true }),
      inp('f113_clasif2', [219.1, 469.8, 275.5, 482.6], { center: true, sm: true }),
      inp('f113_clasif2M2', [274.7, 469.8, 329.2, 483.3], { center: true, sm: true }),
      // Sec 7.1 Permiso Original
      inp('peTipoFull', [53.5, 423.3, 164.9, 434.8], { sm: true }),
      inp('peNum', [164.8, 423.3, 220.5, 434.8], { center: true }),
      inp('peDate', [220.4, 424.0, 275.5, 434.8], { center: true }),
      inp('rdTipo', [274.7, 423.3, 383.5, 434.8], { center: true, sm: true }),
      inp('rdSupAuto', [383.4, 423.3, 496.1, 435.5], { center: true }),
      // Sec 9 Antecedentes
      chk('f113_ant_patentes', [70.0, 239.8, 85.0, 249.4], Boolean(ant.patentes), 'Patentes profesionales'),
      chk('f113_ant_certRevIto', [70.0, 223.9, 85.0, 235.3], Boolean(ant.certRevIto || f.hasRevisor), 'Certificados Revisor / ITO'),
      chk('f113_ant_cip', [70.0, 209.8, 85.0, 221.1], Boolean(ant.cip), 'Fotocopia C.I.P. vigente'),
      chk('f113_ant_infRev', [70.0, 198.4, 85.0, 206.9], Boolean(ant.infRev || f.hasRevisor), 'Informe Revisor Independiente'),
      chk('f113_ant_infRevCalc', [70.9, 186.8, 85.0, 195.6], Boolean(ant.infRevCalc || f.f113_hasRevCalc), 'Informe Revisor Cálculo Estructural'),
      chk('f113_ant_infProf', [70.9, 170.1, 85.0, 181.4], Boolean(ant.infProf), 'Informe Profesional Competente (Art. 5.1.4 N°2)'),
      chk('f113_ant_demo', [70.9, 155.9, 85.0, 164.4], Boolean(ant.demo || f.f113_demo), 'Solicitud de demolición'),
      chk('f113_ant_croquis', [70.9, 121.9, 85.0, 130.4], Boolean(ant.croquis), 'Croquis de ubicación / emplazamiento'),
      chk('f113_ant_planos150', [70.6, 104.9, 85.0, 116.2], Boolean(ant.planos150), 'Planos escala 1:50 con planta, elevaciones y cuadro de superficies'),
      chk('f113_ant_eettRes', [69.9, 90.7, 85.0, 99.2], Boolean(ant.eettRes), 'Especificaciones Técnicas resumidas')
    ].join('');

    // PAGE 4 (Notas + Comprobante de Ingreso)
    const p4Fields = [
      ta('notasEspeciales', [54.1, 266.2, 495.4, 420.0], { ph: 'Notas (solo para situaciones especiales)...' }),
      inp('comunaUpper', [194.9, 161.5, 344.9, 178.9], { bold: true, center: true }),
      inp('propVia', [37.1, 102.6, 384.1, 111.5], { bold: true }),
      inp('propNumLocal', [384.0, 101.9, 495.4, 111.5], { bold: true, center: true, readonly: true })
    ].join('');

    const pagesHtml = [p1Fields, p2Fields, p3Fields, p4Fields].map((fieldsHtml, i) => {
      const rel = `./plantillas/f113_p${i + 1}.png`;
      const src = _tplBlobUrlMap.get(rel) || rel;
      return `
      <div class="exp-pdf-page" id="exp-p${i + 1}" data-page="${i + 1}" style="aspect-ratio:612/792;">
        <img class="exp-pdf-bg" src="${src}" data-tplsrc="${rel}" alt="Formulario 1-1.3 Página ${i + 1}" draggable="false" />
        <span class="exp-page-chip">${i + 1} / 4</span>
        <div class="exp-pdf-overlay">${fieldsHtml}</div>
        <div class="exp-img-layer" data-imglayer="${i + 1}">${buildFormPageImagesHtml(exp, '1-1.3', i + 1)}</div>
      </div>
    `;
    }).join('');

    return `
      <div class="exp-sync-legend">
        <span><i style="background:rgba(48,209,88,0.65);"></i>Sincronizado con el plano (sólo en pantalla)</span>
        <span><i style="background:rgba(10,132,255,0.65);"></i>Suma automática</span>
        <span>${m.exceeds140 ? '<b style="color:#f87171;">⚠ Supera 140 m² (Art. 6.1.11)</b>' : 'Haz clic en cualquier casilla para editar'}</span>
      </div>
      ${pagesHtml}
    `;
  }

  function patchInteractivePdfValues(flashChanged = false, skipEl = null) {
    const stage = document.getElementById('exp-pdf-stage');
    const exp = ensureExpedienteState();
    if (!stage || !exp) return;
    const m = computeForm112Metrics(exp);
    const f = exp.form;
    const ac = f.antChks || {};
    const ant113 = f.f113_ant || {};

    stage.querySelectorAll('[data-bind]').forEach(el => {
      if (el === skipEl) return;
      const bind = el.dataset.bind;
      const nextVal = getInteractiveFieldValue(exp, m, bind);
      if (el.value !== nextVal) {
        el.value = nextVal;
        autoFitExpInputEl(el);
        if (flashChanged) {
          el.classList.remove('just-updated');
          void el.offsetWidth;
          el.classList.add('just-updated');
        }
      }
    });

    // Update dynamic checkboxes for both Form 1-1.2 and Form 1-1.3
    const prot = f.proteccionOficial || 'no';
    const tAmp = f.f113_tipoAmp || 'vivienda_social';
    const chkStates = {
      // 1-1.2
      ito_si: Boolean(f.hasIto),
      ito_no: !f.hasIto,
      rev_no: !f.hasRevisor,
      rev_si: Boolean(f.hasRevisor),
      uso_todo: f.usoPublico === 'todo',
      uso_parte: f.usoPublico === 'parte',
      uso_no: f.usoPublico === 'no',
      prot_no: prot === 'no',
      prot_si: prot !== 'no',
      prot_zch: prot === 'zch',
      prot_ich: prot === 'ich',
      prot_zoit: prot === 'zoit',
      prot_otro: prot === 'otro',
      ces_a: m.densidadOcup > 0 && m.densidadOcup <= 8000,
      ces_b: m.densidadOcup > 8000,
      ant_patentes: Boolean(ac.patentes),
      ant_certRevIto: Boolean(ac.certRevIto || f.hasRevisor || f.hasIto),
      ant_cip: Boolean(ac.cip),
      ant_infRev: Boolean(ac.infRev || f.hasRevisor),
      ant_declEettPresup: Boolean(ac.declEettPresup),
      ant_imiv: Boolean(ac.imiv),
      ant_avaluo: Boolean(ac.avaluo),
      ant_croquis: ac.croquis !== false,
      // 1-1.3
      f113_alt: Boolean(f.f113_alt),
      f113_demo: Boolean(f.f113_demo),
      f113_est_si: f.f113_estCap6 !== false,
      f113_est_no: f.f113_estCap6 === false,
      f113_revc_no: !f.f113_hasRevCalc,
      f113_revc_si: Boolean(f.f113_hasRevCalc),
      f113_t_vs: tAmp === 'vivienda_social',
      f113_t_is: tAmp === 'infra_sanitaria',
      f113_t_vp: tAmp === 'vivienda_progresiva',
      f113_t_520: tAmp === 'hasta_520uf',
      f113_nres_no: f.f113_normRes === 'no',
      f113_nres_si: f.f113_normRes !== 'no',
      f113_nrie_no: (f.f113_normRiesgo || 'no') === 'no',
      f113_nrie_si: f.f113_normRiesgo === 'si',
      f113_nrie_pa: f.f113_normRiesgo === 'parcial',
      f113_npro_no: (f.f113_normProt || 'no') === 'no',
      f113_npro_si: f.f113_normProt === 'si',
      f113_npro_pa: f.f113_normProt === 'parcial',
      f113_nuti_no: (f.f113_normUtil || 'no') === 'no',
      f113_nuti_si: f.f113_normUtil === 'si',
      f113_nuti_pa: f.f113_normUtil === 'parcial',
      f113_cond_si: Boolean(f.f113_condominio),
      f113_cond_no: !f.f113_condominio,
      f113_dfl2_si: f.f113_dfl2 !== false,
      f113_dfl2_no: f.f113_dfl2 === false,
      f113_ant_patentes: Boolean(ant113.patentes),
      f113_ant_certRevIto: Boolean(ant113.certRevIto || f.hasRevisor),
      f113_ant_cip: Boolean(ant113.cip),
      f113_ant_infRev: Boolean(ant113.infRev || f.hasRevisor),
      f113_ant_infRevCalc: Boolean(ant113.infRevCalc || f.f113_hasRevCalc),
      f113_ant_infProf: Boolean(ant113.infProf),
      f113_ant_demo: Boolean(ant113.demo || f.f113_demo),
      f113_ant_croquis: Boolean(ant113.croquis),
      f113_ant_planos150: Boolean(ant113.planos150),
      f113_ant_eettRes: Boolean(ant113.eettRes)
    };
    stage.querySelectorAll('[data-chk]').forEach(btn => {
      const on = Boolean(chkStates[btn.dataset.chk]);
      btn.classList.toggle('checked', on);
      btn.innerHTML = on ? CHK_X_SVG : '';
    });
  }

  async function refreshEmbeddedPdfPreview() {
    const frame = document.getElementById('exp-real-pdf-frame');
    if (!frame) return;
    try {
      const blob = await generateOfficialForm112PdfBlob();
      if (!blob) return;
      if (_previewBlobUrl) URL.revokeObjectURL(_previewBlobUrl);
      _previewBlobUrl = URL.createObjectURL(blob);
      frame.src = _previewBlobUrl + '#toolbar=1&navpanes=0&view=FitH';
    } catch (err) {
      console.warn('[SOBRECOTA EXP] No se pudo generar vista PDF embebida:', err);
    }
  }

  function buildLeftInspectorHtml(exp, snap) {
    const f = exp.form;
    const ac = f.antChks || {};
    const rows61 = Array.isArray(f.tipoObrasRows) ? f.tipoObrasRows : (f.tipoObrasRows = [{ tipo: '', piso: '', sector: '' }, { tipo: '', piso: '', sector: '' }, { tipo: '', piso: '', sector: '' }]);
    while (rows61.length < 3) rows61.push({ tipo: '', piso: '', sector: '' });
    const dot = (cond, tip) => cond ? `<span class="exp-sdot" title="Sincronizado con ${tip}"></span>` : '';

    return `
      <details class="exp-acc" data-scrollpg="1" open>
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 1</span>Propiedad y C.I.P.</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field" style="grid-column:span 2;"><span>Proyecto (archivo / carátula)</span><input data-lf="proyecto" value="${escHtml(f.proyecto)}" /></label>
            <label class="exp-field"><span>Comuna D.O.M.${dot(snap.hasCip, 'CIP')}</span><input data-lf="comuna" value="${escHtml(f.comuna)}" placeholder="Ej: Providencia" /></label>
            <label class="exp-field"><span>Región${dot(snap.hasCip, 'CIP')}</span>
              <select data-lf="region">
                ${CHILE_REGIONS.map(r => `<option value="${escHtml(r)}" ${f.region === r ? 'selected' : ''}>${escHtml(r)}</option>`).join('')}
              </select>
            </label>
            <label class="exp-field"><span>Dirección (Vía y N°)${dot(Boolean(snap.direccion), 'CIP')}</span><input data-lf="direccion" value="${escHtml(f.direccion)}" placeholder="Av. Providencia 2345" /></label>
            <label class="exp-field"><span>Local / Of. / Depto</span><input data-lf="deptoLocal" value="${escHtml(f.deptoLocal)}" placeholder="Ej: Local 12" /></label>
            <label class="exp-field"><span>Rol S.I.I.${dot(Boolean(snap.rolSii), 'CIP')}</span><input data-lf="rolSii" value="${escHtml(f.rolSii)}" placeholder="1422-18" /></label>
            <label class="exp-field"><span>Código RPI</span><input data-lf="codigoRpi" value="${escHtml(f.codigoRpi)}" placeholder="Opcional" /></label>
            <label class="exp-field"><span>C.I.P. N°${dot(Boolean(snap.cipNum), 'CIP')}</span><input data-lf="cipNum" value="${escHtml(f.cipNum)}" /></label>
            <label class="exp-field"><span>Fecha C.I.P.${dot(Boolean(snap.cipFecha), 'CIP')}</span><input data-lf="cipFecha" value="${escHtml(f.cipFecha)}" placeholder="DD/MM/AAAA" /></label>
            <label class="exp-field"><span>Manzana / Lote</span>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                <input data-lf="manzana" value="${escHtml(f.manzana)}" placeholder="Mz." />
                <input data-lf="lote" value="${escHtml(f.lote)}" placeholder="Lote" />
              </div>
            </label>
            <label class="exp-field"><span>Población / Plano Loteo</span>
              <div style="display:grid; grid-template-columns:1.1fr 0.9fr; gap:4px;">
                <input data-lf="poblacion" value="${escHtml(f.poblacion)}" placeholder="Villa/Sector" />
                <input data-lf="planoLoteo" value="${escHtml(f.planoLoteo)}" placeholder="Plano N°" />
              </div>
            </label>
          </div>
        </div>
      </details>

      <details class="exp-acc" data-scrollpg="1">
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 1–2</span>Propietario, C.B.R. y Profesionales</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field"><span>Propietario${dot(Boolean(snap.propietario), 'CIP/Escritura')}</span><input data-lf="propietario" value="${escHtml(f.propietario)}" /></label>
            <label class="exp-field"><span>R.U.T. Propietario${dot(Boolean(snap.propietarioRut), 'CIP')}</span><input data-lf="propietarioRut" value="${escHtml(f.propietarioRut)}" /></label>
            <label class="exp-field"><span>Rep. Legal (opcional)</span><input data-lf="repLegal" value="${escHtml(f.repLegal)}" /></label>
            <label class="exp-field"><span>R.U.T. Rep. Legal</span><input data-lf="repLegalRut" value="${escHtml(f.repLegalRut)}" /></label>
            <label class="exp-field"><span>Correo / Celular Prop.</span>
              <div style="display:grid; grid-template-columns:1.1fr 0.9fr; gap:4px;">
                <input data-lf="propietarioEmail" value="${escHtml(f.propietarioEmail)}" placeholder="Correo" />
                <input data-lf="propietarioTel" value="${escHtml(f.propietarioTel)}" placeholder="Celular" />
              </div>
            </label>
            <label class="exp-field"><span>C.B.R. Fjs / N° / Año / Ciudad${dot(Boolean(snap.cbrFojas), 'Escritura')}</span>
              <div style="display:grid; grid-template-columns:0.8fr 0.8fr 0.8fr 1.1fr; gap:3px;">
                <input data-lf="cbrFojas" value="${escHtml(f.cbrFojas)}" placeholder="Fjs" />
                <input data-lf="cbrNum" value="${escHtml(f.cbrNum)}" placeholder="N°" />
                <input data-lf="cbrAnio" value="${escHtml(f.cbrAnio)}" placeholder="Año" />
                <input data-lf="cbrCiudad" value="${escHtml(f.cbrCiudad)}" placeholder="CBR" />
              </div>
            </label>
            <label class="exp-field"><span>Arquitecto${dot(Boolean(snap.arquitecto), 'CIP')}</span><input data-lf="arquitecto" value="${escHtml(f.arquitecto)}" /></label>
            <label class="exp-field"><span>R.U.T. / Patente${dot(Boolean(snap.arquitectoPatente), 'CIP')}</span>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                <input data-lf="arquitectoRut" value="${escHtml(f.arquitectoRut)}" placeholder="RUT" />
                <input data-lf="arquitectoPatente" value="${escHtml(f.arquitectoPatente)}" placeholder="Patente" />
              </div>
            </label>
            <label class="exp-field"><span>Dirección / Comuna Arq.</span>
              <div style="display:grid; grid-template-columns:1.2fr 0.8fr; gap:4px;">
                <input data-lf="arquitectoDir" value="${escHtml(f.arquitectoDir)}" placeholder="Calle y N°" />
                <input data-lf="arquitectoComuna" value="${escHtml(f.arquitectoComuna)}" placeholder="Comuna" />
              </div>
            </label>
            <label class="exp-field"><span>Correo / Celular Arq.</span>
              <div style="display:grid; grid-template-columns:1.1fr 0.9fr; gap:4px;">
                <input data-lf="arquitectoEmail" value="${escHtml(f.arquitectoEmail)}" placeholder="Correo" />
                <input data-lf="arquitectoTel" value="${escHtml(f.arquitectoTel)}" placeholder="Celular" />
              </div>
            </label>
            <label class="exp-field"><span>Constructor (Opcional)</span><input data-lf="constructor" value="${escHtml(f.constructor)}" /></label>
            <label class="exp-field"><span>R.U.T. Constructor</span><input data-lf="constructorRut" value="${escHtml(f.constructorRut)}" /></label>
          </div>
          <div class="exp-chk-compact">
            <label><input type="checkbox" data-lfchk="hasIto" ${f.hasIto ? 'checked' : ''} /> Cuenta con I.T.O.</label>
            <label><input type="checkbox" data-lfchk="hasRevisor" ${f.hasRevisor ? 'checked' : ''} /> Revisor Indep.</label>
          </div>
          <div style="display:flex; gap:5px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.06);">
            <button type="button" class="exp-pill-btn" id="exp-arch-save" style="height:22px; font-size:10.5px; padding:0 8px;">★ Guardar mi perfil Arq.</button>
            <button type="button" class="exp-pill-btn" id="exp-arch-load" style="height:22px; font-size:10.5px; padding:0 8px;">↓ Cargar mi perfil</button>
          </div>
        </div>
      </details>

      <details class="exp-acc" data-scrollpg="2">
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 2</span>Obra Menor, Carga Ocupación y Superficies</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field"><span>Edificio Uso Público</span>
              <select data-lf="usoPublico">
                <option value="todo" ${f.usoPublico === 'todo' ? 'selected' : ''}>TODO</option>
                <option value="parte" ${f.usoPublico === 'parte' ? 'selected' : ''}>PARTE</option>
                <option value="no" ${f.usoPublico === 'no' ? 'selected' : ''}>NO ES USO PÚBLICO</option>
              </select>
            </label>
            <label class="exp-field"><span>Protección Oficial (6.3)</span>
              <select data-lf="proteccionOficial">
                <option value="no" ${f.proteccionOficial === 'no' ? 'selected' : ''}>NO</option>
                <option value="zch" ${f.proteccionOficial === 'zch' ? 'selected' : ''}>Sí · ZCH</option>
                <option value="ich" ${f.proteccionOficial === 'ich' ? 'selected' : ''}>Sí · ICH</option>
                <option value="zoit" ${f.proteccionOficial === 'zoit' ? 'selected' : ''}>Sí · ZOIT</option>
                <option value="otro" ${f.proteccionOficial === 'otro' ? 'selected' : ''}>Sí · Otro</option>
              </select>
            </label>
            <label class="exp-field" style="grid-column:span 2;"><span>6.1 Breve Descripción de las Obras</span><textarea data-lf="descripcionObra" rows="2">${escHtml(f.descripcionObra)}</textarea></label>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <span style="font-size:10px; color:#94a3b8; font-weight:600;">Tabla 6.1 · Tipo de Obras / Piso / Sector</span>
            ${[0, 1, 2].map(ri => `
              <div style="display:grid; grid-template-columns:1.8fr 0.65fr 0.75fr; gap:4px;">
                <input data-lr61="${ri}:tipo" value="${escHtml(rows61[ri].tipo)}" placeholder="Tipo obra ${ri + 1}" />
                <input data-lr61="${ri}:piso" value="${escHtml(rows61[ri].piso)}" placeholder="Piso" />
                <input data-lr61="${ri}:sector" value="${escHtml(rows61[ri].sector)}" placeholder="Sector" />
              </div>
            `).join('')}
          </div>
          <div class="exp-grid-2">
            <label class="exp-field"><span>Predio 6.2 (m²)${dot(snap.hasCsup || snap.terrenoM2 > 0, snap.hasCsup ? 'CSUP' : 'CIP')}</span><input type="number" step="0.01" data-lfnum="terrenoM2" value="${f.terrenoM2 || 0}" /></label>
            <label class="exp-field"><span>Existente (m²)${dot(snap.hasCsup || snap.hasHhh, snap.hasHhh ? 'HHH' : 'CSUP')}</span><input type="number" step="0.01" data-lfnum="existM2" value="${f.existM2 || 0}" /></label>
            <label class="exp-field"><span>Ocup. Exist. (Art. 4.2.4)${dot(snap.hasCocup, 'COCUP')}</span><input type="number" step="1" data-lfnum="ocupExist" value="${f.ocupExist || 0}" /></label>
            <label class="exp-field"><span>Ocup. Prop. (Art. 4.2.4)${dot(snap.hasCocup, 'COCUP')}</span><input type="number" step="1" data-lfnum="ocupProp" value="${f.ocupProp || 0}" /></label>
          </div>
        </div>
      </details>

      <details class="exp-acc" data-scrollpg="3">
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 3–4</span>Permiso Original, Antecedentes y Notas</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field"><span>Permiso Orig. (7.1)</span><input data-lf="peTipo" value="${escHtml(f.peTipo)}" /></label>
            <label class="exp-field"><span>N° Permiso${dot(Boolean(snap.peNum), 'CIP')}</span><input data-lf="peNum" value="${escHtml(f.peNum)}" /></label>
            <label class="exp-field"><span>Fecha Permiso${dot(Boolean(snap.peDate), 'CIP')}</span><input data-lf="peDate" value="${escHtml(f.peDate)}" placeholder="DD/MM/AAAA" /></label>
            <label class="exp-field"><span>Tipo Recepción</span><input data-lf="rdTipo" value="${escHtml(f.rdTipo)}" /></label>
          </div>
          <div class="exp-chk-compact">
            <label><input type="checkbox" data-lfant="patentes" ${ac.patentes ? 'checked' : ''} /> Patentes</label>
            <label><input type="checkbox" data-lfant="cip" ${ac.cip ? 'checked' : ''} /> C.I.P. vigente</label>
            <label><input type="checkbox" data-lfant="declEettPresup" ${ac.declEettPresup ? 'checked' : ''} /> Decl. + EETT + Presup.</label>
            <label><input type="checkbox" data-lfant="croquis" ${ac.croquis !== false ? 'checked' : ''} /> Croquis / Planos</label>
            <label><input type="checkbox" data-lfant="imiv" ${ac.imiv ? 'checked' : ''} /> IMIV</label>
            <label><input type="checkbox" data-lfant="avaluo" ${ac.avaluo ? 'checked' : ''} /> Avalúo fiscal</label>
          </div>
          <label class="exp-field">
            <span style="display:flex; justify-content:space-between; align-items:center;">
              <span>Notas (Pág. 4)</span>
              <button type="button" class="exp-pill-btn" id="exp-left-autonote" style="height:20px; font-size:10px; padding:0 6px;">✨ Nota Técnica</button>
            </span>
            <textarea data-lf="notasEspeciales" rows="3" placeholder="Aclaraciones técnicas para la DOM...">${escHtml(f.notasEspeciales)}</textarea>
          </label>
        </div>
      </details>
    `;
  }

  function buildLeftInspector113Html(exp, snap) {
    const f = exp.form;
    const ant = f.f113_ant || {};
    const dot = (cond, tip) => cond ? `<span class="exp-sdot" title="Sincronizado con ${tip}"></span>` : '';

    return `
      <details class="exp-acc" data-scrollpg="1" open>
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 1</span>Propiedad, C.I.P. y Estructura</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field" style="grid-column:span 2;"><span>Proyecto (archivo / carátula)</span><input data-lf="proyecto" value="${escHtml(f.proyecto)}" /></label>
            <label class="exp-field"><span>Comuna D.O.M.${dot(snap.hasCip, 'CIP')}</span><input data-lf="comuna" value="${escHtml(f.comuna)}" placeholder="Ej: Puente Alto" /></label>
            <label class="exp-field"><span>Región${dot(snap.hasCip, 'CIP')}</span>
              <select data-lf="region">
                ${CHILE_REGIONS.map(r => `<option value="${escHtml(r)}" ${f.region === r ? 'selected' : ''}>${escHtml(r)}</option>`).join('')}
              </select>
            </label>
            <label class="exp-field"><span>Dirección (Vía y N°)${dot(Boolean(snap.direccion), 'CIP')}</span><input data-lf="direccion" value="${escHtml(f.direccion)}" placeholder="Calle Las Rosas 450" /></label>
            <label class="exp-field"><span>Local / Of. / Depto</span><input data-lf="deptoLocal" value="${escHtml(f.deptoLocal)}" placeholder="Opcional" /></label>
            <label class="exp-field"><span>Rol S.I.I.${dot(Boolean(snap.rolSii), 'CIP')}</span><input data-lf="rolSii" value="${escHtml(f.rolSii)}" placeholder="1422-18" /></label>
            <label class="exp-field"><span>C.I.P. N° / Fecha${dot(Boolean(snap.cipNum), 'CIP')}</span>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                <input data-lf="cipNum" value="${escHtml(f.cipNum)}" placeholder="N°" />
                <input data-lf="cipFecha" value="${escHtml(f.cipFecha)}" placeholder="Fecha" />
              </div>
            </label>
            <label class="exp-field"><span>Manzana / Lote</span>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                <input data-lf="manzana" value="${escHtml(f.manzana)}" placeholder="Mz." />
                <input data-lf="lote" value="${escHtml(f.lote)}" placeholder="Lote" />
              </div>
            </label>
            <label class="exp-field"><span>Población / Plano Loteo</span>
              <div style="display:grid; grid-template-columns:1.1fr 0.9fr; gap:4px;">
                <input data-lf="poblacion" value="${escHtml(f.poblacion)}" placeholder="Villa/Sector" />
                <input data-lf="planoLoteo" value="${escHtml(f.planoLoteo)}" placeholder="Plano N°" />
              </div>
            </label>
          </div>
          <div class="exp-chk-compact">
            <label><input type="checkbox" data-lfchk="f113_estCap6" ${f.f113_estCap6 !== false ? 'checked' : ''} /> Estructura Cap. 6 Tít. 5 OGUC (1–2 pisos)</label>
            <label><input type="checkbox" data-lfchk="f113_alt" ${f.f113_alt ? 'checked' : ''} /> + Alteración</label>
            <label><input type="checkbox" data-lfchk="f113_demo" ${f.f113_demo ? 'checked' : ''} /> + Demolición</label>
          </div>
        </div>
      </details>

      <details class="exp-acc" data-scrollpg="2">
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 1–2</span>Propietario, C.B.R. y Profesionales</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field"><span>Propietario${dot(Boolean(snap.propietario), 'CIP/Escritura')}</span><input data-lf="propietario" value="${escHtml(f.propietario)}" /></label>
            <label class="exp-field"><span>R.U.T. Propietario${dot(Boolean(snap.propietarioRut), 'CIP')}</span><input data-lf="propietarioRut" value="${escHtml(f.propietarioRut)}" /></label>
            <label class="exp-field"><span>Correo / Celular Prop.</span>
              <div style="display:grid; grid-template-columns:1.1fr 0.9fr; gap:4px;">
                <input data-lf="propietarioEmail" value="${escHtml(f.propietarioEmail)}" placeholder="Correo" />
                <input data-lf="propietarioTel" value="${escHtml(f.propietarioTel)}" placeholder="Celular" />
              </div>
            </label>
            <label class="exp-field"><span>C.B.R. Fjs / N° / Año / Ciudad${dot(Boolean(snap.cbrFojas), 'Escritura')}</span>
              <div style="display:grid; grid-template-columns:0.8fr 0.8fr 0.8fr 1.1fr; gap:3px;">
                <input data-lf="cbrFojas" value="${escHtml(f.cbrFojas)}" placeholder="Fjs" />
                <input data-lf="cbrNum" value="${escHtml(f.cbrNum)}" placeholder="N°" />
                <input data-lf="cbrAnio" value="${escHtml(f.cbrAnio)}" placeholder="Año" />
                <input data-lf="cbrCiudad" value="${escHtml(f.cbrCiudad)}" placeholder="CBR" />
              </div>
            </label>
            <label class="exp-field"><span>Profesional / Arquitecto${dot(Boolean(snap.arquitecto), 'CIP')}</span><input data-lf="arquitecto" value="${escHtml(f.arquitecto)}" /></label>
            <label class="exp-field"><span>R.U.T. / Patente${dot(Boolean(snap.arquitectoPatente), 'CIP')}</span>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                <input data-lf="arquitectoRut" value="${escHtml(f.arquitectoRut)}" placeholder="RUT" />
                <input data-lf="arquitectoPatente" value="${escHtml(f.arquitectoPatente)}" placeholder="Patente" />
              </div>
            </label>
            <label class="exp-field"><span>Dirección / Comuna Prof.</span>
              <div style="display:grid; grid-template-columns:1.2fr 0.8fr; gap:4px;">
                <input data-lf="arquitectoDir" value="${escHtml(f.arquitectoDir)}" placeholder="Calle y N°" />
                <input data-lf="arquitectoComuna" value="${escHtml(f.arquitectoComuna)}" placeholder="Comuna" />
              </div>
            </label>
            <label class="exp-field"><span>Correo / Celular Prof.</span>
              <div style="display:grid; grid-template-columns:1.1fr 0.9fr; gap:4px;">
                <input data-lf="arquitectoEmail" value="${escHtml(f.arquitectoEmail)}" placeholder="Correo" />
                <input data-lf="arquitectoTel" value="${escHtml(f.arquitectoTel)}" placeholder="Celular" />
              </div>
            </label>
            <label class="exp-field"><span>Calculista (opcional)</span><input data-lf="f113_calculista" value="${escHtml(f.f113_calculista)}" /></label>
            <label class="exp-field"><span>R.U.T. Calculista</span><input data-lf="f113_calculistaRut" value="${escHtml(f.f113_calculistaRut)}" /></label>
            <label class="exp-field"><span>Constructor (opcional)</span><input data-lf="constructor" value="${escHtml(f.constructor)}" /></label>
            <label class="exp-field"><span>R.U.T. Constructor</span><input data-lf="constructorRut" value="${escHtml(f.constructorRut)}" /></label>
          </div>
          <div class="exp-chk-compact">
            <label><input type="checkbox" data-lfchk="hasRevisor" ${f.hasRevisor ? 'checked' : ''} /> Revisor Indep.</label>
            <label><input type="checkbox" data-lfchk="f113_hasRevCalc" ${f.f113_hasRevCalc ? 'checked' : ''} /> Revisor Cálculo</label>
          </div>
          <div style="display:flex; gap:5px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.06);">
            <button type="button" class="exp-pill-btn" id="exp-arch-save" style="height:22px; font-size:10.5px; padding:0 8px;">★ Guardar mi perfil Arq.</button>
            <button type="button" class="exp-pill-btn" id="exp-arch-load" style="height:22px; font-size:10.5px; padding:0 8px;">↓ Cargar mi perfil</button>
          </div>
        </div>
      </details>

      <details class="exp-acc" data-scrollpg="3">
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 2–3</span>Tipo Ampliación, Superficies y Normas</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field" style="grid-column:span 2;"><span>Tipología Solicitada (Art. 166 LGUC)</span>
              <select data-lf="f113_tipoAmp">
                <option value="vivienda_social" ${f.f113_tipoAmp === 'vivienda_social' ? 'selected' : ''}>Ampliación de Vivienda Social</option>
                <option value="infra_sanitaria" ${f.f113_tipoAmp === 'infra_sanitaria' ? 'selected' : ''}>Ampliación de Infraestructura Sanitaria</option>
                <option value="vivienda_progresiva" ${f.f113_tipoAmp === 'vivienda_progresiva' ? 'selected' : ''}>Ampliación de Vivienda Progresiva</option>
                <option value="hasta_520uf" ${f.f113_tipoAmp === 'hasta_520uf' ? 'selected' : ''}>Ampliación de Vivienda hasta 520 UF</option>
              </select>
            </label>
            <label class="exp-field"><span>Predio (m²)${dot(snap.hasCsup || snap.terrenoM2 > 0, snap.hasCsup ? 'CSUP' : 'CIP')}</span><input type="number" step="0.01" data-lfnum="terrenoM2" value="${f.terrenoM2 || 0}" /></label>
            <label class="exp-field"><span>Ocupación 1° Piso (m²)${dot(snap.hasCsup, 'CSUP')}</span><input type="number" step="0.01" data-lfnum="f113_supOcupP1" value="${f.f113_supOcupP1 || 0}" /></label>
            <label class="exp-field"><span>1° Piso · Existente (m²)${dot(snap.hasCsup || snap.hasHhh, snap.hasHhh ? 'HHH' : 'CSUP')}</span><input type="number" step="0.01" data-lfnum="f113_p1Exist" value="${f.f113_p1Exist || 0}" /></label>
            <label class="exp-field"><span>1° Piso · Ampliación (m²)${dot(snap.hasCsup, 'CSUP')}</span><input type="number" step="0.01" data-lfnum="f113_p1Amp" value="${f.f113_p1Amp || 0}" /></label>
            <label class="exp-field"><span>2° Piso · Existente (m²)</span><input type="number" step="0.01" data-lfnum="f113_p2Exist" value="${f.f113_p2Exist || 0}" /></label>
            <label class="exp-field"><span>2° Piso · Ampliación (m²)</span><input type="number" step="0.01" data-lfnum="f113_p2Amp" value="${f.f113_p2Amp || 0}" /></label>
            <label class="exp-field"><span>Clasificación 1 / m²</span>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                <input data-lf="f113_clasif1" value="${escHtml(f.f113_clasif1)}" placeholder="E-3" />
                <input data-lf="f113_clasif1M2" value="${escHtml(f.f113_clasif1M2)}" placeholder="m²" />
              </div>
            </label>
            <label class="exp-field"><span>Uso Residencial (6.2)</span>
              <select data-lf="f113_normRes">
                <option value="si" ${f.f113_normRes !== 'no' ? 'selected' : ''}>SÍ</option>
                <option value="no" ${f.f113_normRes === 'no' ? 'selected' : ''}>NO</option>
              </select>
            </label>
          </div>
          <div class="exp-chk-compact">
            <label><input type="checkbox" data-lfchk="f113_dfl2" ${f.f113_dfl2 !== false ? 'checked' : ''} /> Mantiene DFL-2 ≤ 140 m²</label>
            <label><input type="checkbox" data-lfchk="f113_condominio" ${f.f113_condominio ? 'checked' : ''} /> Condominio Ley 21.442</label>
          </div>
        </div>
      </details>

      <details class="exp-acc" data-scrollpg="3">
        <summary>
          <span class="exp-acc-left"><span class="exp-acc-pg">Pág. 3–4</span>Permiso Original, Antecedentes y Notas</span>
          <span class="exp-acc-chev">▸</span>
        </summary>
        <div class="exp-acc-body">
          <div class="exp-grid-2">
            <label class="exp-field"><span>Permiso Orig. (7.1)</span><input data-lf="peTipo" value="${escHtml(f.peTipo)}" /></label>
            <label class="exp-field"><span>N° Permiso${dot(Boolean(snap.peNum), 'CIP')}</span><input data-lf="peNum" value="${escHtml(f.peNum)}" /></label>
            <label class="exp-field"><span>Fecha Permiso${dot(Boolean(snap.peDate), 'CIP')}</span><input data-lf="peDate" value="${escHtml(f.peDate)}" placeholder="DD/MM/AAAA" /></label>
            <label class="exp-field"><span>Tipo Recepción</span><input data-lf="rdTipo" value="${escHtml(f.rdTipo)}" /></label>
          </div>
          <div class="exp-chk-compact">
            <label><input type="checkbox" data-lfant113="patentes" ${ant.patentes ? 'checked' : ''} /> Patentes</label>
            <label><input type="checkbox" data-lfant113="cip" ${ant.cip ? 'checked' : ''} /> C.I.P.</label>
            <label><input type="checkbox" data-lfant113="infProf" ${ant.infProf ? 'checked' : ''} /> Informe Prof.</label>
            <label><input type="checkbox" data-lfant113="croquis" ${ant.croquis ? 'checked' : ''} /> Croquis</label>
            <label><input type="checkbox" data-lfant113="planos150" ${ant.planos150 ? 'checked' : ''} /> Planos 1:50</label>
            <label><input type="checkbox" data-lfant113="eettRes" ${ant.eettRes ? 'checked' : ''} /> EETT resum.</label>
          </div>
          <label class="exp-field">
            <span style="display:flex; justify-content:space-between; align-items:center;">
              <span>Notas (Pág. 4)</span>
              <button type="button" class="exp-pill-btn" id="exp-left-autonote" style="height:20px; font-size:10px; padding:0 6px;">✨ Nota Técnica</button>
            </span>
            <textarea data-lf="notasEspeciales" rows="3" placeholder="Aclaraciones técnicas para la DOM...">${escHtml(f.notasEspeciales)}</textarea>
          </label>
        </div>
      </details>
    `;
  }

  function patchLeftInspectorValues(skipEl = null) {
    const panel = document.getElementById('exp-left-panel');
    const exp = ensureExpedienteState();
    if (!panel || !exp) return;
    const f = exp.form;
    const ac = f.antChks || {};
    const ant113 = f.f113_ant || {};
    const rows61 = Array.isArray(f.tipoObrasRows) ? f.tipoObrasRows : [];

    panel.querySelectorAll('[data-lf]').forEach(el => {
      if (el === skipEl) return;
      const v = String(f[el.dataset.lf] ?? '');
      if (el.value !== v) el.value = v;
    });
    panel.querySelectorAll('[data-lfnum]').forEach(el => {
      if (el === skipEl) return;
      const v = String(f[el.dataset.lfnum] ?? 0);
      if (el.value !== v) el.value = v;
    });
    panel.querySelectorAll('[data-lfchk]').forEach(el => {
      if (el === skipEl) return;
      el.checked = Boolean(f[el.dataset.lfchk]);
    });
    panel.querySelectorAll('[data-lfant]').forEach(el => {
      if (el === skipEl) return;
      const k = el.dataset.lfant;
      el.checked = (k === 'croquis' ? ac.croquis !== false : Boolean(ac[k]));
    });
    panel.querySelectorAll('[data-lfant113]').forEach(el => {
      if (el === skipEl) return;
      el.checked = Boolean(ant113[el.dataset.lfant113]);
    });
    panel.querySelectorAll('[data-lr61]').forEach(el => {
      if (el === skipEl) return;
      const [ri, key] = el.dataset.lr61.split(':');
      const v = String(rows61[parseInt(ri, 10)]?.[key] ?? '');
      if (el.value !== v) el.value = v;
    });
  }

  function renderAppleTopBar(exp, snap) {
    const permitWrap = document.getElementById('exp-dd-permit');
    const mid = document.getElementById('exp-bar-mid');
    const acts = document.getElementById('exp-bar-actions');
    if (!mid || !acts) return;
    const bridge = B();
    const f = exp.form;
    const fid = getEffectiveFormId();
    const prof = PERMIT_PROFILES[fid] || PERMIT_PROFILES['1-1.2'];
    const pgNums = Array.from({ length: prof.pages }, (_, i) => i + 1);

    // Render sleek Trámite Switcher dropdown on the far left (changeable anytime without data loss!)
    if (permitWrap) {
      permitWrap.classList.add('align-left');
      permitWrap.innerHTML = `
        <button type="button" class="exp-permit-btn" data-ddtoggle="exp-dd-permit" title="Cambiar tipo de trámite / formulario sin perder datos">
          ${escHtml(prof.shortLabel)} ▾
        </button>
        <div class="exp-dd-menu">
          <div class="exp-dd-head">Tipo de Trámite DOM (cambiable sin perder datos)</div>
          ${['1-1.2', '1-1.3'].map(pid => {
            const p = PERMIT_PROFILES[pid];
            return `
              <button type="button" class="exp-dd-item ${fid === pid ? 'is-active' : ''}" data-setpermit="${pid}">
                <span style="display:flex; flex-direction:column; gap:1px;">
                  <b style="font-size:11.5px;">${escHtml(p.fullLabel)}</b>
                  <span style="font-size:10px; color:#94a3b8;">${escHtml(p.subtitle)}</span>
                </span>
                ${fid === pid ? '<span style="color:#30d158; font-weight:700;">✓</span>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      `;
      permitWrap.querySelector('[data-ddtoggle]')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const willOpen = !permitWrap.classList.contains('open');
        closeAllExpDropdowns(willOpen ? permitWrap : null);
        permitWrap.classList.toggle('open', willOpen);
      });
      permitWrap.querySelectorAll('[data-setpermit]').forEach(btn => {
        btn.addEventListener('click', () => {
          closeAllExpDropdowns();
          setActivePermitId(btn.dataset.setpermit, false);
          renderExpedienteBody();
        });
      });
    }

    if (_activeTab === 'form') {
      const anyLive = snap.hasCip || snap.hasCsup || snap.hasCocup || snap.hasRas || snap.hasHhh;
      const isEdit = _formViewMode === 'edit';
      mid.innerHTML = `
        ${isEdit ? `<button type="button" class="exp-pill-btn ${_showLeftPanel ? 'active' : ''}" id="exp-toggle-sidebar" title="Mostrar/ocultar panel de datos izquierdo">◧ Datos</button>` : ''}
        <div class="exp-mini-seg" id="exp-view-mode-seg">
          <button type="button" data-vmode="edit" class="${isEdit ? 'active' : ''}">Editar</button>
          <button type="button" data-vmode="pdf" class="${!isEdit ? 'active' : ''}">Vista PDF</button>
        </div>
        <div class="exp-mini-seg exp-pg-seg" id="exp-pg-jump" title="Ir a página">
          ${pgNums.map(n => `<button type="button" data-pg="${n}" class="${n === 1 ? 'active' : ''}">${n}</button>`).join('')}
        </div>
      `;

      acts.innerHTML = `
        <div class="exp-dd-wrap" id="exp-dd-sync">
          <button type="button" class="exp-pill-btn" data-ddtoggle="exp-dd-sync">
            <span class="exp-sync-dot ${anyLive ? 'live' : ''}"></span>Sync ▾
          </button>
          <div class="exp-dd-menu">
            <div class="exp-dd-head">Fuentes en vivo del plano</div>
            <div class="exp-dd-sources">
              <span class="exp-pill ${snap.hasCip ? 'ok' : ''}">CIP ${snap.hasCip ? '✓' : '·'}</span>
              <span class="exp-pill ${snap.hasCsup ? 'ok' : ''}">CSUP ${snap.hasCsup ? '✓' : '·'}</span>
              <span class="exp-pill ${snap.hasCocup ? 'ok' : ''}">COCUP ${snap.hasCocup ? '✓' : '·'}</span>
              <span class="exp-pill ${snap.hasRas ? 'ok' : ''}">RAS ${snap.hasRas ? '✓' : '·'}</span>
              <span class="exp-pill ${snap.hasHhh ? 'ok' : ''}">HHH ${snap.hasHhh ? '✓' : '·'}</span>
            </div>
            <div class="exp-dd-sep"></div>
            <button type="button" class="exp-dd-item" id="exp-dd-toggle-marks">
              <span>Marcar campos sincronizados</span>
              <span style="color:${_showSyncMarks ? '#30d158' : '#64748b'}; font-weight:700;">${_showSyncMarks ? 'ON' : 'OFF'}</span>
            </button>
            <button type="button" class="exp-dd-item" id="exp-dd-force-sync">
              <span>↻ Sincronizar ahora</span>
            </button>
            <button type="button" class="exp-dd-item" id="exp-dd-open-cip">
              <span>Abrir C.I.P. / Escritura…</span>
            </button>
          </div>
        </div>

        <div class="exp-dd-wrap" id="exp-dd-more">
          <button type="button" class="exp-pill-btn" data-ddtoggle="exp-dd-more" title="Más opciones">··· ▾</button>
          <div class="exp-dd-menu">
            <div class="exp-dd-zoom">
              <span>Zoom hoja</span>
              <div class="exp-dd-zoom-btns">
                <button type="button" id="exp-zoom-out">−</button>
                <button type="button" id="exp-zoom-reset">${_pdfZoomPct}%</button>
                <button type="button" id="exp-zoom-in">+</button>
              </div>
            </div>
            <div class="exp-dd-sep"></div>
            <button type="button" class="exp-dd-item" id="exp-btn-open-pdf-tab">↗ Abrir PDF en nueva pestaña</button>
            <button type="button" class="exp-dd-item" id="exp-dd-autonote">✨ Nota Técnica (Pág. 4)</button>
            <button type="button" class="exp-dd-item" id="exp-dd-save-arch">★ Guardar mi Perfil Arquitecto</button>
          </div>
        </div>

        <button type="button" class="exp-pill-btn primary" id="exp-btn-pdf-form-official">Exportar PDF</button>
      `;

      // Bind left inspector toggle
      mid.querySelector('#exp-toggle-sidebar')?.addEventListener('click', () => {
        _showLeftPanel = !_showLeftPanel;
        const ws = document.getElementById('exp-workspace');
        if (ws) ws.classList.toggle('sidebar-hidden', !_showLeftPanel);
        const stage = document.getElementById('exp-pdf-stage');
        const baseW = _showLeftPanel ? 620 : 820;
        if (stage) stage.style.setProperty('--exp-page-w', `${Math.round(baseW * _pdfZoomPct / 100)}px`);
        renderAppleTopBar(exp, snap);
      });

      // Bind mode switch
      mid.querySelectorAll('[data-vmode]').forEach(btn => {
        btn.addEventListener('click', () => {
          _formViewMode = btn.dataset.vmode;
          renderExpedienteBody();
        });
      });

      // Bind page jump
      mid.querySelectorAll('[data-pg]').forEach(btn => {
        btn.addEventListener('click', () => {
          const pgEl = document.getElementById(`exp-p${btn.dataset.pg}`);
          if (pgEl) pgEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          mid.querySelectorAll('[data-pg]').forEach(b => b.classList.toggle('active', b === btn));
        });
      });

      // Bind Apple dropdown toggles
      acts.querySelectorAll('[data-ddtoggle]').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const wrap = document.getElementById(btn.dataset.ddtoggle);
          const willOpen = wrap && !wrap.classList.contains('open');
          closeAllExpDropdowns(willOpen ? wrap : null);
          if (wrap) wrap.classList.toggle('open', willOpen);
        });
      });

      // Sync dropdown actions
      acts.querySelector('#exp-dd-toggle-marks')?.addEventListener('click', () => {
        _showSyncMarks = !_showSyncMarks;
        const stage = document.getElementById('exp-pdf-stage');
        if (stage) stage.classList.toggle('show-sync-marks', _showSyncMarks);
        closeAllExpDropdowns();
        renderAppleTopBar(exp, snap);
      });
      acts.querySelector('#exp-dd-force-sync')?.addEventListener('click', () => {
        closeAllExpDropdowns();
        syncExpedienteFromPlan(false);
        patchInteractivePdfValues(true);
        patchLeftInspectorValues();
        renderAppleTopBar(exp, collectLivePlanSnapshot());
      });
      acts.querySelector('#exp-dd-open-cip')?.addEventListener('click', () => {
        closeAllExpDropdowns();
        closeExpedienteModal();
        bridge?.openCipModal?.('norma');
      });

      // More dropdown actions
      const applyZoom = (pct) => {
        _pdfZoomPct = Math.max(70, Math.min(140, pct));
        const stage = document.getElementById('exp-pdf-stage');
        const baseW = (_formViewMode === 'edit' && _showLeftPanel) ? 620 : 820;
        if (stage) stage.style.setProperty('--exp-page-w', `${Math.round(baseW * _pdfZoomPct / 100)}px`);
        const zr = document.getElementById('exp-zoom-reset');
        if (zr) zr.textContent = `${_pdfZoomPct}%`;
      };
      acts.querySelector('#exp-zoom-out')?.addEventListener('click', () => applyZoom(_pdfZoomPct - 10));
      acts.querySelector('#exp-zoom-in')?.addEventListener('click', () => applyZoom(_pdfZoomPct + 10));
      acts.querySelector('#exp-zoom-reset')?.addEventListener('click', () => applyZoom(100));

      acts.querySelector('#exp-dd-autonote')?.addEventListener('click', () => {
        closeAllExpDropdowns();
        const parts = [];
        if (fid === '1-1.3') {
          const m113 = computeForm113Metrics(exp);
          parts.push(`Ampliación de vivienda acogida al Art. 5.1.4 N°2A OGUC y Art. 166 LGUC. Superficie existente: ${fmtNum(m113.totE)} m², ampliación proyectada: ${fmtNum(m113.totA)} m², total: ${fmtNum(m113.totAll)} m² (≤ 140 m² Art. 6.1.11 OGUC).`);
        } else {
          if (f.ocupExist > 0 || f.ocupProp > 0) {
            const d = f.ocupProp - f.ocupExist;
            const varTxt = d < 0 ? `disminuye en ${Math.abs(d)} personas` : (d > 0 ? `aumenta en ${d} personas` : 'se mantiene sin variación');
            parts.push(`Según cuadro de cálculo Art. 4.2.4 OGUC adjunto en planimetría, la carga de ocupación pasa de ${f.ocupExist} a ${f.ocupProp} personas (${varTxt}).`);
          }
          if (f.terrenoM2 > 0 || f.existM2 > 0) {
            parts.push(`Superficie predio: ${fmtNum(f.terrenoM2)} m². Superficie existente: ${fmtNum(f.existM2)} m². Obra menor sin alteración de elementos estructurales (Art. 5.1.4 N°1B OGUC).`);
          }
        }
        if (f.zonaPrc) parts.push(`Zona P.R.C. según C.I.P. N° ${f.cipNum || '-'}: ${f.zonaPrc}.`);
        f.notasEspeciales = parts.join(' ');
        if (bridge && typeof bridge.autoSave === 'function') bridge.autoSave();
        patchInteractivePdfValues(true);
        patchLeftInspectorValues();
        document.getElementById('exp-p4')?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        bridge?.showToast?.('✨ Nota técnica insertada en Página 4');
      });

      acts.querySelector('#exp-dd-save-arch')?.addEventListener('click', () => {
        closeAllExpDropdowns();
        if (saveArchitectProfile(f)) {
          bridge?.showToast?.('★ Perfil de Arquitecto guardado — se auto-rellenará en proyectos nuevos', 3200);
        }
      });

      acts.querySelector('#exp-btn-open-pdf-tab')?.addEventListener('click', async () => {
        closeAllExpDropdowns();
        try {
          const blob = await generateActiveFormPdfBlob();
          if (!blob) return;
          if (_previewBlobUrl) URL.revokeObjectURL(_previewBlobUrl);
          _previewBlobUrl = URL.createObjectURL(blob);
          window.open(_previewBlobUrl, '_blank', 'noopener');
        } catch (err) {
          bridge?.showToast?.('No se pudo abrir el PDF en nueva pestaña');
        }
      });

      acts.querySelector('#exp-btn-pdf-form-official')?.addEventListener('click', () => {
        exportActiveFormPdf();
      });
    } else {
      mid.innerHTML = '';
      acts.innerHTML = `
        <button type="button" class="exp-pill-btn primary" id="exp-bar-tab-pdf">Exportar PDF</button>
      `;
      acts.querySelector('#exp-bar-tab-pdf')?.addEventListener('click', () => {
        exportActiveFormPdf();
      });
    }
  }

  function renderExpedienteBody() {
    const exp = ensureExpedienteState();
    const body = document.getElementById('exp-modal-body');
    if (!exp || !body) return;
    const bridge = B();
    const save = () => {
      if (bridge && typeof bridge.autoSave === 'function') {
        _isPushingToModel = true;
        try { bridge.autoSave(); } finally { _isPushingToModel = false; }
      }
      updateTopExpIndicator();
    };
    const snap = collectLivePlanSnapshot();

    if (_pageObserver) { _pageObserver.disconnect(); _pageObserver = null; }

    // Highlight active tab button
    document.querySelectorAll('#exp-tabs [data-exptab]').forEach(b => {
      b.classList.toggle('active', b.dataset.exptab === _activeTab);
    });
    renderAppleTopBar(exp, snap);

    if (_activeTab === 'form') {
      const f = exp.form;
      const ac = f.antChks || (f.antChks = {});
      const ant113 = f.f113_ant || (f.f113_ant = {});
      const fid = getEffectiveFormId();
      const rows61 = Array.isArray(f.tipoObrasRows) ? f.tipoObrasRows : (f.tipoObrasRows = [{ tipo: '', piso: '', sector: '' }, { tipo: '', piso: '', sector: '' }, { tipo: '', piso: '', sector: '' }]);
      while (rows61.length < 3) rows61.push({ tipo: '', piso: '', sector: '' });

      const isPreview = _formViewMode === 'pdf';
      const showSidebar = !isPreview && _showLeftPanel;
      const stageCls = ['exp-pdf-stage'];
      if (_showSyncMarks && !isPreview) stageCls.push('show-sync-marks');
      if (isPreview) stageCls.push('is-preview-mode');
      const baseW = showSidebar ? 620 : 820;

      const leftHtml = (fid === '1-1.3') ? buildLeftInspector113Html(exp, snap) : buildLeftInspectorHtml(exp, snap);
      const rightHtml = (fid === '1-1.3') ? buildInteractivePdfPages113Html(exp, snap) : buildInteractivePdfPagesHtml(exp, snap);
      const jumpSections = getFormJumpSections(fid);
      const editBarHtml = !isPreview ? `
        <div class="exp-edit-bar" id="exp-edit-bar">
          <div class="exp-eb-row-write">
            <div class="exp-eb-left">
              <div class="exp-dd-wrap align-left" id="exp-eb-sec-dd">
                <button type="button" class="exp-eb-sec-btn" data-ddtoggle="exp-eb-sec-dd" title="Saltar a una sección del formulario">Secciones ▾</button>
                <div class="exp-dd-menu" id="exp-eb-sec-menu">
                  <div class="exp-dd-head">Ir a sección del formulario</div>
                  ${jumpSections.map((sec, idx) => `
                    <button type="button" class="exp-dd-item" data-jumpsec="${idx}">
                      <span>${escHtml(sec.label)}</span>
                      <span class="exp-acc-pg">P.${sec.page}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
              <div class="exp-eb-meta" id="exp-eb-meta">
                <span class="exp-eb-label" id="exp-eb-label">Barra de escritura</span>
                <span class="exp-eb-sync" id="exp-eb-sync" style="display:none;">● Plano</span>
              </div>
            </div>
            <div class="exp-eb-input-wrap" id="exp-eb-input-wrap">
              <input type="text" class="exp-eb-input" id="exp-eb-input" placeholder="Toca cualquier casilla del formulario o pulsa Empezar → para escribir cómodo aquí…" />
              <select class="exp-eb-input" id="exp-eb-select" style="display:none;"></select>
              <textarea class="exp-eb-input exp-eb-ta" id="exp-eb-ta" rows="2" style="display:none;"></textarea>
            </div>
            <div class="exp-eb-nav">
              <button type="button" class="exp-eb-start-btn" id="exp-eb-start" title="Saltar a la primera casilla editable">Empezar →</button>
              <span class="exp-eb-counter" id="exp-eb-counter" style="display:none;">1 / 1</span>
              <div class="exp-eb-arrows" id="exp-eb-arrows" style="display:none;">
                <button type="button" id="exp-eb-prev" title="Casilla anterior (Shift+Enter)">‹</button>
                <button type="button" id="exp-eb-next" title="Siguiente casilla (Enter)">›</button>
              </div>
            </div>
          </div>
          <div class="exp-eb-row-fmt" id="exp-eb-fmt-row" aria-label="Parámetros de texto del formulario">
            <select class="exp-fmt-select" id="exp-fmt-font" title="Tipografía (pantalla y PDF)">
              <option value="Arial">Aa Arial</option>
              <option value="Times New Roman">Aa Times</option>
              <option value="Courier New">Aa Courier</option>
            </select>
            <label class="exp-fmt-num-pill" title="Tamaño de fuente en puntos (dejar vacío para Auto)">
              <span>H</span>
              <input type="number" id="exp-fmt-size" min="5" max="16" step="0.5" placeholder="Auto" />
              <span>pt</span>
            </label>
            <div class="exp-fmt-vsep"></div>
            <div class="exp-fmt-grp" role="group" aria-label="Estilo de texto">
              <button type="button" class="exp-fmt-btn" id="exp-fmt-bold" title="Negrita"><b>B</b></button>
              <button type="button" class="exp-fmt-btn" id="exp-fmt-italic" title="Cursiva"><i>I</i></button>
              <button type="button" class="exp-fmt-btn" id="exp-fmt-under" title="Subrayado"><u>U</u></button>
              <button type="button" class="exp-fmt-btn" id="exp-fmt-upper" title="Mayúsculas automáticas">AA</button>
            </div>
            <div class="exp-fmt-grp" role="group" aria-label="Alineación">
              <button type="button" class="exp-fmt-btn" data-efalign="left" title="Alinear a la izquierda">≡</button>
              <button type="button" class="exp-fmt-btn" data-efalign="center" title="Centrar">☰</button>
              <button type="button" class="exp-fmt-btn" data-efalign="right" title="Alinear a la derecha">≣</button>
            </div>
            <div class="exp-fmt-vsep"></div>
            <div class="exp-dd-wrap align-left" id="exp-fmt-sym-dd">
              <button type="button" class="exp-fmt-chip" data-ddtoggle="exp-fmt-sym-dd" title="Insertar símbolo arquitectónico rápido">Ω ▾</button>
              <div class="exp-dd-menu" style="min-width:190px;">
                <div class="exp-dd-head">Insertar símbolo</div>
                <div class="exp-fmt-sym-grid">
                  <button type="button" data-efsym="°">°</button>
                  <button type="button" data-efsym="N°">N°</button>
                  <button type="button" data-efsym="m²">m²</button>
                  <button type="button" data-efsym="²">²</button>
                  <button type="button" data-efsym="³">³</button>
                  <button type="button" data-efsym="Ø">Ø</button>
                  <button type="button" data-efsym="±">±</button>
                  <button type="button" data-efsym="§">§</button>
                  <button type="button" data-efsym="• ">•</button>
                  <button type="button" data-efsym="—">—</button>
                </div>
              </div>
            </div>
            <div class="exp-dd-wrap align-left" id="exp-fmt-more-dd">
              <button type="button" class="exp-fmt-chip" data-ddtoggle="exp-fmt-more-dd" title="Color, interlineado, espaciado y aplicar a todo">••• ▾</button>
              <div class="exp-dd-menu">
                <div class="exp-dd-head">Parámetros avanzados de texto</div>
                <div class="exp-fmt-more-body">
                  <div>
                    <div style="font-size:10.5px;color:#94a3b8;font-weight:600;margin-bottom:5px;">Color de texto</div>
                    <div class="exp-fmt-swatches">
                      <button type="button" class="exp-fmt-swatch" data-efcol="#000000" style="background:#000000;" title="Negro oficial"></button>
                      <button type="button" class="exp-fmt-swatch" data-efcol="#1e293b" style="background:#1e293b;" title="Grafito"></button>
                      <button type="button" class="exp-fmt-swatch" data-efcol="#0f2c59" style="background:#0f2c59;" title="Azul técnico"></button>
                      <button type="button" class="exp-fmt-swatch" data-efcol="#b91c1c" style="background:#b91c1c;" title="Rojo nota"></button>
                      <input type="color" id="exp-fmt-color" value="#000000" title="Color personalizado" style="width:26px;height:22px;padding:0;border:none;background:transparent;cursor:pointer;" />
                    </div>
                  </div>
                  <div class="exp-fmt-row2">
                    <label>Interlineado <input type="number" id="exp-fmt-lh" min="0.9" max="2.0" step="0.05" value="1.24" /></label>
                    <label>Espaciado (px) <input type="number" id="exp-fmt-ls" min="-0.5" max="3.0" step="0.1" value="0" /></label>
                  </div>
                  <div class="exp-dd-sep" style="margin:2px 0;"></div>
                  <button type="button" class="exp-fmt-chip accent" id="exp-fmt-apply-all" style="justify-content:center;">Aplicar formato a todo el formulario</button>
                  <button type="button" class="exp-fmt-chip" id="exp-fmt-reset" style="justify-content:center;">↺ Restablecer estándar MINVU</button>
                </div>
              </div>
            </div>
            <div class="exp-dd-wrap align-left" id="exp-fmt-img-dd">
              <button type="button" class="exp-fmt-chip accent" data-ddtoggle="exp-fmt-img-dd" title="Pegar o insertar imagen (firma, croquis, timbre) en el formulario">🖼 Imagen ▾</button>
              <div class="exp-dd-menu" style="min-width:225px;">
                <div class="exp-dd-head">Imágenes en el formulario (Pantalla + PDF)</div>
                <button type="button" class="exp-dd-item" id="exp-img-paste-btn">
                  <span>📋 Pegar imagen</span>
                  <span class="exp-acc-pg">Ctrl+V</span>
                </button>
                <button type="button" class="exp-dd-item" id="exp-img-file-btn">
                  <span>📁 Insertar desde archivo…</span>
                  <span class="exp-acc-pg">PNG/JPG</span>
                </button>
                <div class="exp-dd-sep"></div>
                <div style="padding:5px 10px 7px; font-size:10.5px; color:#94a3b8; line-height:1.35;">
                  También puedes pulsar <b>Ctrl+V</b> en cualquier parte del formulario. Arrastra la imagen para ubicarla (ej. Firma o Croquis) y usa las esquinas para escalar.
                </div>
              </div>
              <input type="file" id="exp-img-file-input" accept="image/*" style="display:none;" />
            </div>
            <span class="exp-fmt-scope" id="exp-fmt-scope">Global</span>
          </div>
        </div>
      ` : '';

      body.innerHTML = `
        <div class="exp-workspace ${showSidebar ? '' : 'sidebar-hidden'}" id="exp-workspace">
          <aside class="exp-left-panel" id="exp-left-panel">
            ${leftHtml}
          </aside>
          <div class="exp-stage-col">
            ${editBarHtml}
            <div class="${stageCls.join(' ')}" id="exp-pdf-stage" style="--exp-page-w:${Math.round(baseW * _pdfZoomPct / 100)}px;">
              ${rightHtml}
            </div>
          </div>
        </div>
      `;

      const stage = document.getElementById('exp-pdf-stage');
      const leftPanel = document.getElementById('exp-left-panel');
      if (!stage) return;

      // Bind Left Collapsible Inspector -> updates Right live PDF + CAD Model
      if (leftPanel) {
        const modelPushKeys = new Set(['proyecto', 'comuna', 'region', 'direccion', 'rolSii', 'manzana', 'lote', 'poblacion', 'cipNum', 'cipFecha', 'propietario', 'propietarioRut', 'propietarioEmail', 'propietarioTel', 'arquitecto', 'arquitectoRut', 'arquitectoPatente', 'arquitectoEmail', 'arquitectoTel', 'constructor', 'constructorRut', 'cbrFojas', 'cbrNum', 'cbrAnio', 'cbrCiudad', 'peNum', 'peDate', 'terrenoM2', 'existM2']);

        // Opening an accordion smoothly scrolls the right PDF form to that page
        leftPanel.querySelectorAll('details.exp-acc[data-scrollpg]').forEach(det => {
          det.addEventListener('toggle', () => {
            if (det.open) {
              const pg = document.getElementById(`exp-p${det.dataset.scrollpg}`);
              if (pg) pg.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        });

        leftPanel.querySelectorAll('[data-lf]').forEach(el => {
          const ev = el.tagName === 'SELECT' ? 'change' : 'input';
          el.addEventListener(ev, () => {
            const k = el.dataset.lf;
            f[k] = el.value;
            patchInteractivePdfValues(false);
            if (modelPushKeys.has(k)) schedulePushFormToModel();
            else save();
          });
        });
        leftPanel.querySelectorAll('[data-lfnum]').forEach(el => {
          el.addEventListener('input', () => {
            const k = el.dataset.lfnum;
            f[k] = parseFloat(el.value) || 0;
            if (k === 'ocupExist' || k === 'ocupProp') f.aumentoOcupOverride = null;
            if (k === 'existM2' && f.existM2 > 0) f.rdSup = `${fmtNum(f.existM2)} m²`;
            patchInteractivePdfValues(false);
            if (modelPushKeys.has(k)) schedulePushFormToModel();
            else save();
          });
        });
        leftPanel.querySelectorAll('[data-lfchk]').forEach(el => {
          el.addEventListener('change', () => {
            f[el.dataset.lfchk] = Boolean(el.checked);
            patchInteractivePdfValues(false);
            save();
          });
        });
        leftPanel.querySelectorAll('[data-lfant]').forEach(el => {
          el.addEventListener('change', () => {
            ac[el.dataset.lfant] = Boolean(el.checked);
            patchInteractivePdfValues(false);
            save();
          });
        });
        leftPanel.querySelectorAll('[data-lfant113]').forEach(el => {
          el.addEventListener('change', () => {
            ant113[el.dataset.lfant113] = Boolean(el.checked);
            patchInteractivePdfValues(false);
            save();
          });
        });
        leftPanel.querySelectorAll('[data-lr61]').forEach(el => {
          el.addEventListener('input', () => {
            const [ri, key] = el.dataset.lr61.split(':');
            if (rows61[parseInt(ri, 10)]) rows61[parseInt(ri, 10)][key] = el.value;
            patchInteractivePdfValues(false);
            save();
          });
        });
        leftPanel.querySelector('#exp-arch-save')?.addEventListener('click', () => {
          if (saveArchitectProfile(f)) {
            bridge?.showToast?.('★ Perfil de Arquitecto guardado (se cargará automáticamente en nuevos proyectos)', 3200);
          }
        });
        leftPanel.querySelector('#exp-arch-load')?.addEventListener('click', () => {
          const prof = loadArchitectProfile();
          if (!prof) {
            bridge?.showToast?.('Aún no has guardado un Perfil de Arquitecto');
            return;
          }
          for (const k of Object.keys(prof)) {
            if (prof[k]) f[k] = prof[k];
          }
          patchInteractivePdfValues(true);
          patchLeftInspectorValues();
          schedulePushFormToModel();
          bridge?.showToast?.('✓ Perfil de Arquitecto aplicado');
        });
        leftPanel.querySelector('#exp-left-autonote')?.addEventListener('click', () => {
          const parts = [];
          if (fid === '1-1.3') {
            const m113 = computeForm113Metrics(exp);
            parts.push(`Ampliación de vivienda acogida al Art. 5.1.4 N°2A OGUC y Art. 166 LGUC. Superficie existente: ${fmtNum(m113.totE)} m², ampliación proyectada: ${fmtNum(m113.totA)} m², total: ${fmtNum(m113.totAll)} m² (≤ 140 m² Art. 6.1.11 OGUC).`);
          } else {
            if (f.ocupExist > 0 || f.ocupProp > 0) {
              const d = f.ocupProp - f.ocupExist;
              const varTxt = d < 0 ? `disminuye en ${Math.abs(d)} personas` : (d > 0 ? `aumenta en ${d} personas` : 'se mantiene sin variación');
              parts.push(`Según cuadro de cálculo Art. 4.2.4 OGUC adjunto en planimetría, la carga de ocupación pasa de ${f.ocupExist} a ${f.ocupProp} personas (${varTxt}).`);
            }
            if (f.terrenoM2 > 0 || f.existM2 > 0) {
              parts.push(`Superficie predio: ${fmtNum(f.terrenoM2)} m². Superficie existente: ${fmtNum(f.existM2)} m². Obra menor sin alteración de elementos estructurales (Art. 5.1.4 N°1B OGUC).`);
            }
          }
          if (f.zonaPrc) parts.push(`Zona P.R.C. según C.I.P. N° ${f.cipNum || '-'}: ${f.zonaPrc}.`);
          f.notasEspeciales = parts.join(' ');
          patchInteractivePdfValues(true);
          patchLeftInspectorValues();
          save();
          document.getElementById('exp-p4')?.scrollIntoView({ behavior: 'smooth', block: 'end' });
          bridge?.showToast?.('✨ Nota técnica insertada en Página 4');
        });
      }

      // Flash recently auto-synced fields once on open
      if (_lastSyncedKeys.size > 0) {
        const keyToBinds = {
          comuna: ['comunaUpper', 'comuna'],
          direccion: ['propVia', 'propNum', 'propNumLocal'],
          region: ['region'],
          rolSii: ['rolSii'],
          cipNum: ['cipNum'],
          cipFecha: ['cipFecha'],
          propietario: ['propietario', 'declNombre'],
          propietarioRut: ['propietarioRut', 'declRut'],
          arquitecto: ['arquitecto'],
          arquitectoRut: ['arquitectoRut'],
          arquitectoPatente: ['arquitectoPatente'],
          terrenoM2: ['terrenoM2Str'],
          existM2: ['rdSupAuto', 'f113_p1E'],
          rdSup: ['rdSupAuto'],
          f113_p1Exist: ['f113_p1E', 'f113_p1T', 'f113_totE', 'f113_totAll'],
          f113_p1Amp: ['f113_p1A', 'f113_p1T', 'f113_totA', 'f113_totAll'],
          f113_supOcupP1: ['f113_supOcupP1Str'],
          aumentoOcup: ['aumentoOcup', 'densidadOcup', 'cesionDens', 'cesionPct']
        };
        _lastSyncedKeys.forEach(k => {
          (keyToBinds[k] || [k]).forEach(b => {
            stage.querySelectorAll(`[data-bind="${b}"]`).forEach(el => el.classList.add('just-updated'));
          });
        });
        _lastSyncedKeys.clear();
      }

      // === APPLE TOP WRITING BAR (Formula-bar style comfortable editor above full-width form) ===
      const editBar = document.getElementById('exp-edit-bar');
      const editableEls = Array.from(stage.querySelectorAll('[data-bind]')).filter(el => !el.readOnly && !el.disabled);
      let _activeBarEl = null;

      const syncBarFromSheetEl = (sheetEl) => {
        if (!editBar || !sheetEl) return;
        const ebInp = document.getElementById('exp-eb-input');
        const ebSel = document.getElementById('exp-eb-select');
        const ebTa = document.getElementById('exp-eb-ta');
        if (!ebInp || !ebSel || !ebTa) return;
        if (sheetEl.tagName === 'SELECT') {
          if (ebSel.value !== sheetEl.value) ebSel.value = sheetEl.value;
        } else if (sheetEl.tagName === 'TEXTAREA') {
          if (ebTa.value !== sheetEl.value) ebTa.value = sheetEl.value;
        } else {
          if (ebInp.value !== sheetEl.value) ebInp.value = sheetEl.value;
        }
      };

      const activateBarField = (sheetEl, opts = {}) => {
        if (!editBar || !sheetEl) return;
        const idx = editableEls.indexOf(sheetEl);
        if (_activeBarEl && _activeBarEl !== sheetEl) _activeBarEl.classList.remove('is-bar-active');
        _activeBarEl = sheetEl;
        sheetEl.classList.add('is-bar-active');

        const bind = sheetEl.dataset.bind || '';
        const lblEl = document.getElementById('exp-eb-label');
        const syncEl = document.getElementById('exp-eb-sync');
        const ebInp = document.getElementById('exp-eb-input');
        const ebSel = document.getElementById('exp-eb-select');
        const ebTa = document.getElementById('exp-eb-ta');
        const startBtn = document.getElementById('exp-eb-start');
        const cntEl = document.getElementById('exp-eb-counter');
        const arrEl = document.getElementById('exp-eb-arrows');

        if (lblEl) lblEl.textContent = EXP_FIELD_LABELS[bind] || sheetEl.placeholder || bind;
        if (syncEl) syncEl.style.display = sheetEl.classList.contains('is-synced') ? 'inline-flex' : 'none';
        if (startBtn) startBtn.style.display = 'none';
        if (cntEl && idx >= 0) {
          cntEl.style.display = 'inline-block';
          cntEl.textContent = `${idx + 1} / ${editableEls.length}`;
        }
        if (arrEl) arrEl.style.display = 'inline-flex';

        let activeCtrl = ebInp;
        if (sheetEl.tagName === 'SELECT') {
          ebInp.style.display = 'none';
          ebTa.style.display = 'none';
          ebSel.style.display = '';
          ebSel.innerHTML = sheetEl.innerHTML;
          ebSel.value = sheetEl.value;
          activeCtrl = ebSel;
          editBar.classList.remove('is-multiline');
        } else if (sheetEl.tagName === 'TEXTAREA') {
          ebInp.style.display = 'none';
          ebSel.style.display = 'none';
          ebTa.style.display = '';
          ebTa.placeholder = sheetEl.placeholder || 'Escribir texto…';
          ebTa.value = sheetEl.value;
          activeCtrl = ebTa;
          editBar.classList.add('is-multiline');
        } else {
          ebSel.style.display = 'none';
          ebTa.style.display = 'none';
          ebInp.style.display = '';
          ebInp.placeholder = sheetEl.placeholder || `Escribir ${EXP_FIELD_LABELS[bind] || ''}…`;
          ebInp.value = sheetEl.value;
          activeCtrl = ebInp;
          editBar.classList.remove('is-multiline');
        }

        if (opts.scroll) {
          sheetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (typeof syncFmtBarFromActive === 'function') syncFmtBarFromActive();
        if (opts.focusBar && activeCtrl) {
          activeCtrl.focus({ preventScroll: true });
          if (activeCtrl.tagName === 'INPUT' && typeof activeCtrl.setSelectionRange === 'function') {
            const len = activeCtrl.value.length;
            try { activeCtrl.setSelectionRange(len, len); } catch (_) {}
          }
        }
      };

      const stepBarField = (delta) => {
        if (!editableEls.length) return;
        const curIdx = _activeBarEl ? editableEls.indexOf(_activeBarEl) : -1;
        const nextIdx = curIdx < 0
          ? (delta > 0 ? 0 : editableEls.length - 1)
          : (curIdx + delta + editableEls.length) % editableEls.length;
        activateBarField(editableEls[nextIdx], { focusBar: true, scroll: true });
      };

      let syncFmtBarFromActive = () => {};

      if (editBar) {
        const ebInp = document.getElementById('exp-eb-input');
        const ebSel = document.getElementById('exp-eb-select');
        const ebTa = document.getElementById('exp-eb-ta');

        const pushBarEdit = (val) => {
          if (!_activeBarEl) return;
          _activeBarEl.value = val;
          autoFitExpInputEl(_activeBarEl);
          const pushes = applyInteractiveFieldEdit(exp, _activeBarEl.dataset.bind, val);
          patchInteractivePdfValues(false, _activeBarEl);
          patchLeftInspectorValues();
          if (pushes) schedulePushFormToModel();
          else save();
        };

        ebInp?.addEventListener('focus', () => {
          if (!_activeBarEl && editableEls.length) {
            const firstEmpty = editableEls.find(el => !String(el.value || '').trim()) || editableEls[0];
            activateBarField(firstEmpty, { focusBar: false, scroll: true });
          }
        });
        ebInp?.addEventListener('input', () => pushBarEdit(ebInp.value));
        ebInp?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            stepBarField(e.shiftKey ? -1 : 1);
          }
        });
        ebSel?.addEventListener('change', () => pushBarEdit(ebSel.value));
        ebTa?.addEventListener('input', () => pushBarEdit(ebTa.value));

        document.getElementById('exp-eb-start')?.addEventListener('click', () => {
          if (!editableEls.length) return;
          const firstEmpty = editableEls.find(el => !String(el.value || '').trim()) || editableEls[0];
          activateBarField(firstEmpty, { focusBar: true, scroll: true });
        });
        document.getElementById('exp-eb-prev')?.addEventListener('click', () => stepBarField(-1));
        document.getElementById('exp-eb-next')?.addEventListener('click', () => stepBarField(1));

        // Sections dropdown inside top writing bar
        const secWrap = document.getElementById('exp-eb-sec-dd');
        secWrap?.querySelector('[data-ddtoggle]')?.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const willOpen = !secWrap.classList.contains('open');
          closeAllExpDropdowns(willOpen ? secWrap : null);
          secWrap.classList.toggle('open', willOpen);
        });
        secWrap?.querySelectorAll('[data-jumpsec]').forEach(btn => {
          btn.addEventListener('click', () => {
            closeAllExpDropdowns();
            const sec = jumpSections[parseInt(btn.dataset.jumpsec, 10)];
            if (!sec) return;
            const target = editableEls.find(el => el.dataset.bind === sec.bind);
            if (target) {
              activateBarField(target, { focusBar: true, scroll: true });
            } else {
              document.getElementById(`exp-p${sec.page}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        });

        // === ROW 2: MODEL-STYLE TEXT PARAMETERS BAR (v161) ===
        const fmtFont = document.getElementById('exp-fmt-font');
        const fmtSize = document.getElementById('exp-fmt-size');
        const fmtBold = document.getElementById('exp-fmt-bold');
        const fmtItalic = document.getElementById('exp-fmt-italic');
        const fmtUnder = document.getElementById('exp-fmt-under');
        const fmtUpper = document.getElementById('exp-fmt-upper');
        const fmtColor = document.getElementById('exp-fmt-color');
        const fmtLh = document.getElementById('exp-fmt-lh');
        const fmtLs = document.getElementById('exp-fmt-ls');
        const fmtScope = document.getElementById('exp-fmt-scope');
        const symWrap = document.getElementById('exp-fmt-sym-dd');
        const moreWrap = document.getElementById('exp-fmt-more-dd');

        const getActiveBind = () => (_activeBarEl && _activeBarEl.dataset.bind) ? _activeBarEl.dataset.bind : '';

        const refreshAllSheetStyles = () => {
          stage.querySelectorAll('.exp-f[data-bind]').forEach(el => {
            applyLiveStyleToSheetEl(el, resolveExpFieldStyle(exp, el.dataset.bind));
          });
        };

        const mutateStyle = (patch) => {
          const bind = getActiveBind();
          if (bind) {
            if (!exp.form.fieldStyles || typeof exp.form.fieldStyles !== 'object') exp.form.fieldStyles = {};
            const cur = exp.form.fieldStyles[bind] || {};
            exp.form.fieldStyles[bind] = { ...cur, ...patch };
            const resolved = resolveExpFieldStyle(exp, bind);
            stage.querySelectorAll(`.exp-f[data-bind="${bind}"]`).forEach(el => applyLiveStyleToSheetEl(el, resolved));
          } else {
            if (!exp.form.globalTextStyle || typeof exp.form.globalTextStyle !== 'object') exp.form.globalTextStyle = {};
            exp.form.globalTextStyle = { ...exp.form.globalTextStyle, ...patch };
            refreshAllSheetStyles();
          }
          save();
          syncFmtBarFromActive();
        };

        syncFmtBarFromActive = () => {
          const bind = getActiveBind();
          const st = resolveExpFieldStyle(exp, bind);
          if (fmtFont) fmtFont.value = st.font || 'Arial';
          if (fmtSize && document.activeElement !== fmtSize) {
            fmtSize.value = (Number(st.sizePt) > 0) ? String(st.sizePt) : '';
          }
          fmtBold?.classList.toggle('active', Boolean(st.bold));
          fmtItalic?.classList.toggle('active', Boolean(st.italic));
          fmtUnder?.classList.toggle('active', Boolean(st.underline));
          fmtUpper?.classList.toggle('active', Boolean(st.upper));
          editBar.querySelectorAll('[data-efalign]').forEach(b => {
            b.classList.toggle('active', b.dataset.efalign === (st.align || ''));
          });
          if (fmtColor) fmtColor.value = st.color || '#000000';
          editBar.querySelectorAll('[data-efcol]').forEach(b => {
            b.classList.toggle('active', (b.dataset.efcol || '').toLowerCase() === (st.color || '#000000').toLowerCase());
          });
          if (fmtLh && document.activeElement !== fmtLh) fmtLh.value = String(st.lineHeight || 1.24);
          if (fmtLs && document.activeElement !== fmtLs) fmtLs.value = String(st.letterSpacing || 0);
          if (fmtScope) fmtScope.textContent = bind ? 'Casilla activa' : 'Todo el form.';
        };
        syncFmtBarFromActive();

        fmtFont?.addEventListener('change', () => mutateStyle({ font: fmtFont.value }));
        fmtSize?.addEventListener('input', () => {
          const raw = fmtSize.value.trim();
          const n = raw === '' ? 0 : Math.max(5, Math.min(16, parseFloat(raw) || 0));
          mutateStyle({ sizePt: n });
        });
        fmtBold?.addEventListener('click', () => {
          const cur = resolveExpFieldStyle(exp, getActiveBind());
          mutateStyle({ bold: !cur.bold });
        });
        fmtItalic?.addEventListener('click', () => {
          const cur = resolveExpFieldStyle(exp, getActiveBind());
          mutateStyle({ italic: !cur.italic });
        });
        fmtUnder?.addEventListener('click', () => {
          const cur = resolveExpFieldStyle(exp, getActiveBind());
          mutateStyle({ underline: !cur.underline });
        });
        fmtUpper?.addEventListener('click', () => {
          const cur = resolveExpFieldStyle(exp, getActiveBind());
          mutateStyle({ upper: !cur.upper });
        });
        editBar.querySelectorAll('[data-efalign]').forEach(btn => {
          btn.addEventListener('click', () => {
            const cur = resolveExpFieldStyle(exp, getActiveBind());
            const next = (cur.align === btn.dataset.efalign) ? '' : btn.dataset.efalign;
            mutateStyle({ align: next });
          });
        });

        // Symbols dropdown (Ω ▾)
        symWrap?.querySelector('[data-ddtoggle]')?.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const willOpen = !symWrap.classList.contains('open');
          closeAllExpDropdowns(willOpen ? symWrap : null);
          symWrap.classList.toggle('open', willOpen);
        });
        symWrap?.querySelectorAll('[data-efsym]').forEach(btn => {
          btn.addEventListener('click', () => {
            const sym = btn.dataset.efsym || '';
            closeAllExpDropdowns();
            if (!_activeBarEl && editableEls.length) {
              activateBarField(editableEls[0], { focusBar: false, scroll: false });
            }
            const ctrl = (_activeBarEl && _activeBarEl.tagName === 'TEXTAREA') ? ebTa : ebInp;
            if (!ctrl || ctrl.style.display === 'none') return;
            const s0 = ctrl.selectionStart ?? ctrl.value.length;
            const s1 = ctrl.selectionEnd ?? ctrl.value.length;
            ctrl.value = ctrl.value.slice(0, s0) + sym + ctrl.value.slice(s1);
            pushBarEdit(ctrl.value);
            ctrl.focus();
            try { ctrl.setSelectionRange(s0 + sym.length, s0 + sym.length); } catch (_) {}
          });
        });

        // More parameters dropdown (••• ▾)
        moreWrap?.querySelector('[data-ddtoggle]')?.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const willOpen = !moreWrap.classList.contains('open');
          closeAllExpDropdowns(willOpen ? moreWrap : null);
          moreWrap.classList.toggle('open', willOpen);
        });
        moreWrap?.querySelectorAll('[data-efcol]').forEach(btn => {
          btn.addEventListener('click', () => mutateStyle({ color: btn.dataset.efcol || '#000000' }));
        });
        fmtColor?.addEventListener('input', () => mutateStyle({ color: fmtColor.value || '#000000' }));
        fmtLh?.addEventListener('input', () => {
          const n = Math.max(0.9, Math.min(2.0, parseFloat(fmtLh.value) || 1.24));
          mutateStyle({ lineHeight: n });
        });
        fmtLs?.addEventListener('input', () => {
          const n = Math.max(-0.5, Math.min(3.0, parseFloat(fmtLs.value) || 0));
          mutateStyle({ letterSpacing: n });
        });
        document.getElementById('exp-fmt-apply-all')?.addEventListener('click', () => {
          const st = resolveExpFieldStyle(exp, getActiveBind());
          exp.form.globalTextStyle = { ...st };
          exp.form.fieldStyles = {};
          refreshAllSheetStyles();
          save();
          closeAllExpDropdowns();
          syncFmtBarFromActive();
          B()?.showToast?.('✓ Formato de texto aplicado a todo el formulario', 2600);
        });
        document.getElementById('exp-fmt-reset')?.addEventListener('click', () => {
          const bind = getActiveBind();
          if (bind && exp.form.fieldStyles && exp.form.fieldStyles[bind]) {
            delete exp.form.fieldStyles[bind];
            stage.querySelectorAll(`.exp-f[data-bind="${bind}"]`).forEach(el => applyLiveStyleToSheetEl(el, resolveExpFieldStyle(exp, bind)));
            B()?.showToast?.('↺ Casilla restablecida al estándar MINVU', 2200);
          } else {
            exp.form.globalTextStyle = {};
            exp.form.fieldStyles = {};
            refreshAllSheetStyles();
            B()?.showToast?.('↺ Todo el formulario restablecido a Arial Regular Negro', 2400);
          }
          save();
          closeAllExpDropdowns();
          syncFmtBarFromActive();
        });

        // === FORM IMAGES: PASTE (Ctrl+V), INSERT FILE, DRAG, RESIZE, DUPLICATE, DELETE (v163) ===
        let _selectedFormImgId = '';

        const getMostVisiblePageNum = () => {
          const pages = Array.from(stage.querySelectorAll('.exp-pdf-page'));
          if (!pages.length) return 1;
          const stRect = stage.getBoundingClientRect();
          const midY = stRect.top + stRect.height * 0.45;
          let bestPg = 1, bestDist = Infinity;
          for (const p of pages) {
            const r = p.getBoundingClientRect();
            const cY = r.top + r.height * 0.5;
            const d = Math.abs(cY - midY);
            if (d < bestDist) {
              bestDist = d;
              bestPg = parseInt(p.dataset.page, 10) || 1;
            }
          }
          return bestPg;
        };

        const refreshPageImageLayer = (pageNum) => {
          const layer = stage.querySelector(`.exp-img-layer[data-imglayer="${pageNum}"]`);
          if (!layer) return;
          layer.innerHTML = buildFormPageImagesHtml(exp, fid, pageNum, _selectedFormImgId);
          bindImageLayerEvents(layer, pageNum);
        };

        const refreshAllImageLayers = () => {
          stage.querySelectorAll('.exp-img-layer').forEach(layer => {
            const pg = parseInt(layer.dataset.imglayer, 10) || 1;
            layer.innerHTML = buildFormPageImagesHtml(exp, fid, pg, _selectedFormImgId);
            bindImageLayerEvents(layer, pg);
          });
        };

        const selectFormImage = (imgId) => {
          _selectedFormImgId = imgId || '';
          stage.querySelectorAll('.exp-img-item').forEach(el => {
            el.classList.toggle('is-selected', Boolean(_selectedFormImgId) && el.dataset.expimg === _selectedFormImgId);
          });
        };

        const addImageBlobToForm = async (blob, targetPage = null) => {
          if (!blob) return;
          try {
            const prep = await prepareFormImageData(blob);
            if (!Array.isArray(exp.form.images)) exp.form.images = [];
            const pg = targetPage || getMostVisiblePageNum();
            const pageEl = stage.querySelector(`.exp-pdf-page[data-page="${pg}"]`);
            const pageRatio = (pageEl && pageEl.clientWidth > 0 && pageEl.clientHeight > 0)
              ? (pageEl.clientWidth / pageEl.clientHeight)
              : (fid === '1-1.3' ? (612 / 792) : (595.2 / 841.92));
            const imgAspect = prep.natW / Math.max(1, prep.natH);
            const wPct = imgAspect > 1.8 ? 24 : 26;
            const hPct = Math.min(48, Math.max(4, (wPct / imgAspect) * pageRatio));
            const newIm = {
              id: 'fimg_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
              formId: fid,
              page: pg,
              xPct: +(Math.max(4, (100 - wPct) * 0.5)).toFixed(2),
              yPct: +(Math.max(6, (100 - hPct) * 0.42)).toFixed(2),
              wPct: +wPct.toFixed(2),
              hPct: +hPct.toFixed(2),
              dataUrl: prep.dataUrl,
              natW: prep.natW,
              natH: prep.natH,
              multiply: true
            };
            exp.form.images.push(newIm);
            _selectedFormImgId = newIm.id;
            save();
            refreshPageImageLayer(pg);
            B()?.showToast?.(`✓ Imagen insertada en Página ${pg} · Arrastra para ubicarla y escala desde las esquinas`, 3200);
          } catch (err) {
            B()?.showToast?.('⚠ No se pudo insertar la imagen: ' + (err?.message || 'formato no compatible'), 3000);
          }
        };

        const bindImageLayerEvents = (layer, pageNum) => {
          const pageEl = layer.closest('.exp-pdf-page');
          if (!pageEl) return;
          layer.querySelectorAll('.exp-img-item').forEach(itemEl => {
            const imgId = itemEl.dataset.expimg;
            const getIm = () => (exp.form.images || []).find(x => x && x.id === imgId);

            // Mini action bar buttons (Sin fondo / Duplicar / Eliminar)
            itemEl.querySelectorAll('[data-imgact]').forEach(btn => {
              btn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
              btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const im = getIm();
                if (!im) return;
                const act = btn.dataset.imgact;
                if (act === 'mul') {
                  im.multiply = !(im.multiply !== false);
                  save();
                  refreshPageImageLayer(pageNum);
                  B()?.showToast?.(im.multiply ? 'Fondo blanco oculto (modo firma)' : 'Fondo sólido activado', 2000);
                } else if (act === 'dup') {
                  const copy = {
                    ...im,
                    id: 'fimg_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
                    xPct: Math.min(95 - im.wPct, im.xPct + 3),
                    yPct: Math.min(95 - im.hPct, im.yPct + 4)
                  };
                  exp.form.images.push(copy);
                  _selectedFormImgId = copy.id;
                  save();
                  refreshPageImageLayer(pageNum);
                  B()?.showToast?.('⧉ Imagen duplicada · Arrastra a su destino', 2200);
                } else if (act === 'del') {
                  exp.form.images = (exp.form.images || []).filter(x => x && x.id !== imgId);
                  if (_selectedFormImgId === imgId) _selectedFormImgId = '';
                  save();
                  refreshPageImageLayer(pageNum);
                  B()?.showToast?.('🗑 Imagen eliminada del formulario', 2000);
                }
              });
            });

            // Corner resize handles (preserve aspect ratio cleanly)
            itemEl.querySelectorAll('[data-imghdl]').forEach(hdl => {
              hdl.addEventListener('pointerdown', (ev) => {
                ev.stopPropagation();
                ev.preventDefault();
                selectFormImage(imgId);
                const im = getIm();
                if (!im) return;
                const corner = hdl.dataset.imghdl;
                const pRect = pageEl.getBoundingClientRect();
                if (pRect.width <= 10 || pRect.height <= 10) return;
                const startX = ev.clientX, startY = ev.clientY;
                const orig = { x: im.xPct, y: im.yPct, w: im.wPct, h: im.hPct };
                const aspectPct = orig.h / Math.max(0.5, orig.w);
                try { hdl.setPointerCapture(ev.pointerId); } catch (_) {}

                const onMove = (mv) => {
                  const dxPct = ((mv.clientX - startX) / pRect.width) * 100;
                  let nw = orig.w, nh = orig.h, nx = orig.x, ny = orig.y;
                  if (corner === 'se' || corner === 'ne') {
                    nw = Math.max(4, Math.min(100 - orig.x, orig.w + dxPct));
                    nh = nw * aspectPct;
                    if (corner === 'ne') ny = orig.y + (orig.h - nh);
                  } else {
                    nw = Math.max(4, Math.min(orig.x + orig.w, orig.w - dxPct));
                    nh = nw * aspectPct;
                    nx = orig.x + (orig.w - nw);
                    if (corner === 'nw') ny = orig.y + (orig.h - nh);
                  }
                  if (ny < 0) { ny = 0; }
                  if (nx < 0) { nx = 0; }
                  im.xPct = +nx.toFixed(3);
                  im.yPct = +ny.toFixed(3);
                  im.wPct = +nw.toFixed(3);
                  im.hPct = +nh.toFixed(3);
                  itemEl.style.left = `${im.xPct}%`;
                  itemEl.style.top = `${im.yPct}%`;
                  itemEl.style.width = `${im.wPct}%`;
                  itemEl.style.height = `${im.hPct}%`;
                };
                const onUp = () => {
                  hdl.removeEventListener('pointermove', onMove);
                  hdl.removeEventListener('pointerup', onUp);
                  hdl.removeEventListener('pointercancel', onUp);
                  save();
                };
                hdl.addEventListener('pointermove', onMove);
                hdl.addEventListener('pointerup', onUp);
                hdl.addEventListener('pointercancel', onUp);
              });
            });

            // Drag image to move anywhere on page
            itemEl.addEventListener('pointerdown', (ev) => {
              if (ev.target.closest('[data-imghdl]') || ev.target.closest('.exp-img-bar')) return;
              ev.stopPropagation();
              ev.preventDefault();
              selectFormImage(imgId);
              const im = getIm();
              if (!im) return;
              const pRect = pageEl.getBoundingClientRect();
              if (pRect.width <= 10 || pRect.height <= 10) return;
              const startX = ev.clientX, startY = ev.clientY;
              const origX = im.xPct, origY = im.yPct;
              try { itemEl.setPointerCapture(ev.pointerId); } catch (_) {}

              const onMove = (mv) => {
                const dxPct = ((mv.clientX - startX) / pRect.width) * 100;
                const dyPct = ((mv.clientY - startY) / pRect.height) * 100;
                im.xPct = +Math.max(0, Math.min(100 - im.wPct, origX + dxPct)).toFixed(3);
                im.yPct = +Math.max(0, Math.min(100 - im.hPct, origY + dyPct)).toFixed(3);
                itemEl.style.left = `${im.xPct}%`;
                itemEl.style.top = `${im.yPct}%`;
              };
              const onUp = () => {
                itemEl.removeEventListener('pointermove', onMove);
                itemEl.removeEventListener('pointerup', onUp);
                itemEl.removeEventListener('pointercancel', onUp);
                save();
              };
              itemEl.addEventListener('pointermove', onMove);
              itemEl.addEventListener('pointerup', onUp);
              itemEl.addEventListener('pointercancel', onUp);
            });
          });
        };

        // Initial bind of any saved images on all pages
        refreshAllImageLayers();

        // Click on empty page deselects selected image
        stage.addEventListener('pointerdown', (ev) => {
          if (!ev.target.closest('.exp-img-item') && _selectedFormImgId) {
            selectFormImage('');
          }
        });

        // Imagen ▾ dropdown controls
        const imgWrap = document.getElementById('exp-fmt-img-dd');
        const imgFileInput = document.getElementById('exp-img-file-input');
        imgWrap?.querySelector('[data-ddtoggle]')?.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const willOpen = !imgWrap.classList.contains('open');
          closeAllExpDropdowns(willOpen ? imgWrap : null);
          imgWrap.classList.toggle('open', willOpen);
        });
        document.getElementById('exp-img-file-btn')?.addEventListener('click', () => {
          closeAllExpDropdowns();
          if (imgFileInput) {
            imgFileInput.value = '';
            imgFileInput.click();
          }
        });
        imgFileInput?.addEventListener('change', () => {
          const file = imgFileInput.files && imgFileInput.files[0];
          if (file) addImageBlobToForm(file);
        });
        document.getElementById('exp-img-paste-btn')?.addEventListener('click', async () => {
          closeAllExpDropdowns();
          if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
            try {
              const items = await navigator.clipboard.read();
              for (const ci of items) {
                const imgType = ci.types.find(t => t.startsWith('image/'));
                if (imgType) {
                  const blob = await ci.getType(imgType);
                  await addImageBlobToForm(blob);
                  return;
                }
              }
              B()?.showToast?.('No hay una imagen en el portapapeles · Copia una imagen o usa Insertar desde archivo', 3000);
              return;
            } catch (_) {
              // Safari / restricted permissions fallback
            }
          }
          B()?.showToast?.('Pulsa Ctrl+V / ⌘V para pegar la imagen o elige "Insertar desde archivo"', 3200);
        });

        // Expose active image paste / delete handlers for the single modal-level paste & keydown listeners
        window._expActiveFormPasteImg = (blob) => addImageBlobToForm(blob);
        window._expActiveFormDeleteSelectedImg = () => {
          if (!_selectedFormImgId) return false;
          const im = (exp.form.images || []).find(x => x && x.id === _selectedFormImgId);
          if (!im) return false;
          const pg = im.page;
          exp.form.images = (exp.form.images || []).filter(x => x && x.id !== _selectedFormImgId);
          _selectedFormImgId = '';
          save();
          refreshPageImageLayer(pg);
          B()?.showToast?.('🗑 Imagen eliminada del formulario', 2000);
          return true;
        };
      }

      // Auto-shrink overflowing fields (e.g. long emails like francocartesmartinez@gmail.com) cleanly on open & resize
      hydrateFormBgImages(stage);
      requestAnimationFrame(() => autoFitAllExpFields(stage));
      setTimeout(() => autoFitAllExpFields(stage), 140);

      // Bind direct typing / selection directly on the PDF pages -> mirrors to Top Writing Bar + Left Inspector + CAD Model live
      stage.querySelectorAll('[data-bind]').forEach(el => {
        if (el.readOnly) return;
        const evName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener('focus', () => activateBarField(el, { focusBar: false, scroll: false }));
        el.addEventListener('click', () => activateBarField(el, { focusBar: false, scroll: false }));
        el.addEventListener(evName, () => {
          autoFitExpInputEl(el);
          const pushes = applyInteractiveFieldEdit(exp, el.dataset.bind, el.value);
          patchInteractivePdfValues(false, el);
          patchLeftInspectorValues();
          syncBarFromSheetEl(el);
          if (pushes) schedulePushFormToModel();
          else save();
        });
      });

      // Bind direct checkbox clicks directly on the official MINVU squares (1-1.2 & 1-1.3)
      stage.querySelectorAll('[data-chk]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.chk;
          if (id === 'ito_si') f.hasIto = true;
          else if (id === 'ito_no') f.hasIto = false;
          else if (id === 'rev_si') f.hasRevisor = true;
          else if (id === 'rev_no') f.hasRevisor = false;
          else if (id === 'uso_todo') f.usoPublico = 'todo';
          else if (id === 'uso_parte') f.usoPublico = 'parte';
          else if (id === 'uso_no') f.usoPublico = 'no';
          else if (id === 'prot_no') f.proteccionOficial = 'no';
          else if (id === 'prot_si') f.proteccionOficial = (f.proteccionOficial === 'no' ? 'zch' : f.proteccionOficial);
          else if (id === 'prot_zch') f.proteccionOficial = 'zch';
          else if (id === 'prot_ich') f.proteccionOficial = 'ich';
          else if (id === 'prot_zoit') f.proteccionOficial = 'zoit';
          else if (id === 'prot_otro') f.proteccionOficial = 'otro';
          else if (id.startsWith('ant_')) {
            const k = id.slice(4);
            ac[k] = !(k === 'croquis' ? ac.croquis !== false : Boolean(ac[k]));
          } else if (id === 'f113_alt') f.f113_alt = !f.f113_alt;
          else if (id === 'f113_demo') f.f113_demo = !f.f113_demo;
          else if (id === 'f113_est_si') f.f113_estCap6 = true;
          else if (id === 'f113_est_no') f.f113_estCap6 = false;
          else if (id === 'f113_revc_si') f.f113_hasRevCalc = true;
          else if (id === 'f113_revc_no') f.f113_hasRevCalc = false;
          else if (id === 'f113_t_vs') f.f113_tipoAmp = 'vivienda_social';
          else if (id === 'f113_t_is') f.f113_tipoAmp = 'infra_sanitaria';
          else if (id === 'f113_t_vp') f.f113_tipoAmp = 'vivienda_progresiva';
          else if (id === 'f113_t_520') f.f113_tipoAmp = 'hasta_520uf';
          else if (id === 'f113_nres_si') f.f113_normRes = 'si';
          else if (id === 'f113_nres_no') f.f113_normRes = 'no';
          else if (id === 'f113_nrie_no') f.f113_normRiesgo = 'no';
          else if (id === 'f113_nrie_si') f.f113_normRiesgo = 'si';
          else if (id === 'f113_nrie_pa') f.f113_normRiesgo = 'parcial';
          else if (id === 'f113_npro_no') f.f113_normProt = 'no';
          else if (id === 'f113_npro_si') f.f113_normProt = 'si';
          else if (id === 'f113_npro_pa') f.f113_normProt = 'parcial';
          else if (id === 'f113_nuti_no') f.f113_normUtil = 'no';
          else if (id === 'f113_nuti_si') f.f113_normUtil = 'si';
          else if (id === 'f113_nuti_pa') f.f113_normUtil = 'parcial';
          else if (id === 'f113_cond_si') f.f113_condominio = true;
          else if (id === 'f113_cond_no') f.f113_condominio = false;
          else if (id === 'f113_dfl2_si') f.f113_dfl2 = true;
          else if (id === 'f113_dfl2_no') f.f113_dfl2 = false;
          else if (id.startsWith('f113_ant_')) {
            const k = id.slice(9);
            ant113[k] = !ant113[k];
          }
          patchInteractivePdfValues(false);
          patchLeftInspectorValues();
          save();
        });
      });

      // Active page highlight on scroll
      if (typeof IntersectionObserver !== 'undefined') {
        _pageObserver = new IntersectionObserver((entries) => {
          let bestPg = null, bestRatio = 0;
          for (const e of entries) {
            if (e.isIntersecting && e.intersectionRatio > bestRatio) {
              bestRatio = e.intersectionRatio;
              bestPg = e.target.dataset.page;
            }
          }
          if (bestPg) {
            document.querySelectorAll('#exp-pg-jump [data-pg]').forEach(b => {
              b.classList.toggle('active', b.dataset.pg === bestPg);
            });
          }
        }, { root: stage, threshold: [0.25, 0.55] });
        stage.querySelectorAll('.exp-pdf-page').forEach(pg => _pageObserver.observe(pg));
      }
    } else if (_activeTab === 'eett') {
      const items = exp.eett || (exp.eett = createDefaultEettItems());
      body.innerHTML = `<div class="exp-tab-scroll">
        <div class="exp-sync-bar">
          <div style="font-size:12px; color:#cbd5e1;">
            <b>Especificaciones Técnicas</b> · ${items.filter(i => !i.isChapter).length} partidas · Carátula sincronizada con proyecto
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn" id="exp-eett-add-chap" style="font-size:11.5px; padding:5px 9px;">+ Capítulo</button>
            <button type="button" class="btn" id="exp-eett-add-item" style="font-size:11.5px; padding:5px 9px;">+ Nueva Partida</button>
            <button type="button" class="btn" id="exp-eett-reset" style="font-size:11.5px; padding:5px 9px;">↺ Plantilla Base</button>
            <button type="button" class="btn primary" id="exp-btn-pdf-eett" style="font-size:11.5px; padding:5px 11px;">📄 Exportar EETT PDF</button>
          </div>
        </div>
        <div class="exp-eett-list" id="exp-eett-list">
          ${items.map((it, idx) => it.isChapter ? `
            <div class="exp-eett-row chapter" data-eidx="${idx}">
              <input class="exp-code-inp" data-ek="code" value="${escHtml(it.code)}" placeholder="1." />
              <input class="exp-title-inp" data-ek="title" value="${escHtml(it.title)}" placeholder="NOMBRE CAPÍTULO" />
              <div class="exp-row-acts">
                <button type="button" data-eact="up" title="Subir">↑</button>
                <button type="button" data-eact="down" title="Bajar">↓</button>
                <button type="button" data-eact="del" title="Eliminar">✕</button>
              </div>
            </div>
          ` : `
            <div class="exp-eett-row item" data-eidx="${idx}">
              <div class="exp-eett-item-top">
                <input class="exp-code-inp" data-ek="code" value="${escHtml(it.code)}" placeholder="1.1" />
                <input class="exp-title-inp" data-ek="title" value="${escHtml(it.title)}" placeholder="Título de la partida" />
                <div class="exp-row-acts">
                  <button type="button" data-eact="up" title="Subir">↑</button>
                  <button type="button" data-eact="down" title="Bajar">↓</button>
                  <button type="button" data-eact="del" title="Eliminar">✕</button>
                </div>
              </div>
              <textarea class="exp-desc-inp" data-ek="desc" rows="2" placeholder="Descripción técnica, materialidad y ejecución...">${escHtml(it.desc)}</textarea>
            </div>
          `).join('')}
        </div>
      </div>`;

      body.querySelectorAll('.exp-eett-row').forEach(row => {
        const idx = parseInt(row.dataset.eidx, 10);
        row.querySelectorAll('[data-ek]').forEach(inp => {
          inp.addEventListener('input', () => { items[idx][inp.dataset.ek] = inp.value; save(); });
        });
        row.querySelectorAll('[data-eact]').forEach(btn => {
          btn.addEventListener('click', () => {
            const act = btn.dataset.eact;
            if (act === 'up' && idx > 0) { const t = items[idx - 1]; items[idx - 1] = items[idx]; items[idx] = t; }
            else if (act === 'down' && idx < items.length - 1) { const t = items[idx + 1]; items[idx + 1] = items[idx]; items[idx] = t; }
            else if (act === 'del') { items.splice(idx, 1); }
            save(); renderExpedienteBody();
          });
        });
      });
      body.querySelector('#exp-eett-add-chap')?.addEventListener('click', () => {
        const chapN = items.filter(i => i.isChapter).length;
        items.push({ id: 'ec_' + Date.now(), isChapter: true, code: `${chapN}.`, title: 'NUEVO CAPÍTULO', desc: '' });
        save(); renderExpedienteBody();
      });
      body.querySelector('#exp-eett-add-item')?.addEventListener('click', () => {
        items.push({ id: 'ei_' + Date.now(), isChapter: false, code: '0.0', title: 'Nueva Partida', desc: '' });
        save(); renderExpedienteBody();
        const lst = document.getElementById('exp-eett-list');
        if (lst) lst.scrollTop = lst.scrollHeight;
      });
      body.querySelector('#exp-eett-reset')?.addEventListener('click', () => {
        exp.eett = createDefaultEettItems();
        save(); renderExpedienteBody();
        bridge?.showToast?.('Plantilla base EETT Obra Menor restaurada');
      });
      body.querySelector('#exp-btn-pdf-eett')?.addEventListener('click', () => {
        exportEettPdf();
        bridge?.showToast?.('✓ PDF Especificaciones Técnicas exportado');
      });
    } else if (_activeTab === 'budget') {
      const b = exp.budget || (exp.budget = { rows: createDefaultBudgetRows(30), ggPct: 10, utilPct: 10, includeIva: true, minvuCat: 'E-3', minvuUnitClp: 195000, minvuM2: 30 });
      const bt = computeBudgetTotals(b);
      body.innerHTML = `<div class="exp-tab-scroll">
        <div class="exp-sync-bar">
          <div style="font-size:12px; color:#cbd5e1;">
            <b>Presupuesto Estimado:</b> <span id="exp-b-top-tot" style="color:#4ade80; font-weight:700;">${fmtClp(bt.total)}</span>
            · <span style="color:#94a3b8;">Derechos Est. (1%): <b id="exp-b-top-der" style="color:#fde68a;">${fmtClp(bt.derechosRef)}</b></span>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn" id="exp-b-pull-m2" style="font-size:11.5px; padding:5px 9px;">↻ Jalar m² de CSUP</button>
            <button type="button" class="btn" id="exp-b-add" style="font-size:11.5px; padding:5px 9px;">+ Nueva Fila</button>
            <button type="button" class="btn primary" id="exp-btn-pdf-budget" style="font-size:11.5px; padding:5px 11px;">📄 Exportar Presupuesto PDF</button>
          </div>
        </div>

        <div class="exp-card" style="margin-bottom:10px;">
          <div class="exp-card-title">Calculadora Tabla Costos Unitarios MINVU (Referencia Derechos Municipales)</div>
          <div class="exp-grid-4">
            <label class="exp-field"><span>Categoría MINVU</span><input id="exp-minvu-cat" value="${escHtml(b.minvuCat || 'E-3 / Habilitación')}" /></label>
            <label class="exp-field"><span>Superficie (m²)</span><input type="number" step="0.01" id="exp-minvu-m2" value="${b.minvuM2 || 0}" /></label>
            <label class="exp-field"><span>Costo Unit. ($/m²)</span><input type="number" step="1000" id="exp-minvu-unit" value="${b.minvuUnitClp || 195000}" /></label>
            <div class="exp-field"><span>Total Tabla MINVU</span><div id="exp-minvu-tot" class="exp-static-val">${fmtClp(bt.minvuTotal)}</div></div>
          </div>
        </div>

        <div class="exp-budget-table">
          <div class="exp-b-row exp-b-hdr">
            <span>Ítem</span><span>Descripción de Partida</span><span>Un.</span><span>Cant.</span><span>P. Unit. ($)</span><span>Subtotal</span><span></span>
          </div>
          <div id="exp-b-rows">
            ${(b.rows || []).map((r, idx) => `
              <div class="exp-b-row" data-bidx="${idx}">
                <input data-bk="item" value="${escHtml(r.item)}" />
                <input data-bk="desc" value="${escHtml(r.desc)}" />
                <select data-bk="unit">
                  ${['gl', 'm²', 'ml', 'un', 'm³', 'kg'].map(u => `<option value="${u}" ${r.unit === u ? 'selected' : ''}>${u}</option>`).join('')}
                </select>
                <input type="number" step="0.01" data-bknum="qty" value="${r.qty || 0}" />
                <input type="number" step="1000" data-bknum="price" value="${r.price || 0}" />
                <span class="exp-b-sub">${fmtClp((parseFloat(r.qty) || 0) * (parseFloat(r.price) || 0))}</span>
                <button type="button" class="exp-del-mini" data-bdel="${idx}" title="Eliminar fila">✕</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="exp-budget-foot">
          <div class="exp-grid-3">
            <label class="exp-field"><span>Gastos Generales (%)</span><input type="number" step="0.5" id="exp-b-gg" value="${b.ggPct ?? 10}" /></label>
            <label class="exp-field"><span>Utilidad (%)</span><input type="number" step="0.5" id="exp-b-util" value="${b.utilPct ?? 10}" /></label>
            <label class="exp-field" style="justify-content:flex-end;">
              <span>Impuesto</span>
              <label style="display:flex; align-items:center; gap:6px; font-size:12px; color:#e2e8f0; height:30px;">
                <input type="checkbox" id="exp-b-iva" ${b.includeIva !== false ? 'checked' : ''} /> Incluir I.V.A. (19%)
              </label>
            </label>
          </div>
          <div class="exp-tot-summary" id="exp-b-summary">
            <div><span>Costo Directo:</span><b>${fmtClp(bt.direct)}</b></div>
            <div><span>GG + Utilidad:</span><b>${fmtClp(bt.gg + bt.util)}</b></div>
            <div><span>Neto:</span><b>${fmtClp(bt.net)}</b></div>
            <div><span>I.V.A. (19%):</span><b>${fmtClp(bt.iva)}</b></div>
            <div class="grand"><span>TOTAL PRESUPUESTO:</span><b>${fmtClp(bt.total)}</b></div>
          </div>
        </div>
      </div>`;

      const updateBudgetTotalsUI = () => {
        const t = computeBudgetTotals(b);
        const topT = document.getElementById('exp-b-top-tot'); if (topT) topT.textContent = fmtClp(t.total);
        const topD = document.getElementById('exp-b-top-der'); if (topD) topD.textContent = fmtClp(t.derechosRef);
        const mTot = document.getElementById('exp-minvu-tot'); if (mTot) mTot.textContent = fmtClp(t.minvuTotal);
        const sum = document.getElementById('exp-b-summary');
        if (sum) {
          sum.innerHTML = `
            <div><span>Costo Directo:</span><b>${fmtClp(t.direct)}</b></div>
            <div><span>GG + Utilidad:</span><b>${fmtClp(t.gg + t.util)}</b></div>
            <div><span>Neto:</span><b>${fmtClp(t.net)}</b></div>
            <div><span>I.V.A. (19%):</span><b>${fmtClp(t.iva)}</b></div>
            <div class="grand"><span>TOTAL PRESUPUESTO:</span><b>${fmtClp(t.total)}</b></div>
          `;
        }
        save();
      };

      body.querySelectorAll('#exp-b-rows .exp-b-row').forEach(row => {
        const idx = parseInt(row.dataset.bidx, 10);
        const r = b.rows[idx];
        row.querySelectorAll('[data-bk]').forEach(el => {
          el.addEventListener('input', () => { r[el.dataset.bk] = el.value; save(); });
          el.addEventListener('change', () => { r[el.dataset.bk] = el.value; save(); });
        });
        row.querySelectorAll('[data-bknum]').forEach(el => {
          el.addEventListener('input', () => {
            r[el.dataset.bknum] = parseFloat(el.value) || 0;
            const sub = row.querySelector('.exp-b-sub');
            if (sub) sub.textContent = fmtClp((parseFloat(r.qty) || 0) * (parseFloat(r.price) || 0));
            updateBudgetTotalsUI();
          });
        });
        row.querySelector('[data-bdel]')?.addEventListener('click', () => {
          b.rows.splice(idx, 1);
          save(); renderExpedienteBody();
        });
      });

      body.querySelector('#exp-minvu-cat')?.addEventListener('input', e => { b.minvuCat = e.target.value; save(); });
      body.querySelector('#exp-minvu-m2')?.addEventListener('input', e => { b.minvuM2 = parseFloat(e.target.value) || 0; updateBudgetTotalsUI(); });
      body.querySelector('#exp-minvu-unit')?.addEventListener('input', e => { b.minvuUnitClp = parseFloat(e.target.value) || 0; updateBudgetTotalsUI(); });
      body.querySelector('#exp-b-gg')?.addEventListener('input', e => { b.ggPct = parseFloat(e.target.value) || 0; updateBudgetTotalsUI(); });
      body.querySelector('#exp-b-util')?.addEventListener('input', e => { b.utilPct = parseFloat(e.target.value) || 0; updateBudgetTotalsUI(); });
      body.querySelector('#exp-b-iva')?.addEventListener('change', e => { b.includeIva = Boolean(e.target.checked); updateBudgetTotalsUI(); });
      body.querySelector('#exp-b-add')?.addEventListener('click', () => {
        b.rows.push({ id: 'br_' + Date.now(), item: String(b.rows.length + 1), desc: 'Nueva partida', unit: 'm²', qty: b.minvuM2 || 1, price: 0, linkM2: false });
        save(); renderExpedienteBody();
      });
      body.querySelector('#exp-b-pull-m2')?.addEventListener('click', () => {
        const snap = collectLivePlanSnapshot();
        const m2 = snap.obraMenorM2 > 0 ? snap.obraMenorM2 : (snap.existM2 > 0 ? snap.existM2 : 0);
        if (m2 <= 0) {
          bridge?.showToast?.('No se detectó superficie en CSUP o HHH en el plano');
          return;
        }
        b.minvuM2 = m2;
        let updated = 0;
        for (const r of b.rows) {
          if (r.unit === 'm²' || r.linkM2) { r.qty = m2; updated++; }
        }
        save(); renderExpedienteBody();
        bridge?.showToast?.(`✓ Superficie ${fmtNum(m2)} m² aplicada a ${updated} partida(s) y tabla MINVU`);
      });
      body.querySelector('#exp-btn-pdf-budget')?.addEventListener('click', () => {
        exportBudgetPdf();
        bridge?.showToast?.('✓ PDF Presupuesto exportado');
      });
    } else if (_activeTab === 'audit') {
      const checks = buildDomAudit(exp);
      const okCnt = checks.filter(c => c.status === 'ok').length;
      const errCnt = checks.filter(c => c.status === 'err').length;
      const warnCnt = checks.filter(c => c.status === 'warn').length;
      body.innerHTML = `<div class="exp-tab-scroll">
        <div class="exp-sync-bar">
          <div style="font-size:12.5px; color:#e2e8f0;">
            <b>Estado Carpeta DOM:</b>
            <span style="color:#4ade80; margin-left:6px;">✓ ${okCnt} listos</span>
            ${warnCnt ? `<span style="color:#fbbf24; margin-left:8px;">⚠ ${warnCnt} por completar</span>` : ''}
            ${errCnt ? `<span style="color:#f87171; margin-left:8px;">✕ ${errCnt} alertas</span>` : ''}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn" id="exp-audit-sync" style="font-size:11.5px; padding:5px 10px;">↻ Re-sincronizar Plano</button>
            <button type="button" class="btn primary" id="exp-export-all" style="font-size:11.5px; padding:5px 12px;">📄 Exportar Formulario PDF</button>
          </div>
        </div>
        <div class="exp-audit-list">
          ${checks.map((c, idx) => `
            <div class="exp-audit-item ${c.status}">
              <span class="exp-audit-ic">${c.status === 'ok' ? '✓' : (c.status === 'err' ? '✕' : '⚠')}</span>
              <div style="flex:1; min-width:0;">
                <div class="exp-audit-t">${escHtml(c.title)}</div>
                <div class="exp-audit-d">${escHtml(c.detail)}</div>
              </div>
              ${(c.actionTab || c.actionType) ? `<button type="button" class="btn" data-aidx="${idx}" style="font-size:11px; padding:4px 9px;">Completar →</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>`;

      body.querySelectorAll('[data-aidx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = checks[parseInt(btn.dataset.aidx, 10)];
          if (!c) return;
          if (c.actionType === 'cip') {
            closeExpedienteModal();
            bridge?.openCipModal?.('norma');
          } else if (c.actionTab) {
            _activeTab = c.actionTab;
            renderExpedienteBody();
          }
        });
      });
      body.querySelector('#exp-audit-sync')?.addEventListener('click', () => {
        syncExpedienteFromPlan(false);
        renderExpedienteBody();
      });
      body.querySelector('#exp-export-all')?.addEventListener('click', async () => {
        await exportActiveFormPdf();
      });
    }
  }

  function openExpedienteModal(tab = 'form') {
    const modal = document.getElementById('expediente-modal');
    if (!modal) return;
    _activeTab = tab || 'form';
    syncExpedienteFromPlan(true, true);
    renderExpedienteBody();
    modal.classList.add('open');
  }

  function closeExpedienteModal() {
    closeAllExpDropdowns();
    if (_pageObserver) { _pageObserver.disconnect(); _pageObserver = null; }
    if (_previewBlobUrl) { URL.revokeObjectURL(_previewBlobUrl); _previewBlobUrl = null; }
    document.getElementById('expediente-modal')?.classList.remove('open');
  }

  // Bind modal chrome once DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btn-top-expediente')?.addEventListener('click', () => openExpedienteModal('form'));
    document.getElementById('btn-exp-close')?.addEventListener('click', closeExpedienteModal);
    document.querySelectorAll('#exp-tabs [data-exptab]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeAllExpDropdowns();
        _activeTab = btn.dataset.exptab || 'form';
        renderExpedienteBody();
      });
    });
    // Close dropdown popovers when clicking outside or pressing Escape
    document.addEventListener('click', (ev) => {
      if (!ev.target.closest('.exp-dd-wrap')) closeAllExpDropdowns();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        const openDd = document.querySelector('.exp-dd-wrap.open');
        if (openDd) { closeAllExpDropdowns(); return; }
        const modal = document.getElementById('expediente-modal');
        if (modal && modal.classList.contains('open')) closeExpedienteModal();
      } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
        const modal = document.getElementById('expediente-modal');
        if (!modal || !modal.classList.contains('open')) return;
        const tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (typeof window._expActiveFormDeleteSelectedImg === 'function' && window._expActiveFormDeleteSelectedImg()) {
          ev.preventDefault();
        }
      }
    });
    // Capture-phase Ctrl+V / ⌘V image paste inside Expediente Form (takes precedence over canvas paste)
    window.addEventListener('paste', (ev) => {
      const modal = document.getElementById('expediente-modal');
      if (!modal || !modal.classList.contains('open') || _activeTab !== 'form' || _formViewMode === 'pdf') return;
      const items = ev.clipboardData && ev.clipboardData.items ? Array.from(ev.clipboardData.items) : [];
      const imgItem = items.find(it => it && it.type && it.type.startsWith('image/'));
      if (!imgItem) return; // Allow normal text pasting inside inputs!
      const blob = imgItem.getAsFile();
      if (!blob || typeof window._expActiveFormPasteImg !== 'function') return;
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      window._expActiveFormPasteImg(blob);
    }, true);
    setTimeout(updateTopExpIndicator, 300);
    setTimeout(() => { warmPlantillasCache(); }, 900);
  });

  window.SOBRECOTA_EXP = {
    openExpedienteModal,
    closeExpedienteModal,
    syncExpedienteFromPlan,
    onModelChanged,
    onNewProjectCreated,
    getActivePermitId,
    setActivePermitId,
    loadArchitectProfile,
    saveArchitectProfile,
    generateActiveFormPdfBlob,
    exportActiveFormPdf,
    generateOfficialForm112PdfBlob,
    generateOfficialForm113PdfBlob,
    exportOfficialForm112Pdf,
    exportFormularioPdf,
    exportEettPdf,
    exportBudgetPdf,
    buildForm112OverlayStreams,
    buildForm113OverlayStreams,
    buildIncrementalForm112PdfBlob,
    buildIncrementalForm113PdfBlob,
    loadForm112TemplateBytes,
    loadForm113TemplateBytes,
    updateTopExpIndicator
  };
})();
