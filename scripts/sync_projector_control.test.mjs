import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { projectorControlDrift, writeProjectorControl, projectorControlCopies } from './sync_projector_control.mjs';

const repo = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), '..');
test('a changed, missing or extra copy fails the check, and a sync repairs it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'projector-control-sync-'));
  try {
    fs.cpSync(path.join(repo, 'apps/shared/projector-control/src'), path.join(root, 'apps/shared/projector-control/src'), { recursive: true });
    assert.ok(projectorControlDrift(root).every(problem => problem.startsWith('missing: ')));
    writeProjectorControl(root);
    assert.deepEqual(projectorControlDrift(root), []);
    const [first, second] = Object.keys(projectorControlCopies(root));
    fs.appendFileSync(path.join(root, first), '// hand edit\n');
    fs.rmSync(path.join(root, second));
    fs.writeFileSync(path.join(root, 'apps/projctl/server/control/stray.js'), '');
    assert.deepEqual(projectorControlDrift(root).sort(), [`differs: ${first}`, `missing: ${second}`, 'not generated: apps/projctl/server/control/stray.js'].sort());
    writeProjectorControl(root);
    assert.deepEqual(projectorControlDrift(root), []);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('the committed copies match the component', () => assert.deepEqual(projectorControlDrift(repo), []));
