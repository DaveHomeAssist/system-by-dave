import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publicNameProblems } from './av_public_names.mjs';

test('staged text and filenames identify their offending asset', t => {
  const root = mkdtempSync(join(tmpdir(), 'av-names-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'rehearsal-capture'));
  const viewer = join(root, 'rehearsal-capture/index.html');
  const reader = "carry('rehearsal-capture.theme.v1', 'wst.frozen.theme.v1')";
  writeFileSync(viewer, reader);
  writeFileSync(join(root, 'guide.txt'), 'IATSE Local 8. If the image looks frozen, check the source.');
  assert.deepEqual(publicNameProblems(root), []);
  writeFileSync(viewer, reader + "\n<h1>wst.frozen.theme.v1</h1>");
  writeFileSync(join(root, 'cached.js'), 'Wall kit from Freedom Mortgage Pavilion');
  writeFileSync(join(root, 'walnut-street-theatre.png'), '');
  assert.deepEqual(publicNameProblems(root).map(message => message.split(':')[0]).sort(),
    ['cached.js', 'rehearsal-capture/index.html', 'walnut-street-theatre.png']);
});
