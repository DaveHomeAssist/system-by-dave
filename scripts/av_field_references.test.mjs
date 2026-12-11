import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openBrowserFixture, showPanel } from './av-family-probe.mjs';

test('field references reproduce known color, voltage and RF examples through the public route', async t => {
  const { site,browser } = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:320,height:710}});
  page.setDefaultTimeout(7000);
  await page.goto(site.base + '/field-kit/');
  await page.getByRole('link',{name:'AV field references'}).click();
  await page.locator('#samples').filter({hasText:'8 Cb and 8 Cr'}).waitFor();
  for (const [value,n] of [['4:2:2',4],['4:2:0',2],['4:4:4',8]]) {
    await page.locator('#sampling').selectOption(value);
    assert.ok((await page.locator('#samples').innerText()).includes(n+' Cb and '+n+' Cr'));
  }
  await showPanel(page,'voltage');
  assert.match(await page.locator('#voltage').innerText(),/1.228 V RMS.*1.79 dBV/);
  await page.locator('#reference').selectOption('dBV');
  await page.locator('#level').fill('-10');
  assert.match(await page.locator('#voltage').innerText(),/0.3162 V RMS.*-7.79 dBu/);
  await page.locator('#level').fill('');
  assert.match(await page.locator('#voltage').innerText(),/finite/);
  await showPanel(page,'rf-lab');
  const candidate = letter => page.locator('#rf-lab').getByRole('checkbox',{name:letter,exact:true});
  await candidate('A').check();
  assert.match(await page.locator('#rf-result').innerText(),/occupied/);
  await candidate('A').uncheck(); await candidate('F').check();
  assert.match(await page.locator('#rf-result').innerText(),/another crew/);
  await candidate('F').uncheck();
  for (const id of ['C','D','E']) await candidate(id).check();
  assert.match(await page.locator('#rf-result').innerText(),/intermodulation/);
  await candidate('C').uncheck(); await candidate('B').check();
  assert.match(await page.locator('#rf-result').innerText(),/Compatible in this fixture/);
  await page.getByText('United Kingdom',{exact:true}).click();
  assert.ok(await page.getByRole('link',{name:'Ofcom PMSE licence information'}).isVisible());
  assert.ok(await page.getByRole('link',{name:/Current US rule/}).isVisible());
  await showPanel(page,'connectors');
  const diagrams = page.locator('#connectors svg');
  assert.equal(await diagrams.count(),6);
  for (const diagram of await diagrams.all()) {
    assert.ok(await diagram.locator('title').textContent());
    assert.ok(await diagram.locator('desc').textContent());
    assert.ok(await diagram.locator('text').count());
  }
  assert.match(await page.locator('#connectors').innerText(),/15 A, 125 V/);
  assert.match(await page.locator('#connectors').innerText(),/16 A in Europe and 20 A in the US/);
  await showPanel(page,'comms');
  assert.equal(await page.locator('#comms dt').count(),5);
  assert.match(await page.locator('#comms').innerText(),/actual IFB receiver/);
  await showPanel(page,'rigging');
  assert.match(await page.locator('#rigging').innerText(),/unreadable identification tag/);
  for (const id of ['color','levels','connectors','rf','comms','rigging']) {
    await page.locator('.public-tabs [aria-controls="'+id+'"]').evaluate(tab=>tab.click());
    assert.ok(page.url().endsWith('#'+id));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight));
  }
});
