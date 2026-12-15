// Add the Umami loader and its CSP hosts to every public systembydave.com page.
// Called by scripts/stage_public_site.mjs on the staged copy only, so source files,
// hash-locked exports (NoteForge, the cheesesteak heatmap, Field Notes) and the
// domain mirrors staged by scripts/stage_domain_sites.mjs stay unchanged.
//
// A page is covered when it is published HTML and either its canonical URL is on
// systembydave.com, or it is one of the systembydave.com pages without a canonical
// (noteforge/, cheesesteaks/), or it is the recipes/ shell. Redirect stubs (meta
// refresh), pages canonical to avbydave.com, housevideo.app, walk.housevideo.app,
// wst.housevideo.app, hatinring.com and other hosts, and the noindex Projctl
// console under apps/ are left alone.
import fs from 'node:fs';
import path from 'node:path';

export const UMAMI_LOADER = '/js/sbd-umami.js';
export const UMAMI_TAG = `<script src="${UMAMI_LOADER}" defer></script>`;
const SCRIPT_HOSTS = ['https://cloud.umami.is'];
const CONNECT_HOSTS = ['https://cloud.umami.is', 'https://gateway.umami.is'];
const NO_CANONICAL_PREFIXES = ['noteforge/', 'cheesesteaks/'];
const EXTRA_PAGES = new Set(['recipes/index.html']);

function htmlFiles(dir, prefix = '', out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix + entry.name;
    if (entry.isDirectory()) htmlFiles(path.join(dir, entry.name), rel + '/', out);
    else if (entry.isFile() && entry.name.endsWith('.html')) out.push(rel);
  }
  return out;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : '';
}

export function isSystemByDavePage(rel, html) {
  if (/<meta[^>]*http-equiv\s*=\s*["']?refresh/i.test(html)) return false;
  if (EXTRA_PAGES.has(rel)) return true;
  const canonical = (html.match(/<link\b[^>]*>/gi) || []).find((t) => attr(t, 'rel').toLowerCase() === 'canonical');
  if (canonical) return /^https:\/\/systembydave\.com\//.test(attr(canonical, 'href'));
  return NO_CANONICAL_PREFIXES.some((p) => rel.startsWith(p));
}

function addHosts(policy, directive, hosts) {
  const parts = policy.replace(/&#x27;/g, '\u0001').replace(/&#39;/g, '\u0002').split(';');
  const idx = parts.findIndex((p) => p.trim().split(/\s+/)[0] === directive);
  if (idx === -1) {
    return `${policy.replace(/;?\s*$/, '')}; ${directive} 'self' ${hosts.join(' ')};`;
  }
  const raw = parts[idx];
  const leadWs = raw.match(/^\s*/)[0];
  const tokens = raw.trim().split(/\s+/).filter((t) => t !== "'none'");
  // The loader is served from this site, so script-src must allow 'self'.
  if (directive === 'script-src' && !tokens.includes("'self'")) tokens.push("'self'");
  for (const h of hosts) if (!tokens.includes(h)) tokens.push(h);
  parts[idx] = leadWs + tokens.join(' ');
  return parts.join(';').replace(/\u0001/g, '&#x27;').replace(/\u0002/g, '&#39;');
}

export function allowUmamiInCsp(html) {
  return html.replace(/<meta\b[^>]*http-equiv\s*=\s*["']?Content-Security-Policy["']?[^>]*>/gi, (tag) => {
    const m = tag.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i);
    if (!m) return tag;
    let policy = addHosts(m[2], 'script-src', SCRIPT_HOSTS);
    policy = addHosts(policy, 'connect-src', CONNECT_HOSTS);
    return tag.replace(m[0], `content=${m[1]}${policy}${m[1]}`);
  });
}


// Next.js exports (the cheesesteak heatmap) repeat their CSP inside the hydration
// payload, and React re-creates that meta tag on load, so the payload copy needs
// the same hosts or it blocks Umami's send.
export function allowUmamiInFlightCsp(text) {
  const bs = String.fromCharCode(92);
  const q = bs + '"';
  const marker = 'httpEquiv' + q + ':' + q + 'Content-Security-Policy' + q + ',' + q + 'content' + q + ':' + q;
  let out = '';
  let from = 0;
  for (;;) {
    const i = text.indexOf(marker, from);
    if (i === -1) { out += text.slice(from); return out; }
    const start = i + marker.length;
    const j = text.indexOf(q, start);
    if (j === -1) { out += text.slice(from); return out; }
    let p = addHosts(text.slice(start, j), 'script-src', SCRIPT_HOSTS);
    p = addHosts(p, 'connect-src', CONNECT_HOSTS);
    out += text.slice(from, start) + p;
    from = j;
  }
}

export function stampUmami(dir) {
  const covered = [];
  for (const rel of htmlFiles(dir)) {
    const file = path.join(dir, rel);
    const html = fs.readFileSync(file, 'utf8');
    if (!isSystemByDavePage(rel, html)) continue;
    let out = allowUmamiInFlightCsp(allowUmamiInCsp(html));
    if (!out.includes(UMAMI_LOADER)) {
      const i = out.search(/<\/head>/i);
      if (i === -1) throw new Error(`${rel} has no </head> for the Umami loader`);
      out = out.slice(0, i) + UMAMI_TAG + '\n' + out.slice(i);
    }
    if (out !== html) fs.writeFileSync(file, out);
    covered.push(rel);
  }
  return covered.sort();
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const covered = stampUmami(path.resolve(process.argv[2] || '_site'));
  console.log(`Umami loader stamped on ${covered.length} systembydave.com pages.`);
  if (process.argv.includes('--list')) console.log(covered.join('\n'));
}
