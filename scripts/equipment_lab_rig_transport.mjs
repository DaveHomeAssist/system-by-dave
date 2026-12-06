// Build the host viewer's inspection payload from the recorded, immutable native package.
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve(import.meta.dirname,'..','equipment-lab');
const native=join(root,'data/models/fmp.camerarig.inspection');
const target=join(root,'runtime/camera-rig');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=value=>Buffer.from(JSON.stringify(value,null,2)+'\n');
const info=(name,bytes)=>({name,bytes:bytes.length,sha256:hash(bytes)});
const original=JSON.parse(readFileSync(join(native,'fmp.camerarig.manifest.json')));
const readNative=key=>{
  const record=original.files[key];
  assert.match(record.name,/^[a-z0-9.]+$/);
  const bytes=readFileSync(join(native,record.name));
  assert.equal(hash(bytes),record.sha256);
  assert.equal(bytes.length,record.bytes);
  return bytes;
};
const model=readNative('model');
const definition=JSON.parse(readNative('definition'));
assert.equal(hash(model),'0fd925a440181e93ed347a39068704468579b5fc4826438930d3fd225ef4914f');
assert.equal(original.files.definition.sha256,'e4b3dc73873e704abac679a42aa19b330321dff8a34b9739e8290ccc532850af');
assert.equal(original.assetId,definition.assetId);
assert.deepEqual(original.included,Array.from({length:13},(_,i)=>'R'+String(i+1).padStart(2,'0')));
assert.equal(definition.textures.length,105);
assert.equal(Object.keys(definition.componentMap).length,112);
const runtime=json(Object.fromEntries(['schema','revision','assetId','representation','frame','componentMap','textures'].map(key=>[key,definition[key]])));
const receipt=json({
  schema:original.schema,revision:original.revision,assetId:original.assetId,representation:original.representation,
  included:original.included,files:{model:info('model.glb',model),definition:info('definition.json',runtime)},
  source:{repository:'DaveHomeAssist/system-by-dave',commit:'5bed2e8a38723142d412f66391d544a92c2dcb9e',
    definitionSha256:original.files.definition.sha256,qualification:original.consumer}
});
const check=process.argv.includes('--check');
if (!check) mkdirSync(target,{recursive:true});
for(const [name,bytes] of [['model.glb',model],['definition.json',runtime],['manifest.json',receipt]]) {
  const file=join(target,name);
  if(check) assert.ok(bytes.equals(readFileSync(file)), 'Camera rig runtime differs: '+name);
  else writeFileSync(file,bytes);
}
console.log('Verified 13 inventory entries, 112 native part IDs and the original rig geometry digest.');
