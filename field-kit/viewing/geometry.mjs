export { readLength, showLength } from '../../js/av-length.mjs';
const positive = value => Number.isFinite(value) && value > 0;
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
