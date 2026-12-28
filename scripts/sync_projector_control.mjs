// Copy the Projector Control component into Projctl, whose installers ship only its own folders.
//
//   node scripts/sync_projector_control.mjs           write the copies
//   node scripts/sync_projector_control.mjs --check   fail when a copy differs, is missing or is extra
//
// Edit apps/shared/projector-control/src/, never a generated copy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'apps/shared/projector-control/src';
const SERVER = 'apps/projctl/server/control';
const PUBLIC = 'apps/projctl/public';
const OWNED = [SERVER, `${PUBLIC}/control`]; // folders that hold generated files only

// The panel. Projctl's pages, and the hosted copies made from them, load these files at their long
// standing paths, so each is generated there as a complete file. `swap` puts in what Projctl decides:
// where its host values live, its time zone, its theme names and its lane colours.
const PANEL = {
  'zones.js': { to: 'control/zones.js' },
  'status-feedback.js': { to: 'status-feedback.js' },
  'projector-connection.js': { to: 'projector-connection.js', swap: [["const HOST_TIME_ZONE = undefined; // the device's own, unless a host names one", "const HOST_TIME_ZONE = 'America/New_York';"]] },
  'projector-control-model.js': { to: 'projector-control-model.js', swap: [["'./host.js'", "'./projector-control-host.js'"], ["'./zones.js'", "'./control/zones.js'"]],
    add: `
// Projctl calls its zones lanes.
export { zoneViews as laneViews };
export { suggestRun, SUGGEST_QUIET_MS } from './projector-control-host.js';
export { LANES } from './lanes.js';
` },
  'projector-control.js': { to: 'projector-control.js', swap: [["'./host.js'", "'./projector-control-host.js'"], ["'./zones.js'", "'./control/zones.js'"]] },
  'projector-control.css': { to: 'projector-control.css', swap: [['var(--panel-', 'var(--frozen-'],
    ['/* zone colours: pass zone.color, or set --lane-accent on .pc-card[data-lane="..."] */', '.pc-card[data-lane="A"]{--lane-accent:#ff00ff}.pc-card[data-lane="B"]{--lane-accent:#00ffff}.pc-card[data-lane="C"]{--lane-accent:#fbf302}.pc-card[data-lane="D"]{--lane-accent:#00ab00}']] },
};

function filesIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? filesIn(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
}
const banner = source => {
  const text = `Generated from ${source} by scripts/sync_projector_control.mjs. Edit that file, not this copy.`;
  return source.endsWith('.css') ? `/* ${text} */\n` : `// ${text}\n`;
};

// Every generated file, as { path relative to the repository: contents }.
export function projectorControlCopies(root) {
  const copies = {};
  const source = path.join(root, SOURCE);
  for (const file of filesIn(source)) {
    const name = path.relative(source, file).split(path.sep).join('/');
    if (name.startsWith('panel/')) {
      const panel = name.slice('panel/'.length), plan = PANEL[panel];
      if (panel === 'host.js') continue; // Projctl has its own: public/projector-control-host.js
      if (!plan) throw new Error(`${name} has no destination in scripts/sync_projector_control.mjs`);
      let text = fs.readFileSync(file, 'utf8');
      for (const [from, to] of plan.swap || []) {
        if (!text.includes(from)) throw new Error(`${name} no longer contains ${from}`);
        text = text.replaceAll(from, to);
      }
      copies[`${PUBLIC}/${plan.to}`] = banner(`${SOURCE}/${name}`) + text + (plan.add || '');
      continue;
    }
    copies[`${SERVER}/${name}`] = banner(`${SOURCE}/${name}`) + fs.readFileSync(file, 'utf8');
  }
  return copies;
}

export function projectorControlDrift(root) {
  const copies = projectorControlCopies(root), problems = [];
  for (const [name, text] of Object.entries(copies)) {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) problems.push(`missing: ${name}`);
    else if (fs.readFileSync(file, 'utf8') !== text) problems.push(`differs: ${name}`);
  }
  for (const folder of OWNED) for (const file of filesIn(path.join(root, folder))) {
    const name = path.relative(root, file).split(path.sep).join('/');
    if (!Object.hasOwn(copies, name)) problems.push(`not generated: ${name}`);
  }
  return problems;
}

export function writeProjectorControl(root) {
  const copies = projectorControlCopies(root);
  for (const folder of OWNED) for (const file of filesIn(path.join(root, folder))) {
    if (!Object.hasOwn(copies, path.relative(root, file).split(path.sep).join('/'))) fs.rmSync(file);
  }
  for (const [name, text] of Object.entries(copies)) {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  return Object.keys(copies).length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  if (process.argv.includes('--check')) {
    const problems = projectorControlDrift(root);
    if (problems.length) {
      console.error(`Projector Control copies are out of date:\n  ${problems.join('\n  ')}\nRun: node scripts/sync_projector_control.mjs`);
      process.exitCode = 1;
    } else console.log(`Projector Control: ${Object.keys(projectorControlCopies(root)).length} generated files match the component.`);
  } else console.log(`Projector Control: wrote ${writeProjectorControl(root)} files.`);
}
