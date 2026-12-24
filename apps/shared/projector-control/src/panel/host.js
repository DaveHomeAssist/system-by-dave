// What the panel assumes when a host app says nothing. A host passes its own values to
// createProjectorPanel, or replaces this one file when it copies the panel.
export const HOST = Object.freeze({
  zones: Object.freeze([]),       // [{ id, label, color }]; empty shows projectors by slot and label
  timeZone: undefined,            // an IANA name; undefined is the device's own
  labels: Object.freeze({ zone: 'zone', zones: 'zones' }),
  // Shown beside a control link that has not been proven for power on the host's own rig.
  linkCautions: Object.freeze({ 'control-port': Object.freeze({ caution: 'power untested', text: 'Power over this link has not been tested on this rig.' }) }),
  suggest: null,                  // (views, { lock, run, now }) => { direction, text } or null
  summaryNotes: null,             // (run, views) => extra sentences for a finished run
});
