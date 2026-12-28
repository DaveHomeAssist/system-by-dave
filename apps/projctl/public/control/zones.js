// Generated from apps/shared/projector-control/src/panel/zones.js by scripts/sync_projector_control.mjs. Edit that file, not this copy.
// Zones are the named places a rig projects onto. They are display metadata: a command always
// goes to a projector's slot. A rig with no zones shows each projector by its slot and label.
export const ALL = 'ALL'; // the key of the card for every zone, so no zone may use it

export function panelZones(zones = []) {
  const seen = new Set();
  return zones.map(({ id, label, color } = {}) => {
    if (typeof id !== 'string' || !id) throw new Error('Each zone needs an id.');
    if (id === ALL) throw new Error(`A zone cannot be named ${ALL}.`);
    if (seen.has(id)) throw new Error(`Zone ${id} is listed twice.`);
    seen.add(id);
    return { id, label: label || id, color: color || null };
  });
}

// Every zone stays visible, with no projector guessed for an empty or doubly claimed one.
export function rigZones(projectors, zones = []) {
  if (!zones.length) return projectors.map(p => ({ id: p.slot, label: p.label || p.slot, projector: p, conflict: false }));
  return zones.map(({ id, label }) => {
    const held = projectors.filter(p => p.lane === id);
    return { id, label: label || id, projector: held.length === 1 ? held[0] : null, conflict: held.length > 1 };
  });
}

// Columns and rows for the cards: one row up to four, then as even as possible. `mid` is a narrow window.
export function gridShape(count) {
  const n = Math.max(1, count), rows = Math.ceil(n / 4), cols = Math.ceil(n / rows), midCols = Math.min(n, 2);
  return { cols, rows, midCols, midRows: Math.ceil(n / midCols), picks: n < 8 ? n + 1 : Math.ceil((n + 1) / 2) };
}
