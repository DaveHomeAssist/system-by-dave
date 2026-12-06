import { readLength, showLength } from '../../js/av-length.mjs';
import { uplink, poe, fiber } from './budgets.mjs';
const field = id => document.getElementById(id);
const num = id => field(id).valueAsNumber;
const optional = id => field(id).value === '' ? null : num(id);
const fixed = value => Number(value.toFixed(3)).toString();
let unit = window.AVUnits.get(), lengthM = 1000;
function paintLength() {
  field('length-unit').value = unit;
  field('length-suffix').textContent = {m:'(m)',ft:'(ft)',ftin:'(ft and in)'}[unit];
  field('length').value = showLength(lengthM,unit);
}
function report(id, fn) {
  try { field(id).textContent = fn(); }
  catch (error) { field(id).textContent = error.message; }
}
function refresh() {
  report('uplink-result', () => {
    const n = uplink(Object.fromEntries(['speed','reserve','other','dante','danteRate','aes67','channels','ndi','ndiRate'].map(id=>[id,num(id)])));
    return n.status + '. Peak ' + fixed(n.total) + ' Mb/s. Planning capacity ' + fixed(n.allowed) + ' Mb/s. ' +
      (n.remaining < 0 ? 'Over budget by ' : 'Available after reserve: ') + fixed(Math.abs(n.remaining)) + ' Mb/s.';
  });
  report('poe-result', () => {
    const p = poe({ total:num('powerTotal'), allocated:num('allocated'), count:num('count'), watts:num('watts'), perPort:num('perPort') });
    const budget = p.remaining < 0 ? 'Switch budget exceeded by ' + fixed(-p.remaining) + ' W.' : p.exhausted ? 'Switch budget fully allocated.' : fixed(p.remaining) + ' W remain.';
    return fixed(p.required) + ' W allocated. ' + budget + (p.portExceeded ? ' The request also exceeds the per-port limit.' : ' Per-device allocation fits the port limit.');
  });
  report('fiber-result', () => {
    const f = fiber({txMin:num('txMin'), sensitivity:num('sensitivity'), lengthM, lossKm:num('lossKm'), pairs:num('pairs'),
      perPair:num('perPair'), splices:num('splices'), perSplice:num('perSplice'), other:num('extraLoss'), reserve:num('fiberReserve'),
      txMax:optional('txMax'),receiverMax:optional('receiverMax'),minimumLoss:optional('minimumLoss')});
    return 'Plant loss ' + fixed(f.plant) + ' dB. Estimated receive level ' + fixed(f.received) + ' dBm. Optical margin ' + fixed(f.opticalMargin) + ' dB. ' +
      (f.remaining < 0 ? 'Short of the design reserve by ' + fixed(-f.remaining) : 'Margin after reserve ' + fixed(f.remaining)) + ' dB. ' +
      (f.overloadMargin === null ? 'Overload check needs the maximum levels and minimum loss.' :
       f.overloadMargin < 0 ? 'Receiver overload limit exceeded by ' + fixed(-f.overloadMargin) + ' dB.' : 'Overload headroom ' + fixed(f.overloadMargin) + ' dB.');
  });
}
paintLength();
field('length-unit').addEventListener('change', () => {
  if (!Number.isFinite(lengthM) || lengthM < 0) {
    field('length-unit').value = unit; field('length').focus(); field('fiber-result').textContent = 'Correct the fiber length before changing units.'; return;
  }
  unit = field('length-unit').value; window.AVUnits.set(unit); paintLength(); refresh();
});
for (const input of document.querySelectorAll('section input')) input.addEventListener('input', () => {
  if (input.id === 'length') lengthM = readLength(input.value,unit);
  refresh();
});
refresh();

const examples = {
  camera: {check:'network', clue:'The sender and receiver have link. The receiver sees its local NDI source. The show plan puts both devices on the media VLAN, but the sender’s switch port reports the management VLAN.', result:'Compare the sender port assignment with the approved media VLAN. Then verify its advertised source on the receiver.'},
  screen: {check:'membership', clue:'Two receivers list the same multicast stream. The first receives media. The second sends a join, but its switch shows no forwarding entry for that group on the uplink.', result:'Follow group membership from the affected port to the uplink and verify the elected querier on that VLAN.'},
  audio: {check:'clock', clue:'The receiver sees the AES67 announcement and its packet counter advances. It reports PTP unlocked. The sender and receiver show different PTP domains.', result:'Compare the PTP profile and domain with the system design. Verify receiver lock before reassessing the audio.'},
};
function showExample() {
  const example = examples[field('case').value], chosen = field('diagnosis').value;
  field('symptom').textContent = example.clue;
  field('feedback').textContent = !chosen ? '' : chosen === example.check ? example.result : 'That check does not explain all the readings. Compare the working and failing observations and try again.';
}
field('practice').hidden = false;
field('case').addEventListener('change', () => { field('diagnosis').value = ''; showExample(); });
field('diagnosis').addEventListener('change', showExample); showExample();
