import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';

test('all five equipment classes are usable from both libraries and examples retain native links', async t => {
  const site = await serveFamilies();
  t.after(() => site.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  t.after(() => browser.close());
  const cases = [
    ['ptz-camera', ['F03']], ['rack-switcher-1u', []], ['stagebox', []],
    ['led-cabinet', []], ['laser-projector', ['P01', 'P03']],
  ];
  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport });
    for (const path of ['/equipment-lab/', '/av/?app=equipment-lab']) {
      await page.goto(site.base + path);
      const guide = page.locator('details.equipment-class-guide').first();
      await guide.locator('summary').focus();
      await page.keyboard.press('Enter');
      const selector = guide.getByLabel('Equipment class');
      await selector.waitFor();
      assert.equal(await selector.locator('option').count(), 5);
      for (const [id, expected] of cases) {
        await selector.selectOption(id);
        assert.equal(await guide.locator('li').count(), 2);
        const links = await guide.locator('nav a').evaluateAll(nodes => nodes.map(node => new URL(node.href).searchParams.get('equipment')));
        assert.deepEqual(links, expected);
        assert.equal(await guide.getByText('No catalog example for this class yet.').count(), expected.length ? 0 : 1);
      }
      await guide.getByRole('link', { name: 'Panasonic PT-RZ970' }).click();
      await page.waitForURL('**/equipment-lab/?equipment=P03');
      await page.locator('.lab-card[aria-pressed=true]').filter({ hasText: 'Panasonic PT-RZ970' }).waitFor({ state: 'attached' });
    }
    await page.close();
  }
});
