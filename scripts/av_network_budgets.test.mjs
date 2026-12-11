import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uplink, poe, fiber } from '../field-kit/network/budgets.mjs';
import { openBrowserFixture, showPanel } from './av-family-probe.mjs';

test('uplink and PoE distinguish physical, planning and per-port ceilings', () => {
  const flow = {speed:1000,reserve:20,other:25,dante:4,danteRate:6,aes67:1,channels:8,ndi:2,ndiRate:150};
  assert.equal(uplink(flow).total, 358.872);
  assert.equal(uplink({...flow,ndi:6}).status,'Planning reserve used');
  assert.equal(uplink({...flow,ndi:7}).status,'Physical link exceeded');
  assert.throws(()=>uplink({...flow,ndiRate:0}));
  assert.throws(()=>uplink({...flow,channels:9}));
  const power={total:120,allocated:60,count:2,watts:30,perPort:30};
  assert.deepEqual(poe(power),{required:120,remaining:0,portExceeded:false,exhausted:true});
  assert.equal(poe({...power,count:3}).remaining,-30);
  assert.equal(poe({...power,count:1,watts:40}).portExceeded,true);
  assert.throws(()=>poe({...power,count:.5}));
});
test('separate fiber sensitivity, design reserve and receiver overload', () => {
  const path={txMin:-5,sensitivity:-16,lengthM:1000,lossKm:.4,pairs:4,perPair:.5,splices:2,perSplice:.1,other:0,reserve:3,txMax:null,receiverMax:null,minimumLoss:null};
  const f = fiber(path);
  assert.equal(f.plant,2.6);assert.equal(f.received,-7.6);assert.equal(f.opticalMargin,8.4);assert.equal(f.remaining,5.4);assert.equal(f.overloadMargin,null);
  assert.ok(fiber({...path,other:10}).opticalMargin<0);
  assert.ok(fiber({...path,other:6}).remaining<0);
  assert.equal(fiber({...path,txMax:0,receiverMax:-3,minimumLoss:1}).overloadMargin,-2);
  assert.throws(()=>fiber({...path,txMax:0}));
  assert.throws(()=>fiber({...path,txMax:-6,receiverMax:-3,minimumLoss:1}));
});
test('phone operator reproduces an overloaded link, exhausted PoE and three distinct discovery faults', async t => {
  const {site,browser}=await openBrowserFixture(t);
  for(const viewport of [{width:320,height:660},{width:844,height:390},{width:1280,height:800}]) {
    const page=await browser.newPage({viewport});page.setDefaultTimeout(6000);
    await page.goto(site.base+'/field-kit/');await page.getByRole('link',{name:'Network, PoE and fiber checks'}).click();
    await page.locator('#uplink-result').filter({hasText:'358.872'}).waitFor();
    await page.locator('#ndi').fill('7');
    assert.match(await page.locator('#uplink-result').innerText(),/Physical link exceeded/);
    await showPanel(page,'poe-result');
    assert.match(await page.locator('#poe-result').innerText(),/fully allocated/);
    await page.locator('#count').fill('3');
    assert.match(await page.locator('#poe-result').innerText(),/exceeded by 30 W/);
    await showPanel(page,'length-unit');
    await page.locator('#length-unit').selectOption('m');assert.equal(await page.locator('#length').inputValue(),'1000');
    assert.match(await page.locator('#fiber-result').innerText(),/Optical margin 8.4 dB/);
    await page.locator('#extraLoss').fill('10');assert.match(await page.locator('#fiber-result').innerText(),/Optical margin -1.6 dB/);
    await showPanel(page,'diagnosis');
    const examples=[['camera','network','sender port'],['screen','membership','elected querier'],['audio','clock','receiver lock']];
    for(const [scenario,check,expect] of examples) {
      await page.locator('#case').selectOption(scenario);
      await page.locator('#diagnosis').selectOption(check==='network'?'clock':'network');
      assert.match(await page.locator('#feedback').innerText(),/try again/);
      await page.locator('#diagnosis').selectOption(check);
      assert.ok((await page.locator('#feedback').innerText()).includes(expect));
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.close();
  }
});
