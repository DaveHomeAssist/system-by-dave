// True once AV by Dave is published from its own repository and this repository
// keeps only systembydave.com redirect stubs for it (redirectOnly in
// scripts/domain-sites.json). Checks that only guard AV by Dave pages or
// data use this to step aside here; those checks belong with the new source.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function avbydaveMoved() {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/domain-sites.json'), 'utf8'));
  return config.sites.some((site) => site.id === 'avbydave' && site.redirectOnly);
}
