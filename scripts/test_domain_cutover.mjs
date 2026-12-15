#!/usr/bin/env node
// Real browser acceptance for every source and destination origin.
// Every scenario owns a disposable context; no operator profile or data is used.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import domainSites from './domain_sites_lib.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const live = process.argv.includes('--live');
const captureDir = process.env.CUTOVER_CAPTURE_DIR;
if (captureDir) fs.mkdirSync(captureDir, { recursive: true });
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'sbd-cutover-'));
const servers = [];
const results = [];
const responseHooks = new Map();
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.wasm': 'application/wasm' };

async function serve(directory) {
  const server = http.createServer((request, response) => {
    let pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = path.resolve(directory, '.' + pathname);
    if (!file.startsWith(directory + path.sep) && file !== directory) { response.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!pathname.endsWith('/')) { response.writeHead(301, { Location: pathname + '/' }).end(); return; }
      file = path.join(file, 'index.html');
    }
    if (!fs.existsSync(file)) {
      // GitHub Pages answers a missing path with the site's own 404.html.
      const notFound = path.join(directory, '404.html');
      if (fs.existsSync(notFound)) { response.writeHead(404, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' }); fs.createReadStream(notFound).pipe(response); return; }
      response.writeHead(404).end('Not found'); return;
    }
    const send = () => {
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(response);
    };
    if (!responseHooks.get(directory)?.({ request, pathname, send })) send();
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}

let source = 'https://systembydave.com';
const sites = [
  // FMP Video Operations moved from housevideo.app to its own origin; housevideo.app is the
  // House Video front door and keeps the FMP storage policy for backups made for it.
  { id: 'housevideo-fmp', origin: 'https://fmp.housevideo.app', route: '/fmp/', key: 'fmp.cutover.acceptance', database: 'fmpPhotosV1' },
  { id: 'housevideo', origin: 'https://housevideo.app', route: '/housevideo-home/', key: 'fmp.front-door.acceptance', database: 'fmpPhotosV1' },
  { id: 'avbydave', origin: 'https://avbydave.com', route: '/av/', key: 'sbd.showboard.cutover-acceptance', database: 'PixelForge' },
  // The preshow walk is its own origin. It claims the same fmp prefix and photo
  // database as the hub, so its acceptance key is distinct to keep the two apart.
  { id: 'housevideo-walk', origin: 'https://walk.housevideo.app', route: '/fmpwalk/', key: 'fmp.walk-cutover.acceptance', database: 'fmpPhotosV1' }
];
function ownedPages(directory = root) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (['.git', '.github', 'node_modules', '_site', '_sites'].includes(entry.name)) return [];
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return ownedPages(file);
    const relative = path.relative(root, file);
    const owner = /\.html$/.test(relative) && domainSites.siteFor(relative);
    return owner ? [{ site: owner.id, route: '/' + relative.replace(/index\.html$/, '') }] : [];
  });
}
const publishedPages = ownedPages();
let browser;
try {
  if (!live) {
    const sourceRoot = path.join(temporary, 'source');
    fs.cpSync(root, sourceRoot, { recursive: true, filter: file => !['.git', '.github', 'node_modules', '.agent-claim', '_site', '_sites'].includes(path.basename(file)) });
    source = await serve(sourceRoot);
    for (const site of sites) site.origin = await serve(path.join(temporary, site.id));
    execFileSync(process.execPath, [path.join(root, 'scripts/stage_domain_sites.mjs'), '--out', temporary, '--site-root', sourceRoot, '--simulate', '--source-origin', source,
      ...sites.flatMap(site => ['--site-origin', `${site.id}=${site.origin}`])], { cwd: root, stdio: 'pipe' });
  }
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {}) });

  // CUTOVER_PART splits the scenarios for parallel CI jobs: "pages" runs the
  // published page sweeps, "flows" runs everything else. Unset runs all of them.
  const PAGE_SWEEPS = /all published pages and home links|AV offline manifest and every supported page|AV claims a destination navigation missed during activation|FMP published pages and intentional CSP/;
  const part = process.env.CUTOVER_PART;
  if (part && part !== 'pages' && part !== 'flows') throw new Error(`Unknown CUTOVER_PART ${part}`);
  // AV by Dave is published from its own repository now (redirectOnly). The scenarios
  // that load the staged avbydave destination move there with it; here only the
  // systembydave.com redirect stubs are checked (see the stub sweep below).
  const avMoved = domainSites.legacyRedirectPages().size > 0;
  const avDestinationScenario = (name) => /^avbydave /.test(name) || /^AV /.test(name)
    || /^Show Board real records/.test(name) || /^Withdrawn Workbook aliases/.test(name)
    || name === 'walk transfer rejects unconfigured opener origin';
  async function test(name, fn) {
    if (avMoved && avDestinationScenario(name)) { console.log(`SKIP ${name} (avbydave.com is published from its own repository)`); return; }
    if (process.env.CUTOVER_FILTER && !name.includes(process.env.CUTOVER_FILTER)) return;
    if (part && (part === 'pages') !== PAGE_SWEEPS.test(name)) return;
    const context = await browser.newContext({ acceptDownloads: true });
    context.setDefaultTimeout(7000);
    if (captureDir) await context.tracing.start({ screenshots: true, snapshots: true });
    const page = await context.newPage();
    try {
      const details = await fn(page, context);
      results.push({ name, pass: true, ...(details ? { details } : {}) });
      console.log(`PASS ${name}`);
    } catch (error) {
      const state = await page.evaluate(async () => ({
        visibility: document.visibilityState, controlled: Boolean(navigator.serviceWorker?.controller),
        workers: navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).map(reg => ({ scope: reg.scope, active: reg.active?.state, installing: reg.installing?.state })) : []
      })).catch(() => null);
      results.push({ name, pass: false, error: error.message, url: page.url(), state });
      console.error(`FAIL ${name}: ${error.message}`);
      if (captureDir && !page.isClosed()) await page.screenshot({ path: path.join(captureDir, name.replace(/[^a-z0-9]+/gi, '-') + '.png') }).catch(() => {});
    } finally {
      if (captureDir) await context.tracing.stop(results.at(-1)?.pass === false ? { path: path.join(captureDir, name.replace(/[^a-z0-9]+/gi, '-') + '.zip') } : {}).catch(() => {});
      await context.close();
    }
  }

  async function seed(page, site, database = false) {
    const sourceOrigin = site.sourceOrigin || source;
    await page.goto(sourceOrigin + (site.sourceOrigin ? '/transfer.html' : '/index.html'));
    await page.evaluate(async ({ key, database, includeDatabase, sourceOrigin }) => {
      localStorage.setItem(key, JSON.stringify({ text: 'Preserve this draft ✓', order: [3, 1, 2] }));
      localStorage.setItem('unrelated-private-fixture', 'must stay here');
      // A prior portfolio-to-hub migration must not skip the hub-to-walk move.
      if (sourceOrigin) localStorage.setItem('sbd.domainMove.housevideo.v1', JSON.stringify({ state: 'moved' }));
      if (!includeDatabase) return;
      await new Promise((resolve, reject) => {
        const request = indexedDB.open(database, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('acceptance', { keyPath: 'id' });
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction('acceptance', 'readwrite');
          tx.objectStore('acceptance').put({ id: 'photo', data: new Blob(['synthetic photo bytes'], { type: 'image/png' }), at: new Date('2026-09-19T00:00:00Z') });
          tx.oncomplete = () => { db.close(); resolve(); };
          tx.onerror = () => reject(tx.error);
        };
      });
    }, { ...site, includeDatabase: database });
    await page.goto(sourceOrigin + (site.fromRoute || site.route) + '?cutover=acceptance#preserved');
    await page.getByRole('button', { name: 'Move my data and continue' }).waitFor();
  }

  const workbookFixture = {
    schema: 'system-by-dave.av-workbook.v1', workbookId: 'wb-cutover-audio', savedAt: '2026-09-23T08:00:00.000Z',
    show: { showId: 'show-cutover-audio', showName: 'Synthetic Audio Check', targetDate: '2026-10-01', venue: 'Test Room', globalStatus: 'issue', masterTimecodeFormat: '29.97_NDF' },
    operators: [], rooms: [], hardware: [],
    signalSources: [{ id: 'src-lectern', label: 'Lectern mic', sourceType: 'mic', status: 'issue' }],
    patchRecords: [{ id: 'patch-lectern', signalSourceId: 'src-lectern', console: 'QL5', channel: '2', stagebox: 'A2', target: 'FOH Ch 2', status: 'issue' }],
    lineChecks: [{ id: 'check-lectern', patchRecordId: 'patch-lectern', result: 'issue', notes: 'No signal at stagebox' }],
    videoRoutes: [], powerCircuits: [], rfChannels: [], gearManifest: [], tasks: [], auditEvents: []
  };

  async function seedWorkbook(page, origin = source) {
    await page.goto(origin + '/index.html');
    await page.evaluate(workbook => new Promise((resolve, reject) => {
      const request = indexedDB.open('system-by-dave-av-workbook', 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore('workbooks', { keyPath: 'workbookId' });
        for (const name of ['savedAt', 'show.showName', 'show.targetDate']) store.createIndex(name, name);
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('workbooks', 'readwrite');
        tx.objectStore('workbooks').put(workbook);
        tx.oncomplete = () => { db.close(); localStorage.setItem('system-by-dave.av-workbook.active.v1', workbook.workbookId); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    }), workbookFixture);
  }

  async function readWorkbook(page) {
    return page.evaluate(() => new Promise((resolve, reject) => {
      const request = indexedDB.open('system-by-dave-av-workbook');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('workbooks', 'readonly');
        const read = tx.objectStore('workbooks').get('wb-cutover-audio');
        read.onsuccess = () => resolve({ active: localStorage.getItem('system-by-dave.av-workbook.active.v1'), workbook: read.result });
        read.onerror = () => reject(read.error);
        tx.oncomplete = () => db.close();
      };
    }));
  }

  const showBoardFixture = {
    index: { shows: [{ id: 's-stage0-fixture', name: 'Synthetic Room Turn', venue: 'Test Hall' }], active: 's-stage0-fixture' },
    show: {
      id: 's-stage0-fixture', name: 'Synthetic Room Turn', venue: 'Test Hall', zones: [{ name: 'Main', h: 197 }],
      gearTemplate: ['Projector on'], grid: { tick: 15, snap: 5, pxPerHour: 120 }, turnMax: 30, darkMax: 60,
      theme: 'system', active: 0, days: [{ date: '2026-10-01', label: 'Thu Oct 1', rooms: [{
        name: 'Ballroom', zone: 'Main', note: 'Preserve room note', sessions: [], gear: ['Projector on'],
        checks: { 'Projector on': true }, issues: ['Cable path blocked']
      }] }], savedAt: '2026-09-23T08:00:00.000Z', revision: 1, writeToken: 'stage0-fixture'
    }
  };
  showBoardFixture.snapshots = [{ createdAt: '2026-09-23T08:00:00.000Z', data: structuredClone(showBoardFixture.show) }];

  async function readShowBoard(page) {
    return page.evaluate(() => ({
      index: JSON.parse(localStorage.getItem('sbd.showboard.index')),
      show: JSON.parse(localStorage.getItem('sbd.showboard.show.s-stage0-fixture')),
      snapshots: JSON.parse(localStorage.getItem('sbd.showboard.snapshots.s-stage0-fixture'))
    }));
  }

  async function move(page, context) {
    const popupReady = context.waitForEvent('page');
    await page.getByRole('button', { name: 'Move my data and continue' }).click();
    const popup = await popupReady;
    await popup.waitForLoadState();
    return popup;
  }

  const config = JSON.parse(fs.readFileSync(path.join(root, 'scripts/domain-sites.json'), 'utf8'));
  const registryContext = {};
  registryContext.self = registryContext;
  vm.createContext(registryContext);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/sbd-registry.js'), 'utf8'), registryContext);
  const avStorageKeys = [...new Set(registryContext.SBD_REGISTRY.tools.flatMap(tool => tool.storageKeys.map(entry => entry.key)))];
  assert.deepEqual(sites.map(site => site.id).sort(), config.sites.map(site => site.id).sort(), 'Every configured origin needs acceptance coverage');
  const migrations = sites.map(site => ({ ...site, label: site.id }));
  for (const from of config.sites) {
    for (const [route, targetId] of Object.entries(from.movedTo || {})) {
      const target = sites.find(site => site.id === targetId);
      assert.ok(target, `Missing acceptance target ${targetId}`);
      // A moved page lands at its own path; a moved alias page (fmp-index/, fmp-walk/) forwards on to the target's home.
      const alias = /http-equiv=["']refresh["']/i.test(fs.readFileSync(path.join(root, route, 'index.html'), 'utf8'));
      migrations.push({ ...target, sourceOrigin: sites.find(site => site.id === from.id).origin,
        fromRoute: '/' + route, route: alias ? target.route : '/' + route, label: `${from.id} ${route} to ${targetId}` });
    }
  }
  const portfolioSource = source;
  for (const site of migrations) {
    const source = site.sourceOrigin || portfolioSource;
    await test(`${site.label} clean redirect and history`, async page => {
      await page.goto(source + '/index.html');
      await page.goto(source + (site.fromRoute || site.route) + '?cutover=clean#preserved');
      await page.waitForURL(site.origin + site.route + '?cutover=clean#preserved');
      assert.ok((await page.locator('body').innerText()).length > 100);
      await page.goBack();
      assert.equal(new URL(page.url()).origin, source);
      await page.goForward();
      assert.equal(new URL(page.url()).origin, site.origin);
    });

    await test(`${site.label} lossless migration and repeated visit`, async (page, context) => {
      await seed(page, site, true);
      await move(page, context);
      await page.waitForURL(site.origin + site.route + '?cutover=acceptance#preserved');
      const stored = await page.evaluate(async site => {
        const record = await new Promise((resolve, reject) => {
          const request = indexedDB.open(site.database);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction('acceptance', 'readonly');
            const read = tx.objectStore('acceptance').get('photo');
            read.onsuccess = () => resolve(read.result);
            tx.oncomplete = () => db.close();
          };
        });
        return { local: JSON.parse(localStorage.getItem(site.key)), unrelated: localStorage.getItem('unrelated-private-fixture'), bytes: await record.data.text(), date: record.at.toISOString() };
      }, site);
      assert.deepEqual(stored, { local: { text: 'Preserve this draft ✓', order: [3, 1, 2] }, unrelated: null, bytes: 'synthetic photo bytes', date: '2026-09-19T00:00:00.000Z' });
      await page.reload();
      assert.ok(await page.evaluate(key => localStorage.getItem(key), site.key));
      await page.evaluate(key => localStorage.setItem(key, 'new destination edit'), site.key);
      const original = await context.newPage();
      await original.goto(source + '/index.html');
      assert.equal(await original.evaluate(key => JSON.parse(localStorage.getItem(key)).text, site.key), 'Preserve this draft ✓');
      assert.equal(await original.evaluate(id => JSON.parse(localStorage.getItem('sbd.domainMove.' + id + '.v1')).state, site.id), 'moved');
      await page.bringToFront();
      await page.goto(source + (site.fromRoute || site.route));
      // The walk writes its own hash route on load (fmp-suite #40), so match the
      // destination origin and path rather than the exact URL.
      await page.waitForURL(url => url.origin + url.pathname === site.origin + site.route);
      assert.equal(await page.evaluate(key => localStorage.getItem(key), site.key), 'new destination edit');
      if (site.id === 'avbydave') {
        await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000, polling: 100 });
        await context.setOffline(true);
        await page.reload();
        assert.equal(await page.evaluate(key => localStorage.getItem(key), site.key), 'new destination edit');
        assert.ok((await page.locator('body').innerText()).includes('AV by Dave'));
      }
    });

    await test(`${site.label} interrupted popup retries`, async (page, context) => {
      await context.route(site.origin + '/js/domain-transfer.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
      await seed(page, site);
      await page.clock.install();
      const popup = await move(page, context);
      await popup.close();
      await page.clock.fastForward(31000);
      assert.equal(await page.evaluate(id => localStorage.getItem('sbd.domainMove.' + id + '.v1'), site.id), null);
      await context.unroute(site.origin + '/js/domain-transfer.js');
      await move(page, context);
      await page.clock.runFor(1700);
      await page.waitForURL(site.origin + site.route + '?cutover=acceptance#preserved');
    });

    await test(`${site.label} quota failure remains retryable`, async (page, context) => {
      await context.addInitScript(({ origin, key }) => {
        if (location.origin !== origin) return;
        if (localStorage.getItem('cutover-quota-recovered')) return;
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function(name, value) { if (name === key) throw new DOMException('Injected quota failure', 'QuotaExceededError'); return set.call(this, name, value); };
      }, site);
      await seed(page, site);
      const popup = await move(page, context);
      await popup.locator('#transferStatus').filter({ hasText: /did not finish|could not|failed/i }).waitFor();
      assert.equal(new URL(page.url()).origin, source);
      assert.equal(await page.evaluate(id => localStorage.getItem('sbd.domainMove.' + id + '.v1'), site.id), null);
      assert.ok(await page.getByRole('button', { name: 'Move my data and continue' }).isEnabled());
      await popup.evaluate(() => localStorage.setItem('cutover-quota-recovered', 'yes'));
      await popup.close();
      await move(page, context);
      await page.waitForURL(site.origin + site.route + '?cutover=acceptance#preserved');
      assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).text, site.key), 'Preserve this draft ✓');
    });

    await test(`${site.label} invalid backup rejected`, async page => {
      await page.goto(site.origin + '/transfer.html');
      for (const contents of ['not json', JSON.stringify({ schema: 'system-by-dave.domain-transfer.v0', site: site.id }), JSON.stringify({ schema: 'system-by-dave.domain-transfer.v1', site: 'wrong-site' })]) {
        await page.locator('#backupFile').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from(contents) });
        await page.locator('#transferStatus').filter({ hasText: 'could not be imported' }).waitFor();
        assert.equal(await page.evaluate(key => localStorage.getItem(key), site.key), null);
      }
    });

    await test(`${site.label} backup roundtrip and duplicate imports`, async page => {
      await seed(page, site, true);
      const downloaded = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download a backup' }).click();
      const file = await (await downloaded).path();
      await page.goto(site.origin + '/transfer.html');
      await page.locator('#backupFile').setInputFiles(file);
      await page.getByRole('heading', { name: 'Transfer complete', exact: true }).waitFor();
      await page.locator('#backupFile').setInputFiles([]);
      await page.locator('#backupFile').setInputFiles(file);
      await page.locator('#transferStatus').filter({ hasText: 'Moved 0 items' }).waitFor();
      assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).text, site.key), 'Preserve this draft ✓');
    });

    await test(`${site.label} incompatible database does not acknowledge success`, async (page, context) => {
      const destination = await context.newPage();
      await destination.goto(site.origin + '/transfer.html');
      await destination.evaluate(name => new Promise(resolve => {
        const request = indexedDB.open(name, 2);
        request.onupgradeneeded = () => request.result.createObjectStore('other');
        request.onsuccess = () => { request.result.close(); resolve(); };
      }), site.database);
      await seed(page, site, true);
      const popup = await move(page, context);
      await popup.locator('#transferStatus').filter({ hasText: /did not finish|could not|incompatible/i }).waitFor();
      assert.equal(new URL(page.url()).origin, source);
      assert.equal(await page.evaluate(id => localStorage.getItem('sbd.domainMove.' + id + '.v1'), site.id), null);
    });

    await test(`${site.label} unreadable source stays recoverable`, async (page, context) => {
      await seed(page, site, true);
      await context.addInitScript(origin => {
        if (location.origin !== origin) return;
        const open = IDBFactory.prototype.open;
        window.restoreFixtureDatabaseAccess = () => { IDBFactory.prototype.open = open; };
        IDBFactory.prototype.open = function() { throw new DOMException('Injected read failure', 'SecurityError'); };
      }, source);
      await page.reload();
      await page.locator('#moveStatus').filter({ hasText: /could not|unable|failed/i }).waitFor();
      assert.equal(new URL(page.url()).origin, source);
      assert.equal(await page.evaluate(id => localStorage.getItem('sbd.domainMove.' + id + '.v1'), site.id), null);
      assert.ok(await page.getByRole('button', { name: 'Try reading saved data again' }).isVisible());
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (captureDir) await page.screenshot({ path: path.join(captureDir, site.id + '-recovery-mobile.png') });
      await page.evaluate(() => window.restoreFixtureDatabaseAccess());
      await page.getByRole('button', { name: 'Try reading saved data again' }).click();
      await page.getByRole('button', { name: 'Move my data and continue' }).waitFor();
      await move(page, context);
      await page.waitForURL(site.origin + site.route + '?cutover=acceptance#preserved');
    });
  }

  for (const priorState of ['moved', 'skipped']) {
    await test(`AV Workbook IndexedDB transfer after an older ${priorState} decision`, async (page, context) => {
      const site = sites.find(entry => entry.id === 'avbydave');
      await seedWorkbook(page);
      await page.evaluate(state => localStorage.setItem('sbd.domainMove.avbydave.v1', JSON.stringify({ state, at: '2026-09-18T00:00:00.000Z' })), priorState);
      await page.goto(source + site.route + '?cutover=workbook');
      await page.getByRole('button', { name: 'Move my data and continue' }).waitFor();
      await move(page, context);
      await page.waitForURL(site.origin + site.route + '?cutover=workbook');
      assert.deepEqual(await readWorkbook(page), { active: workbookFixture.workbookId, workbook: workbookFixture });
      const original = await context.newPage();
      await original.goto(source + '/index.html');
      assert.deepEqual(await readWorkbook(original), { active: workbookFixture.workbookId, workbook: workbookFixture });
      assert.equal(await original.evaluate(() => JSON.parse(localStorage.getItem('sbd.domainMove.avbydave.v1')).revision), 4);
    });
  }

  // Shading practice saves outside the fmp prefix; revision 2 offers the move
  // again to browsers that moved or skipped before its keys were listed.
  await test('Shading practice session and theme reach fmp.housevideo.app after an older moved decision', async (page, context) => {
    const site = sites.find(entry => entry.id === 'housevideo-fmp');
    const expected = {
      'shader.practice.session.v1': JSON.stringify({ fixture: 'shading-session', attempt: 3 }),
      'shader.practice.theme.v1': 'light'
    };
    await page.goto(source + '/index.html');
    await page.evaluate(values => {
      Object.entries(values).forEach(([key, value]) => localStorage.setItem(key, value));
      localStorage.setItem('sbd.domainMove.housevideo-fmp.v1', JSON.stringify({ state: 'moved', at: '2026-09-20T00:00:00.000Z' }));
    }, expected);
    // The reference page runs no script, so nothing rewrites the keys on arrival.
    await page.goto(source + '/shader/?cutover=shading');
    await page.getByRole('button', { name: 'Move my data and continue' }).waitFor();
    await move(page, context);
    await page.waitForURL(site.origin + '/shader/?cutover=shading');
    const readValues = current => current.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), Object.keys(expected));
    assert.deepEqual(await readValues(page), expected);
    const original = await context.newPage();
    await original.goto(source + '/index.html');
    assert.deepEqual(await readValues(original), expected);
    assert.equal(await original.evaluate(() => JSON.parse(localStorage.getItem('sbd.domainMove.housevideo-fmp.v1')).revision), 2);
  });

  await test('AV registry storage keys survive transfer and backup restore', async (page, context) => {
    const site = sites.find(entry => entry.id === 'avbydave');
    const expected = Object.fromEntries(avStorageKeys.map((key, index) => [key, JSON.stringify({ fixture: 'stage0', index })]));
    expected['av.units.v1'] = 'm';
    expected['sbd.handoff.stage0-fixture'] = JSON.stringify({ fixture: 'prefix', status: 'draft' });
    // Kept copies of unreadable saves travel and restore with their keys.
    expected['signal-flow.v1.unreadable'] = '{"routes":[{"route":"SF 001"';
    expected['av-suite-dashboard.v1.unreadable'] = '{"showName":"Unreadable show"';
    expected['sbd.avLighting.v1.recovery.1728300000000.fixture'] = '{"lighting":"Unreadable original"';
    expected['sbd.shop.recovery.fixture'] = '{"shop":"Unreadable original"';
    await page.goto(source + '/index.html');
    await page.evaluate(values => {
      Object.entries(values).forEach(([key, value]) => localStorage.setItem(key, value));
      localStorage.setItem('sbd.domainMove.avbydave.v1', JSON.stringify({ state: 'moved', revision: 3, at: '2026-10-07T00:00:00.000Z' }));
    }, expected);
    await page.goto(source + site.route + '?cutover=registry-keys');
    await page.getByRole('button', { name: 'Move my data and continue' }).waitFor();
    const downloaded = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download a backup' }).click();
    const backup = await (await downloaded).path();
    await move(page, context);
    await page.waitForURL(site.origin + site.route + '?cutover=registry-keys');
    const readValues = current => current.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), Object.keys(expected));
    assert.deepEqual(await readValues(page), expected);
    const original = await context.newPage();
    await original.goto(source + '/index.html');
    assert.deepEqual(await readValues(original), expected);
    assert.equal(await original.evaluate(() => JSON.parse(localStorage.getItem('sbd.domainMove.avbydave.v1')).revision), 4);
    await original.close();
    await page.evaluate(keys => keys.forEach(key => localStorage.removeItem(key)), Object.keys(expected));
    await page.goto(site.origin + '/transfer.html');
    await page.locator('#backupFile').setInputFiles(backup);
    await page.getByRole('heading', { name: 'Transfer complete', exact: true }).waitFor();
    assert.deepEqual(await readValues(page), expected);
    assert.equal(avStorageKeys.length, 85);
    assert.ok(avStorageKeys.includes('av.units.v1'), 'The shared units preference must survive transfer and backup restore');
    assert.ok(['throwline:stage-scene:v1', 'throwline:stage-scene:v2'].every(key => avStorageKeys.includes(key)), 'Throwline scene v1 and v2 both travel');
    assert.ok(['sbd.infrastructure.draft.v1', 'sbd.infrastructure.layout.v1'].every(key => avStorageKeys.includes(key)), 'Infrastructure drafts and layout travel with its plan');
    assert.ok(['sbd.shop.draft.v1', 'sbd.shop.layout.v1'].every(key => avStorageKeys.includes(key)), 'Shop drafts and layout travel with its plan');
    assert.ok(avStorageKeys.includes('sbd.showControl.draft.v1'));
    assert.ok(avStorageKeys.includes('sbd.showControl.layout.v1'));
    assert.ok([
      'sbd.avAudio.v1',
      'sbd.showControl.v1',
      'sbd.showOps.document.v1',
      'sbd.frontOffice.document.v1',
      'sbd.shop.v1',
      'sbd.infrastructure.v1',
      'sbd.avLighting.v1',
      'avCalculator.fieldSets.v1'
    ].every(key => avStorageKeys.includes(key)), 'New app plans and Calculator field sets must survive transfer and backup restore');
    assert.ok(avStorageKeys.includes('sbd.avVideo.v1'), 'AV Video must participate in cross-domain backup and restore');
    assert.ok(['sbd.avVideo.draft.v1', 'sbd.avVideo.layout.v1'].every(key => avStorageKeys.includes(key)), 'AV Video drafts and layout travel with its plan');
    assert.ok(['sbd.showOps.draft.v1', 'sbd.showOps.layout.v1'].every(key => avStorageKeys.includes(key)), 'Show Ops drafts and layout travel with its document');
  });

  await test('AV not-found page keeps theme and recovery links usable at short heights', async page => {
    const site = sites.find(entry => entry.id === 'avbydave');
    for (const [width, height] of [[1440, 900], [375, 812], [844, 390], [320, 256]]) {
      await page.setViewportSize({ width, height });
      await page.goto(site.origin + '/404.html');
      await page.locator('#themeToggle').click();
      const theme = await page.locator('html').getAttribute('data-av-theme');
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('data-av-theme'), theme);
      assert(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), `404 viewport ${width}x${height}`);
      assert.equal(await page.getByRole('link', { name: 'Open the AV console', exact: true }).getAttribute('href'), '/av/');
    }
  });

  await test('Withdrawn Workbook aliases open the AV by Dave console without touching saved records', async (page, context) => {
    const site = sites.find(entry => entry.id === 'avbydave');
    for (const origin of [source, site.origin]) {
      await seedWorkbook(page, origin);
      for (const route of ['/av-workbook/', '/av-workbook/index.html', '/av-workbook.html']) {
        await page.goto(origin + route + '?sbdShow=Do%20not%20attach');
        await page.waitForURL(site.origin + '/av/');
        await page.locator('.suite-header h1').waitFor();
        assert.equal(await page.locator('.suite-header h1').textContent(), 'AV by Dave');
        assert.equal(await page.locator('a[href*=av-workbook]').count(), 0);
        const savedPage = await context.newPage();
        await savedPage.goto(origin + '/index.html');
        assert.deepEqual(await readWorkbook(savedPage), { active: workbookFixture.workbookId, workbook: workbookFixture });
        await savedPage.close();
      }
      for (const asset of ['/av-workbook/assets/av-workbook.js', '/av-workbook/assets/av-workbook.css', '/apps/av-workbook/src/App.tsx']) {
        if (origin === source) continue; // Production source artifact exclusion is verified separately.
        assert.equal((await page.request.get(origin + asset)).status(), 404, asset);
      }
    }
  });

  await test('Show Board real records and snapshots survive move and backup', async (page, context) => {
    const site = sites.find(entry => entry.id === 'avbydave');
    await page.goto(source + '/index.html');
    await page.evaluate(fixture => {
      localStorage.setItem('sbd.showboard.index', JSON.stringify(fixture.index));
      localStorage.setItem('sbd.showboard.show.s-stage0-fixture', JSON.stringify(fixture.show));
      localStorage.setItem('sbd.showboard.snapshots.s-stage0-fixture', JSON.stringify(fixture.snapshots));
    }, showBoardFixture);
    await page.goto(source + site.route + '?cutover=showboard-fixture');
    const downloaded = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download a backup' }).click();
    const file = await (await downloaded).path();
    await move(page, context);
    await page.waitForURL(site.origin + site.route + '?cutover=showboard-fixture');
    assert.deepEqual(await readShowBoard(page), showBoardFixture);
    await page.goto(site.origin + '/show-board.html');
    assert.deepEqual(await readShowBoard(page), showBoardFixture);
    const restored = await context.newPage();
    await restored.goto(site.origin + '/transfer.html');
    await restored.locator('#backupFile').setInputFiles(file);
    await restored.getByRole('heading', { name: 'Transfer complete', exact: true }).waitFor();
    assert.deepEqual(await readShowBoard(restored), showBoardFixture);
  });

  await test('AV Workbook backup restores data and keeps newer destination edits', async page => {
    const site = sites.find(entry => entry.id === 'avbydave');
    await seedWorkbook(page);
    await page.goto(source + site.route + '?cutover=workbook-backup');
    const downloaded = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download a backup' }).click();
    const file = await (await downloaded).path();
    await page.goto(site.origin + '/transfer.html');
    await page.locator('#backupFile').setInputFiles(file);
    await page.getByRole('heading', { name: 'Transfer complete', exact: true }).waitFor();
    assert.deepEqual(await readWorkbook(page), { active: workbookFixture.workbookId, workbook: workbookFixture });
    await page.evaluate(() => new Promise((resolve, reject) => {
      const request = indexedDB.open('system-by-dave-av-workbook');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('workbooks', 'readwrite');
        const read = tx.objectStore('workbooks').get('wb-cutover-audio');
        read.onsuccess = () => {
          const edited = { ...read.result, savedAt: '2026-09-23T09:00:00.000Z', lineChecks: [{ ...read.result.lineChecks[0], notes: 'Destination edit' }] };
          tx.objectStore('workbooks').put(edited);
        };
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    }));
    await page.locator('#backupFile').setInputFiles([]);
    await page.locator('#backupFile').setInputFiles(file);
    await page.locator('#transferStatus').filter({ hasText: 'Moved 0 items' }).waitFor();
    const saved = await readWorkbook(page);
    assert.equal(saved.workbook.lineChecks[0].notes, 'Destination edit');
    assert.equal(saved.workbook.savedAt, '2026-09-23T09:00:00.000Z');
  });

  for (const mismatch of [false, true]) {
    await test(`walk transfer rejects ${mismatch ? 'forged payload source' : 'unconfigured opener origin'}`, async (page, context) => {
      const walk = sites.find(site => site.id === 'housevideo-walk');
      const opener = sites.find(site => site.id === (mismatch ? 'housevideo' : 'avbydave'));
      await page.goto(opener.origin + '/transfer.html');
      const opened = context.waitForEvent('page');
      await page.evaluate(origin => { window.acceptancePopup = window.open(origin + '/transfer.html'); }, walk.origin);
      const popup = await opened;
      await popup.waitForLoadState();
      await popup.evaluate(() => {
        window.addEventListener('message', event => {
          if (event.data?.type === 'sbd-domain-transfer-payload') window.receivedAcceptancePayload = true;
        });
      });
      await page.evaluate(({ walk, claimedSource }) => {
        window.acceptancePopup.postMessage({ type: 'sbd-domain-transfer-payload', payload: {
          schema: 'system-by-dave.domain-transfer.v1', site: walk.id, source: claimedSource,
          localStorage: { [walk.key]: 'must not import' }, indexedDB: []
        } }, walk.origin);
      }, { walk, claimedSource: mismatch ? source : opener.origin });
      await popup.waitForFunction(() => window.receivedAcceptancePayload);
      assert.equal(await popup.evaluate(key => localStorage.getItem(key), walk.key), null);
      assert.equal(await popup.getByRole('heading', { name: 'Transfer complete', exact: true }).count(), 0);
    });
  }

  await test('source worker retires only its own caches', async page => {
    await page.goto(source + '/index.html');
    await page.evaluate(async () => {
      await (await caches.open('sbd-av-suite-acceptance-old')).put('/av-suite.html', new Response('old AV shell'));
      await (await caches.open('unrelated-acceptance-cache')).put('/unrelated', new Response('keep'));
      localStorage.setItem('sbd.showboard.retirement-acceptance', 'keep draft');
      await navigator.serviceWorker.register('/av-suite-worker.js', { scope: '/' });
    });
    // waitForFunction polls synchronous values; an async predicate's Promise
    // is truthy even before retirement has completed.
    await page.evaluate(async () => {
      let stopped = false, timer;
      try {
        await Promise.race([
          (async () => {
            while (!stopped) {
              if (!(await caches.keys()).some(name => name.startsWith('sbd-av-suite-')) && !(await navigator.serviceWorker.getRegistrations()).length) return;
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          })(),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Source worker did not retire its caches and registration within 7000ms')), 7000); })
        ]);
      } finally { stopped = true; clearTimeout(timer); }
    });
    assert.ok(await page.evaluate(async () => (await caches.keys()).includes('unrelated-acceptance-cache')));
    assert.equal(await page.evaluate(() => localStorage.getItem('sbd.showboard.retirement-acceptance')), 'keep draft');
  });

  for (const site of sites) {
    const REHEARSAL_CAPTURE_MODE_PROBES = new Set(['/rehearsal-capture/catalog.json', '/rehearsal-capture/source/config.json']);
    await test(`${site.id} all published pages and home links`, async page => {
      // Some staged apps load large local bundles. Keep the 7s default for
      // migration interactions, but allow complete loads in this route sweep.
      page.setDefaultNavigationTimeout(20000);
      page.setDefaultTimeout(20000);
      const broken = [];
      page.on('response', response => {
        // Rehearsal Capture probes these two files to choose its mode; a 404 is the designed
        // signal for local mode (docs/rehearsal-capture.md), not a broken link.
        if (response.status() === 404 && REHEARSAL_CAPTURE_MODE_PROBES.has(new URL(response.url()).pathname)) return;
        if (response.status() >= 400 && response.url().startsWith(site.origin + '/') && !response.url().includes('/api/')) broken.push(response.url());
      });
      const routes = [...new Set(publishedPages.filter(item => item.site === site.id).map(item => item.route))];
      for (const route of routes) {
        const response = await page.goto(site.origin + route, { waitUntil: 'load' });
        assert.equal(response.status(), 200, route);
        await page.waitForLoadState('networkidle');
        const homes = await page.locator('a').evaluateAll(links => links.filter(link => /^(System by Dave( home)?|Back to System by Dave)$/i.test(link.textContent.trim())).map(link => link.href));
        assert.ok(homes.every(href => href === 'https://systembydave.com/' || href === 'https://systembydave.com/index.html'), route + ' home links');
      }
      assert.deepEqual(broken, []);
      return { pages: routes.length };
    });
  }

  await test('AV offline manifest and every supported page', async (page, context) => {
    page.setDefaultNavigationTimeout(20000);
    page.setDefaultTimeout(20000);
    const site = sites.find(entry => entry.id === 'avbydave');
    await page.goto(site.origin + '/av/');
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000, polling: 100 });
    const manifest = await page.evaluate(async () => {
      // The console lives under /av/; offline assets are relative to the worker scope at the origin root.
      const expected = SBD_REGISTRY.offlineAssets().map(asset => new URL(asset, location.origin + '/').pathname);
      const names = (await caches.keys()).filter(name => name.startsWith('sbd-av-suite-'));
      const entries = (await Promise.all(names.map(async name => (await (await caches.open(name)).keys()).map(request => new URL(request.url).pathname)))).flat();
      return { expected, entries };
    });
    assert.deepEqual([...new Set(manifest.entries)].sort(), [...new Set(manifest.expected)].sort());
    await context.setOffline(true);
    const pages = manifest.expected.filter(asset => /\.html$/.test(asset));
    for (const route of pages) {
      try {
        const response = await page.goto(site.origin + route, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200, route);
        await page.waitForLoadState('networkidle');
        assert.equal(new URL(page.url()).origin, site.origin, route + ' remains available offline');
        assert.ok((await page.locator('body').innerText()).trim().length > 20, route);
      } catch (error) {
        throw new Error(`Offline route ${route}: ${error.message}`);
      }
    }
    return { assets: manifest.expected.length, offlinePages: pages.length };
  });

  if (!live) await test('AV claims a destination navigation missed during activation', async (page, context) => {
    const site = sites.find(entry => entry.id === 'avbydave');
    const directory = path.join(temporary, site.id);
    const observer = await context.newPage();
    let holdReturn = false, releaseCache, releaseNavigation;
    function heldResponse() {
      let capture;
      const response = new Promise(resolve => { capture = resolve; });
      return { capture, async wait() {
        let timer;
        try {
          return await Promise.race([response, new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('Expected lifecycle response was not requested')), 7000);
          })]);
        } finally { clearTimeout(timer); }
      } };
    }
    const precache = heldResponse(), navigation = heldResponse();
    responseHooks.set(directory, ({ request, pathname, send }) => {
      if (pathname === '/plotforge.html' && request.headers['sec-fetch-mode'] !== 'navigate') {
        releaseCache = send; precache.capture(send); return true;
      }
      if (pathname === site.route && holdReturn) { releaseNavigation = send; navigation.capture(send); return true; }
      return false;
    });
    try {
      await page.addInitScript(() => { window.acceptanceInitiallyControlled = Boolean(navigator.serviceWorker.controller); });
      await page.goto(site.origin + site.route);
      await precache.wait();
      await page.evaluate(key => localStorage.setItem(key, 'keep during activation'), site.key);
      await observer.goto(site.origin + '/transfer.html');
      await page.goto(source + '/index.html');
      holdReturn = true;
      const returning = page.goto(source + site.route).then(() => page.waitForURL(site.origin + site.route));
      returning.catch(() => {});
      await navigation.wait();
      // Commit the navigation only after activation's claim has already run.
      // The W3C claim algorithm skips clients that are not execution-ready.
      await observer.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        window.acceptanceWorker = registration.installing || registration.waiting || registration.active;
      });
      releaseCache(); releaseCache = null;
      await observer.waitForFunction(() => window.acceptanceWorker.state === 'activated', null, { timeout: 30000, polling: 100 });
      releaseNavigation(); releaseNavigation = null;
      await returning;
      assert.equal(await page.evaluate(() => window.acceptanceInitiallyControlled), false, 'The regression must actually start without a controller');
      await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000, polling: 100 });
      // The console reports readiness through js/av-offline.js once the worker controls it and its assets are cached.
      await page.waitForFunction(() => document.documentElement.dataset.workspaceOffline === 'ready', null, { timeout: 60000, polling: 250 });
      await context.setOffline(true);
      await page.reload();
      assert.equal(await page.evaluate(key => localStorage.getItem(key), site.key), 'keep during activation');
      assert.ok((await page.locator('body').innerText()).includes('AV by Dave'));
    } finally {
      responseHooks.delete(directory);
      releaseCache?.(); releaseNavigation?.();
      await observer.close();
    }
  });

  await test('House Video front door, walk redirect, deep-link forwarding and retired shader worker', async page => {
    const home = sites.find(entry => entry.id === 'housevideo');
    const fmp = sites.find(entry => entry.id === 'housevideo-fmp');
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(home.origin + '/');
    assert.equal(response.status(), 200);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'index,follow');
    assert.match(await page.locator('h1').innerText(), /House Video/);
    const mailtos = await page.locator('a[href^="mailto:"]').evaluateAll(links => [...new Set(links.map(link => new URL(link.href).pathname))]);
    assert.deepEqual(mailtos, ['avbydave@gmail.com']);
    assert.equal(await page.locator('a[href*="wst."]').count(), 0);
    assert.doesNotMatch(await page.locator('body').innerText(), /\bWST\b/);
    const walk = await (await page.request.get(home.origin + '/walk/')).text();
    assert.match(walk, /rel="canonical" href="https:\/\/walk\.housevideo\.app\/fmpwalk\/"/);
    assert.match(walk, /http-equiv="refresh" content="0; url=https:\/\/walk\.housevideo\.app\/fmpwalk\/"/);
    assert.match(walk, /name="robots" content="noindex,follow"/);
    // A path no stub covers: the 404 page forwards it with its query and hash.
    await page.goto(home.origin + '/fmp/retired-page/?from=404#kept', { waitUntil: 'commit' });
    await page.waitForURL(fmp.origin + '/fmp/retired-page/?from=404#kept');
    await page.goto(home.origin + '/camera-sim?from=404#kept', { waitUntil: 'commit' });
    await page.waitForURL(url => url.origin === fmp.origin && url.pathname === '/camera-sim/');
    const worker = await (await page.request.get(home.origin + '/shader/practice-worker.js')).text();
    assert.match(worker, /registration\.unregister\(\)/);
    assert.match(worker, /sbd-shader-practice-/);
    assert.deepEqual(errors, []);
  });

  await test('FMP published pages and intentional CSP', async page => {
    const site = sites.find(entry => entry.id === 'housevideo-fmp');
    const routes = ['/fmp/', '/fmp/house/', '/fmp/guide/', '/fmp/rig/', '/fmp/gear/', '/fmp/build/', '/fmp/ptz/', '/fmp/camera/', '/fmp-index/', '/switcher/', '/switcher/guide/', '/shader/', '/shader/practice.html', '/ursa-broadcast-g2/', '/backfocus/', '/camera-sim/', '/transfer.html'];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of routes) {
      console.log(`Checking FMP route ${route}`);
      try {
        const response = await page.goto(site.origin + route, { waitUntil: 'load' });
        assert.equal(response.status(), 200, route);
        await page.waitForLoadState('networkidle');
        // Software WebGL initialization can exceed the short control timeout.
        if (route === '/fmp/rig/') await page.locator('main[data-render-ready="true"]').waitFor({ state: 'attached', timeout: 30000 });
        assert.ok((await page.locator('body').innerText({ timeout: route === '/fmp/rig/' ? 30000 : 7000 })).trim().length > 30, route);
      } catch (error) {
        throw new Error(`${route} at ${page.url()}: ${error.message}`, { cause: error });
      }
    }
    await page.goto(site.origin + '/fmp/house/');
    assert.match(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'), /connect-src 'none'/);
    assert.equal(await page.evaluate(() => fetch(location.href).then(() => false, () => true)), true);
    assert.deepEqual(errors, []);
    return { pages: routes.length, cspProbeBlockedAsExpected: true };
  });
  if (avMoved && !live) {
    await test('systembydave.com keeps every avbydave redirect stub working', async page => {
      const config = JSON.parse(fs.readFileSync(path.join(root, 'scripts/domain-sites.json'), 'utf8'));
      const av = config.sites.find(site => site.id === 'avbydave');
      const avOrigin = sites.find(site => site.id === 'avbydave').origin;
      const broken = [];
      for (const file of av.redirectPages) {
        const route = '/' + (file.endsWith('/index.html') ? file.slice(0, -'index.html'.length) : file);
        const response = await fetch(source + route);
        if (response.status !== 200) { broken.push(`${route} status ${response.status}`); continue; }
        const html = await response.text();
        const target = file.startsWith('av-workbook') ? avOrigin + '/av/' : avOrigin + route;
        if (!html.includes(target)) broken.push(`${route} does not point at ${target}`);
        if (!/noindex/.test(html)) broken.push(`${route} is not noindex`);
      }
      // A visitor with no saved AV data is sent on to avbydave.com.
      await page.goto(source + '/stickers/', { waitUntil: 'load' });
      await page.waitForURL(url => url.href.startsWith(avOrigin + '/stickers/'), { timeout: 15000 }).catch(() => {});
      if (!page.url().startsWith(avOrigin + '/stickers/')) broken.push(`/stickers/ did not forward to the avbydave origin (landed on ${page.url()})`);
      assert.deepEqual(broken, []);
      return { stubs: av.redirectPages.length };
    });
  }
} finally {
  if (browser) await browser.close();
  await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  fs.rmSync(temporary, { recursive: true, force: true });
  const report = { at: new Date().toISOString(), mode: live ? 'live' : 'simulation', results };
  if (captureDir) fs.writeFileSync(path.join(captureDir, live ? 'live.json' : 'simulation.json'), JSON.stringify(report, null, 2) + '\n');
}
const failures = results.filter(result => !result.pass);
console.log(`${results.length - failures.length}/${results.length} cutover scenarios passed`);
if (failures.length) process.exitCode = 1;
// A part or filter that matches nothing must not pass as a clean run.
if (!results.length) { console.error('No cutover scenarios ran'); process.exitCode = 1; }
