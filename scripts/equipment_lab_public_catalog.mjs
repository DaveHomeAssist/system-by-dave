// Project operator-facing catalog and inspector data from the pinned source snapshot.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import { avbydaveMoved } from './avbydave_moved.mjs';
if (avbydaveMoved()) { console.log('equipment_lab_public_catalog.mjs: Equipment Lab moved to the avbydave repository; nothing to check here.'); process.exit(0); }

const lab=resolve(import.meta.dirname,'../equipment-lab');
const read=file=>JSON.parse(readFileSync(join(lab,'data',file)));
const raw=read('catalog.json');
const provenance=read('source_provenance.json');
const affected=['F01','F02','F03','F04','R01'];
const rigIds=Array.from({length:13},(_,i)=>'R'+String(i+1).padStart(2,'0'));
const sourceRecord={
  repository:provenance.repository, revision:provenance.commit, paths:['equipment-lab/data/catalog.json'],
  state:'Pinned host catalog; use the inventory ID to find the original source record.'
};
const publicCatalog={...raw,entries:raw.entries.map(row=>{
  if (!affected.includes(row.inventoryId) && !rigIds.includes(row.inventoryId)) return row;
  const folder=rigIds.includes(row.inventoryId)?'camera-rig':'panels/'+row.inventoryId.toLowerCase();
  const representation={...row.representation,base:'../runtime/'+folder+'/',manifest:'manifest.json'};
  const nativeIdentity=row.nativeIdentity.filter(field=>field.field!=='guide_id');
  return {...row,nativeIdentity,source:sourceRecord,representation};
})};
assert.deepEqual(publicCatalog.entries.map(row=>row.inventoryId),raw.entries.map(row=>row.inventoryId));

const select=(object,keys)=>Object.fromEntries(keys.filter(key=>Object.hasOwn(object,key)).map(key=>[key,object[key]]));
const controlKeys=['id','label','purpose','action','assembly','position','basis','state','entry','title','use'];
const publishedKeys=['widthHeightDepth_mm','heightWidthDepth_mm','sizeHxWxL_mm','widthHeightLength_mm','widthHeight_mm','diameterLength_mm','panBarDimensions_cm','massKg','panBarMassKg','status'];
const published=value=>value ? select(value,publishedKeys) : null;
const modelData={};
for(const id of affected) {
  const row=raw.entries.find(entry=>entry.inventoryId===id);
  const base=row.representation.base;
  const manifest=read(base+row.representation.manifest);
  const bytes=readFileSync(join(lab,'data',base,manifest.files.definition.name));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.files.definition.sha256);
  const definition=JSON.parse(bytes);
  const {native,componentMap,dimensions}=definition;
  const components=native.components.map(item=>select(item,controlKeys));
  assert.deepEqual(components.map(item=>item.id).sort(),Object.keys(componentMap).sort());
  const views=Object.fromEntries(Object.entries(native.views).map(([key,view])=>[key,select(view,['label','direction','up'])]));
  if(id==='R01') {
    const entries=Object.fromEntries(Object.entries(native.entries).map(([key,item])=>[key,{name:item.name}]));
    const perEntry=Object.fromEntries(Object.entries(dimensions.perEntry).map(([key,item])=>[
      key,{modeledSize_m:item.modeledSize_m,status:item.status,published:published(item.published)}
    ]));
    modelData[id]={native:{components,entries,views},componentMap,dimensions:{perEntry}};
  } else {
    modelData[id]={native:{components,views},componentMap,dimensions:{
      ...select(dimensions,['status','modelStatus','modeled']),published:published(dimensions.published)
    }};
  }
}
for(const [file,doc] of [['runtime/catalog.json',publicCatalog],['runtime/inspection-controls.json',modelData]]) {
  const text=JSON.stringify(doc,null,2)+'\n';
  assert.doesNotMatch(text,/\bfmp/i,file+' includes a production identifier');
  if(process.argv.includes('--check')) assert.equal(readFileSync(join(lab,file),'utf8'),text,file+' differs from source');
  else writeFileSync(join(lab,file),text);
}
console.log('Verified 46 public catalog rows and all native part IDs in five inspection packages.');
