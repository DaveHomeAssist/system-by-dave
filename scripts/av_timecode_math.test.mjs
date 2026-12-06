import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { rates, frameNumber, frameAddress, timecodeCalculation } from '../field-kit/frame-math.mjs';
import { serveFamilies } from './av-family-probe.mjs';

test('drop-frame transitions, elapsed time, signed arithmetic and a 24-hour wrap', () => {
  const rate = rates['29.97'];
  assert.deepEqual(timecodeCalculation('00:00:59;29', '1', 'add', rate, true), {
    label: '00:01:00;02', day: 0, index: 1800, interval: 1, milliseconds: 1001 / 30,
  });
  assert.equal(frameNumber('00:10:00;00', rate, true), 17982);
  assert.equal(frameNumber('01:00:00;00', rate, true), 107892);
  assert.equal(frameNumber('01:00:00:00', rate, false), 108000);
  assert.equal(timecodeCalculation('00:00:00;00', '30', 'add', rate, true).milliseconds, 1001);
  assert.equal(timecodeCalculation('00:01:00;02', '00:00:59;29', 'subtract', rate, true).index, 1);
  assert.deepEqual(frameAddress(-1, rate, true), { label: '23:59:59;29', day: -1 });
  assert.deepEqual(frameAddress(2589408, rate, true), { label: '00:00:00;00', day: 1 });
  assert.equal(frameAddress(3600, rates['59.94'], true).label, '00:01:00;04');
  assert.equal(frameAddress(35964, rates['59.94'], true).label, '00:10:00;00');
  assert.throws(() => frameNumber('00:01:00;01', rate, true), /skipped/);
  assert.throws(() => frameNumber('00:01:00;03', rates['59.94'], true), /skipped/);
  assert.throws(() => frameNumber('00:02:00;02', rates['24'], true), /requires/);
  assert.throws(() => frameNumber('00:60:00:00', rate, false), /range/);
  assert.throws(() => frameNumber('01:00:00;00', rate, false), /semicolon/);
});

test('independent label enumeration through the tenth minute agrees in both directions', () => {
  for (const rate of Object.values(rates)) {
    for (const df of rate.drop ? [false, true] : [false]) {
      let index = 0;
      for (let minute = 0; minute < 11; minute++) {
        for (let second = 0; second < 60; second++) {
          const first = df && minute % 10 !== 0 && second === 0 ? rate.drop : 0;
          for (let frame = first; frame < rate.nominal; frame++) {
            const parts = [minute, second, frame].map(value => String(value).padStart(2, '0'));
            const label = '00:' + parts[0] + ':' + parts[1] + (df ? ';' : ':') + parts[2];
            assert.equal(frameNumber(label, rate, df), index);
            assert.equal(frameAddress(index, rate, df).label, label);
            index++;
          }
        }
      }
    }
  }
});

test('phone and landscape inputs announce corrections and retain keyboard field-card access', async t => {
  const site = await serveFamilies();
  t.after(() => site.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  t.after(() => browser.close());
  for (const viewport of [{ width: 320, height: 650 }, { width: 844, height: 390 }]) {
    const page = await browser.newPage({ viewport });
    await page.goto(site.base + '/field-kit/#timecode-math');
    await page.locator('#tc-interactive').waitFor();
    assert.equal(await page.locator('#tc-result').textContent(), '00:01:00;02');
    await page.getByLabel('Start timecode').fill('00:01:00;00');
    assert.match(await page.locator('#tc-detail').textContent(), /label is skipped/);
    await page.getByLabel('Start timecode').fill('00:09:59;29');
    assert.equal(await page.locator('#tc-result').textContent(), '00:10:00;00');
    await page.getByLabel('Frame rate', { exact: true }).selectOption('25');
    await page.getByLabel('Start timecode').fill('00:00:00:00');
    await page.getByLabel('Operation').selectOption('subtract');
    assert.equal(await page.locator('#tc-result').textContent(), '23:59:59:24 (-1 day)');
    assert.match(await page.locator('#tc-detail').textContent(), /40 ms/);
    await page.getByRole('link', { name: 'Frame rate field card', exact: true }).click();
    const fold = page.locator('#frame-rates summary').filter({ hasText: 'pulldown distributes' });
    await fold.focus();
    await page.keyboard.press('Enter');
    assert.ok(await page.getByText(/ten 59.94i output fields/).isVisible());
    await page.getByRole('link', { name: 'Three clocks demo', exact: true }).click();
    const clock = id => page.locator('#clock-' + id);
    const labels = await clock('labels').textContent();
    assert.match(labels, /01:00:10:00 · camera 01:00:10:00/);
    assert.match(await clock('edges').textContent(), /10 ms/);
    assert.match(await clock('samples').textContent(), /48 samples ahead/);
    await clock('video').selectOption('black');
    assert.match(await clock('edges').textContent(), /aligned/);
    assert.equal(await clock('labels').textContent(), labels);
    assert.match(await clock('samples').textContent(), /48 samples ahead/);
    await clock('audio').selectOption('word');
    assert.match(await clock('samples').textContent(), /^0 samples/);
    await clock('address').selectOption('local');
    assert.match(await clock('labels').textContent(), /camera 01:00:11:00/);
    await clock('video').selectOption('tri');
    assert.match(await clock('edges').textContent(), /aligned/);
    await page.close();
  }
});
