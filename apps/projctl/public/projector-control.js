// Generated from apps/shared/projector-control/src/panel/projector-control.js by scripts/sync_projector_control.mjs. Edit that file, not this copy.
// Projector control panel. It draws one card per zone and one card for all zones, for any number of
// zones, and sends two kinds of command: power and shutter. Every action takes two steps. Power off
// uses the relay's own confirmation; the others arm on the page. It never opens a connection itself.
//
//   const panel = createProjectorPanel({ root, zones, timeZone, labels, post, run, suggest });
//   panel.render({ snapshot, connected });          // snapshot from engine.view() or an app's relay
//   panel.render({ views, lock, local, run });      // or views the page already made with zoneViews()
//
// post(body) sends one command and resolves to { status, body }, where body is what
// engine.request(body) returned; it rejects when no answer came.
// run is optional: an app's one shared power run for every zone, as { plan(direction),
// start(direction, confirm), stop() }, each resolving to { status, body }. With it, the all-zones
// power buttons start that run, which every page reads, so a second press anywhere meets the run in
// progress. Without it, they send one command per zone.
// suggest is optional: (views, { lock, run, now }) => { direction, text } highlights a run button
// and says why. A suggestion never presses a button, arms one or starts a timer.
import { HOST } from './projector-control-host.js';
import { panelZones, gridShape } from './control/zones.js';
import { createConnectionMonitor } from './projector-connection.js';
import { ACTIONS, ACTION_IDS, ALL, CONFIRM_MS, RELAY_CONFIRM_MS, GUARD_MS, REPORT_MS, DEFAULT_POLICY,
  actionState, sharedReason, groupState, groupSummary, targetsText, skippedText, clockShort, list, lower, panelWords, zoneViews, runSummary, powerLook, shutterLook, pendingShutter } from './projector-control-model.js';

const WITHDRAWN_MS = 20000; // a withdrawn confirm clears itself; a refusal stays until the next action
const DONE_MS = 60000;
const NOTE_MS = 15000;
const RUN_SHOWN_MS = 15 * 60000; // a finished run's banner stays this long
const LIVE_PHASES = ['armed', 'asking', 'relay-armed', 'sending', 'waiting'];
const STEP_MARK = { pending: '·', checking: '…', sending: '…', sent: '…', striking: '…', watching: '…', fault: '!', reported: '✓', already: '✓', failed: '!', unreported: '!', none: '!' };

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (text != null) node.textContent = text;
  return node;
}
const put = (node, text) => { if (node.textContent !== text) node.textContent = text; };
const mark = (node, name, value) => { if (value == null) node.removeAttribute(name); else if (node.getAttribute(name) !== value) node.setAttribute(name, value); };
const reveal = (node, visible) => { if (node.hidden === visible) node.hidden = !visible; };
const no = reason => ({ enabled: false, reason, note: '', ready: [], skipped: [] });

// onRunStarted(direction) is told when this page started a run (another page's run does not call it).
export function createProjectorPanel({ root, zones: hostZones = HOST.zones, timeZone = HOST.timeZone, labels = HOST.labels, linkCautions = HOST.linkCautions, suggest = HOST.suggest,
  pick = null, runRoot = null, post, run: runHooks = null, rows = ['power', 'shutter'], selected: firstShown = null,
  announce = () => {}, relayNow = () => Date.now(), policy = DEFAULT_POLICY, sharedNote = '', onRunStarted = () => {}, compactPower = false, onPreview = () => {} }) {
  const fixed = panelZones(hostZones), monitor = createConnectionMonitor({ timeZone });
  const cards = new Map(), ops = new Map(), notes = new Map();
  const ids = ACTION_IDS.filter(id => rows.includes(ACTIONS[id].row));
  let zones = null, keys = [], words, views = [], lock = null, chosen = firstShown, selected = null;
  let runState; // undefined: not read yet. null: this relay has no run. Otherwise { active, run }.
  const options = () => ({ lock, policy, labels });
  const clock = value => clockShort(value, timeZone);
  const viewOf = lane => views.find(view => view.lane === lane);
  const where = key => key === ALL ? words.allZones : `${words.zone} ${key}`;
  const isRun = (key, id) => !!runHooks && key === ALL && ACTIONS[id].cmd === 'power';
  const runActive = () => !!runState?.active;
  const verbOf = (key, id) => isRun(key, id) ? words.run.buttons[ACTIONS[id].arg ? 'on' : 'off'] : ACTIONS[id].verb;

  // ---- Built once for these zones; later renders only change text and attributes, so focus survives.
  // A rig with no zones is drawn from its projectors, so its cards are rebuilt when that list changes.
  function build(next) {
    for (const { card, picker } of cards.values()) { card.remove(); picker?.remove(); }
    cards.clear();
    zones = next; words = panelWords(zones.length, labels);
    keys = [...zones.map(zone => zone.id), ALL];
    for (const key of ops.keys()) if (!keys.includes(key)) ops.delete(key);
    selected = keys.includes(chosen) ? chosen : keys[0];
    const shape = gridShape(zones.length);
    for (const [name, value] of [['--pc-cols', shape.cols], ['--pc-rows', shape.rows], ['--pc-mid-cols', shape.midCols], ['--pc-mid-rows', shape.midRows]]) root.style.setProperty(name, value);
    pick?.style.setProperty('--pc-picks', shape.picks);
    for (const key of compactPower ? [ALL, ...keys.filter(key => key !== ALL)] : keys) {
      const isLane = key !== ALL, zone = zones.find(item => item.id === key);
      const nameId = `pc-${/^[\w-]+$/.test(key) ? key : `zone-${keys.indexOf(key)}`}-name`;
      const card = el('article', { class: 'pc-card', 'data-lane': key, 'data-tone': 'off', 'data-reach': 'connecting', 'data-phase': 'idle', 'aria-labelledby': nameId });
      if (zone?.color) card.style.setProperty('--lane-accent', zone.color);
      const name = el('h3', { class: 'pc-name', id: nameId });
      if (isLane) name.append(el('span', { class: 'pc-sr' }, `${words.Zone} ${key}, `), zone.label); else name.textContent = compactPower ? words.AllProjectors : words.AllZones;
      const model = el('p', { class: 'pc-model' });
      const head = el('header', { class: 'pc-head' });
      head.append(el('span', { class: 'pc-letter', 'aria-hidden': 'true' }, isLane ? key : 'All'), name, model);
      const state = el('p', { class: 'pc-state', ...(compactPower && !isLane ? { role: 'status' } : {}) }), fresh = el('p', { class: 'pc-fresh' });
      const facts = el('dl', { class: 'pc-facts' }), fact = {};
      for (const [id, label] of isLane ? [['shutter', 'Shutter'], ['input', 'Input'], ['pattern', 'Pattern'], ['link', 'Control link']] : [['lit', 'Lit'], ['closed', 'Shutters closed']]) {
        const wrap = el('div', { class: 'pc-fact', 'data-fact': id }), value = el('dd');
        wrap.append(el('dt', {}, label), value);
        facts.append(wrap);
        fact[id] = { wrap, value };
      }
      const alarm = el('p', { class: 'pc-alarm', hidden: '' });
      const actions = el('div', { class: 'pc-actions' }), buttons = {};
      for (const row of compactPower && isLane ? [] : rows) {
        const title = row === 'power' ? 'Power' : 'Shutter';
        const group = el('div', { class: 'pc-row', role: 'group', 'data-row': row, 'aria-label': `${title}, ${where(key)}` });
        group.append(el('span', { class: 'pc-row__label', 'aria-hidden': 'true' }, title));
        for (const id of ids.filter(item => ACTIONS[item].row === row)) {
          // aria-disabled, not disabled: a blocked button stays reachable so its reason can be read and tapped for.
          buttons[id] = el('button', { type: 'button', class: 'pc-btn', 'data-act': id, 'aria-disabled': 'true' }, isRun(key, id) ? verbOf(key, id) : ACTIONS[id].label);
          if (isRun(key, id)) mark(group, 'data-run', '');
          group.append(buttons[id]);
        }
        actions.append(group);
      }
      const confirm = el('div', { class: 'pc-confirm', hidden: '' }), confirmText = el('p', { class: 'pc-confirm__text' });
      const go = el('button', { type: 'button', class: 'pc-btn pc-btn--confirm', 'data-act': 'confirm' });
      const stop = el('button', { type: 'button', class: 'pc-btn pc-btn--quiet', 'data-act': 'cancel' }, 'Cancel');
      confirm.append(confirmText, go, stop);
      const msg = el('p', { class: 'pc-msg', 'data-kind': 'info' });
      const inner = el('div', { class: 'pc-card__in' }); // the card is a size container, so its layout lives one level in
      inner.append(head, state, fresh, facts, alarm, actions, confirm, msg);
      card.append(inner);
      root.append(card);
      let picker = null;
      if (pick) {
        picker = el('button', { type: 'button', class: 'pc-pick', 'data-pick': key, 'data-tone': 'off', 'aria-pressed': 'false' });
        picker.append(el('span', { class: 'pc-pick__key' }, isLane ? key : 'All'), el('span', { class: 'pc-pick__word' }));
        pick.append(picker);
      }
      cards.set(key, { card, model, state, fresh, fact, alarm, actions, buttons, confirm, confirmText, go, stop, msg, picker });
    }
  }
  build(fixed);
  // The run banner: the same words on every page, because every page reads the same run.
  const banner = runRoot && runHooks ? (() => {
    const title = el('strong', { class: 'pc-run__title' }), text = el('span', { class: 'pc-run__text' }), steps = el('ol', { class: 'pc-run__steps', 'aria-label': 'Units in order' });
    const stop = el('button', { type: 'button', class: 'pc-btn pc-run__stop', 'data-run': 'stop' }, words.run.stop);
    // A finished run's summary, to pass on with the time. Read only; Copy only copies it.
    const summary = el('p', { class: 'pc-run__summary', hidden: '' });
    const copy = el('button', { type: 'button', class: 'pc-btn pc-btn--quiet pc-run__copy', 'data-run': 'copy', hidden: '' }, 'Copy');
    mark(runRoot, 'role', 'status');
    runRoot.hidden = true;
    runRoot.append(title, text, steps, stop, summary, copy);
    return { title, text, steps, stop, summary, copy, chips: new Map() };
  })() : null;

  // ---- Messages
  const UP = { on: 'ON', off: 'OFF', warming: 'WARMING', cooling: 'COOLING', open: 'OPEN', closed: 'CLOSED' };
  function describe(op) {
    const action = ACTIONS[op.action], want = UP[action.want[0]], single = op.key !== ALL, parts = [];
    const lanes = status => op.targets.filter(target => target.status === status);
    const reported = lanes('reported'), names = items => list(items.map(target => target.lane));
    for (const word of new Set(reported.map(target => target.reportedAs))) {
      const these = reported.filter(target => target.reportedAs === word);
      parts.push(single ? `Reported ${UP[word]} at ${clock(these[0].at)}.` : `${names(these)} reported ${UP[word]}`);
    }
    if (lanes('accepted').length) parts.push(single ? `Sent. Waiting for ${op.key} to report ${want}.` : `${names(lanes('accepted'))} sent, waiting for the report`);
    if (lanes('timeout').length) parts.push(single ? `Sent, but not reported ${want}. Check by eye.` : `${names(lanes('timeout'))} sent, not reported ${want}: check by eye`);
    for (const target of lanes('refused')) parts.push(single ? `Not done: ${target.detail}` : `${target.lane} not done: ${target.detail}`);
    if (lanes('unsure').length) parts.push(single ? `No answer from the relay. Check the ${words.zone} by eye.` : `${names(lanes('unsure'))} no answer from the relay: check by eye`);
    if (lanes('expired').length) parts.push(single ? 'Confirm expired at the relay. Nothing sent.' : `${names(lanes('expired'))} confirm expired, nothing sent`);
    const text = parts.join(' · ');
    return op.finishedAt && !(single && reported.length) ? `${clock(op.finishedAt)} · ${action.verb}: ${text}` : text;
  }
  function finish(op, phase, message, { sticky = false } = {}) {
    op.finishedAt = relayNow();
    Object.assign(op, { phase, message: message ?? describe(op), until: sticky ? Infinity : Date.now() + (phase === 'done' ? DONE_MS : WITHDRAWN_MS) });
    announce(op.message);
  }
  function note(key, text) { notes.set(key, { text, until: Date.now() + NOTE_MS }); announce(text); }

  // ---- What is offered right now
  function laneState(view, id) {
    const state = actionState(view, id, options());
    return state.enabled && runActive() && ACTIONS[id].cmd === 'power' ? no(`${words.aRun === 'power run' ? 'A' : 'An'} ${words.aRun} is in progress.`) : state;
  }
  function allState(id) {
    if (!isRun(ALL, id)) return groupState(views, id, options());
    if (views.some(view => view.reach === 'connecting') || runState === undefined) return no('Waiting for the relay.');
    if (!views.some(view => view.reach === 'live')) return no(views[0]?.reach === 'relay-offline' ? 'Relay not answering. Check by eye.' : `No ${words.zone} is answering the relay.`);
    if (runState === null) return no(`This relay has no ${words.aRun}.`);
    if (runActive()) return no('A run is already in progress.');
    if (lock === null) return no('Show Lock not read.');
    if (compactPower && lock) return no('Blind mode. Live power is locked.');
    if (lock && !ACTIONS[id].arg) return no('Show Lock is on. Power off is locked.');
    if (lock && policy.lockBlocksPowerOn) return no('Show Lock is on. Power is locked.');
    return { enabled: true, reason: '', note: '', ready: [], skipped: [] };
  }

  // ---- One command to the relay for one target
  async function send(target, action, token) {
    let reply;
    try { reply = await post({ slot: target.slot, cmd: action.cmd, arg: action.arg, expectedTargets: [{ slot: target.slot, revision: target.revision }], ...(token ? { confirm: token } : {}) }); }
    catch { return { status: 'unsure', detail: 'no answer from the relay' }; } // not a refusal: it may have left before the reply was lost
    const out = reply?.body?.[target.slot];
    if (reply.status === 401) return { status: 'refused', detail: 'signed out. Sign in again.' };
    if (!(reply.status >= 200 && reply.status < 300)) return { status: 'refused', detail: reply.body?.error || `the relay refused it (${reply.status})` };
    if (out?.error) return { status: 'refused', detail: out.error };
    if (typeof out?.confirm === 'string') return { status: 'token', token: out.confirm };
    if (out?.result === 'OK') return { status: 'accepted' };
    return { status: 'refused', detail: 'the projector did not acknowledge' };
  }

  // ---- Two steps
  function stillValid(op) {
    if (op.run) return allState(op.action).enabled;
    if (op.key === ALL) {
      const state = groupState(views, op.action, options());
      const open = op.targets.filter(target => !target.status || target.status === 'ready');
      return state.enabled && open.every(target => state.ready.some(item => item.lane === target.lane && item.slot === target.slot && item.revision === target.revision))
        && (op.phase !== 'armed' || state.ready.length === op.targets.length);
    }
    const view = viewOf(op.key), target = op.targets[0];
    return !!view && laneState(view, op.action).enabled && view.slot === target.slot && view.revision === target.revision;
  }
  function refocus(key) {
    const nodes = cards.get(key);
    if (!nodes.card.contains(document.activeElement)) return;
    queueMicrotask(() => (nodes.confirm.hidden ? nodes.buttons[ops.get(key)?.action] || nodes.buttons[ids[0]] : nodes.go).focus());
  }
  function settle(local) {
    for (const [key, op] of ops) {
      if (op.phase === 'armed' || op.phase === 'relay-armed') {
        if (!stillValid(op)) { finish(op, 'note', op.run ? 'Not started: the rig changed.' : 'Not sent: the reading changed.'); refocus(key); }
        else if (local >= op.armedAt + op.window) { finish(op, 'note', op.run ? 'Not started: confirm timed out.' : 'Not sent: confirm timed out.'); refocus(key); }
      } else if (op.phase === 'waiting') {
        const action = ACTIONS[op.action];
        for (const target of op.targets.filter(item => item.status === 'accepted')) {
          const view = viewOf(target.lane);
          if (view?.reach === 'live' && action.want.includes(view[action.field])) Object.assign(target, { status: 'reported', reportedAs: view[action.field], at: relayNow() });
        }
        const open = op.targets.filter(item => item.status === 'accepted');
        if (open.length && local >= op.sentAt + REPORT_MS) { for (const target of open) target.status = 'timeout'; open.length = 0; }
        if (!open.length) {
          const clean = op.targets.every(item => item.status === 'reported');
          finish(op, clean ? 'done' : 'note', undefined, { sticky: !clean });
        } else op.message = describe(op);
      } else if (!LIVE_PHASES.includes(op.phase) && Date.now() >= op.until) ops.delete(key);
    }
    for (const [key, item] of notes) if (Date.now() >= item.until) notes.delete(key);
  }

  function press(key, id) {
    if (!cards.get(key)?.buttons[id]) return;
    if (compactPower && lock === true) { onPreview(ACTIONS[id].arg ? 'on' : 'off'); return; }
    const action = ACTIONS[id], current = ops.get(key);
    if (current && LIVE_PHASES.includes(current.phase)) { if (current.phase === 'waiting') note(key, 'Wait for the last command to report.'); return; }
    const state = key === ALL ? allState(id) : laneState(viewOf(key), id);
    if (!state.enabled) { note(key, `${verbOf(key, id)} is blocked. ${state.reason}`); render(); return; }
    for (const [other, op] of ops) if (op.phase === 'armed' || op.phase === 'relay-armed') ops.delete(other); // one armed action at a time
    notes.delete(key);
    if (isRun(key, id)) return planRun(id);
    const view = viewOf(key);
    const targets = key === ALL ? state.ready.map(target => ({ ...target })) : [{ lane: key, slot: view.slot, revision: view.revision }];
    const op = { key, action: id, targets, skipped: key === ALL ? state.skipped : [], armedAt: Date.now(), window: CONFIRM_MS, phase: 'armed' };
    ops.set(key, op);
    if (action.relayConfirm) { op.phase = 'asking'; op.message = 'Checking with the relay. Nothing sent to the projector.'; render(); ask(op); return; }
    render();
    cards.get(key).go.focus();
    announce(`Confirm ${action.verb.toLowerCase()} on ${key === ALL ? `${words.zones} ${targetsText(targets)}` : `${words.zone} ${key}`} within ${CONFIRM_MS / 1000} seconds. Nothing sent yet.`);
  }
  // Power off, step one: the relay checks each target and returns a one-use confirmation. Nothing reaches a projector.
  async function ask(op) {
    const action = ACTIONS[op.action], startedAt = Date.now();
    const replies = await Promise.all(op.targets.map(target => send(target, action)));
    if (ops.get(op.key) !== op || op.phase !== 'asking') return;
    replies.forEach((reply, index) => Object.assign(op.targets[index], reply.status === 'token' ? { status: 'ready', token: reply.token } : reply.status === 'accepted' ? { status: 'accepted' } : reply));
    if (!op.targets.some(target => target.status === 'ready')) { finish(op, 'error', undefined, { sticky: true }); render(); return; }
    // The relay's three seconds started when it answered; counting from the request keeps the page inside them.
    Object.assign(op, { phase: 'relay-armed', armedAt: startedAt, readyAt: Date.now(), window: RELAY_CONFIRM_MS, message: '' });
    render();
    cards.get(op.key).go.focus();
    announce(`The relay is ready. Confirm ${action.verb.toLowerCase()} on ${op.key === ALL ? `${words.zones} ${targetsText(op.targets.filter(target => target.status === 'ready'))}` : `${words.zone} ${op.key}`} within 3 seconds.`);
  }

  // ---- The shared run. Step one asks the relay what the run would do; step two starts it there.
  const adopt = body => { if (body && 'run' in body) runState = { active: !!body.active, run: body.run }; };
  async function planRun(id) {
    const direction = ACTIONS[id].arg ? 'on' : 'off', startedAt = Date.now();
    const op = { key: ALL, action: id, run: true, direction, targets: [], skipped: [], armedAt: startedAt, window: CONFIRM_MS, phase: 'asking', message: 'Checking with the relay. Nothing sent to a projector.' };
    ops.set(ALL, op);
    render();
    let reply;
    try { reply = await runHooks.plan(direction); } catch { reply = null; }
    if (ops.get(ALL) !== op || op.phase !== 'asking') return;
    if (reply?.status === 409 && reply.body?.run) { ops.delete(ALL); adopt(reply.body); note(ALL, 'A run is already in progress.'); render(); return; }
    if (!reply || !(reply.status >= 200 && reply.status < 300) || typeof reply.body?.confirm !== 'string') {
      finish(op, 'error', reply ? `Not started: ${reply.status === 401 ? 'signed out. Sign in again.' : reply.body?.error || `the relay refused it (${reply.status})`}` : 'No answer from the relay. Nothing was started.', { sticky: true });
      render(); return;
    }
    // The relay holds the plan for a few seconds; counting from the request keeps the page inside them.
    Object.assign(op, { phase: 'relay-armed', token: reply.body.confirm, plan: Array.isArray(reply.body.steps) ? reply.body.steps : [], armedAt: startedAt, readyAt: Date.now(),
      window: Math.max(3000, (Number(reply.body.expiresInMs) || 10000) - 1000), message: '' });
    render();
    cards.get(ALL).go.focus();
    announce(`The relay is ready. Confirm ${lower(words.run.buttons[direction])} within ${Math.round(op.window / 1000)} seconds. Nothing sent yet.`);
  }
  async function startRun(op) {
    op.phase = 'sending'; op.message = 'Starting the run in the relay.';
    render();
    cards.get(ALL).buttons[op.action].focus();
    let reply;
    try { reply = await runHooks.start(op.direction, op.token); } catch { reply = null; }
    if (reply && reply.status >= 200 && reply.status < 300) { ops.delete(ALL); adopt(reply.body); announce(`${words.run.running[op.direction]}. Every page shows this run.`); onRunStarted(op.direction); }
    else if (reply?.status === 409 && reply.body?.run) { ops.delete(ALL); adopt(reply.body); note(ALL, 'A run is already in progress.'); }
    else finish(op, 'error', reply ? `Not started: ${reply.status === 401 ? 'signed out. Sign in again.' : reply.body?.error || `the relay refused it (${reply.status})`}` : 'No answer from the relay. Check whether a run started.', { sticky: true });
    render();
  }
  async function stopRun() {
    if (!runActive()) return;
    let reply;
    try { reply = await runHooks.stop(); } catch { reply = null; }
    if (reply && reply.status >= 200 && reply.status < 300) adopt(reply.body); else note(ALL, `The relay did not answer the stop. Check each ${words.zone}.`);
    render();
  }

  async function confirm(key) {
    const op = ops.get(key);
    if (!op || !['armed', 'relay-armed'].includes(op.phase) || Date.now() - (op.readyAt ?? op.armedAt) < GUARD_MS) return; // a double tap never counts as the second step
    render(); // recheck the reading at the moment of the second step
    if (ops.get(key) !== op || !['armed', 'relay-armed'].includes(op.phase)) return;
    if (op.run) return startRun(op);
    const action = ACTIONS[op.action], relayStep = op.phase === 'relay-armed';
    const going = op.targets.filter(target => relayStep ? target.status === 'ready' : true);
    op.phase = 'sending'; op.message = 'Sending to the relay.';
    render();
    cards.get(key).buttons[op.action].focus();
    const replies = await Promise.all(going.map(target => send(target, action, target.token)));
    replies.forEach((reply, index) => Object.assign(going[index], reply.status === 'token' ? { status: 'expired' } : reply));
    op.sentAt = Date.now();
    if (op.targets.some(target => target.status === 'accepted')) { op.phase = 'waiting'; op.message = describe(op); announce(op.message); }
    else finish(op, 'error', undefined, { sticky: true });
    render();
  }
  function cancel(key, { quiet = false } = {}) {
    const op = ops.get(key);
    if (!op || !['armed', 'relay-armed', 'asking'].includes(op.phase)) return false;
    ops.delete(key);
    render();
    cards.get(key).buttons[op.action].focus();
    if (!quiet) announce(op.run ? 'Cancelled. No run was started.' : op.phase === 'armed' ? 'Cancelled. Nothing sent.' : 'Cancelled. Nothing sent to the projector.');
    return true;
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-act]');
    if (!button || !root.contains(button)) return;
    const key = button.closest('[data-lane]').dataset.lane, act = button.dataset.act;
    if (act === 'confirm') confirm(key); else if (act === 'cancel') cancel(key); else press(key, act);
  });
  root.addEventListener('keydown', event => { if (event.repeat && event.target.closest?.('button[data-act]')) event.preventDefault(); }); // a held key is one press
  pick?.addEventListener('click', event => {
    const button = event.target.closest('button[data-pick]');
    if (button) { selected = chosen = button.dataset.pick; render(); }
  });
  banner?.stop.addEventListener('click', stopRun);
  // Copy the summary: the clipboard where the page may use it, otherwise select it for the device's own copy.
  banner?.copy.addEventListener('click', async () => {
    const text = banner.summary.textContent;
    let copied = false;
    // A clipboard that waits on a permission prompt or a focus rule is given 1.5 s, then the text is selected instead.
    try { if (window.isSecureContext && navigator.clipboard?.writeText) { await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 1500))]); copied = true; } } catch { copied = false; }
    if (!copied) {
      const range = document.createRange(); range.selectNodeContents(banner.summary);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch { copied = false; }
    }
    put(banner.copy, copied ? 'Copied' : 'Selected');
    announce(copied ? 'Summary copied.' : 'Summary selected. Copy it from the menu.');
    setTimeout(() => put(banner.copy, 'Copy'), 4000);
  });

  // ---- Render
  function renderOp(key, nodes, local, fallback) {
    const op = ops.get(key), phase = op?.phase || 'idle', armed = phase === 'armed' || phase === 'relay-armed';
    mark(nodes.card, 'data-phase', phase);
    reveal(nodes.actions, !armed); reveal(nodes.confirm, armed);
    if (armed) {
      const action = ACTIONS[op.action], left = Math.max(0, Math.ceil((op.armedAt + op.window - local) / 1000));
      if (op.run) {
        put(nodes.go, compactPower ? `Confirm ${op.direction}` : `Confirm: ${lower(words.run.buttons[op.direction])} (${left})`);
        const order = op.plan.map(step => step.lane).join(', '), detail = op.plan.map(step => `${step.lane} ${lower(String(step.note || ''))}`).join(' · ');
        put(nodes.confirmText, [compactPower ? `Turn ${op.direction} ${words.allProjectors}? Confirm within ${left} s.` : 'The relay is ready. Nothing sent yet.', order ? `One run, in order ${order}.` : '', detail ? `${detail}.` : '', sharedNote].filter(Boolean).join(' '));
      } else {
        const going = op.targets.filter(target => phase === 'armed' || target.status === 'ready');
        put(nodes.go, `Confirm ${action.verb.toLowerCase()} ${key === ALL ? targetsText(going) : key} (${left})`);
        const refused = op.targets.filter(target => target.status === 'refused' || target.status === 'unsure').map(target => ({ lane: target.lane, reason: target.detail }));
        const skipped = [...op.skipped, ...refused];
        const lead = phase === 'armed' ? 'Nothing sent yet.' : 'The relay is ready. Nothing sent to the projector yet.';
        put(nodes.confirmText, [key === ALL ? `${lead} Goes to ${targetsText(going)}.` : lead, skipped.length ? `Skipping ${skippedText(skipped)}.` : '', sharedNote].filter(Boolean).join(' '));
      }
      mark(nodes.confirmText, 'title', nodes.confirmText.textContent);
    }
    // A reason the operator just asked for by tapping a blocked action comes first, then the last outcome.
    const asked = armed ? null : notes.get(key)?.text;
    const text = asked || op?.message || fallback || '';
    put(nodes.msg, text);
    mark(nodes.msg, 'data-kind', asked ? 'warn' : op?.message ? (phase === 'done' ? 'done' : phase === 'error' || phase === 'note' ? 'warn' : 'info') : 'info');
    mark(nodes.msg, 'title', text || null);
    return { phase, busy: LIVE_PHASES.includes(phase) && !armed, op };
  }
  function renderButtons(key, nodes, stateOf, busy, op) {
    for (const id of ids) {
      const button = nodes.buttons[id];
      if (!button) continue;
      if (compactPower && lock === true) {
        mark(button, 'aria-disabled', 'false');
        mark(button, 'aria-busy', null);
        mark(button, 'aria-label', `${verbOf(key, id)} (preview only)`);
        mark(button, 'title', 'Preview only. Live power is locked.');
        continue;
      }
      const state = stateOf(id);
      mark(button, 'aria-disabled', String(!state.enabled || busy));
      mark(button, 'aria-busy', busy && op?.action === id ? 'true' : null);
      mark(button, 'aria-label', `${verbOf(key, id)}${isRun(key, id) ? ', one run in the relay' : `, ${where(key)}`}${state.enabled ? '' : `. Blocked: ${state.reason}`}`);
      mark(button, 'title', state.enabled ? null : state.reason);
    }
  }
  // The run every page shares: in progress, or how the last one ended.
  function renderRun() {
    if (!banner) return null;
    const run = runState?.run, shown = !!run && (runState.active || relayNow() - Date.parse(run.endedAt || '') < RUN_SHOWN_MS);
    reveal(runRoot, shown);
    if (!shown) return null;
    const kind = run.state === 'running' ? 'running' : run.state === 'done' ? 'done' : run.state === 'attention' ? 'attention' : run.state === 'interrupted' ? 'interrupted' : 'stopped';
    const title = kind === 'running' ? words.run.running[run.direction] : kind === 'done' ? run.banner || words.run.done[run.direction] : kind === 'attention' ? words.run.attention[run.direction] : words.run[kind];
    const steps = Array.isArray(run.steps) ? run.steps : [];
    const live = steps.find(step => ['checking', 'sending', 'sent', 'striking', 'fault'].includes(step.state)) || steps.find(step => step.state === 'watching');
    const ended = clock(run.endedAt);
    const text = kind === 'running' ? (live ? `${live.lane} · ${live.surface}: ${live.note}` : run.message || 'Starting')
      : `${run.message || ''}${ended ? ` ${kind === 'done' ? 'Finished' : 'Ended'} ${ended}.` : ''}`.trim();
    mark(runRoot, 'data-state', kind);
    mark(runRoot, 'data-direction', run.direction);
    put(banner.title, title);
    put(banner.text, text);
    mark(banner.text, 'title', text);
    reveal(banner.stop, kind === 'running');
    const summary = kind === 'running' ? '' : runSummary(run, views, { count: zones.length, timeZone, labels });
    put(banner.summary, summary);
    reveal(banner.summary, !!summary);
    reveal(banner.copy, !!summary);
    for (const step of steps) {
      let chip = banner.chips.get(step.lane);
      if (!chip) { chip = el('li', { class: 'pc-run__step', 'data-lane': step.lane }); banner.chips.set(step.lane, chip); }
      const state = step.confirmed ? 'ok' : ['failed', 'unreported', 'none', 'fault'].includes(step.state) ? 'bad' : ['pending'].includes(step.state) ? 'idle' : ['reported', 'already'].includes(step.state) ? 'part' : 'busy';
      mark(chip, 'data-state', state);
      put(chip, `${step.lane} ${step.confirmed ? '✓' : STEP_MARK[step.state] || '·'}`);
      mark(chip, 'title', `${step.lane} · ${step.surface}: ${step.note}${step.confirmed ? ' · confirmed' : ''}`);
      mark(chip, 'aria-label', `${step.lane}: ${step.note}${step.confirmed ? '. Confirmed' : ''}`);
    }
    const wanted = steps.map(step => banner.chips.get(step.lane));
    if (wanted.some((chip, index) => banner.steps.children[index] !== chip)) banner.steps.replaceChildren(...wanted);
    return run;
  }
  function render({ snapshot, connected = true, everConnected = connected || !!snapshot, views: nextViews, lock: nextLock, local = Date.now(), run: nextRun } = {}) {
    if (snapshot !== undefined) {
      nextViews = zoneViews(snapshot, { zones: fixed, labels, timeZone, linkCautions, relayConnected: connected, everConnected, monitor, now: relayNow() });
      nextLock = connected && typeof snapshot?.lock === 'boolean' ? snapshot.lock : null;
    }
    if (nextViews && !fixed.length && nextViews.map(view => `${view.lane}\n${view.surface}`).join('\n') !== zones.map(zone => `${zone.id}\n${zone.label}`).join('\n')) build(nextViews.map(view => ({ id: view.lane, label: view.surface })));
    if (nextViews) {
      views = nextViews; lock = nextLock ?? null;
      if (compactPower && lock !== false && ops.get(ALL)?.phase === 'asking') ops.delete(ALL);
    }
    if (nextRun !== undefined) runState = nextRun;
    settle(local);
    const run = renderRun(), stepOf = lane => runState?.active ? run?.steps?.find(step => step.lane === lane) : null;
    for (const view of views) {
      const nodes = cards.get(view.lane);
      mark(nodes.card, 'data-tone', view.tone);
      mark(nodes.card, 'data-reach', view.reach);
      put(nodes.model, view.model);
      put(nodes.state, compactPower && view.reach !== 'live' ? (view.reach === 'connecting' ? 'Connecting' : 'No reply') : view.headline);
      const power = powerLook(view);
      mark(nodes.card, 'data-power', power.look);
      mark(nodes.state, 'data-note', (compactPower && power.look === 'ready' ? 'Ready' : power.note) || null);
      put(nodes.fresh, view.freshText);
      mark(nodes.fresh, 'title', view.freshText);
      const shutter = shutterLook(view, pendingShutter([ops.get(view.lane), ops.get(ALL)], view.lane));
      put(nodes.fact.shutter.value, shutter.text);
      mark(nodes.fact.shutter.wrap, 'data-shutter', shutter.look);
      const inputText = view.inputFlag ? `${view.inputText} · ${view.inputFlag.toLowerCase()}` : view.inputText;
      put(nodes.fact.input.value, inputText);
      mark(nodes.fact.input.value, 'title', inputText);
      mark(nodes.fact.pattern.value, 'title', view.patternText);
      mark(nodes.fact.input.wrap, 'data-flag', view.inputFlag ? '' : null);
      put(nodes.fact.pattern.value, view.patternText);
      mark(nodes.fact.pattern.wrap, 'data-flag', view.patternFlag ? '' : null);
      put(nodes.fact.link.value, view.link ? `${view.link.label}${view.link.caution ? ` · ${view.link.caution}` : ''}` : 'Not reported');
      mark(nodes.fact.link.wrap, 'data-flag', view.link?.caution ? '' : null);
      mark(nodes.fact.link.wrap, 'title', view.link?.cautionText || null);
      reveal(nodes.alarm, !!(view.alarm || view.caution));
      put(nodes.alarm, view.alarm ? `${view.alarm.text} reported` : view.caution || '');
      mark(nodes.alarm, 'data-kind', view.alarm ? 'alarm' : view.caution ? 'caution' : null);
      // A lit zone with a closed shutter is dark on stage: its Open button is the way back, so it stands out.
      const dark = rows.includes('shutter') && view.reach === 'live' && view.lit && view.shutter === 'closed';
      if (nodes.buttons['shutter-open']) mark(nodes.buttons['shutter-open'], 'data-recover', dark ? '' : null);
      const step = stepOf(view.lane);
      const fallback = step ? `Run: ${step.note}` : dark ? 'Dark on stage: the shutter is closed. Open it here.' : sharedReason(view, options());
      const { busy, op } = renderOp(view.lane, nodes, local, fallback);
      renderButtons(view.lane, nodes, id => laneState(view, id), busy, op);
    }
    // All zones
    const nodes = cards.get(ALL), summary = groupSummary(views), states = Object.fromEntries(ids.map(id => [id, allState(id)]));
    const reasons = new Set(ids.map(id => states[id].enabled ? '' : states[id].reason));
    const connecting = views.some(view => view.reach === 'connecting'), down = views.length > 0 && views.every(view => view.reach === 'relay-offline');
    mark(nodes.card, 'data-tone', connecting ? 'off' : !summary.reading ? 'eye' : summary.lit === summary.total ? 'ok' : 'attention');
    mark(nodes.card, 'data-reach', connecting ? 'connecting' : down ? 'relay-offline' : 'live');
    put(nodes.model, runHooks ? 'One run, shared by every page' : `One command per ${words.zone}`);
    const missing = views.filter(view => view.reach !== 'live' || !['on', 'off', 'warming', 'cooling'].includes(view.power));
    const allOff = views.length > 0 && views.every(view => view.reach === 'live' && view.power === 'off');
    const allOn = views.length > 0 && views.every(view => view.reach === 'live' && view.power === 'on');
    const cooling = views.some(view => view.reach === 'live' && view.power === 'cooling');
    const warming = views.some(view => view.reach === 'live' && view.power === 'warming');
    const plain = connecting || !views.length ? 'Connecting to the relay'
      : down ? 'Relay not responding'
      : runState?.active ? words.run.running[run.direction]
      : missing.length ? `Check ${words.zone} ${missing.map(view => view.lane).join(', ')}`
      : cooling ? 'Cooling · Keep mains power on'
      : warming ? 'Warming up'
      : allOff ? `${words.AllProjectors} are off`
      : allOn ? `${words.AllProjectors} are on` : `${summary.lit} of ${summary.total} projectors on`;
    put(nodes.state, compactPower ? plain : connecting ? 'CONNECTING' : `${summary.reading} OF ${summary.total} READING`);
    if (compactPower) reveal(runRoot, !!run && (runState.active || run.state !== 'done' || (run.direction === 'off' ? allOff : allOn)) && !runRoot.hidden);
    put(nodes.fresh, lock === true ? 'Show Lock is on' : lock === false ? 'Show Lock is off' : 'Show Lock not read');
    put(nodes.fact.lit.value, `${summary.lit} of ${summary.total}`);
    put(nodes.fact.closed.value, summary.reading ? String(summary.closed) : 'Not reported');
    // A suggested run is highlighted and explained, never pressed. Only an offered button is suggested.
    const hint = runHooks && suggest && !compactPower ? suggest(views, { lock, run: runState, now: relayNow() }) : null;
    const hinted = hint && ids.find(id => isRun(ALL, id) && (ACTIONS[id].arg ? 'on' : 'off') === hint.direction && states[id].enabled);
    const reason = compactPower && lock === true ? 'Both buttons preview the sequence.' : compactPower && missing.length && !connecting && !down ? 'Check the missing readings with the show lead.' : reasons.size === 1 ? [...reasons][0] : '';
    const { busy, op } = renderOp(ALL, nodes, local, runState?.active ? `${words.run.running[run.direction]}. Started ${clock(run.startedAt)}.` : reason || (hinted ? hint.text : ''));
    renderButtons(ALL, nodes, id => states[id], busy, op);
    for (const id of ids.filter(item => isRun(ALL, item))) {
      const button = nodes.buttons[id], on = id === hinted && !busy;
      mark(button, 'data-suggest', on ? '' : null);
      if (on) mark(button, 'aria-label', `${button.getAttribute('aria-label')}, suggested: ${hint.text}`);
    }
    // Picker: one card at a time on a small screen. It carries each zone's state as a word.
    for (const key of keys) {
      const item = cards.get(key), view = viewOf(key);
      mark(item.card, 'data-selected', key === selected ? '' : null);
      if (!item.picker) continue;
      const tone = key === ALL ? nodes.card.dataset.tone : view?.tone || 'off', word = key === ALL ? `${summary.lit}/${summary.total}` : view?.word || '';
      mark(item.picker, 'data-tone', tone);
      mark(item.picker, 'aria-pressed', String(key === selected));
      mark(item.picker, 'aria-label', key === ALL ? `${words.AllZones}: ${summary.lit} of ${summary.total} lit` : `${words.Zone} ${key}, ${zones.find(zone => zone.id === key).label}: ${view?.headline || 'no reading'}`);
      put(item.picker.lastChild, word);
    }
  }

  return {
    render,
    stop: () => stopRun(),
    get run() { return runState; },
    select(key) { if (keys.includes(key)) { selected = chosen = key; render(); } },
    get selected() { return selected; },
    // Escape withdraws whatever is armed. Returns true when something was.
    cancelArmed() { let any = false; for (const key of [...ops.keys()]) any = cancel(key) || any; return any; },
    get armed() { return [...ops.values()].some(op => ['armed', 'relay-armed', 'asking'].includes(op.phase)); },
  };
}
