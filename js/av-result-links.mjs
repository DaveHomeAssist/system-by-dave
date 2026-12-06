import { readLength } from './av-length.mjs';

// Each entry names the exact public controls needed to reproduce one result.
const panels = {
  'bandwidth-fit':'bw-timing bw-chroma bw-depth bw-link bw-peak',
  'timecode-math':'tc-rate tc-numbering tc-start tc-operation tc-amount',
  'led-pitch':'nearest budget camera','back-row':'back image raster element','camera-width':'sensor focal subject',
  uplink:'speed reserve other dante danteRate aes67 channels ndi ndiRate',poe:'powerTotal allocated count watts perPort',
  fiber:'txMin sensitivity length lossKm pairs perPair splices perSplice extraLoss fiberReserve txMax receiverMax minimumLoss',
  power:'mode volts factor a b c balanced reserve',beam:'throw angle',patch:'protocol universe address footprint count',
  color:'sampling',levels:'level reference',
};
const lengthFields=new Set(['nearest','back','image','subject','length','throw']);
const unitFor={ 'led-pitch':'units','back-row':'units','camera-width':'units',fiber:'length-unit',beam:'units' };
const current=new URLSearchParams(location.search);
const units=['m','ft','ftin'];
function allowed(field,value,unit) {
  if(value.length>36)return false;
  if(field instanceof HTMLSelectElement)return Array.from(field.options).some(option=>option.value===value);
  if(lengthFields.has(field.id))return Number.isFinite(readLength(value,unit));
  if(field.id==='tc-start')return /^\d\d:\d\d:\d\d[:;]\d\d$/.test(value);
  if(field.id==='tc-amount')return /^-?(?:\d{1,9}|\d\d:\d\d:\d\d[:;]\d\d)$/.test(value);
  if(value==='')return ['bw-peak','txMax','receiverMax','minimumLoss'].includes(field.id);
  if(!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value))return false;
  const number=Number(value);
  return Number.isFinite(number)&&(!field.min||number>=Number(field.min))&&(!field.max||number<=Number(field.max));
}
function install(section,id) {
  const controls=panels[id].split(' ').map(name=>document.getElementById(name));
  if(controls.some(element=>!element))return;
  const unit=unitFor[id]?document.getElementById(unitFor[id]):null;
  const actions=document.createElement('div');
  actions.className='av-result-links';
  const share=document.createElement('button'), expanded=document.createElement('div');
  const link=document.createElement('a'), copy=document.createElement('button'), message=document.createElement('span');
  share.type=copy.type='button';
  share.textContent='Share result';share.setAttribute('aria-expanded','false');
  expanded.hidden=true;expanded.id='share-'+id;share.setAttribute('aria-controls',expanded.id);
  link.textContent='Open result link';copy.textContent='Copy link';message.setAttribute('role','status');
  expanded.append(link,copy);actions.append(share,expanded,message);section.append(actions);
  function clear(){
    expanded.hidden=true;share.setAttribute('aria-expanded','false');link.removeAttribute('href');message.textContent='';
  }
  function urlFor() {
    const url=new URL(location.pathname,location.origin);
    url.searchParams.set('calc',id);
    if(unit){if(!units.includes(unit.value))return null;url.searchParams.set('unit',unit.value);}
    for(const field of controls){
      if(!allowed(field,field.value,unit?.value))return null;
      url.searchParams.set('in.'+field.id,field.value);
    }
    url.hash=id;return url.href;
  }
  share.addEventListener('click',()=>{
    if(!expanded.hidden){clear();return;}
    const url=urlFor();
    if(!url){message.textContent='Check the calculation inputs before sharing.';return;}
    link.href=url;expanded.hidden=false;share.setAttribute('aria-expanded','true');
  });
  copy.addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(link.href);message.textContent='Link copied.';}
    catch {link.focus();message.textContent='Use the link menu to copy the address.';}
  });
  for(const field of [...controls,...(unit?[unit]:[])]){
    field.addEventListener('input',clear);field.addEventListener('change',clear);
  }
  if(current.get('calc')!==id)return;
  const statedUnit=current.get('unit');
  const supplied=controls.map(field=>current.get('in.'+field.id));
  if((unit&&!units.includes(statedUnit)) || supplied.some((value,index)=>value===null||!allowed(controls[index],value,statedUnit))) {
    message.textContent='The shared inputs are incomplete or invalid. Showing the calculator defaults.';return;
  }
  // Apply only after all fields have passed validation, in dependency order
  // (for example, changing the supply mode selects its default voltage).
  for(const [i,field] of controls.entries()){
    field.value=supplied[i];
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.dispatchEvent(new Event('change',{bubbles:true}));
  }
  message.textContent='Shared calculation loaded.';
}
// Deferred calculator modules have initialized options, defaults and their listeners by load.
function mount(){for(const id of Object.keys(panels)){const section=document.getElementById(id);if(section)install(section,id);}}
if(document.readyState==='complete')mount();else window.addEventListener('load',mount,{once:true});
