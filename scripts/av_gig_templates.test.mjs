import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { empty, KEY, validate } from '../show-ops/model.mjs';
import { serveFamilies } from './av-family-probe.mjs';

test('homepage and console open the gig picker without overwriting an active show', async t => {
  const site = await serveFamilies();

  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined, executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  t.after(async () => { await browser.close(); await site.close(); });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.base + '/av-home/#console');
  const original = JSON.stringify({ ...empty(), show: 'Synthetic saved show' });
  await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [KEY, original]);
  await page.getByRole('link', { name: 'Pick your gig type' }).click();
  const picker = page.getByLabel('Pick your gig type', { exact: true });
  await picker.waitFor();
  const choices = await picker.locator('option').evaluateAll(options => options.map(o => o.value).filter(Boolean));
  assert.equal(choices.length, 5);

  async function download(button) {
    const download = page.waitForEvent('download');
    await button.click();
    return JSON.parse(await readFile(await (await download).path(), 'utf8'));
  }
  for (const choice of choices) {
    await picker.selectOption(choice);
    const list = page.getByRole('list', { name: 'Starter tools' });
    assert.equal(await list.getByRole('link').count(), 3);
    const sample = await download(page.getByRole('button', { name: 'Download sample JSON' }));
    assert.deepEqual(validate(sample), sample);
    await page.getByRole('button', { name: 'Review sample for import' }).click();
    await page.getByRole('button', { name: 'Replace current show' }).click();
    assert.equal(await page.locator('#name').inputValue(), sample.show);
    const exported = await download(page.locator('#export'));
    assert.deepEqual(validate(exported), sample);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), KEY), original);
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(site.base + '/av/?app=show-ops');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.locator('dialog[open] [data-topic=Project]').click();
  await page.getByRole('button', { name: 'Pick your gig type' }).click();
  await picker.waitFor();
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.equal(await page.locator('#name').inputValue(), 'Synthetic saved show');
  assert.deepEqual(errors, []);
});
