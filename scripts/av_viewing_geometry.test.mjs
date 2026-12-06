import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';
import { readLength, showLength, pitchChoice, screenDetail, frameWidth } from '../field-kit/viewing/geometry.mjs';

test('maker geometry, published seating bands and selectable catalog pitch', () => {
  const camera = frameWidth(6.4, 25, 1);
  assert.equal(camera.width, 0.256);
  assert.ok(Math.abs(camera.angle - 14.59) < 0.01);
  assert.equal(frameWidth(36, 50, 10).width, 7.2);
  assert.throws(() => frameWidth(0, 50, 10));
  const seat = screenDetail(60, 10, 1080, 32);
  assert.deepEqual(seat, { ratio: 6, minimumPercent: 3, minimumPixels: 33, fits: false, minimumImageM: 12 });
  assert.ok(screenDetail(60, 10, 1080, 33).fits);
  assert.throws(() => screenDetail(60, 5, 1080, 33), /outside/);
  assert.throws(() => screenDetail(60, 10, 1080, 1081), /inside/);
  const pitches = [1.5, 2.5, 2.5, 2, 4];
  assert.deepEqual(pitchChoice(8.595, pitches, 'economy', 'none'), { maxPitch: 2.5, pick: 2.5, usable: [2.5, 2, 1.5] });
  assert.equal(pitchChoice(8.595, pitches, 'balanced', 'none').pick, 2);
  assert.equal(pitchChoice(8.595, pitches, 'economy', 'close').pick, 1.5);
  assert.equal(pitchChoice(1, pitches, 'detail', 'close').pick, null);
});

test('fractional lengths retain a sixteenth of an inch and the unit boundary', () => {
  for (let ticks = 0; ticks < 384; ticks++) {
    const metres = ticks * .0254 / 16;
    assert.ok(Math.abs(readLength(showLength(metres, 'ftin'), 'ftin') - metres) < 1e-10);
  }
  for (const text of ['1\' 12"', '1\' 4 4/0"', 'abc', '1\' -2"', '1\' 2 9/8"']) assert.ok(Number.isNaN(readLength(text, 'ftin')));
  assert.equal(readLength('48"', 'ftin'), 48 * .0254);
  assert.equal(readLength('3.5', 'ft'), 3.5 * .3048);
  assert.equal(readLength('1.25', 'm'), 1.25);
});

test('a crew member can open the tool, change units, fix an invalid field and read the result', async t => {
  const site = await serveFamilies();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  t.after(async () => { await browser.close(); await site.close(); });
  for (const viewport of [{width:320,height:660},{width:844,height:390},{width:1280,height:800}]) {
    const page = await browser.newPage({ viewport });
    await page.goto(site.base + '/field-kit/');
    await page.getByRole('link', {name:'Viewing and camera calculators'}).click();
    const output = page.locator('#pitch-result');
    await output.filter({hasText:'Shortlist'}).waitFor();
    await page.getByLabel('Distance units').selectOption('m');
    assert.match(await page.locator('#camera-result').innerText(), /7.2 m subject width/);
    assert.match(await page.locator('#screen-result').innerText(), /33 px.*falls below/);
    await page.locator('#element').fill('33');
    assert.match(await page.locator('#screen-result').innerText(), /meets this band/);
    await page.getByLabel('Nearest viewer').fill('1');
    assert.match(await output.innerText(), /no pitch fine enough/);
    await page.getByLabel('Distance units').selectOption('ftin');
    await page.getByLabel('Lens to subject plane').fill("10' 6 1/2\"");
    await page.getByLabel('Distance units').selectOption('m');
    assert.equal(await page.locator('#subject').inputValue(), '3.2131');
    await page.getByLabel('Distance units').selectOption('ftin');
    assert.equal(await page.locator('#subject').inputValue(), "10' 6 1/2\"");
    await page.locator('#subject').fill('unknown');
    await page.getByLabel('Distance units').selectOption('m');
    assert.equal(await page.locator('#units').inputValue(), 'ftin');
    assert.ok(await page.locator('#subject').evaluate(e => e === document.activeElement));
    await page.locator('#subject').fill('12');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.close();
  }
});
