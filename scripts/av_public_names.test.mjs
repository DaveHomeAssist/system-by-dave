import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publicNameProblems } from './av_public_names.mjs';

test('staged text and filenames identify their offending asset', t => {
  const root = mkdtempSync(join(tmpdir(), 'av-names-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'rehearsal-capture'));
  const viewer = join(root, 'rehearsal-capture/index.html');
  const reader = "carry('rehearsal-capture.theme.v1', 'wst.frozen.theme.v1')";
  writeFileSync(viewer, reader);
  writeFileSync(join(root, 'guide.txt'), 'IATSE Local 8. If the image looks frozen, check the source.');
  assert.deepEqual(publicNameProblems(root), []);
  writeFileSync(viewer, reader + "\n<h1>wst.frozen.theme.v1</h1>");
  writeFileSync(join(root, 'cached.js'), 'Wall kit from Freedom Mortgage Pavilion');
  writeFileSync(join(root, 'walnut-street-theatre.png'), '');
  assert.deepEqual(publicNameProblems(root).map(message => message.split(':')[0]).sort(),
    ['cached.js', 'rehearsal-capture/index.html', 'walnut-street-theatre.png']);
});

test('a generated gear sheet identifies the public file leaking the old producer name', t => {
  const root = mkdtempSync(join(tmpdir(), 'av-gear-names-'));
  t.after(() => rmSync(root,{recursive:true,force:true}));
  writeFileSync(join(root,'equipment.json'),JSON.stringify({by:'scripts/build_gear_from_fmp.js'}));
  assert.deepEqual(publicNameProblems(root),['equipment.json: internal gear generator in published output']);
  writeFileSync(join(root,'equipment.json'),JSON.stringify({by:'scripts/build_gear_reference.js'}));
  assert.deepEqual(publicNameProblems(root),[]);
});

test('a venue-coded camera path cannot reenter the public offline list or the runtime receipt', t=>{
  const root=mkdtempSync(join(tmpdir(),'av-runtime-names-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(root,'js'),{recursive:true});
  mkdirSync(join(root,'equipment-lab/runtime/camera-rig'),{recursive:true});
  for(const file of ['js/sbd-registry.js','equipment-lab/runtime/camera-rig/manifest.json']) {
    writeFileSync(join(root,file),'models/fmp.camerarig.inspection/');
  }
  assert.equal(publicNameProblems(root).length,2);
});

test('both compiled catalog applications reject an internal source identifier', t=>{
  const root=mkdtempSync(join(tmpdir(),'av-catalog-names-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  for(const folder of ['equipment-lab/assets','av/assets']) mkdirSync(join(root,folder),{recursive:true});
  for(const file of ['equipment-lab/assets/equipment-lab.js','av/assets/av-suite.js']) writeFileSync(join(root,file),'{"source_ids":["fmpP240Catalog"]}');
  assert.equal(publicNameProblems(root).length,2);
});

test('retired preview names fail staging even when the image is binary', t=>{
  const root=mkdtempSync(join(tmpdir(),'av-preview-names-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(root,'equipment-lab/previews'),{recursive:true});
  writeFileSync(join(root,'equipment-lab/previews/fmp-rig.jpg'),Buffer.from([255,216,255]));
  assert.equal(publicNameProblems(root).length,1);
});

test('an archive exception follows the pinned path and bytes, including binary model assets', { skip: !existsSync(new URL('../equipment-lab/data/catalog.json', import.meta.url)) && 'Equipment Lab moved to the avbydave repository' }, t=>{
  const root=mkdtempSync(join(tmpdir(),'av-archive-names-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const data=join(root,'equipment-lab/data');
  mkdirSync(data,{recursive:true});
  const name='catalog.json';
  const original=readFileSync(new URL('../equipment-lab/data/'+name,import.meta.url));
  writeFileSync(join(data,name),original);
  assert.deepEqual(publicNameProblems(root),[]);
  writeFileSync(join(data,name),Buffer.concat([original,Buffer.from(' ')]));
  writeFileSync(join(data,'duplicate.json'),original);
  writeFileSync(join(data,'new_fmp.glb'),new Uint8Array([0]));
  assert.deepEqual(publicNameProblems(root).map(message=>message.split(':')[0]).sort(),[
    'equipment-lab/data/catalog.json','equipment-lab/data/duplicate.json','equipment-lab/data/new_fmp.glb'
  ]);
});
