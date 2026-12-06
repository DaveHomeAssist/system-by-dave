import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';

test('gig-picker units cross tools while files and saved measurements retain their units', async t => {
  const site = await serveFamilies();
  t.after(() => site.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const open = route => page.goto(site.base + route);
  const savedUnit = () => page.evaluate(() => localStorage.getItem('av.units.v1'));
  await open('/av/?app=show-ops&start=gig');
  await page.locator('[data-gig-picker]').selectOption({ index: 1 });
  const units = page.getByLabel('Measurement units');
  assert.equal(await units.inputValue(), 'ftin');
  assert.equal(await savedUnit(), null);
  await units.selectOption('m');
  assert.equal(await savedUnit(), 'm');
  await open('/ProjectorThrow/index.html?workspace=planner');
  await page.waitForFunction(() => Boolean(window.__throwline));
  assert.equal(await page.locator('[data-unit="m"]').getAttribute('aria-pressed'), 'true');
  const metricWidth = await page.evaluate(() => window.__throwline.readState().w);
  assert.ok(metricWidth > 0);
  await page.locator('[data-unit="ft"]').click();
  assert.equal(await savedUnit(), 'ft');
  assert.ok(Math.abs(await page.evaluate(() => window.__throwline.readState().w) - metricWidth) < 0.1);
  await page.locator('[data-unit="m"]').click();
  const linked = await page.evaluate(() => {
    window.__throwline.writeHash();
    return location.href;
  });
  await page.locator('[data-unit="ftin"]').click();
  await open('/av-home/');
  await page.goto(linked);
  await page.waitForFunction(() => Boolean(window.__throwline));
  assert.equal(await page.locator('[data-unit="m"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await savedUnit(), 'ftin');
  await page.evaluate(() => {
    localStorage.removeItem('av.units.v1');
    localStorage.setItem('throwline:stage-units:v1', 'm');
  });
  await open('/ProjectorThrow/Stage3D.html');
  assert.equal(await page.locator('#unitToggle').getAttribute('aria-pressed'), 'true');
  await open('/led-wall-calculator.html');
  assert.equal(await page.locator('#ledClosestViewerUnit').inputValue(), 'm');
  await open('/av-calculator.html');
  assert.equal(await page.locator('#delayUnit').inputValue(), 'm');
  assert.equal(await page.locator('#delayDistance').inputValue(), '21.9');
  const original = JSON.stringify({ delayDistance: 100, powerMethod: 'watts' });
  await page.evaluate(raw => localStorage.setItem('avCalculator.v1', raw), original);
  await page.reload();
  assert.equal(await page.locator('#delayUnit').inputValue(), 'ft');
  assert.equal(await page.locator('#delayDistance').inputValue(), '100');
  const normalized = await page.evaluate(() => localStorage.getItem('avCalculator.v1'));
  assert.equal(JSON.parse(normalized).delayDistance, 100);
  assert.equal(JSON.parse(normalized).delayUnit, 'ft');
  await page.reload();
  assert.equal(await page.evaluate(() => localStorage.getItem('avCalculator.v1')), normalized);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new Error('refused'); };
    if (window.AVUnits.set('ft') || window.AVUnits.get() !== 'ft') throw new Error('Temporary preference was lost');
  });
});

test('native metric and fractional lengths keep the exact saved feet through unit changes, field sets, shares and reloads', async t => {
  const site = await serveFamilies();
  t.after(()=>site.close());
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined});
  t.after(()=>browser.close());
  const page = await browser.newPage();
  const initial = {powerMethod:'amps',screenWidth:16.0123456789,throwDistance:24.1,
    dropLength:100.625,splRefDist:3.125,splTargetDist:50.875,ledTargetWidthFt:14.03125,ledTargetHeightFt:8.5625,
    retainedOperatorProperty:'Keep this'};
  await page.goto(site.base+'/av-search/');
  await page.evaluate(initial=>{
    localStorage.setItem('av.units.v1','m');
    localStorage.setItem('avCalculator.v1',JSON.stringify(initial));
  },initial);
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('avCalculator.v1')));
  await page.goto(site.base+'/av-calculator.html');
  assert.equal(await page.locator('#screenWidth').inputValue(),String(Number((initial.screenWidth*.3048).toFixed(6))));
  assert.match(await page.locator('#idealThrow').textContent(),/ m$/);
  const setUnit=(id,value)=>page.locator('#'+id).evaluate((select,unit)=>{
    select.value=unit;select.dispatchEvent(new Event('change',{bubbles:true}));
  },value);
  await setUnit('projectionCardUnits','ftin');
  await setUnit('projectionCardUnits','ft');
  await setUnit('projectionCardUnits','m');
  for(const [key,value] of Object.entries(initial)) assert.equal((await saved())[key],value,key);
  const link=await page.locator('[data-native-result="projectionCard"]').getAttribute('href');
  const recipient=await browser.newPage();
  await recipient.goto(new URL(link,site.base).href);
  await recipient.locator('#report:visible').waitFor();
  assert.ok((await recipient.locator('#results dd').allTextContents()).includes(await page.locator('#idealThrow').textContent()));
  await setUnit('projectionCardUnits','ftin');
  await page.locator('#screenWidth').evaluate(el=>{el.value="18' 2 3/8\"";el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
  const expected=18+2.375/12;
  assert.ok(Math.abs((await saved()).screenWidth-expected)<1e-10);
  const accepted=await page.evaluate(()=>window.AvCalculatorFieldSets.capture());
  await setUnit('projectionCardUnits','m');
  assert.equal(await page.evaluate(set=>window.AvCalculatorFieldSets.restore(set),accepted),true);
  await page.reload();
  assert.ok(Math.abs((await saved()).screenWidth-expected)<1e-10);
  await page.goto(site.base+'/led-wall-calculator.html');
  await page.locator('#ledMode').selectOption('targetSize',{force:true});
  assert.ok(Math.abs(Number(await page.locator('#ledTargetWidthFt').inputValue())-initial.ledTargetWidthFt*.3048)<1e-6);
  await setUnit('ledTargetSizeFieldsUnits','ftin');
  assert.equal(await page.locator('#ledTargetHeightFt').inputValue(),"8' 6 3/4\"");
  assert.equal((await saved()).ledTargetWidthFt,initial.ledTargetWidthFt);
  await page.reload();
  assert.equal((await saved()).screenWidth,accepted.screenWidth);
});
