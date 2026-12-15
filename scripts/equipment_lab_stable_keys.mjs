// Equipment Lab stable keys: saved or shared filters depend on collection names, discipline names and
// entry ids staying the same. equipment-lab/data/stable-keys.json lists each one with a stable key and
// any aliases. This check fails when a listed id or name disappears from the catalog or the splash
// discipline list without an alias, and when a projector entry loses its Projection tag.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { avbydaveMoved } from './avbydave_moved.mjs';
if (avbydaveMoved()) { console.log('equipment_lab_stable_keys.mjs: Equipment Lab moved to the avbydave repository; nothing to check here.'); process.exit(0); }

const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const keys = JSON.parse(read('equipment-lab/data/stable-keys.json'));
const catalog = JSON.parse(read('equipment-lab/data/catalog.json'));
const splash = read('apps/equipment-lab/src/splash.ts');
const problems = [];
const fail = message => problems.push(message);

assert.equal(keys.schema, 'equipment.lab.stable-keys.v1', 'stable-keys.json schema');

// Disciplines live in the splash source, not the catalog.
const disciplineBlock = splash.match(/export const DISCIPLINES = \[([\s\S]*?)\] as const;/);
if (!disciplineBlock) throw Error('Could not find DISCIPLINES in apps/equipment-lab/src/splash.ts');
const disciplines = [...disciplineBlock[1].matchAll(/\{\s*id:\s*'([^']+)',\s*label:\s*'([^']+)'/g)]
  .map(([, id, label]) => ({ id, label })).filter(item => item.id !== 'all');
const mapBlock = splash.match(/const DISCIPLINE_OF[^=]*=\s*\{([\s\S]*?)\};/);
if (!mapBlock) throw Error('Could not find DISCIPLINE_OF in apps/equipment-lab/src/splash.ts');
const disciplineOf = Object.fromEntries([...mapBlock[1].matchAll(/(\w+):\s*'(\w+)'/g)].map(([, id, d]) => [id, d]));

const unique = (list, what) => { if (new Set(list).size !== list.length) fail('Duplicate ' + what + ' in stable-keys.json'); };
unique(keys.collections.map(c => c.key), 'collection key');
unique(keys.disciplines.map(d => d.key), 'discipline key');
unique(keys.entries.map(e => e.id), 'entry id');

// A listed name survives if it is still current, or if an alias of it is current.
function checkNames(listed, current, what) {
  const live = new Set(current);
  const covered = new Set();
  for (const item of listed) {
    const names = [item.name, ...(item.aliases || [])];
    const hits = names.filter(name => live.has(name));
    if (!hits.length) fail(what + ' "' + item.name + '" (key ' + item.key + ') is gone and has no alias that is still in use');
    hits.forEach(name => covered.add(name));
  }
  for (const name of live) if (!covered.has(name)) fail(what + ' "' + name + '" is new; add it to stable-keys.json with a stable key');
}

const entries = catalog.entries;
const ids = new Set(entries.map(entry => entry.inventoryId));
checkNames(keys.collections, [...new Set(entries.map(entry => entry.collection))], 'Collection');
checkNames(keys.disciplines, disciplines.map(item => item.label), 'Discipline');

const listedIds = new Map();
for (const item of keys.entries) {
  const names = [item.id, ...(item.aliases || [])];
  if (!names.some(id => ids.has(id))) fail('Entry id ' + item.id + ' is gone and has no alias that is still in the catalog');
  for (const id of names) if (ids.has(id)) listedIds.set(id, item);
}
for (const id of ids) if (!listedIds.has(id)) fail('Entry id ' + id + ' is new; add it to stable-keys.json');

// Each entry keeps the collection and discipline its stable key records.
const collectionByName = new Map();
for (const c of keys.collections) for (const name of [c.name, ...(c.aliases || [])]) collectionByName.set(name, c.key);
const disciplineIdByLabel = new Map();
for (const d of keys.disciplines) for (const name of [d.name, ...(d.aliases || [])]) disciplineIdByLabel.set(name, d.key);
const liveDisciplineKey = new Map(disciplines.map(item => [item.id, disciplineIdByLabel.get(item.label)]));

const projection = keys.projectionTag;
for (const entry of entries) {
  const item = listedIds.get(entry.inventoryId);
  if (!item) continue;
  if (collectionByName.get(entry.collection) !== item.collection) fail(entry.inventoryId + ' moved collection (' + entry.collection + '); update stable-keys.json on purpose');
  const live = disciplineOf[entry.inventoryId] || 'camera';
  if (liveDisciplineKey.get(live) !== item.discipline) fail(entry.inventoryId + ' changed discipline (' + live + '); update stable-keys.json on purpose');
  const isProjector = /\bprojectors?\b/i.test(entry.role) || collectionByName.get(entry.collection) === projection.key;
  if (isProjector) {
    if (collectionByName.get(entry.collection) !== projection.key) fail('Projector ' + entry.inventoryId + ' is not in the ' + projection.label + ' collection');
    if (!(item.tags || []).includes(projection.label)) fail('Projector ' + entry.inventoryId + ' has no ' + projection.label + ' tag in stable-keys.json');
  }
}
if (!keys.collections.some(c => c.key === projection.key)) fail('Projection collection key is missing from stable-keys.json');

if (problems.length) {
  console.error('Equipment Lab stable keys failed:\n- ' + problems.join('\n- '));
  process.exit(1);
}
const projectors = entries.filter(entry => (listedIds.get(entry.inventoryId)?.tags || []).includes(projection.label)).map(entry => entry.inventoryId);
console.log('Equipment Lab stable keys: ' + keys.collections.length + ' collections, ' + keys.disciplines.length + ' disciplines, ' + keys.entries.length + ' entry ids; ' + projection.label + ' tag on ' + projectors.join(', '));
