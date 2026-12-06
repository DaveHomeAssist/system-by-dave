import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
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
  assert.equal(await page.locator('#unitToggle').inputValue(), 'm');
  for (const width of [320,360,375,390]) {
    await page.setViewportSize({width,height:844});
    await page.waitForFunction(width => document.documentElement.clientWidth===width,width);
    const controls=await page.locator('.header-actions > button, .header-actions > select').evaluateAll(items=>
      items.map(el=>{const r=el.getBoundingClientRect();return {id:el.id,left:r.left,right:r.right,height:r.height};}));
    for (const control of controls) assert.ok(control.left>=0 && control.right<=width+1 && control.height>=44,
      `${control.id} falls outside its touch area at ${width}px`);
  }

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

test('delay and audience distance preserve fractional feet through metric display, result links, field sets and reload', async t => {
  const site = await serveFamilies();
  t.after(()=>site.close());
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined});
  t.after(()=>browser.close());
  const page = await browser.newPage(), recipient = await browser.newPage();
  for (const [route,key,unit,panel,result] of [
    ['av-calculator.html','delayDistance','delayUnit','audioCard','delayMs'],
    ['led-wall-calculator.html','ledClosestViewer','ledClosestViewerUnit','ledWallConfigurator','ledPreviewViewer']
  ]) {
    await page.goto(site.base+'/'+route);
    const select = page.locator('#'+unit), distance = page.locator('#'+key);
    const choose = value => select.evaluate((el,value)=>{
      el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
    },value);
    await choose('ftin');
    await distance.evaluate(el=>{
      el.value="4' 8 3/8\"";el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
    });
    const feet = 4+8.375/12;
    const state = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('avCalculator.v1')));
    assert.ok(Math.abs((await state())[key]-feet)<1e-10);
    const original = await page.locator('#'+result).textContent();
    await choose('m');
    assert.ok(Math.abs((await state())[key]-feet*.3048)<1e-10);
    assert.equal(await page.locator('#'+result).textContent(),original);
    const link = await page.locator('[data-native-result="'+panel+'"]').getAttribute('href');
    await recipient.goto(new URL(link,site.base).href);
    await recipient.locator('#report:visible').waitFor();
    if (panel === 'ledWallConfigurator') {
      const warnings = await page.locator('#ledWarnings').textContent();
      assert.ok(warnings.trim());
      assert.ok((await recipient.locator('#note').textContent()).includes(warnings));
    } else assert.ok((await recipient.locator('#results dd').allTextContents()).includes(original));
    if (unit === 'delayUnit') {
      await page.getByRole('button',{name:'Field sets',exact:true}).first().click();
      await page.locator('#fieldSetName').fill('Fractional measurement');
      await page.locator('#fieldSetSave').click();
      const downloaded = page.waitForEvent('download');
      await page.locator('#fieldSetExport').click();
      const file = await (await downloaded).path();
      const imported = JSON.parse(await readFile(file,'utf8'));
      assert.equal(imported.schema,'system-by-dave.av-calculator-field-set.v2');
      await page.locator('#fieldSetImport').setInputFiles(file);
      await page.locator('#fieldSetApply').click();
      await page.locator('#fieldSetsClose').click();
      const backup = imported.values;
      await choose('ft');
      assert.equal(await page.evaluate(data=>window.AvCalculatorFieldSets.restore(data),backup),true);
      assert.ok(Math.abs((await state()).delayDistance-feet*.3048)<1e-10);
    }
    await page.reload();
    assert.equal(await select.inputValue(),'m');
    await choose('ftin');
    assert.equal(await distance.inputValue(),"4' 8 3/8\"");
  }
});

test('Stage 3D keeps signed fractional site measurements and geometry across display units and scene restore',async t=>{
  const site=await serveFamilies();
  t.after(()=>site.close());
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto(site.base+'/av-search/');
  await page.evaluate(()=>{
    localStorage.setItem('av.units.v1','ft');
    localStorage.setItem('throwline:stage-onboarding:v1','complete');
  });
  await page.goto(site.base+'/ProjectorThrow/Stage3D.html?mode=manual&w=20&dist=22&min=0.978&max=1.32');
  // Stage controls are paged. Keyboard focus reveals the page containing a control.
  const activate=async locator=>{await locator.focus();await locator.press('Enter');};
  const enter=async (locator,value)=>{await locator.focus();await locator.fill(value);};
  const units=page.getByRole('combobox',{name:'Measurement units',exact:true});
  assert.equal(await units.inputValue(),'ft');
  await units.selectOption('ftin');
  await activate(page.locator('#workflowTabSetup'));
  await activate(page.getByText('Projector dimensions · advanced',{exact:true}));
  await enter(page.locator('#bodyW'),"2' 4 1/2\"");
  await page.locator('#bodyW').press('Tab');
  await activate(page.locator('#workflowTabRoom'));
  await activate(page.locator('#addObstacle'));
  await enter(page.locator('#obstacleWidth'),"3' 5 1/4\"");
  await page.locator('#obstacleWidth').press('Tab');
  await activate(page.locator('#workflowTabDeliver'));
  const fields={measuredDistance:"12' 3 1/2\"",measuredWidth:"10' 0\"",measuredLensHeight:"6' 0\"",measuredProjectorX:"-1' 3 1/2\"",measuredTargetX:"0' 1/4\""};
  for(const [id,value] of Object.entries(fields))await enter(page.locator('#'+id),value);
  await enter(page.locator('#verifiedBy'),'Stage unit test');
  await enter(page.locator('#measuredTargetX'),'1/0"');
  await units.selectOption('m');
  assert.equal(await units.inputValue(),'ftin');
  assert.equal(await page.locator('#measuredTargetX').inputValue(),'1/0"');
  await enter(page.locator('#measuredTargetX'),fields.measuredTargetX);
  await units.selectOption('m');
  assert.equal(await page.locator('#measuredProjectorX').inputValue(),'-0.3937');
  await units.selectOption('ft');
  await enter(page.locator('#measuredLensHeight'),'6.123456789');
  for(const unit of ['m','ftin','ft','m'])await units.selectOption(unit);
  await activate(page.locator('#stampVerification'));
  assert.equal(await page.locator('#fieldVerificationError').isVisible(),false);
  await activate(page.locator('#saveScene'));
  const scene=await page.evaluate(()=>JSON.parse(localStorage.getItem('throwline:stage-scene:v2')));
  const projector=scene.projectors[0];
  const record=projector.commissioningRecords.at(-1);
  assert.equal(record.verifiedBy,'Stage unit test');
  const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} should equal ${expected}`);
  close(record.measured.throwDistance,12+3.5/12);
  close(record.measured.horizontalOffset,-1-3.5/12);
  close(record.measured.targetOffset,0.25/12);
  close(record.measured.lensHeight,6.123456789);
  close(projector.body.width,2+4.5/12);
  close(scene.obstacles[0].size.width,3+5.25/12);
  await page.reload();
  assert.equal(await units.inputValue(),'m');
  await activate(page.locator('#workflowTabDeliver'));
  await activate(page.locator('#restoreScene'));
  await units.selectOption('ftin');
  assert.equal(await page.locator('#measuredProjectorX').inputValue(),fields.measuredProjectorX);
  await activate(page.locator('#jobSheetOpen'));
  assert.match(await page.locator('#jsUnits').textContent(),/feet and inches/);
});
