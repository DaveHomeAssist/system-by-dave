// Build operator inspection packages from the immutable native release.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import { avbydaveMoved } from './avbydave_moved.mjs';
if (avbydaveMoved()) { console.log('equipment_lab_rig_transport.mjs: Equipment Lab moved to the avbydave repository; nothing to check here.'); process.exit(0); }

const root=resolve(import.meta.dirname,'../equipment-lab');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=value=>Buffer.from(JSON.stringify(value,null,2)+'\n');
const info=(name,bytes)=>({name,bytes:bytes.length,sha256:hash(bytes)});
const archiveBytes=readFileSync(join(root,'data/manifest.json'));
assert.equal(hash(archiveBytes),'ba915bf2fb05f1a4e5499657a12a44b61e9edfe4eae53a88c287bc429881cea2');
const archive=JSON.parse(archiveBytes);
function readArchived(file) {
  const bytes=readFileSync(join(root,'data',file));
  const record=archive.files[file];
  assert.equal(hash(bytes),record.sha256,file);
  assert.equal(bytes.length,record.bytes,file);
  return bytes;
}
const catalog=JSON.parse(readArchived('catalog.json'));
const expectations={F01:[227,149],F02:[138,33],F03:[22,15],F04:[60,71],R01:[112,105]};
const check=process.argv.includes('--check');
for (const [id,[parts,textureCount]] of Object.entries(expectations)) {
  const {base,manifest}=catalog.entries.find(row=>row.inventoryId===id).representation;
  const native=JSON.parse(readArchived(base+manifest));
  const readNative=key=>{
    const record=native.files[key];
    assert.match(record.name,/^[a-z0-9.]+$/);
    const bytes=readArchived(base+record.name);
    assert.deepEqual(info(record.name,bytes),record);
    return bytes;
  };
  const model=readNative('model');
  const definition=JSON.parse(readNative('definition'));
  assert.equal(native.assetId,definition.assetId);
  const rig=id==='R01';
  assert.deepEqual(native.included,rig?Array.from({length:13},(_,i)=>'R'+String(i+1).padStart(2,'0')):[id]);
  assert.equal(Object.keys(definition.componentMap).length,parts);
  assert.equal(definition.textures.length,textureCount);
  const runtime=json(Object.fromEntries(['schema','revision','assetId','representation','frame','componentMap','textures'].map(key=>[key,definition[key]])));
  const receipt=json({
    schema:native.schema,revision:native.revision,assetId:native.assetId,representation:native.representation,
    included:native.included,files:{model:info('model.glb',model),definition:info('definition.json',runtime)},
    source:{repository:'DaveHomeAssist/system-by-dave',commit:'5bed2e8a38723142d412f66391d544a92c2dcb9e',
      definitionSha256:native.files.definition.sha256,qualification:native.consumer}
  });
  const target=join(root,'runtime',rig?'camera-rig':'panels/'+id.toLowerCase());
  if(!check) mkdirSync(target,{recursive:true});
  assert.equal(model.toString('ascii',0,4),'glTF');
  assert.equal(model.toString('ascii',16,20),'JSON');
  assert.doesNotMatch(model.toString('utf8',20,20+model.readUInt32LE(12)),/\bfmp/i);
  for(const [name,bytes] of [['model.glb',model],['definition.json',runtime],['manifest.json',receipt]]) {
    if(name.endsWith('.json')) assert.doesNotMatch(bytes.toString(),/\bfmp/i);
    const file=join(target,name);
    if(check) assert.ok(bytes.equals(readFileSync(file)),id+' runtime differs: '+name);
    else writeFileSync(file,bytes);
  }
}
console.log('Verified five inspection packages covering 17 inventory entries, 559 native part IDs and 373 textures.');
