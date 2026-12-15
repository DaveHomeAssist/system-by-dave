import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { empty, KEY } from '../show-ops/model.mjs';
import { openBrowserFixture } from './av-family-probe.mjs';
import { suiteTopic } from './av-menu-journey.mjs';

test('a phone can repair the show-site cache, retain it through an interrupted upgrade and reopen a saved show offline', {timeout:120000}, async t => {
  const {site,browser}=await openBrowserFixture(t);
  const interrupted='/data/led-cabinet-catalog.v1.json';
  let fail=true, generation=1;
  const server=createServer(async (request,response)=>{
    try {
      const path=new URL(request.url,site.base).pathname;
      if(fail && path===interrupted){response.writeHead(503).end();return;}
      const upstream=await fetch(new URL(request.url,site.base));
      response.writeHead(upstream.status,{'content-type':upstream.headers.get('content-type')||'application/octet-stream','cache-control':'no-store'});
      if(path==='/av-suite-worker.js')response.end((await upstream.text())+'\n// test generation '+generation);
      else if(path==='/js/sbd-registry.js')response.end((await upstream.text()).replace(/version:'([^']+)'/,"version:'test-generation-"+generation+"'"));
      else response.end(Buffer.from(await upstream.arrayBuffer()));
    } catch { response.end(); }
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  const documentBytes=JSON.stringify({...empty(),show:'Road show'});
  await page.goto(base+'/av/?app=show-ops');
  await page.evaluate(([key,value])=>{
    localStorage.setItem(key,value);localStorage.setItem('av-theme-mode.v1','light');
  },[KEY,documentBytes]);
  await page.reload();
  await suiteTopic(page,'Show-site mode');
  const menu=page.locator('dialog[open]');
  const mode=menu.getByLabel('Low light and large type');
  await mode.check();
  await menu.getByRole('status').filter({hasText:/1 offline files? missing/}).waitFor({timeout:55000});
  const actual=await menu.getByRole('status').innerText();
  const counts=actual.match(/(\d+) of (\d+) offline files saved/);
  assert.equal(Number(counts[2])-Number(counts[1]),1);
  assert.ok(Number(counts[2])>200);
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark');
  assert.ok(await mode.locator('..').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=17));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  fail=false;
  await menu.getByRole('button',{name:'Check offline files'}).click();
  const full=counts[2]+' of '+counts[2]+' offline files saved';
  await menu.getByRole('status').filter({hasText:full}).waitFor();

  // Interrupt the next actual browser worker install after its shell is fetched.
  generation=2;fail=true;
  async function update() {
    return page.evaluate(async ()=>{
      const registration=await navigator.serviceWorker.getRegistration();
      const outcome=new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error('worker update timeout')),45000);
        registration.addEventListener('updatefound',()=>{
          const next=registration.installing;
          next.addEventListener('statechange',()=>{
            if(['redundant','activated'].includes(next.state)){clearTimeout(timeout);resolve(next.state);}
          });
        },{once:true});
      });
      await registration.update();
      return outcome;
    });
  }
  assert.equal(await update(),'redundant');
  const cachesAtFailure=await page.evaluate(()=>caches.keys());
  assert.ok(cachesAtFailure.includes('sbd-av-suite-test-generation-1'));
  assert.ok(!cachesAtFailure.includes('sbd-av-suite-test-generation-2'));
  await context.setOffline(true);
  await page.reload();
  await suiteTopic(page,'Show-site mode');
  assert.equal(await mode.isChecked(),true);
  await menu.getByRole('status').filter({hasText:full}).waitFor();
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),KEY),documentBytes);
  await page.goto(base+'/led-wall-calculator.html');
  assert.equal(await page.locator('html').getAttribute('data-av-show-site'),'true');
  assert.equal(await page.locator('#ledProfileSelect option').count()>3,true);
  await context.setOffline(false);fail=false;
  await page.goto(base+'/av/?app=show-ops');
  await page.waitForFunction(async ()=>(await caches.keys()).includes('sbd-av-suite-test-generation-2') || Boolean(navigator.serviceWorker.controller));
  if (!(await page.evaluate(()=>caches.keys())).includes('sbd-av-suite-test-generation-2')) assert.equal(await update(),'activated');
  await page.waitForFunction(async ()=>!(await caches.keys()).includes('sbd-av-suite-test-generation-1'));
  await page.reload();
  await suiteTopic(page,'Show-site mode');
  await menu.getByRole('status').filter({hasText:full}).waitFor();
  await mode.uncheck();
  assert.equal(await page.locator('html').getAttribute('data-av-theme'),'light');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light');
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),KEY),documentBytes);
  await context.close();
});

test('five installed model packages survive an interrupted upgrade and two offline reloads', {timeout:120000}, async t=>{
  const {site,browser}=await openBrowserFixture(t);
  const models=[
    ['fmp.camerarig','camera-rig'],['blackmagic.atemtvshd8iso','panels/f01'],
    ['blackmagic.atemcameracontrolpanel','panels/f02'],['birddog.p240','panels/f03'],
    ['ptzoptics.superjoyg1','panels/f04']
  ].map(([stem,folder])=>{
    const oldBase='/equipment-lab/data/models/'+stem+'.inspection/';
    return {oldBase,oldManifest:oldBase+stem+'.manifest.json',current:'/equipment-lab/runtime/'+folder+'/',
      originals:['.manifest.json','.definition.json','.inspection.glb'].map(ext=>oldBase+stem+ext)};
  });
  const entry='/field-kit/references/';
  let generation=1,interrupt=false;
  const server=createServer(async(req,res)=>{
    const path=new URL(req.url,site.base).pathname;
    try{
      if(path==='/av-suite-worker.js' && generation===1){
        res.setHeader('content-type','application/javascript');
        res.end("self.addEventListener('install',e=>e.waitUntil(caches.open('sbd-av-suite-previous-rig').then(c=>c.addAll("+JSON.stringify([...models.flatMap(model=>model.originals),'/equipment-lab/data/catalog.json',entry])+")).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));");return;
      }
      if(interrupt && path===models[3].current+'definition.json'){res.writeHead(503).end();return;}
      const source=await fetch(new URL(req.url,site.base));
      const bytes=Buffer.from(await source.arrayBuffer());
      res.writeHead(source.status,{'content-type':source.headers.get('content-type')||'application/octet-stream','cache-control':'no-store'});
      if(path==='/av-suite-worker.js')res.end(bytes.toString()+'\n// test generation '+generation);
      else if(path==='/js/sbd-registry.js')res.end(bytes.toString().replace(/version:'([^']+)'/,"version:'inspection-test-"+generation+"'"));
      else res.end(bytes);
    }catch{res.end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));t.after(()=>server.close());
  const origin='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext();const page=await context.newPage();
  await page.goto(origin+entry);
  await page.evaluate(async()=>{await navigator.serviceWorker.register('/av-suite-worker.js');await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  async function update(){
    return page.evaluate(async()=>{
      const registration=await navigator.serviceWorker.getRegistration();
      return new Promise((resolve,reject)=>{
        registration.addEventListener('updatefound',()=>{
          const worker=registration.installing;
          worker.addEventListener('statechange',()=>{if(['redundant','activated'].includes(worker.state))resolve(worker.state);});
        },{once:true});
        registration.update().catch(reject);
      });
    });
  }
  generation=2;interrupt=true;
  assert.equal(await update(),'redundant');
  assert.ok((await page.evaluate(()=>caches.keys())).includes('sbd-av-suite-previous-rig'));
  generation=3;interrupt=false;
  assert.equal(await update(),'activated');
  await page.waitForFunction(async()=>!(await caches.keys()).includes('sbd-av-suite-previous-rig'));
  generation=4;
  assert.equal(await update(),'activated');
  await page.waitForFunction(async()=>(await caches.keys()).length===1);
  await context.setOffline(true);
  for(let reload=0;reload<2;reload++){
    await page.reload();
    const report=await page.evaluate(async models=>{
      async function validate(manifestUrl){
        const response=await fetch(manifestUrl);
        const manifest=await response.json();
        const files={};
        for(const [key,record] of Object.entries(manifest.files)){
          const file=await fetch(new URL(record.name,new URL(manifestUrl,location.origin)));
          const bytes=await file.arrayBuffer();
          const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
          if(bytes.byteLength!==record.bytes||digest!==record.sha256) throw Error('Hash mismatch: '+key);
          files[key]=digest;
        }
        return files;
      }
      const preview=await fetch('/equipment-lab/previews/fmp-rig.jpg');
      const previewHash=await crypto.subtle.digest('SHA-256',await preview.arrayBuffer());
      const oldCatalog=await (await fetch('/equipment-lab/data/catalog.json')).json();
      const currentCatalog=await (await fetch('/equipment-lab/runtime/catalog.json')).json();
      if (/\bfmp/i.test(JSON.stringify(currentCatalog)) || !/\bfmp/i.test(JSON.stringify(oldCatalog))) throw Error('Wrong catalog generation');
      if(oldCatalog.entries.length!==46 || currentCatalog.entries.length!==46) throw Error('Missing inventory');
      const comparisons=[];
      for(const model of models){
        const old=await validate(model.oldManifest);
        const current=await validate(model.current+'manifest.json');
        const alternate=await validate(model.oldBase+'manifest.json');
        comparisons.push({old,current,alternate});
      }
      return {comparisons,
        preview:Array.from(new Uint8Array(previewHash),b=>b.toString(16).padStart(2,'0')).join('')};
    },models);
    assert.equal(report.preview,'3676fd83638a984bf003115b7552f0a7c6e325b296d10922ece8a13797e01455');
    for(const {old,current,alternate} of report.comparisons){
      assert.equal(old.model,current.model);
      assert.notEqual(old.definition,current.definition);
      assert.deepEqual(alternate,current);
    }
  }
});
