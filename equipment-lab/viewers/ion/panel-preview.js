import {mountGearPanel} from './panel-host.js';
import {EQUIPMENT_ID} from './panel-contract.js';
const $=selector=>document.querySelector(selector),panels=new Map(),key='ion.panelPreview.view.v1';
const status=text=>{$('#status').textContent=text;};
function availability(){for(const id of ['#addIon','#addWing','#addIO','#addSmartFade'])$(id).disabled=panels.size>=4;}
function add(gear,state,id=crypto.randomUUID()){
 if(panels.size>=4||!['ion','wing','smartfade1248'].includes(gear)||panels.has(id))return;
 const card=$('#panelTemplate').content.firstElementChild.cloneNode(true);
 card.querySelector('h2').textContent=gear==='smartfade1248'?'ETC SmartFade 1248 · prototype':gear==='ion'?(state?.selected?.startsWith('ion-rear-')?'ETC Ion · Rear I/O':'ETC Ion'):'Universal 2×20 · 40 faders';
 $('#panels').append(card);
 const entry={id,gear,card,state:state||{version:1,equipment:gear==='smartfade1248'?'etc-smartfade-1248':EQUIPMENT_ID,assembly:gear,selected:gear==='smartfade1248'?'sf1248.fader.01':gear==='ion'?'ion-about':'wing-upper-01-fader',inspector:false}};
 panels.set(id,entry);
 entry.host=mountGearPanel({workspaceView:'preview',panelInstanceId:id,container:card.querySelector('.gear-panel-mount'),src:new URL('./?gear='+gear,location.href).href,initialState:entry.state,theme:$('#palette').value,onState:value=>{entry.state=value;}});
 card.querySelector('[data-action=maximize]').onclick=event=>{const active=card.classList.toggle('maximized');event.currentTarget.textContent=active?'Restore size':'Maximize';event.currentTarget.setAttribute('aria-label',active?'Restore panel size':'Maximize panel');event.currentTarget.setAttribute('aria-pressed',String(active));};
 card.querySelector('[data-action=close]').onclick=()=>{entry.host.dispose();card.remove();panels.delete(id);availability();$('#addIon').focus();status('Panel closed. Save view to keep this arrangement.');};
 availability();
}
$('#addIO').onclick=()=>add('ion',{version:1,equipment:EQUIPMENT_ID,assembly:'ion',selected:'ion-rear-panel',inspector:false,camera:{aspect:1,yaw:Math.PI,pitch:.16,distance:.72,target:[-.246,.0314,-.232]}});
$('#addSmartFade').onclick=()=>add('smartfade1248');
$('#addIon').onclick=()=>add('ion');$('#addWing').onclick=()=>add('wing');
$('#layout').onchange=event=>{$('#panels').dataset.layout=event.target.value;};
$('#palette').onchange=event=>{document.body.dataset.theme=event.target.value;for(const panel of panels.values())panel.host.setTheme(event.target.value);};
$('#save').onclick=()=>{try{const value={version:1,layout:$('#layout').value,theme:$('#palette').value,panels:[...panels.values()].map(({id,gear,state})=>({id,gear,state}))};localStorage.setItem(key,JSON.stringify(value));status('View saved on this device, including model selection, camera, inspector and practice levels.');}catch{status('Browser storage is unavailable. This view remains open for this visit.');}};
function restore(){
 let value;try{const raw=localStorage.getItem(key);if(!raw)return false;value=JSON.parse(raw);}catch{status('Saved view could not be read. It has been left in place.');return false;}
 if(value?.version!==1||!Array.isArray(value.panels)||value.panels.length>4||!value.panels.every(p=>p&&typeof p.id==='string'&&p.id.length<=80&&['ion','wing','smartfade1248'].includes(p.gear))||new Set(value.panels.map(p=>p.id)).size!==value.panels.length){status('Saved view is not supported. It has been left in place.');return false;}
 for(const panel of panels.values()){panel.host.dispose();panel.card.remove();}panels.clear();
 $('#layout').value=['split','stack','narrow'].includes(value.layout)?value.layout:'split';$('#panels').dataset.layout=$('#layout').value;
 $('#palette').value=['light','dark','white','black'].includes(value.theme)?value.theme:'dark';document.body.dataset.theme=$('#palette').value;
 for(const panel of value.panels)add(panel.gear,panel.state,panel.id);availability();status('Saved view restored.');return true;
}
$('#restore').onclick=()=>{if(!restore())status('No usable saved view. Save the current arrangement first.');};
if(!restore()){add('ion');add('wing');status('Two independent equipment panels. Choose a control in either viewer.');}
document.addEventListener('keydown',event=>{if(event.key==='Escape')for(const panel of panels.values())if(panel.card.classList.contains('maximized'))panel.card.querySelector('[data-action=maximize]').click();});
window.addEventListener('pagehide',event=>{if(!event.persisted)for(const panel of panels.values())panel.host.dispose();});
