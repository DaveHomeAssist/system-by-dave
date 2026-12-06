const field = id => document.getElementById(id);
function showSampling() {
  const counts = { '4:4:4': 8, '4:2:2': 4, '4:2:0': 2 };
  const count = counts[field('sampling').value];
  field('samples').textContent = '8 Y samples, ' + count + ' Cb and ' + count + ' Cr samples in this progressive 4 × 2 area.';
}
function showVoltage() {
  const db = field('level').valueAsNumber;
  const reference = field('reference').value;
  const volts = (reference === 'dBu' ? .775 : 1) * 10 ** (db / 20);
  if (!Number.isFinite(db) || !Number.isFinite(volts) || volts === 0) {
    field('voltage').textContent = 'Enter a finite analog level within the converter range.';
    return;
  }
  const alternate = reference === 'dBu' ? 'dBV' : 'dBu';
  const other = 20 * Math.log10(volts / (alternate === 'dBu' ? .775 : 1));
  field('voltage').textContent = Number(volts.toPrecision(4)) + ' V RMS, equivalent to ' + Number(other.toFixed(2)) + ' ' + alternate + '.';
}
field('level').addEventListener('input', showVoltage);
field('reference').addEventListener('change', showVoltage);
field('sampling').addEventListener('change', showSampling);
showSampling();
showVoltage();

function coordinate() {
  const selected = [...field('rf-lab').querySelectorAll('input:checked')].map(input => input.value);
  let verdict = 'Select three candidates to test the plan.';
  if (selected.includes('A')) verdict = 'A is occupied in the scan. Exclude it from this plan.';
  else if (selected.includes('F')) verdict = 'F is assigned to another crew. Exclude it from this plan.';
  else if (selected.length !== 3) verdict = 'Select exactly three candidates. Selected ' + selected.length + '.';
  else if (['C','D','E'].every(id => selected.includes(id))) verdict = 'The coordinator flags this combination for intermodulation. Substitute a compatible candidate and repeat.';
  else verdict = 'Compatible in this fixture. Verify all three together, walk-test coverage and document results.';
  field('rf-result').textContent = verdict;
}
field('rf-lab').addEventListener('change', coordinate);
coordinate();
