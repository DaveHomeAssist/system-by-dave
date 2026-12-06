import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';

test('print one page from an actual StagePlotter export, native Audio and legacy Input List', async t => {
  const site = await serveFamilies();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  t.after(async () => { await browser.close(); await site.close(); });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(12000);
  await page.goto(site.base + '/stage-plot.html?taskView=sampleBtn');
  page.on('dialog', dialog => dialog.accept());
  await page.locator('#sampleBtn').click();
  await page.goto(site.base + '/stage-plot.html?taskView=showName');
  await page.locator('#showName').fill('Community showcase');
  await page.locator('#showName').press('Tab');
  await page.goto(site.base + '/stage-plot.html?taskView=exportJsonBtn');
  const download = page.waitForEvent('download');
  await page.locator('#exportJsonBtn').click();
  const rawPlot = await readFile(await (await download).path());
  const plot = JSON.parse(rawPlot);
  assert.ok(plot.items.some(item => item.rotation !== 0));
  await page.goto(site.base + '/av/?app=show-ops&start=gig');
  const rider = page.getByRole('region', { name: 'One-page tech rider' });
  const button = rider.getByRole('button', { name: 'Preview printable rider' });
  const inputs = rider.getByLabel('Audio inputs JSON');
  const needs = rider.getByLabel('Production needs');
  assert.ok(await button.isDisabled());
  await rider.getByLabel('StagePlotter JSON').setInputFiles({ name: 'stage.json', mimeType: 'application/json', buffer: rawPlot });
  const localSources = await page.evaluate(() => [localStorage.getItem('sbd.avAudio.v1'),localStorage.getItem('input-list.v1')]);
  function audioFile(data) {
    return { name: 'input.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) };
  }
  const native = { schema: 'system-by-dave.av-audio.v1', title: 'Community showcase', channels: [
    { id: 'a', origin: '', legacy: {}, channel: '1', source: 'Host', stagebox: 'Stage A', input: 'A01' },
    { id: 'b', origin: '', legacy: {}, channel: '2', source: 'Spare handheld', input: 'A02' },
  ], speakers: [], imports: [] };
  await inputs.setInputFiles(audioFile(native));
  await rider.locator('summary').filter({ hasText: '2 of 2 inputs' }).click();
  await rider.getByRole('checkbox', { name: /Spare handheld/ }).uncheck();
  await needs.fill('One wired mic at lectern. Supply a clean program feed.');
  await page.locator('#name').fill('Community showcase');
  await page.locator('#date').fill('2026-12-18');
  await rider.locator('summary').filter({ hasText: 'plot items' }).click();
  await rider.getByRole('checkbox', { name: 'Panel table' }).uncheck();
  async function preview() {
    const opened = page.waitForEvent('popup');
    await button.click();
    return opened;
  }
  const sheet = await preview();
  assert.ok(await sheet.getByRole('button', { name: 'Print rider' }).isEnabled());
  await sheet.emulateMedia({ media: 'print' });
  const body = await sheet.locator('body').innerText();
  for (const text of ['Community showcase', '2026-12-18', 'Stage A / A01', 'One wired mic', 'PA L']) assert.ok(body.includes(text), text);
  assert.doesNotMatch(body, /Spare handheld|Panel table/);
  const firstRotated = plot.items.find(item => item.rotation !== 0);
  assert.ok(await sheet.locator('svg rect[transform^="rotate(' + firstRotated.rotation + ' "]').count());
  const pdf = await sheet.pdf({ preferCSSPageSize: true });
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 1);
  if (process.env.AV_RIDER_SAMPLE_PDF) await sheet.pdf({ preferCSSPageSize: true, path: process.env.AV_RIDER_SAMPLE_PDF });
  await sheet.close();

  const legacy = { schema: 'input-list.v1', rows: [{ ch: 7, source: 'Keys DI', patch: 'A07' }] };
  await inputs.setInputFiles(audioFile(legacy));
  await rider.locator('summary').filter({ hasText: '1 of 1 inputs' }).waitFor();
  await inputs.setInputFiles(audioFile({ schema: 'unrelated', rows: [{ source: 'wrong' }] }));
  await rider.getByRole('alert').filter({ hasText: 'Choose an Audio plan' }).waitFor();
  const legacySheet = await preview();
  assert.match(await legacySheet.locator('tbody tr').innerText(), /7\s+Keys DI\s+A07/);
  await legacySheet.close();
  await needs.fill(Array.from({ length: 90 }, (_, i) => 'Line ' + (i + 1)).join('\n'));
  const overflow = await preview();
  assert.ok(await overflow.getByRole('button', { name: 'Print rider' }).isDisabled());
  assert.match(await overflow.locator('aside').innerText(), /exceeds one page/);
  await overflow.close();
  assert.deepEqual(await page.evaluate(() => [localStorage.getItem('sbd.avAudio.v1'),localStorage.getItem('input-list.v1')]), localSources);
});
