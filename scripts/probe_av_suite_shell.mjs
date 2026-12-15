import { closeTopics, suiteTopic, workspaceTopic, selectView, viewNames, recallPanel, savePack } from "./av-menu-journey.mjs";
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

/* AV Suite shell (docs/av-suite-shell.md): one console at /av/. Every Rail
   identity recalls its views in place, standalone tools are not panel choices,
   views mix applications, each application saves only its own key,
   and the page never scrolls at any size in either palette. */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://suite-probe').pathname);
  let file = join(ROOT, pathname);
  if (!file.startsWith(ROOT)) return response.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    response.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(await readFile(file));
  } catch { response.writeHead(404, { 'content-type': 'text/plain' }).end('not found'); }
});
await new Promise(ready => server.listen(0, '127.0.0.1', ready));
const BASE = process.env.AV_SUITE_BASE || `http://127.0.0.1:${server.address().port}`;
const args = process.argv.slice(2);
const channel = process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {};
const browser = await chromium.launch({ headless: true, ...channel, args: args.includes('--no-sandbox') ? ['--no-sandbox'] : [] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

const url = `${BASE}/av/?sbdShow=Gala&sbdVenue=Hall&sbdDate=2026-10-13&sbdOperator=Dave&sbdPhase=show&private=drop`;
const heading = () => page.locator('.suite-header h1');
const rail = ref => page.locator(`.sbd-rail__entry[data-rail-ref="${ref}"]`);
const tabs = () => page.getByRole('tab');
const button = name => page.getByRole('button', { name, exact: true });
const storage = key => page.evaluate(k => localStorage.getItem(k), key);
const departmentRefs = ['show-control', 'audio', 'av-video', 'lighting', 'infrastructure', 'show-ops', 'front-office', 'shop'].map(id => 'console:' + id);
const readDepartments = section => section.locator('[data-rail-ref]').evaluateAll(entries => entries.map(entry => entry.getAttribute('data-rail-ref')));
const IDENTITIES = [
  ['console:audio', 'Audio', 'Channels'],
  ['console:show-control', 'Show Control', 'Calling'],
  ['console:show-ops', 'Show Ops', 'Operations'],
  ['console:front-office', 'Front Office', 'Desk'],
  ['console:shop', 'The Shop', 'Work'],
  ['console:infrastructure', 'Power, Network & Cable', 'Systems'],
  ['console:lighting', 'Lighting', 'Patch'],
  ['console:av-video', 'Video', 'Routing'],
  ['console:av-calculator', 'AV Calculator', 'Audio'],
];
const expectedMode = width => width < 720 ? 'phone' : width < 1100 ? 'tablet' : 'desktop';
async function assertNoOverflow(width, height, label) {
  await page.setViewportSize({ width, height });
  await page.waitForFunction(mode => document.querySelector('.console-shell')?.classList.contains(`mode-${mode}`), expectedMode(width));
  const metrics = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
  assert.ok(metrics.sw <= metrics.cw + 1, `horizontal overflow at ${width}x${height} (${label})`);
  assert.ok(metrics.sh <= metrics.ch + 1, `vertical overflow at ${width}x${height} (${label})`);
  assert.equal(await page.locator('.console-strip').count(), 1, `one view strip at ${width}x${height}`);
  assert(await page.locator('.console-quick button').evaluateAll(buttons => buttons.every(button => button.scrollWidth <= button.clientWidth + 1)), `Panel names must fit their buttons at ${width}x${height}`);
}

try {
  await page.goto(url);
  await heading().waitFor();
  // The console opens on an empty Workspace: no application, no panels, one Add panel.
  assert.equal(await heading().textContent(), 'AV by Dave');
  assert.equal(await page.locator('[data-sbd-rail-host]').getAttribute('data-rail-state'), 'ready');
  assert.equal(await page.locator('.console-strip').count(), 1, 'exactly one console strip');
  assert.equal(await page.locator('.console-empty').count(), 1, 'the Workspace view starts empty');
  assert.equal(await page.locator('.console-panel').count(), 0);
  assert.equal(await page.locator('.sbd-rail__toolbox').getAttribute('aria-current'), 'page', 'Workspace is current on the Rail');
  assert.equal(new URL(await page.locator('.sbd-rail__toolbox').getAttribute('href'), BASE).pathname, '/av/');
  assert.equal(await page.locator('iframe').count(), 0, 'no application iframes on the empty view');
  assert.equal(await storage('sbd.avSuite.workspace.v1'), null, 'opening the shell writes no views');

  assert.deepEqual(await readDepartments(page.locator('.sbd-rail__section').filter({ hasText: 'Departments' })), departmentRefs, 'default Rail department order');

  // Workspace focus is a device preference, not part of saved panel geometry.
  await suiteTopic(page, 'Appearance');
  await button('Focus').click();
  await closeTopics(page);
  assert.equal(await page.locator('html').getAttribute('data-av-focus'), 'true');
  assert.equal(await storage('sbd.avSuite.focus.v1'), 'true');
  assert.equal(await page.locator('.shell-nav').isVisible(), false, 'focus hides the public breadcrumb');
  assert.ok((await page.locator('.suite-header').boundingBox()).height <= 45, 'focus compacts the application header');
  assert.ok((await page.locator('.sbd-rail').boundingBox()).width <= 57, 'focus collapses the desktop Rail to icons');
  assert.equal(await storage('sbd.avSuite.workspace.v1'), null, 'focus leaves saved views untouched');
  await page.reload();
  await suiteTopic(page, 'Appearance');
  await button('Exit focus').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-av-focus'), 'true', 'focus preference survives reload');
  await button('Exit focus').click();
  await closeTopics(page);
  assert.equal(await page.locator('.shell-nav').isVisible(), true);

  // Four named palettes remain separate from the Follow System behavior.
  await suiteTopic(page, 'Appearance');
  const palette = page.getByLabel('Palette');
  for (const value of ['light', 'dark', 'white', 'black']) {
    await palette.selectOption(value);
    assert.equal(await page.locator('html').getAttribute('data-av-theme'), value);
    assert.equal(await storage('av-theme-mode.v1'), value);
  }
  await page.getByLabel('Follow system').check();
  assert.equal(await page.locator('html').getAttribute('data-av-theme'), 'system');
  assert.equal(await storage('av-theme-mode.v1'), 'system');
  await page.getByLabel('Follow system').uncheck();
  assert.notEqual(await page.locator('html').getAttribute('data-av-theme'), 'system');

  await closeTopics(page);

  // 1. Every Rail identity recalls in place: same URL, its own views, one set of controls.
  for (const [ref, label, firstView] of IDENTITIES) {
    await rail(ref).click();
    await page.waitForFunction(text => document.querySelector('.suite-header h1')?.textContent === text, label);
    assert.equal(new URL(page.url()).pathname, '/av/', `${label} stays on /av/`);
    assert.equal(await rail(ref).getAttribute('aria-current'), 'page', `${label} is current on the Rail`);
    assert.equal(await page.locator('.sbd-rail__entry[aria-current="page"]').count(), 1);
    assert.equal((await viewNames(page))[0].replace(/\s+$/, ''), firstView, `${label} shows its own views`);
    assert.equal(await page.getByRole('button', { name: /Add panel/ }).count(), 1, `${label}: one Add panel`);
    assert.equal(await page.locator('.console-panel iframe').count(), 0, `${label} panels are native`);
    assert.ok(await page.locator('.console-panel').count() >= 1, `${label} renders panels`);
    if (label === 'Video') {
      assert.equal(await page.getByRole('button', { name: 'Zoom in', exact: true }).count(), 1, 'signal flow uses an explicit magnifier zoom-in control');
      assert.equal(await page.getByRole('button', { name: 'Zoom out', exact: true }).count(), 1, 'signal flow uses an explicit magnifier zoom-out control');
    }
  }
  await rail('console:av-calculator').click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'AV Calculator');
  await page.locator('.console-panel #delayDistance').fill('123');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('avCalculator.v1')).delayDistance === 123);
  assert.equal(await page.locator('.console-panel iframe').count(), 0, 'Calculator controls are native panels');
  assert.equal(await page.locator('.console-panel[data-app="AV Calculator"]').count(), 3);
  const calculatorValues = await storage('avCalculator.v1');
  assert.equal(new URL(await page.locator('#summaryCard a').evaluate(link => link.href)).pathname, '/led-wall-calculator.html', 'Calculator tool links still resolve from the shared /av/ route');
  await page.locator('.console-panel[data-panel="audioCard"]').getByRole('button', { name: 'Field sets', exact: true }).click();
  await page.locator('#fieldSetName').fill('Mixed workspace inputs');
  await page.locator('#fieldSetSave').click();
  await page.waitForFunction(() => document.querySelector('#fieldSetStatus')?.textContent.includes('saved in this browser'));
  const fieldSetExport = page.waitForEvent('download');
  await page.locator('#fieldSetExport').click();
  const fieldSetFile = await fieldSetExport;
  const exportedSet = JSON.parse(await readFile(await fieldSetFile.path(), 'utf8'));
  assert.equal(exportedSet.schema, 'system-by-dave.av-calculator-field-set.v2');
  assert.equal(exportedSet.values.delayUnit, 'ftin');
  assert.equal(exportedSet.values.delayDistance, 123);
  await page.locator('#fieldSetsClose').click();
  await page.locator('.console-panel #delayDistance').fill('99');
  await page.locator('.console-panel[data-panel="audioCard"]').getByRole('button', { name: 'Field sets', exact: true }).click();
  await page.locator('#fieldSetRecall').click();
  assert.equal(await page.locator('.console-panel #delayDistance').inputValue(), '123', 'field sets recall into the native panel');
  const summaryExport = page.waitForEvent('download');
  await suiteTopic(page, 'Project');
  await page.locator('.suite-actions').getByRole('button', { name: 'Export', exact: true }).click();
  await closeTopics(page);
  assert.match(await readFile(await (await summaryExport).path(), 'utf8'), /123/, 'existing summary export retains current inputs');

  // 1b. The Rail's Workspace entry recalls the empty view in place.
  await page.locator('.sbd-rail__toolbox').click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'AV by Dave');
  assert.equal(new URL(page.url()).pathname, '/av/', 'Workspace stays on /av/');
  assert.equal(await page.locator('.console-empty').count(), 1);
  assert.equal(await page.locator('.sbd-rail__toolbox').getAttribute('aria-current'), 'page');
  assert.equal(await page.locator('.sbd-rail__entry[aria-current="page"]').count(), 0);

  // 2. Specialist tools open as chrome-less panels in the same console; their own pages stay one click away.
  await page.locator('.sbd-rail__all').click();
  const allApps = page.locator('#sbdRailAllApps');
  await allApps.waitFor({ state: 'visible' });
  assert.deepEqual(await readDepartments(allApps.locator('.sbd-rail-dialog__section').filter({ hasText: 'Departments' })), departmentRefs, 'All apps department order');
  const specialistLink = allApps.locator('[data-rail-ref="tool:throwline"]');
  assert.equal(new URL(await specialistLink.getAttribute('href'), BASE).pathname, '/ProjectorThrow/');
  await specialistLink.click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'Throwline');
  assert.equal(new URL(page.url()).pathname, '/av/', 'a specialist opens inside the console');
  const throwlineFrame = page.locator('.console-panel iframe');
  await throwlineFrame.waitFor();
  const throwlineSrc = new URL(await throwlineFrame.getAttribute('src'), BASE);
  assert.equal(throwlineSrc.pathname, '/ProjectorThrow/');
  assert.equal(throwlineSrc.searchParams.get('sbdEmbed'), 'panel');
  assert.equal(new URL(await page.locator('.suite-app-open').getAttribute('href'), BASE).pathname, '/ProjectorThrow/', 'Open full leads to the tool\'s own page');
  assert.equal(await page.locator('.suite-app-open').getAttribute('target'), '_blank');
  await page.frameLocator('.console-panel iframe').locator('html[data-sbd-embed="panel"]').waitFor();
  assert.equal(await page.frameLocator('.console-panel iframe').locator('.sbd-public-nav, nav.sbd-nav, .console-strip').count(), 0, 'embedded tool hides its page navigation and mounts no console of its own');
  assert.equal(await page.locator('.console-strip').count(), 1, 'still exactly one console strip');
  // A stored specialist arrangement is what the Rail recalls, not the generated default.
  await page.getByRole('button', { name: 'View options' }).click();
  await page.getByRole('menuitem', { name: 'Store as new view' }).click();
  await workspaceTopic(page, 'Views');
  await page.getByRole('tab', { name: /^Throwline \d+$/ }).waitFor();
  assert.equal(await tabs().count(), 2, 'the specialist strip lists its default and the stored view');
  await closeTopics(page);
  await rail('console:av-video').click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'Video');
  await page.locator('.sbd-rail__all').click();
  await allApps.waitFor({ state: 'visible' });
  await allApps.locator('[data-rail-ref="tool:throwline"]').click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'Throwline');
  await workspaceTopic(page, 'Views');
  assert.equal(await page.getByRole('tab', { name: /^Throwline \d+$/ }).getAttribute('aria-selected'), 'true', 'the Rail recalls the stored specialist view');
  await closeTopics(page);
  assert.equal(await page.locator('.console-panel iframe').count(), 1);
  await page.goto(url);
  await heading().waitFor();

  // 3. A mixed view: Lighting fixtures next to Video routing, stored by the shell and restored after reload.
  await rail('console:av-video').click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'Video');
  await page.getByRole('button', { name: 'Inspector options' }).click();
  await page.getByRole('menuitem', { name: 'Change panel…' }).click();
  const chooser = page.getByRole('dialog', { name: 'Add panel' });
  const groupNames = () => chooser.getByRole('group', { name: 'Panel categories' }).locator('button').evaluateAll(buttons => buttons.map(button => button.dataset.group));
  assert.deepEqual((await groupNames()).slice(0, 8), ['Show Control', 'Audio', 'Video', 'Lighting', 'Power, Network & Cable', 'Show Ops', 'Front Office', 'The Shop'], 'chooser groups panels by application');
  assert.equal((await groupNames()).length, 11, 'the ten departments plus Show tools; Gear 3D sits inside Equipment Lab');
  assert.equal(await chooser.getByRole('button', { name: 'Gear 3D', exact: true }).count(), 0, 'Gear 3D is no longer its own group');
  assert.equal(await chooser.getByRole('button', { name: 'Show tools', exact: true }).count(), 1, 'specialist tools are offered as Show tools');
  assert.equal(await chooser.locator('.console-featured button').count(), 6, 'the featured row lists six panels');
  // Two steps: the group tiles come first, then the picked group's panels replace them.
  assert.equal(await chooser.locator('.console-choices button').count(), 0, 'no panel choices before a group is picked');
  assert.equal(await chooser.locator('.console-groups button[aria-current="true"]').getAttribute('data-group'), 'Video', 'the active application is marked');
  await chooser.getByRole('button', { name: 'Front Office', exact: true }).click();
  assert.equal(await chooser.getByRole('group', { name: 'Panel categories' }).count(), 0, 'the other groups leave once one is picked');
  assert.equal(await chooser.locator('.console-chooser-bar h3').textContent(), 'Front Office');
  assert.equal(await chooser.locator('.console-choices button').count(), 5, 'every Front Office panel is listed');
  await page.waitForFunction(() => document.activeElement?.closest('.console-choices') !== null); // focus moves to the first panel choice
  await page.keyboard.press('Escape');
  assert.equal(await chooser.getByRole('group', { name: 'Panel categories' }).count(), 1, 'Escape steps back to the groups');
  await page.waitForFunction(() => document.activeElement?.dataset.group === 'Front Office'); // focus returns to the group just left
  await chooser.getByRole('button', { name: 'Front Office', exact: true }).click();
  await chooser.getByRole('button', { name: 'Back', exact: true }).click();
  assert.equal(await chooser.getByRole('group', { name: 'Panel categories' }).locator('button').count(), 11, 'Back restores every group');
  await chooser.getByRole('searchbox', { name: 'Search panels' }).fill('fixture');
  assert.ok(await chooser.locator('.console-choices button').filter({ hasText: 'Fixtures' }).count() >= 1, 'search lists matches across groups');
  await chooser.getByRole('searchbox', { name: 'Search panels' }).fill('');
  await chooser.getByRole('button', { name: 'Lighting', exact: true }).click();
  await chooser.locator('.console-choices button').filter({ hasText: 'Fixtures' }).click();
  assert.equal(await page.locator('.console-panel[data-app="Lighting"][data-panel="fixtures"]').count(), 1);
  assert.equal(await page.locator('.console-panel[data-app="Video"][data-panel="flow"]').count(), 1);
  await page.getByRole('button', { name: 'View options' }).click();
  await page.getByRole('menuitem', { name: 'Store as new view' }).click();
  const stored = JSON.parse(await storage('sbd.avSuite.workspace.v1'));
  assert.equal(stored.version, 1);
  const mixed = stored.views.find(view => view.panels.some(panel => panel.type === 'lighting:fixtures') && view.panels.some(panel => panel.type === 'video:flow'));
  assert.ok(mixed, 'mixed view stored by the shell');
  assert.equal(await storage('sbd.avVideo.v1'), null, 'storing a view writes no application document');
  assert.equal(await storage('sbd.avLighting.v1'), null);
  await page.reload();
  await heading().waitFor();
  await page.waitForSelector('.console-panel[data-app="Lighting"][data-panel="fixtures"]');
  assert.equal(await page.locator('.console-panel[data-app="Video"][data-panel="flow"]').count(), 1, 'mixed view restored after reload');

  // Any department, any view: replace Video Patch with Calculator Audio Delay.
  await page.getByRole('button', { name: 'Patch options', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Change panel…' }).click();
  await chooser.getByRole('button', { name: 'AV Calculator', exact: true }).click();
  assert.equal(await chooser.locator('.console-choices button').count(), 7, 'all seven individual calculation panels are available');
  await chooser.locator('.console-choices button').filter({ hasText: 'Audio Delay' }).click();
  assert.equal(await page.locator('.console-panel #delayDistance').inputValue(), '123', 'same Calculator state survives department swaps');
  assert.equal(await storage('avCalculator.v1'), calculatorValues);
  assert.equal(await page.locator('.console-panel iframe').count(), 0, 'mixed panels contain no application frames');
  await page.getByRole('button', { name: 'View options' }).click();
  await page.getByRole('menuitem', { name: /^Update “/ }).click();
  await page.reload();
  await page.locator('.console-panel #delayDistance').waitFor();

  assert.equal(await page.locator('.console-panel #delayDistance').inputValue(), '123');
  assert.equal(await page.locator('.console-panel[data-app="Lighting"]').count(), 1);
  assert.equal(await page.locator('.console-panel[data-app="Video"]').count(), 1);
  if (process.env.AV_SUITE_EVIDENCE) {
    await mkdir(process.env.AV_SUITE_EVIDENCE, { recursive: true });
    await page.screenshot({ path: join(process.env.AV_SUITE_EVIDENCE, 'mixed.png') });
  }

  // 4. Save writes only the active application's key; Lighting edits stay in the Lighting document.
  await page.locator('.console-panel[data-app="Lighting"] button', { hasText: 'Add fixture' }).click();
  await rail('console:lighting').click();
  await page.waitForFunction(() => document.querySelector('.suite-header h1')?.textContent === 'Lighting');
  assert.match(await page.locator('.suite-plan').textContent(), /Unsaved/);
  await savePack(page);
  await page.waitForFunction(() => /Saved/.test(document.querySelector('.suite-plan')?.textContent || ''));
  assert.equal(JSON.parse(await storage('sbd.avLighting.v1')).items.length, 1, 'Lighting saved one fixture');
  assert.equal(await storage('sbd.avVideo.v1'), null, 'Lighting Save never writes the Video plan');
  assert.equal(await storage('sbd.avAudio.v1'), null);

  // Disabled Video modules remain selectable without mutating their flags.
  await rail('console:av-video').click();
  await selectView(page, 'Project');
  const moduleToggles = page.locator('.console-panel input[type="checkbox"]');
  assert.ok(await moduleToggles.count() >= 5);
  for (const checkbox of await moduleToggles.all()) if (await checkbox.isChecked()) await checkbox.uncheck();
  await savePack(page);
  const videoBefore = await storage('sbd.avVideo.v1');
  await page.getByRole('button', { name: 'Project options', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Change panel…' }).click();
  await chooser.getByRole('button', { name: 'Video', exact: true }).click();
  assert.equal(await chooser.locator('.console-choices button').count(), 10, 'all Video panels remain in the chooser with modules disabled');
  await chooser.locator('.console-choices button').filter({ hasText: 'Cameras' }).click();
  await page.locator('.console-panel[data-panel="cameras"]').waitFor();
  assert.equal(await storage('sbd.avVideo.v1'), videoBefore, 'choosing a panel does not enable or rewrite modules');
  await rail('console:av-calculator').click();
  await page.locator('.console-panel #delayDistance').waitFor();

  // The same Add menu builds a four-department workspace from empty space.
  await page.locator('.sbd-rail__toolbox').click();
  for (const [group, name, splitPanel] of [['AV Calculator', 'Audio Delay'], ['Audio', 'Inputs', 'Audio Delay'], ['Video', 'Signal Flow'], ['Lighting', 'Fixtures', 'Signal Flow']]) {
    if (splitPanel) {
      await page.getByRole('button', { name: `${splitPanel} options`, exact: true }).click();
      await page.getByRole('menuitem', { name: 'Split top and bottom', exact: true }).click();
    } else await page.locator('.console-tools').getByRole('button', { name: /Add panel/ }).click();
    await chooser.getByRole('button', { name: group, exact: true }).click();
    await chooser.locator('.console-choices button').filter({ hasText: name }).click();
  }
  assert.equal(await page.locator('.console-panel').count(), 4);
  assert.deepEqual(new Set(await page.locator('.console-panel').evaluateAll(nodes => nodes.map(node => node.dataset.app))), new Set(['AV Calculator', 'Audio', 'Video', 'Lighting']));
  assert.equal(await page.locator('iframe').count(), 0);
  await page.getByRole('button', { name: 'View options' }).click();
  await page.getByRole('menuitem', { name: 'Store as new view' }).click();
  await page.reload();
  await page.locator('.console-panel #delayDistance').waitFor();
  assert.equal(await page.locator('.console-panel').count(), 4, 'four native departments reload in the same workspace');
  if (process.env.AV_SUITE_EVIDENCE) await page.screenshot({ path: join(process.env.AV_SUITE_EVIDENCE, 'four-departments.png') });
  // On a full mixed phone workspace, the menu must bring an existing department forward.
  await page.setViewportSize({ width: 375, height: 812 });
  await recallPanel(page, 'Audio Delay');
  // Replace through the panel's own menu, so the four departments keep their places on the grid.
  await page.getByRole('button', { name: 'Audio Delay options', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Change panel…' }).click();
  await chooser.getByRole('button', { name: 'Audio', exact: true }).click();
  await chooser.locator('.console-choices button').filter({ hasText: 'Inputs' }).click();
  assert.equal(await page.locator('.console-panel').getAttribute('data-app'), 'Audio', 'phone selection supersedes the previous department quick-bar choice');
  assert.equal(await page.locator('iframe').count(), 0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('.console-shell.mode-desktop').waitFor();
  assert.equal(await page.locator('.console-panel').count(), 4, 'phone selection preserves all four mixed panels');
  await page.locator('.console-panel[data-app="Audio"]').getByRole('button', { name: 'Add channel', exact: true }).click();
  await rail('console:audio').click();
  await savePack(page);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('sbd.avAudio.v1'))?.channels.length === 1);
  assert.equal(await storage('avCalculator.v1'), calculatorValues, 'Audio save leaves Calculator inputs untouched');
  assert.equal(await storage('sbd.avVideo.v1'), videoBefore, 'Audio save leaves Video unchanged');
  await rail('console:av-calculator').click();
  await page.locator('.console-panel #delayDistance').waitFor();

  // 5. No page scrolling or inaccessible Calculator controls in any named palette.
  for (const theme of ['dark', 'light', 'white', 'black']) {
    await page.evaluate(value => { document.documentElement.dataset.avTheme = value; }, theme);
    for (const [width, height] of [[375, 812], [667, 375], [680, 700], [1024, 690], [1100, 600], [1366, 650], [1440, 900], [3440, 1440]]) {
      await assertNoOverflow(width, height, theme);
      await recallPanel(page, 'Audio Delay');
      await page.locator('.console-panel #audioCard').waitFor();
      const controls = await page.locator('.console-panel .calculator-content button:visible, .console-panel .calculator-content input:visible, .console-panel .calculator-content select:visible').evaluateAll(nodes => nodes.map(node => {
        const b = node.getBoundingClientRect(), panel = node.closest('.console-panel').getBoundingClientRect();
        const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return { id: node.id || node.textContent, w: b.width, h: b.height, inside: b.left >= panel.left && b.right <= panel.right + 1 && b.top >= panel.top && b.bottom <= panel.bottom + 1, hit: node === hit || node.contains(hit) };
      }));
      assert.ok(controls.length, `native calculator has reachable controls at ${width}x${height}`);
      assert.deepEqual(controls.filter(c => c.w < 43.5 || c.h < 43.5 || !c.inside || !c.hit), [], `native controls touch targets and containment: ${width}x${height} ${theme}`);
      if (process.env.AV_SUITE_EVIDENCE && [375, 667, 1440].includes(width)) await page.screenshot({ path: join(process.env.AV_SUITE_EVIDENCE, `calculator-${width}-${theme}.png`) });
    }
  }
  await page.setViewportSize({ width: 375, height: 667 });
  await page.locator('.console-shell.mode-phone > .console-quick').waitFor({ state: 'visible' });
  assert.equal(await page.getByRole('navigation', { name: 'Panels' }).isVisible(), true, 'phone panel switcher');
  assert.equal(await page.locator('.sbd-rail-launcher').isVisible(), true, 'phone Apps launcher');
  await page.setViewportSize({ width: 1440, height: 900 });
  assert.deepEqual(errors, []);
  // Legacy shell Calculator tiles display natively, without a storage migration.
  const legacyView = { id: 'tool:av-calculator', name: 'My saved calculator', panels: [{ id: 'old-calc', type: 'tool:av-calculator', x: 0, y: 0, w: 12, h: 8 }] };
  const legacyViews = JSON.stringify({ version: 1, views: [legacyView] });
  const legacyLayout = JSON.stringify({ v: 1, viewId: legacyView.id, locked: false, live: { [legacyView.id]: legacyView.panels } });
  await page.evaluate(({ views, layout }) => {
    localStorage.setItem('sbd.avSuite.workspace.v1', views);
    localStorage.setItem('sbd.avSuite.layout.v1', layout);
  }, { views: legacyViews, layout: legacyLayout });
  await page.goto(`${BASE}/av/`);
  await page.locator('.console-panel #delayDistance').waitFor();
  assert.equal(await page.locator('.console-panel #delayDistance').inputValue(), '123');
  assert.equal(await page.locator('.console-panel iframe').count(), 0);
  assert.equal(await page.locator('.console-panel').count(), 3);
  assert.equal(await storage('sbd.avSuite.workspace.v1'), legacyViews, 'opening preserves legacy stored view bytes');
  assert.equal(await storage('sbd.avSuite.layout.v1'), legacyLayout, 'opening preserves legacy device layout bytes');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  assert.ok(await page.locator('.calculator-native .av-print-text').count(), 'Calculator print values are created in its own controls');
  assert.equal(await page.locator('.suite-header .av-print-text').count(), 0, 'Calculator print preparation leaves the shell controls alone');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('.av-print-text').count(), 0, 'temporary print values are cleaned up');
  await page.evaluate(layout => localStorage.setItem('sbd.avSuite.layout.v1', JSON.stringify({ ...JSON.parse(layout), viewId: 'suite:workspace' })), legacyLayout);
  await page.goto(`${BASE}/av/`);
  await rail('console:av-calculator').click();
  await workspaceTopic(page, 'Views');
  assert.equal(await page.getByRole('tab', { name: 'My saved calculator', exact: true }).getAttribute('aria-selected'), 'true', 'Rail recalls the legacy Calculator view instead of a new default');
  await closeTopics(page);
  assert.equal(await storage('sbd.avSuite.workspace.v1'), legacyViews, 'Rail recall does not rewrite saved views');
  await page.waitForFunction(() => document.documentElement.dataset.workspaceOffline === 'ready');
  await context.setOffline(true);
  try {
    await page.reload();
    await page.locator('.console-panel #delayDistance').fill('124');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('avCalculator.v1'))?.delayDistance === 124);
    assert.equal(await page.locator('.console-panel iframe').count(), 0, 'native Calculator works after prepared offline reload');
  } finally { await context.setOffline(false); }
  // Previously saved specialist slots render as chrome-less panels again; stored bytes stay untouched.
  const specialistView = { id: 'tool:throwline', name: 'Saved projector workspace', panels: [{ id: 'old-projector', type: 'tool:throwline', x: 0, y: 0, w: 12, h: 8 }] };
  const specialistViews = JSON.stringify({ version: 1, views: [specialistView] });
  const specialistLayout = JSON.stringify({ v: 1, viewId: specialistView.id, locked: false, live: { [specialistView.id]: specialistView.panels } });
  await page.evaluate(({ views, layout }) => {
    localStorage.setItem('sbd.avSuite.workspace.v1', views);
    localStorage.setItem('sbd.avSuite.layout.v1', layout);
  }, { views: specialistViews, layout: specialistLayout });
  await page.goto(`${BASE}/av/`);
  await page.locator('.console-panel iframe').waitFor();
  assert.equal(new URL(await page.locator('.console-panel iframe').getAttribute('src'), BASE).pathname, '/ProjectorThrow/', 'a saved Throwline slot embeds Throwline');
  assert.equal(await page.locator('.console-notice').count(), 0, 'no unavailable-slot notice for a specialist panel');
  assert.equal(await storage('sbd.avSuite.workspace.v1'), specialistViews);
  assert.equal(await storage('sbd.avSuite.layout.v1'), specialistLayout);
  assert.equal(await storage('avCalculator.v1'), JSON.stringify({ ...JSON.parse(calculatorValues), delayDistance: 124 }));
  await page.getByRole('button', { name: 'Throwline options', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Change panel…' }).click();
  await chooser.getByRole('button', { name: 'Audio', exact: true }).click();
  await chooser.locator('.console-choices button').filter({ hasText: 'Inputs' }).click();
  assert.equal(await page.locator('.console-panel[data-app="Audio"]').count(), 1, 'a specialist slot can be replaced by a native panel');
  assert.equal(await storage('sbd.avSuite.workspace.v1'), specialistViews, 'editing the live arrangement leaves the saved legacy view intact');
  await page.reload();
  await page.locator('.console-panel[data-app="Audio"]').waitFor();
  assert.equal(await page.locator('iframe').count(), 0);

  // Exercise every menu entry as a replacement in one workspace, not just sample departments.
  const menuContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  let panelCount = 0;
  try {
    const menuPage = await menuContext.newPage();
    menuPage.on('pageerror', error => errors.push(error.message));
    await menuPage.goto(`${BASE}/av/`);
    const menu = menuPage.getByRole('dialog', { name: 'Add panel' });
    const openMenu = async () => {
      if (await menuPage.locator('.console-panel').count()) {
        await menuPage.locator('.console-panel .console-bar-actions button[aria-haspopup="menu"]').click();
        await menuPage.getByRole('menuitem', { name: 'Change panel…' }).click();
      } else await menuPage.locator('.console-tools').getByRole('button', { name: /Add panel/ }).click();
    };
    await openMenu();
    const groups = await menu.getByRole('group', { name: 'Panel categories' }).locator('button').evaluateAll(buttons => buttons.map(button => button.dataset.group));
    assert.equal(groups.length, 11);
    for (const group of groups) {
      await menu.getByRole('button', { name: group, exact: true }).click();
      const count = await menu.locator('.console-choices button').count();
      for (let index = 0; index < count; index++) {
        if (index) { await openMenu(); await menu.getByRole('button', { name: group, exact: true }).click(); }
        await menu.locator('.console-choices button').nth(index).click();
        assert.equal(await menuPage.locator('.console-panel').count(), 1, `${group}: replacement stays in the same slot`);
        assert.equal(await menuPage.locator('.console-panel').getAttribute('data-app'), group);
        const frames = await menuPage.locator('iframe').count();
        if (group === 'Show tools') assert.equal(frames, 1, `${group}: a specialist choice renders its own page as a chrome-less panel`);
        else if (group === 'Equipment Lab') assert.ok(frames === 0 || frames === 1, `${group}: native panels stay native and 3D models stay framed`);
        else assert.equal(frames, 0, `${group}: every choice renders natively`);
        assert.equal(await menuPage.locator('.console-panel .console-body').isVisible(), true);
        panelCount++;
      }
      console.log(`Native chooser: ${group}, ${count} panels passed.`);
      await openMenu();
    }
    await menuPage.keyboard.press('Escape');
    for (const [width, height] of [[375, 812], [667, 375], [680, 700], [1024, 690], [1440, 900], [3440, 1440]]) {
      await menuPage.setViewportSize({ width, height });
      await menuPage.locator(`.console-shell.mode-${expectedMode(width)}`).waitFor();
      await openMenu();
      await menu.getByRole('button', { name: 'Video', exact: true }).click();
      await menu.locator('.console-choices button').last().click();
      assert.equal(await menuPage.locator('.console-panel').getAttribute('data-app'), 'Video', `last menu item reachable at ${width}x${height}`);
      assert.equal(await menuPage.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight && document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
    }
  } finally { await menuContext.close(); }
  // Adding to empty space includes a placement preview; replacement alone misses this path.
  for (const theme of ['light', 'dark']) {
    for (const [width, height] of [[375, 812], [375, 667], [667, 375], [680, 700], [844, 390], [320, 256], [1440, 900], [3440, 1440], [3840, 1080]]) {
      const addContext = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      try {
        const addPage = await addContext.newPage();
        addPage.on('pageerror', error => errors.push(error.message));
        await addPage.goto(`${BASE}/av/`);
        await suiteTopic(addPage, 'Appearance');
        await addPage.getByLabel('Palette').selectOption(theme);
        await closeTopics(addPage);
        const addTrigger = addPage.locator('.console-tools').getByRole('button', { name: /Add panel/ });
        await addTrigger.click();
        const addChooser = addPage.getByRole('dialog', { name: 'Add panel' });
        await addPage.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Search panels');
        // Search is the first control in the top bar, so reverse Tab wraps to the last group tile.
        await addPage.keyboard.press('Shift+Tab');
        assert.equal(await addChooser.locator('.console-groups button').last().evaluate(el => el === document.activeElement), true, 'modal retains reverse Tab focus');
        await addPage.keyboard.press('Tab');
        assert.equal(await addChooser.getByRole('searchbox').evaluate(el => el === document.activeElement), true, 'modal retains forward Tab focus');
        assert.equal(await addChooser.locator('[aria-current]').count(), 0, 'empty Workspace marks no application as current');
        const frontOffice = addChooser.getByRole('button', { name: 'Front Office', exact: true });
        await frontOffice.focus();
        await addPage.keyboard.press('Enter');
        await addPage.waitForFunction(() => document.activeElement?.closest('.console-choices') !== null);
        assert.deepEqual(await addChooser.locator('.console-choices strong').allTextContents(), ['Jobs', 'Clients', 'Venues', 'Job updates', 'Project']);
        assert.ok(await addChooser.locator('.console-choices').evaluate(el => el.clientHeight >= 44), `Add list has a usable visible row at ${width}x${height} ${theme}`);
        for (let index = 0; index < 5; index++) {
          if (index) await addPage.keyboard.press('Tab');
          const choice = addChooser.locator('.console-choices button').nth(index);
          assert.equal(await choice.evaluate(el => el === document.activeElement), true);
          assert.equal(await choice.evaluate(el => {
            const r = el.getBoundingClientRect(), list = el.parentElement.getBoundingClientRect();
            const top = Math.max(r.top, list.top), bottom = Math.min(r.bottom, list.bottom);
            const hit = document.elementFromPoint(r.x + r.width / 2, (top + bottom) / 2);
            return bottom - top >= 44 && (hit === el || el.contains(hit));
          }), true, `keyboard focused choice is visible at ${width}x${height} ${theme}`);
        }
        await addPage.keyboard.press('Escape');
        await addPage.waitForFunction(() => document.activeElement?.dataset.group === 'Front Office');
        await addPage.keyboard.press('Space');
        await addChooser.getByRole('button', { name: 'Back', exact: true }).click();
        await addPage.waitForFunction(() => document.activeElement?.dataset.group === 'Front Office');
        await addPage.keyboard.press('Escape');
        await addPage.waitForFunction(() => document.activeElement?.closest('.console-tools') !== null);
        await addTrigger.click();
        await addChooser.getByRole('button', { name: 'Front Office', exact: true }).click();
        await addChooser.locator('.console-choices button').last().click();
        assert.equal(await addPage.locator('.console-panel').getAttribute('data-app'), 'Front Office');
        assert.equal(await addPage.locator('.console-panel').getAttribute('data-panel'), 'document');
        assert.equal(await addPage.evaluate(() => localStorage.getItem('sbd.avSuite.workspace.v1')), null, 'choosing a panel does not store a view');
        assert.equal(await addPage.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight && document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
      } finally { await addContext.close(); }
    }
  }
  console.log('Add from empty space: five Front Office choices, keyboard focus, Back, Escape and final choice passed at nine sizes in both themes.');
  /* A phone held sideways is tablet width with room for one row of panels (PHONE-LANDSCAPE-1, option C,
     decided 2026-12-06). Under 500px tall a view of one or two panels stays side by side, and a view of
     three or more shows one panel with the switcher. A returning visitor is used throughout: with the
     first-visit card dismissed the header shares the strip's row, which is where Add panel was covered. */
  const returning = async (width, height) => {
    const sidewaysContext = await browser.newContext({ viewport: { width, height } });
    await sidewaysContext.addInitScript(() => { try { localStorage.setItem('sbd.avSuite.intro.v1', 'dismissed'); } catch { /* storage refused */ } });
    const sidewaysPage = await sidewaysContext.newPage();
    sidewaysPage.on('pageerror', error => errors.push(error.message));
    return sidewaysPage;
  };
  const shown = target => target.evaluate(() => {
    const box = element => { const b = element.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; };
    const quick = document.querySelector('.console-shell > .console-quick');
    return {
      mode: [...document.querySelector('.console-shell').classList].find(name => name.startsWith('mode-')),
      inView: Number(document.querySelector('.suite-app').dataset.panels),
      panels: [...document.querySelectorAll('.console-panel')].map(panel => ({ app: panel.dataset.app, panel: panel.dataset.panel, frame: box(panel), body: box(panel.querySelector('.console-body')) })),
      grid: box(document.querySelector('.console-grid')),
      quick: quick && { ...box(quick), buttons: [...quick.querySelectorAll('button')].map(button => ({ label: button.firstChild?.textContent.trim(), pressed: button.getAttribute('aria-pressed') === 'true', h: button.getBoundingClientRect().height })) },
      // Every control in the shared top row must be the thing a tap at its centre lands on.
      covered: [...document.querySelectorAll('.console-strip > button, .console-tools > button, .suite-header .suite-actions button')].filter(control => !control.closest('dialog') && control.getBoundingClientRect().width > 0).flatMap(control => {
        const b = control.getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return control === hit || control.contains(hit) ? [] : [`${control.getAttribute('aria-label') || control.textContent.trim()} is under ${hit?.closest('button, a, select')?.getAttribute('aria-label') || hit?.closest('button, a, select')?.textContent.trim() || hit?.tagName}`];
      }),
      fits: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 && document.documentElement.scrollHeight <= document.documentElement.clientHeight + 1,
    };
  });
  const onePanelWithSwitcher = (state, at) => {
    assert.equal(state.mode, 'mode-phone', `${at}: a view of ${state.inView} panels shows one at a time`);
    assert.equal(state.panels.length, 1, `${at}: one panel on screen`);
    assert.ok(state.panels[0].body.h >= 120 && state.panels[0].body.w >= state.grid.w - 24, `${at}: the panel body is usable (${Math.round(state.panels[0].body.w)}x${Math.round(state.panels[0].body.h)})`);
    assert.ok(state.quick && state.quick.h >= 44 && state.quick.h <= 60, `${at}: the switcher is one bar (${state.quick && Math.round(state.quick.h)}px)`);
    assert.ok(state.quick.y >= state.grid.bottom - 1 && state.quick.y >= state.panels[0].frame.bottom - 1, `${at}: the switcher sits under the workspace`);
    assert.deepEqual(state.quick.buttons.filter(button => button.h < 43.5), [], `${at}: switcher touch targets`);
    assert.equal(state.quick.buttons.filter(button => button.pressed).length, 1, `${at}: the switcher marks the panel on screen`);
    assert.deepEqual(state.covered, [], `${at}: top-row controls are reachable`);
    assert.ok(state.fits, `${at}: the page does not scroll`);
  };
  const sideBySide = (state, at, count = 2) => {
    assert.equal(state.mode, 'mode-tablet', `${at}: a view of ${state.inView} panels keeps the grid`);
    assert.equal(state.panels.length, count, `${at}: ${count} panels on screen`);
    assert.equal(state.quick, null, `${at}: no switcher bar`);
    assert.deepEqual(state.covered, [], `${at}: top-row controls are reachable`);
    assert.ok(state.fits, `${at}: the page does not scroll`);
  };
  for (const [width, height] of [[844, 390], [740, 360], [1024, 480]]) {
    const at = `${width}x${height}`;
    const sidewaysPage = await returning(width, height);
    try {
      // Three panels (Video's opening view): one at a time, and the switcher changes which.
      await sidewaysPage.goto(`${BASE}/av/?app=video`);
      await sidewaysPage.locator('.console-shell.mode-phone > .console-quick').waitFor();
      let state = await shown(sidewaysPage);
      assert.equal(state.inView, 3, `${at}: Video opens on a three-panel view`);
      onePanelWithSwitcher(state, `${at} Video`);
      const before = state.panels[0].panel;
      const other = state.quick.buttons.find(button => !button.pressed).label;
      await sidewaysPage.locator('.console-shell > .console-quick').getByRole('button', { name: other, exact: true }).click();
      await sidewaysPage.waitForFunction(previous => document.querySelector('.console-panel')?.dataset.panel !== previous, before);
      state = await shown(sidewaysPage);
      onePanelWithSwitcher(state, `${at} Video after ${other}`);
      assert.equal(state.quick.buttons.find(button => button.pressed).label, other, `${at}: ${other} is marked after it is chosen`);
      // Two panels (The Shop's opening view) stay side by side with usable bodies.
      await sidewaysPage.goto(`${BASE}/av/?app=shop`);
      await sidewaysPage.locator('.console-shell.mode-tablet .console-panel').nth(1).waitFor();
      state = await shown(sidewaysPage);
      sideBySide(state, `${at} The Shop`);
      assert.ok(Math.abs(state.panels[0].frame.y - state.panels[1].frame.y) < 1 && state.panels[1].frame.x > state.panels[0].frame.right - 1, `${at}: The Shop's two panels share one row`);
      assert.deepEqual(state.panels.filter(panel => panel.body.h < 120), [], `${at}: both bodies are usable`);
      // A third panel, from another department, moves the view to the switcher, which lists it by department.
      // The two panels fill the view, so Add panel first asks how to make space.
      await sidewaysPage.locator('.console-tools').getByRole('button', { name: /Add panel/ }).click();
      const sidewaysChooser = sidewaysPage.getByRole('dialog', { name: 'Add panel' });
      await sidewaysChooser.getByRole('button', { name: 'Split the focused panel', exact: true }).click();
      await sidewaysChooser.getByRole('button', { name: 'Lighting', exact: true }).click();
      await sidewaysChooser.locator('.console-choices button').filter({ hasText: 'Fixtures' }).click();
      await sidewaysPage.locator('.console-shell.mode-phone .console-panel[data-app="Lighting"]').waitFor();
      state = await shown(sidewaysPage);
      onePanelWithSwitcher(state, `${at} The Shop with Lighting`);
      assert.equal(state.quick.buttons.find(button => button.pressed).label, 'Lighting: Fixtures', `${at}: the added panel is on screen and named with its department`);
      // Closing it returns the view to two panels side by side.
      await sidewaysPage.getByRole('button', { name: 'Fixtures options', exact: true }).click();
      await sidewaysPage.getByRole('menuitem', { name: 'Close panel' }).click();
      await sidewaysPage.locator('.console-shell.mode-tablet .console-panel').nth(1).waitFor();
      sideBySide(await shown(sidewaysPage), `${at} The Shop again`);
    } finally { await sidewaysPage.context().close(); }
  }
  // Height decides it, not width: the same three-panel view keeps its grid on a screen that is not short.
  for (const [width, height] of [[844, 500], [1024, 768]]) {
    const tallPage = await returning(width, height);
    try {
      await tallPage.goto(`${BASE}/av/?app=video`);
      await tallPage.locator('.console-shell.mode-tablet .console-panel').nth(2).waitFor();
      sideBySide(await shown(tallPage), `${width}x${height} Video`, 3);
    } finally { await tallPage.context().close(); }
  }
  // The blank Workspace has no application list of its own, so its switcher is the panels in the view.
  const mixedPage = await returning(1440, 900);
  try {
    await mixedPage.goto(`${BASE}/av/`);
    const mixedChooser = mixedPage.getByRole('dialog', { name: 'Add panel' });
    for (const [group, name, splitPanel] of [['AV Calculator', 'Audio Delay'], ['Audio', 'Inputs', 'Audio Delay'], ['Video', 'Signal Flow']]) {
      if (splitPanel) {
        await mixedPage.getByRole('button', { name: `${splitPanel} options`, exact: true }).click();
        await mixedPage.getByRole('menuitem', { name: 'Split top and bottom', exact: true }).click();
      } else await mixedPage.locator('.console-tools').getByRole('button', { name: /Add panel/ }).click();
      await mixedChooser.getByRole('button', { name: group, exact: true }).click();
      await mixedChooser.locator('.console-choices button').filter({ hasText: name }).click();
    }
    assert.equal(await mixedPage.locator('.console-panel').count(), 3, 'three departments share the blank Workspace');
    const mixed = [['AV Calculator: Audio Delay', 'AV Calculator'], ['Audio: Inputs', 'Audio'], ['Video: Signal Flow', 'Video']];
    for (const [width, height] of [[844, 390], [375, 812]]) {
      await mixedPage.setViewportSize({ width, height });
      await mixedPage.locator('.console-shell.mode-phone > .console-quick').waitFor();
      const state = await shown(mixedPage);
      assert.deepEqual(state.quick.buttons.map(button => button.label), mixed.map(([label]) => label), `${width}x${height}: the switcher lists each panel in the mixed view`);
      if (height < 500) onePanelWithSwitcher(state, `${width}x${height} mixed Workspace`);
      for (const [label, app] of mixed) {
        await mixedPage.locator('.console-shell > .console-quick').getByRole('button', { name: label, exact: true }).click();
        await mixedPage.locator(`.console-panel[data-app="${app}"]`).waitFor();
        assert.equal(await mixedPage.locator('.console-panel').count(), 1, `${width}x${height}: ${label} is shown alone`);
        assert.equal(await mixedPage.locator('.console-shell > .console-quick button[aria-pressed="true"]').textContent(), label, `${width}x${height}: ${label} is marked`);
      }
    }
    await mixedPage.setViewportSize({ width: 1440, height: 900 });
    await mixedPage.locator('.console-shell.mode-desktop').waitFor();
    assert.equal(await mixedPage.locator('.console-panel').count(), 3, 'switching on a phone leaves all three panels in the view');
  } finally { await mixedPage.context().close(); }
  // On every short screen the header shares the strip's row; nothing in it may lie over a strip control.
  for (const [width, height] of [[667, 375], [320, 256]]) {
    const shortPage = await returning(width, height);
    try {
      for (const app of ['', '?app=video']) {
        await shortPage.goto(`${BASE}/av/${app}`);
        await shortPage.locator('.console-shell.mode-phone').waitFor();
        assert.deepEqual((await shown(shortPage)).covered, [], `${width}x${height} /av/${app}: top-row controls are reachable`);
      }
      // The palette and Export left that row; both remain in the Menu.
      await suiteTopic(shortPage, 'Appearance');
      assert.equal(await shortPage.getByLabel('Palette').isVisible(), true, `${width}x${height}: the palette is in the Menu`);
      await suiteTopic(shortPage, 'Project');
      assert.equal(await shortPage.locator('dialog.topic-menu[open]').getByRole('button', { name: 'Export', exact: true }).isVisible(), true, `${width}x${height}: Export is in the Menu`);
      await closeTopics(shortPage);
    } finally { await shortPage.context().close(); }
  }
  console.log('Phone held sideways: views of three or more panels show one panel with the switcher at 844x390, 740x360 and 1024x480, two-panel views stay side by side, mixed views list every panel, and Add panel is reachable on every short screen.');
  const blockedContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    await blockedContext.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('Storage blocked', 'QuotaExceededError'); }; });
    const blockedPage = await blockedContext.newPage();
    blockedPage.on('pageerror', error => errors.push(error.message));
    await blockedPage.goto(`${BASE}/av/?app=calculator`);
    await blockedPage.locator('.console-panel #delayDistance').fill('88');
    await blockedPage.waitForFunction(() => /storage.*unavailable|values were not saved/i.test(document.querySelector('.suite-app > .message')?.textContent || ''));
    assert.equal(await blockedPage.locator('.suite-app > .message.error').count(), 1, 'failed autosave is visible in the shared status line');
    assert.equal(await blockedPage.evaluate(() => localStorage.getItem('avCalculator.v1')), null, 'failed autosave is not reported as persisted');
  } finally { await blockedContext.close(); }
  /* Site storage refused outright (every cookie blocked): reading window.localStorage throws.
     The console still opens, says nothing can be saved, and reports each failed write. */
  const refuseStorage = configurable => {
    const deny = () => { throw new DOMException('The operation is insecure.', 'SecurityError'); };
    for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { get: deny, configurable });
  };
  const refusedContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    await refusedContext.addInitScript(refuseStorage, true);
    const refusedPage = await refusedContext.newPage();
    refusedPage.on('pageerror', error => errors.push(error.message));
    await refusedPage.goto(`${BASE}/av/?app=calculator`);
    await refusedPage.locator('.suite-header h1').waitFor();
    assert.equal(await refusedPage.locator('.suite-header h1').textContent(), 'AV Calculator', 'the console opens with site storage refused');
    assert.match(await refusedPage.locator('.workspace-host > .console-notice').first().textContent(), /blocking site storage.*nothing can be saved/, 'the operator is told nothing can be saved');
    await refusedPage.locator('.console-panel #delayDistance').fill('88');
    await refusedPage.waitForFunction(() => /storage.*unavailable|values were not saved/i.test(document.querySelector('.suite-app > .message')?.textContent || ''));
    assert.equal(await refusedPage.locator('.suite-app > .message.error').count(), 1, 'a failed write is visible with site storage refused');
    for (const [app, title] of [['video', 'Video'], ['shop', 'The Shop'], ['show-control', 'Show Control'], ['audio', 'Audio']]) {
      await refusedPage.goto(`${BASE}/av/?app=${app}`);
      await refusedPage.locator('.console-panel').first().waitFor();
      assert.equal(await refusedPage.locator('.suite-header h1').textContent(), title, `${title} opens with site storage refused`);
    }
  } finally { await refusedContext.close(); }
  // A browser where the stand-in cannot be installed gets a plain message, never a blank page.
  const unusableContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    await unusableContext.addInitScript(refuseStorage, false);
    const unusablePage = await unusableContext.newPage();
    unusablePage.on('pageerror', error => errors.push(error.message));
    await unusablePage.goto(`${BASE}/av/`);
    const blockedNotice = unusablePage.locator('#root > .suite-blocked[role="alert"]');
    await blockedNotice.waitFor();
    assert.match(await blockedNotice.textContent(), /blocking site storage/, 'an unusable browser is told why the console cannot open');
    assert.equal(await unusablePage.locator('.suite-app').count(), 0, 'the console does not mount without any storage object');
  } finally { await unusableContext.close(); }
  console.log('Site storage refused: the console opens five applications with a notice and visible write failures; an unusable browser gets a plain message.');
  assert.deepEqual(errors, []);
  console.log(`AV Suite shell verification passed: all ${panelCount} individual menu choices across ten departments, Show tools and Equipment Lab 3D models, mixed panels and reloads, full Video menu with modules disabled, legacy layout bytes preserved, isolated saves, specialist pages as chrome-less panels, and all four named palettes at eight sizes.`);
} catch (error) {
  if (process.env.AV_SUITE_EVIDENCE) {
    await mkdir(process.env.AV_SUITE_EVIDENCE, { recursive: true });
    await page.screenshot({ path: join(process.env.AV_SUITE_EVIDENCE, 'failure.png') });
  }
  console.error('Layout at failure:', await page.evaluate(() => Object.fromEntries(['.suite-header', '.suite-bar', '.console-strip', '.console-grid', '.console-panel', '.console-body', '.calculator-leaf', '.calculator-content', '.console-quick', '.message'].map(selector => {
    const element = document.querySelector(selector), box = element?.getBoundingClientRect();
    return [selector, box && { x: box.x, y: box.y, w: box.width, h: box.height }];
  }))));
  throw error;
} finally {
  await context.close();
  await browser.close();
  await new Promise(done => server.close(done));
}
