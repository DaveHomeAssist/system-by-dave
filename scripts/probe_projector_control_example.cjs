// Browser check of the six-projector example (simulator): every size in both themes without page
// scroll or clipped cards, the two-step commands, Show Lock and a lost server.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const OUT = process.env.PROBE_SHOTS; // optional folder for screenshots
(async () => {
  const { startExample } = await import('../apps/shared/projector-control/examples/six-projector/server.js');
  const app = await startExample({ port: 0, pollMs: 200 }), browser = await chromium.launch(), errors = [];
  try {
    if (OUT) fs.mkdirSync(OUT, { recursive: true });
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error' && !/ERR_CONNECTION_REFUSED/.test(message.text())) errors.push(message.text()); });
    await page.goto(app.url);
    await page.locator('.pc-card[data-reach="live"]').nth(6).waitFor({ state: 'attached' });
    assert.equal(await page.locator('.pc-card').count(), 7, 'six zones and the card for all of them');
    for (const theme of ['light', 'dark']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#theme').click();
      for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 768], [680, 900], [375, 812], [812, 375]]) {
        await page.setViewportSize({ width, height });
        const at = `${theme} ${width}x${height}`;
        const picks = await page.locator('#pick').isVisible() ? ['1', '6', 'ALL'] : [null];
        for (const pick of picks) {
          if (pick) await page.locator(`[data-pick="${pick}"]`).click();
          const bad = await page.evaluate(() => {
            const problems = [], root = document.scrollingElement;
            if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) problems.push('the page scrolls');
            for (const card of document.querySelectorAll('.pc-card')) {
              if (!card.offsetParent) continue;
              const box = card.getBoundingClientRect(), inner = card.firstElementChild;
              if (box.bottom > innerHeight + 1 || box.right > innerWidth + 1) problems.push(`${card.dataset.lane} is outside the window`);
              if (inner.scrollHeight > inner.clientHeight + 1) problems.push(`${card.dataset.lane} is clipped by ${inner.scrollHeight - inner.clientHeight}px`);
              for (const button of card.querySelectorAll('button')) if (button.offsetParent && button.getBoundingClientRect().bottom > box.bottom + 1) problems.push(`${card.dataset.lane} ${button.textContent} is cut off`);
            }
            return problems;
          });
          assert.deepEqual(bad, [], `${at}${pick ? ` showing ${pick}` : ''}`);
        }
        if (OUT) await page.screenshot({ path: path.join(OUT, `example-${theme}-${width}.png`) });
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.doesNotMatch(await page.locator('body').innerText(), /\bfour\b/i);

    const card = page.locator('.pc-card[data-lane="2"]'), act = id => card.locator(`[data-act="${id}"]`);
    await act('power-on').click();
    assert.equal(app.engine.status('P2').power, 'off', 'one press sends nothing');
    await page.waitForTimeout(700); await act('confirm').click();
    await card.locator('.pc-msg', { hasText: /Reported (WARMING|ON)/ }).waitFor();
    await act('power-off').click(); await page.waitForTimeout(700); await act('confirm').click();
    await card.locator('.pc-msg', { hasText: /Reported (COOLING|OFF)/ }).waitFor();
    await page.locator('#lock', { hasText: 'off' }).click();
    await page.locator('#lock', { hasText: 'on' }).waitFor();
    await page.locator('.pc-card[data-lane="ALL"] .pc-fresh', { hasText: 'Show Lock is on' }).waitFor({ state: 'attached' });
    assert.equal(await page.locator('.pc-card[data-lane="1"] [data-act="power-on"]').getAttribute('aria-disabled'), 'false', 'power on stays available');

    await app.close();
    await page.locator('.pc-card[data-lane="1"][data-reach="relay-offline"]').waitFor();
    assert.match(await page.locator('.pc-card[data-lane="1"]').innerText(), /CHECK BY EYE/, 'a lost server leaves no reading on screen');
    assert.deepEqual(errors, []);
    console.log('Six-projector example: six sizes in both themes, two-step power, Show Lock and a lost server passed');
  } finally { await browser.close(); await app.close().catch(() => {}); }
})().catch(error => { console.error(error); process.exit(1); });
