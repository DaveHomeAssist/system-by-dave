import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { calculateBandwidth } from '../field-kit/bandwidth.mjs';
import { serveFamilies } from './av-family-probe.mjs';

const input = { timing: 'hd60', chroma: '444', bits: 8, profile: 'tmds10' };
const sdi = { ...input, chroma: '422', bits: 10, profile: 'sdi3' };
const fit = data => calculateBandwidth({ ...input, ...data });

test('transport fixtures separate active payload, physical rate, boundary, excess and unknown', () => {
  assert.equal(fit({}).active, 2985.984);
  assert.equal(fit({}).wire, 4455);
  assert.equal(fit({}).status, 'Fits link rate');
  assert.equal(fit({ timing: 'uhd60' }).status, 'Over link rate');
  assert.equal(fit({ timing: 'uhd60', chroma: '420' }).wire, 8910);
  assert.equal(fit({ timing: 'uhd60', bits: 10, profile: 'tmds18' }).wire, 22275);
  assert.equal(fit(sdi).status, 'At link rate');
  assert.equal(fit({ ...sdi, timing: 'uhd30' }).wire, 5940);
  assert.equal(fit({ ...sdi, timing: 'uhd60' }).status, 'Over link rate');
  assert.equal(fit({ ...sdi, profile: 'ip10' }).wire, 2666.6496);
  assert.equal(fit({ ...sdi, timing: 'uhd60', profile: 'ip10' }).status, 'Over link rate');
  assert.equal(fit({ profile: 'ndiUnknown' }).wire, null);
  assert.equal(fit({ profile: 'ndiHx3' }).status, 'Measured peak needed');
  assert.equal(fit({ profile: 'ndiHx3', measured: 1000 }).status, 'At link rate');
  assert.equal(fit({ profile: 'ndiHigh', measured: 1010 }).status, 'Over link rate');
  assert.equal(fit({ profile: 'ip10' }).status, 'Profile needed');
  assert.equal(fit({ profile: 'sdi12', bits: 8 }).wire, null);
});

test('operator can check wire fit, follow the SDI reach table and enter measured NDI bandwidth', async t => {
  const site = await serveFamilies();
  t.after(() => site.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  t.after(() => browser.close());
  for (const viewport of [{ width: 320, height: 650 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport });
    await page.goto(site.base + '/field-kit/#bandwidth-fit');
    await page.locator('#bw-interactive').waitFor();
    assert.equal(await page.locator('#bw-wire').textContent(), '4,455 Mb/s');
    await page.getByLabel('Color sampling').selectOption('422');
    await page.getByLabel('Bits per component').selectOption('10');
    await page.getByLabel('Available transport').selectOption('sdi3');
    assert.equal(await page.locator('#bw-status').textContent(), 'At link rate');
    await page.getByRole('link', { name: /Check the Belden cable/ }).click();
    assert.equal(new URL(page.url()).hash, '#sdi-reach');
    await page.goBack();
    await page.getByLabel('Available transport').selectOption('ndiHx3');
    await page.getByLabel('Measured peak').fill('63');
    assert.equal(await page.locator('#bw-wire').textContent(), '63 Mb/s');
    assert.equal(await page.locator('#bw-status').textContent(), 'Fits link rate');
    assert.match(await page.locator('#bw-source').getAttribute('href'), /ndi-hx3$/);
    const width = await page.locator('#bw-interactive').evaluate(el => el.scrollWidth);
    assert.ok(width <= viewport.width);
    await page.close();
  }
});
