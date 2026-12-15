import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openBrowserFixture } from './av-family-probe.mjs';

test('native projector selection exposes both new maker-evidenced zoom pairs', async t => {
  const { site,browser } = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:1280,height:800}});
  page.setDefaultTimeout(7000);
  await page.goto(site.base+'/ProjectorThrow/?workspace=planner');
  await page.locator('#setup-tab-optics').click();
  await page.locator('#catalogProjector').selectOption('PRJ-002');
  for (const [lens,model] of [['LNS-014','ELPLW07'],['LNS-015','ELPLL09']]) {
    await page.locator('#catalogLens').selectOption(lens);
    assert.match(await page.locator('#catalogLens option:checked').innerText(),new RegExp(model));
    const evidence = await page.locator('#catalogEvidenceBody').textContent();
    assert.ok(evidence.includes(model) || (await page.locator('#calculationGate').innerText()).includes(model));
    const rows = await page.evaluate(id => JSON.parse(document.querySelector('#throwlineCatalog').textContent).opticalProfiles.find(p=>p.lens_id===id),lens);
    assert.equal(rows.automaticCalculationAllowed,true);
    assert.equal(rows.aspectVariants.length,3);
    for(const item of rows.verificationEvidence.crossChecks) {
      assert.ok(Math.abs(item.distanceMinM/item.imageWidthM-item.ratioMinPublished)/item.ratioMinPublished<.02);
      assert.ok(Math.abs(item.distanceMaxM/item.imageWidthM-item.ratioMaxPublished)/item.ratioMaxPublished<.02);
    }
  }
});

test('four ROE variants apply matching raster and watts, and desk guide filters actual published models', async t => {
  const {site,browser} = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(7000);
  await page.goto(site.base+'/led-wall-calculator.html');
  const picker = page.locator('#ledProfileSelect');
  const rows = [
    ['cb3-mkii-600x1200',160,320,600,300],['cb3-mkii-half-600x600',160,160,290,145],
    ['cb5-mkii-half-600x600',104,104,250,125],['cb8-mkii-600x1200',72,144,530,260]
  ];
  for(const [key,width,height,max,typical] of rows) {
    await picker.selectOption('catalog:roe-carbon-'+key,{force:true});
    const state = await page.evaluate(()=>JSON.parse(localStorage.getItem('avCalculator.v1')));
    assert.deepEqual([state.ledCabinetPixelsWide,state.ledCabinetPixelsHigh,state.ledMaxWattsEach,state.ledTypicalWattsEach],[width,height,max,typical]);
    assert.match(await page.locator('#ledProfileEvidence a').getAttribute('href'),/roevisual\.com/);
  }
  await page.goto(site.base+'/console-guide/');
  await page.getByRole('link',{name:'Switcher and audio desk specs'}).click();
  await page.locator('#count').filter({hasText:'4 models match'}).waitFor();
  await page.locator('#department').selectOption('video');
  assert.equal(await page.locator('section[data-department]:visible').count(),2);
  await page.locator('#search').fill('v8hd');
  assert.match(await page.locator('section[data-department]:visible').innerText(),/Three HDMI/);
  await page.locator('#department').selectOption('audio');
  assert.match(await page.locator('#count').innerText(),/No matching/);
  await page.locator('#search').fill('sq5');
  assert.match(await page.locator('section[data-department]:visible').innerText(),/48 input processing/);
  await page.locator('#search').fill('dm7');
  assert.match(await page.locator('section[data-department]:visible').innerText(),/72 mono/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

test('the directional matrix filters 32 documented paths and renders without scripts', async t => {
  const {site,browser} = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:320,height:720}});
  await page.goto(site.base+'/console-guide/');
  await page.getByRole('link',{name:'Control protocol matrix'}).click();
  await page.locator('#count').filter({hasText:'32 protocol entries'}).waitFor();
  assert.equal(await page.locator('#count').innerText(),'32 protocol entries');
  for (const desk of ['gio','ma3','hog4','mq250']) {
    await page.locator('#desk').selectOption(desk);
    assert.equal(await page.locator('section:visible tbody tr:visible').count(),8);
    for (const protocol of ['msc','osc','midi','mtc','ltc','sacn','artnet','dmx']) {
      await page.locator('#protocol').selectOption(protocol);
      const row=page.locator('section:visible tbody tr:visible');
      assert.equal(await row.count(),1);
      const source=await row.locator('a').first().getAttribute('href');
      assert.ok(['etcconnect.com','malighting.com','chamsys.co.uk','chamsyslighting.com']
        .some(host=>new URL(source).hostname===host || new URL(source).hostname.endsWith('.'+host)));
      if(protocol==='ltc' && desk==='gio') assert.match(await row.innerText(),/gateway/);
      if(protocol==='dmx' && desk==='hog4') assert.match(await row.innerText(),/does not support physical DMX input/);
    }
    await page.locator('#protocol').selectOption('');
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const fallback=await browser.newPage({javaScriptEnabled:false});
  await fallback.goto(site.base+'/console-guide/protocols/');
  assert.equal(await fallback.locator('tbody tr:visible').count(),32);
  const publishedRows=await fallback.locator('tbody tr:visible').count();
  await fallback.getByText('Verification on physical desks is pending for all '+publishedRows+' entries.',{exact:false}).waitFor();
  assert.equal(await fallback.getByRole('columnheader',{name:'Documented direction'}).count(),4);
  assert.equal(await fallback.locator('#filters').isVisible(),false);
});
