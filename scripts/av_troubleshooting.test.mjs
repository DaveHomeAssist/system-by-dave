import assert from 'node:assert/strict';
import { test } from 'node:test';
import { packs, handshakes } from '../field-kit/troubleshooting/cases.mjs';
import { openBrowserFixture, showPanel } from './av-family-probe.mjs';

test('each free handshake reaches the existing Field Kit preview and identifies the observed failure', async t => {
  const { site, browser } = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:320,height:700}});
  await page.goto(site.base + '/field-kit/');
  await page.getByRole('link',{name:'Troubleshooting practice'}).click();
  await page.locator('#trace-status').filter({ hasText: 'Ready to observe' }).waitFor();
  for (const [path, trace] of Object.entries(handshakes)) {
    await page.locator('#path').selectOption(path);
    await page.locator('#restart').click();
    assert.ok(await page.locator('#tree-link').isHidden());
    for (const step of trace) {
      await page.locator('#step').click();
      assert.ok((await page.locator('#trace li').last().innerText()).includes(step));
    }
    assert.equal(await page.locator('#trace li').count(),4);
    assert.ok(await page.locator('#step').isDisabled());
    assert.equal(await page.locator('#tree-link a').evaluate(el => el === document.activeElement),true);
  }
  await page.locator('#tree-link a').click();
  await page.waitForURL('**/#edid-hdcp-tree');
  assert.match(await page.locator('#edid-hdcp-tree').innerText(),/decision tree/i);
});

test('game packs require diagnostic observations and separate wrong guesses from confirmed recoveries', async t => {
  const { site, browser } = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(site.base + '/demos/fault-finding.html');
  const href = await page.getByRole('link',{name:'Scenario packs'}).getAttribute('href');
  assert.equal(href,'https://avbydave.com/field-kit/troubleshooting/#game');
  await page.goto(site.base + new URL(href).pathname + new URL(href).hash);
  for (const [name, cases] of Object.entries(packs)) {
    await page.locator('#pack').selectOption(name);
    for (const [i, item] of cases.entries()) {
      await page.locator('#case').selectOption(String(i));
      await page.locator('#diagnosis').selectOption(String(item.right));
      assert.match(await page.locator('#feedback').innerText(),/Collect the observations/);
      for (const check of item.evidence) await page.getByRole('button',{name:item.checks[check],exact:true}).click();
      assert.equal(await page.locator('#observations li').count(),item.evidence.length);
      await page.locator('#diagnosis').selectOption(String((item.right+1)%3));
      assert.match(await page.locator('#feedback').innerText(),/does not explain/);
      await page.locator('#diagnosis').selectOption(String(item.right));
      assert.ok((await page.locator('#feedback').innerText()).includes(item.confirm));
      await page.locator('#retry').click();
      assert.equal(await page.locator('#observations li').count(),0);
    }
  }
  for (const [id, clauses] of [['audio',['phantom power','mute group','output patch','preamp gain','transformer-isolated']],['wall',['shutter exposure','local self-test','first missing']]]) {
    await showPanel(page,id);
    const branches = page.locator('#'+id+' details');
    assert.equal(await branches.count(),clauses.length);
    for (const [i, clause] of clauses.entries()) {
      await branches.nth(i).locator('summary').click();
      assert.ok((await branches.nth(i).innerText()).includes(clause));
    }
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});
