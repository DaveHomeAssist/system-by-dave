const positive = value => Number.isFinite(value) && value > 0;
const nonnegative = value => Number.isFinite(value) && value >= 0;
const inRange = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

export function distribution({ mode, volts, factor, branches, balancedWatts, reserve }) {
  if (!['single', 'wye'].includes(mode)) throw Error('Choose the supply type.');
  if (!positive(volts) || !positive(factor) || factor > 1) throw Error('Enter a positive voltage and a true power factor above zero and at most one.');
  if (!Number.isFinite(reserve) || reserve < 0 || reserve >= 100) throw Error('Enter a capacity reserve from 0% to below 100%.');
  const threePhase = mode === 'wye';
  const expected = threePhase ? 3 : 1;
  if (!Array.isArray(branches) || branches.length !== expected || !branches.every(nonnegative) || !nonnegative(balancedWatts)) throw Error('Enter nonnegative running watts for every visible load.');
  if (!threePhase && balancedWatts) throw Error('A balanced three-phase load needs a three-phase supply.');
  const legVoltage = threePhase ? volts / Math.sqrt(3) : volts;
  const currents = branches.map(watts => (watts + balancedWatts / expected) / (legVoltage * factor));
  const runningKW = (branches.reduce((sum, watts) => sum + watts, balancedWatts)) / 1000;
  const runningKVA = runningKW / factor;
  const highest = Math.max(...currents);
  const average = currents.reduce((sum, amps) => sum + amps, 0) / expected;
  const largestDeviation = Math.max(...currents.map(amps => Math.abs(amps - average)));
  const utilization = 1 - reserve / 100;
  // For an imbalanced wye load, the largest leg imposes its own nameplate current floor.
  const phaseLimitedKVA = highest * legVoltage * expected / 1000;
  return { currents, runningKW, runningKVA, deviationPercent: average ? 100 * largestDeviation / average : 0,
    minimumKW: runningKW / utilization, minimumKVA: phaseLimitedKVA / utilization, legVoltage };
}

export function spotDiameter(throwMetres, degrees) {
  if (!positive(throwMetres) || !positive(degrees) || degrees >= 180) throw Error('Enter a positive throw and a full angle between 0 and 180 degrees.');
  return 2 * throwMetres * Math.tan(degrees * Math.PI / 360);
}

export function artAddress(port) {
  if (!inRange(port, 0, 32767)) throw Error('Art-Net Port-Address exceeds the available 15-bit range.');
  return [port >> 8, (port >> 4) & 15, port & 15].join(':');
}

export function fixturePatch({ protocol, universe, address, footprint, count }) {
  const limits = { dmx: [1, 65535], sacn: [1, 63999], art: [1, 32767], legacyArt: [0, 32767] };
  const limit = limits[protocol];
  if (!limit || !inRange(universe, ...limit)) throw Error('Enter a starting universe within the selected display range.');
  if (!inRange(address, 1, 512) || !inRange(footprint, 1, 512) || !inRange(count, 1, 512)) throw Error('Use whole values from 1 through 512 for address, footprint and fixture count.');
  const rows = [];
  let skipped = 0;
  for (let fixture = 1; fixture <= count; fixture++) {
    if (address + footprint - 1 > 512) {
      skipped += 513 - address;
      universe++;
      address = 1;
    }
    if (universe > limit[1]) throw Error('The planned fixtures exceed the selected universe range.');
    const end = address + footprint - 1;
    rows.push({ fixture, universe, address, end });
    address = end + 1;
  }
  return { rows, skipped };
}
