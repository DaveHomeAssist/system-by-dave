import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';

test('field references retain distinct diagnostic paths and published model/rate values', async t => {
  const site = await serveFamilies();
  t.after(() => site.close());
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  t.after(() => browser.close());
  for (const viewport of [{ width: 320, height: 650 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport, javaScriptEnabled: false });
    await page.goto(site.base + '/field-kit/');
    await page.getByRole('link', { name: 'Connector capability sheet', exact: true }).click();
    const capabilities = page.locator('#connector-capabilities');
    assert.equal(await capabilities.locator('summary').count(), 4);
    const usb = capabilities.locator('summary').filter({ hasText: 'USB-C' });
    await usb.focus();
    await page.keyboard.press('Enter');
    assert.ok(await capabilities.getByText(/USB 2.0 cable can be rated for 240 W/).isVisible());
    await page.keyboard.press('Enter');
    assert.equal(await usb.evaluate(el => el.parentElement.open), false);
    await page.getByRole('link', { name: 'HDMI extender check', exact: true }).click();
    const question = label => page.locator('#extender-check summary').filter({ hasText: label });
    await question('No picture on the direct connection').focus();
    await page.keyboard.press('Enter');
    assert.ok(await page.getByText(/Substitute one known-working display/).isVisible());
    await question('The direct connection works').click();
    await question('The HDBaseT link light is off or unstable').click();
    assert.ok(await page.getByText('The link returns.', { exact: true }).isVisible());
    await question('The link is stable but the remote picture is missing').click();
    assert.ok(await page.getByText('The lower format works.', { exact: true }).isVisible());
    await page.getByRole('link', { name: 'Field Kit EDID/HDCP decision tree' }).click();
    assert.match(page.url(), /#edid-hdcp-tree$/);
    await page.getByRole('link', { name: 'SDI cable reach', exact: true }).click();
    const table = page.getByRole('table', { name: 'Recommended cable length by signal and cable' });
    assert.deepEqual(await table.getByRole('columnheader').allTextContents(), ['Signal per link', '1855A', '1694A', '4694R']);
    const values = async label => (await table.getByRole('row').filter({ hasText: label }).getByRole('cell').allInnerTexts()).map(s => s.replace(/\s+/g, ' '));
    assert.deepEqual(await values('12G UHD'), ['Unrated', 'Unrated', '78 m 257 ft']);
    assert.deepEqual(await values('6G UHD'), ['63 m 207 ft', '104 m 340 ft', '114 m 374 ft']);
    assert.deepEqual(await values('3G HD'), ['46 m 151 ft', '78 m 255 ft', '82 m 269 ft']);
    const box = await table.boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= viewport.width);
    await page.close();
  }
});
