import {PANEL_PROTOCOL,PANEL_VERSION,EQUIPMENT_ID,HOST_ORIGINS,validEnvelope} from './panel-contract.js';

export function connectPanel({win=window,getState,restore,select,focus,reset,setTheme,equipment=EQUIPMENT_ID}) {
 if(win.parent===win || new URLSearchParams(win.location.search).get('sbdEmbed')!=='panel') return {notify(){},dispose(){}};
 const allowed=new Set([win.location.origin,...HOST_ORIGINS]);
 let peer=null,timer=null;
 const send=(type,extra={})=>{if(peer)win.parent.postMessage({protocol:PANEL_PROTOCOL,version:PANEL_VERSION,session:peer.session,type,equipment,...extra},peer.origin);};
 const receive=event=>{
  const msg=event.data;
  if(event.source!==win.parent || !allowed.has(event.origin) || !validEnvelope(msg))return;
  if(msg.type==='connect') {
   peer={origin:event.origin,session:msg.session};
   if(msg.state)restore(msg.state);
   if(['light','dark','white','black'].includes(msg.theme))setTheme(msg.theme);
   send('ready',{state:getState()});return;
  }
  if(!peer || event.origin!==peer.origin || msg.session!==peer.session)return;
  if(msg.type==='restore')restore(msg.state);
  else if(msg.type==='select' && typeof msg.component==='string' && msg.component.length<100)select(msg.component,msg.focus===true);
  else if(msg.type==='focus')focus();
  else if(msg.type==='reset')reset();
  else if(msg.type==='theme' && ['light','dark','white','black'].includes(msg.theme))setTheme(msg.theme);
  else return;
  send('state',{state:getState()});
 };
 win.addEventListener('message',receive);
 return {
  notify(){if(!peer||timer!==null)return;timer=win.setTimeout(()=>{timer=null;send('state',{state:getState()});},160);},
  dispose(){win.removeEventListener('message',receive);if(timer!==null)win.clearTimeout(timer);timer=null;peer=null;}
 };
}
