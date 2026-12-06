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
