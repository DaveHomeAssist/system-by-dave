import { readLength, showLength, pitchChoice, screenDetail, frameWidth } from './geometry.mjs';

const field = id => document.getElementById(id);
const lengths = new Map([...document.querySelectorAll('[data-metres]')].map(input => [input.id, Number(input.dataset.metres)]));
const units = field('units');
let unit = window.AVUnits.get();
let cabinets = null;
let catalogError = false;
const format = (value, digits = 2) => Number(value.toFixed(digits)).toString();
const distance = value => showLength(value, unit) + (unit === 'ftin' ? '' : ' ' + unit);
function updateUnits() {
  units.value = unit;
  for (const [id, metres] of lengths) field(id).value = showLength(metres, unit);
  for (const label of document.querySelectorAll('[data-unit]')) label.textContent = { m: '(m)', ft: '(ft)', ftin: '(ft and in)' }[unit];
  field('units-help').hidden = unit !== 'ftin';
}
function report(id, calculate) {
  const element = field(id);
  try { element.textContent = calculate(); }
  catch (error) { element.textContent = error.message; }
}
function refresh() {
  report('pitch-result', () => {
    const { maxPitch, pick } = pitchChoice(lengths.get('nearest'), (cabinets || []).map(record => record.cabinet.pitchMm), field('budget').value, field('camera').value);
    const limit = 'Acuity limit: ' + format(maxPitch, 3) + ' mm. ';
    if (!cabinets) return limit + (catalogError ? 'The cabinet catalog could not be loaded. Compare the limit against the supplier’s pitch list.' : 'Loading the cabinet catalog…');
    if (pick === null) return limit + 'The catalog has no pitch fine enough for this criterion.';
    const names = cabinets.filter(record => record.cabinet.pitchMm === pick).map(record => record.name);
    return limit + 'Shortlist ' + pick + ' mm: ' + names.join(', ') + '.';
  });
  report('screen-result', () => {
    const result = screenDetail(lengths.get('back'), lengths.get('image'), field('raster').valueAsNumber, field('element').valueAsNumber);
    const minimum = result.minimumImageM ? ' Minimum image height for the entered element at that seat: ' + distance(result.minimumImageM) + '.' : ' Increase the detail size to at least 0.5% before using this table for screen sizing.';
    return format(result.ratio, 3) + ' image heights. Target at least ' + result.minimumPercent + '% (' + result.minimumPixels + ' px). The entered element ' + (result.fits ? 'meets' : 'falls below') + ' this band.' + minimum;
  });
  report('camera-result', () => {
    const result = frameWidth(field('sensor').valueAsNumber, field('focal').valueAsNumber, lengths.get('subject'));
    return distance(result.width) + ' subject width · ' + format(result.angle) + '° horizontal angle of view.';
  });
}
for (const input of document.querySelectorAll('section input, section select')) {
  input.addEventListener('input', () => {
    if (lengths.has(input.id)) lengths.set(input.id, readLength(input.value, unit));
    field('unit-error').textContent = '';
    refresh();
  });
}
units.addEventListener('change', () => {
  const invalid = [...lengths].find(([,value]) => !Number.isFinite(value) || value <= 0);
  if (invalid) {
    units.value = unit;
    field('unit-error').textContent = 'Correct the distance before converting units.';
    field(invalid[0]).focus(); return;
  }
  unit = units.value; window.AVUnits.set(unit); updateUnits(); refresh();
});
updateUnits(); refresh();
try {
  const response = await fetch('../../data/led-cabinet-catalog.v1.json');
  if (!response.ok) throw Error();
  const catalog = await response.json();
  if (!Array.isArray(catalog.records) || !catalog.records.every(record => Number.isFinite(record.cabinet?.pitchMm))) throw Error();
  cabinets = catalog.records;
} catch { catalogError = true; }
refresh();
