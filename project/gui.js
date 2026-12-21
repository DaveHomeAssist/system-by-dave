'use strict';

// This preview owns simulated state only. It never sends network commands.
const state = {
  tab: 'control', section: 'lens', input: 'HDMI 1', shutter: 'Open',
  pattern: 'Off', step: 'Fine', locked: false, powered: true,
  moving: false, position: { x: 0, y: 0, zoom: 0, focus: 0 },
  running: true, elapsed: 0, signedIn: true, message: 'Simulation ready. Equipment telemetry is unavailable.',
  log: [], selectedPreset: 0, presets: Array.from({ length: 4 }, () => null)
};
const app = document.getElementById('app');
const dialog = document.getElementById('confirmation');
const tabs = ['control', 'presets', 'log', 'setup'];
const sections = ['lens', 'input', 'patterns', 'health'];
const patterns = ['Off', 'Grid', 'Crosshatch', 'Color bars', 'Full white', 'Full black', 'Focus', 'Gray ramp', 'Edge frame'];
let confirmation = null;
let confirmationTime = 0;
let operationId = 0;
let moveTimeout;
let lastTick = performance.now();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Preview remains usable without storage. */ }
}
function restore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const savedPresets = restore('projctl.preview.presets', null);
if (Array.isArray(savedPresets) && savedPresets.length === 4) {
  state.presets = savedPresets.map(preset => {
    const keys = ['x', 'y', 'zoom', 'focus'];
    return preset && keys.every(key => Number.isFinite(preset[key])) ? Object.fromEntries(keys.map(key => [key, preset[key]])) : null;
  });
}
const savedTheme = restore('projctl.preview.theme', 'light');
document.documentElement.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';

function button(label, action, attributes = '') {
  return `<button type="button" data-action="${action}" ${attributes}>${label}</button>`;
}
function choices(values, selected, action) {
  return `<div class="options">${values.map(value => button(escapeHtml(value), action, `data-value="${escapeHtml(value)}" aria-pressed="${selected === value}" ${state.locked || !state.powered ? 'disabled' : ''}`)).join('')}</div>`;
}
function timerText() {
  const seconds = Math.floor(state.elapsed / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}
function notify(message) {
  state.message = message;
  state.log.unshift({ at: new Date().toLocaleTimeString(), message });
  state.log = state.log.slice(0, 200);
  render();
}
function lensPanel() {
  const disabled = state.locked || !state.powered || state.moving ? 'disabled' : '';
  const moveButton = (label, axis, amount, name) => button(label, 'move', `data-axis="${axis}" data-amount="${amount}" aria-label="${name}" ${disabled}`);
  return `<section class="panel lens-panel" data-section="lens" data-active="${state.section === 'lens'}" aria-labelledby="lens-title">
    <h2 id="lens-title">Lens</h2>
    <div class="lens-layout"><div class="group"><span class="label">Shift</span><div class="pad">
      <span></span>${moveButton('↑', 'y', 1, 'Shift up')}<span></span>
      ${moveButton('←', 'x', -1, 'Shift left')}<span></span>${moveButton('→', 'x', 1, 'Shift right')}
      <span></span>${moveButton('↓', 'y', -1, 'Shift down')}<span></span>
    </div></div><div class="lens-adjustments">
      <div class="group"><span class="label">Zoom</span><div class="pair">${moveButton('−', 'zoom', -1, 'Zoom out')}${moveButton('+', 'zoom', 1, 'Zoom in')}</div></div>
      <div class="group"><span class="label">Focus</span><div class="pair">${moveButton('−', 'focus', -1, 'Focus near')}${moveButton('+', 'focus', 1, 'Focus far')}</div></div>
      <div class="group"><span class="label">Step size</span>${choices(['Fine', 'Coarse'], state.step, 'step')}</div>
    </div></div>
    <p class="muted">${state.moving ? 'Simulated lens moving' : 'Simulated lens idle'}. One click sends one step.</p>
    <p class="mono" id="lens-position">X ${state.position.x} · Y ${state.position.y} · Zoom ${state.position.zoom} · Focus ${state.position.focus}</p>
    <div class="group spaced"><span class="label">Lens memory</span><div class="options">${state.presets.map((preset, index) => button(`Recall ${index + 1}`, 'recall', `data-index="${index}" ${!preset || disabled ? 'disabled' : ''}`)).join('')}</div></div>
  </section>`;
}
function inputPanel() {
  return `<section class="panel" data-section="input" data-active="${state.section === 'input'}" aria-labelledby="input-title">
    <h2 id="input-title">Input and shutter</h2><div class="group"><span class="label">Input · ${state.input}</span>${choices(['HDMI 1', 'HDMI 2', 'SDI', 'HDBaseT'], state.input, 'input')}</div>
    <div class="group"><span class="label">Shutter</span><div class="options">${['Open', 'Closed'].map(value => button(value, 'shutter', `data-value="${value}" aria-pressed="${state.shutter === value}" ${!state.powered ? 'disabled' : ''}`)).join('')}</div></div>
    <p class="muted">Input changes require confirmation. Shutter is one click.</p>
  </section>`;
}
function patternPanel() {
  const styles = ['off', 'grid', 'crosshatch', 'bars', 'white', 'black', 'focus', 'ramp', 'frame'];
  return `<section class="panel" data-section="patterns" data-active="${state.section === 'patterns'}" aria-labelledby="patterns-title"><h2 id="patterns-title">Test patterns</h2>
    <div class="patterns">${patterns.map((value, index) => button(`<span class="pattern-sample sample-${styles[index]}" aria-hidden="true"></span>${value}`, 'pattern', `class="pattern" data-value="${value}" aria-pressed="${state.pattern === value}" ${state.locked || !state.powered ? 'disabled' : ''}`)).join('')}</div>
    <p class="muted">Off restores ${state.input}. Patterns replace the simulated picture.</p></section>`;
}
function healthPanel() {
  return `<aside class="panel health-panel" data-section="health" data-active="${state.section === 'health'}" aria-labelledby="health-title">
    <div class="group"><h2 id="health-title">Projector health</h2><p class="muted">Equipment disconnected</p></div>
    <div class="readout"><small>Temperature</small><strong>Unknown</strong><small>No telemetry or model limit</small></div>
    <div class="group"><div class="readout"><small>Preview session</small><strong class="session-time">${timerText()}</strong></div><div class="pair">${button(state.running ? 'Pause' : 'Resume', 'timer')}${button('Reset', 'reset-timer')}</div></div>
    <div class="group power-group spaced"><h2>Simulated power</h2><p>${state.powered ? 'On' : 'Off'}</p><div class="pair">${button('Power on', 'power-on', state.powered || state.locked ? 'disabled' : '')}${button('Power off', 'power-off', !state.powered || state.locked ? 'disabled' : '')}</div></div>
  </aside>`;
}
function presetPanel() {
  return `<section class="panel page-panel" aria-labelledby="presets-title"><h2 id="presets-title">Lens presets</h2><p class="muted">${state.locked ? 'Unlock show to save, recall, or remove presets.' : 'Saved in this browser for this simulation.'}</p>
    <div class="memory-navigation" role="group" aria-label="Lens memories">${state.presets.map((_, index) => button(String(index + 1), 'select-preset', `data-index="${index}" aria-label="Memory ${index + 1}" aria-pressed="${state.selectedPreset === index}"`)).join('')}</div>
    <div class="preset-grid">${state.presets.map((preset, index) => `<article class="preset" ${state.selectedPreset === index ? '' : 'hidden'}><h3>Memory ${index + 1}</h3><p class="mono">${preset ? `X ${preset.x} · Y ${preset.y}<br>Zoom ${preset.zoom} · Focus ${preset.focus}` : 'Empty'}</p>
    <div class="pair">${button('Save', 'save', `data-index="${index}" ${state.locked || state.moving ? 'disabled' : ''}`)}${button('Recall', 'recall', `data-index="${index}" ${state.locked || state.moving || !state.powered || !preset ? 'disabled' : ''}`)}</div>${button('Remove', 'remove', `data-index="${index}" ${state.locked || !preset ? 'disabled' : ''}`)}</article>`).join('')}</div></section>`;
}
function logPanel() {
  return `<section class="panel page-panel"><h2 id="log-title">Simulation log</h2><ul class="log" data-web2-scroll tabindex="0" aria-labelledby="log-title">${state.log.length ? state.log.map(entry => `<li><time>${escapeHtml(entry.at)}</time>${escapeHtml(entry.message)}</li>`).join('') : '<li>No actions recorded.</li>'}</ul></section>`;
}
function setupPanel() {
  return `<section class="panel page-panel"><h2>Setup</h2><p>This preview controls a simulated projector. Equipment readings remain unknown.</p>
    <div class="group"><span class="label">Show lock</span>${button(state.locked ? 'Unlock show' : 'Lock show', 'lock')}<p class="muted">Blocks lens, input, patterns, presets, and power changes. Stop and shutter remain available.</p></div>
    <div class="group"><span class="label">Session</span>${button('Log out', 'logout')}</div></section>`;
}
function render() {
  const focused = document.activeElement;
  const focusAction = focused?.dataset.action;
  const focusValue = focused?.dataset.value;
  const focusIndex = focused?.dataset.index;
  const focusAxis = focused?.dataset.axis;
  const focusAmount = focused?.dataset.amount;
  if (!state.signedIn) {
    app.innerHTML = `<main class="login"><h1>Preview session ended</h1><p>Equipment disconnected.</p>${button('Start simulation', 'login', 'class="primary"')}</main>`;
    app.querySelector('button').focus();
    return;
  }
  const content = state.tab === 'control' ? `<div class="control-grid">${lensPanel()}<div class="stack">${inputPanel()}${patternPanel()}</div>${healthPanel()}</div>` : state.tab === 'presets' ? presetPanel() : state.tab === 'log' ? logPanel() : setupPanel();
  app.innerHTML = `<div class="shell"><header><div class="brand"><h1>PROJCTL</h1><p class="subtitle">Simulation · ${state.locked ? 'Show locked' : 'Show unlocked'}</p></div><span class="status">Equipment disconnected</span>
    ${button('Stop lens', 'stop', 'class="primary stop" aria-keyshortcuts="Escape"')}
    <div class="toolbar">${button(state.locked ? 'Unlock show' : 'Lock show', 'lock', 'class="lock-button"')}${button(document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark', 'theme', 'aria-label="Toggle color theme"')}</div></header>
    <div class="mobile-sections" role="group" aria-label="Control sections" ${state.tab === 'control' ? '' : 'hidden'}>${sections.map(section => button(section[0].toUpperCase() + section.slice(1), 'section', `data-value="${section}" aria-pressed="${state.section === section}"`)).join('')}</div>
    <nav class="navigation" role="tablist" aria-label="Sections">${tabs.map(tab => button(tab[0].toUpperCase() + tab.slice(1), 'tab', `role="tab" id="tab-${tab}" aria-controls="panel-${tab}" aria-selected="${state.tab === tab}" tabindex="${state.tab === tab ? 0 : -1}" data-value="${tab}"`)).join('')}</nav>
    <main><div id="panel-${state.tab}" role="tabpanel" aria-labelledby="tab-${state.tab}" tabindex="-1">${content}</div></main>
    <p class="feedback" role="status" aria-live="polite">${escapeHtml(state.message)}</p></div>`;
  if (focusAction) {
    const target = [...app.querySelectorAll('[data-action]')].find(element => element.dataset.action === focusAction && element.dataset.value === focusValue && element.dataset.index === focusIndex && element.dataset.axis === focusAxis && element.dataset.amount === focusAmount);
    if (target && !target.disabled) target.focus({ preventScroll: true });
  }
}
function confirmAction(title, description, action) {
  if (dialog.open) return;
  confirmation = action;
  confirmationTime = performance.now();
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-description').textContent = description;
  document.getElementById('accept-confirm').textContent = title;
  dialog.showModal();
  document.getElementById('cancel-confirm').focus();
}
function stopLens(message = 'Simulated lens stopped.') {
  operationId += 1;
  clearTimeout(moveTimeout);
  state.moving = false;
  notify(message);
}
function moveLens(axis, amount) {
  if (state.moving || state.locked || !state.powered) return;
  state.moving = true;
  const currentOperation = ++operationId;
  notify('Simulated lens moving. Press Escape or Stop lens to cancel.');
  moveTimeout = setTimeout(() => {
    if (currentOperation !== operationId) return;
    state.position[axis] += amount * (state.step === 'Fine' ? 1 : 10);
    state.moving = false;
    notify('Simulated lens step completed.');
  }, 500);
}
function selectTab(tab) {
  if (!tabs.includes(tab)) return;
  state.tab = tab;
  render();
}
app.addEventListener('click', event => {
  const target = event.target.closest('[data-action]');
  if (!target || target.disabled || event.detail > 1) return;
  const { action, value, axis, amount } = target.dataset;
  const index = Number(target.dataset.index);
  const guarded = ['move', 'input', 'pattern', 'step', 'recall', 'save', 'remove', 'power-on', 'power-off'];
  if (state.locked && guarded.includes(action)) return;
  switch (action) {
    case 'tab': selectTab(value); break;
    case 'section': state.section = value; render(); break;
    case 'select-preset': state.selectedPreset = index; render(); break;
    case 'theme': document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; store('projctl.preview.theme', document.documentElement.dataset.theme); render(); break;
    case 'move': moveLens(axis, Number(amount)); break;
    case 'stop': stopLens(); break;
    case 'step': state.step = value; render(); break;
    case 'input':
      if (value !== state.input) confirmAction(`Switch to ${value}`, 'Change the simulated projector input?', () => { state.input = value; notify(`Simulated input changed to ${value}.`); });
      break;
    case 'shutter': state.shutter = value; notify(`Simulated shutter ${value.toLowerCase()}.`); break;
    case 'pattern': state.pattern = value; notify(value === 'Off' ? `Simulated picture restored to ${state.input}.` : `Simulated pattern set to ${value}.`); break;
    case 'lock': confirmAction(state.locked ? 'Unlock show' : 'Lock show', 'Change the preview show lock?', () => { stopLens('Simulated lens stopped.'); state.locked = !state.locked; notify(state.locked ? 'Show locked.' : 'Show unlocked.'); }); break;
    case 'power-off': confirmAction('Confirm power off', 'Turn off the simulated projector?', () => { stopLens(); state.powered = false; notify('Simulated projector powered off.'); }); break;
    case 'power-on': state.powered = true; notify('Simulated projector powered on.'); break;
    case 'timer': state.running = !state.running; lastTick = performance.now(); notify(state.running ? 'Preview timer resumed.' : 'Preview timer paused.'); break;
    case 'reset-timer': confirmAction('Reset timer', 'Reset the preview session timer to zero?', () => { state.elapsed = 0; lastTick = performance.now(); notify('Preview timer reset.'); }); break;
    case 'save': confirmAction(`Save memory ${index + 1}`, 'Store the current simulated lens position in this browser?', () => { state.presets[index] = { ...state.position }; store('projctl.preview.presets', state.presets); notify(`Memory ${index + 1} saved.`); }); break;
    case 'remove': confirmAction(`Remove memory ${index + 1}`, 'Remove this saved simulated lens position?', () => { state.presets[index] = null; store('projctl.preview.presets', state.presets); notify(`Memory ${index + 1} removed.`); }); break;
    case 'recall':
      if (state.presets[index] && !state.moving && state.powered) { state.position = { ...state.presets[index] }; notify(`Simulated memory ${index + 1} recalled.`); }
      break;
    case 'logout': stopLens(); state.signedIn = false; state.running = false; render(); break;
    case 'login': state.signedIn = true; state.running = true; lastTick = performance.now(); state.tab = 'control'; notify('New simulation session started.'); break;
  }
});
app.addEventListener('keydown', event => {
  if (event.target.getAttribute('role') !== 'tab') return;
  const index = tabs.indexOf(event.target.dataset.value);
  let next;
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  if (next === undefined) return;
  event.preventDefault();
  selectTab(tabs[next]);
  document.getElementById(`tab-${tabs[next]}`).focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (dialog.open) return;
    stopLens();
  }
});
document.getElementById('cancel-confirm').addEventListener('click', () => dialog.close());
document.getElementById('accept-confirm').addEventListener('click', event => {
  // Ignore a double-click carried into the dialog from the arming action.
  if (event.detail > 1 || performance.now() - confirmationTime < 450) return;
  const action = confirmation;
  confirmation = null;
  dialog.close();
  if (action) action();
});
dialog.addEventListener('close', () => { confirmation = null; });
setInterval(() => {
  const now = performance.now();
  if (state.running && state.signedIn) state.elapsed += now - lastTick;
  lastTick = now;
  document.querySelectorAll('.session-time').forEach(element => { element.textContent = timerText(); });
}, 250);
render();
