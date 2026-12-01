import * as THREE from '../vendor/three.module.js';
import {definition,components,sliders,keys} from './smartfade1248.js';

// An instance owns every mutable material and transform. Root scale is the sole mm→m conversion.
export function buildSmartFade(scene,{meshes,material,label}){
 const root=new THREE.Group();root.name='SmartFade 1248';root.scale.setScalar(definition.scale);scene.add(root);
 const finish=0x807b76,trim=0x99908b,capColor=0x141617,keyColor=0xadb8ac,ink='#e7e2cb';
 function mesh(parent,geometry,color,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,material(color));m.position.set(x,y,z);parent.add(m);return m;}
 function box(parent,w,h,d,x,y,z,color){return mesh(parent,new THREE.BoxGeometry(w,h,d),color,x,y,z);}
 function outline(w,d,r){const s=new THREE.Shape();s.moveTo(-w/2+r,-d/2);s.lineTo(w/2-r,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);s.lineTo(w/2,d/2-r);s.quadraticCurveTo(w/2,d/2,w/2-r,d/2);s.lineTo(-w/2+r,d/2);s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);s.lineTo(-w/2,-d/2+r);s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);return s;}
 function plate(parent,w,d,h,r,y,color){const geo=new THREE.ExtrudeGeometry(outline(w,d,r),{depth:h,bevelEnabled:true,bevelSize:.5,bevelThickness:.4,bevelSegments:3,steps:1,curveSegments:6});geo.rotateX(-Math.PI/2);return mesh(parent,geo,color,0,y,0);}
 function group(id,x=0,y=0,z=0){const g=new THREE.Group();g.name=id;g.userData.id=id;g.position.set(x,y,z);root.add(g);meshes.set(id,g);return g;}
 function text(parent,value,x,y,z,w,h,color=ink){return label(parent,value,x,y,z,w,h,color,2.25,true);}
 // Rounded outer rim, inset fascia and a tapered lower side wall. Not an Ion chassis.
 const lower=plate(root,432,245,37,8,-46,0x343639);
 const pos=lower.geometry.attributes.position;for(let i=0;i<pos.count;i++){const z=pos.getZ(i);if(pos.getY(i)<10)pos.setY(i,pos.getY(i)+Math.max(0,z/122)*13);}pos.needsUpdate=true;lower.geometry.computeVertexNormals();
 plate(root,446,260,5,9,-9,trim);plate(root,426,240,2.5,3,-3,finish);
 // Avoid feet or screw placements that the supplied top photographs do not establish.
 text(root,'SMARTFADE',155,.3,-117,98,9,'#b6b6c7');text(root,'1248',-190,.3,-115,18,7);text(root,'ETC',208,.3,-115,14,7,'#b6b6c7');
 const bezel=group('sf1248.lcd',139,0,-94);box(bezel,119,1,20,0,.5,0,0xb9b5aa);box(bezel,110,1.4,13,0,1.3,0,0x2d302b);box(bezel,107,.4,10.5,0,2.2,0,0xb9b17a);text(bezel,'INSPECTION ONLY',0,2.45,0,91,6,'#303a2c');
 const wheel=group('sf1248.wheel.dataRate',153,0,-49);
 const profile=[[0,1],[20,1],[22,3],[22,7],[21,11],[18,14]].map(([r,y])=>new THREE.Vector2(r,y));
 const face=new THREE.Shape();face.absarc(0,0,18,0,Math.PI*2,false);const hole=new THREE.Path();hole.absarc(-8,-6,6.1,0,Math.PI*2,true);face.holes.push(hole);const faceGeo=new THREE.ShapeGeometry(face,48);faceGeo.rotateX(-Math.PI/2);mesh(wheel,faceGeo,0xc2c1a4,0,14,0);
 const wheelTop=mesh(wheel,new THREE.LatheGeometry(profile,64),0xc2c1a4);wheelTop.material.roughness=.73;
 // A concave offset depression is real geometry; no painted circular spot or raised grip.
 const depression=[];for(let i=0;i<=12;i++){const r=6.1*i/12;depression.push(new THREE.Vector2(r,11+3*(r/6.1)**2));}
 const dish=mesh(wheel,new THREE.LatheGeometry(depression,40),0xa8aa8d,-8,.1,6);dish.material.side=THREE.DoubleSide;
 // Replace the center face locally with the depression rather than imply moving controls or lights.
 text(root,'DATA / RATE',153,.3,-77,45,5);
 const slot=group('sf1248.slot.sd',207,0,-62);box(slot,3,1,33,0,.1,0,0x141817);box(slot,1,.4,29,-.3,.8,0,0x070909);text(root,'SD CARD',207,.3,-84,20,4);
 function key(id,legend,x,z,color=keyColor){const g=group(id,x,0,z);plate(g,14,13,.7,.65,.1,0x3e403b);const rim=plate(g,12.9,11.8,1.7,.7,.8,0x8d9689);rim.material.roughness=.24;rim.material.metalness=.18;const face=plate(g,11.5,10.3,.9,.85,2.6,color);face.material.roughness=.38;const printed=legend.split('\n');printed.forEach((line,i)=>text(g,line,0,4.05,((i-(printed.length-1)/2)*3.4),10.2,printed.length>1?3.2:3.4,'#30352f'));return g;}
 for(const [name,legend,x,z]of keys){const id='sf1248.key.'+name;key(id,legend,x,z,['power','blackout'].includes(name)?0x8b9fb1:keyColor);}
 for(const c of sliders){const [x,,z]=c.camera_target_mm,travel=c.travel;const rail=travel.bottom-travel.top;
  const control=group(c.component_id,x,0,z);control.userData.fader=true;control.userData.startZ=travel.bottom;control.userData.travelMm=rail;
  box(control,2.8,.7,rail+5,0,0,0,0x101314);for(let mark=0;mark<=10;mark++){const mz=travel.bottom-mark/10*rail;box(control,2.4,.15,.35,4,.2,mz-z,0xccc9b5);text(control,String(c.invertedScale?10-mark:mark),8,.3,mz-z,5,3.3);}
  const g=new THREE.Group();g.name=c.component_id+'.cap';g.position.set(0,2,travel.bottom-z);control.add(g);control.userData.movingCap=g;
  // Profile extruded across the cap width, with a saddle and raised end lips.
  const profile=new THREE.Shape();profile.moveTo(-10,0);profile.lineTo(-10,2.1);profile.bezierCurveTo(-10,4.7,-8.8,6.7,-7.3,6.7);profile.bezierCurveTo(-5.8,6.7,-4.6,4.2,0,4.2);profile.bezierCurveTo(4.5,4.2,5.5,7.2,7.5,7.2);profile.bezierCurveTo(9.5,7.2,10,5.2,10,3);profile.lineTo(10,0);profile.closePath();
  const geometry=new THREE.ExtrudeGeometry(profile,{depth:11.4,bevelEnabled:true,bevelSize:.55,bevelThickness:.5,bevelSegments:5,steps:1,curveSegments:14});geometry.rotateY(Math.PI/2);geometry.translate(-5.7,0,0);
  // Photo-derived waist and curved saddle; component measurements remain approximate.
  const vertices=geometry.attributes.position;for(let i=0;i<vertices.count;i++){const waist=1-.12*Math.exp(-Math.pow(vertices.getZ(i)/5,2));vertices.setX(i,vertices.getX(i)*waist);}vertices.needsUpdate=true;geometry.computeVertexNormals();
  const cap=mesh(g,geometry,capColor);cap.material.roughness=.46;
  for(const rz of [-7,-4,4,7]){const rib=plate(g,10.8,.55,.26,.2,0,0x242729);rib.position.y=Math.abs(rz)>5?6.9:5.3;rib.position.z=rz;rib.material.roughness=.5;}
  if(c.physical_slot){const bumpId='sf1248.bump.'+String(c.physical_slot).padStart(2,'0'),target=components[bumpId].camera_target_mm;key(bumpId,String(c.physical_slot),target[0],target[2]);if(c.physical_slot<=12)text(root,String(c.physical_slot+24),x-9,.3,z+33,4.5,2.8);}
 }
 text(root,'A',95,.3,-2,7,6);text(root,'B',122,.3,-2,7,6);text(root,'CROSSFADER',109,.3,105,48,4);text(root,'BUMPS',181,.3,-3,20,4);text(root,'MASTER',207,.3,-3,21,4);text(root,'INDEPENDENTS',194,.3,125,45,4);text(root,'FADERS',68,.3,-31,24,4);text(root,'RECORD',153,.3,-17,25,4);
 const rear=group('sf1248.rear',0,-22,-126);box(rear,400,34,2,0,0,0,0x373a3b);
 const note=text(rear,'REAR LAYOUT UNRESOLVED',0,0,-1.2,160,10);note.rotation.x=0;note.rotation.y=Math.PI;
 root.userData.definition=definition;return root;
}
