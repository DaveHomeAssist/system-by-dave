import * as THREE from './vendor/three.module.js';
import {EQUIPMENT_ID,normalizeViewState} from './panel-contract.js';
import {connectPanel} from './panel-bridge.js';
import {mountNamedViews} from './named-views.js';
import {mountIonGuide} from './ion-guide.js';
import {buildRear} from './rear-io.js';
import {components,grid,right,softKeys,keyId,searchComponents} from './control-catalog.js';
import {SMARTFADE_ID,components as sfComponents,searchSmartFade} from './equipment/smartfade1248.js';
import {buildSmartFade} from './equipment/smartfade1248-model.js';
const launch=new URLSearchParams(location.search||'');
const scopePart=value=>/^[a-zA-Z0-9_-]{1,80}$/.test(value||'')?value:null;
const sfScope=[scopePart(launch.get('workspaceView'))||'default',scopePart(launch.get('panelInstanceId'))||(launch.get('sbdEmbed')==='panel'?'session_'+Math.random().toString(36).slice(2):'standalone')].join(':');

const isSmartFade=launch.get('gear')==='smartfade1248';
const equipmentId=isSmartFade?SMARTFADE_ID:EQUIPMENT_ID;
const initialControl=isSmartFade?'sf1248.fader.01':'ion-about';
const findComponents=isSmartFade?searchSmartFade:searchComponents;
const panelMode=new URLSearchParams(location.search||'').get('sbdEmbed')==='panel';
document.body.classList.toggle('panel-view',panelMode);
let panelBridge={notify(){},dispose(){}};
function stateChanged(){panelBridge.notify();}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let controlGuide=null;
const data=isSmartFade?sfComponents:components;const meshes=new Map();let selected=initialControl,filter='all',assembly=isSmartFade?'smartfade1248':'combined',photo=false,interaction='orbit';const levels={};
function page(name){document.body.classList.toggle('explore-view',name==='explore');$$('.page').forEach(e=>e.classList.toggle('active',e.id===name));$$('nav button').forEach(e=>e.classList.toggle('active',e.dataset.page===name));if(name==='explore')requestAnimationFrame(resize);}
$$('nav button').forEach(b=>b.onclick=()=>page(b.dataset.page));$('#theme').onclick=()=>document.body.classList.toggle('dark');
function syncListSelection(){
 for(const button of $('#components').children){const active=button.dataset.component===selected;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));}
}
function renderList(){
 const items=findComponents($('#search').value,filter);$('#count').textContent=items.length;$('#components').replaceChildren();
 for(const c of items){const b=document.createElement('button');b.className='component';b.dataset.component=c.component_id;b.innerHTML=`${c.label}<small>${isSmartFade?'SMARTFADE':c.parent_id==='wing-2x20'?'WING':'ION'} / ${c.kind.toUpperCase()}</small>`;b.onclick=()=>{select(c.component_id,true);inspector(true);if(isSmartFade){indexPanel(false);$('#selectionFocus').focus?.();}};$('#components').append(b);}
 syncListSelection();$('#clearSearch').hidden=!$('#search').value;
 if(!items.length)$('#components').textContent='No matching controls. Clear search or choose All.';
}
function setFilter(value){filter=value;$$('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===value);b.setAttribute('aria-pressed',String(b.dataset.filter===value));});renderList();}
function select(id,focus=false){if(!data[id])return;selected=id;const c=data[id];$('#selectedName').textContent=c.label;$('#selectedKind').textContent=(isSmartFade?'SMARTFADE':id.startsWith('wing')?'WING':'ION')+' / '+c.kind.toUpperCase();$('#detailTitle').textContent=c.label;$('#detailType').textContent=(isSmartFade?'SMARTFADE':id.startsWith('wing')?'WING':'ION')+' / '+c.kind.toUpperCase();$('#purpose').textContent=c.purpose;$('#action').textContent=c.action;$('#expected').textContent=(isSmartFade?'Expected result: ':'')+c.expected_result;$('#sourceLink').href=c.source;$('#faderUI').hidden=!(c.practice_supported||(isSmartFade&&c.kind==='Fader'));if(isSmartFade){$('#failureCheck').textContent=c.failure_check;$('#impactWarning').textContent=c.warning;$('#slotAssignment').textContent=c.physical_slot?'Physical slot '+c.physical_slot+' / '+c.training_assignment:'Physical control / no training assignment';}$('#accuracy').textContent=[c.evidence,c.hardware_revision,c.geometry_status==='approximate'?'Geometry is approximate.':''].filter(Boolean).join('. ');$('#controlLink').href='#'+encodeURIComponent(id);$('#controlLink').textContent='Link to '+c.label+' ↗';$('#faderLevel').value=levels[id]||0;$('#faderOutput').textContent=(levels[id]||0)+'%';for(const [key,g] of meshes){g.traverse(o=>{if(o.isMesh&&o.material?.emissive)o.material.emissive.setHex(key===id?0x765020:0x000000);});}if(focus&&((assembly==='ion'&&id.startsWith('wing'))||(assembly==='wing'&&id.startsWith('ion'))))setAssembly(id.startsWith('wing')?'wing':'ion');if(photo)updatePhoto();if(focus)focusSelection();updateSelectionOutline();draw();syncListSelection();history.replaceState(null,'','#'+encodeURIComponent(id));controlGuide?.update(id,data);}
$('#search').oninput=renderList;$('#clearSearch').onclick=()=>{$('#search').value='';renderList();$('#search').focus?.();};$$('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
let renderer,scene,camera,ion,wing,smart;let yaw=.08,pitch=1.02,distance=1.55;const target=new THREE.Vector3(0,.02,0);let framePending=false,frameId=0,resizeObserver,sceneReady=false,contextLost=false,disposed=false;
function material(color,metalness=.1){return new THREE.MeshStandardMaterial({color,metalness,roughness:.6});}
function box(parent,w,h,d,x,y,z,color=0x222a2b,id){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));m.position.set(x,y,z);parent.add(m);if(id){m.userData.id=id;meshes.set(id,m);}return m;}
function label(parent,text,x,y,z,w=.035,h=.014,color='#edf0e5',textScale=1,physicalAspect=false){
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
 const words=text.split(' ');let lines=text.length>9&&words.length>1?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[text];
 ctx.font=`600 ${(lines.length>1?67:82)*textScale}px sans-serif`;lines.forEach((l,i)=>ctx.fillText(l,256,128+(i-(lines.length-1)/2)*80,490));
 if(physicalAspect){cv.width=Math.min(1024,Math.max(128,Math.round(256*w/h)));cv.height=256;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';let size=180;ctx.font=`500 ${size}px Arial, sans-serif`;while(ctx.measureText(text).width>cv.width*.94&&size>24){size--;ctx.font=`500 ${size}px Arial, sans-serif`;}ctx.fillText(text,cv.width/2,128);}
 const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer?.capabilities.getMaxAnisotropy()||1;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);parent.add(m);return m;
}
function key(parent,id,text,x,z,w=.018,d=.017,color=0x252c31){
 const g=new THREE.Group();g.userData.id=id;g.position.set(x,.008,z);parent.add(g);
 box(g,w+.002,.001,d+.002,0,-.003,0,0x090d10);
 const shape=new THREE.Shape();shape.moveTo(-w/2,-d/2);shape.lineTo(w/2,-d/2);shape.lineTo(w/2,d/2);shape.lineTo(-w/2,d/2);shape.closePath();
 const geo=new THREE.ExtrudeGeometry(shape,{depth:.005,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.001,bevelThickness:.001});geo.rotateX(-Math.PI/2);
 const cap=new THREE.Mesh(geo,material(color));cap.material.roughness=.48;g.add(cap);if(text)label(g,text,0,.0065,0,w*.91,d*.76);meshes.set(id,g);return g;
}
function cylinder(parent,id,x,z){
 const g=new THREE.Group();g.userData.id=id;g.position.set(x,.014,z);parent.add(g);
 const profile=[[0,-.005],[.017,-.005],[.020,-.002],[.020,.006],[.019,.008],[.017,.006],[.012,.001],[0,.001]].map(([r,y])=>new THREE.Vector2(r,y));
 const dish=new THREE.Mesh(new THREE.LatheGeometry(profile,48),material(0xb7b9b7,.78));dish.material.roughness=.3;g.add(dish);
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.0047,.0058,.007,24),material(0x151b1d,.25));grip.position.set(-.011,.010,.008);g.add(grip);meshes.set(id,g);
}
function panel(parent,w,d){
 const body=box(parent,w,.048,d,0,-.025,0,0x12191c);body.material.roughness=.38;
 for(const x of [-w/2+.006,w/2-.006]){const trim=box(parent,.009,.008,d,x,.002,0,0x8f9888);trim.material.metalness=.7;}
 for(const x of [-w/2+.018,w/2-.018])for(const z of [-d/2+.018,d/2-.018]){const screw=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.001,12),material(0x0d1517));screw.position.set(x,.001,z);parent.add(screw);}
}
function buildIon(){
 ion=new THREE.Group();ion.position.set(-.246,0,0);ion.rotation.x=.16;scene.add(ion);panel(ion,.455,.462);
 // Positions traced from the uploaded ETC dimensioned plan, using its enclosure extents.
 const px=v=>(v-633)/2538,pz=v=>(v-590)/2550;
 const rear=box(ion,.420,.040,.103,0,.016,-.174,0x20292e);rear.material.roughness=.55;
 box(ion,.420,.009,.015,0,.006,-.111,0x333d43);
 buildRear(ion,{box,label,material,meshes});
 label(ion,'ion',-.172,.006,.207,.047,.021,'#bdc4c8');
 for(let i=1;i<=4;i++){const x=px([375,508,646,779][i-1]);cylinder(ion,'ion-encoder-0'+i,x,pz(445));box(ion,.0007,.0003,.028,x,.004,pz(493),0x788da8);}
 box(ion,.227,.004,.039,px(582),.006,pz(566),0x090f16);
 box(ion,.218,.003,.030,px(582),.009,pz(566),0x36586d,'ion-lcd');label(ion,'INTENS     FOCUS     COLOR     BEAM',px(582),.011,pz(566),.206,.008,'#c0d9dd');
 function k(t,x,z,w=.0166,h=.014){const id=keyId(t);key(ion,id,t,px(x),pz(z),w,h);}
 softKeys.forEach((t,i)=>k(t,368+i*65,670));
 const cols=[497,548,596,667,715,762,837,885],rows=[766,812,885,929,976,1020,1066];
 grid.forEach((row,r)=>row.forEach((t,c)=>k(t,cols[c],rows[r])));
 right.forEach((row,r)=>row.forEach((t,c)=>k(t,972+c*48,[428,476,581,628,676,725,772][r],.0155,.016)));
 k('Black Out',197,670);label(ion,'GM',px(197),.005,pz(711),.012,.005);
 for(let i=0;i<3;i++){const x=px([197,344,392][i]);box(ion,.002,.002,.068,x,.005,pz(826),0x030908);for(let n=0;n<5;n++)box(ion,.006,.001,.0008,x+.008,.006,pz(756)+n*.015,0x9aa8b1);const id=i===0?'ion-grandmaster':'ion-playback-fader-'+i;const cap=box(ion,.010,.007,.016,x,.012,pz(766),0x82908f,id);for(let n=0;n<4;n++)box(cap,.009,.0006,.0006,0,.004,-.005+n*.003,0xc0c6c4);}
 key(ion,'ion-master-stop-back','STOP / BACK',px(368),pz(992),.034,.016);key(ion,'ion-master-go','GO',px(368),pz(1060),.034,.016);
 const wheel=new THREE.Group();wheel.userData.id='ion-level-wheel';wheel.position.set(px(1018),.006,pz(918));ion.add(wheel);box(wheel,.021,.004,.047,0,0,0,0x080c10);const wh=new THREE.Mesh(new THREE.CylinderGeometry(.023,.023,.017,48),material(0xc1c5c3,.78));wh.rotation.z=Math.PI/2;wh.position.set(0,-.012,0);wheel.add(wh);meshes.set('ion-level-wheel',wheel);
 const power=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.003,32),material(0xb5bdc1,.75));power.position.set(px(197),.006,pz(445));power.userData.id='ion-power-button';ion.add(power);meshes.set('ion-power-button',power);
 box(ion,.006,.002,.014,px(197),.005,pz(568),0x080d13,'ion-front-usb');label(ion,'USB',px(197),.006,pz(531),.012,.005);
}
function buildWing(){
 wing=new THREE.Group();wing.position.set(.246,0,0);wing.rotation.x=.16;scene.add(wing);panel(wing,.454,.405);
 for(let row=0;row<2;row++)for(let col=0;col<20;col++){
 const i=col+1,x=-.197+col*.0198+(col>=10?.009:0),z=-.135+row*.176,stem=`wing-${row?'lower':'upper'}-${String(i).padStart(2,'0')}`;
 box(wing,.002,.001,.061,x,.005,z,0x03080a);for(let n=0;n<6;n++)box(wing,.005,.001,.0008,x+.005,.006,z-.024+n*.009,0x788978);
 const cap=box(wing,.014,.008,.012,x,.013,z+.0225,0x778581,stem+'-fader');cap.userData.startZ=z+.0225;cap.userData.fader=true;
 box(cap,.011,.001,.001,0,.0045,0,0xc8d0c2);label(wing,''+i,x,.007,z-.04,.014,.007,'#b9cbb9');
 key(wing,stem+'-button-upper','',x,z+.045,.014,.012,0x273337);key(wing,stem+'-button-lower','',x,z+.061,.014,.012,0x273337);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.0015,8,8),material(0x78ab3a));led.position.set(x+.005,.007,z+.071);wing.add(led);
 }
 for(let row=0;row<2;row++)for(let bank=0;bank<2;bank++){const z=-.045+row*.176,x=-.1+bank*.207;box(wing,.192,.002,.019,x,.005,z,0x314f41);label(wing,'— — — — — — — — — —',x,.007,z,.183,.008,'#a2c380');}
 label(wing,'UNIVERSAL 2×20',.13,.007,.19,.12,.008,'#a3b39d');
}
let selectionOutline,cancelPhysicalDrag;
function moveCap(cap,value){if(isSmartFade){const c=data[cap.userData.id];if(c?.travel)cap.userData.movingCap.position.z=c.travel.bottom-c.camera_target_mm[2]-(c.travel.bottom-c.travel.top)*value/100;}else cap.position.z=cap.userData.startZ-value/100*.045;}
function updateSelectionOutline(){
 if(!scene)return;
 const component=meshes.get(selected);
 if(selectionOutline?.userData.component!==component){
  if(selectionOutline){scene.remove(selectionOutline);selectionOutline.userData.material.dispose();}
  selectionOutline=null;
  if(component){
   const contourMaterial=new THREE.MeshBasicMaterial({color:0xf7c66d,side:THREE.BackSide,depthTest:true,depthWrite:false,toneMapped:false});
   selectionOutline=new THREE.Group();selectionOutline.name='selection-contour';
   selectionOutline.userData={component,material:contourMaterial};
   // Inverted hulls preserve each part's silhouette. Text planes are not hardware.
   component.traverse(part=>{
    if(!part.isMesh||!part.material?.emissive)return;
    part.geometry.computeBoundingSphere();
    const {center,radius}=part.geometry.boundingSphere;
    const worldScale=part.getWorldScale(new THREE.Vector3()).length()/Math.sqrt(3);
    const scale=1+.0006/Math.max(radius*worldScale,.001);
    const expansion=new THREE.Matrix4().makeTranslation(center.x,center.y,center.z)
     .multiply(new THREE.Matrix4().makeScale(scale,scale,scale))
     .multiply(new THREE.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
    const contour=new THREE.Mesh(part.geometry,contourMaterial);
    contour.matrixAutoUpdate=false;contour.raycast=()=>{};
    contour.userData={source:part,expansion};
    selectionOutline.add(contour);
   });
   scene.add(selectionOutline);
  }
 }
 if(!selectionOutline)return;
 scene.updateMatrixWorld(true);
 for(const contour of selectionOutline.children){
  const {source,expansion}=contour.userData;
  contour.matrix.copy(source.matrixWorld).multiply(expansion);
  contour.visible=true;
  for(let ancestor=source;ancestor;ancestor=ancestor.parent)if(!ancestor.visible){contour.visible=false;break;}
 }
}
function cameraUpdate(){if(!camera)return;camera.position.set(target.x+distance*Math.cos(pitch)*Math.sin(yaw),target.y+distance*Math.sin(pitch),target.z+distance*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(target);draw();}
function draw(){stateChanged();if(!sceneReady||contextLost||disposed||framePending||document.hidden)return;framePending=true;frameId=requestAnimationFrame(()=>{framePending=false;if(disposed||contextLost||document.hidden)return;updateSelectionOutline();renderer.render(scene,camera);});}
function resize(){if(!sceneReady||disposed||!$('#canvasHost').clientWidth||!$('#canvasHost').clientHeight)return;const w=$('#canvasHost').clientWidth,h=$('#canvasHost').clientHeight;renderer.setSize(w,h);const aspect=w/h;distance=THREE.MathUtils.clamp(distance*(isSmartFade?Math.max(1,1.8/aspect)/Math.max(1,1.8/camera.aspect):Math.max(1,1/aspect)/Math.max(1,1/camera.aspect)),.15,4);camera.aspect=aspect;camera.updateProjectionMatrix();cameraUpdate();}
function fitView(){
 if(smart){const w=$('#canvasHost').clientWidth,h=$('#canvasHost').clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();}const bounds=new THREE.Box3().setFromObject(smart),size=bounds.getSize(new THREE.Vector3());target.copy(bounds.getCenter(new THREE.Vector3()));distance=Math.max(size.x/(camera.aspect||1),size.z,size.y)*.5/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*1.28;distance=Math.max(.45,distance);cameraUpdate();return;}
 if(!camera||!ion)return;const bounds=new THREE.Box3();if(ion.visible)bounds.expandByObject(ion);if(wing.visible)bounds.expandByObject(wing);const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());target.copy(center);const aspect=camera.aspect||1;distance=Math.max(size.x/aspect,size.z,size.y)*.5/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*1.28;distance=Math.max(.6,distance);cameraUpdate();
}
function setAssembly(v){if(isSmartFade)v='smartfade1248';assembly=v;if(ion){ion.visible=v!=='wing';wing.visible=v!=='ion';updateSelectionOutline();}$$('[data-assembly]').forEach(b=>b.classList.toggle('active',b.dataset.assembly===v));fitView();if(photo)updatePhoto();}
function focusSelection(){if(photo)updatePhoto();const m=meshes.get(selected)||(isSmartFade&&data[selected]?.view==='rear'?meshes.get('sf1248.rear'):null);if(!m||!camera)return;if(!isSmartFade&&selected.startsWith('wing')&&!wing.visible)setAssembly('wing');if(!isSmartFade&&selected.startsWith('ion')&&!ion.visible)setAssembly('ion');scene.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m);target.copy(b.getCenter(new THREE.Vector3()));const rear=data[selected]?.view==='rear';distance=(selected==='sf1248.rear'?.7:selected==='ion-rear-panel'?.72:selected.startsWith('wing')?.28:.24)*Math.max(1,1/camera.aspect);pitch=rear?.16:1.24;yaw=rear?Math.PI:0;cameraUpdate();}
function preset(name){if(isSmartFade){if(name==='rear'){select('sf1248.rear');focusSelection();return;}if(name==='top'){yaw=0;pitch=1.54;fitView();return;}const id={faders:'sf1248.fader.06',playback:'sf1248.crossfade.a',programming:'sf1248.wheel.dataRate',keypad:'sf1248.wheel.dataRate',wing:'sf1248.fader.06'}[name];if(id){select(id);focusSelection();if(name==='faders'||name==='playback'){distance=.36*Math.max(1,1/camera.aspect);cameraUpdate();}return;}yaw=.08;pitch=1.02;fitView();return;}if(name==='rear'){setAssembly('ion');select('ion-rear-panel');focusSelection();}else if(name==='all'){setAssembly('combined');yaw=.08;pitch=1.02;fitView();}else if(name==='keypad'){if(selected.startsWith('wing')||data[selected]?.view==='rear')select('ion-about');setAssembly('ion');target.set(-.246+.045,.025,.12);distance=.43;pitch=1.48;yaw=0;cameraUpdate();if(photo){$('#referencePhoto').src='assets/ion-key-layout.jpg';$('#referencePhoto').alt='ETC original Ion keycap layout 4310K1110 showing the physical groups and key labels.';}}else if(name==='wing'){if(!selected.startsWith('wing'))select('wing-upper-01-fader');setAssembly('wing');pitch=1.32;yaw=0;fitView();}}
function updatePhoto(){if(isSmartFade&&data[selected]?.view==='rear'){$('#referencePhoto').hidden=true;$('#photoFallbackNote').hidden=false;$('#photoFallbackNote').textContent='No exact-model rear reference is available. Port families remain inspectable in Find control; socket placement and geometry are unresolved.';return;}if(isSmartFade){$('#referencePhoto').src='assets/smartfade1248-top.jpg';$('#referencePhoto').alt='User supplied Photo 3: SmartFade 1248 top surface; rental labels are reference only. Rear is not shown.';$('#referencePhoto').hidden=false;$('#photoFallbackNote').hidden=true;return;}if(data[selected]?.view==='rear'){$('#referencePhoto').src='assets/geography.png';$('#referencePhoto').alt='ETC Eos 2.9.1 manual page 12. The lower drawing documents this modeled Ion rear layout; venue revision unverified.';return;}$('#referencePhoto').src=selected.startsWith('wing')||assembly==='wing'?'assets/wing.jpg':'assets/geography.png';$('#referencePhoto').alt=selected.startsWith('wing')?'ETC Universal 2×20 wing official product photo. Use the component list for individual control descriptions.':'ETC Ion manual geography diagram showing documented controls. Exact selected key coordinates are not overlaid.';}
try{scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(40,1,.01,20);renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('#canvasHost').append(renderer.domElement);scene.add(new THREE.HemisphereLight(0xf7f4df,0x233d38,2.4));const light=new THREE.DirectionalLight(0xffefcb,3.1);light.position.set(-1,2,1);scene.add(light);if(isSmartFade)smart=buildSmartFade(scene,{meshes,material,label});else{buildIon();buildWing();}const grid=new THREE.GridHelper(3,30,0x4b665a,0x30483f);grid.position.y=-.052;scene.add(grid);sceneReady=true;fitView();resizeObserver=new ResizeObserver(resize);resizeObserver.observe($('#canvasHost'));const ray=new THREE.Raycaster();let start,last,drag=false,draggedFader=null;const pointers=new Map();let pinchDistance=0;const cv=renderer.domElement;cv.addEventListener('dblclick',focusSelection);cv.addEventListener('pointerdown',e=>{if(isSmartFade){e.stopPropagation();if(pointers.size&&(draggedFader||interaction==='adjust'))return;}pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});start=last={x:e.clientX,y:e.clientY};drag=false;draggedFader=null;if(pointers.size===1){const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(smart?[smart]:[ion,wing],true).find(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});if(hit){let o=hit.object;while(o&&!o.userData.id)o=o.parent;if(interaction==='adjust'&&o?.userData.fader){draggedFader=o;select(o.userData.id);}}}cv.setPointerCapture(e.pointerId);});cv.addEventListener('pointermove',e=>{if(isSmartFade){e.stopPropagation();if(!pointers.has(e.pointerId))return;}if(!last)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){drag=true;draggedFader=null;const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinchDistance)distance=THREE.MathUtils.clamp(distance*pinchDistance/d,.15,4);pinchDistance=d;cameraUpdate();last={x:e.clientX,y:e.clientY};return;}const dx=e.clientX-last.x,dy=e.clientY-last.y;if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)drag=true;if(drag){if(draggedFader){const id=draggedFader.userData.id;let n=THREE.MathUtils.clamp((levels[id]||0)-dy*.8,0,100);if(isSmartFade){const c=data[id],railPoint=new THREE.Vector3(c.camera_target_mm[0],2,c.travel.bottom);smart.updateMatrixWorld(true);const bottom=smart.localToWorld(railPoint.clone()).project(camera),top=smart.localToWorld(new THREE.Vector3(railPoint.x,2,c.travel.top)).project(camera);const r=cv.getBoundingClientRect(),vx=(top.x-bottom.x)*r.width/2,vy=-(top.y-bottom.y)*r.height/2,px=e.clientX-r.left-(bottom.x+1)*r.width/2,py=e.clientY-r.top-(1-bottom.y)*r.height/2;const length=vx*vx+vy*vy;if(length<25)return;n=THREE.MathUtils.clamp((px*vx+py*vy)/length*100,0,100);}levels[id]=Math.round(n);moveCap(draggedFader,n);$('#faderLevel').value=Math.round(n);$('#faderOutput').textContent=Math.round(n)+'%';updateSelectionOutline();draw();}else if(interaction==='adjust'){/* Adjust mode leaves the camera fixed. */}else if(e.shiftKey){target.x-=dx*distance*.001;target.z-=dy*distance*.001;cameraUpdate();}else{yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.006,.16,1.55);cameraUpdate();}}last={x:e.clientX,y:e.clientY};});cv.addEventListener('pointerup',e=>{if(isSmartFade){e.stopPropagation();if(!pointers.has(e.pointerId))return;}if(!drag){const b=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);const hits=ray.intersectObjects(scene.children,true).filter(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});for(const hit of hits){let o=hit.object;while(o&&!o.userData.id)o=o.parent;if(o&&data[o.userData.id]){select(o.userData.id);break;}if(hit.object.isMesh&&hit.object.geometry.type==='BoxGeometry')break;}}pointers.delete(e.pointerId);pinchDistance=0;draggedFader=null;last=null;});const cancelDrag=()=>{for(const id of pointers.keys())if(cv.hasPointerCapture?.(id))cv.releasePointerCapture(id);pointers.clear();last=null;pinchDistance=0;draggedFader=null;};if(isSmartFade){cv.addEventListener('lostpointercapture',cancelDrag);window.addEventListener('blur',cancelDrag);cancelPhysicalDrag=()=>{cancelDrag();window.removeEventListener('blur',cancelDrag);};}cv.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);last=null;pinchDistance=0;draggedFader=null;});cv.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.001,.15,4);cameraUpdate();},{passive:false});}catch(e){sceneReady=false;$('#canvasHost').textContent='3D unavailable on this device. Use Photo view and the searchable control index.';$('#modephoto').click?.();}
$$('[data-assembly]').forEach(b=>b.onclick=()=>{if(b.dataset.assembly==='combined')preset('all');else if(b.dataset.assembly==='wing'){select('wing-upper-01-fader');preset('wing');}else{select('ion-about');setAssembly('ion');yaw=0;pitch=1.02;fitView();}});$('#rotateLeft').onclick=()=>{yaw-=.3;cameraUpdate();};$('#rotateRight').onclick=()=>{yaw+=.3;cameraUpdate();};$('#tilt').onclick=()=>{pitch=pitch>1.4?.83:1.54;cameraUpdate();};$('#zoomIn').onclick=()=>{distance=Math.max(.15,distance*.8);cameraUpdate();};$('#zoomOut').onclick=()=>{distance=Math.min(4,distance*1.2);cameraUpdate();};$('#resetView').onclick=()=>preset('all');$('#overviewView').onclick=()=>preset('all');$('#focusSelection').onclick=focusSelection;$('#rearView').onclick=()=>preset('rear');$('#keypadView').onclick=()=>preset('keypad');$('#wingView').onclick=()=>preset('wing');$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('.workspace').requestFullscreen)await $('.workspace').requestFullscreen();else $('#viewhint').textContent='Full-window mode is active. Browser fullscreen is unavailable.';}catch{$('#viewhint').textContent='Full-window mode is active. Browser fullscreen was declined.';}};$('#toggleIndex').onclick=()=>indexPanel($('.workspace').classList.contains('index-hidden'));function mode(v){if(!v&&(!sceneReady||contextLost)){rendererNotice('3D is unavailable. Photo view and the control index remain usable.');v=true;}photo=v;$('#canvasHost').hidden=v;$('#photoHost').hidden=!v;$('#modephoto').classList.toggle('active',v);$('#mode3d').classList.toggle('active',!v);$('#viewhint').textContent=v?'ETC reference image · control index remains available':(interaction==='adjust'?'Drag a fader cap · camera locked':'Drag to orbit · pinch to zoom · click to select');if(v)updatePhoto();else resize();stateChanged();}$('#mode3d').onclick=()=>mode(false);$('#modephoto').onclick=()=>mode(true);
function interactionMode(name){interaction=name;$('#orbitMode').classList.toggle('active',name==='orbit');$('#adjustMode').classList.toggle('active',name==='adjust');$('#orbitMode').setAttribute('aria-pressed',String(name==='orbit'));$('#adjustMode').setAttribute('aria-pressed',String(name==='adjust'));$('#viewhint').textContent=name==='adjust'?'Drag a fader cap · camera locked':'Drag to orbit · pinch to zoom · click to select';stateChanged();}$('#orbitMode').onclick=()=>interactionMode('orbit');$('#adjustMode').onclick=()=>interactionMode('adjust');
$('#faderLevel').oninput=e=>{if(!data[selected]?.practice_supported&&!(isSmartFade&&data[selected]?.kind==='Fader'))return;const value=Math.max(0,Math.min(100,Number(e.target.value)));if(!Number.isFinite(value))return;levels[selected]=value;$('#faderOutput').textContent=value+'%';const cap=meshes.get(selected);if(cap?.userData.startZ!==undefined){moveCap(cap,value);updateSelectionOutline();}draw();};
const steps=[{title:'Select the channels. Store the look.',body:'Training look: channels 41 through 43 at full. Store only these channels to unused sub 901. Which command limits the capture?',choices:['[Record] [Sub] [901] [Enter]','[41] [Thru] [43] [Record] [Sub] [901] [Enter]','[Sub] [901] [At] [Full] [Enter]'],correct:1,feedback:'Correct. The explicit channel list limits the recording. A plain Record could include unrelated LED color data.'},{title:'Load the physical fader.',body:'Sub 901 now exists. Assign it to an empty wing slot. Choose the next operation after typing [Sub] [901].',choices:['Raise an arbitrary fader','Press both buttons associated with the chosen empty fader together','Press [Record] again'],correct:1,feedback:'Correct. The paired buttons perform Load. Target 901 and the physical slot are separate identities.'},{title:'Release manual control.',body:'Raise the newly loaded fader to full first. Clear the channel selection, then choose the command that gives control back to playback.',choices:['[Clear] only','[At] [0] [Enter]','[Sneak] [Enter]'],correct:2,feedback:'Correct. Sneak releases manual values. Clear alone does not release levels; At 0 creates another manual level.'},{title:'Test the recorded look.',body:'With manual levels released, move this training fader down to zero, then up to full. The simulated boom intensity should follow.',slider:true}];let step=0,done=false,sawZero=false;function renderStep(){done=false;const s=steps[step];$('#stepLabel').textContent=`STEP ${step+1} / 4`;$('#stepTitle').textContent=s.title;$('#stepBody').textContent=s.body;$('#feedback').textContent='';$('#nextStep').disabled=true;$('#nextStep').textContent=step===3?'Finish →':'Continue →';$('#prevStep').disabled=step===0;$('#exercise').innerHTML='';$('#progress').innerHTML=steps.map((s,i)=>`<li class="${i===step?'current':''}">${i<step?'✓ ':''}${['Record selected channels','Load a physical slot','Release manual values','Verify fader response'][i]}</li>`).join('');if(s.slider){sawZero=false;$('#exercise').innerHTML='<label for="testSlider">Training fader / Sub 901 <output id="testOut">100%</output></label><input id="testSlider" type="range" min="0" max="100" value="100"><div style="height:70px;background:#1c302c;border-radius:6px;display:flex;align-items:center;justify-content:space-evenly" id="beams"><span>●</span><span>●</span><span>●</span></div>';$('#testSlider').oninput=e=>{const n=Number(e.target.value);$('#testOut').textContent=n+'%';$('#beams').style.color=`rgba(255,220,150,${n/100})`;if(n===0)sawZero=true;if(sawZero&&n===100){done=true;$('#feedback').textContent='Verified in this simulation: the fader reaches zero and full after manual release. On the real desk, test for unintended channels and colors too.';$('#nextStep').disabled=false;}};}else{const div=document.createElement('div');div.className='choices';s.choices.forEach((text,i)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{done=i===s.correct;$('#feedback').textContent=done?s.feedback:'That does not complete this step. Read the goal and try again.';$('#nextStep').disabled=!done;};div.append(b);});$('#exercise').append(div);}}
$('#nextStep').onclick=()=>{if(!done)return;if(step<3){step++;renderStep();}else{$('#feedback').textContent='Practice complete. You recorded a selected look, assigned a slot, released manual control and tested response. Repeat on a spare real sub with the operator when ready.';$('#nextStep').disabled=true;}};$('#prevStep').onclick=()=>{step=Math.max(0,step-1);renderStep();};$('#restartLesson').onclick=()=>{step=0;renderStep();};$('#startLesson').onclick=()=>{page('practice');step=0;renderStep();};renderStep();
const issues={color:`<span class="eyebrow">SUBMASTER DATA</span><h3>Boom fader changes LED color</h3><p>Likely unwanted LED parameters stored in the boom sub. Verify its contents before editing.</p><ol><li>Open <b>[Blind] [Sub] [boom sub number] [Enter]</b>.</li><li>Inspect the LED channel data. If these channels do not belong in this sub, select their channel numbers and use <b>[At] [Enter]</b> to remove stored data. At zero is not removal.</li><li>Return to Live. Establish an LED color look and test the boom sub independently.</li><li>For new recordings, explicitly select only the intended channels before Record. Selective recording into an existing sub merges; it does not automatically clear older unwanted data.</li></ol><p><b>Completion:</b> the boom operates and the LED look stays unchanged. Blind edits save immediately.</p><a href="https://support.etcconnect.com/ETC/Consoles/Eos_Family/Software_and_Programming/My_Submasters_Are_Changing_Lights_I_Dont_Want_Them_To" target="_blank" rel="noopener">ETC troubleshooting article ↗</a>`,lamp:`<span class="eyebrow">LAMP STATE VS BEAM STATE</span><h3>Movement works, but no light</h3><p>Start with one fixture. Movement does not establish correct lamp control mapping.</p><ol><li>Confirm exact model, fixture DMX mode and Patch profile.</li><li>Read its local lamp status and error display. If the lamp is lit, check intensity, shutter and optical blackout rather than repeatedly striking.</li><li>If unlit, select it → <b>[About] → {Lamp Controls} → {Lamp On}</b>. Let the supported sequence complete.</li><li>For the documented MAC 500/E, Martin specifies an 8 minute restrike delay after lamp off. Leave power on; stop alternating On and Off. Other model revisions must use their own instructions.</li><li>Test the supported local lamp command. Local works but DMX fails: inspect profile, mode and control output. Local also fails: follow fixture diagnostics and service guidance.</li></ol><p><b>Completion:</b> record the exact error and local versus console strike result. Strike groups sequentially; Martin recommends 5 second intervals for MAC 500/E.</p><a href="https://www.martin.com/en-US/products/mac-500.html" target="_blank" rel="noopener">Martin MAC 500 manuals ↗</a>`,remote:`<span class="eyebrow">NETWORK PATH</span><h3>The iPad cannot see the Ion</h3><ol><li>Press About with a clear command line to read the current console IP. Read the address shown on the console and verify it at the desk before reuse.</li><li>Join Wi-Fi with an actual route to the lighting network. WAR is the device name, not necessarily an SSID. A separate phone hotspot does not create that route.</li><li>For Eos 2.9.1, inspect the older RFR settings and enable supported remote access. Allow Local Network permission for the iPad app.</li><li>Add the verified console IP in Eos RFR. If discovery fails, check addressing and network isolation before changing the console configuration.</li></ol><p><b>Completion:</b> the app connects and a controlled test is observed. Preserve existing lighting network cabling. Free Mac Mirror mode monitors; licensed Client operation requires the appropriate key and matching software.</p><a href="https://support.etcconnect.com/ETC/Consoles/Console_Apps/How_to_Set_Up_Your_Wireless_Network_for_iRFR_or_aRFR_with_Eos_Family_Consoles" target="_blank" rel="noopener">ETC network setup guide ↗</a>`};$$('[data-issue]').forEach(b=>b.onclick=()=>{$$('[data-issue]').forEach(e=>e.classList.toggle('active',e===b));$('#troubleContent').innerHTML=issues[b.dataset.issue];});$('#troubleContent').innerHTML=issues.color;
renderList();let initial='';try{initial=decodeURIComponent(location.hash.slice(1));}catch{}select(Object.hasOwn(data,initial)?initial:initialControl);if(!sceneReady){mode(true);rendererNotice('3D is unavailable. Use Photo view or Find control.');}else{setAssembly(isSmartFade?'smartfade1248':'combined');if(Object.hasOwn(data,initial))focusSelection();updateSelectionOutline();}
// Read-only local diagnostics for verification; no hardware output is implemented.
window.ionWorkbench={components:data,meshes,levels,searchComponents:findComponents,setFilter,fitView,focusSelection,preset,interactionMode,get interaction(){return interaction;},get selected(){return selected;},get rendererReady(){return sceneReady&&!contextLost&&!disposed;},getViewState,restoreViewState,disposeViewer};

function inspector(open){$('.workspace').classList.toggle('inspector-hidden',!open);$('#toggleInspector').setAttribute('aria-expanded',String(open));rememberPanels();resize();}
$('#toggleInspector').onclick=()=>inspector($('.workspace').classList.contains('inspector-hidden'));$('#closeInspector').onclick=()=>inspector(false);

function rememberPanels(){if(panelMode)return;try{localStorage.setItem(isSmartFade?'sf1248-panels:'+sfScope:'ion-panels',JSON.stringify({inspector:!$('.workspace').classList.contains('inspector-hidden')}));}catch{}}
function indexPanel(open){$('.workspace').classList.toggle('index-hidden',!open);$('#toggleIndex').setAttribute('aria-expanded',String(open));if(open)$('#search').focus?.();resize();}
$('#selectionFocus').onclick=focusSelection;
document.addEventListener?.('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.target?.isContentEditable||e.ctrlKey||e.metaKey||e.altKey||!document.body.classList.contains('explore-view'))return;const k=e.key.toLowerCase();if(k==='/'){e.preventDefault();indexPanel(true);}else if(k==='f'){e.preventDefault();focusSelection();}else if(k==='r'){e.preventDefault();preset('all');}else if(k==='i'){e.preventDefault();inspector($('.workspace').classList.contains('inspector-hidden'));}else if(k==='escape'&&!document.fullscreenElement){indexPanel(false);inspector(false);}});
document.addEventListener?.('fullscreenchange',()=>{$('#fullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'⛶ Fullscreen';resize();});
try{const prefs=panelMode?null:JSON.parse(localStorage.getItem(isSmartFade?'sf1248-panels:'+sfScope:'ion-panels')||'null');if(prefs&&typeof prefs.inspector==='boolean')inspector(prefs.inspector);}catch{}

function rendererNotice(text){const notice=$('#rendererNotice');notice.textContent=text;notice.hidden=!text;}
function getViewState(){
 return {version:1,equipment:equipmentId,assembly,selected,photo,interaction,
  inspector:!$('.workspace').classList.contains('inspector-hidden'),index:!$('.workspace').classList.contains('index-hidden'),
  camera:{aspect:camera?.aspect||1,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,distance,target:target.toArray()},levels:{...levels}};
}
function restoreViewState(input){
 const state=normalizeViewState(input,data,equipmentId);if(!state||disposed)return false;
 if(state.assembly)setAssembly(state.assembly);
 if(state.selected)select(state.selected);
 if(state.interaction)interactionMode(state.interaction);
 if(state.levels){
  for(const id of Object.keys(levels))delete levels[id];
  Object.assign(levels,state.levels);
  for(const [id,cap]of meshes)if(cap.userData.startZ!==undefined)moveCap(cap,levels[id]||0);
  $('#faderLevel').value=levels[selected]||0;$('#faderOutput').textContent=(levels[selected]||0)+'%';
 }
 if(typeof state.inspector==='boolean')inspector(state.inspector);
 if(typeof state.index==='boolean')indexPanel(state.index);
 if(typeof state.photo==='boolean')mode(state.photo);
 if(state.camera){({yaw,pitch,distance}=state.camera);target.fromArray(state.camera.target);if(state.camera.aspect&&camera)distance=THREE.MathUtils.clamp(distance*Math.max(1,1/camera.aspect)/Math.max(1,1/state.camera.aspect),.15,4);cameraUpdate();}
 updateSelectionOutline();draw();return true;
}
function disposeViewer(){
 if(disposed)return;disposed=true;cancelPhysicalDrag?.();panelBridge.dispose();resizeObserver?.disconnect();
 if(framePending)cancelAnimationFrame(frameId);framePending=false;
 const geometries=new Set(),materials=new Set(),textures=new Set();
 scene?.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const material of Array.isArray(object.material)?object.material:[object.material])if(material){materials.add(material);for(const value of Object.values(material))if(value?.isTexture)textures.add(value);}});
 for(const texture of textures)texture.dispose();for(const geometry of geometries)geometry.dispose();for(const material of materials)material.dispose();
 renderer?.dispose();sceneReady=false;
}
if(renderer?.domElement){
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;mode(true);rendererNotice('3D connection was lost. Photo view and the control index remain available.');});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{contextLost=false;rendererNotice('3D connection restored. Choose 3D when ready.');stateChanged();});
}
window.addEventListener?.('pagehide',event=>{if(!event.persisted)disposeViewer();});
window.addEventListener?.('pageshow',()=>{if(!disposed)resize();});
document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)draw();});
window.addEventListener?.('hashchange',()=>{let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{}if(Object.hasOwn(data,id)&&id!==selected)select(id,true);});
if(panelMode){
 $('#startLesson').textContent='Open guided practice ↗';
 $('#startLesson').onclick=()=>{const url=new URL(location.href);url.searchParams.delete('sbdEmbed');url.searchParams.set('page','practice');window.open(url.href,'_blank','noopener,noreferrer');};
 if(window.parent&&window.parent!==window)panelBridge=connectPanel({equipment:equipmentId,getState:getViewState,restore:restoreViewState,
  select:(id,focus)=>{if(Object.hasOwn(data,id)){select(id,true);if(focus)focusSelection();}},focus:focusSelection,reset:()=>preset('all'),
  setTheme:value=>{document.body.classList.toggle('dark',['dark','black'].includes(value));document.body.dataset.panelTheme=value;}});
}else{
 const requestedPage=new URLSearchParams(location.search||'').get('page');
 if(['practice','troubleshoot','references'].includes(requestedPage))page(requestedPage);
}

const namedViews=mountNamedViews({document,win:window,getState:getViewState,restore:restoreViewState,components:data,equipment:equipmentId,...(isSmartFade?{key:'sf1248-named-views-v1:'+sfScope,onLayout:()=>{if(!$('#namedViewsPanel').hidden)inspector(true);}}:{})});
if(isSmartFade)configureSmartFade();
function configureSmartFade(){
 document.title='SmartFade 1248 · Equipment Lab';document.body.classList.add('smartfade-view');document.querySelector('.intro h1').textContent='SmartFade 1248';document.querySelector('.intro p').textContent='Inspection prototype · practice not implemented';document.querySelector('footer span').textContent='EQUIPMENT LAB / SMARTFADE 1248';$('#search').placeholder='Find a key, fader, LCD or DMX…';document.querySelector('.detail .instruction>span').textContent='NEXT ACTION';
 document.querySelector('.brand>span:last-child').innerHTML='SMARTFADE <b>1248</b><small>SYSTEM BY DAVE / EQUIPMENT LAB</small>';
 document.querySelectorAll('[data-assembly]').forEach(b=>b.hidden=true);document.querySelectorAll('[data-filter=ion],[data-filter=wing]').forEach(b=>b.hidden=true);
 $('#keypadView').textContent='LCD / Programming';$('#wingView').textContent='Faders';$('#topView').hidden=false;$('#playbackView').hidden=false;$('#topView').onclick=()=>preset('top');$('#playbackView').onclick=()=>preset('playback');
 $('#positionLabel').textContent='Physical position';$('#positionNote').textContent='Inspection only. No output or training assignment. Travel is approximate.';
 document.querySelector('.detail').append($('#namedViewsPanel'));$('#smartfadeInspector').hidden=false;$('#photoFallbackNote').textContent='SmartFade photo references are retained with build evidence. This inspection view provides the full source-linked control index; no unlicensed manufacturer image is substituted. Rear layout remains unresolved.';
 document.querySelector('.modelnote').textContent='SMARTFADE 1248 · PROTOTYPE · REAR / TRAVEL UNVERIFIED';
 $('#practice').innerHTML='<div class=pageheading><h2>SmartFade practice is a separate increment.</h2><p>This model supports inspection and physical slider positioning. Channel matching, Bumps/Solo, master exceptions and store/recall have not been implemented or validated. No Eos workflow applies to this desk.</p></div>';
 $('#troubleshoot').innerHTML='<div class=pageheading><h2>Inspect before operating.</h2><p>Check physical slot versus bank assignment, Master, Blackout and Next against the source manual. This model does not simulate their output path.</p><a href="https://support.etcconnect.com/ETC/Consoles/SmartFade/Smartfade_Manual/General_Functions_in_SmartFade" target="_blank" rel="noopener noreferrer">ETC SmartFade general functions</a></div>';
 $('#references').innerHTML='<div class=pageheading><h2>SmartFade 1248 evidence</h2><p>447 × 261 × 61 mm nominal. Two rows of 12 main faders and four auxiliary sliders. Top placement and legends follow the supplied 1248 photos; component dimensions, travel and side profile are approximate. Rear sockets are intentionally unmodeled.</p><p>v3.0.1 manual plus v3.0.2 release note. The unit sticker establishes its label, not running firmware. Independent authored geometry; no ETC endorsement.</p><a href="assets/smartfade1248-catalog.json">Control and confidence catalog</a> · <a href="https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737461050" target="_blank" rel="noopener noreferrer">ETC v3.0.1 manual</a> · <a href=\"https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737462815\" target=\"_blank\" rel=\"noopener noreferrer\">ETC v3.0.2 release note</a></div>';
 $('#startLesson').textContent='Practice scope';$('#startLesson').onclick=()=>{if(panelMode){const url=new URL(location.href);url.searchParams.delete('sbdEmbed');url.searchParams.set('page','practice');window.open(url.href,'_blank','noopener,noreferrer');}else page('practice');};
}

if(!isSmartFade){
 controlGuide=mountIonGuide({document,select,startSubLesson:()=>{page('practice');step=0;renderStep();}});
 controlGuide.update(selected,data);
 $('#returnToModel').onclick=()=>page('explore');
}
