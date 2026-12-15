// Inspect the staged AV by Dave site. Other domains intentionally host venue material.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const venueNames = /\b(?:freedom[\s._-]+mortgage[\s._-]+pavilion|walnut[\s._-]+street[\s._-]+theat(?:re|er)|live[\s._-]+nation)\b/i;
const viewerIdentifiers = /\b(?:wst[.\/-]|projctl[.\/-]|frozen[-.:]|FrozenTheme\b)/i;
const textFile = /\.(?:html?|css|[cm]?js|json|webmanifest|svg|xml|csv|md|txt|map)$/i;

// These exact reader calls import settings from earlier releases. Match each
// only once and only in the public viewer so stray copies still fail staging.
const viewerReaders = [
  "carry('rehearsal-capture.theme.v1', 'wst.frozen.theme.v1')",
  "carry('rehearsal-capture.monitor-theme.v1', 'projctl.monitor.theme.v1')",
  "carry('rehearsal-capture.ui.v1', 'projctl.ui.v1')",
  "readPreviousPreference('rehearsal-capture.photo-layout', 'frozen-review-layout')",
  "readPreviousPreference('rehearsal-capture.review-theme', 'frozen-review-theme')",
];

// Only byte-identical files in the historical owner/host release may keep its old identifiers.
const archiveBase = 'equipment-lab/data/';
const archiveHash = 'ba915bf2fb05f1a4e5499657a12a44b61e9edfe4eae53a88c287bc429881cea2';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
// The Equipment Lab package moved to the avbydave repository; without it no file is an archive copy.
let archive = null;
try { archive = fs.readFileSync(new URL('../equipment-lab/data/manifest.json', import.meta.url)); } catch {}
const archiveFiles = archive && sha256(archive) === archiveHash ? JSON.parse(archive).files : {};
function exactArchiveFile(relative, bytes) {
  if (!relative.startsWith(archiveBase)) return false;
  const key = relative.slice(archiveBase.length);
  const digest = key === 'manifest.json' ? archiveHash : archiveFiles[key]?.sha256;
  return Boolean(digest) && sha256(bytes) === digest;
}

export function publicNameProblems(root) {
  const problems = [];
  for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
    const file = path.join(entry.parentPath, entry.name);
    const relative = path.relative(root, file).split(path.sep).join('/');
    const nameMatch = venueNames.exec(relative);
    if (nameMatch) problems.push(`${relative}: venue or employer in published path`);
    if (!entry.isFile()) continue;
    const equipment = relative.startsWith('equipment-lab/');
    const oldIdentifier = /(?:^|[^a-z0-9])fmp/i;
    const historicalPath = equipment && oldIdentifier.test(relative);
    if (!textFile.test(relative) && !historicalPath) continue;
    const bytes = fs.readFileSync(file);
    let source = textFile.test(relative) ? bytes.toString('utf8') : '';
    const protectedAsset = equipment || ['js/sbd-registry.js','js/sbd-public-nav.js','av/assets/av-suite.js'].includes(relative);
    if ((historicalPath || (protectedAsset && oldIdentifier.test(source))) && !exactArchiveFile(relative, bytes)) {
      problems.push(`${relative}: production identifier outside its pinned archival file`);
    }
    if (relative === 'rehearsal-capture/index.html') {
      for (const reader of viewerReaders) source = source.replace(reader, '');
      const match = viewerIdentifiers.exec(source);
      if (match) problems.push(`${relative}: production identifier "${match[0]}"`);
    }
    if (/scripts\/build_gear_from_fmp\.js/i.test(source)) problems.push(`${relative}: internal gear generator in published output`);
    const match = venueNames.exec(source);
    if (match) problems.push(`${relative}: venue or employer "${match[0]}"`);
  }
  return problems;
}
