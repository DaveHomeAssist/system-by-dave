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
  assert.deepEqual(choices, ['keynote', 'club', 'theatre', 'worship', 'esports', 'broadcast']);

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

test('broadcast checklist persists by show across six phases and prints the selected phase', async t => {
  const site = await serveFamilies();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  t.after(async () => { await browser.close(); await site.close(); });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(12000);
  await page.goto(site.base + '/av/?app=show-ops&start=gig');
  await page.locator('#name').fill('Friday studio bulletin');
  const builder = page.getByRole('region', { name: 'Gig checklist builder' });
  await builder.getByLabel('Checklist gig type').selectOption('broadcast');
  for (const phase of ['Advance', 'Prep', 'Load In', 'Show', 'Strike', 'Closeout']) {
    await builder.getByLabel('Checklist phase').selectOption({ label: phase });
    await builder.getByRole('button', { name: 'Add ' + phase + ' checks to this show' }).click();
    assert.equal(await builder.getByRole('checkbox').count(), 2);
  }
  await builder.getByLabel('Checklist phase').selectOption('advance');
  await builder.getByRole('checkbox').nth(0).check();
  await builder.getByRole('checkbox').nth(1).check();
  assert.match(await builder.innerText(), /2 of 2 done/);
  await page.getByRole('button', { name: 'Save show', exact: true }).click();
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) || '{}').tasks?.length === 12, KEY);
  await page.reload();
  assert.equal(await page.locator('#name').inputValue(), 'Friday studio bulletin');
  assert.equal(await builder.getByLabel('Checklist gig type').inputValue(), 'broadcast');
  assert.equal(await builder.getByRole('checkbox', { checked: true }).count(), 2);
  assert.equal(await builder.getByRole('button', { name: /Add Advance/ }).count(), 0);
  const opening = page.waitForEvent('popup');
  await builder.getByRole('button', { name: 'Open printable phase checklist' }).click();
  const sheet = await opening;
  await sheet.emulateMedia({ media: 'print' });
  assert.equal(await sheet.getByRole('heading').textContent(), 'Friday studio bulletin');
  assert.equal(await sheet.getByRole('listitem').count(), 2);
  assert.match(await sheet.locator('body').innerText(), /\[Done\] Confirm the transmission window/);
  assert.equal(await sheet.getByRole('button', { name: 'Print checklist' }).count(), 0);
  const pdf = await sheet.pdf({ format: 'Letter' });
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
  await sheet.close();
  await builder.getByLabel('Checklist phase').selectOption('closeout');
  assert.equal(await builder.getByRole('checkbox', { checked: true }).count(), 0);
  assert.match(await builder.innerText(), /Deliver both files/);
  await builder.getByText('Generate advance questions', { exact: true }).click();
  const topics = builder.getByRole('group', { name: 'Topics to include' });
  assert.equal(await topics.getByRole('checkbox', { checked: true }).count(), 5);
  assert.ok(await builder.getByText(/primary and backup contribution paths/).isVisible());
  await topics.getByLabel('Rigging', { exact: true }).uncheck();
  const downloadQuestions = page.waitForEvent('download');
  await builder.getByRole('button', { name: 'Download selected questions' }).click();
  const questions = await readFile(await (await downloadQuestions).path(), 'utf8');
  assert.match(questions, /Friday studio bulletin/);
  assert.match(questions, /transmission desk join a line test/);
  assert.doesNotMatch(questions, /qualified rigging lead/);
  for (const name of ['Power', 'Network', 'Access', 'Labor']) await topics.getByLabel(name, { exact: true }).uncheck();
  assert.ok(await builder.getByRole('button', { name: 'Download selected questions' }).isDisabled());
});
