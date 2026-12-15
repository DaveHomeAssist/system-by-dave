(() => {
  if (globalThis.AVLength) return;
  const FOOT = 0.3048;
  const INCH = 0.0254;
  const decimal = /^\d+(?:\.\d+)?$|^\.\d+$/;
  function readLength(text, unit) {
    const raw = text.trim().replace(/[′’]/g, "'").replace(/[″”]/g, '"');
    if (decimal.test(raw)) return Number(raw) * (unit === 'm' ? 1 : FOOT);
    if (unit !== 'ftin') return NaN;
    const parts = raw.match(/^(?:(\d+)\s*'\s*)?(?:(?:(\d+(?:\.\d+)?)\s*)?(?:(\d+)\/(\d+)\s*)?")?$/);
    if (!parts || !parts.slice(1).some(Boolean)) return NaN;
    const [,feet,whole,num,den] = parts;
    if (num && (!(Number(den) > Number(num)) || whole?.includes('.'))) return NaN;
    const inches = Number(whole || 0) + (num ? Number(num) / Number(den) : 0);
    if (feet && inches >= 12) return NaN;
    return Number(feet || 0) * FOOT + inches * INCH;
  }
  function showLength(metres, unit) {
    if (unit !== 'ftin') return String(Number((unit === 'm' ? metres : metres / FOOT).toFixed(6)));
    const sixteenths = Math.round(metres / INCH * 16);
    const feet = Math.floor(sixteenths / 192), inches = Math.floor(sixteenths % 192 / 16);
    let numerator = sixteenths % 16, denominator = 16;
    while (numerator && numerator % 2 === 0) { numerator /= 2; denominator /= 2; }
    return feet + "' " + inches + (numerator ? ' ' + numerator + '/' + denominator : '') + '"';
  }
  // The original limits applied to either unit. Preserve the largest supported physical span.
  function validDistance(value, unit, maxMetres) {
    return Number.isFinite(value) && value >= 0 && (unit === 'm' ? value : value * FOOT) <= maxMetres + 1e-9;
  }
  function displayDistance(value, unit) {
    if (unit === 'ftin' && Number.isInteger(value)) return String(value);
    return showLength(unit === 'm' ? value : value * FOOT,unit);
  }
  globalThis.AVLength = Object.freeze({readLength,showLength,validDistance,displayDistance});
})();
