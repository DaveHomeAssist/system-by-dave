import { readLength, showLength } from '../../js/av-length.mjs';
import { distribution, spotDiameter, fixturePatch, artAddress } from './calculations.mjs';

const field = id => document.getElementById(id);
const number = id => field(id).valueAsNumber;
const format = value => value.toLocaleString('en-US', { maximumFractionDigits: 2 });
const capacity = value => format(Math.ceil(Number((value * 100).toPrecision(13))) / 100);
const modes = { single: 120, wye: 208 };
let mode = 'single';
let unit = window.AVUnits.get();
let throwM = 10;
function loadResult() {
  try {
    const wye = mode === 'wye';
    const data = distribution({ mode, volts: number('volts'), factor: number('factor'),
      branches: wye ? ['a','b','c'].map(number) : [number('a')],
      balancedWatts: wye ? number('balanced') : 0, reserve: number('reserve') });
    const currents = data.currents.map((amps, index) => (wye ? 'Line ' + 'ABC'[index] + ' ' : '') + format(amps) + ' A').join(', ');
    const balance = wye ? ' Largest deviation from mean phase current ' + format(data.deviationPercent) + '%.' : '';
    field('load-result').textContent = currents + '. Running ' + format(data.runningKW) + ' kW and ' + format(data.runningKVA) + ' kVA.' + balance +
      ' Generator running floors with reserve: ' + capacity(data.minimumKW) + ' kW and ' + capacity(data.minimumKVA) + ' kVA. Verify both nameplate ratings and the allowed phase imbalance.';
  } catch (error) { field('load-result').textContent = error.message; }
}
function beamResult() {
  try {
    const diameter = spotDiameter(throwM, number('angle'));
    const result = unit === 'ftin' ? showLength(diameter, unit) : format(unit === 'm' ? diameter : diameter / .3048) + ' ' + unit;
    field('beam-result').textContent = 'Estimated beam diameter ' + result + '.';
  } catch (error) { field('beam-result').textContent = error.message; }
}
function showThrow() {
  field('units').value = unit;
  field('suffix').textContent = { ftin: '(ft and in)', ft: '(ft)', m: '(m)' }[unit];
  field('throw').value = showLength(throwM, unit);
  beamResult();
}
function patchResult() {
  const list = field('patch-list');
  const protocol = field('protocol').value;
  try {
    const { rows, skipped } = fixturePatch({ protocol, universe: number('universe'), address: number('address'), footprint: number('footprint'), count: number('count') });
    const name = row => row.universe + '/' + row.address + '–' + row.end +
      (['art','legacyArt'].includes(protocol) ? ' (Art-Net ' + artAddress(row.universe) + ')' : '');
    const first = rows[0], last = rows.at(-1);
    field('patch-result').textContent = 'First ' + name(first) + '. Last ' + name(last) + '. Unused tail slots before moving universes: ' + skipped + '.';
    list.replaceChildren(...rows.map(row => {
      const item = document.createElement('li');
      item.textContent = name(row);
      return item;
    }));
  } catch (error) {
    list.replaceChildren();
    field('patch-result').textContent = error.message;
  }
}
field('mode').addEventListener('change', () => {
  modes[mode] = field('volts').value;
  mode = field('mode').value;
  const wye = mode === 'wye';
  field('volts').value = modes[mode];
  field('volts-label').textContent = wye ? 'Line-to-line supply voltage (V)' : 'Single-phase supply voltage (V)';
  field('a-label').textContent = wye ? 'Line A to neutral (W)' : 'Single-phase running load (W)';
  for (const label of document.querySelectorAll('[data-wye]')) label.hidden = !wye;
  loadResult();
});
for (const input of field('power').querySelectorAll('input')) input.addEventListener('input', loadResult);
field('units').addEventListener('change', () => {
  if (!(Number.isFinite(throwM) && throwM > 0)) {
    field('units').value = unit;
    field('beam-result').textContent = 'Correct the throw before changing units.';
    field('throw').focus();
    return;
  }
  unit = field('units').value;
  window.AVUnits.set(unit);
  showThrow();
});
field('throw').addEventListener('input', () => { throwM = readLength(field('throw').value, unit); beamResult(); });
field('angle').addEventListener('input', beamResult);
for (const input of field('patch').querySelectorAll('input,select')) input.addEventListener('input', patchResult);
loadResult();
showThrow();
patchResult();
