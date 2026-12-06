/* Shared display preference. Opening a tool never changes a saved show. */
(() => {
  if (window.AVUnits) return;
  const key = 'av.units.v1';
  const valid = value => ['m', 'ft', 'ftin'].includes(value);
  let temporary = null;
  window.AVUnits = Object.freeze({
    get() {
      if (temporary) return temporary;
      try {
        const saved = window.localStorage.getItem(key);
        if (valid(saved)) return saved;
        const previous = window.localStorage.getItem('throwline:stage-units:v1');
        if (valid(previous)) return previous;
      } catch { /* The preference can still be used for this visit. */ }
      return 'ftin';
    },
    set(value) {
      if (!valid(value)) return false;
      try {
        window.localStorage.setItem(key, value);
        temporary = null;
        return true;
      } catch {
        temporary = value;
        return false;
      }
    },
  });
})();
