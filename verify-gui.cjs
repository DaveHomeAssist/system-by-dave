const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const results = [];
  const base = process.env.GUI_URL || 'file:///work/project/index.html';
  const output = process.env.GUI_OUTPUT || '/work/evidence';
  fs.mkdirSync(output, { recursive: true });
  const viewports = [
    { width: 1440, height: 900 }, { width: 1024, height: 768 },
    { width: 768, height: 1024 }, { width: 390, height: 844 },
    { width: 375, height: 812 }, { width: 844, height: 390 },
    { width: 320, height: 568 }, { width: 3840, height: 1080 }
  ];
  async function geometry(label) {
    const failures = await page.evaluate(() => {
      const problems = [];
      const root = document.documentElement;
      if (root.scrollWidth > root.clientWidth || root.scrollHeight > root.clientHeight) problems.push('Document overflow');
      for (const element of document.querySelectorAll('button, input, .readout, .feedback, h1, h2, .mono')) {
        if (!element.checkVisibility()) continue;
        const rect = element.getBoundingClientRect();
        if (rect.left < -1 || rect.top < -1 || rect.right > innerWidth + 1 || rect.bottom > innerHeight + 1) problems.push(`${element.textContent.trim()}: outside viewport`);
        if (element.scrollWidth > element.clientWidth + 2) problems.push(`${element.textContent.trim()}: horizontal content overflow`);
        for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
          const style = getComputedStyle(ancestor);
          const bounds = ancestor.getBoundingClientRect();
          if (['hidden', 'clip'].includes(style.overflowY) && (rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1)) problems.push(`${element.textContent.trim()}: clipped vertically`);
          if (['hidden', 'clip'].includes(style.overflowX) && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)) problems.push(`${element.textContent.trim()}: clipped horizontally`);
        }
      }
      return [...new Set(problems)];
    });
    results.push({ label, failures });
    if (failures.length) console.log(JSON.stringify({ label, failures }));
  }
  for (const viewport of viewports) {
    console.log(`Checking ${viewport.width}x${viewport.height}`);
    await page.setViewportSize(viewport);
    await page.goto(base);
    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; render(); }, theme);
      for (const tab of ['control', 'presets', 'log', 'setup']) {
        await page.locator(`#tab-${tab}`).click();
        if (tab === 'control' && await page.locator('.mobile-sections').isVisible()) {
          for (const section of ['lens', 'input', 'patterns', 'health']) {
            await page.locator(`[data-action="section"][data-value="${section}"]`).click();
            await geometry(`${viewport.width}x${viewport.height}/${theme}/${tab}/${section}`);
          }
        } else await geometry(`${viewport.width}x${viewport.height}/${theme}/${tab}`);
      }
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base);
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.getByRole('button', { name: 'HDMI 2', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: 'HDMI 1', exact: true }).getAttribute('aria-pressed'), 'true');
  await page.waitForTimeout(470);
  await page.locator('#accept-confirm').click();
  assert.equal(await page.getByRole('button', { name: 'HDMI 2', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('.patterns').locator('..').innerText(), /Off restores HDMI 2/);
  await page.getByRole('button', { name: 'Closed', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: 'Closed', exact: true }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: 'Grid', exact: true }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Shift up', exact: true }).dblclick();
  await page.waitForTimeout(550);
  assert.match(await page.locator('#lens-position').innerText(), /Y 1/);
  await page.getByRole('button', { name: 'Shift up', exact: true }).click();
  await page.getByRole('button', { name: 'Stop lens', exact: true }).click();
  await page.waitForTimeout(550);
  assert.match(await page.locator('#lens-position').innerText(), /Y 1/);
  await page.getByRole('button', { name: 'Shift up', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(550);
  assert.match(await page.locator('#lens-position').innerText(), /Y 1/);
  await page.locator('#tab-presets').click();
  await page.getByRole('button', { name: 'Save', exact: true }).first().click();
  await page.waitForTimeout(470);
  await page.locator('#accept-confirm').click();
  await page.reload();
  await page.locator('#tab-presets').click();
  assert.match(await page.locator('.preset').first().innerText(), /Y 1/);
  await page.getByRole('button', { name: 'Remove', exact: true }).first().click();
  await page.locator('#cancel-confirm').click();
  assert.match(await page.locator('.preset').first().innerText(), /Y 1/);
  await page.getByRole('button', { name: 'Lock show', exact: true }).click();
  await page.waitForTimeout(470);
  await page.locator('#accept-confirm').click();
  assert.equal(await page.getByRole('button', { name: 'Save', exact: true }).first().isDisabled(), true);
  await page.getByRole('button', { name: 'Unlock show', exact: true }).click();
  await page.waitForTimeout(470);
  await page.locator('#accept-confirm').click();
  await page.locator('#tab-control').click();
  await page.getByRole('button', { name: 'Power off', exact: true }).dblclick();
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#confirmation').isVisible(), true);
  await page.locator('#cancel-confirm').click();
  assert.equal(await page.getByRole('button', { name: 'Power off', exact: true }).isDisabled(), false);
  await page.getByRole('button', { name: 'Power off', exact: true }).click();
  await page.waitForTimeout(470);
  await page.locator('#accept-confirm').click();
  assert.equal(await page.getByRole('button', { name: 'Shift up' }).isDisabled(), true);
  await page.getByRole('button', { name: 'Power on', exact: true }).click();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const pausedTime = await page.locator('.session-time').innerText();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('.session-time').innerText(), pausedTime);
  await page.locator('#tab-control').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#tab-presets').getAttribute('aria-selected'), 'true');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.locator('#tab-setup').click();
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await page.getByRole('button', { name: 'Start simulation', exact: true }).click();
  assert.equal(await page.locator('#tab-control').getAttribute('aria-selected'), 'true');
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.locator('#tab-control').click();
    if (await page.locator('.mobile-sections').isVisible()) await page.locator('[data-action="section"][data-value="lens"]').click();
    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; render(); }, theme);
      await page.screenshot({ path: path.join(output, `${viewport.width}-${theme}.png`) });
    }
  }
  const report = { browser: await browser.version(), host: require('node:os').hostname(), views: results.length, failedViews: results.filter(result => result.failures.length), javascriptErrors: errors, interactions: 'passed' };
  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (report.failedViews.length || errors.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exit(1); });
