import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { redirectPage } from './stage_domain_sites.mjs';

const site = { id: 'avbydave', name: 'AV by Dave', domain: 'avbydave.com' };
const redirect = {
  path: 'demos/',
  target: 'https://systembydave.com/demos/',
  title: 'AV demos',
  description: 'The AV demos live at systembydave.com/demos/.',
};

test('the avbydave demos redirect is noindex, canonical, and refreshed', () => {
  const page = redirectPage(site, redirect);
  assert.match(page, /name="robots" content="noindex,follow"/);
  assert.match(page, /rel="canonical" href="https:\/\/systembydave.com\/demos\/"/);
  assert.match(page, /http-equiv="refresh" content="0; url=https:\/\/systembydave.com\/demos\/"/);
  assert.match(page, /<a href="https:\/\/systembydave.com\/demos\/">AV demos<\/a>/);
});

test('the avbydave sitemap leaves the demos redirect out', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'avbydave-sitemap-'));
  const out = path.join(dir, 'sitemap.xml');
  execFileSync('python3', ['scripts/gen_sitemap.py', '--site', 'avbydave', '--out', out], { encoding: 'utf8' });
  const xml = readFileSync(out, 'utf8');
  assert.equal(xml.includes('<loc>https://avbydave.com/demos/</loc>'), false);
  assert.equal(xml.includes('<loc>https://avbydave.com/demos</loc>'), false);
});
