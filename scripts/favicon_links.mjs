// Shared favicon links for every public HTML page.
// The artwork is av-home/favicon.svg, copied to /favicon.svg and rasterized
// to /favicon.ico and /apple-touch-icon.png. Paths are root-absolute so the
// same tags resolve on systembydave.com and avbydave.com.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const FAVICON_FILES = ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'];

export const FAVICON_LINKS = [
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
  '<link rel="icon" href="/favicon.ico" sizes="any">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
].join('\n');

// Hash-locked exports. stage_public_site.mjs and stage_domain_sites.mjs stamp
// these at publish time so the served pages still carry the links.
export const MANAGED_PREFIXES = [
  'fmp/',
  'fmpwalk/',
  'noteforge/',
  'cheesesteaks/',
  'apps/rehearsal-capture/upstream/',
  // Hashed with the Equipment Lab package. Editing it fails the release check.
  'equipment-lab/data/models/',
];

const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'dist', '_site', '_sites', 'docs', 'scripts', 'reports', 'design', 'house', '.claude',
]);

const PRIVATE_PAGES = new Set([
  'career-market.html',
  'flooring-contract-review.html',
]);

// Opened from disk under a CSP that allows only data: and blob: images.
// Root-absolute icon links resolve to file:///favicon.svg and fail those probes.
// Each build keeps an inline data: icon instead. The served pages keep the shared links.
export const SELF_CONTAINED = new Set([
  'camera-sim/fmp-camera-simulator-offline.html',
  'switcher/guide/atem-hd8-iso-guide-offline.html',
]);

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : '';
}

function rels(tag) {
  return attribute(tag, 'rel').toLowerCase().split(/\s+/).filter(Boolean);
}

function isGenericIcon(tag) {
  const rel = rels(tag);
  const href = attribute(tag, 'href');
  const icon = rel.includes('icon') && !rel.includes('apple-touch-icon');
  if (icon) {
    if (/system_by_dave_logo/i.test(href)) return true;
    if (/(?:^|\/)av-home\/favicon\.svg$/.test(href)) return true;
    if (href === 'data:,') return true;
    if (href === '/favicon.svg' || href === '/favicon.ico') return true;
  }
  if (rel.includes('apple-touch-icon') && (href === '/apple-touch-icon.png' || href.includes('profile/assets/apple-touch-icon.png'))) {
    return true;
  }
  return false;
}

// Root-absolute, or only `../` steps up to the same file. The Projctl relay
// pages use the parent-relative form so they stay valid behind a path prefix.
function iconHref(href, name) {
  return href === `/${name}` || (href.endsWith(name) && /^(?:\.\.\/)+$/.test(href.slice(0, -name.length)));
}

export function hasFaviconLinks(html) {
  const tags = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
  const iconTags = tags.filter((tag) => rels(tag).includes('icon') && !rels(tag).includes('apple-touch-icon'));
  const svg = iconTags.some((tag) => /image\/svg\+xml/i.test(attribute(tag, 'type')) && attribute(tag, 'href'));
  const ico = iconTags.some((tag) => iconHref(attribute(tag, 'href'), 'favicon.ico') && attribute(tag, 'sizes') === 'any');
  const apple = tags.some((tag) => rels(tag).includes('apple-touch-icon') && iconHref(attribute(tag, 'href'), 'apple-touch-icon.png'));
  const frozen = html.includes('data-frozen-favicon');
  if (frozen) return svg && ico && apple;
  const rootSvg = iconTags.some((tag) => iconHref(attribute(tag, 'href'), 'favicon.svg') && /image\/svg\+xml/i.test(attribute(tag, 'type')));
  return rootSvg && ico && apple;
}

export function ensureFaviconLinks(html) {
  if (hasFaviconLinks(html)) return html;
  if (!/<head\b/i.test(html)) {
    const links = `<head>\n${FAVICON_LINKS}\n</head>`;
    if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, (tag) => `${tag}${links}`);
    return `<head>\n${FAVICON_LINKS}\n</head>${html}`;
  }
  const frozen = html.includes('data-frozen-favicon');
  let next = html.replace(/[ \t]*<link\b[^>]*>[ \t]*(?:\r?\n)?/gi, (tag) => (isGenericIcon(tag) ? '' : tag));
  if (hasFaviconLinks(next)) return next;
  const links = frozen
    ? '<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">'
    : FAVICON_LINKS;
  return next.replace(/<head\b[^>]*>\r?/i, (match) => `${match.replace(/\r$/, '')}\n${links}\n`);
}

export function isManagedHtml(rel) {
  return MANAGED_PREFIXES.some((prefix) => rel === prefix.slice(0, -1) || rel.startsWith(prefix));
}

// HTML this repository authors and publishes, plus app shells Vite copies into the build.
export function publicHtmlFiles(root = ROOT) {
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const absolute = path.join(dir, entry.name);
      const rel = path.relative(root, absolute).split(path.sep).join('/');
      if (entry.isDirectory()) {
        if (rel.startsWith('apps/') && !rel.startsWith('apps/projctl/public')) {
          const parts = rel.split('/');
          if (parts.length > 2) continue;
        }
        walk(absolute);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      if (PRIVATE_PAGES.has(rel) || SELF_CONTAINED.has(rel) || rel.startsWith('cross-project-')) continue;
      if (rel.startsWith('apps/') && !rel.startsWith('apps/projctl/public') && !/^apps\/[^/]+\/index\.html$/.test(rel)) continue;
      if (isManagedHtml(rel)) continue;
      files.push(rel);
    }
  };
  walk(root);
  return files.sort();
}

export function stampFavicons(dir, root = ROOT) {
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) walk(absolute);
      else       if (entry.isFile() && entry.name.endsWith('.html')) {
        const rel = path.relative(dir, absolute).split(path.sep).join('/');
        // The package hash covers these files. fmp, NoteForge and cheesesteaks
        // are stamped here because their source trees cannot be edited.
        if (rel.startsWith('equipment-lab/data/models/')) continue;
        // Republishing must not put root icon links back onto a file:// page.
        if (SELF_CONTAINED.has(rel)) continue;
        const html = fs.readFileSync(absolute, 'utf8');
        const next = ensureFaviconLinks(html);
        if (next !== html) fs.writeFileSync(absolute, next);
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  for (const name of FAVICON_FILES) {
    const target = path.join(dir, name);
    if (!fs.existsSync(target)) fs.copyFileSync(path.join(root, name), target);
  }
}
