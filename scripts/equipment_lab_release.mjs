import { readFileSync, writeFileSync, existsSync, mkdirSync, lstatSync, readdirSync, copyFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { resolve, dirname, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { avbydaveMoved } from './avbydave_moved.mjs';
if (avbydaveMoved()) { console.log('equipment_lab_release.mjs: Equipment Lab moved to the avbydave repository; nothing to check here.'); process.exit(0); }
const root = resolve(import.meta.dirname, '..'), target = resolve(root, 'equipment-lab/data');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const safe = (base, path) => { const full = resolve(base,path); if (!full.startsWith(base + sep) || lstatSync(full).isSymbolicLink()) throw Error(`Unsafe release path: ${path}`); return full; };
// The family Dave confirmed stays at 43. Each release names the entries it adds to it, one by one.
const FAMILY = 43, RELEASES = { '1.0.0': [], '1.1.0': ['P01'], '1.2.0': ['P01', 'P02', 'P03'] }, CURRENT = '1.2.0';
function verify(base, revisions = [CURRENT]) {
  const manifest = read(resolve(base,'manifest.json')); if (manifest.schema !== 'equipment.lab.release.v1' || !revisions.includes(manifest.revision)) throw Error('Unsupported Equipment Lab release');
  for (const [name, record] of Object.entries(manifest.files)) { const bytes = readFileSync(safe(base,name)); if (bytes.length !== record.bytes || hash(bytes) !== record.sha256) throw Error(`Equipment Lab integrity mismatch: ${name}`); }
  const catalog = read(resolve(base,manifest.catalog)), additions = RELEASES[manifest.revision], ids = catalog.entries.map(row => row.inventoryId);
  if (catalog.schema !== 'equipment.lab.catalog.v1' || new Set(ids).size !== ids.length || ids.filter(id => !additions.includes(id)).length !== FAMILY) throw Error('Equipment Lab catalog must preserve 43 unique family entries');
  if (ids.length !== FAMILY + additions.length || !additions.every(id => ids.includes(id))) throw Error('Equipment Lab catalog additions do not match its release');
  const camera = catalog.entries.find(row => row.inventoryId === 'C03'); if (camera.identity.model !== 'unknown' || camera.identity.geometry !== 'generic') throw Error('Panasonic must remain generic');
  // Every native package the catalog names must be allowlisted and agree with its own manifest.
  const shared = new Map();
  for (const row of catalog.entries.filter(row => row.representation.kind === 'glb')) {
    const name = row.representation.base + row.representation.manifest, record = manifest.files[name]; if (!record) throw Error(`Equipment Lab package is not allowlisted: ${row.inventoryId}`);
    const pack = read(safe(base,name));
    if (pack.schema !== 'equipment.reference.manifest.v1') throw Error(`Equipment Lab package identity mismatch: ${row.inventoryId}`);
    const included = Array.isArray(pack.included) ? pack.included : [];
    // One row owns a package whose asset id is that row. Several rows share a package when its manifest lists them and the asset id names the package.
    if (included.length > 1) {
      if (!included.includes(row.inventoryId) || pack.assetId === row.inventoryId) throw Error(`Equipment Lab package identity mismatch: ${row.inventoryId}`);
      if (shared.has(name) && shared.get(name) !== pack.assetId) throw Error(`Equipment Lab package identity mismatch: ${row.inventoryId}`);
      shared.set(name, pack.assetId);
    } else if (pack.assetId !== row.inventoryId) throw Error(`Equipment Lab package identity mismatch: ${row.inventoryId}`);
    for (const file of Object.values(pack.files)) { const listed = manifest.files[row.representation.base + file.name]; if (!listed || listed.bytes !== file.bytes || listed.sha256 !== file.sha256) throw Error(`Equipment Lab package file mismatch: ${row.inventoryId} ${file.name}`); }
  }
  for (const [name, assetId] of shared) {
    const pack = read(safe(base, name));
    const listed = catalog.entries.filter(row => row.representation.kind === 'glb' && row.representation.base + row.representation.manifest === name).map(row => row.inventoryId);
    if (listed.length !== pack.included.length || !pack.included.every(id => listed.includes(id))) throw Error(`Equipment Lab shared package membership mismatch: ${assetId}`);
  }
  return { ...manifest, entries: ids.length, additions };
}
const describe = manifest => `${manifest.entries} catalog entries (${FAMILY} family${manifest.additions.length ? ' + ' + manifest.additions.join(', ') : ''})`;
// This host package contains additions made after the verified owner release.
// Both manifest digests identify immutable Git blobs, independent of checkout depth.
const HOST_SNAPSHOT = '5bed2e8a38723142d412f66391d544a92c2dcb9e';
const HOST_HASH = 'ba915bf2fb05f1a4e5499657a12a44b61e9edfe4eae53a88c287bc429881cea2';
const OWNER_BASE = '7c81bb60335e68ff4d767093a34de32919a21601';
const OWNER_HASH = '3e5ab3636feec73883fcd908843d228c8ace1ea947a64c8196d43808b41fa541';
function hostReceipt(manifest) {
  const original = readFileSync(resolve(root,'scripts/fixtures/equipment-lab/upstream-1.2.0-manifest.json'));
  const currentHash = hash(readFileSync(resolve(target,'manifest.json')));
  if (hash(original) !== OWNER_HASH || currentHash !== HOST_HASH) throw Error('Equipment Lab historical manifest changed');
  const baseline = JSON.parse(original).files;
  const names = Object.keys(baseline);
  if (names.some(name => !manifest.files[name])) throw Error('Equipment Lab upstream file is missing from the host snapshot');
  const identical = names.filter(name => isDeepStrictEqual(baseline[name],manifest.files[name])).length;
  const count = Object.keys(manifest.files).length;
  return {
    schema:'equipment.lab.consumer.v2', repository:'DaveHomeAssist/system-by-dave', commit:HOST_SNAPSHOT,
    manifestPath:'equipment-lab/data/manifest.json', manifestHash:currentHash, files:count,
    upstream:{repository:'DaveHomeAssist/equipment-lab',commit:OWNER_BASE,manifestPath:'release/manifest.json',
      manifestHash:OWNER_HASH,files:names.length,identicalFiles:identical,modifiedFiles:names.length-identical,hostAddedFiles:count-names.length}
  };
}
if (process.argv.includes('--check')) {
  const classRoot = resolve(root, 'apps/equipment-lab/classes');
  const classPin = read(resolve(classRoot, 'source.json'));
  if (classPin.repository !== 'DaveHomeAssist/equipment-lab' || !/^[a-f0-9]{40}$/.test(classPin.commit) || classPin.path !== 'release/equipment-classes.v1.json') throw Error('Equipment class source mismatch');
  const classFile = resolve(classRoot, 'equipment-classes.v1.json');
  if (hash(readFileSync(classFile)) !== classPin.sha256) throw Error('Equipment class data changed since its source pin');
  const classes = read(classFile), inventory = new Set(read(resolve(target, 'catalog.json')).entries.map(row => row.inventoryId));
  if (classes.schema !== 'equipment.lab.classes.v1' || !classes.classes.every(entry => entry.examples.every(id => inventory.has(id)))) throw Error('Equipment class example missing from host catalog');
  const manifest = verify(target), provenance = read(resolve(target,'source_provenance.json'));
  const currentHash = hash(readFileSync(resolve(target,'manifest.json')));
  if (currentHash === HOST_HASH && (provenance.schema === 'equipment.lab.consumer.v2' || provenance.commit === OWNER_BASE)) {
    if (!isDeepStrictEqual(provenance,hostReceipt(manifest))) throw Error('Equipment Lab mixed-source receipt mismatch');
  } else if (provenance.schema !== 'equipment.lab.consumer.v1' || provenance.repository !== 'DaveHomeAssist/equipment-lab' ||
      !/^[a-f0-9]{40}$/.test(provenance.commit) || provenance.files !== Object.keys(manifest.files).length || provenance.manifestHash !== currentHash) {
    throw Error('Equipment Lab provenance mismatch');
  }
  console.log(`Equipment Lab: ${describe(manifest)}, ${Object.keys(manifest.files).length} pinned files, generic Panasonic`);
} else if (process.argv.includes('--reconcile-host-receipt')) {
  const receipt = hostReceipt(verify(target));
  writeFileSync(resolve(target,'source_provenance.json'),JSON.stringify(receipt,null,2)+'\n');
} else {
  const arg = process.argv.indexOf('--source'); if (arg < 0 || !process.argv[arg+1]) throw Error('Use --source with the clean Equipment Lab checkout');
  const source = resolve(process.argv[arg+1]); const git = (...args) => execFileSync('git',['-C',source,...args],{encoding:'utf8'}).trim();
  if (git('status','--porcelain','--untracked-files=normal')) throw Error('Equipment Lab source must be clean and committed');
  const release = resolve(source,'release'), manifest = verify(release), commit = git('rev-parse','HEAD');
  // The copy already here may be any release this host has known; the incoming one must be the current release.
  const previous = existsSync(resolve(target,'manifest.json')) ? verify(target, Object.keys(RELEASES)) : {files:{}};
  const walk = (dir, prefix='') => existsSync(dir) ? readdirSync(dir,{withFileTypes:true}).flatMap(entry => entry.isDirectory() ? walk(resolve(dir,entry.name), prefix+entry.name+'/') : [prefix+entry.name]) : [];
  // index.html is the host-owned return route for the original checklist backlink.
  for (const name of walk(target)) if (!previous.files[name] && !['manifest.json','source_provenance.json','index.html'].includes(name)) throw Error(`Unmanaged consumer file: ${name}`);
  for (const name of Object.keys(previous.files)) if (!manifest.files[name]) throw Error(`Removal needs explicit migration: ${name}`);
  for (const name of [...Object.keys(manifest.files),'manifest.json']) { const file=safe(release,name), out=resolve(target,name); mkdirSync(dirname(out),{recursive:true}); copyFileSync(file,out); }
  writeFileSync(resolve(target,'source_provenance.json'),JSON.stringify({schema:'equipment.lab.consumer.v1',repository:'DaveHomeAssist/equipment-lab',commit,manifestHash:hash(readFileSync(resolve(release,'manifest.json'))),files:Object.keys(manifest.files).length},null,2)+'\n');
  console.log(`Imported Equipment Lab ${commit}: ${describe(manifest)}`);
}
