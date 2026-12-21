const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    await page.goto('file:///work/project/index.html');
    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; render(); }, theme);
      await page.screenshot({ path: `/work/evidence/${width}-${theme}.png` });
    }
  }
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
