import { packs, handshakes } from './cases.mjs';

const field = id => document.getElementById(id);
const node = (tag, text) => {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
};
const stages = ['Detect the sink', 'Read capabilities', 'Verify unprotected video', 'Check the intended program'];
let stage = 0;
function resetTrace() {
  stage = 0;
  field('trace').replaceChildren();
  field('tree-link').hidden = true;
  field('step').disabled = false;
  field('trace-status').textContent = 'Ready to observe hot-plug detect.';
}
field('path').addEventListener('change', resetTrace);
field('restart').addEventListener('click', resetTrace);
field('step').addEventListener('click', () => {
  const observation = handshakes[field('path').value][stage];
  field('trace').append(node('li', stages[stage] + '. ' + observation));
  stage++;
  field('trace-status').textContent = 'Stage ' + stage + ' of 4. ' + observation;
  if (stage === stages.length) {
    field('step').disabled = true;
    field('tree-link').hidden = false;
    field('tree-link').querySelector('a').focus();
  }
});
resetTrace();

let active, seen = new Set();
function feedback() {
  const diagnosis = field('diagnosis').value;
  if (diagnosis === '') {
    field('feedback').textContent = seen.size ? seen.size + ' observations collected.' : 'Collect observations and choose a diagnosis.';
  } else if (!active.evidence.every(index => seen.has(index))) {
    field('feedback').textContent = 'Collect the observations that distinguish this diagnosis from the other causes.';
  } else if (Number(diagnosis) !== active.right) {
    field('feedback').textContent = 'That diagnosis does not explain the observed evidence. Compare the signal before and after the suspected fault.';
  } else {
    field('feedback').textContent = 'Confirmed in this simulation. ' + active.confirm;
  }
}
function showCase() {
  active = packs[field('pack').value][Number(field('case').value)];
  seen = new Set();
  field('case-title').textContent = active.title;
  field('symptom').textContent = active.symptom;
  field('observations').replaceChildren();
  field('diagnosis').replaceChildren(new Option('Choose a diagnosis', ''),
    ...active.diagnoses.map((label, index) => new Option(label, String(index))));
  field('checks').replaceChildren(...active.checks.map((label, index) => {
    const button = node('button', label);
    button.type = 'button';
    button.addEventListener('click', () => {
      if (seen.has(index)) return;
      seen.add(index);
      field('observations').append(node('li', active.observations[index]));
      button.disabled = true;
      feedback();
    });
    return button;
  }));
  feedback();
}
function choosePack() {
  const cases = packs[field('pack').value];
  field('case').replaceChildren(...cases.map((item, index) => new Option(item.title, String(index))));
  showCase();
}
field('pack').addEventListener('change', choosePack);
field('case').addEventListener('change', showCase);
field('retry').addEventListener('click', showCase);
field('diagnosis').addEventListener('change', feedback);
choosePack();
