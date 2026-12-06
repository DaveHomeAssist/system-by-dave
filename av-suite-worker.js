'use strict';

/* Offline cache worker for the AV Suite. The asset manifest and cache version
   come from js/sbd-registry.js — the single source of truth for tools. Bump
   SBD_REGISTRY.version and update this worker when a cached asset changes so
   installed clients discover a new cache generation. Scripts and styles use
   network-first loading so an online return does not pair new HTML with stale
   cached application code. */
importScripts('./js/sbd-registry.js');

// Offline recovery: return directly to the cached native console.
// November 3: refresh the Throwline inspection viewer with this cache generation.
// November 12: add the Equipment Lab projector package to this cache generation.
// November 14: report optional assets that failed to cache, and request persistent storage.
// November 27: cache the shared keyboard shortcuts used by offline workspaces.
// December 4: cache the refreshed PixelForge launcher and its editor chunks.
// December 4: refresh the console bundle with the Signal Flow lanes.
// December 4: cache the console bundle with Signal Flow bulk devices.
// December 5: cache the updated Throwline Stage 3D controls and viewport.
var CACHE_PREFIX='sbd-av-suite-';
var CACHE_NAME=CACHE_PREFIX+self.SBD_REGISTRY.version;
var OFFLINE_ASSETS=self.SBD_REGISTRY.offlineAssets();
var OFFLINE_URLS=OFFLINE_ASSETS.map(function(asset){return new URL(asset,self.registration.scope).href;});

// Installed camera-rig viewers can finish reading their original checksum pair.
var RIG_CURRENT = './equipment-lab/runtime/camera-rig/';
var RIG_PREVIOUS = './equipment-lab/data/models/fmp.camerarig.inspection/';
var RIG_MIGRATION = [
  {old:'fmp.camerarig.manifest.json', now:'manifest.json', backup:'legacy-manifest'},
  {old:'fmp.camerarig.definition.json', now:'definition.json', backup:'legacy-definition'},
  {old:'fmp.camerarig.inspection.glb', now:'model.glb'}
];
var LAB_RENAMES = [
  {old:'./equipment-lab/data/catalog.json',asset:'./equipment-lab/runtime/catalog.json',saved:'./equipment-lab/runtime/previous-catalog'},
  {old:'./equipment-lab/previews/fmp-rig.jpg',asset:'./equipment-lab/previews/broadcast-camera-assembly.jpg'}
];
function rigUrl(base,name){return new URL(base+name,self.registration.scope).href;}
function rigAlias(request){
  if(request.method!=='GET')return null;
  var url=new URL(request.url);
  url.search='';url.hash='';
  for(var asset of LAB_RENAMES) if(url.href===new URL(asset.old,self.registration.scope).href) return asset;
  for(var row of RIG_MIGRATION){
    if(url.href===rigUrl(RIG_PREVIOUS,row.old)) return row;
    // A previous script joining its base to names from the new manifest.
    if(url.href===rigUrl(RIG_PREVIOUS,row.now)) return {now:row.now};
  }
  return null;
}
async function carryRigReceipts(previous,current){
  for(var asset of LAB_RENAMES.filter(function(item){return item.saved;})){
    var archived=await previous.match(new URL(asset.saved,self.registration.scope).href) || await previous.match(new URL(asset.old,self.registration.scope).href);
    if(archived)await current.put(new URL(asset.saved,self.registration.scope).href,archived);
  }
  var receipts=RIG_MIGRATION.filter(function(row){return row.backup;});
  var copies=await Promise.all(receipts.map(async function(row){
    return await previous.match(rigUrl(RIG_CURRENT,row.backup)) || await previous.match(rigUrl(RIG_PREVIOUS,row.old));
  }));
  if(copies.every(Boolean)) await Promise.all(copies.map(function(response,i){
    return current.put(rigUrl(RIG_CURRENT,receipts[i].backup),response);
  }));
}
async function rigResponse(row){
  var cache=await caches.open(CACHE_NAME);
  var backup=row.backup && await cache.match(rigUrl(RIG_CURRENT,row.backup));
  if(row.saved)backup=await cache.match(new URL(row.saved,self.registration.scope).href);
  if(backup)return backup;
  var url=row.asset ? new URL(row.asset,self.registration.scope).href : rigUrl(RIG_CURRENT,row.now);
  return await cache.match(url) || fetch(url);
}

function canonicalUrl(requestUrl){
  var url=new URL(requestUrl);
  url.search='';
  url.hash='';
  // Directory routes use the manifest's index entry; /av/ must reopen the
  // same cached shell that the readiness check verified as /av/index.html.
  if(url.pathname.endsWith('/')&&url.pathname!==new URL('./',self.registration.scope).pathname){
    var indexUrl=new URL('index.html',url).href;
    if(OFFLINE_URLS.indexOf(indexUrl)>=0) return indexUrl;
  }
  return url.href;
}

function isKnownRequest(request){
  var url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin) return false;
  return url.pathname===new URL('./',self.registration.scope).pathname
    || OFFLINE_URLS.indexOf(canonicalUrl(request.url))>=0;
}

function putClean(cache,request,response){
  if(!response||!response.ok||response.type==='opaque') return response;
  cache.put(canonicalUrl(request.url),response.clone()).catch(function(){});
  return response;
}

function cachedResponse(cache,request){
  return cache.match(canonicalUrl(request.url)).then(function(found){
    return found||cache.match(request,{ignoreSearch:true});
  });
}

/* The console shell and its runtime must install for the suite to work offline
   (docs/av-suite-shell.md); everything else is cached as it can be. */
var CRITICAL_ASSETS=[
  './av/index.html',
  './av/assets/av-suite.js',
  './av/assets/av-suite.css',
  './js/sbd-registry.js',
  './js/av-theme-mode.js',
  './js/av-show-site.js',
  './js/av-offline.js',
  './css/sbd-public-nav.css',
  './css/av-theme.css',
  './js/vendor/gsap.min.js',
  './svg/system_by_dave_logo_rust.svg',
  './manifest.json',
  './fonts/dm-sans.woff2',
  './fonts/dm-serif-display.woff2',
  './fonts/dm-serif-display-italic.woff2',
  './fonts/jetbrains-mono.woff2'
];
var OPTIONAL_ASSETS=OFFLINE_ASSETS.filter(function(asset){return CRITICAL_ASSETS.indexOf(asset)<0;});

/* Install reads every asset from the network, past the browser's HTTP cache.
   A copy fetched minutes before a deploy would otherwise be stored as the new
   generation, and images, fonts and data are then served from this cache first. */
function fresh(asset){
  return new Request(new URL(asset,self.registration.scope).href,{cache:'reload'});
}

function cacheOptionalAssets(cache){
  return Promise.all(OPTIONAL_ASSETS.map(function(asset){
    return cache.add(fresh(asset)).then(function(){return {asset:asset,ok:true};}).catch(function(){return {asset:asset,ok:false};});
  }));
}

/* Manifest assets absent from the current cache generation. Computed from the
   cache itself so the answer survives worker restarts. */
var retriedMissing=false;
var repairInFlight=null;
function repairAssets(cache, assets){
  if(!repairInFlight){
    repairInFlight=Promise.all(assets.map(function(asset){
      return cache.add(fresh(asset)).catch(function(){});
    })).finally(function(){repairInFlight=null;});
  }
  return repairInFlight;
}
function missingAssets(){
  return caches.open(CACHE_NAME).then(function(cache){
    return Promise.all(OFFLINE_ASSETS.map(function(asset){
      return cache.match(new URL(asset,self.registration.scope).href,{ignoreSearch:true}).then(function(found){return found?null:asset;});
    }));
  }).then(function(list){return list.filter(Boolean);});
}

self.addEventListener('install',function(event){
  event.waitUntil(caches.open(CACHE_NAME).then(function(cache){
    return cache.addAll(CRITICAL_ASSETS.map(fresh)).then(function(){
      return cacheOptionalAssets(cache).then(async function(results){
        var missing=results.filter(function(row){return !row.ok;});
        if(!self.registration.active)return;
        // Keep a working previous generation when a network interruption would
        // take an already-saved tool away. Never mix releases to fill the gap.
        var names=await caches.keys();
        for(var name of names.filter(function(key){return key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME;})){
          var previous=await caches.open(name);
          await carryRigReceipts(previous,cache);
          for(var row of missing){
            var rig=RIG_MIGRATION.find(function(entry){return row.asset===RIG_CURRENT+entry.now;});
            var alias=LAB_RENAMES.find(function(entry){return row.asset===entry.asset;});
            var oldUrl=rig ? rigUrl(RIG_PREVIOUS,rig.old) : alias && new URL(alias.old,self.registration.scope).href;
            if(await previous.match(new URL(row.asset,self.registration.scope).href)
              || (oldUrl && await previous.match(oldUrl))){
              await caches.delete(CACHE_NAME);
              throw new Error('Update interrupted while saving '+row.asset);
            }
          }
        }
      });
    });
  }).then(function(){
    return self.skipWaiting();
  }));
});

self.addEventListener('activate',function(event){
  event.waitUntil(caches.keys().then(function(names){
    return Promise.all(names.map(function(name){
      if(name.indexOf(CACHE_PREFIX)===0&&name!==CACHE_NAME) return caches.delete(name);
      return Promise.resolve(false);
    }));
  }).then(function(){
    return self.clients.claim();
  }));
});

self.addEventListener('message',function(event){
  if(event.data&&event.data.type==='SKIP_WAITING') self.skipWaiting();
  if(event.data&&event.data.type==='SBD_CLAIM_CLIENTS'&&event.origin===self.location.origin
    &&event.source&&event.source.type==='window'&&event.source.url.indexOf(self.registration.scope)===0){
    // A navigation that was not execution-ready during activation was skipped
    // by clients.claim(). The loaded page can now safely request control.
    event.waitUntil(self.clients.claim());
  }
  if(event.data&&['SBD_OFFLINE_VERSION','SBD_OFFLINE_REPAIR'].includes(event.data.type)&&event.ports&&event.ports[0]){
    var port=event.ports[0];
    var repair=event.data.type==='SBD_OFFLINE_REPAIR';
    function reply(missing){
      port.postMessage({version:self.SBD_REGISTRY.version,cache:CACHE_NAME,total:OFFLINE_ASSETS.length,missing:missing});
    }
    event.waitUntil(missingAssets().then(async function(missing){
      if(!repair)reply(missing);
      if(missing.length&&(repair||!retriedMissing)){
        retriedMissing=true;
        await repairAssets(await caches.open(CACHE_NAME),missing);
      }
      if(repair)reply(await missingAssets());
    }).catch(function(){
      port.postMessage({version:self.SBD_REGISTRY.version,cache:CACHE_NAME,error:'Cache inventory unavailable'});
    }));
  }
});

function inScope(url){
  return url.origin===self.location.origin&&url.href.indexOf(self.registration.scope)===0;
}

/* A page that was never saved for offline use gets this instead of the
   browser's own error page (REL-007). */
function offlinePage(){
  var html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<meta name="robots" content="noindex"><title>Offline \u00b7 AV by Dave</title>'
    +'<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:#f6f1e7;color:#221c16;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}'
    +'@media (prefers-color-scheme:dark){body{background:#15181d;color:#e9eef5}a{color:#f0b35a}}'
    +'main{max-width:34rem}h1{font-size:1.5rem;margin:0 0 .5rem}a{color:#9c4a1c;font-weight:700}'
    +'ul{padding-left:1.2rem}li{margin:.35rem 0}</style></head><body><main>'
    +'<h1>You\u2019re offline</h1><p>This page isn\u2019t saved on this device, so it can\u2019t open without a connection. Your saved AV by Dave work is still here.</p>'
    +'<p><a href="'+new URL('./av/',self.registration.scope).href+'">Open the AV Console</a></p>'
    +'<p>Reconnect and reload to open this page.</p></main></body></html>';
  return new Response(html,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}

/* The saved copy of a known page or, failing that, the saved console. */
function savedPage(cache,request){
  return cachedResponse(cache,request).then(function(found){
    return found||cache.match(new URL('./av/index.html',self.registration.scope).href);
  });
}

self.addEventListener('fetch',function(event){
  var request=event.request;
  var rig=rigAlias(request);
  if(rig){event.respondWith(rigResponse(rig));return;}
  if(!isKnownRequest(request)){
    if(request.method==='GET'&&request.mode==='navigate'&&inScope(new URL(request.url))){
      event.respondWith(fetch(request).catch(offlinePage));
    }
    return;
  }
  event.respondWith(caches.open(CACHE_NAME).then(function(cache){
    if(request.mode==='navigate'||request.destination==='script'||request.destination==='style'){
      var networkRequest=request.mode==='navigate'?fetch(request):fetch(request,{cache:'no-cache'});
      return networkRequest.then(function(response){
        if(request.mode!=='navigate'&&!response.ok) throw new Error('Asset request failed');
        // A server error is not worth showing while this device holds the page:
        // reopen what is saved, and pass the error through only when nothing is.
        if(request.mode==='navigate'&&response.status>=500){
          return savedPage(cache,request).then(function(page){return page||response;});
        }
        return putClean(cache,request,response);
      }).catch(function(){
        if(request.mode==='navigate'){
          return savedPage(cache,request).then(function(page){return page||offlinePage();});
        }
        return cachedResponse(cache,request).then(function(found){
          if(found) return found;
          throw new Error('Offline asset is unavailable');
        });
      });
    }
    return cachedResponse(cache,request).then(function(found){
      if(found) return found;
      return fetch(request).then(function(response){
        return putClean(cache,request,response);
      });
    });
  }));
});
