const FOOT = 0.3048;
const INCH = 0.0254;
const decimal = /^\d+(?:\.\d+)?$|^\.\d+$/;
const positive = value => Number.isFinite(value) && value > 0;
export function readLength(text, unit) {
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
export function showLength(metres, unit) {
  if (unit !== 'ftin') return String(Number((unit === 'm' ? metres : metres / FOOT).toFixed(6)));
  const sixteenths = Math.round(metres / INCH * 16);
  const feet = Math.floor(sixteenths / 192), inches = Math.floor(sixteenths % 192 / 16);
  let numerator = sixteenths % 16, denominator = 16;
  while (numerator && numerator % 2 === 0) { numerator /= 2; denominator /= 2; }
  return feet + "' " + inches + (numerator ? ' ' + numerator + '/' + denominator : '') + '"';
}

export function frameWidth(sensorMm, focalMm, distanceM) {
  if (![sensorMm, focalMm, distanceM].every(positive)) throw Error('Enter a positive active sensor width, focal length and distance.');
  return { width: distanceM * sensorMm / focalMm, angle: 2 * Math.atan(sensorMm / (2 * focalMm)) * 180 / Math.PI };
}
const bandEdges = [1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export function screenDetail(distanceM, imageM, raster, elementPx) {
  if (![distanceM, imageM, raster, elementPx].every(positive) || !Number.isInteger(raster) || !Number.isInteger(elementPx) || elementPx > raster) throw Error('Enter positive distances and whole pixel heights. The element must fit inside the image.');
  const ratio = distanceM / imageM;
  const edge = bandEdges.find(upper => ratio <= upper + 1e-10);
  if (ratio < 0.8 - 1e-10 || !edge) throw Error('This seating position falls outside the published 0.8–10 image-height table. Check it in the full AVIXA calculator.');
  const minimumPercent = edge / 2;
  const minimumPixels = Math.ceil(raster * minimumPercent / 100 - 1e-10);
  const lastBand = bandEdges.filter(upper => upper / 2 <= 100 * elementPx / raster).at(-1);
  return { ratio, minimumPercent, minimumPixels, fits: elementPx >= minimumPixels,
    minimumImageM: lastBand ? distanceM / lastBand : null };
}
export function pitchChoice(distanceM, pitches, budget, camera) {
  if (!positive(distanceM)) throw Error('Enter a positive distance to the nearest viewer.');
  if (!['economy','balanced','detail'].includes(budget) || !['none','background','close'].includes(camera)) throw Error('Choose a budget and a camera use.');
  const maxPitch = distanceM * 1000 / 3438;
  const usable = [...new Set(pitches.filter(pitch => positive(pitch) && pitch <= maxPitch + 1e-9))].sort((a,b) => b-a);
  // A repeatable shortlist policy. The acuity limit itself never changes with budget or shot.
  const steps = Math.max(['economy','balanced','detail'].indexOf(budget), ['none','background','close'].indexOf(camera));
  return { maxPitch, pick: usable[Math.min(steps, usable.length - 1)] ?? null, usable };
}
