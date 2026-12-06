// Inspect the staged AV by Dave site. Other domains intentionally host venue material.
import fs from 'node:fs';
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

export function publicNameProblems(root) {
  const problems = [];
  for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
    const file = path.join(entry.parentPath, entry.name);
    const relative = path.relative(root, file).split(path.sep).join('/');
    const nameMatch = venueNames.exec(relative);
    if (nameMatch) problems.push(`${relative}: venue or employer in published path`);
    if (relative.startsWith('equipment-lab/previews/') && /\bfmp/i.test(relative)) {
      problems.push(`${relative}: production identifier in a public preview filename`);
    }
    if (!entry.isFile() || !textFile.test(relative)) continue;
    let source = fs.readFileSync(file, 'utf8');
    const protectedAsset = ['js/sbd-registry.js','js/sbd-public-nav.js','equipment-lab/assets/equipment-lab.js','av/assets/av-suite.js'].includes(relative)
      || relative.startsWith('equipment-lab/runtime/') || relative === 'equipment-lab/previews/manifest.json';
    if (protectedAsset && /\bfmp/i.test(source)) {
      problems.push(`${relative}: production identifier in a public navigation, application or runtime asset`);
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
