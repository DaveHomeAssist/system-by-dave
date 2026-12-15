import * as T from '../vendor/three.module.js';
import {createCameraRig} from './model.js';
import {definition, components, byId, sources, backFocusSteps} from './catalog.js';
import {loadReference,MANIFEST_URL} from './reference.js';
import {disposeTree} from './cartoni-contract.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const state = {scope:'rig',tab:'explore',selected:'lens.housing',pan:0,tilt:0,plate:0,counterbalance:50,tiltDrag:0,panDrag:20,panLock:true,tiltLock:false,horizontalLock:false,ff:0,ffLock:true,extender:false};
let renderer, scene, camera, rig, frame=0, disposed=false, failed=false, animation=0, holding=true, step=0;
let reference={status:'loading',representation:'procedural',revision:null},referenceRequest=0,referenceController;
let yaw=.78, elevation=.24, distance=3.25;const target=new T.Vector3(0,-.25,-.12);
const host=$('#scene'), ray=new T.Raycaster(), pointer=new T.Vector2();
const views={
  overview:{yaw:.78,elevation:.24,target:[0,-.25,-.12],distance:3.75},
  rig:{yaw:.78,elevation:.24,target:[0,-.25,-.12],distance:3.75},
  lens:{yaw:1.0,elevation:.21,target:[0,.40,-.46],distance:1.12},
  lensRear:{yaw:1.22,elevation:.12,target:[.13,.37,-.25],distance:.62},
  head:{yaw:2.35,elevation:.34,target:[0,.01,.06],distance:.93},
  headFront:{yaw:2.35,elevation:.22,target:[0,-.05,-.02],distance:.72},
  headFrontRight:{yaw:-2.35,elevation:.20,target:[0,-.05,-.02],distance:.72},
  headRear:{yaw:0,elevation:.03,target:[0,-.06,.05],distance:.70},
  headSide:{yaw:-1.10,elevation:.20,target:[-.10,-.04,.02],distance:.72},
  front:{yaw:Math.PI,elevation:.06,target:[0,.395,-.70],distance:.79},
  side:{yaw:Math.PI/2,elevation:.06,target:[0,.30,-.16],distance:2.3},
  top:{yaw:0,elevation:1.48,target:[0,.2,-.15],distance:1.8},
  body:{yaw:-.8,elevation:.23,target:[0,.45,.16],distance:1.0},
};

function saveTheme(value){try{localStorage.setItem('camera-rig-theme-v1',value);}catch{}}
function setTheme(value){
  const dark=value==='dark';document.body.classList.toggle('dark',dark);$('#theme').setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
  document.querySelector('meta[name="theme-color"]').content=dark?'#15211f':'#f4f2eb';
  if(scene){scene.background=new T.Color(dark?0x253832:0xe9eae0);scene.fog=new T.Fog(scene.background,5,12);}
  requestDraw();
}
let savedTheme='light';try{savedTheme=localStorage.getItem('camera-rig-theme-v1')||'light';}catch{}
setTheme(savedTheme);$('#theme').onclick=()=>{const theme=document.body.classList.contains('dark')?'light':'dark';setTheme(theme);saveTheme(theme);};
$('#equipment').onchange=e=>{if(e.target.value==='ion')location.href='../';if(e.target.value==='smartfade')location.href='../?gear=smartfade1248';};

function requestDraw(){if(frame||disposed||failed||!renderer||document.hidden)return;frame=requestAnimationFrame(()=>{frame=0;camera.position.set(target.x+distance*Math.cos(elevation)*Math.sin(yaw),target.y+distance*Math.sin(elevation),target.z+distance*Math.cos(elevation)*Math.cos(yaw));camera.lookAt(target);scene.updateMatrixWorld(true);renderer.render(scene,camera);positionMarker();});}
function componentBounds(group){
  if(group.userData.assetId!=='C02')return new T.Box3().setFromObject(group);
  const box=new T.Box3();group.traverse(n=>{if(!n.isMesh||n.userData.ownerId!==group.userData.componentId)return;n.geometry.computeBoundingBox();box.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));});return box;
}
function positionMarker(){
  const marker=$('#focusMarker'), g=rig?.parts.get(state.selected);let visible=!!g;
  for(let o=g;o;o=o.parent)if(!o.visible)visible=false;
  if(!visible||failed){marker.hidden=true;return;}
  const center=componentBounds(g).getCenter(new T.Vector3()), projected=center.clone().project(camera),w=host.clientWidth,h=host.clientHeight;
  const viewDirection=center.clone().sub(camera.position);ray.set(camera.position,viewDirection.clone().normalize());
  const hits=ray.intersectObject(rig.root,true).filter(hit=>{let o=hit.object;while(o){if(!o.visible)return false;o=o.parent;}return !hit.object.userData.label;});
  const first=hits[0];let owns=false;for(let o=first?.object;o;o=o.parent)if(o===g)owns=true;
  const smallPart=componentBounds(g).getSize(new T.Vector3()).length()<.25;
  if(projected.z>1||projected.z< -1||Math.abs(projected.x)>.95||Math.abs(projected.y)>.92||(smallPart&&first&&!owns&&first.distance<viewDirection.length()-.02)){marker.hidden=true;return;}
  marker.hidden=false;marker.style.left=`${(projected.x+1)/2*w}px`;marker.style.top=`${(1-projected.y)/2*h}px`;
  marker.querySelector('strong').textContent=byId[state.selected].label;
  marker.querySelector('strong').style.display=(projected.x>.48||w<350)?'none':'';
}
function resize(){if(!renderer||failed)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const next=w/h;distance*=Math.max(1,1.35/next)/Math.max(1,1.35/camera.aspect);renderer.setSize(w,h,false);camera.aspect=next;camera.updateProjectionMatrix();requestDraw();}
function view(name,fit=true){if(!camera)return;const v=views[name]||views.overview;yaw=v.yaw;elevation=v.elevation;target.set(...v.target);distance=v.distance*Math.max(1,1.35/(camera.aspect||1));if(fit&&state.scope==='head'&&name==='overview')return view('head',false);if(fit&&state.scope==='lens'&&name==='overview')return view('lens',false);$('#view').value=Object.hasOwn(views,name)&&[...$('#view').options].some(o=>o.value===name)?name:'overview';requestDraw();}
function setScope(scope,fit=true){if(!['rig','lens','head'].includes(scope))return;state.scope=scope;rig?.setScope(scope);$$('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));if(fit)view(scope);requestDraw();}
function ensureVisible(c){if(c.assembly==='lens'&&state.scope==='head')setScope('lens',false);if(c.assembly==='head'&&state.scope==='lens')setScope('head',false);if(['camera','support'].includes(c.assembly)&&state.scope!=='rig')setScope('rig',false);}
function select(id,locate=false){
  if(!Object.hasOwn(byId,id)){$('#controlStatus').textContent='Unknown control reference. The previous selection and practice settings are retained.';$('#controlStatus').hidden=false;return;}$('#controlStatus').hidden=true;state.selected=id;const c=byId[id];ensureVisible(c);rig?.setHighlight(id);
  $('#selectionName').textContent=c.label;$('#selectionAssembly').textContent=c.assembly.toUpperCase();$('#controlTitle').textContent=c.label;$('#controlNumber').textContent=c.number||'';
  $('#purpose').textContent=c.purpose;$('#action').textContent=c.action;$('#controlNote').hidden=!c.note;$('#controlNote').textContent=c.note||'';
  $('#controlEvidence').textContent=c.source?'Function and identification follow the linked reference. Geometry and individual control dimensions are approximate.':'Generic contextual geometry. Exact model, dimensions, control layout and mass are unknown.';
  const s=sources[c.source];$('#controlSource').hidden=!s;if(s){$('#controlSource').href=s.url;$('#controlSource').textContent=s.label+' ↗';}
  $('#showRelated').hidden=!['lens','head'].includes(c.assembly);$('#showRelated').textContent=c.assembly==='lens'?'Back-focus walkthrough ↗':'Balance walkthrough ↗';
  $('#showRelated').onclick=()=>setTab(c.assembly==='lens'?'backfocus':'balance');
  if(![...$('#controlSelect').options].some(o=>o.value===id)){$('#controlSearch').value='';renderOptions();}
  $('#controlSelect').value=id;renderControlPractice(c);if(locate){view(c.view||'overview');const part=rig?.parts.get(id);if(part&&camera){scene.updateMatrixWorld(true);const bounds=componentBounds(part);if(bounds.getSize(new T.Vector3()).length()<.3){bounds.getCenter(target);yaw+=T.MathUtils.degToRad(state.pan);}}}
  try{history.replaceState(null,'','#'+encodeURIComponent(id));}catch{}requestDraw();
}
function renderOptions(){
  const terms=$('#controlSearch').value.toLowerCase().split(/\s+/).filter(Boolean),matches=components.filter(c=>terms.every(t=>[c.label,c.purpose,c.action,c.id,c.number].join(' ').toLowerCase().includes(t)));
  $('#controlSelect').replaceChildren();for(const c of matches){const o=document.createElement('option');o.value=c.id;o.textContent=(c.number?'#'+c.number+' · ':'')+c.label;$('#controlSelect').append(o);}
  $('#controlSelect').disabled=!matches.length;$('#searchStatus').textContent=matches.length?`${matches.length} components`:'No matches. Try “F.f”, “drag” or “lock”.';
  if(matches.some(c=>c.id===state.selected))$('#controlSelect').value=state.selected;
}
$('#controlSearch').oninput=renderOptions;$('#controlSelect').onchange=e=>select(e.target.value,true);$$('[data-select]').forEach(b=>b.onclick=()=>{setTab('explore');select(b.dataset.select,true);});
$('#locate').onclick=()=>select(state.selected,true);

function applyPose(){rig?.setPose(state);requestDraw();syncInputs();}
function setValue(key,value){
  stopRelease();state[key]=value;
  if(key==='tilt'&&state.horizontalLock)state.tilt=0;
  applyPose();updateBalance();
}
function renderControlPractice(c){
  const host=$('#controlPractice');host.replaceChildren();if(!c.practice)return;
  const wrap=document.createElement('div');wrap.className='control-adjuster';host.append(wrap);const key=c.practice;
  if(['panLock','tiltLock','horizontalLock','ffLock','extender'].includes(key)){
    const button=document.createElement('button');const update=()=>{button.textContent=key==='extender'?(state.extender?'Extender · 2×':'Extender · 1×'):(state[key]?'Release ':'Engage ')+(key==='ffLock'?'F.f lock':c.label.toLowerCase());button.setAttribute('aria-pressed',String(state[key]));};
    update();button.onclick=()=>{state[key]=!state[key];if(key==='horizontalLock'&&state[key])state.tilt=0;stopRelease();applyPose();update();};wrap.append(button);
    if(key==='panLock'||key==='tiltLock')addSlider(wrap,key==='panLock'?'pan':'tilt',key==='panLock'?'Pan angle':'Tilt angle',-55,55,key);
  }else {const min=key==='plate'?-60:key==='ff'?-50:0,max=key==='plate'?60:key==='ff'?50:100;addSlider(wrap,key,c.label,min,max,key==='ff'?'ffLock':null);}
  const note=document.createElement('p');note.className='fine';note.textContent='Illustrative position only. No real equipment is controlled.';wrap.append(note);
}
function addSlider(parent,key,label,min,max,lock){
  const group=document.createElement('div');group.className='range-field';const lab=document.createElement('label'),span=document.createElement('span'),out=document.createElement('output'),input=document.createElement('input');
  span.textContent=label;input.type='range';input.min=min;input.max=max;input.value=state[key];input.id='practice-'+key;input.dataset.stateKey=key;if(lock)input.dataset.lock=lock;
  lab.htmlFor=input.id;out.textContent=key==='pan'||key==='tilt'?state[key]+'°':'Relative';input.disabled=!!(lock&&state[lock]);lab.append(span,out);group.append(lab,input);parent.append(group);
  input.oninput=()=>{setValue(key,Number(input.value));out.textContent=key==='pan'||key==='tilt'?Math.round(state[key])+'°':'Relative';};
}
function syncInputs(){
  for(const key of ['plate','counterbalance','tiltDrag','tilt','ff'])$('#'+key).value=state[key];
  $('#plateOut').textContent=Math.abs(state.plate)<3?'Centered':state.plate<0?'Forward':'Rearward';$('#counterbalanceOut').textContent=Math.abs(state.counterbalance-50)<4?'Matched example':state.counterbalance<50?'Less spring':'More spring';
  $('#tiltDragOut').textContent=state.tiltDrag<10?'Low':state.tiltDrag>70?'High':'Medium';$('#tiltOut').textContent=Math.round(state.tilt)+'°';$('#ffOut').textContent=state.ffLock?'Locked':'Relative';$('#ff').disabled=state.ffLock;$('#ffLock').textContent=state.ffLock?'Unlock F.f':'Secure F.f lock';$('#ffLock').setAttribute('aria-pressed',String(state.ffLock));
  for(const input of $$('[data-state-key]')){input.value=state[input.dataset.stateKey];input.disabled=!!(input.dataset.lock&&state[input.dataset.lock]);}
  $('#tilt').disabled=state.tiltLock||state.horizontalLock;
}
for(const key of ['plate','counterbalance','tiltDrag','tilt','ff'])$('#'+key).oninput=e=>{if(key==='ff'&&state.ffLock)return;setValue(key,Number(e.target.value));};
$('#ffLock').onclick=()=>{state.ffLock=!state.ffLock;applyPose();select(state.ffLock?'lens.ff.lock':'lens.ff.adjust',true);};

function setTab(tab){
  if(!['explore','balance','backfocus','sources'].includes(tab))return;stopRelease();state.tab=tab;$$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  for(const name of ['explore','balance','backfocus','sources'])$('#'+name+'Panel').hidden=name!==tab;$('.inspector').scrollTop=0;
  if(tab==='balance'){state.pan=0;state.panLock=true;state.tiltLock=false;state.horizontalLock=false;if(!state.tilt)state.tilt=25;setScope('rig',false);select('head.counterbalance');view('side');applyPose();updateBalance();}
  if(tab==='backfocus'){state.pan=0;state.tilt=0;state.plate=0;applyPose();setScope('lens',false);showStep(step);}
  requestDraw();
}
$$('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));$$('[data-scope]').forEach(b=>b.onclick=()=>{const scope=b.dataset.scope;setScope(scope);if(scope==='head'&&byId[state.selected].assembly!=='head')select('head.plate');if(scope==='lens'&&byId[state.selected].assembly!=='lens')select('lens.housing');});$('#view').onchange=e=>view(e.target.value);
function updateBalance(){
  let title='Balanced example',message=holding?'Release at a tilt to see it hold.':'The modeled rig holds its angle.';
  if(Math.abs(state.plate)>4){title=state.plate<0?'Payload too far forward':'Payload too far rearward';message='Support near level and center the payload over the tilt axis first.';}
  else if(state.counterbalance<46){title='Too little counterbalance';message='On release, gravity takes the camera farther into the tilt.';}
  else if(state.counterbalance>54){title='Too much counterbalance';message='On release, the spring pulls the camera toward level.';}
  if(state.tiltLock||state.horizontalLock){title='Tilt is locked';message='A locked axis hides balance. Release the lock while supporting the real rig.';}
  $('#balanceTitle').textContent=title;$('#balanceMessage').textContent=message;$('#balanceDot').style.background=title==='Balanced example'?'var(--status)':'var(--accent)';
}
function stopRelease(){if(animation)cancelAnimationFrame(animation);animation=0;holding=true;$('#release').textContent='Release support';}
function release(){
  if(!holding){stopRelease();updateBalance();return;}if(state.tiltLock||state.horizontalLock){updateBalance();return;}
  holding=false;$('#release').textContent='Hold camera';let previous=0,elapsed=0,velocity=0;
  function tick(time){
    if(holding||disposed||document.hidden){stopRelease();return;}
    const dt=previous?Math.min((time-previous)/1000,.032):.016;previous=time;elapsed+=dt;
    // Qualitative gravity, offset and spring response; deliberately not a physical load calculation.
    const spring=(50-state.counterbalance)/50,angle=T.MathUtils.degToRad(state.tilt);
    const torque=Math.sin(angle)*spring*45+state.plate*.42*Math.cos(angle);
    const damping=2.9+state.tiltDrag*.13;velocity+=(torque-damping*velocity)*dt;state.tilt=T.MathUtils.clamp(state.tilt+velocity*dt,-58,58);
    applyPose();updateBalance();if(elapsed>8||Math.abs(state.tilt)>=58){animation=0;holding=true;$('#release').textContent='Release support';return;}animation=requestAnimationFrame(tick);
  }
  animation=requestAnimationFrame(tick);
}
$('#release').onclick=release;$('#resetBalance').onclick=()=>{stopRelease();Object.assign(state,{plate:0,counterbalance:50,tiltDrag:0,tilt:25,pan:0,panLock:true,tiltLock:false,horizontalLock:false});applyPose();updateBalance();view('side');};
$$('[data-example]').forEach(b=>b.onclick=()=>{stopRelease();Object.assign(state,{plate:0,counterbalance:b.dataset.example==='low'?15:b.dataset.example==='high'?85:50,tiltDrag:0,tilt:25,tiltLock:false,horizontalLock:false});applyPose();updateBalance();release();});

backFocusSteps.forEach((_,i)=>{const b=document.createElement('button');b.textContent=i+1;b.setAttribute('aria-label',`Back-focus step ${i+1}`);b.onclick=()=>showStep(i);$('#steps').append(b);});
function showStep(index){step=T.MathUtils.clamp(index,0,backFocusSteps.length-1);const item=backFocusSteps[step];$('#stepCount').textContent=`STEP ${step+1} / ${backFocusSteps.length}`;$('#stepTitle').textContent=item.title;$('#stepText').textContent=item.text;$('#previousStep').disabled=step===0;$('#nextStep').textContent=step===backFocusSteps.length-1?'Start again ↺':'Next step →';[...$('#steps').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));select(item.id);view(step<2?'lens':'lensRear');}
$('#previousStep').onclick=()=>showStep(step-1);$('#nextStep').onclick=()=>showStep(step===backFocusSteps.length-1?0:step+1);
for(const source of Object.values(sources)){const a=document.createElement('a');a.href=source.url;a.textContent=source.label+' ↗';a.target='_blank';a.rel='noopener';$('#sourceLinks').append(a);}

function renderFailure(message){failed=true;$('#referenceStatus').textContent='3D unavailable · the full text control guide is available.';stopRelease();$('#loading').hidden=true;$('#fallback').hidden=false;$('#focusMarker').hidden=true;$('#renderStatus').textContent=message;}
async function refreshReference() {
  if(!rig||disposed)return;
  const request=++referenceRequest;referenceController?.abort();referenceController=new AbortController();
  const controller=referenceController,timer=setTimeout(()=>controller.abort(),15000);
  const status=$('#referenceStatus');status.textContent='Loading the Cartoni reference…';$('#reloadReference').disabled=true;
  reference={...reference,status:'loading'};
  try {
    const result=await loadReference(MANIFEST_URL,{signal:controller.signal});
    if(disposed||request!==referenceRequest){disposeTree(result.root);return;}
    try{rig.installHead(result.root);}catch(error){disposeTree(result.root);throw error;}
    reference={status:'ready',representation:'GLB',revision:result.manifest.revision};$('#referenceNotice').hidden=true;
    rig.setPose(state);rig.setScope(state.scope);rig.setHighlight(state.selected);requestDraw();
    status.textContent='Cartoni reference loaded · inspection model 1.0';status.dataset.state='ready';
  } catch(error) {
    if(disposed||request!==referenceRequest)return;
    reference={...reference,status:'error',error:error.message};
    status.textContent=`Cartoni reference could not load. ${reference.representation==='GLB'?'The last valid model is retained.':'The procedural model and control guide remain available.'} Retry from Sources.`;status.dataset.state='error';$('#referenceNotice').textContent=status.textContent;$('#referenceNotice').hidden=false;
  } finally {clearTimeout(timer);if(request===referenceRequest&&!disposed)$('#reloadReference').disabled=false;}
}
$('#reloadReference').onclick=refreshReference;

function initialize(){
  try{
    scene=new T.Scene();scene.background=new T.Color(document.body.classList.contains('dark')?0x253832:0xe9eae0);scene.fog=new T.Fog(scene.background,5,12);
    camera=new T.PerspectiveCamera(38,1,.01,30);renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
    host.prepend(renderer.domElement);scene.add(new T.HemisphereLight(0xfaf9ed,0x5a7163,2.4));
    const key=new T.DirectionalLight(0xfff0d8,3.3);key.position.set(2,4,-2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=2;key.shadow.camera.bottom=-2;key.shadow.bias=-.001;scene.add(key);
    const fill=new T.DirectionalLight(0xcde8ed,2);fill.position.set(-2,1,2);scene.add(fill);
    const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.295;floor.receiveShadow=true;scene.add(floor);
    const grid=new T.GridHelper(6,24,0x94a694,0xb5c2ae);grid.position.y=-1.294;grid.material.transparent=true;grid.material.opacity=.16;scene.add(grid);
    rig=createCameraRig(scene);rig.setPose(state);rig.setScope(state.scope);rig.setHighlight(state.selected);failed=false;$('#loading').hidden=true;$('#fallback').hidden=true;
    resize();view('overview');bindPointer(renderer.domElement);observer.observe(host);
    renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();renderFailure('Graphics context lost');});
    renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload());requestDraw();refreshReference();
  }catch(error){console.error('Camera rig renderer:',error);renderFailure('3D unavailable · guide ready');}
}
const observer=new ResizeObserver(resize);
function pick(x,y){if(!renderer||failed)return;const r=host.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(rig.root,true).find(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent;}return !h.object.userData.label;});if(!hit)return;for(let o=hit.object;o;o=o.parent)if(byId[o.userData.componentId]){select(o.userData.componentId);if(state.tab!=='explore')setTab('explore');return;}}
function bindPointer(canvas){
  const pointers=new Map();let down=null,last=null,travel=0,pinch=0,multi=false;
  const end=e=>{if(!pointers.has(e.pointerId))return;if(!multi&&travel<5&&down)pick(e.clientX,e.clientY);pointers.delete(e.pointerId);if(!pointers.size){down=null;last=null;multi=false;}else last=[...pointers.values()][0];pinch=0;};
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});last={x:e.clientX,y:e.clientY};if(pointers.size===1){down=last;travel=0;multi=false;}else{multi=true;const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}});
  canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>=2){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0&&d>0)distance=T.MathUtils.clamp(distance*pinch/d,.15,8);pinch=d;multi=true;}else if(last){const dx=e.clientX-last.x,dy=e.clientY-last.y;travel+=Math.hypot(dx,dy);if(e.shiftKey){const right=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);target.addScaledVector(right,-dx*distance/host.clientHeight).addScaledVector(up,dy*distance/host.clientHeight);}else{yaw-=dx*.008;elevation=T.MathUtils.clamp(elevation+dy*.006,-.45,1.54);}}last={x:e.clientX,y:e.clientY};requestDraw();});
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);down=null;last=null;multi=true;pinch=0;});
  canvas.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);if(!pointers.size){down=null;last=null;pinch=0;}});
  canvas.addEventListener('wheel',e=>{e.preventDefault();distance=T.MathUtils.clamp(distance*Math.exp(e.deltaY*.001),.15,8);requestDraw();},{passive:false});
}
$('#left').onclick=()=>{yaw+=.28;requestDraw();};$('#right').onclick=()=>{yaw-=.28;requestDraw();};$('#zoomIn').onclick=()=>{distance=Math.max(.15,distance*.82);requestDraw();};$('#zoomOut').onclick=()=>{distance=Math.min(8,distance*1.22);requestDraw();};$('#resetView').onclick=()=>view('overview');
host.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','r','R'].includes(e.key))e.preventDefault();if(e.key==='ArrowLeft')yaw+=.15;if(e.key==='ArrowRight')yaw-=.15;if(e.key==='ArrowUp')elevation=Math.min(1.54,elevation+.12);if(e.key==='ArrowDown')elevation=Math.max(-.45,elevation-.12);if(['+','='].includes(e.key))distance=Math.max(.15,distance*.85);if(e.key==='-')distance=Math.min(8,distance*1.15);if(e.key.toLowerCase()==='r')view('overview');requestDraw();});
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('#renderStatus').textContent='Fullscreen unavailable in this browser';}};
$('#retry').onclick=()=>location.reload();document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRelease();else requestDraw();});
window.addEventListener('pagehide',()=>{disposed=true;referenceController?.abort();stopRelease();if(frame)cancelAnimationFrame(frame);observer.disconnect();rig?.dispose();if(scene)disposeTree(scene);renderer?.dispose();});

renderOptions();initialize();let initial='';try{initial=decodeURIComponent(location.hash.slice(1));}catch{}select(Object.hasOwn(byId,initial)?initial:'lens.housing',Object.hasOwn(byId,initial));syncInputs();showStep(0);select(Object.hasOwn(byId,initial)?initial:'lens.housing');view(Object.hasOwn(byId,initial)?byId[initial].view:'overview');
if(initial&&!Object.hasOwn(byId,initial))select(initial);
window.addEventListener('pageshow',event=>{if(event.persisted&&disposed)location.reload();});
window.addEventListener('hashchange',()=>{let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{id='invalid';}select(id||'lens.housing',true);});
// Inspection state is separate from the original Ion / SmartFade storage and bridge.
window.cameraRigWorkbench={definition,components,get state(){return {...state};},get rendererReady(){return !!renderer&&!failed&&!disposed;},get componentCount(){return rig?.parts.size||0;},get reference(){return {...reference};}};
