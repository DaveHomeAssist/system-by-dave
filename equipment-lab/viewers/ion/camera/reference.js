import * as T from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/addons/loaders/GLTFLoader.js';
import {BASE_Y,HEAD_IDS,REFERENCE_REVISION,headNodes,disposeTree} from './cartoni-contract.js';

export const MANIFEST_URL = new URL('./assets/cartoni.maxima30.reference/cartoni.maxima30.manifest.json',import.meta.url).href;
export const ADAPTER_REVISION = '1.0.0';
export const sha256 = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');

function assert(value,message){if(!value)throw new Error(message);}
export function validateDefinition(value) {
  assert(value?.schema==='equipment.reference.v1'&&value.revision===REFERENCE_REVISION,'Unsupported reference schema or revision');
  assert(value.assetId==='C02'&&value.native?.definition?.equipment_id==='fujinon66-cartoni30-rig','Wrong reference equipment');
  assert(value.native.definition.revision==='1.2.0','Stale native definition');
  assert(value.native.definition.camera?.geometry==='generic'&&value.native.definition.camera?.model==='unknown','Camera context must remain generic');
  const ids=value.native.components?.map(c=>c.id);
  assert(ids?.length===HEAD_IDS.length&&new Set(ids).size===HEAD_IDS.length&&HEAD_IDS.every(id=>ids.includes(id)),'Unknown or missing reference control');
  assert(value.frame?.units==='m'&&value.frame.up==='+Y'&&value.frame.front==='+Z'&&value.frame.origin==='head base contact plane on pan axis','Unsupported reference frame');
  assert(Object.keys(value.componentMap||{}).length===HEAD_IDS.length&&HEAD_IDS.every(id=>value.componentMap[id]===id),'Invalid component map');
  // Keep unknown fields intact for a compatible revision; never rebuild a whitelisted copy.
  return value;
}

function glbDocument(bytes) {
  const view=new DataView(bytes);
  assert(bytes.byteLength>=20&&view.getUint32(0,true)===0x46546c67&&view.getUint32(4,true)===2&&view.getUint32(8,true)===bytes.byteLength,'Invalid GLB header');
  const length=view.getUint32(12,true);
  assert(view.getUint32(16,true)===0x4e4f534a&&length+20<=bytes.byteLength,'Invalid GLB JSON');
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
  assert(!(doc.buffers||[]).some(b=>b.uri)&&!(doc.images||[]).some(i=>i.uri),'Reference must embed all resources');
  assert(!doc.animations?.length&&!doc.skins?.length,'Unexpected animated or skinned reference');
  return doc;
}

export async function parseReference(bytes,definition) {
  validateDefinition(definition);glbDocument(bytes);
  const result=await new GLTFLoader().parseAsync(bytes,'');
  try {
    const portable=result.scene.children[0];
    if(portable)headNodes(portable);
    assert(result.scene.children.length===1&&portable?.name==='maxima30.root','Invalid portable root');
    assert(portable.position.length()===0&&portable.quaternion.angleTo(new T.Quaternion())<1e-8&&portable.scale.equals(new T.Vector3(1,1,1)),'Portable root is not identity');
    assert(portable.userData.referenceRevision===REFERENCE_REVISION,'Stale GLB revision');
    headNodes(portable);
    portable.traverse(n=>{if(n.isMesh){assert(n.geometry.attributes.position&&n.geometry.attributes.normal,'Missing geometry attributes');for(const attr of Object.values(n.geometry.attributes))for(const number of attr.array)assert(Number.isFinite(number),'Non-finite geometry');}});
    const native=new T.Group();native.name='maxima30.consumerFrame';native.rotation.y=Math.PI;native.position.y=BASE_Y;
    native.add(portable);native.updateMatrixWorld(true);
    return {root:native,definition,adapterRevision:ADAPTER_REVISION};
  } catch(error) {disposeTree(result.scene);throw error;}
}

export async function loadReference(url=MANIFEST_URL,{signal}={}) {
  const base=new URL(url,location.href);
  assert(base.origin===location.origin,'Reference must come from this site');
  async function get(url){const response=await fetch(url,{signal,cache:'no-cache'});if(!response.ok)throw new Error(`Reference unavailable (${response.status})`);return response;}
  const manifest=await (await get(base)).json();
  assert(manifest.schema==='equipment.reference.manifest.v1'&&manifest.revision===REFERENCE_REVISION&&manifest.assetId==='C02','Unsupported reference manifest');
  async function checked(key) {
    const file=manifest.files?.[key];
    assert(file&&/^[a-z0-9.]+$/.test(file.name)&&/^[a-f0-9]{64}$/.test(file.sha256),'Invalid reference file record');
    const data=await (await get(new URL(file.name,base))).arrayBuffer();
    assert(data.byteLength===file.bytes&&await sha256(data)===file.sha256,`Reference integrity check failed: ${key}`);return data;
  }
  const [bytes,json]=await Promise.all([checked('model'),checked('definition')]);
  const parsed=await parseReference(bytes,JSON.parse(new TextDecoder().decode(json)));
  return {...parsed,manifest};
}
