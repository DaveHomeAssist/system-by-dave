// Learn (AV by Dave knowledge base) source model: front matter parsing,
// Markdown rendering for the subset articles use, and the public boundary
// checks. docs/kb-contract.md documents the rules this file enforces.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const KB_DIR = path.join(ROOT, 'data', 'kb');
export const OUT_DIR = path.join(ROOT, 'learn');
export const ORIGIN = 'https://avbydave.com';
export const ACCURACY = ['confirmed', 'corrected', 'unverified', 'estimate'];
export const TYPES = ['explainer', 'how-to', 'decision-guide', 'troubleshooting', 'field-note', 'gear-guide', 'reference'];
export const STATES = ['draft', 'review', 'published'];

/* Front matter is a small YAML subset: `key: value`, inline `[a, b]` lists,
   and lists of maps written `- key: value` with indented continuation keys. */
export function parseFrontMatter(text, file = 'article') {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) throw new Error(`${file}: missing front matter.`);
  const data = {};
  let listKey = null;
  let item = null;
  for (const raw of match[1].split('\n')) {
    if (!raw.trim()) continue;
    const top = /^([a-z_]+):\s*(.*)$/.exec(raw);
    if (top) {
      listKey = null; item = null;
      const [, key, value] = top;
      if (value === '') { data[key] = []; listKey = key; }
      else data[key] = scalar(value);
      continue;
    }
    const start = /^\s+-\s+([a-z_]+):\s*(.*)$/.exec(raw);
    if (start && listKey) {
      item = { [start[1]]: scalar(start[2]) };
      data[listKey].push(item);
      continue;
    }
    const cont = /^\s{4,}([a-z_]+):\s*(.*)$/.exec(raw);
    if (cont && item) { item[cont[1]] = scalar(cont[2]); continue; }
    throw new Error(`${file}: cannot read front matter line "${raw}".`);
  }
  return { data, body: text.slice(match[0].length) };
}

function scalar(value) {
  const v = value.trim();
  if (v.startsWith('[') && v.endsWith(']')) return v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
  if (/^".*"$/.test(v)) return v.slice(1, -1);
  return v;
}

export const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inline(text) {
  const codes = [];
  let out = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  out = escapeHtml(out);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const external = /^https?:/.test(href);
    return `<a href="${href}"${external ? ' rel="noopener noreferrer"' : ''}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[Number(i)])}</code>`);
}

const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* Renders the Markdown subset the articles use. Returns html and the h2 list. */
export function renderMarkdown(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const html = [];
  const toc = [];
  let i = 0;
  const para = [];
  const flush = () => { if (para.length) { html.push(`<p>${inline(para.join(' '))}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { flush(); i++; continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      const level = Math.max(2, h[1].length);
      if (h[1].length === 1) { i++; continue; } // the page supplies the h1
      const text = inline(h[2]);
      const id = slug(h[2]);
      if (level === 2) toc.push({ id, text: h[2] });
      html.push(`<h${level} id="${id}">${text}</h${level}>`);
      i++; continue;
    }
    if (line.startsWith('>')) {
      flush();
      const quote = [];
      while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''));
      html.push(`<aside class="kb-note"><p>${inline(quote.join(' '))}</p></aside>`);
      continue;
    }
    if (line.startsWith('|')) {
      flush();
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      html.push(`<div class="kb-table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    const ul = /^-\s+(.*)$/.exec(line);
    const ol = /^\d+\.\s+(.*)$/.exec(line);
    if (ul || ol) {
      flush();
      const ordered = Boolean(ol);
      const items = [];
      const re = ordered ? /^\d+\.\s+(.*)$/ : /^-\s+(.*)$/;
      while (i < lines.length && re.test(lines[i])) items.push(re.exec(lines[i++])[1]);
      const tasks = !ordered && items.every((t) => /^\[[ x]\]\s/.test(t));
      const li = items.map((t) => tasks
        ? `<li><span class="kb-check" aria-hidden="true"></span>${inline(t.replace(/^\[[ x]\]\s/, ''))}</li>`
        : `<li>${inline(t)}</li>`).join('');
      html.push(ordered ? `<ol>${li}</ol>` : `<ul${tasks ? ' class="kb-tasks"' : ''}>${li}</ul>`);
      continue;
    }
    para.push(line.trim());
    i++;
  }
  flush();
  return { html: html.join('\n'), toc };
}

export function loadIndex() {
  return JSON.parse(fs.readFileSync(path.join(KB_DIR, 'index.json'), 'utf8'));
}

export function loadArticles(index = loadIndex()) {
  return index.articles.map((entry) => {
    const file = path.join(KB_DIR, 'articles', `${entry.id}.md`);
    const text = fs.readFileSync(file, 'utf8');
    const { data, body } = parseFrontMatter(text, `data/kb/articles/${entry.id}.md`);
    return { ...data, entry, body, file, text };
  });
}

/* Terms forbidden in public articles: venue, show and private surface names.
   Matching is case-insensitive on whole words. */
export function loadDenylist() {
  return JSON.parse(fs.readFileSync(path.join(KB_DIR, 'boundary.json'), 'utf8'));
}

export function checkArticle(article, { tools, gear, categories, denylist }) {
  const problems = [];
  const where = `data/kb/articles/${article.entry.id}.md`;
  const need = ['id', 'title', 'category', 'type', 'summary', 'status', 'last_verified'];
  for (const key of need) if (!article[key] || (Array.isArray(article[key]) && !article[key].length)) problems.push(`${where}: missing ${key}.`);
  if (article.id !== article.entry.id) problems.push(`${where}: id "${article.id}" does not match index entry "${article.entry.id}".`);
  if (!categories.has(article.category)) problems.push(`${where}: unknown category "${article.category}".`);
  if (!TYPES.includes(article.type)) problems.push(`${where}: unknown type "${article.type}".`);
  if (!STATES.includes(article.status)) problems.push(`${where}: unknown status "${article.status}".`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(article.last_verified || '')) problems.push(`${where}: last_verified must be YYYY-MM-DD.`);
  for (const id of article.related_tools || []) if (!tools.has(id)) problems.push(`${where}: related tool "${id}" is not a registry tool or guide.`);
  for (const id of article.related_gear || []) if (!gear.has(id)) problems.push(`${where}: related gear "${id}" is not a Gear Reference sheet.`);
  const sources = new Map((article.sources || []).map((s) => [s.id, s]));
  for (const s of sources.values()) {
    if (!/^https:\/\//.test(s.url || '')) problems.push(`${where}: source "${s.id}" needs an https URL.`);
    if (!s.title) problems.push(`${where}: source "${s.id}" needs a title.`);
  }
  if (!(article.accuracy || []).length) problems.push(`${where}: needs an accuracy log.`);
  for (const a of article.accuracy || []) {
    if (!ACCURACY.includes(a.status)) problems.push(`${where}: accuracy status "${a.status}" is not one of ${ACCURACY.join(', ')}.`);
    if ((a.status === 'confirmed' || a.status === 'corrected') && !sources.has(a.source)) problems.push(`${where}: ${a.status} claim "${a.claim}" needs a listed source.`);
    if (a.source && !sources.has(a.source)) problems.push(`${where}: accuracy source "${a.source}" is not listed.`);
  }
  problems.push(...checkBoundary(article.text, where, denylist));
  return problems;
}

export function checkBoundary(text, where, denylist) {
  const problems = [];
  if (/—/.test(text)) problems.push(`${where}: contains an em dash.`);
  if (/notion\.(so|site|com)|claude\.ai\/(artifact|code)/i.test(text)) problems.push(`${where}: links a private workspace.`);
  if (/\$\s?\d/.test(text)) problems.push(`${where}: contains a price; public articles describe roles and tiers instead.`);
  for (const term of denylist.terms) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(text)) problems.push(`${where}: contains the private term "${term}".`);
  }
  for (const pattern of denylist.patterns || []) {
    if (new RegExp(pattern.regex, 'i').test(text)) problems.push(`${where}: ${pattern.reason}.`);
  }
  // Addresses from real networks never ship. Documented example and protocol
  // addresses are listed in boundary.json and may appear.
  const allowed = new Set(denylist.allowedAddresses || []);
  for (const ip of text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || []) {
    if (!allowed.has(ip)) problems.push(`${where}: contains the address ${ip}, which is not a listed example address.`);
  }
  return problems;
}
