import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';

const require = createRequire(import.meta.url);
const { SBD_REGISTRY } = require('../js/sbd-registry.js');
const axePath = require.resolve('axe-core/axe.min.js');
const learnRoutes = require('../av-search/catalog.json').map(entry => entry.href).filter(href => href.startsWith('/learn/'));
const consoleApps = ['video','audio','show-control','show-ops','front-office','shop','infrastructure','lighting','calculator','equipment-lab'];
const routes = new Set([
  ...learnRoutes, ...consoleApps.map(id => 'av/?app=' + id),
  ...SBD_REGISTRY.tools.filter(tool => !tool.retired).map(tool => tool.href),
  'av-home/', 'av-search/', 'av-search/result/#panel=splCard&splRef=100&splRefDist=3&splTargetDist=50', 'av/?app=show-ops&start=gig', 'rehearsal-capture/', 'console-guide/', 'console-guide/desks/', 'console-guide/protocols/', 'field-kit/', 'field-kit/viewing/', 'field-kit/network/', 'field-kit/learn/', 'field-kit/power-lighting/', 'field-kit/troubleshooting/', 'field-kit/references/',
]);
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const failures = [];
const server = await serveFamilies();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  for (const [width, height] of [[390, 844], [844, 390], [1280, 800]]) {
    const context = await browser.newContext({
      viewport: { width, height }, bypassCSP: true, serviceWorkers: 'block', reducedMotion: 'reduce',
    });
    for (const route of routes) {
      const page = await context.newPage();
      try {
        const response = await page.goto(new URL(route, server.base).href, { waitUntil: 'load' });
        assert.ok(response?.ok(), 'Entry must return a successful HTTP response');
        await page.waitForFunction(() => Boolean(document.body?.innerText.trim()));
        if (route.startsWith('av/?app=')) await page.locator('.console-panel').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.addScriptTag({ path: axePath });
        const violations = await page.evaluate(async tags => {
          const report = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
          return report.violations.map(rule => ({
            rule: rule.id, targets: rule.nodes.map(node => node.target),
          }));
        }, tags);
        console.log(JSON.stringify({route, width, height, violations}));
        if (violations.length) failures.push({ route, width, height, violations });
      } catch (error) {
        failures.push({ route, width, height, error: error.message });
      } finally {
        await page.close();
      }
    }
    await context.close();
    console.log(`Checked ${routes.size} AV entries at ${width} × ${height}`);
  }
} finally {
  await browser?.close();
  await server.close();
}
assert.deepEqual(failures, [], 'Accessibility findings: ' + JSON.stringify(failures, null, 2));
