import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontMatter, renderMarkdown, checkBoundary, checkArticle, loadDenylist, loadIndex, loadArticles } from './kb_lib.mjs';

const denylist = loadDenylist();

test('front matter reads scalars, inline lists and lists of maps', () => {
  const { data, body } = parseFrontMatter(`---
id: demo
related_tools: [a, b]
sources:
  - id: s1
    title: Maker page
    url: https://example.com/
accuracy:
  - claim: A fact
    status: confirmed
    source: s1
---
# Title
`);
  assert.equal(data.id, 'demo');
  assert.deepEqual(data.related_tools, ['a', 'b']);
  assert.equal(data.sources[0].url, 'https://example.com/');
  assert.equal(data.accuracy[0].source, 's1');
  assert.equal(body, '# Title\n');
});

test('markdown renders headings, tables, notes, tasks and escapes HTML', () => {
  const { html, toc } = renderMarkdown(`# Dropped
## First part
Text with **bold**, \`<code>\` and [a link](https://example.com).

| A | B |
| --- | --- |
| 1 | <b> |

> **Watch out:** careful.

- [ ] Do this
- [ ] Then this

1. One
2. Two
`);
  assert.doesNotMatch(html, /<h1/);
  assert.deepEqual(toc, [{ id: 'first-part', text: 'First part' }]);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<code>&lt;code&gt;<\/code>/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.match(html, /<td>&lt;b&gt;<\/td>/);
  assert.match(html, /<aside class="kb-note">/);
  assert.match(html, /<ul class="kb-tasks">/);
  assert.match(html, /<ol><li>One<\/li><li>Two<\/li><\/ol>/);
});

test('boundary blocks private names, workspace links, prices, real addresses and em dashes', () => {
  const where = 'x.md';
  assert.equal(checkBoundary('A plain sourced explainer. Universe 1 is 239.255.0.1.', where, denylist).length, 0);
  for (const bad of [
    'Seen at Walnut Street last week.',
    'Notes in https://www.notion.so/page',
    'See https://claude.ai/artifact/abc',
    'It costs $325.',
    'The camera was at 10.0.40.12.',
    'One thing — another.',
    'From /' + 'Users/someone/Desktop',
  ]) assert.ok(checkBoundary(bad, where, denylist).length, bad);
});

test('confirmed claims need a listed source', () => {
  const base = { id: 'a', title: 'T', category: 'cameras', type: 'how-to', summary: 'S', status: 'published', last_verified: '2026-12-06', entry: { id: 'a' }, text: 'ok' };
  const ctx = { tools: new Set(), gear: new Set(), categories: new Set(['cameras']), denylist };
  const problems = checkArticle({ ...base, sources: [], accuracy: [{ claim: 'X', status: 'confirmed' }] }, ctx);
  assert.ok(problems.some((p) => /needs a listed source/.test(p)));
  const ok = checkArticle({ ...base, sources: [{ id: 's', title: 'Maker', url: 'https://example.com' }], accuracy: [{ claim: 'X', status: 'confirmed', source: 's' }] }, ctx);
  assert.deepEqual(ok, []);
});

test('every indexed article loads and stays inside the boundary', () => {
  const index = loadIndex();
  const articles = loadArticles(index);
  assert.equal(articles.length, index.articles.length);
  for (const a of articles) assert.deepEqual(checkBoundary(a.text, a.id, denylist), [], a.id);
});
