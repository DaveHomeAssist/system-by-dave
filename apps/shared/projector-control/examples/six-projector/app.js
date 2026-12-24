// The app reads the engine's state and sends what the panel asks for; the panel does neither itself.
import { createProjectorPanel } from '../../src/panel/projector-control.js';

const $ = id => document.getElementById(id);
async function post(path, body) {
  const reply = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  return { status: reply.status, body: await reply.json() };
}

let panel = null, snapshot = null, connected = false;
async function refresh() {
  try {
    const reply = await fetch('state', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (!reply.ok) throw new Error('no state');
    snapshot = await reply.json(); connected = true;
  } catch { connected = false; }
  if (!panel && snapshot) panel = createProjectorPanel({ root: $('panel'), pick: $('pick'), zones: snapshot.zones, timeZone: 'America/Chicago',
    post: async body => { const answer = await post('command', body); refresh(); return answer; }, announce: text => { $('live').textContent = text; } });
  panel?.render({ snapshot, connected });
  $('lock').setAttribute('aria-pressed', String(connected && snapshot?.lock === true));
  $('lock').textContent = !connected ? 'Lock unknown' : snapshot.lock ? 'Show Lock on' : 'Show Lock off';
}

$('lock').addEventListener('click', async () => { if (connected) { await post('lock', { lock: !snapshot.lock }).catch(() => {}); refresh(); } });
function theme(name) { document.documentElement.dataset.theme = name; $('theme').textContent = name === 'dark' ? 'Light' : 'Dark'; }
theme(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$('theme').addEventListener('click', () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

refresh();
setInterval(refresh, 1000);
