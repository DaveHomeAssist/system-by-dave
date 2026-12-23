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
const OWNED = [SERVER]; // folders that hold generated files only

function filesIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? filesIn(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
}
const banner = source => `// Generated from ${source} by scripts/sync_projector_control.mjs. Edit that file, not this copy.\n`;

// Every generated file, as { path relative to the repository: contents }.
export function projectorControlCopies(root) {
  const copies = {};
  const source = path.join(root, SOURCE);
  for (const file of filesIn(source)) {
    const name = path.relative(source, file).split(path.sep).join('/');
    if (name.startsWith('panel/')) continue;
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
