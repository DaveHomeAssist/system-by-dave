import * as T from '../vendor/three.module.js';

export const HEAD_IDS = Object.freeze(['head.plate','head.slideLock','head.tiltDrag','head.panLock','head.panDrag','head.tiltLock','head.horizontalLock','head.counterbalance','head.display','head.bubble']);
export const REFERENCE_REVISION = '1.0.0';
export const BASE_Y = -.205;
export const EXPORT_OPTIONS = Object.freeze({binary:true,trs:true,onlyVisible:false,maxTextureSize:Infinity,animations:[],includeCustomExtensions:false});

// Called before context equipment is attached. No new semantic control IDs are created.
export function nameHead(root) {
  const counts = new Map();
  function visit(node, owner='C02') {
    owner = node.userData.componentId || owner;
    const role = node.isMesh ? (node.userData.label ? 'label' : node.geometry.type.replace('Geometry','').toLowerCase()) : 'structure';
    const prefix = owner === 'C02' ? 'maxima30' : owner;
    const key = `${prefix}.${role}`, index = (counts.get(key)||0)+1; counts.set(key,index);
    node.name ||= `${key}.${String(index).padStart(3,'0')}`;
    Object.assign(node.userData,{assetId:'C02',ownerId:owner,role,nodeName:node.name,neutral:{p:node.position.toArray(),q:node.quaternion.toArray(),s:node.scale.toArray()}});
    if(node.isMesh) {
      node.geometry.name = `${node.name}.geometry`;
      Object.assign(node.userData,{geometryName:node.geometry.name,sourceGeometryType:node.geometry.type,surfacePolicy:node.userData.label?'intentional open decal plane':'closed rigid solid',uvPolicy:node.userData.label?'unique label UV':'primitive UV; overlaps intentional; no bake',castShadow:node.castShadow,receiveShadow:node.receiveShadow});
      node.material.name = `maxima30.material.${node.name}`;
      node.material.userData = {role:node.userData.label?'unlit label':'physical surface',depthWrite:node.material.depthWrite,polygonOffset:node.material.polygonOffset,polygonOffsetFactor:node.material.polygonOffsetFactor};
      if(node.material.map) {
        node.material.map.name = `maxima30.texture.${node.name}.color`;
        node.material.map.userData = {usage:'color',colorSpace:'sRGB',generator:'camera/model.js',width:node.material.map.image.width,height:node.material.map.image.height};
        node.userData.textureName=node.material.map.name;
      }
    }
    node.children.forEach(child=>visit(child,owner));
  }
  visit(root);
}

export function disposeTree(root) {
  const geometries=new Set(),materials=new Set(),textures=new Set(),images=new Set();
  root.traverse(node=>{if(node.geometry)geometries.add(node.geometry);for(const mat of [node.material].flat().filter(Boolean)){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
  textures.forEach(t=>{t.dispose();if(t.image?.close)images.add(t.image);});images.forEach(i=>i.close());
  root.removeFromParent();
}

export function exportHead(nativeRoot) {
  function copy(node) {
    if(node.userData.assetId!=='C02')return null;
    const clone=node.clone(false),neutral=node.userData.neutral;
    if(neutral){clone.position.fromArray(neutral.p);clone.quaternion.fromArray(neutral.q);clone.scale.fromArray(neutral.s);}
    clone.visible=true;
    if(node.isMesh){clone.geometry=node.geometry.clone();clone.material=node.material.clone();clone.material.emissive?.setHex(0);if(node.material.map)clone.material.map=node.material.map.clone();}
    node.children.forEach(child=>{const c=copy(child);if(c)clone.add(c);});return clone;
  }
  const root=new T.Group();root.name='maxima30.root';
  root.userData={nodeName:'maxima30.root',assetId:'C02',representation:'inspection',referenceRevision:REFERENCE_REVISION,units:'m',up:'+Y',front:'+Z',origin:'head base contact plane on pan axis'};
  const frame=new T.Group();frame.name='maxima30.nativeFrame';frame.rotation.y=Math.PI;frame.position.y=-BASE_Y;
  frame.userData={nodeName:'maxima30.nativeFrame',role:'native to portable frame',assetId:'C02'};frame.add(copy(nativeRoot));root.add(frame);root.updateMatrixWorld(true);
  return root;
}

export function headNodes(root) {
  const components=new Map(),names=new Map();
  root.traverse(n=>{
    if(n.userData.nodeName)n.name=n.userData.nodeName;
    if(names.has(n.name))throw new Error(`Duplicate reference node: ${n.name}`);
    names.set(n.name,n);
    if(n.userData.neutral){for(const [field,length] of [['p',3],['q',4],['s',3]]){const values=n.userData.neutral[field];if(!Array.isArray(values)||values.length!==length||!values.every(Number.isFinite))throw new Error('Invalid neutral transform');}}
    for(const value of [...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray()])if(!Number.isFinite(value))throw new Error('Invalid reference transform');
    const id=n.userData.componentId;
    if(id){if(!HEAD_IDS.includes(id)||components.has(id)||!n.userData.neutral)throw new Error(`Invalid reference control: ${id}`);components.set(id,n);}
    if(n.isMesh){
      if(n.userData.assetId!=='C02'||!(n.userData.ownerId==='C02'||HEAD_IDS.includes(n.userData.ownerId)))throw new Error('Unowned reference surface');
      n.geometry.name=n.userData.geometryName;
      n.castShadow=n.userData.castShadow;n.receiveShadow=n.userData.receiveShadow;
      Object.assign(n.material,{depthWrite:n.material.userData.depthWrite??true,polygonOffset:n.material.userData.polygonOffset??false,polygonOffsetFactor:n.material.userData.polygonOffsetFactor??0});
      if(n.material.map){n.material.map.name=n.userData.textureName;n.material.map.anisotropy=n.userData.labelGenerator?.kind==='graphic'?4:1;}
    }
  });
  if(components.size!==HEAD_IDS.length)throw new Error('Reference control set is incomplete');
  for(const name of ['maxima30.fixedStructure','maxima30.panPivot','maxima30.shell','maxima30.tiltPivot','maxima30.tiltStructure','maxima30.payloadMount','head.counterbalance.grip','head.tiltDrag.rotor','head.panDrag.rotor'])if(!names.has(name)||!names.get(name).userData.neutral)throw new Error(`Missing reference joint: ${name}`);
  return {components,names};
}
