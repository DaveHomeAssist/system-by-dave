function quantity(value, label, integer = false) {
  if (!Number.isFinite(value) || value < 0 || (integer && !Number.isInteger(value))) throw Error('Check ' + label + '. Enter a nonnegative ' + (integer ? 'whole number.' : 'number.'));
  return value;
}
export function uplink({ speed, reserve, other, dante, danteRate, aes67, channels, ndi, ndiRate }) {
  for (const [label,value] of Object.entries({speed,reserve,other,danteRate,ndiRate})) quantity(value,label);
  for (const [label,value] of Object.entries({dante,aes67,channels,ndi})) quantity(value,label,true);
  if (!speed || reserve >= 100) throw Error('Enter a positive uplink speed and reserve below 100%.');
  if ((dante && !danteRate) || (ndi && !ndiRate)) throw Error('Enter a positive peak rate for each active Dante or NDI flow.');
  if (aes67 && (channels < 1 || channels > 8)) throw Error('Use 1–8 channels for this AES67 packet profile.');
  // 1 ms L24, 48 kHz. IPv4/UDP/RTP 40 B; VLAN Ethernet wire cost 42 B incl. FCS, preamble and gap.
  const aesRate = (channels * 48 * 3 + 82) * 8 * 1000 / 1e6;
  const total = dante * danteRate + aes67 * aesRate + ndi * ndiRate + other;
  const allowed = speed * (1 - reserve/100);
  return { total, allowed, remaining: allowed-total, aesRate, status: total > speed ? 'Physical link exceeded' : total === speed ? 'Physical link full' : total > allowed ? 'Planning reserve used' : total === allowed ? 'Planning capacity full' : 'Within planning capacity' };
}
export function poe({ total, allocated, count, watts, perPort }) {
  for (const [label,value] of Object.entries({total,allocated,watts,perPort})) quantity(value,label);
  quantity(count,'device count',true);
  if (!total || !perPort || (count && !watts)) throw Error('Enter the available switch budget, per-port limit and requested allocation.');
  const required = allocated + count * watts;
  return { required, remaining: total-required, portExceeded: count > 0 && watts > perPort, exhausted: required >= total };
}
export function fiber({ txMin, sensitivity, lengthM, lossKm, pairs, perPair, splices, perSplice, other, reserve, txMax, receiverMax, minimumLoss }) {
  if (![txMin,sensitivity].every(Number.isFinite)) throw Error('Enter the minimum transmitter output and receiver sensitivity in dBm.');
  for (const [label,value] of Object.entries({lengthM,lossKm,perPair,perSplice,other,reserve})) quantity(value,label);
  quantity(pairs,'mated connector pairs',true); quantity(splices,'splices',true);
  const plant = lengthM/1000 * lossKm + pairs * perPair + splices * perSplice + other;
  const received = txMin - plant;
  const checks = [txMax,receiverMax,minimumLoss];
  let overloadMargin = null;
  if (checks.some(value=>value !== null)) {
    if (!checks.every(Number.isFinite) || minimumLoss < 0 || minimumLoss > plant || txMax < txMin || receiverMax < sensitivity) throw Error('For overload, enter all three values. Check that the minimum loss and optical limits are consistent.');
    overloadMargin = receiverMax - (txMax - minimumLoss);
  }
  return { plant, received, budget:txMin-sensitivity, opticalMargin:received-sensitivity, remaining:received-sensitivity-reserve, overloadMargin };
}
