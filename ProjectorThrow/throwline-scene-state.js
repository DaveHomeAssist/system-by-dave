(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ThrowlineSceneState = api;
})(typeof window !== 'undefined' ? window : undefined, function () {
  'use strict';

  const SCHEMA_VERSION = 2;
  // v1 stays the legacy key so saved scenes and existing links still load. New saves use v2.
  const STORAGE_KEY = 'throwline:stage-scene:v1';
  const STORAGE_KEY_V2 = 'throwline:stage-scene:v2';
  const LANES = Object.freeze(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  const ORIENTATIONS = Object.freeze(['landscape', 'portrait-left', 'portrait-right']);
  const CHIP_CLASSES = Object.freeze(['WXGA', 'WUXGA', '4K']);
  // One list, so the words can be renamed in a single place. Blank is not a status.
  const EVIDENCE_STATUSES = Object.freeze(['Recorded', 'Verified', 'Pending', 'Superseded']);
  const EVIDENCE_FIELDS = Object.freeze(['model', 'lens', 'position', 'throw', 'shift', 'orientation']);
  const EVIDENCE_PENDING_REASON = 'Edited after it was verified, so this value is pending until it is checked again.';
  const BARE_P_NUMBER = /^P\d+$/i;
  // No scheme is registered in the public build. Tests and an optional preset pass their own maps.
  let aliasSchemes = Object.create(null);
  // Provisional defaults. Flip one field here; the public page does not embed show mappings.
  const SHOW_RIG_DEFAULTS = Object.freeze({
    releaseOrder: 'after-show-2.1-hardening',
    evidenceStatuses: EVIDENCE_STATUSES,
    unitId: 'lane-letter',
    defaultAliasScheme: null,
    aliasPreset: null,
    // Display-only maps. The public page does not register these as a default import scheme.
    decisions: Object.freeze({ 'FC-D6': 'A', 'FC-D7': 'A', 'FC-D8': 'A', 'FC-D9': 'A' }),
    laneDFixture: Object.freeze({ lane: 'D', fitted: 'ET-DLE170', candidate: 'ET-DLE150', chipClass: 'WXGA' })
  });
  const SHOW_RIG_ALIAS_SCHEMES = Object.freeze({
    dave: Object.freeze({ name: 'Dave', lanes: Object.freeze({ A: 'P2', B: 'P4', C: 'P1', D: 'P3' }) }),
    kylee: Object.freeze({ name: 'Kylee', lanes: Object.freeze({ A: 'P3', B: 'P2', C: 'P1', D: 'P4' }) }),
    'scaler-asbuilt-3.1': Object.freeze({ name: 'Scaler As-Built 3.1', lanes: Object.freeze({ A: 'P1', B: 'P2', C: 'P3', D: 'P4' }) })
  });
  // Chip-class ranges. A lens with only min/max keeps that single range.
  // ET-DLE170, Panasonic spec p.1: WUXGA 1.71–2.41:1 (the figure already in Throwline's older list) and WXGA 1.80–2.54:1.
  // https://eu.connect.panasonic.com/sites/default/files/media/document/2025-03/et-dle170_spec_en.pdf
  // ET-DLE085, Panasonic PT-RZ970 spec p.8 (16:10 distance table): 0.782–0.977:1. RZ970 light output on p.2 is
  // 9,400 lm to ISO 21118; the 10,000 lm figure is the centre value and is not used.
  // https://eu.connect.panasonic.com/sites/default/files/media/document/2024-04/PT-RZ970G_STE_04%28sec%29_0.pdf
  const CHIP_CLASS_RATIO_TABLE = Object.freeze({
    ETDLE170: Object.freeze({
      WUXGA: Object.freeze({ min: 1.71, max: 2.41 }),
      WXGA: Object.freeze({ min: 1.80, max: 2.54 })
    }),
    ETDLE085: Object.freeze({
      WUXGA: Object.freeze({ min: 0.782, max: 0.977 })
    })
  });
  // PT-DW830 is a WXGA imager (fixtures use it on lanes A and D). PT-RZ970 is WUXGA.
  const PROJECTOR_CHIP_CLASS = Object.freeze({
    PTDW830: 'WXGA', PTDW830U: 'WXGA', PTDW830K: 'WXGA', PTDW830KU: 'WXGA',
    PTRZ970: 'WUXGA', PTRZ970U: 'WUXGA', PTRZ970K: 'WUXGA', PTRZ970KU: 'WUXGA',
    UDM4K22: '4K'
  });
  const MODES = new Set(['manual', 'verified_image_width', 'field_verified', 'manufacturer_unspecified', 'conflicting', 'partial', 'legacy_unverified', 'blocked']);
  const finite = value => (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) && Number.isFinite(Number(value));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value)));
  const stepped = (value, step) => Math.round(Number(value) / step) * step;
  const copy = value => JSON.parse(JSON.stringify(value));
  const cleanId = (value, fallback) => String(value || fallback).replace(/[^a-z0-9_-]/gi, '-').slice(0, 64);
  const nextId = (items, prefix) => { let index = items.length + 1; while (items.some(item => item.id === `${prefix}-${index}`)) index += 1; return `${prefix}-${index}`; };
  const validTimestamp = value => typeof value === 'string' && value.length <= 80 && Number.isFinite(Date.parse(value)) ? value : '';
  function uniqueIds(items, prefix) {
    const seen = new Set();
    items.forEach((item, index) => {
      let id = item.id || `${prefix}-${index + 1}`;
      let suffix = index + 1;
      while (seen.has(id)) { id = `${prefix}-${suffix}`; suffix += 1; }
      item.id = id; seen.add(id);
    });
    return items;
  }

  const modelKey = value => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function chipClassForProjector(model) {
    return PROJECTOR_CHIP_CLASS[modelKey(model)] || '';
  }
  function ratioForChipClass(lens = {}, chipClass = '') {
    const resolved = CHIP_CLASSES.includes(chipClass) ? chipClass : chipClassForProjector(chipClass);
    const key = modelKey(lens.model || lens.name || '');
    const known = CHIP_CLASS_RATIO_TABLE[key] || (key.includes('ETDLE170') ? CHIP_CLASS_RATIO_TABLE.ETDLE170 : null);
    const authored = lens.ratio && typeof lens.ratio === 'object' ? lens.ratio : null;
    const classTable = authored && CHIP_CLASSES.some(name => authored[name]) ? authored : known;
    if (classTable && resolved && classTable[resolved] && finite(classTable[resolved].min) && finite(classTable[resolved].max)) {
      return { min: Number(classTable[resolved].min), max: Number(classTable[resolved].max), chipClass: resolved, ranged: true };
    }
    const single = authored && finite(authored.min) && finite(authored.max) ? authored : (finite(lens.min) && finite(lens.max) ? lens : null);
    if (!single) return null;
    return { min: Number(single.min), max: Number(single.max), chipClass: resolved, ranged: false };
  }
  function isPortrait(orientation) { return orientation === 'portrait-left' || orientation === 'portrait-right'; }
  // Portrait rolls the chip so its long axis is vertical. Throw then uses that axis.
  // Landscape keeps the historical width basis (optical.min * optical.basisWidth).
  function throwBasisFeet(optical, orientation) {
    if (!optical || !isPortrait(orientation)) return optical ? optical.basisWidth : NaN;
    const aspect = finite(optical.rasterAspect) && Number(optical.rasterAspect) > 0 ? Number(optical.rasterAspect) : 1;
    return optical.basisWidth / aspect;
  }
  // Shift limits are published in chip space. Portrait swaps them onto the screen axes.
  // portrait-right is clockwise from behind the projector: chip-up lands on screen-right, chip-left on screen-up.
  // portrait-left is the opposite roll.
  function orientedShiftEnvelope(shift, orientation) {
    if (!shift || !isPortrait(orientation)) return shift;
    const swapped = orientation === 'portrait-right'
      ? { up: shift.left, down: shift.right, left: shift.down, right: shift.up }
      : { up: shift.right, down: shift.left, left: shift.up, right: shift.down };
    if (shift.combined) swapped.combined = shift.combined;
    return swapped;
  }
  function blankEvidence() { return { value: null, status: '', source: '', asOf: '', by: '' }; }
  function isBlankEvidence(input) {
    if (input == null || input === '') return true;
    if (typeof input !== 'object') return false;
    const valueBlank = input.value == null || input.value === '';
    return valueBlank && !input.status && !input.source && !input.asOf && !input.by;
  }
  function normalizeEvidence(input) {
    if (isBlankEvidence(input)) return blankEvidence();
    return {
      value: input.value == null ? null : input.value,
      status: EVIDENCE_STATUSES.includes(input.status) ? input.status : '',
      source: String(input.source || '').slice(0, 240),
      asOf: validTimestamp(input.asOf) || '',
      by: String(input.by || '').slice(0, 120)
    };
  }
  function evidenceRecord(input) {
    const source = input && typeof input === 'object' ? input : {};
    return Object.fromEntries(EVIDENCE_FIELDS.map(field => [field, normalizeEvidence(source[field])]));
  }
  function normalizeEvidenceNotes(input) {
    if (!input || typeof input !== 'object') return {};
    const notes = {};
    EVIDENCE_FIELDS.forEach(field => { if (input[field]) notes[field] = String(input[field]).slice(0, 240); });
    return notes;
  }
  function editVerifiedEvidence(current, nextValue, reason = EVIDENCE_PENDING_REASON) {
    if (isBlankEvidence(current)) return { evidence: blankEvidence(), reason: '' };
    const prev = normalizeEvidence(current);
    if (prev.status === 'Verified' && JSON.stringify(prev.value) !== JSON.stringify(nextValue)) {
      return { evidence: { value: nextValue, status: 'Pending', source: prev.source, asOf: prev.asOf, by: prev.by }, reason };
    }
    return { evidence: { ...prev, value: nextValue }, reason: '' };
  }
  function withEvidenceEdit(projector, field, nextValue) {
    const edited = editVerifiedEvidence(projector.evidence?.[field], nextValue);
    const notes = { ...(projector.evidenceNotes || {}) };
    if (edited.reason) notes[field] = edited.reason;
    else delete notes[field];
    return { ...projector, evidence: { ...evidenceRecord(projector.evidence), [field]: edited.evidence }, evidenceNotes: notes };
  }
  function barePNumber(value) { return BARE_P_NUMBER.test(String(value || '').trim().replace(/\s+/g, '').toUpperCase()); }
  function aliasRefusal(kind, detail) {
    if (kind === 'bare') return `“${detail}” is a bare P-number. Name its scheme. Lane letters A–H are the only unit ID, and there is no default scheme.`;
    if (kind === 'unknown') return `Unknown alias scheme “${detail}”. There is no default scheme.`;
    return detail;
  }
  function parseLane(value) {
    const text = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
    if (barePNumber(text)) throw new TypeError(aliasRefusal('bare', text));
    if (!LANES.includes(text)) throw new TypeError(`“${text}” is not a lane. Unit IDs are the letters A–H.`);
    return text;
  }
  function schemeRecord(id, entry) {
    if (!entry || typeof entry !== 'object') return { id, name: id, lanes: {} };
    if (entry.lanes && typeof entry.lanes === 'object') return { id, name: String(entry.name || id), lanes: entry.lanes };
    const lanes = {};
    Object.keys(entry).forEach(key => { if (LANES.includes(key)) lanes[key] = entry[key]; });
    return { id, name: String(entry.name || id), lanes };
  }
  function parseAliasEntry(input, schemes = aliasSchemes) {
    const known = schemes && typeof schemes === 'object' ? schemes : {};
    if (input == null || input === '') return null;
    if (typeof input !== 'object') {
      const label = String(input).trim().replace(/\s+/g, '').toUpperCase();
      if (barePNumber(label)) throw new TypeError(aliasRefusal('bare', label));
      throw new TypeError(`“${String(input).trim()}” is not an alias. A P-number alias must be { scheme, label }.`);
    }
    const scheme = String(input.scheme || '').trim();
    const label = String(input.label || '').trim().replace(/\s+/g, '').toUpperCase();
    if (!scheme) {
      if (barePNumber(label)) throw new TypeError(aliasRefusal('bare', label));
      throw new TypeError('A P-number alias must name its scheme. There is no default scheme.');
    }
    if (!Object.prototype.hasOwnProperty.call(known, scheme)) throw new TypeError(aliasRefusal('unknown', scheme));
    if (!/^P\d+$/.test(label)) throw new TypeError(`Alias label “${label || String(input.label || '').trim()}” is not a P-number.`);
    const record = schemeRecord(scheme, known[scheme]);
    return { scheme, name: String(input.name || record.name || scheme), label };
  }
  function registerAliasSchemes(schemes) {
    aliasSchemes = Object.create(null);
    Object.keys(schemes || {}).forEach(name => { aliasSchemes[name] = schemes[name]; });
    return Object.keys(aliasSchemes);
  }
  // Lane letter is the only unit ID. Any P-number must name its scheme.
  function formatUnitCaption(projector, schemes) {
    const maps = schemes && typeof schemes === 'object' ? schemes : aliasSchemes;
    let lane = '';
    try { if (projector && projector.lane) lane = parseLane(projector.lane); } catch (err) { lane = ''; }
    const fromUnit = projector && Array.isArray(projector.aliases) ? projector.aliases.filter(Boolean) : [];
    const aliases = fromUnit.length ? fromUnit : (lane ? aliasesForLane(lane, maps) : []);
    const aliasText = aliases.map(item => `${item.label} (${item.name || item.scheme})`).join(' · ');
    const head = lane ? `Lane ${lane}` : String((projector && projector.label) || 'Unit').slice(0, 80);
    return aliasText ? `${head} · ${aliasText}` : head;
  }

  function aliasesForLane(lane, schemes = aliasSchemes) {
    const letter = parseLane(lane);
    return Object.keys(schemes || {}).sort().map(scheme => {
      const record = schemeRecord(scheme, schemes[scheme]);
      const label = record.lanes[letter];
      return label ? { scheme, name: record.name, label: String(label).replace(/\s+/g, '').toUpperCase() } : null;
    }).filter(Boolean);
  }
  function normalizeLensChoice(input) {
    if (!input || typeof input !== 'object' || !input.model) return undefined;
    const chipClass = CHIP_CLASSES.includes(input.chipClass) ? input.chipClass : chipClassForProjector(input.chipClass || input.projector || '');
    const ratio = ratioForChipClass({ ...input, chipClass }, chipClass);
    if (!ratio) return { model: String(input.model).slice(0, 80), chipClass, ratio: undefined };
    return { model: String(input.model).slice(0, 80), chipClass: ratio.chipClass || chipClass, ratio: { min: ratio.min, max: ratio.max } };
  }
  function normalizeUnitLens(input) {
    if (!input || typeof input !== 'object') return { fitted: undefined, candidates: [] };
    const candidates = (Array.isArray(input.candidates) ? input.candidates : []).slice(0, 12).map(normalizeLensChoice).filter(Boolean);
    return { fitted: normalizeLensChoice(input.fitted), candidates };
  }
  function throwBand(min, max, basis, tolerance = 5) {
    const wide = Number(min) * Number(basis);
    const tele = Number(max) * Number(basis);
    const factor = Number(tolerance) / 100;
    const fixed = Math.abs(tele - wide) < 0.001;
    return { wide, tele, comfortNear: fixed ? wide * (1 - factor) : wide * (1 + factor), comfortFar: fixed ? tele * (1 + factor) : tele * (1 - factor), fixed };
  }
  // Candidates are listed beside the fitted lens. Nothing in this list is chosen for the unit.
  function lensComparison(unit, options = {}) {
    const basis = Number(options.basis);
    const tolerance = finite(options.tolerance) ? Number(options.tolerance) : 5;
    const lens = unit?.lens || {};
    const rows = [];
    const push = (entry, role) => {
      if (!entry) return;
      const ratio = entry.ratio && finite(entry.ratio.min) ? entry.ratio : ratioForChipClass(entry, entry.chipClass || options.chipClass || '');
      if (!ratio) { rows.push({ role, model: String(entry.model || ''), chipClass: entry.chipClass || '', ratio: null, band: null, picked: false }); return; }
      rows.push({ role, model: String(entry.model || ''), chipClass: entry.chipClass || ratio.chipClass || '', ratio: { min: Number(ratio.min), max: Number(ratio.max) }, band: throwBand(ratio.min, ratio.max, basis, tolerance), picked: false });
    };
    push(lens.fitted, 'fitted');
    (Array.isArray(lens.candidates) ? lens.candidates : []).forEach(candidate => push(candidate, 'candidate'));
    return rows;
  }
  function placementZoneVerdict(input = {}) {
    if (input.zoneSet !== true) return { lane: String(input.lane || ''), stop: false, label: '', text: '' };
    if (!input.resultCount) return { lane: String(input.lane || ''), stop: true, label: 'Fix before you hang it', text: 'No projector and lens in the catalog can reach the placement zone you entered.' };
    return { lane: String(input.lane || ''), stop: false, label: '', text: '' };
  }
  function normalizeSurface(input = {}, index = 0) {
    return {
      id: cleanId(input.id, `surface-${index + 1}`),
      label: String(input.label || `Surface ${index + 1}`).slice(0, 80),
      width: finite(input.width) ? clamp(input.width, 0.1, 200) : undefined,
      height: finite(input.height) ? clamp(input.height, 0.1, 200) : undefined
    };
  }
  function loadStoredScene(getItem) {
    if (typeof getItem !== 'function') return null;
    const current = getItem(STORAGE_KEY_V2);
    const raw = current || getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeSceneState(typeof raw === 'string' ? JSON.parse(raw) : raw);
  }
  function saveStoredScene(scene, setItem) {
    setItem(STORAGE_KEY_V2, JSON.stringify(normalizeSceneState(scene)));
  }

  function normalizeProvenance(input = {}) {
    const mode = MODES.has(input.mode) ? input.mode : 'blocked';
    const definitions = {
      manual: ['MANUAL ESTIMATE', 'This throw ratio was typed in by hand and has not been checked against the maker\u2019s data.', 'warn'],
      verified_image_width: ['MANUFACTURER VERIFIED', 'Maker-published lens data, checked and ready to calculate.', 'go'],
      field_verified: ['FIELD VERIFIED', 'Measured on site for this job only. It does not change the shared lens catalog.', 'go'],
      manufacturer_unspecified: ['CAN\u2019T CALCULATE YET', 'The maker has not published how this lens ratio is measured.', 'bad'],
      conflicting: ['CAN\u2019T CALCULATE YET', 'The lens sources disagree with each other.', 'bad'],
      partial: ['CAN\u2019T CALCULATE YET', 'The lens data is incomplete.', 'bad'],
      legacy_unverified: ['CAN\u2019T CALCULATE YET', 'This older reference data cannot be used for a calculation.', 'bad'],
      blocked: ['CAN\u2019T CALCULATE YET', 'No trusted lens data is available.', 'bad']
    };
    const [label, fallbackReason, tone] = definitions[mode];
    const verification = input.verification && typeof input.verification === 'object' ? {
      ratio: finite(input.verification.ratio) ? Number(input.verification.ratio) : undefined,
      measuredDistance: finite(input.verification.measuredDistance) ? Number(input.verification.measuredDistance) : undefined,
      measuredWidth: finite(input.verification.measuredWidth) ? Number(input.verification.measuredWidth) : undefined,
      verifiedBy: String(input.verification.verifiedBy || '').slice(0, 120),
      verifiedAt: String(input.verification.verifiedAt || '').slice(0, 80),
      note: String(input.verification.note || '').slice(0, 500)
    } : undefined;
    // Catalog identity travels with the provenance so a scene can be turned back into a link that re-resolves the maker data.
    const catalogInput = input.catalog && typeof input.catalog === 'object' ? input.catalog : null;
    const catalog = catalogInput && typeof catalogInput.projector === 'string' && catalogInput.projector && typeof catalogInput.lens === 'string' && catalogInput.lens
      ? { projector: catalogInput.projector.slice(0, 40), lens: catalogInput.lens.slice(0, 40), profile: String(catalogInput.profile || '').slice(0, 40) } : undefined;
    return { mode, label, reason: String(input.reason || fallbackReason).slice(0, 500), tone, verification, ...(catalog ? { catalog } : {}) };
  }

  const COMMISSIONING_VERSION = 1;
  const COMMISSIONING_FIELDS = Object.freeze(['throwDistance', 'imageWidth', 'lensHeight', 'horizontalOffset', 'targetOffset', 'shift', 'focus', 'alignment']);
  const COMMISSIONING_IMPACTS = Object.freeze({
    'set-distance': Object.freeze(['throwDistance', 'imageWidth', 'shift', 'focus', 'alignment']),
    'snap-distance': Object.freeze(['throwDistance', 'imageWidth', 'shift', 'focus', 'alignment']),
    'set-lens-height': Object.freeze(['lensHeight', 'shift', 'alignment']),
    'set-projector-x': Object.freeze(['horizontalOffset', 'shift', 'alignment']),
    'set-projector-target-x': Object.freeze(['targetOffset', 'shift', 'alignment']),
    'set-screen-width': Object.freeze(['imageWidth', 'shift', 'focus', 'alignment']),
    'set-screen-bottom': Object.freeze(['shift', 'alignment']),
    'set-screen-aspect': Object.freeze(['shift', 'alignment']),
    'set-optical-range': Object.freeze(['imageWidth', 'shift', 'focus', 'alignment']),
    'arrange-projectors': Object.freeze(['throwDistance', 'imageWidth', 'lensHeight', 'horizontalOffset', 'targetOffset', 'shift', 'focus', 'alignment'])
  });

  function normalizeCommissioningValues(input = {}) {
    const limits = {
      throwDistance: [0.01, 300], imageWidth: [0.01, 300], lensHeight: [0, 100],
      horizontalOffset: [-100, 100], targetOffset: [-100, 100]
    };
    return Object.fromEntries(Object.entries(limits).map(([key, [min, max]]) => [key, finite(input[key]) ? clamp(input[key], min, max) : undefined]));
  }

  function normalizeCommissioningRecord(input = {}, index = 0) {
    if (!input || typeof input !== 'object') return undefined;
    const planned = normalizeCommissioningValues(input.planned);
    const measured = normalizeCommissioningValues(input.measured);
    if ([...Object.values(planned), ...Object.values(measured)].some(value => value === undefined)) return undefined;
    const verifiedAt = validTimestamp(input.verifiedAt);
    const verifiedBy = String(input.verifiedBy || '').trim().slice(0, 120);
    if (!verifiedAt || !verifiedBy) return undefined;
    const validity = {};
    COMMISSIONING_FIELDS.forEach(field => {
      const source = input.validity?.[field];
      const stale = source?.status === 'stale';
      validity[field] = stale
        ? { status: 'stale', invalidatedAt: validTimestamp(source.invalidatedAt) || undefined, reason: String(source.reason || 'The planned geometry changed after this record was made.').slice(0, 240) }
        : { status: 'current' };
    });
    const staleCount = Object.values(validity).filter(item => item.status === 'stale').length;
    const supersededAt = validTimestamp(input.supersededAt);
    const status = supersededAt ? 'superseded' : staleCount === 0 ? 'current' : staleCount === COMMISSIONING_FIELDS.length ? 'stale' : 'partially_stale';
    return {
      schemaVersion: COMMISSIONING_VERSION,
      id: cleanId(input.id, `commissioning-${index + 1}`),
      status,
      planned,
      measured,
      delta: Object.fromEntries(Object.keys(planned).map(key => [key, measured[key] - planned[key]])),
      notes: {
        shift: String(input.notes?.shift || '').slice(0, 1000),
        focus: String(input.notes?.focus || '').slice(0, 1000),
        alignment: String(input.notes?.alignment || '').slice(0, 1000)
      },
      verifiedBy,
      verifiedAt,
      validity,
      ...(supersededAt ? { supersededAt } : {})
    };
  }

  function normalizeCommissioningRecords(input) {
    if (!Array.isArray(input)) return [];
    return uniqueIds(input.slice(-50).map(normalizeCommissioningRecord).filter(Boolean), 'commissioning');
  }

  function invalidateCommissioning(projector, intentType, invalidatedAt = new Date().toISOString()) {
    const fields = COMMISSIONING_IMPACTS[intentType];
    if (!fields || !projector.commissioningRecords?.length) return projector;
    const reason = `The ${String(intentType).replace(/^set-/, '').replace(/-/g, ' ')} changed after commissioning.`;
    return {
      ...projector,
      commissioningRecords: projector.commissioningRecords.map(record => {
        if (record.status === 'superseded') return record;
        const validity = copy(record.validity);
        fields.forEach(field => { validity[field] = { status: 'stale', invalidatedAt, reason }; });
        return normalizeCommissioningRecord({ ...record, validity });
      })
    };
  }

  // The scene as a Stage 3D link: every value the transfer reader understands, in feet, for the chosen (default active) unit.
  function transferParamsFor(input, projectorId) {
    const scene = normalizeSceneState(input);
    const projector = scene.projectors.find(item => item.id === projectorId) || activeProjector(scene);
    const num = (value, digits = 4) => finite(value) ? String(Number(Number(value).toFixed(digits))) : undefined;
    const params = {
      mode: projector.provenance.mode, u: 'ft',
      w: num(scene.screen.width), bottom: num(scene.screen.bottom), ar: num(scene.screen.aspect, 6),
      basisW: num(projector.optical.basisWidth), rasterAr: num(projector.optical.rasterAspect, 6),
      lh: num(projector.position.lensHeight), dist: num(projector.position.distance), px: num(projector.position.x), tx: num(projector.position.targetX),
      tolPct: num(scene.tolerance, 2), clr: num(scene.room.clearance, 2), rw: num(scene.room.width, 2), rd: num(scene.room.depth, 2), rh: num(scene.room.height, 2)
    };
    const catalog = projector.provenance.catalog;
    if (catalog) { params.projector = catalog.projector; params.lens = catalog.lens; if (catalog.profile) params.profile = catalog.profile; }
    const verification = projector.provenance.verification;
    if (projector.provenance.mode === 'field_verified' && verification) {
      params.ratio = num(verification.ratio, 5); params.md = num(verification.measuredDistance); params.mw = num(verification.measuredWidth);
      params.stamp = verification.verifiedAt || undefined; params.vb = verification.verifiedBy || undefined;
    } else if (!catalog || projector.provenance.mode === 'manual') { params.min = num(projector.optical.min, 5); params.max = num(projector.optical.max, 5); }
    const shift = projector.optical.shift;
    if (shift) {
      params.su = num(shift.up, 2); params.sd = num(shift.down, 2); params.sl = num(shift.left, 2); params.sr = num(shift.right, 2);
      if (shift.combined) params.sc = `${shift.combined.shape}.${shift.combined.basis}`;
    }
    if (projector.body && projector.body.source === 'manual') { params.bw = num(projector.body.width, 3); params.bh = num(projector.body.height, 3); params.bd = num(projector.body.depth, 3); params.lp = num(projector.body.lensProtrusion, 3); }
    if (projector.lane) params.lane = projector.lane;
    if (isPortrait(projector.orientation)) params.ori = projector.orientation;
    return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  }

  function normalizeProjector(input = {}, index = 0) {
    const position = input.position || {};
    const optical = input.optical || {};
    const min = finite(optical.min) ? clamp(optical.min, 0.05, 20) : NaN;
    const max = finite(optical.max) ? clamp(optical.max, 0.05, 20) : NaN;
    const inverted = finite(min) && finite(max) && Number(optical.max) < Number(optical.min);
    const provenance = normalizeProvenance(inverted ? { mode: 'conflicting', reason: 'CAN\u2019T CALCULATE YET · the tele ratio is smaller than the wide ratio. Please check the lens numbers.' } : (input.provenance || { mode: optical.mode }));
    const allowed = input.allowed === true && !inverted && finite(min) && finite(max) && max >= min && ['manual', 'verified_image_width', 'field_verified'].includes(provenance.mode);
    const lane = input.lane == null || input.lane === '' ? (LANES[index] || 'H') : parseLane(input.lane);
    const orientation = ORIENTATIONS.includes(input.orientation) ? input.orientation : 'landscape';
    const chipClass = CHIP_CLASSES.includes(input.chipClass) ? input.chipClass : chipClassForProjector(input.chipClass || input.projectorModel || input.model || '');
    const aliases = Array.isArray(input.aliases) ? input.aliases.map(item => parseAliasEntry(item, input.aliasSchemes)).filter(Boolean) : [];
    return {
      id: cleanId(input.id, `projector-${index + 1}`),
      lane,
      label: String(input.label || `Lane ${lane}`).slice(0, 80),
      orientation,
      chipClass,
      surfaceId: input.surfaceId ? cleanId(input.surfaceId, '') : '',
      aliases,
      evidence: evidenceRecord(input.evidence),
      evidenceNotes: normalizeEvidenceNotes(input.evidenceNotes),
      lens: normalizeUnitLens(input.lens),
      position: {
        x: finite(position.x) ? clamp(position.x, -100, 100) : index * 2,
        distance: finite(position.distance) ? clamp(position.distance, 1, 300) : 22,
        lensHeight: finite(position.lensHeight) ? clamp(position.lensHeight, 0, 100) : 6,
        targetX: finite(position.targetX) ? clamp(position.targetX, -100, 100) : 0
      },
      optical: {
        min,
        max,
        basisWidth: finite(optical.basisWidth) ? clamp(optical.basisWidth, 1, 300) : 20,
        rasterAspect: finite(optical.rasterAspect) ? clamp(optical.rasterAspect, 0.2, 10) : 1.7778,
        shift: normalizeShift(optical.shift)
      },
      body: normalizeBody(input.body),
      allowed,
      provenance,
      commissioningRecords: normalizeCommissioningRecords(input.commissioningRecords)
    };
  }

  function normalizeShift(input) {
    if (!input || typeof input !== 'object') return undefined;
    const shift = {
      up: finite(input.up) ? clamp(input.up, 0, 500) : undefined,
      down: finite(input.down) ? clamp(input.down, 0, 500) : undefined,
      left: finite(input.left) ? clamp(input.left, 0, 500) : undefined,
      right: finite(input.right) ? clamp(input.right, 0, 500) : undefined
    };
    const combined = normalizeCombinedRule(input.combined);
    if (combined) shift.combined = combined;
    return shift;
  }

  // The combined (up-and-sideways) shift rule: how the maker limits both directions used together.
  // shape 'linear' is a straight-line (diamond) limit, |v|/V + |h|/H <= 1 (Sony publishes it as a formula);
  // shape 'ellipse' is an oval inside the four maximums, used when the maker only says the maximums can't be combined
  // (basis 'maker_note') or only shows the range as a figure (basis 'assumed').
  const COMBINED_SHAPES = ['linear', 'ellipse'];
  const COMBINED_BASES = ['maker_formula', 'maker_note', 'assumed'];
  function normalizeCombinedRule(input) {
    if (!input) return undefined;
    const parts = typeof input === 'string' ? input.split('.') : [input.shape, input.basis];
    const shape = COMBINED_SHAPES.includes(parts[0]) ? parts[0] : undefined;
    if (!shape) return undefined;
    return { shape, basis: COMBINED_BASES.includes(parts[1]) ? parts[1] : 'assumed' };
  }

  function normalizeBody(input) {
    if (!input || typeof input !== 'object') return undefined;
    const width = finite(input.width) ? clamp(input.width, 0.1, 20) : NaN;
    const height = finite(input.height) ? clamp(input.height, 0.1, 20) : NaN;
    const depth = finite(input.depth) ? clamp(input.depth, 0.1, 20) : NaN;
    if (![width, height, depth].every(Number.isFinite)) return undefined;
    return {
      width, height, depth,
      lensProtrusion: finite(input.lensProtrusion) ? clamp(input.lensProtrusion, 0, 5) : 0,
      source: ['catalog', 'manual'].includes(input.source) ? input.source : 'manual',
      label: String(input.label || '').slice(0, 120)
    };
  }

  function normalizeObstacle(input = {}, index = 0) {
    const position = input.position || {};
    const size = input.size || {};
    return {
      id: cleanId(input.id, `obstacle-${index + 1}`),
      label: String(input.label || `Obstruction ${index + 1}`).slice(0, 80),
      position: {
        x: finite(position.x) ? clamp(position.x, -100, 100) : 0,
        y: finite(position.y) ? clamp(position.y, 0, 100) : 3,
        z: finite(position.z) ? clamp(position.z, 0, 300) : 10
      },
      size: {
        width: finite(size.width) ? clamp(size.width, 0.1, 100) : 2,
        height: finite(size.height) ? clamp(size.height, 0.1, 100) : 6,
        depth: finite(size.depth) ? clamp(size.depth, 0.1, 100) : 2
      }
    };
  }

  function normalizeSceneState(input = {}) {
    const screen = input.screen || {};
    const room = input.room || {};
    const projectors = uniqueIds((Array.isArray(input.projectors) && input.projectors.length ? input.projectors : [{}]).slice(0, 8).map((item, index) => normalizeProjector({ ...item, aliasSchemes: input.aliasSchemes }, index)), 'projector');
    const obstacles = uniqueIds((Array.isArray(input.obstacles) ? input.obstacles : []).slice(0, 24).map(normalizeObstacle), 'obstacle');
    const surfaces = uniqueIds((Array.isArray(input.surfaces) ? input.surfaces : []).slice(0, 24).map(normalizeSurface), 'surface');
    const requestedActive = cleanId(input.activeProjectorId, projectors[0].id);
    return {
      schemaVersion: SCHEMA_VERSION,
      screen: {
        width: finite(screen.width) ? clamp(screen.width, 2, 200) : 20,
        aspect: finite(screen.aspect) ? clamp(screen.aspect, 0.2, 10) : 1.7778,
        bottom: finite(screen.bottom) ? clamp(screen.bottom, 0, 100) : 4
      },
      room: {
        width: finite(room.width) ? clamp(room.width, 8, 400) : 40,
        depth: finite(room.depth) ? clamp(room.depth, 8, 600) : 40,
        height: finite(room.height) ? clamp(room.height, 8, 150) : 20,
        // Keep-clear margin around each projector body for rigging, cabling, and airflow. Saved scenes without it get 0.
        clearance: finite(room.clearance) ? clamp(room.clearance, 0, 10) : 0
      },
      tolerance: finite(input.tolerance) ? clamp(input.tolerance, 0, 15) : 5,
      projectors,
      surfaces,
      rig: { meta: { name: String(input.rig?.meta?.name || '').slice(0, 120), note: String(input.rig?.meta?.note || '').slice(0, 500) } },
      activeProjectorId: projectors.some(projector => projector.id === requestedActive) ? requestedActive : projectors[0].id,
      obstacles,
      activeObstacleId: obstacles.some(obstacle => obstacle.id === input.activeObstacleId) ? cleanId(input.activeObstacleId, '') : obstacles[0]?.id,
      layoutMode: ['independent', 'stack', 'blend'].includes(input.layoutMode) ? input.layoutMode : 'independent',
      layoutConfig: {
        blend: {
          minimumOverlapPercent: finite(input.layoutConfig?.blend?.minimumOverlapPercent) ? clamp(input.layoutConfig.blend.minimumOverlapPercent, 0, 100) : undefined,
          maximumOverlapPercent: finite(input.layoutConfig?.blend?.maximumOverlapPercent) ? clamp(input.layoutConfig.blend.maximumOverlapPercent, 0, 100) : undefined
        },
        stack: {
          centerTolerance: finite(input.layoutConfig?.stack?.centerTolerance) ? clamp(input.layoutConfig.stack.centerTolerance, 0, 10) : PLACEMENT_TOLERANCE,
          sizeTolerancePercent: finite(input.layoutConfig?.stack?.sizeTolerancePercent) ? clamp(input.layoutConfig.stack.sizeTolerancePercent, 0, 25) : 0.5
        }
      },
      overlays: {
        beam: input.overlays?.beam !== false,
        room: input.overlays?.room !== false,
        grid: input.overlays?.grid !== false,
        envelope: input.overlays?.envelope !== false,
        shift: input.overlays?.shift !== false,
        dimensions: input.overlays?.dimensions !== false
      },
      view: { camera: ['three', 'side', 'front', 'top', 'op'].includes(input.view?.camera) ? input.view.camera : 'three' },
      updatedAt: String(input.updatedAt || new Date().toISOString())
    };
  }

  function createSceneState(transfer = {}) {
    const mode = MODES.has(transfer.mode) ? transfer.mode : 'manual';
    return normalizeSceneState({
      screen: { width: transfer.w, aspect: transfer.ar, bottom: transfer.bottom },
      room: transfer.room,
      tolerance: transfer.tolerance,
      projectors: [{
        id: 'projector-a',
        lane: transfer.lane,
        label: transfer.label || (LANES.includes(String(transfer.lane || '').trim().toUpperCase()) ? `Lane ${String(transfer.lane).trim().toUpperCase()}` : 'Lane A'),
        orientation: transfer.orientation,
        chipClass: transfer.chipClass,
        surfaceId: transfer.surfaceId,
        aliases: transfer.aliases,
        evidence: transfer.evidence,
        lens: transfer.lens,
        position: { x: transfer.x, distance: transfer.dist, lensHeight: transfer.lh, targetX: transfer.targetX },
        body: transfer.body,
        optical: { min: transfer.wide, max: transfer.tele, basisWidth: transfer.basisW, rasterAspect: transfer.rasterAr, shift: transfer.shift, mode },
        allowed: transfer.allowed,
        provenance: { mode, reason: transfer.reason, verification: transfer.verification, catalog: transfer.catalog }
      }]
    });
  }

  function activeProjector(scene) {
    return scene.projectors.find(projector => projector.id === scene.activeProjectorId) || scene.projectors[0];
  }

  // Solve a*z + b <= c*z + e (i.e. (a - c) z <= e - b) over [lo, hi]; returns the feasible sub-interval or null.
  function linearInterval(slope, offset, lo, hi) {
    if (Math.abs(slope) < 1e-12) return offset >= -1e-9 ? [lo, hi] : null;
    const bound = offset / slope;
    const next = slope > 0 ? [lo, Math.min(hi, bound)] : [Math.max(lo, bound), hi];
    return next[0] <= next[1] + 1e-9 ? next : null;
  }
  function axisOverlapInterval(apex, target, halfImage, center, halfSize, distance, lo, hi) {
    // Beam center along this axis at depth z: target + (apex - target) * z / d. Beam half-extent: halfImage * (1 - z / d).
    // Overlap requires |center - beamCenter(z)| <= halfExtent(z) + halfSize, i.e. two linear inequalities in z.
    const centerSlope = (apex - target) / distance, extentSlope = -halfImage / distance;
    // beamCenter(z) - center <= halfExtent(z) + halfSize
    const upper = linearInterval(centerSlope - extentSlope, center + halfImage + halfSize - target, lo, hi);
    if (!upper) return null;
    // center - beamCenter(z) <= halfExtent(z) + halfSize
    return linearInterval(-centerSlope - extentSlope, target + halfImage + halfSize - center, upper[0], upper[1]);
  }
  function obstacleIntersectsBeam(obstacle, scene, projector, image) {
    const distance = projector.position.distance;
    if (!finite(distance) || distance <= 0 || !image) return false;
    const nearZ = Math.max(0, obstacle.position.z - obstacle.size.depth / 2);
    const farZ = Math.min(distance, obstacle.position.z + obstacle.size.depth / 2);
    if (farZ < nearZ) return false;
    const screenHeight = scene.screen.width / scene.screen.aspect;
    const screenCenterY = scene.screen.bottom + screenHeight / 2;
    const zx = axisOverlapInterval(projector.position.x, projector.position.targetX, image.width / 2, obstacle.position.x, obstacle.size.width / 2, distance, nearZ, farZ);
    if (!zx) return false;
    return !!axisOverlapInterval(projector.position.lensHeight, screenCenterY, image.height / 2, obstacle.position.y, obstacle.size.height / 2, distance, zx[0], zx[1]);
  }

  const PLACEMENT_TOLERANCE = 0.01;

  // Shift utilization is judged against the limit for the direction the image actually moves:
  // a positive value uses `positiveKey` (up or right) and a negative value uses `negativeKey` (down or left).
  // Each axis is reported independently here; assessCombinedShift() below applies the maker's combined rule.
  function assessShift(percent, envelope, positiveKey, negativeKey) {
    const direction = percent >= 0 ? positiveKey : negativeKey;
    const limit = envelope && finite(envelope[direction]) ? Number(envelope[direction]) : undefined;
    return { percent, direction, limit, exceeded: limit === undefined ? undefined : Math.abs(percent) > limit };
  }

  function assessCombinedShift(vertical, horizontal, envelope) {
    const rule = envelope && envelope.combined;
    const v = vertical.limit > 0 ? Math.abs(vertical.percent) / vertical.limit : NaN;
    const h = horizontal.limit > 0 ? Math.abs(horizontal.percent) / horizontal.limit : NaN;
    if (!rule || !finite(v) || !finite(h)) return { shape: rule?.shape, basis: rule?.basis, use: undefined, exceeded: undefined, tone: undefined };
    // use = 1 means the picture centre sits exactly on the maker's combined limit.
    const use = rule.shape === 'linear' ? v + h : Math.sqrt(v * v + h * h);
    const exceeded = use > 1 + 1e-9;
    const tone = !exceeded ? 'go' : rule.basis === 'maker_formula' ? 'bad' : 'warn';
    return { shape: rule.shape, basis: rule.basis, use, exceeded, tone };
  }

  function bodyExtents(projector) {
    const body = projector.body;
    if (!body) return undefined;
    const front = projector.position.distance + body.lensProtrusion;
    // Portrait rolls the body about the lens axis, so world width and height swap.
    const portrait = isPortrait(projector.orientation);
    const worldW = portrait ? body.height : body.width;
    const worldH = portrait ? body.width : body.height;
    return {
      front, rear: front + body.depth,
      top: projector.position.lensHeight + worldH / 2, bottom: projector.position.lensHeight - worldH / 2,
      left: projector.position.x - worldW / 2, right: projector.position.x + worldW / 2
    };
  }

  function roomConflicts(input) {
    const scene = normalizeSceneState(input);
    const conflicts = [];
    const screenHeight = scene.screen.width / scene.screen.aspect;
    const screenTop = scene.screen.bottom + screenHeight;
    const clearance = scene.room.clearance;
    const fmtClear = `${clearance % 1 === 0 ? clearance : clearance.toFixed(2)} ft`;
    if (scene.screen.width > scene.room.width + PLACEMENT_TOLERANCE) conflicts.push({ kind: 'screen-width', tone: 'bad', label: 'the screen is wider than the room' });
    if (screenTop > scene.room.height + PLACEMENT_TOLERANCE) conflicts.push({ kind: 'screen-height', tone: 'bad', label: 'the top of the screen is above the ceiling' });
    scene.projectors.forEach(projector => {
      const name = scene.projectors.length > 1 ? projector.label : 'the projector';
      const its = scene.projectors.length > 1 ? `${projector.label}\u2019s` : 'the';
      const extents = bodyExtents(projector);
      if (extents) {
        // With a known body, judge the body itself: through a wall is a failure, inside the keep-clear margin is a review.
        if (extents.rear > scene.room.depth + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'body-depth', tone: 'bad', label: `the back of ${name === 'the projector' ? 'the projector' : name} is through the back wall` });
        else if (clearance > 0 && extents.rear + clearance > scene.room.depth + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'body-depth-clearance', tone: 'warn', label: `less than ${fmtClear} behind ${name}` });
        if (extents.top > scene.room.height + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'body-height', tone: 'bad', label: `the top of ${name === 'the projector' ? 'the projector' : name} is above the ceiling` });
        else if (clearance > 0 && extents.top + clearance > scene.room.height + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'body-height-clearance', tone: 'warn', label: `less than ${fmtClear} above ${name}` });
        if (extents.bottom < -PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'body-floor', tone: 'bad', label: `${name} sits below the floor` });
        if (extents.left < -scene.room.width / 2 - PLACEMENT_TOLERANCE || extents.right > scene.room.width / 2 + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'body-width', tone: 'bad', label: `${name} is through a side wall` });
        else if (clearance > 0 && (extents.left - clearance < -scene.room.width / 2 - PLACEMENT_TOLERANCE || extents.right + clearance > scene.room.width / 2 + PLACEMENT_TOLERANCE)) conflicts.push({ projectorId: projector.id, kind: 'body-width-clearance', tone: 'warn', label: `less than ${fmtClear} beside ${name}` });
      } else {
        if (projector.position.distance > scene.room.depth + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'projector-depth', tone: 'bad', label: `${name} is behind the back wall` });
        if (projector.position.lensHeight > scene.room.height + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'projector-height', tone: 'bad', label: `${its} lens is above the ceiling` });
        if (Math.abs(projector.position.x) > scene.room.width / 2 + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'projector-width', tone: 'bad', label: `${name} is outside the side walls` });
      }
      const geometry = calculateProjectorGeometry(scene, projector.id);
      if (!geometry.image) return;
      const imageTop = geometry.screen.centerY + geometry.image.height / 2;
      const imageBottom = geometry.screen.centerY - geometry.image.height / 2;
      if (imageTop > scene.room.height + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'image-height', tone: 'bad', label: `${its} picture runs above the ceiling` });
      if (imageBottom < -PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'image-floor', tone: 'bad', label: `${its} picture runs below the floor` });
      if (Math.abs(geometry.image.centerX) + geometry.image.width / 2 > scene.room.width / 2 + PLACEMENT_TOLERANCE) conflicts.push({ projectorId: projector.id, kind: 'image-width', tone: 'bad', label: `${its} picture runs past the side walls` });
    });
    return conflicts;
  }

  function calculateProjectorGeometry(input, projectorId) {
    const scene = normalizeSceneState(input);
    const projector = scene.projectors.find(item => item.id === projectorId) || activeProjector(scene);
    const screenHeight = scene.screen.width / scene.screen.aspect;
    const optical = projector.optical;
    const allowed = projector.allowed && finite(optical.min) && finite(optical.max);
    const base = {
      projectorId: projector.id,
      screen: { width: scene.screen.width, height: screenHeight, bottom: scene.screen.bottom, centerY: scene.screen.bottom + screenHeight / 2 },
      provenance: projector.provenance,
      allowed
    };
    if (!allowed) return { ...base, placement: { kind: 'blocked', label: 'Can\u2019t calculate yet', tone: 'bad' }, reason: projector.provenance.reason, envelope: undefined, image: undefined, collisions: [] };

    const portrait = isPortrait(projector.orientation);
    const throwBasis = throwBasisFeet(optical, projector.orientation);
    const wideDistance = portrait ? optical.min * throwBasis : optical.min * optical.basisWidth;
    const teleDistance = portrait ? optical.max * throwBasis : optical.max * optical.basisWidth;
    const tolerance = scene.tolerance;
    const factor = tolerance / 100;
    let safeLow = wideDistance * (1 + factor);
    let safeHigh = teleDistance * (1 - factor);
    // A fixed ratio, or a zoom span narrower than the margin, has no conservative interior: the mark is nominal and
    // the ±tolerance band is a verify zone, never a safe zone (this mirrors the planner's fixed-lens handling).
    const fixed = safeLow > safeHigh;
    const nominal = (wideDistance + teleDistance) / 2;
    if (fixed) { safeLow = nominal; safeHigh = nominal; }
    const distance = projector.position.distance;
    const requiredRatio = distance / throwBasis;
    const currentRatio = clamp(requiredRatio, optical.min, optical.max);
    const longAxis = distance / currentRatio;
    const imageWidth = portrait ? longAxis * optical.rasterAspect : longAxis;
    const imageHeight = portrait ? longAxis : longAxis / optical.rasterAspect;
    let kind = 'near-limit'; let rawLabel = 'In range, but close to the lens limit'; let tone = 'warn';
    const measured = projector.provenance.mode === 'field_verified';
    const verifyLow = fixed && !measured ? nominal * (1 - factor) : wideDistance, verifyHigh = fixed && !measured ? nominal * (1 + factor) : teleDistance;
    if (distance > verifyHigh + PLACEMENT_TOLERANCE) { kind = 'overshoot'; rawLabel = 'Too far back \u2014 the picture overshoots the screen'; tone = 'bad'; }
    else if (distance < verifyLow - PLACEMENT_TOLERANCE) { kind = 'undershoot'; rawLabel = 'Too close \u2014 the picture can\u2019t fill the screen'; tone = 'bad'; }
    else if (fixed) {
      const atMark = Math.abs(distance - nominal) <= PLACEMENT_TOLERANCE;
      if (measured) { kind = 'safe'; rawLabel = 'At the measured distance'; tone = 'go'; }
      else { kind = 'nominal'; rawLabel = atMark ? 'At this lens\u2019s set distance \u2014 check it on site' : 'Close to this lens\u2019s set distance \u2014 check it on site'; tone = 'warn'; }
    }
    else if (distance >= safeLow && distance <= safeHigh) { kind = 'safe'; rawLabel = 'Good distance'; tone = 'go'; }
    const label = projector.provenance.mode === 'manual' && kind === 'safe' ? 'Fits the ratio you entered' : projector.provenance.mode === 'manual' && kind === 'near-limit' ? 'Fits, but close to the lens limit' : rawLabel;
    const shiftPercent = ((base.screen.centerY - projector.position.lensHeight) / imageHeight) * 100;
    const horizontalShiftPercent = ((projector.position.targetX - projector.position.x) / imageWidth) * 100;
    const image = { width: imageWidth, height: imageHeight, centerX: projector.position.targetX, requiredRatio, currentRatio, shiftPercent, horizontalShiftPercent };
    const shiftEnvelope = orientedShiftEnvelope(optical.shift, projector.orientation);
    const shift = { vertical: assessShift(shiftPercent, shiftEnvelope, 'up', 'down'), horizontal: assessShift(horizontalShiftPercent, shiftEnvelope, 'right', 'left') };
    shift.combined = assessCombinedShift(shift.vertical, shift.horizontal, shiftEnvelope);
    const collisions = scene.obstacles.filter(obstacle => obstacleIntersectsBeam(obstacle, scene, projector, image)).map(obstacle => ({ obstacleId: obstacle.id, label: obstacle.label, kind: 'beam-obstruction' }));
    const screenLeft = -scene.screen.width / 2, screenRight = scene.screen.width / 2;
    const imageLeft = image.centerX - imageWidth / 2, imageRight = image.centerX + imageWidth / 2;
    const heightVariance = (imageHeight - screenHeight) / 2;
    const coverage = {
      spill: Math.max(0, screenLeft - imageLeft, imageRight - screenRight, heightVariance),
      missing: Math.max(0, imageLeft - screenLeft, screenRight - imageRight, -heightVariance)
    };
    coverage.maxEdgeVariance = Math.max(coverage.spill, coverage.missing);
    return { ...base, placement: { kind, label, tone }, reason: collisions.length ? `${collisions.length} obstruction${collisions.length === 1 ? '' : 's'} block${collisions.length === 1 ? 's' : ''} the light path.` : '', envelope: { wideDistance, teleDistance, safeLow, safeHigh, tolerance, fixed, nominal, throwBasis }, image, shift, shiftEnvelope, coverage, collisions };
  }

  function rectangleIntersection(first, second) {
    const left = Math.max(first.left, second.left), right = Math.min(first.right, second.right);
    const bottom = Math.max(first.bottom, second.bottom), top = Math.min(first.top, second.top);
    if (right <= left || top <= bottom) return undefined;
    return { left, right, bottom, top, width: right - left, height: top - bottom, area: (right - left) * (top - bottom) };
  }

  // Exact union area for axis-aligned rectangles. Stage 3D currently has no vertical target offset, so the projected
  // pictures are rectangular on the screen plane and this sweep remains deterministic for every supported layout.
  function rectangleUnionArea(rectangles) {
    const valid = rectangles.filter(Boolean);
    const edges = [...new Set(valid.flatMap(rectangle => [rectangle.left, rectangle.right]))].sort((a, b) => a - b);
    let area = 0;
    for (let index = 0; index < edges.length - 1; index += 1) {
      const left = edges[index], right = edges[index + 1];
      if (right <= left) continue;
      const spans = valid.filter(rectangle => rectangle.left < right && rectangle.right > left).map(rectangle => [rectangle.bottom, rectangle.top]).sort((a, b) => a[0] - b[0]);
      let covered = 0, low, high;
      spans.forEach(([nextLow, nextHigh]) => {
        if (low === undefined) { low = nextLow; high = nextHigh; }
        else if (nextLow <= high) high = Math.max(high, nextHigh);
        else { covered += high - low; low = nextLow; high = nextHigh; }
      });
      if (low !== undefined) covered += high - low;
      area += (right - left) * covered;
    }
    return area;
  }

  function calculateMultiProjectorLayout(input) {
    const scene = normalizeSceneState(input);
    const screenHeight = scene.screen.width / scene.screen.aspect;
    const screenRect = { left: -scene.screen.width / 2, right: scene.screen.width / 2, bottom: scene.screen.bottom, top: scene.screen.bottom + screenHeight };
    const screenArea = scene.screen.width * screenHeight;
    const warnings = [];
    const units = scene.projectors.map(projector => {
      const geometry = calculateProjectorGeometry(scene, projector.id);
      if (!geometry.image) {
        warnings.push({ tone: 'bad', kind: 'unit-blocked', projectorId: projector.id, label: `${projector.label} cannot calculate coverage until its optical data is usable.` });
        return { projectorId: projector.id, label: projector.label, calculated: false, provenance: projector.provenance };
      }
      const imageRect = {
        left: geometry.image.centerX - geometry.image.width / 2,
        right: geometry.image.centerX + geometry.image.width / 2,
        bottom: geometry.screen.centerY - geometry.image.height / 2,
        top: geometry.screen.centerY + geometry.image.height / 2
      };
      const onScreen = rectangleIntersection(imageRect, screenRect);
      return {
        projectorId: projector.id,
        label: projector.label,
        calculated: true,
        image: { ...imageRect, width: geometry.image.width, height: geometry.image.height, centerX: geometry.image.centerX, centerY: geometry.screen.centerY },
        screenCoverage: {
          ...(onScreen || { left: undefined, right: undefined, bottom: undefined, top: undefined, width: 0, height: 0, area: 0 }),
          percent: onScreen ? onScreen.area / screenArea * 100 : 0
        },
        placement: geometry.placement,
        provenance: projector.provenance,
        position: copy(projector.position),
        rasterAspect: projector.optical.rasterAspect
      };
    });
    const calculated = units.filter(unit => unit.calculated);
    calculated.forEach(unit => {
      if (!['bad','warn'].includes(unit.placement?.tone)) return;
      warnings.push({ tone: unit.placement.tone, kind: `unit-placement-${unit.placement.kind}`, projectorId: unit.projectorId, label: `${unit.label}: ${unit.placement.label}.` });
    });
    const values = (key, nested) => calculated.map(unit => nested ? unit[nested][key] : unit[key]);
    const spread = numbers => numbers.length > 1 ? Math.max(...numbers) - Math.min(...numbers) : 0;
    const percentSpread = numbers => {
      if (numbers.length < 2) return 0;
      const average = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
      return average > 0 ? spread(numbers) / average * 100 : 0;
    };
    const mismatch = {
      imageWidthPercent: percentSpread(values('width', 'image')),
      imageHeightPercent: percentSpread(values('height', 'image')),
      centerX: spread(values('centerX', 'image')),
      centerY: spread(values('centerY', 'image')),
      throwDistance: spread(values('distance', 'position')),
      lensHeight: spread(values('lensHeight', 'position')),
      rasterAspectPercent: percentSpread(calculated.map(unit => unit.rasterAspect))
    };
    const overlapRegions = [];
    if (scene.layoutMode === 'blend' && calculated.length >= 2) {
      const sorted = [...calculated].sort((a, b) => a.image.left - b.image.left || a.projectorId.localeCompare(b.projectorId));
      const minimum = scene.layoutConfig.blend.minimumOverlapPercent, maximum = scene.layoutConfig.blend.maximumOverlapPercent;
      const configured = finite(minimum) && finite(maximum) && Number(maximum) >= Number(minimum);
      for (let index = 0; index < sorted.length - 1; index += 1) {
        const left = sorted[index], right = sorted[index + 1];
        const overlap = rectangleIntersection(left.image, right.image);
        const onScreen = overlap && rectangleIntersection(overlap, screenRect);
        const width = overlap?.width || 0;
        const percentOfLeft = width / left.image.width * 100;
        const percentOfRight = width / right.image.width * 100;
        const overlapPercent = Math.min(percentOfLeft, percentOfRight);
        let status = 'unconfigured', tone = 'warn', label = 'Set the processor’s required overlap range before calling this blend region adequate.';
        if (width <= PLACEMENT_TOLERANCE) { status = 'missing'; tone = 'bad'; label = 'The adjacent pictures do not overlap.'; }
        else if (configured && overlapPercent < minimum) { status = 'below-minimum'; label = `Overlap is below the configured ${minimum}% minimum.`; }
        else if (configured && overlapPercent > maximum) { status = 'above-maximum'; label = `Overlap is above the configured ${maximum}% maximum.`; }
        else if (configured) { status = 'adequate'; tone = 'go'; label = 'Overlap is inside the configured processor range.'; }
        overlapRegions.push({
          leftProjectorId: left.projectorId,
          rightProjectorId: right.projectorId,
          width,
          percentOfLeft,
          percentOfRight,
          overlapPercent,
          screenWidth: onScreen?.width || 0,
          screenArea: onScreen?.area || 0,
          adequacy: { status, tone, label, configuredRange: configured ? { minimumPercent: minimum, maximumPercent: maximum } : undefined }
        });
        if (tone !== 'go') warnings.push({ tone, kind: `blend-${status}`, projectorIds: [left.projectorId, right.projectorId], label });
      }
    } else if (scene.layoutMode === 'blend') warnings.push({ tone: 'bad', kind: 'blend-unit-count', label: 'A blend needs at least two calculable projector units.' });

    if (scene.layoutMode === 'stack' && calculated.length >= 2) {
      const centerTolerance = scene.layoutConfig.stack.centerTolerance;
      const sizeTolerancePercent = scene.layoutConfig.stack.sizeTolerancePercent;
      if (mismatch.centerX > centerTolerance || mismatch.centerY > centerTolerance) warnings.push({ tone: 'bad', kind: 'stack-center-mismatch', label: 'The stacked pictures do not share the same center within the configured tolerance.' });
      if (mismatch.imageWidthPercent > sizeTolerancePercent || mismatch.imageHeightPercent > sizeTolerancePercent) warnings.push({ tone: 'bad', kind: 'stack-size-mismatch', label: 'The stacked pictures are not the same size within the configured tolerance.' });
      if (mismatch.rasterAspectPercent > 0.01) warnings.push({ tone: 'warn', kind: 'stack-aspect-mismatch', label: 'The stacked units use different raster shapes.' });
    } else if (scene.layoutMode === 'stack') warnings.push({ tone: 'bad', kind: 'stack-unit-count', label: 'A stack needs at least two calculable projector units.' });

    if (scene.layoutMode === 'blend' && calculated.length >= 2) {
      if (mismatch.imageHeightPercent > 0.01) warnings.push({ tone: 'warn', kind: 'blend-height-mismatch', label: 'Adjacent blend pictures have different heights; align their raster geometry before commissioning.' });
      if (mismatch.rasterAspectPercent > 0.01) warnings.push({ tone: 'warn', kind: 'blend-aspect-mismatch', label: 'The blend uses different raster shapes.' });
    }

    const clippedRectangles = calculated.map(unit => rectangleIntersection(unit.image, screenRect)).filter(Boolean);
    const coveredArea = rectangleUnionArea(clippedRectangles);
    const coverage = { coveredArea, screenArea, percent: screenArea > 0 ? coveredArea / screenArea * 100 : 0, missingArea: Math.max(0, screenArea - coveredArea) };
    if (scene.layoutMode !== 'independent' && coverage.missingArea > COVERAGE_TOLERANCE * screenArea) warnings.push({ tone: 'bad', kind: 'layout-coverage-gap', label: 'The combined pictures leave part of the screen uncovered.' });
    const tone = warnings.some(warning => warning.tone === 'bad') ? 'bad' : warnings.some(warning => warning.tone === 'warn') ? 'warn' : 'go';
    return {
      mode: scene.layoutMode,
      calculated: calculated.length === scene.projectors.length,
      units,
      coverage,
      overlapRegions,
      mismatch,
      warnings,
      tone,
      brightness: {
        calculated: false,
        reason: 'Geometry does not establish combined brightness. Measure aligned output on site using the actual projectors, optics, processor, screen, and operating modes.'
      }
    };
  }

  const COVERAGE_TOLERANCE = 0.02;
  const ASPECT_TOLERANCE = 0.02;

  // A verified catalog profile is width-based for specific picture shapes. Pick the variant that matches the raster the
  // operator chose; any other shape is not covered by the maker's data and must not calculate as verified.
  function resolveProfileRatio(profile, rasterAspect) {
    const eligible = !!profile && profile.automaticCalculationAllowed === true && profile.calculationState === 'verified_image_width';
    const wanted = Number(rasterAspect);
    const entries = [];
    const add = (min, max, aspect, label, variant) => { if (finite(min) && finite(max) && Number(min) > 0 && Number(max) >= Number(min)) entries.push({ min: Number(min), max: Number(max), aspect: finite(aspect) ? Number(aspect) : undefined, label: String(label || ''), variant }); };
    if (profile) add(profile.throw_ratio_min, profile.throw_ratio_max, profile.basisAspect, profile.basisAspectLabel, false);
    (Array.isArray(profile?.aspectVariants) ? profile.aspectVariants : []).forEach(item => add(item.throw_ratio_min, item.throw_ratio_max, item.aspect, item.label, true));
    const base = entries[0] || { min: NaN, max: NaN, aspect: undefined, label: '' };
    const matched = Number.isFinite(wanted) ? entries.find(entry => entry.aspect !== undefined && Math.abs(entry.aspect - wanted) <= ASPECT_TOLERANCE) : undefined;
    if (matched) return { eligible, matched: true, min: matched.min, max: matched.max, aspect: matched.aspect, label: matched.label, reason: '' };
    const shapes = entries.filter(entry => entry.aspect !== undefined).map(entry => entry.label || `${entry.aspect.toFixed(3)}:1`);
    const reason = shapes.length ? `The maker measured this lens for ${shapes.join(', ')} pictures. Pick one of those picture shapes to calculate from verified data.` : 'The maker data for this lens does not say which picture shape it was measured with.';
    return { eligible, matched: false, min: base.min, max: base.max, aspect: base.aspect, label: base.label, reason };
  }

  function assessInstallation(input) {
    const scene = normalizeSceneState(input);
    const issues = [];
    const push = (tone, kind, label, projectorId) => issues.push({ tone, kind, label, projectorId });
    scene.projectors.forEach(projector => {
      const name = scene.projectors.length > 1 ? `${projector.label}: ` : '';
      const geometry = calculateProjectorGeometry(scene, projector.id);
      if (!geometry.allowed) { push('bad', 'blocked', `${name}can\u2019t calculate yet`, projector.id); return; }
      if (geometry.placement.tone !== 'go') push(geometry.placement.tone, `placement-${geometry.placement.kind}`, `${name}${geometry.placement.label.charAt(0).toLowerCase()}${geometry.placement.label.slice(1)}`, projector.id);
      if (geometry.coverage.missing > COVERAGE_TOLERANCE) push('bad', 'coverage-missing', `${name}the picture doesn\u2019t fill the screen`, projector.id);
      else if (geometry.coverage.spill > COVERAGE_TOLERANCE) push('warn', 'coverage-spill', `${name}the picture spills past the screen edges`, projector.id);
      ['vertical', 'horizontal'].forEach(axis => {
        const shift = geometry.shift[axis];
        if (shift.exceeded === true) push('bad', `shift-${axis}`, `${name}the lens can\u2019t shift the picture that far ${shift.direction}`, projector.id);
        else if (shift.exceeded === undefined && Math.abs(shift.percent) > 0.05) push('warn', `shift-${axis}-unknown`, `${name}${axis} lens shift limits aren\u2019t known yet`, projector.id);
      });
      const combined = geometry.shift.combined;
      if (combined.exceeded === true && geometry.shift.vertical.exceeded !== true && geometry.shift.horizontal.exceeded !== true) {
        const ways = `${geometry.shift.vertical.direction} and to the ${geometry.shift.horizontal.direction} at the same time`;
        if (combined.tone === 'bad') push('bad', 'shift-combined', `${name}the lens can\u2019t shift the picture that far ${ways}`, projector.id);
        else push('warn', 'shift-combined', `${name}the lens may not shift the picture that far ${ways} \u2014 check the maker\u2019s shift diagram`, projector.id);
      }
      geometry.collisions.forEach(collision => push('bad', 'beam-obstruction', `${name}the light path hits ${collision.label}`, projector.id));
      if (geometry.provenance.mode === 'manual') push('warn', 'provenance-manual', `${name}the throw ratio hasn\u2019t been verified yet`, projector.id);
    });
    roomConflicts(scene).forEach(conflict => push(conflict.tone === 'warn' ? 'warn' : 'bad', `room-${conflict.kind}`, conflict.label, conflict.projectorId));
    const tone = issues.some(issue => issue.tone === 'bad') ? 'bad' : issues.some(issue => issue.tone === 'warn') ? 'warn' : 'go';
    const first = issues.find(issue => issue.tone === tone);
    const label = tone === 'go' ? 'Ready \u2014 everything checks out' : tone === 'warn' ? `Worth a look \u00b7 ${first.label}` : `Needs a fix \u00b7 ${first.label}`;
    return { tone, label, issues };
  }

  // One on-site verification rule for the planner and Stage 3D: a stamp certifies the throw ratio as measured for this
  // installation, so any edit that moves the picture or the projector (a driving edit) drops the stamp and says why.
  const FIELD_VERIFICATION = Object.freeze({
    reason: 'MANUAL ESTIMATE · something changed after the on-site check, so please measure again.',
    drivingIntents: Object.freeze(['set-distance', 'snap-distance', 'set-lens-height', 'set-projector-x', 'set-projector-target-x', 'set-screen-width', 'set-screen-bottom', 'set-screen-aspect', 'set-optical-range', 'set-body', 'clear-body', 'arrange-projectors', 'set-orientation'])
  });
  function invalidatesFieldVerification(intentType) { return FIELD_VERIFICATION.drivingIntents.includes(String(intentType || '')); }

  // Link and display units. Scene lengths are feet; links may carry feet (default), metres, or inches.
  const LENGTH_UNITS = Object.freeze({ ft: 1, m: 1 / 0.3048, in: 1 / 12 });
  function lengthToFeet(value, unit = 'ft') {
    if (value === '' || value === null || value === undefined || typeof value === 'boolean') return NaN;
    const number = Number(value);
    if (!finite(number)) return NaN;
    return number * (LENGTH_UNITS[unit] || 1);
  }

  function invalidateFieldVerification(projector) {
    if (projector.provenance.mode !== 'field_verified') return projector;
    return { ...projector, provenance: normalizeProvenance({ mode: 'manual', reason: FIELD_VERIFICATION.reason }) };
  }

  function applyIntent(input, intent = {}) {
    const scene = normalizeSceneState(input);
    const type = String(intent.type || '');
    const changedAt = new Date().toISOString();
    const index = scene.projectors.findIndex(projector => projector.id === (intent.projectorId || scene.activeProjectorId));
    const projector = scene.projectors[index >= 0 ? index : 0];
    // Driving edits drop the on-site stamp (FIELD_VERIFICATION.drivingIntents); anything else keeps it.
    const keepOrDrop = invalidatesFieldVerification(type) ? invalidateFieldVerification : projectorState => projectorState;
    const updateProjector = next => {
      const changed = JSON.stringify(next) !== JSON.stringify(projector);
      const updated = keepOrDrop(next);
      scene.projectors[index >= 0 ? index : 0] = changed ? invalidateCommissioning(updated, type, changedAt) : updated;
    };
    if (type === 'set-distance') updateProjector(withEvidenceEdit({ ...projector, position: { ...projector.position, distance: clamp(stepped(intent.value, 0.25), 1, 300) } }, 'throw', clamp(stepped(intent.value, 0.25), 1, 300)));
    else if (type === 'set-orientation' && ORIENTATIONS.includes(intent.value)) updateProjector(withEvidenceEdit({ ...projector, orientation: intent.value }, 'orientation', intent.value));
    else if (type === 'snap-distance' && projector.allowed && finite(projector.optical.min) && finite(projector.optical.max)) {
      // Optical stops are exact ratios times the basis width; quarter-foot rounding would push a stop outside its own envelope.
      const { min, max, basisWidth } = projector.optical;
      const target = intent.target === 'wide' ? min * basisWidth : intent.target === 'tele' ? max * basisWidth : ((min * 1.05 + max * 0.95) / 2) * basisWidth;
      updateProjector({ ...projector, position: { ...projector.position, distance: clamp(target, 1, 300) } });
    }
    else if (type === 'set-lens-height') updateProjector({ ...projector, position: { ...projector.position, lensHeight: clamp(stepped(intent.value, 0.25), 0, 100) } });
    else if (type === 'set-projector-x') { updateProjector({ ...projector, position: { ...projector.position, x: clamp(stepped(intent.value, 0.25), -100, 100) } }); scene.layoutMode = 'independent'; }
    else if (type === 'set-projector-target-x') { updateProjector({ ...projector, position: { ...projector.position, targetX: clamp(stepped(intent.value, 0.25), -100, 100) } }); scene.layoutMode = 'independent'; }
    else if (type === 'set-screen-width') {
      const previousWidth = scene.screen.width;
      scene.screen.width = clamp(stepped(intent.value, 0.5), 2, 200);
      scene.projectors = scene.projectors.map(item => {
        const next = scene.screen.width === previousWidth ? item : invalidateCommissioning(invalidateFieldVerification(item), type, changedAt);
        if (next.provenance.mode === 'manual') next.optical.basisWidth = scene.screen.width * (item.optical.basisWidth / previousWidth);
        return next;
      });
    }
    else if (type === 'set-screen-bottom') { const previous = scene.screen.bottom; scene.screen.bottom = clamp(stepped(intent.value, 0.25), 0, 100); if (scene.screen.bottom !== previous) scene.projectors = scene.projectors.map(item => invalidateCommissioning(invalidateFieldVerification(item), type, changedAt)); }
    else if (type === 'set-screen-aspect') { const previous = scene.screen.aspect; scene.screen.aspect = clamp(Number(intent.value), 0.2, 10); if (scene.screen.aspect !== previous) scene.projectors = scene.projectors.map(item => invalidateCommissioning(invalidateFieldVerification(item), type, changedAt)); }
    else if (type === 'set-optical-range' && finite(intent.min) && Number(intent.min) > 0 && finite(intent.max) && Number(intent.max) >= Number(intent.min)) updateProjector({ ...projector, allowed: true, optical: { ...projector.optical, min: Number(intent.min), max: Number(intent.max) }, provenance: normalizeProvenance({ mode: 'manual', reason: 'MANUAL ESTIMATE · throw ratio entered by hand.' }) });
    else if (type === 'set-tolerance' && finite(intent.value)) scene.tolerance = clamp(intent.value, 0, 15);
    else if (type === 'set-room' && intent.key === 'clearance' && finite(intent.value)) scene.room.clearance = clamp(stepped(intent.value, 0.25), 0, 10);
    else if (type === 'set-room') { const key = ['width', 'depth', 'height'].includes(intent.key) ? intent.key : 'depth'; scene.room[key] = clamp(stepped(intent.value, 0.5), 8, key === 'depth' ? 600 : 400); }
    else if (type === 'set-body' && ['width', 'height', 'depth', 'lensProtrusion'].includes(intent.key) && finite(intent.value)) {
      const current = projector.body || { width: 2, height: 1, depth: 2.5, lensProtrusion: 0 };
      updateProjector({ ...projector, body: { ...current, [intent.key]: Number(intent.value), source: 'manual', label: 'typed in' } });
    }
    else if (type === 'clear-body') updateProjector({ ...projector, body: undefined });
    else if (type === 'select-projector' && scene.projectors.some(item => item.id === intent.projectorId)) scene.activeProjectorId = intent.projectorId;
    else if (type === 'add-projector' && scene.projectors.length < 8) { const source = copy(projector); const nextIndex = scene.projectors.length; source.id = nextId(scene.projectors, 'projector'); source.label = `Unit ${String.fromCharCode(65 + nextIndex)}`; source.position.x = clamp(projector.position.x + 2, -100, 100); source.provenance = normalizeProvenance({ mode: projector.provenance.mode === 'field_verified' ? 'manual' : projector.provenance.mode, reason: projector.provenance.mode === 'field_verified' ? 'MANUAL ESTIMATE · copied from a unit that was measured on site; measure this one too.' : projector.provenance.reason }); source.commissioningRecords = []; scene.projectors.push(normalizeProjector(source, nextIndex)); scene.activeProjectorId = source.id; scene.layoutMode = 'independent'; }
    else if (type === 'remove-projector' && scene.projectors.length > 1) { scene.projectors = scene.projectors.filter(item => item.id !== projector.id); scene.activeProjectorId = scene.projectors[0].id; }
    else if (type === 'add-obstacle' && scene.obstacles.length < 24) { const obstacle = normalizeObstacle({ id: nextId(scene.obstacles, 'obstacle'), label: `Obstruction ${scene.obstacles.length + 1}`, position: { x: projector.position.x, y: Math.max(3, scene.screen.bottom), z: projector.position.distance / 2 } }, scene.obstacles.length); scene.obstacles.push(obstacle); scene.activeObstacleId = obstacle.id; }
    else if (type === 'select-obstacle' && scene.obstacles.some(item => item.id === intent.obstacleId)) scene.activeObstacleId = intent.obstacleId;
    else if (type === 'set-obstacle') { const obstacleIndex = scene.obstacles.findIndex(item => item.id === (intent.obstacleId || scene.activeObstacleId)); if (obstacleIndex >= 0) { const obstacle = scene.obstacles[obstacleIndex]; if (['x', 'y', 'z'].includes(intent.key)) obstacle.position[intent.key] = stepped(intent.value, 0.25); else if (['width', 'height', 'depth'].includes(intent.key)) obstacle.size[intent.key] = Math.max(0.1, stepped(intent.value, 0.25)); scene.obstacles[obstacleIndex] = normalizeObstacle(obstacle, obstacleIndex); } }
    else if (type === 'remove-obstacle' && intent.obstacleId) { scene.obstacles = scene.obstacles.filter(item => item.id !== intent.obstacleId); scene.activeObstacleId = scene.obstacles[0]?.id; }
    else if (type === 'clear-obstacles') { scene.obstacles = []; scene.activeObstacleId = undefined; }
    else if (type === 'arrange-projectors' && ['stack', 'blend'].includes(intent.mode)) { const center = (scene.projectors.length - 1) / 2; scene.projectors = scene.projectors.map((item, itemIndex) => { const offset = itemIndex - center; const arranged = { ...item, position: { ...item.position, x: intent.mode === 'stack' ? 0 : stepped(offset * Math.max(2, scene.screen.width * 0.18), 0.25), lensHeight: intent.mode === 'stack' ? stepped(projector.position.lensHeight + offset * 0.75, 0.25) : item.position.lensHeight, distance: projector.position.distance, targetX: intent.mode === 'stack' ? 0 : stepped(offset * scene.screen.width * 0.34, 0.25) } }; return JSON.stringify(arranged) === JSON.stringify(item) ? item : invalidateCommissioning(invalidateFieldVerification(arranged), type, changedAt); }); scene.layoutMode = intent.mode; }
    else if (type === 'set-blend-overlap-range' && finite(intent.minimumPercent) && finite(intent.maximumPercent) && Number(intent.maximumPercent) >= Number(intent.minimumPercent)) scene.layoutConfig.blend = { minimumOverlapPercent: clamp(intent.minimumPercent, 0, 100), maximumOverlapPercent: clamp(intent.maximumPercent, 0, 100) };
    else if (type === 'clear-blend-overlap-range') scene.layoutConfig.blend = { minimumOverlapPercent: undefined, maximumOverlapPercent: undefined };
    else if (type === 'set-layout-config' && intent.layout === 'blend' && ['minimumOverlapPercent', 'maximumOverlapPercent'].includes(intent.key)) {
      if (intent.value === undefined || intent.value === null || intent.value === '') scene.layoutConfig.blend[intent.key] = undefined;
      else if (finite(intent.value)) scene.layoutConfig.blend[intent.key] = clamp(intent.value, 0, 100);
    }
    else if (type === 'set-layout-config' && intent.layout === 'stack' && ['centerTolerance', 'sizeTolerancePercent'].includes(intent.key) && finite(intent.value)) scene.layoutConfig.stack[intent.key] = clamp(intent.value, 0, intent.key === 'centerTolerance' ? 10 : 25);
    else if (type === 'set-stack-tolerance') {
      if (finite(intent.centerTolerance)) scene.layoutConfig.stack.centerTolerance = clamp(intent.centerTolerance, 0, 10);
      if (finite(intent.sizeTolerancePercent)) scene.layoutConfig.stack.sizeTolerancePercent = clamp(intent.sizeTolerancePercent, 0, 25);
    }
    else if (type === 'toggle-overlay' && Object.prototype.hasOwnProperty.call(scene.overlays, intent.key)) scene.overlays[intent.key] = intent.value === undefined ? !scene.overlays[intent.key] : Boolean(intent.value);
    else if (type === 'set-camera' && ['three', 'side', 'front', 'top', 'op'].includes(intent.camera)) scene.view.camera = intent.camera;
    scene.updatedAt = changedAt;
    return normalizeSceneState(scene);
  }

  function commissioningRecordFor(input, projectorId) {
    const scene = normalizeSceneState(input);
    const projector = scene.projectors.find(item => item.id === projectorId) || activeProjector(scene);
    return [...projector.commissioningRecords].reverse().find(record => record.status !== 'superseded') || projector.commissioningRecords.at(-1);
  }

  function stampCommissioningRecord(input, values = {}) {
    const scene = normalizeSceneState(input);
    const projectorId = values.projectorId || scene.activeProjectorId;
    const index = scene.projectors.findIndex(projector => projector.id === projectorId);
    if (index < 0) throw new RangeError('Choose a projector unit before recording commissioning measurements.');
    const projector = scene.projectors[index];
    const geometry = calculateProjectorGeometry(scene, projector.id);
    if (!geometry.image) throw new TypeError('This projector needs usable optical data before planned-versus-measured commissioning can be recorded.');
    const measuredInput = values.measured && typeof values.measured === 'object' ? values.measured : {
      throwDistance: values.measuredThrowDistance ?? values.measuredDistance,
      imageWidth: values.measuredImageWidth ?? values.measuredWidth,
      lensHeight: values.measuredLensHeight,
      horizontalOffset: values.measuredHorizontalOffset,
      targetOffset: values.measuredTargetOffset
    };
    const measured = normalizeCommissioningValues(measuredInput);
    if (Object.values(measured).some(value => value === undefined)) throw new TypeError('Enter measured throw, image width, lens height, projector offset, and target offset before recording commissioning.');
    const verifiedBy = String(values.verifiedBy || '').trim().slice(0, 120);
    if (!verifiedBy) throw new TypeError('Name the person who verified these commissioning measurements.');
    const verifiedAt = values.verifiedAt === undefined ? new Date().toISOString() : validTimestamp(values.verifiedAt);
    if (!verifiedAt) throw new TypeError('Use a valid commissioning timestamp.');
    const planned = {
      throwDistance: projector.position.distance,
      imageWidth: geometry.image.width,
      lensHeight: projector.position.lensHeight,
      horizontalOffset: projector.position.x,
      targetOffset: projector.position.targetX
    };
    const notesInput = values.notes && typeof values.notes === 'object' ? values.notes : {};
    const records = projector.commissioningRecords.map(record => record.status === 'superseded' ? record : normalizeCommissioningRecord({ ...record, supersededAt: verifiedAt }));
    const record = normalizeCommissioningRecord({
      id: values.id || nextId(records, 'commissioning'),
      planned,
      measured,
      notes: {
        shift: notesInput.shift ?? values.shiftNotes,
        focus: notesInput.focus ?? values.focusNotes,
        alignment: notesInput.alignment ?? values.alignmentNotes
      },
      verifiedBy,
      verifiedAt
    }, records.length);
    records.push(record);
    scene.projectors[index] = normalizeProjector({ ...projector, commissioningRecords: records }, index);
    scene.updatedAt = verifiedAt;
    return normalizeSceneState(scene);
  }

  const SCENARIO_SNAPSHOT_VERSION = 1;
  const SCENARIO_HISTORY_VERSION = 1;

  function createScenarioSnapshot(input, name, options = {}) {
    const scene = normalizeSceneState(input);
    const createdAt = validTimestamp(options.createdAt) || new Date().toISOString();
    const cleanName = String(name || '').trim().slice(0, 120);
    if (!cleanName) throw new TypeError('Give the scenario snapshot a name.');
    return {
      schemaVersion: SCENARIO_SNAPSHOT_VERSION,
      id: cleanId(options.id, `scenario-${createdAt}`),
      name: cleanName,
      createdAt,
      scene
    };
  }

  function scenarioScene(input) {
    return normalizeSceneState(input?.scene && typeof input.scene === 'object' ? input.scene : input);
  }

  function compareScenarioSnapshots(beforeInput, afterInput) {
    const before = scenarioScene(beforeInput), after = scenarioScene(afterInput);
    const changes = [];
    const walk = (left, right, path) => {
      if (path === 'updatedAt') return;
      if (Object.is(left, right)) return;
      const leftObject = left && typeof left === 'object', rightObject = right && typeof right === 'object';
      if (leftObject && rightObject && Array.isArray(left) === Array.isArray(right)) {
        const keys = Array.isArray(left) ? Array.from({ length: Math.max(left.length, right.length) }, (_, index) => index) : [...new Set([...Object.keys(left), ...Object.keys(right)])].sort();
        keys.forEach(key => walk(left[key], right[key], path ? `${path}.${key}` : String(key)));
        return;
      }
      changes.push({ path, before: left === undefined ? undefined : copy(left), after: right === undefined ? undefined : copy(right) });
    };
    walk(before, after, '');
    const beforeProjectors = new Map(before.projectors.map(projector => [projector.id, projector]));
    const afterProjectors = new Map(after.projectors.map(projector => [projector.id, projector]));
    const changedProjectorIds = [...new Set([...beforeProjectors.keys(), ...afterProjectors.keys()])].filter(id => JSON.stringify(beforeProjectors.get(id)) !== JSON.stringify(afterProjectors.get(id)));
    return { hasChanges: changes.length > 0, changes, changedProjectorIds };
  }

  function normalizeScenarioHistory(input) {
    if (!input || typeof input !== 'object' || !input.present) throw new TypeError('A scenario history needs a present snapshot.');
    const normalizeSnapshot = snapshot => createScenarioSnapshot(snapshot.scene || snapshot, snapshot.name || 'Scenario', { id: snapshot.id, createdAt: snapshot.createdAt });
    const limit = finite(input.limit) ? Math.round(clamp(input.limit, 1, 100)) : 30;
    return {
      schemaVersion: SCENARIO_HISTORY_VERSION,
      limit,
      past: (Array.isArray(input.past) ? input.past : []).slice(-limit).map(normalizeSnapshot),
      present: normalizeSnapshot(input.present),
      future: (Array.isArray(input.future) ? input.future : []).slice(0, limit).map(normalizeSnapshot)
    };
  }

  function createScenarioHistory(input, options = {}) {
    const limit = finite(options.limit) ? Math.round(clamp(options.limit, 1, 100)) : 30;
    return normalizeScenarioHistory({ schemaVersion: SCENARIO_HISTORY_VERSION, limit, past: [], present: createScenarioSnapshot(input, options.name || 'Initial scene', options), future: [] });
  }

  function commitScenario(historyInput, nextScene, name, options = {}) {
    const history = normalizeScenarioHistory(historyInput);
    const present = createScenarioSnapshot(nextScene, name, options);
    return normalizeScenarioHistory({ ...history, past: [...history.past, history.present].slice(-history.limit), present, future: [] });
  }

  function undoScenario(historyInput) {
    const history = normalizeScenarioHistory(historyInput);
    if (!history.past.length) return history;
    return normalizeScenarioHistory({ ...history, past: history.past.slice(0, -1), present: history.past.at(-1), future: [history.present, ...history.future].slice(0, history.limit) });
  }

  function redoScenario(historyInput) {
    const history = normalizeScenarioHistory(historyInput);
    if (!history.future.length) return history;
    return normalizeScenarioHistory({ ...history, past: [...history.past, history.present].slice(-history.limit), present: history.future[0], future: history.future.slice(1) });
  }

  function stampFieldVerification(input, values = {}) {
    const scene = normalizeSceneState(input);
    const index = scene.projectors.findIndex(projector => projector.id === scene.activeProjectorId);
    const projector = scene.projectors[index];
    const measuredDistance = Number(values.measuredDistance); const measuredWidth = Number(values.measuredWidth);
    if (!finite(measuredDistance) || measuredDistance <= 0 || !finite(measuredWidth) || measuredWidth <= 0) throw new TypeError('Enter the measured throw distance and picture width first.');
    const ratio = measuredDistance / measuredWidth;
    if (ratio < 0.05 || ratio > 20) throw new RangeError(`That works out to ${ratio.toFixed(3)}:1, which is outside the 0.05\u201320:1 range this tool covers. Please double-check the measurements.`);
    // The measurement certifies the throw ratio only. The planned raster basis stays, so the corrected mark is ratio × basis
    // (the same relationship the planner uses), not the measured throw itself.
    scene.projectors[index] = normalizeProjector({ ...projector, allowed: true, optical: { ...projector.optical, min: ratio, max: ratio }, provenance: { mode: 'field_verified', reason: 'FIELD VERIFIED · measured on site for this job.', verification: { ratio, measuredDistance, measuredWidth, verifiedBy: values.verifiedBy, verifiedAt: values.verifiedAt || new Date().toISOString(), note: values.note } } }, index);
    scene.updatedAt = new Date().toISOString();
    return normalizeSceneState(scene);
  }

  return Object.freeze({ SCHEMA_VERSION, STORAGE_KEY, STORAGE_KEY_V2, SHOW_RIG_DEFAULTS, SHOW_RIG_ALIAS_SCHEMES, EVIDENCE_STATUSES, EVIDENCE_FIELDS, EVIDENCE_PENDING_REASON, LANES, ORIENTATIONS, CHIP_CLASSES, PLACEMENT_TOLERANCE, COVERAGE_TOLERANCE, ASPECT_TOLERANCE, COMMISSIONING_VERSION, COMMISSIONING_FIELDS, COMMISSIONING_IMPACTS, SCENARIO_SNAPSHOT_VERSION, SCENARIO_HISTORY_VERSION, normalizeProvenance, normalizeSceneState, createSceneState, activeProjector, calculateProjectorGeometry, calculateMultiProjectorLayout, roomConflicts, bodyExtents, assessInstallation, assessCombinedShift, resolveProfileRatio, transferParamsFor, FIELD_VERIFICATION, invalidatesFieldVerification, lengthToFeet, LENGTH_UNITS, obstacleIntersectsBeam, applyIntent, commissioningRecordFor, stampCommissioningRecord, createScenarioSnapshot, compareScenarioSnapshots, createScenarioHistory, commitScenario, undoScenario, redoScenario, stampFieldVerification, ratioForChipClass, chipClassForProjector, orientedShiftEnvelope, throwBasisFeet, editVerifiedEvidence, blankEvidence, parseAliasEntry, parseLane, aliasesForLane, formatUnitCaption, registerAliasSchemes, lensComparison, placementZoneVerdict, loadStoredScene, saveStoredScene });
});
