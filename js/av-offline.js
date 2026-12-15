/* One cache owner per AV origin. Readiness means control AND this entry's assets exist. */
(function(global){
  'use strict';
  const root=document.documentElement;
  const isThrowline=location.pathname.includes('/ProjectorThrow/');
  const isLed=location.pathname.includes('led-wall-calculator');
  // The site root is wherever js/sbd-registry.js was loaded from; /av/ and / both resolve there.
  const registryScript=document.querySelector('script[src*="sbd-registry.js"]');
  const base=registryScript?new URL('../',registryScript.src):new URL(isThrowline?'../':'./',location.href);
  let badge;
  function report(state,text){root.dataset.workspaceOffline=state;if(badge)badge.textContent=text;}
  async function check(repair=false){
    if(!isSecureContext||!('serviceWorker' in navigator)||!('caches' in global)){report('unavailable','Offline cache unavailable');return false;}
    delete root.dataset.workspaceOfflineTotal;
    delete root.dataset.workspaceOfflineMissing;
    report('preparing','Preparing offline use');
    try{
      const registration=await navigator.serviceWorker.register(new URL('av-suite-worker.js',base));
      if(!registration.active){
        let timer;
        try {
          await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{
            timer=setTimeout(()=>reject(new Error('Offline install incomplete')),45000);
          })]);
        } finally {clearTimeout(timer);}
      }
      const ready=async()=>{
        const controller=navigator.serviceWorker.controller;if(!controller)return false;
        const requestRepair=repair;repair=false;
        const info=await new Promise(resolve=>{
          const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();resolve(null);},requestRepair?30000:5000);
          channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data);};
          controller.postMessage({type:requestRepair?'SBD_OFFLINE_REPAIR':'SBD_OFFLINE_VERSION'},[channel.port2]);
        });
        if(!info||info.error||!Array.isArray(info.missing)||info.version!==(global.AVWorkspaceVersion||(global.SBD_REGISTRY&&global.SBD_REGISTRY.version)))return false;
        const assets=[new URL(location.pathname+(location.pathname.endsWith('/')?'index.html':''),location.origin).href,...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(el=>el.src||el.href)];
        if(isThrowline)assets.push(new URL('ProjectorThrow/throwline-scene-state.js',base).href);
        else if(isLed)assets.push(...['data/led-cabinet-catalog.v1.json','ProjectorThrow/vendor/three/three.module.min.js','ProjectorThrow/vendor/three/three.core.min.js','ProjectorThrow/vendor/three/addons/controls/OrbitControls.js'].map(path=>new URL(path,base).href));
        const cache=await caches.open(info.cache);
        const matches=await Promise.all(assets.filter(url=>new URL(url).origin===location.origin).map(url=>cache.match(url,{ignoreSearch:true})));
        if(matches.some(item=>!item))return false;
        const missing=info.missing.length;
        if(Number.isInteger(info.total))root.dataset.workspaceOfflineTotal=String(info.total);
        root.dataset.workspaceOfflineMissing=String(missing);
        report('ready',missing?'This tool is saved. '+missing+' other files still need a connection.':'Offline ready');
        return true;
      };
      if(await ready())return true;
      registration.active?.postMessage({type:'SBD_CLAIM_CLIENTS'});
      return await new Promise(resolve=>{
        const timer=setTimeout(()=>finish(false),45000);
        const poll=setInterval(async()=>{try{if(await ready())finish(true);}catch{finish(false);}},1000);
        function finish(ok){clearTimeout(timer);clearInterval(poll);if(!ok)report('partial','Offline not ready — stay online');resolve(ok);}
      });
    }catch(error){report('error','Offline unavailable — keep connection');return false;}
  }
  /* Saved AV data lives only in this browser. Ask once per load for persistent
     storage so iOS/Safari and Chromium are less likely to evict it (AUD-017).
     Firefox asks the user with a permission prompt, so it is skipped there.
     The outcome is recorded on data-storage-persisted; nothing else changes. */
  async function persistStorage(){
    const storage=navigator.storage;
    if(!isSecureContext||!storage||typeof storage.persist!=='function')return null;
    try{
      let persisted=typeof storage.persisted==='function'?await storage.persisted():false;
      if(!persisted&&!/\bFirefox\//.test(navigator.userAgent))persisted=await storage.persist();
      root.dataset.storagePersisted=String(Boolean(persisted));
      return Boolean(persisted);
    }catch{return null;}
  }
  let pending;
  function prepare(repair=false){
    if(!pending)pending=check(repair).finally(()=>{pending=null;});
    return pending;
  }
  global.AVOffline={prepare,persistStorage};
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(badge)prepare();});
  global.addEventListener('online',()=>{if(badge)prepare(true);});
  function start(){persistStorage();badge=document.getElementById('workspaceOffline');if(badge)prepare();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
