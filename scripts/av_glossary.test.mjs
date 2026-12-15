import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { openBrowserFixture } from './av-family-probe.mjs';

test('the same definition opens by tap and focus in the tool and Daily without losing reading position', async t=>{
  const {site,browser}=await openBrowserFixture(t);
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(site.base+'/field-kit/troubleshooting/#handshake');
  const button=page.locator('#handshake').getByRole('button',{name:'EDID',exact:true});
  const tip=page.getByRole('tooltip');
  await button.scrollIntoViewIfNeeded();
  await button.tap();
  await tip.waitFor();
  const definition=await tip.innerText();
  assert.match(definition,/reports its supported signal formats/);
  const start=await page.evaluate(()=>scrollY);
  await button.tap();
  await tip.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>scrollY),start);
  // Keep the EDID/Genlock focus and changing-definition cases independent of the live topics.
  const address=site.base+'/demos/engineering-daily/';
  const original=await (await context.request.get(address)).text();
  const body=original.replace(/(<script id="archive-data" type="application\/json">)([\s\S]*?)(<\/script>)/,(_,a,json,b)=>{
    const data=JSON.parse(json);
    const fixtures=['EDID and HDCP','Genlock and timecode'].map((name,i)=>({...data[0],id:90001+i,current:false,
      title:name,fact:name,why:name,takeaway:name,illustration:{body:'<path d="M0 0H1"/>',caption:name}}));
    return a+JSON.stringify(data.concat(fixtures)).replaceAll('<','\\u003c')+b;
  });
  await page.route(address,route=>route.fulfill({contentType:'text/html',body}));
  await page.goto(address+'#view=reader&edition=90001&section=fact');
  const daily=page.locator('[data-daily-terms]').getByRole('button',{name:'EDID',exact:true});
  // Scroll explicitly before testing focus. Scrolling dismisses an open tooltip.
  await daily.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  // Move through the actual tab order and back to the same term.
  await daily.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await tip.waitFor();
  assert.equal(await tip.innerText(),definition);
  const before=await page.locator('.readerBody').evaluate(el=>el.scrollTop);
  await page.keyboard.press('Escape');
  await tip.waitFor({state:'hidden'});
  assert.equal(await daily.evaluate(el=>el===document.activeElement),true);
  assert.equal(await page.locator('.readerBody').evaluate(el=>el.scrollTop),before);
  await page.goto(site.base+'/demos/engineering-daily/#view=reader&edition=90002&section=fact');
  const terms=page.locator('[data-daily-terms]');
  await terms.getByRole('button',{name:'Genlock',exact:true}).tap();
  await tip.waitFor();
  assert.match(await tip.innerText(),/align/);
  assert.equal(await terms.getByRole('button',{name:'EDID',exact:true}).count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByRole('heading',{name:'Field check',exact:true}).tap();
  await tip.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
});

test('the glossary is repeatable across the exporter and the active Field Notes collection',async()=>{
  const {applyGlossary}=await import('./engineering_daily_polish.cjs');
  const dir=new URL('../demos/engineering-daily/',import.meta.url);
  const html=await readFile(new URL('index.html',dir),'utf8');
  const receipt=JSON.parse(await readFile(new URL('release.json',dir),'utf8'));
  assert.equal(applyGlossary(html),html);
  assert.equal(receipt.collection,'field-notes');
  const rows=JSON.parse(html.split('<script id="archive-data" type="application/json">')[1].split('</script>')[0]);
  assert.ok(rows.length>0&&rows.every(r=>r.id>=54));
  assert.equal(receipt.editions,rows.length);
  assert.equal(receipt.files.length,receipt.editions*2);
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest(html),receipt.publicSha256);
  for(const row of receipt.files)assert.equal(digest(await readFile(new URL('Story Cards/'+row.name,dir))),row.sha256);
});
