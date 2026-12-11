import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { firstGig, roles, studyCards } from '../field-kit/learn/content.mjs';
import { empty, KEY } from '../show-ops/model.mjs';
import { openBrowserFixture, showPanel } from './av-family-probe.mjs';

async function downloadText(page, button) {
  const pending = page.waitForEvent('download');
  await button.click();
  return readFile(await (await pending).path(), 'utf8');
}

async function finishPractice(page, selector, cards) {
  const region = page.locator(selector);
  for (const [index, card] of cards.entries()) {
    if (index === 2) await page.reload();
    assert.ok((await region.getByRole('heading').innerText()).includes(card.topic));
    const next = region.getByRole('button', { name: /Next situation|Finish practice/ });
    assert.ok(await next.isDisabled());
    await region.getByRole('radio').nth((card.right + 1) % card.answers.length).check();
    assert.match(await region.getByRole('status').innerText(), /Try another/);
    assert.ok(await next.isDisabled());
    await region.getByRole('radio').nth(card.right).check();
    assert.equal(await region.getByRole('status').innerText(), 'Correct. ' + card.reason);
    await next.click();
  }
  const summary = await downloadText(page, region.getByRole('button', { name: 'Download practice summary' }));
  for (const card of cards) assert.ok(summary.includes(card.reason));
  await page.reload();
  assert.match(await region.getByRole('heading').innerText(), /complete/);
  await region.getByRole('button', { name: 'Start again' }).click();
  assert.match(await region.getByRole('heading').innerText(), /^1 of/);
}

test('keynote starts five first-gig exercises and eight original CTS cards with feedback and reload recovery', async t => {
  const { site, browser } = await openBrowserFixture(t);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8500);
  await page.goto(site.base + '/field-kit/learn/');
  const saved = JSON.stringify({ ...empty(), show: 'Existing local production' });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [KEY, saved]);
  await page.getByRole('link', { name: 'Open the Ballroom keynote template in Show Ops' }).click();
  assert.equal(await page.getByLabel('Pick your gig type', { exact: true }).inputValue(), 'keynote');
  await page.getByRole('link', { name: 'Practice your first AV gig with this template' }).click();
  assert.deepEqual(firstGig.map(card => card.topic), ['Signal flow', 'Power', 'Audio', 'Video', 'Safety']);
  await finishPractice(page, '#first-exercise', firstGig);
  assert.deepEqual(studyCards.map(card => card.topic[0]), [...'AABBCCDD']);
  await showPanel(page, 'cts-exercise');
  await finishPractice(page, '#cts-exercise', studyCards);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), KEY), saved);
});

test('all seven crew paths open their tool and export only that role’s handoff', async t => {
  const { site, browser } = await openBrowserFixture(t);
  const page = await browser.newPage({ viewport: { width: 320, height: 680 } });
  page.setDefaultTimeout(8500);
  await page.goto(site.base + '/field-kit/learn/#role-paths');
  assert.deepEqual(roles.map(role => role.id), ['a1', 'a2', 'v1', 'camera', 'ld', 'td', 'stagehand']);
  for (const role of roles) {
    await page.getByLabel('Choose a role').selectOption(role.id);
    assert.equal(await page.locator('#role-steps li').count(), 3);
    const popup = page.waitForEvent('popup');
    await page.locator('#role-tool').click();
    const tool = await popup;
    const url = new URL(role.tool[1], page.url());
    await tool.waitForURL(url.href);
    if (url.hash) await tool.locator(url.hash).waitFor();
    else {
      await tool.locator('.suite-app[data-active-app="' + url.searchParams.get('app') + '"]').waitFor();
      if (url.searchParams.has('gig')) assert.equal(await tool.getByLabel('Pick your gig type', { exact: true }).inputValue(), url.searchParams.get('gig'));
    }
    await tool.close();
    assert.ok(await page.locator('#export-role').isDisabled());
    await page.locator('#evidence').fill('Observed endpoint for ' + role.id);
    const report = await downloadText(page, page.locator('#export-role'));
    assert.ok(report.includes(role.check));
    assert.ok(report.includes('Observed endpoint for ' + role.id));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.reload();
  for (const role of roles) {
    await page.getByLabel('Choose a role').selectOption(role.id);
    assert.equal(await page.locator('#evidence').inputValue(), 'Observed endpoint for ' + role.id);
  }
});
