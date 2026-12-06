import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '..');
const publicRoute = 'https://avbydave.test';
const originalId = 'system-by-dave-copy-study-synthetic';
const secondId = 'synthetic-second-session';

test('two legacy sessions keep separate notes, marks and JSON exports across upgrades', async t => {
  const temp = await mkdtemp(path.join(tmpdir(), 'rc-synthetic-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const sample = path.join(root, 'av-home/rehearsal-example.zip');
  const alternate = path.join(temp, 'second.zip');
  execFileSync('python3', ['-m', 'zipfile', '-e', sample, temp]);
  await writeFile(path.join(temp, 'session.json'), JSON.stringify({ sessionId: secondId, storageKey: secondId }));
  execFileSync('python3', ['-m', 'zipfile', '-c', alternate, 'session.json', 'data', 'images'], { cwd: temp });

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const html = await readFile(path.join(root, 'rehearsal-capture/index.html'), 'utf8');
  const forward = await readFile(path.join(root, 'run-review/index.html'), 'utf8');
  await page.route(publicRoute + '/**', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/rehearsal-capture/' || pathname === '/run-review/') {
      return route.fulfill({ contentType: 'text/html', body: pathname === '/run-review/' ? forward : html });
    }
    return route.fulfill({ contentType: pathname === '/' ? 'text/html' : 'text/css', body: '' });
  });

  // Both sessions use the same firing ID, as can happen across rehearsals.
  const note = (text, status) => JSON.stringify({ 'study-cue-21': {
    eventId: 'study-cue-21', cue: '21', list: '1', status, text,
    slot: null, updatedAt: '2025-01-01T12:00:00.000Z'
  } });
  const saved = {
    ['frc-notes:' + originalId]: note('Dim the synthetic title card.', 'fix'),
    ['frc-notes:' + secondId]: note('Second run looks right.', 'ok'),
    'frozen-review-layout': 'across', 'wst.frozen.theme.v1': 'dark'
  };
  await page.goto(publicRoute + '/');
  await page.evaluate(entries => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, saved);
  await page.goto(publicRoute + '/run-review/?example=1#cue-21');
  await page.waitForURL(publicRoute + '/rehearsal-capture/?example=1#cue-21');

  async function verifySession(archive, id, text, status) {
    await page.locator('#file-input').setInputFiles(archive);
    await page.locator('#t-notes').click();
    await page.locator('#notes-body').getByText(text, { exact: true }).waitFor();
    const download = page.waitForEvent('download');
    await page.locator('[data-export=json]').click();
    const file = await download;
    const data = JSON.parse(await readFile(await file.path(), 'utf8'));
    assert.equal(data.session, id);
    assert.equal(data.records.length, 1);
    assert.equal(data.records[0].target.eventId, 'study-cue-21');
    assert.deepEqual(data.records[0].value, { status, text, slot: null });
  }
  for (let pass = 0; pass < 2; pass++) {
    await page.reload();
    await verifySession(sample, originalId, 'Dim the synthetic title card.', 'fix');
    await verifySession(alternate, secondId, 'Second run looks right.', 'ok');
  }
  const snapshot = await page.evaluate(() => ({ ...localStorage }));
  for (const [key, value] of Object.entries(saved)) assert.equal(snapshot[key], value);
  assert.equal(snapshot['rehearsal-capture.photo-layout'], 'across');
  assert.equal(snapshot['rehearsal-capture.theme.v1'], 'dark');
  // Refused writes still leave the old preference readable and the notes exportable.
  await page.evaluate(() => localStorage.removeItem('rehearsal-capture.photo-layout'));
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  });
  await page.reload();
  await verifySession(sample, originalId, 'Dim the synthetic title card.', 'fix');
  assert.equal(await page.locator('#photo-layout').inputValue(), 'across');
  assert.equal(await page.evaluate(() => localStorage.getItem('frozen-review-layout')), 'across');
  assert.deepEqual(pageErrors, []);
});
