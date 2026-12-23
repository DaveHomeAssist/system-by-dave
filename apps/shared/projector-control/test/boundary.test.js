// The component must run in any venue app: nothing outside this folder, no packages, no show names.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { builtinModules } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const self = fileURLToPath(import.meta.url);
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.name === 'node_modules' ? [] : entry.isDirectory() ? files(file) : [file];
  });
}
const all = files(root).filter(file => file !== self);
const importsOf = text => [
  ...text.matchAll(/^\s*(?:import|export)\s+[\w*\s{},$]+?\sfrom\s*['"]([^'"\n]+)['"]/gm),
  ...text.matchAll(/^\s*import\s*['"]([^'"\n]+)['"]/gm),
  ...text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g),
].map(match => match[1]);

test('every import resolves inside the component or to a Node built-in', () => {
  const code = all.filter(file => /\.m?js$/.test(file));
  assert.ok(code.filter(file => file.includes(`${path.sep}drivers${path.sep}`)).length >= 8, 'the drivers are here');
  let checked = 0;
  for (const file of code) for (const name of importsOf(fs.readFileSync(file, 'utf8'))) {
    checked++;
    const where = `${path.relative(root, file)} imports ${name}`;
    if (!name.startsWith('.')) { assert.ok(builtinModules.includes(name.replace(/^node:/, '')), `${where}, which is not a Node built-in`); continue; }
    const target = path.resolve(path.dirname(file), name);
    assert.ok(target.startsWith(root), `${where}, outside the component`);
    assert.ok(fs.existsSync(target), `${where}, which does not exist`);
  }
  assert.ok(checked > 15, 'imports were found and checked');
});

test('browser files use no Node built-in', () => {
  for (const file of all.filter(file => file.includes(`${path.sep}src${path.sep}panel${path.sep}`) && file.endsWith('.js'))) {
    for (const name of importsOf(fs.readFileSync(file, 'utf8'))) assert.ok(name.startsWith('.'), `${path.relative(root, file)} imports ${name}`);
  }
});

test('no file names a show, a venue or its time zone', () => {
  for (const file of all) {
    const text = fs.readFileSync(file, 'utf8');
    for (const word of ['Frozen', 'WST', 'New_York']) assert.ok(!text.includes(word), `${path.relative(root, file)} contains ${word}`);
  }
});

test('the package needs no other package and supports Node 18', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.deepEqual([manifest.name, manifest.version, manifest.private, manifest.engines.node], ['@system-by-dave/projector-control', '1.0.0', true, '>=18']);
  assert.equal(manifest.dependencies, undefined);
  assert.equal(manifest.devDependencies, undefined);
});
