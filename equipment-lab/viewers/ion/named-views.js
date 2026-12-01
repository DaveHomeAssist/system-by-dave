import {EQUIPMENT_ID,normalizeViewState} from './panel-contract.js';
export const NAMED_VIEWS_KEY='ion-named-views-v1';
const LIMIT=20;
const nameOf=value=>typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,60):'';
// View bookmarks deliberately exclude practice levels, interaction mode and panel preferences.
export function captureNamedView(input,components,equipment=EQUIPMENT_ID){
 const state=normalizeViewState(input,components,equipment);
 if(!state?.camera||!state.assembly)return null;
 let selected=state.selected&&((state.assembly==='ion'&&state.selected.startsWith('wing'))||(state.assembly==='wing'&&state.selected.startsWith('ion')))?undefined:state.selected;
 if(!selected){const fallback=equipment==='etc-smartfade-1248'?'sf1248.fader.01':state.assembly==='wing'?'wing-upper-01-fader':'ion-about';if(Object.hasOwn(components,fallback))selected=fallback;}
 return {version:1,equipment,assembly:state.assembly,...(selected?{selected}:{}),photo:state.photo===true,camera:state.camera};
}
export function createNamedViewStore({storage,components,equipment=EQUIPMENT_ID,key=NAMED_VIEWS_KEY}){
 let items=[],sessionOnly=false,warning='';
 function read(){
  if(sessionOnly)return;
  try{
   const raw=storage?.getItem(key);
   if(!storage)throw Error('Storage unavailable');
   if(!raw){items=[];return;}
   const doc=JSON.parse(raw);
   if(doc.version!==1||!Array.isArray(doc.views)||doc.views.length>LIMIT)throw Error('Unsupported data');
   const seen=new Set();
   items=doc.views.map(item=>{
    const view=captureNamedView(item?.view,components,equipment),name=nameOf(item?.name);
    if(!view||!name||typeof item.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||seen.has(item.id))throw Error('Invalid view');
    seen.add(item.id);return {id:item.id,name,view};
   });
  }catch{sessionOnly=true;warning='Saved views are unavailable. Changes last for this session only; existing saved data is preserved.';}
 }
 function write(){try{if(!sessionOnly)storage.setItem(key,JSON.stringify({version:1,views:items}));}catch{sessionOnly=true;warning='Browser storage is unavailable. Changes last for this session only.';}}
 function result(item){return {ok:true,item:structuredClone(item),warning};}
 function apply(action,{id,name,state}={}){
  read();const index=items.findIndex(v=>v.id===id),label=nameOf(name);
  if(action!=='create'&&index<0)return {ok:false,message:'That view is no longer available. Choose another view.'};
  if(['create','rename'].includes(action)){
   if(!label)return {ok:false,message:'Enter a name for this view.'};
   if(items.some(v=>(action==='create'||v.id!==id)&&v.name.toLocaleLowerCase()===label.toLocaleLowerCase()))return {ok:false,message:'That name is already used. Choose another name or update the existing view.'};
  }
  if(action==='create'||action==='update'){
   const view=captureNamedView(state,components,equipment);if(!view)return {ok:false,message:'A valid camera view is not available yet.'};
   if(action==='create'){
    if(items.length>=LIMIT)return {ok:false,message:'You have 20 views. Delete an unused view before saving another.'};
    const entry={id:'view_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10),name:label,view};items.push(entry);write();return result(entry);
   }
   items[index]={...items[index],view};
  }else if(action==='rename')items[index]={...items[index],name:label};
  else if(action==='delete'){const removed=items.splice(index,1)[0];write();return result(removed);}
  else return {ok:false,message:'Unknown view action.'};
  write();return result(items[index]);
 }
 return {list(){read();return structuredClone(items);},apply,get warning(){return warning;}};
}
export function mountNamedViews({document,win,getState,restore,components,onLayout,equipment=EQUIPMENT_ID,key=NAMED_VIEWS_KEY}){
 const $=id=>document.querySelector('#'+id);let storage;try{storage=win.localStorage;}catch{}
 const store=createNamedViewStore({storage,components,equipment,key});let current='';
 function refresh(id=current){
  const items=store.list();$('namedViewList').replaceChildren();
  const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=items.length?'Choose a saved view…':'No saved views yet';$('namedViewList').append(placeholder);
  for(const item of items){const option=document.createElement('option');option.value=item.id;option.textContent=item.name;$('namedViewList').append(option);}
  current=items.some(v=>v.id===id)?id:'';$('namedViewList').value=current;
  for(const action of ['Open','Update','Rename','Delete'])$('namedView'+action).disabled=!current;
  if(store.warning)$('namedViewStatus').textContent=store.warning;
 }
 function open(value){$('namedViewsPanel').hidden=!value;$('namedViewsToggle').setAttribute('aria-expanded',String(value));if(value){refresh();$('namedViewName').focus?.();}else $('namedViewsToggle').focus?.();onLayout?.();}
 $('namedViewsToggle').onclick=()=>open($('namedViewsPanel').hidden);
 $('namedViewsClose').onclick=()=>open(false);
 $('namedViewList').onchange=()=>{current=$('namedViewList').value;const item=store.list().find(v=>v.id===current);$('namedViewName').value=item?.name||'';refresh();};
 function mutate(action){
  const result=store.apply(action,{id:current,name:$('namedViewName').value,state:getState()});
  if(!result.ok){$('namedViewStatus').textContent=result.message;return;}
  refresh(action==='delete'?'':result.item.id);
  $('namedViewStatus').textContent=({create:'Saved ',update:'Updated ',rename:'Renamed ',delete:'Deleted '}[action])+result.item.name+'. '+(result.warning||'Stored in this browser.');
  if(action==='delete')$('namedViewName').value='';
 }
 $('namedViewSave').onclick=()=>mutate('create');$('namedViewUpdate').onclick=()=>mutate('update');$('namedViewRename').onclick=()=>mutate('rename');$('namedViewDelete').onclick=()=>mutate('delete');
 $('namedViewOpen').onclick=()=>{const item=store.list().find(v=>v.id===current);if(!item){refresh();$('namedViewStatus').textContent='That view is no longer available.';return;}
  const ok=restore(item.view);$('namedViewStatus').textContent=ok?'Opened '+item.name+'. Practice levels are unchanged.':'This view could not be restored.';
 };
 $('namedViewsPanel').addEventListener?.('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();open(false);}});
 win.addEventListener?.('storage',event=>{if(event.key===key)refresh();});
 refresh();return {store,refresh};
}
