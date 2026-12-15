#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { originFor, sitemapFor } = require('./domain_sites_lib');

const ROOT = path.resolve(__dirname, '..');
const failures = [];
const APPENDIX_SHA256 = '8afbcad015b0b4ce5d5a2904dac7d5d60d259cc8547940e97224e2656527a674';
const APPENDIX_ROWS_SHA256 = 'f1b3cb61adbf89cfd27965a383796ba90b763908a37bd5d45819211fcfc81ad7';
const APPENDIX_ROW_KEYS = [
  'projector_id',
  'manufacturer_id',
  'manufacturer_name',
  'model_number',
  'model_name',
  'canonical_model_key',
  'market_segment',
  'product_status',
  'projector_type',
  'light_source',
  'display_technology',
  'native_resolution',
  'native_aspect_ratio',
  'brightness_ansi_lm',
  'brightness_standard_or_mode',
  'contrast_ratio',
  'lens_mount_or_system',
  'has_interchangeable_lens',
  'operating_orientation_notes',
  'product_page_url',
  'primary_datasheet_url',
  'primary_manual_url',
  'last_verified_at',
  'confidence',
  'record_notes',
];
const APPENDIX_OVERLAP_POLICY = 'PRJ-001 through PRJ-004 retain the audited canonical records; appendix rows are raw evidence only.';
const APPENDIX_REVIEW_DISPOSITION = 'Do not use lifecycle, brightness, resolution, contrast, lens-system, or confidence claims as planning inputs until field-level provenance is normalized.';
// Evidence vocabulary for every catalog row that carries confidence; the meanings live in
// docs/throwline-catalog-contract.md. This constrains the verifier, not the pinned data below,
// so adding a value here needs no re-pin.
const ALLOWED_CONFIDENCE = new Set(['official_primary', 'needs_verification', 'conflicting']);
const CONFIDENCE_ROW_ID = { projectors: 'projector_id', lenses: 'lens_id', compatibility: 'compatibility_id', opticalProfiles: 'optical_profile_id' };
// Frozen after the 2026-09-04 verification pass; any catalog edit must re-pin these deliberately.
const PILOT_ARRAY_SHA256 = {
  projectors: '34599a9db73725c42c7afae5d83919a31db8596178c86189bb34d334392dc7da',
  lenses: 'da1bd0a9c89e9e1ff00fb369d930a5af09a9d4c8714ad283ccd2232aa7b0447e',
  compatibility: '97e740b4c48ea9913119256a7ea5268f2754ddf98c485daee540aaca604b4085',
  opticalProfiles: 'c8cbab5b81422d0a06a05db2d1af197e2e627fc4455e1ce7861e7a4eef602f83',
};
const PILOT_COUNTS = { projectors: 4, lenses: 13, compatibility: 13, opticalProfiles: 12 };
const EXPANSION_SHA256 = {
  lenses: 'a2841e3e6165e2a15dcdf5b98d41d2e175c004ef4cea6a256d57025b795c53d2',
  compatibility: '152d4d9f8bc5ccc42372227c894fcab2d7538ffca35eb583b01ce9d19f15778b',
  opticalProfiles: '09545e25155825c377bc784d6ddeee593caa8833be7ed34ee16488949a9a5488',
};
const MAKER_DOMAINS = {
  'MFR-001': ['panasonic.com'],
  'MFR-002': ['epson.com'],
  'MFR-003': ['sony.net', 'sony.com'],
  'MFR-004': ['barco.com'],
};
const CALCULATION_READY_PROFILE_IDS = ['OPT-001', 'OPT-002', 'OPT-003', 'OPT-004', 'OPT-005', 'OPT-006', 'OPT-009', 'OPT-010', 'OPT-011', 'OPT-012', 'OPT-013', 'OPT-014'];
const CALCULATION_BLOCKED_PROFILE_IDS = ['OPT-007', 'OPT-008'];
const APPENDIX_OVERLAP_PROJECTOR_IDS = ['PRJ-001', 'PRJ-002', 'PRJ-003', 'PRJ-004'];
const APPENDIX_NEW_PROJECTOR_IDS = [
  'PRJ-005',
  'PRJ-006',
  'PRJ-007',
  'PRJ-008',
  'PRJ-009',
  'PRJ-010',
  'PRJ-011',
  'PRJ-012',
  'PRJ-013',
];
const REFERENCE_ONLY_PROJECTOR_IDS = new Set(APPENDIX_NEW_PROJECTOR_IDS);

function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function readJson(relativePath) {
  try {
    return JSON.parse(read(relativePath));
  } catch (error) {
    fail(`${relativePath} could not be loaded: ${error.message}`);
    return null;
  }
}

function fail(message) {
  failures.push(message);
}

function hashJson(value) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function isObjectRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateObjectRows(rows, label) {
  let valid = true;
  rows.forEach((row, index) => {
    if (!isObjectRecord(row)) {
      fail(`${label} row ${index + 1} must be an object.`);
      valid = false;
    }
  });
  return valid;
}

function setsMatch(values, expectedValues) {
  return values.size === expectedValues.length && expectedValues.every((value) => values.has(value));
}

function validateProjectorReferenceAppendix(catalog, pilotProjectorIds, manufacturerRows) {
  const appendix = catalog.projectorReferenceAppendix;
  if (appendix === undefined) {
    fail('Throwline pilot catalog is missing projectorReferenceAppendix.');
    return;
  }
  if (!isObjectRecord(appendix)) {
    fail('Throwline pilot catalog projectorReferenceAppendix must be an object.');
    return;
  }

  if (appendix.catalogRole !== 'user_supplied_reference_only') {
    fail('Throwline projector reference appendix catalogRole must be user_supplied_reference_only.');
  }
  if (appendix.automaticPlanningInputsAllowed !== false) {
    fail('Throwline projector reference appendix must prohibit automatic planning inputs.');
  }
  if (appendix.sourceSha256 !== APPENDIX_SHA256) {
    fail('Throwline projector reference appendix source fingerprint does not match the supplied reference.');
  }
  if (appendix.sourceAttachment !== 'pasted-text.txt') {
    fail('Throwline projector reference appendix sourceAttachment must be pasted-text.txt.');
  }
  if (appendix.receivedOn !== '2026-08-24') {
    fail('Throwline projector reference appendix receivedOn must be 2026-08-24.');
  }
  if (appendix.overlapPolicy !== APPENDIX_OVERLAP_POLICY) {
    fail('Throwline projector reference appendix overlapPolicy changed from the reviewed disposition.');
  }
  if (appendix.reviewDisposition !== APPENDIX_REVIEW_DISPOSITION) {
    fail('Throwline projector reference appendix reviewDisposition changed from the reviewed disposition.');
  }
  if (!Array.isArray(appendix.rows)) {
    fail('Throwline projector reference appendix rows must be an array.');
    return;
  }

  const rows = appendix.rows;
  if (rows.length !== 13) {
    fail('Throwline projector reference appendix must contain exactly 13 rows.');
    return;
  }
  if (!validateObjectRows(rows, 'Throwline projector reference appendix')) return;

  rows.forEach((row, index) => {
    if (JSON.stringify(Object.keys(row)) !== JSON.stringify(APPENDIX_ROW_KEYS)) {
      fail(`Throwline projector reference appendix row ${index + 1} must use the exact ordered 25-field schema.`);
      return;
    }
    if (APPENDIX_ROW_KEYS.some((key) => typeof row[key] !== 'string')) {
      fail(`Throwline projector reference appendix row ${index + 1} fields must all be strings.`);
    }
  });
  if (hashJson(rows) !== APPENDIX_ROWS_SHA256) {
    fail('Throwline projector reference appendix rows changed from the supplied reference.');
  }

  const projectorIdValues = rows.map((row) => row.projector_id);
  const validProjectorIds = projectorIdValues.filter((value) => typeof value === 'string' && value.trim());
  const projectorIds = new Set(validProjectorIds);
  if (validProjectorIds.length !== 13 || projectorIds.size !== 13) {
    fail('Throwline projector reference appendix must contain 13 unique nonempty projector_id values.');
  }

  const canonicalModelKeyValues = rows.map((row) => row.canonical_model_key);
  const validCanonicalModelKeys = canonicalModelKeyValues.filter((value) => typeof value === 'string' && value.trim());
  if (canonicalModelKeyValues.some((value) => typeof value === 'string' && value !== value.trim())) {
    fail('Throwline projector reference appendix canonical_model_key values must not contain surrounding whitespace.');
  }
  if (validCanonicalModelKeys.length !== 13 || new Set(validCanonicalModelKeys).size !== 13) {
    fail('Throwline projector reference appendix must contain 13 unique nonempty canonical_model_key values.');
  }

  if (pilotProjectorIds) {
    const overlapIds = new Set([...projectorIds].filter((projectorId) => pilotProjectorIds.has(projectorId)));
    const newIds = new Set([...projectorIds].filter((projectorId) => !pilotProjectorIds.has(projectorId)));
    if (!setsMatch(overlapIds, APPENDIX_OVERLAP_PROJECTOR_IDS)) {
      fail(`Throwline projector reference appendix overlap IDs must be exactly ${APPENDIX_OVERLAP_PROJECTOR_IDS.join(', ')}.`);
    }
    if (!setsMatch(newIds, APPENDIX_NEW_PROJECTOR_IDS)) {
      fail(`Throwline projector reference appendix new IDs must be exactly ${APPENDIX_NEW_PROJECTOR_IDS.join(', ')}.`);
    }
  }

  if (manufacturerRows) {
    const manufacturerNamesById = new Map(manufacturerRows.map((row) => [row.manufacturer_id, row.manufacturer_name]));
    rows.forEach((row, index) => {
      if (typeof row.manufacturer_id !== 'string'
        || typeof row.manufacturer_name !== 'string'
        || manufacturerNamesById.get(row.manufacturer_id) !== row.manufacturer_name) {
        fail(`Throwline projector reference appendix row ${index + 1} manufacturer_id/name must resolve exactly to catalog.manufacturers.`);
      }
    });
  }
}

function requireMatch(source, pattern, message) {
  if (!pattern.test(source)) fail(message);
}

function registry() {
  const context = { self: {} };
  vm.createContext(context);
  vm.runInContext(read('js/sbd-registry.js'), context, { filename: 'js/sbd-registry.js' });
  return context.SBD_REGISTRY || context.self.SBD_REGISTRY;
}

function duplicateIds(source) {
  const ids = new Set();
  const duplicates = new Set();
  for (const match of source.matchAll(/\sid=["']([^"']+)["']/g)) {
    if (ids.has(match[1])) duplicates.add(match[1]);
    ids.add(match[1]);
  }
  return [...duplicates];
}

const main = read('ProjectorThrow/index.html');
const stage = read('ProjectorThrow/Stage3D.html');
const sidecar = read('ProjectorThrow/three-d-stage.js');
const avWorker = read('av-suite-worker.js');
const sceneState = read('ProjectorThrow/throwline-scene-state.js');
const browserProbe = read('scripts/probe_throwline_stage3d.js');
const sitemap = read('sitemap.xml');
const avRegistry = registry();
const catalogSource = read('ProjectorThrow/data/throwline-pilot-catalog.v1.json');
const catalog = readJson('ProjectorThrow/data/throwline-pilot-catalog.v1.json');
const packageJson = readJson('package.json');
const pagesWorkflow = read('.github/workflows/deploy-pages.yml');

if (catalogSource.includes('\uFFFD')) fail('Throwline pilot catalog contains Unicode replacement characters.');

function embeddedCatalog(source, label) {
  const match = source.match(/<!-- THROWLINE_CATALOG_START -->\s*<script id=["']throwlineCatalog["'] type=["']application\/json["']>([\s\S]*?)<\/script>\s*<!-- THROWLINE_CATALOG_END -->/);
  if (!match) {
    fail(`${label} is missing its embedded Throwline catalog snapshot.`);
    return null;
  }
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    fail(`${label} contains an invalid embedded Throwline catalog: ${error.message}`);
    return null;
  }
}

const mainCatalog = embeddedCatalog(main, 'Throwline main app');
const stageCatalog = embeddedCatalog(stage, 'Stage 3D');
if (mainCatalog && JSON.stringify(mainCatalog) !== JSON.stringify(catalog)) fail('Throwline main embedded catalog is stale.');
if (stageCatalog && JSON.stringify(stageCatalog) !== JSON.stringify(catalog)) fail('Stage 3D embedded catalog is stale.');
if (!fs.existsSync(path.join(ROOT, 'scripts/sync_throwline_catalog.js'))) fail('Throwline catalog sync script is missing.');
if (packageJson?.scripts?.['sync:throwline-catalog'] !== 'node scripts/sync_throwline_catalog.js') fail('Package catalog sync command is missing.');
if (packageJson?.scripts?.['check:throwline-catalog'] !== 'node scripts/sync_throwline_catalog.js --check') fail('Package catalog check command is missing.');
if (!String(packageJson?.scripts?.['verify:throwline'] || '').includes('sync_throwline_catalog.js --check')) fail('Throwline verification must reject stale embedded catalogs.');

if (catalog) {
  const expectedCounts = {
    manufacturers: 5,
    projectors: 4,
    lenses: 15,
    compatibility: 15,
    opticalProfiles: 14,
    sources: 18,
    researchExceptions: 9,
  };
  if (catalog.schemaVersion !== 1) fail('Throwline pilot catalog must use schema version 1.');
  if (catalog.meta?.sourceWorkbookSha256 !== '4a70b2b553df12beee1373592e251e30ed1d84257304848b9c32cbc1e3ea818d') {
    fail('Throwline pilot catalog workbook fingerprint does not match the audited source.');
  }
  if (JSON.stringify(catalog.meta?.counts) !== JSON.stringify(expectedCounts)) {
    fail(`Throwline pilot catalog counts must be ${JSON.stringify(expectedCounts)}.`);
  }
  const readyProfiles = Array.isArray(catalog.opticalProfiles) ? catalog.opticalProfiles.filter((profile) => profile && profile.automaticCalculationAllowed === true) : [];
  if (catalog.meta?.calculationReadyCount !== readyProfiles.length) fail('Throwline catalog calculationReadyCount must equal the number of calculation-ready profiles.');
  if (catalog.meta?.calculationReadyCount !== CALCULATION_READY_PROFILE_IDS.length) fail(`Throwline catalog must contain exactly ${CALCULATION_READY_PROFILE_IDS.length} calculation-ready profiles.`);
  if (!catalog.meta?.verificationPass?.id || !catalog.meta.verificationPass.rule) fail('Throwline catalog must record the verification pass and its rule.');

  const collections = [
    ['manufacturers', 'manufacturer_id'],
    ['projectors', 'projector_id'],
    ['lenses', 'lens_id'],
    ['compatibility', 'compatibility_id'],
    ['opticalProfiles', 'optical_profile_id'],
    ['sources', 'source_id'],
    ['researchExceptions', 'exception_id'],
  ];
  const ids = {};
  const collectionRows = {};
  const validCollections = {};
  collections.forEach(([name, key]) => {
    if (!Array.isArray(catalog[name])) {
      fail(`Throwline pilot catalog ${name} must be an array.`);
      ids[name] = new Set();
      collectionRows[name] = [];
      validCollections[name] = false;
      return;
    }

    const rows = catalog[name];
    collectionRows[name] = rows;
    const hasExpectedCount = rows.length === expectedCounts[name];
    if (!hasExpectedCount) fail(`Throwline pilot catalog ${name} count is invalid.`);
    const hasObjectRows = validateObjectRows(rows, `Throwline pilot catalog ${name}`);
    if (!hasObjectRows) {
      ids[name] = new Set();
      validCollections[name] = false;
      return;
    }

    const values = rows.map((row) => row[key]);
    ids[name] = new Set(values);
    const hasValidIds = !values.some((value) => typeof value !== 'string' || !value);
    const hasUniqueIds = ids[name].size === values.length;
    if (!hasValidIds) fail(`Throwline pilot catalog ${name} contains a missing ID.`);
    if (!hasUniqueIds) fail(`Throwline pilot catalog ${name} contains duplicate IDs.`);
    validCollections[name] = hasExpectedCount && hasValidIds && hasUniqueIds;
  });

  Object.entries(PILOT_ARRAY_SHA256).forEach(([name, expectedSha256]) => {
    const rows = Array.isArray(catalog[name]) ? catalog[name] : [];
    if (hashJson(rows.slice(0, PILOT_COUNTS[name])) !== expectedSha256) fail(`Throwline pilot catalog ${name} changed from the frozen pilot array.`);
  });

  for (const [name, digest] of Object.entries(EXPANSION_SHA256)) {
    const added = collectionRows[name].slice(PILOT_COUNTS[name]);
    if (hashJson(added) !== digest) fail(`Throwline reviewed catalog expansion differs in ${name}.`);
  }

  // confidence was a required field whose value nothing checked, so a typo shipped silently.
  Object.entries(CONFIDENCE_ROW_ID).forEach(([name, idField]) => {
    const rows = Array.isArray(catalog[name]) ? catalog[name] : [];
    rows.forEach((row, index) => {
      if (!row || row.confidence === undefined) return;
      if (!ALLOWED_CONFIDENCE.has(row.confidence)) {
        fail(`Throwline ${name} ${row[idField] || `row ${index + 1}`} has confidence ${JSON.stringify(row.confidence)} outside the documented vocabulary.`);
      }
    });
  });

  validateProjectorReferenceAppendix(
    catalog,
    validCollections.projectors ? ids.projectors : null,
    validCollections.manufacturers ? collectionRows.manufacturers : null,
  );

  const compatibilityRows = validCollections.compatibility ? collectionRows.compatibility : [];
  const opticalProfileRows = validCollections.opticalProfiles ? collectionRows.opticalProfiles : [];
  const compatibilityById = new Map(compatibilityRows.map((row) => [row.compatibility_id, row]));
  if (validCollections.compatibility && validCollections.projectors && validCollections.lenses) {
    compatibilityRows.forEach((row) => {
      if (!ids.projectors.has(row.projector_id)) fail(`Compatibility ${row.compatibility_id} references a missing projector.`);
      if (!ids.lenses.has(row.lens_id)) fail(`Compatibility ${row.compatibility_id} references a missing lens.`);
      if (REFERENCE_ONLY_PROJECTOR_IDS.has(row.projector_id)) fail(`Compatibility ${row.compatibility_id} must not reference appendix-only projector ${row.projector_id}.`);
    });
  }
  if (validCollections.opticalProfiles && validCollections.projectors && validCollections.lenses && validCollections.compatibility) {
    opticalProfileRows.forEach((profile) => {
      if (!ids.projectors.has(profile.projector_id)) fail(`Profile ${profile.optical_profile_id} references a missing projector.`);
      if (!ids.lenses.has(profile.lens_id)) fail(`Profile ${profile.optical_profile_id} references a missing lens.`);
      const compatibility = compatibilityById.get(profile.compatibility_id);
      if (!compatibility) {
        fail(`Profile ${profile.optical_profile_id} references missing compatibility.`);
      } else if (compatibility.projector_id !== profile.projector_id || compatibility.lens_id !== profile.lens_id) {
        fail(`Profile ${profile.optical_profile_id} compatibility ${profile.compatibility_id} must reference the same projector and lens.`);
      }
      if (REFERENCE_ONLY_PROJECTOR_IDS.has(profile.projector_id)) fail(`Profile ${profile.optical_profile_id} must not reference appendix-only projector ${profile.projector_id}.`);
      if (!Number.isFinite(profile.throw_ratio_min) || !Number.isFinite(profile.throw_ratio_max) || profile.throw_ratio_min <= 0 || profile.throw_ratio_max < profile.throw_ratio_min) {
        fail(`Profile ${profile.optical_profile_id} has an invalid throw-ratio range.`);
      }
      const projectorRow = collectionRows.projectors.find((row) => row.projector_id === profile.projector_id);
      const sourcesById = new Map((collectionRows.sources || []).map((row) => [row.source_id, row]));
      if (CALCULATION_READY_PROFILE_IDS.includes(profile.optical_profile_id)) {
        // Calculation-ready profiles must carry maker evidence that the ratio is distance over image width.
        if (profile.automaticCalculationAllowed !== true || profile.calculationState !== 'verified_image_width') fail(`Profile ${profile.optical_profile_id} must be calculation-ready.`);
        if (profile.throw_ratio_basis !== 'image_width') fail(`Profile ${profile.optical_profile_id} must declare an image_width basis.`);
        if (!Number.isFinite(profile.basisAspect) || profile.basisAspect <= 0 || !profile.basisAspectLabel) fail(`Profile ${profile.optical_profile_id} must declare its basis picture shape.`);
        const evidence = profile.verificationEvidence;
        if (!evidence || !evidence.checkedOn || !evidence.method || !evidence.excerpt || !Array.isArray(evidence.crossChecks) || !evidence.crossChecks.length) {
          fail(`Profile ${profile.optical_profile_id} is missing verification evidence.`);
        } else {
          const source = sourcesById.get(evidence.source_id);
          const domains = MAKER_DOMAINS[projectorRow?.manufacturer_id] || [];
          let host = '';
          try { host = new URL(source?.url || '').hostname; } catch (error) { host = ''; }
          if (!source || !domains.some((domain) => host === domain || host.endsWith(`.${domain}`))) fail(`Profile ${profile.optical_profile_id} evidence must cite a document on the maker's own domain (${domains.join(', ')}).`);
          const variants = Array.isArray(profile.aspectVariants) ? profile.aspectVariants : [];
          const basisVariant = variants.find((item) => Number.isFinite(item.aspect) && Math.abs(item.aspect - profile.basisAspect) <= 0.02);
          if (!basisVariant) {
            fail(`Profile ${profile.optical_profile_id} has no aspect variant for its basis picture shape.`);
          } else if (basisVariant.throw_ratio_min !== profile.throw_ratio_min || basisVariant.throw_ratio_max !== profile.throw_ratio_max) {
            fail(`Profile ${profile.optical_profile_id} basis variant ratio does not match the profile ratio.`);
          }
          evidence.crossChecks.forEach((check, index) => {
            const min = check.distanceMinM / check.imageWidthM;
            const max = check.distanceMaxM / check.imageWidthM;
            if (!(Math.abs(min - check.ratioMinPublished) / check.ratioMinPublished <= 0.02) || !(Math.abs(max - check.ratioMaxPublished) / check.ratioMaxPublished <= 0.02)) {
              fail(`Profile ${profile.optical_profile_id} cross-check ${index + 1} does not reproduce the published ratio within 2 percent.`);
            }
            // Evidence must vouch for the ratio resolveProfileRatio() calculates with, not a number that only
            // lives in the evidence block: the named picture shape's variant, or the profile's own basis ratio.
            const basis = { label: profile.basisAspectLabel, throw_ratio_min: profile.throw_ratio_min, throw_ratio_max: profile.throw_ratio_max };
            const target = check.aspectLabel ? variants.find((item) => item.label === check.aspectLabel) : basis;
            if (!target) {
              fail(`Profile ${profile.optical_profile_id} cross-check ${index + 1} names picture shape ${check.aspectLabel} that the profile does not carry.`);
            } else if (check.ratioMinPublished !== target.throw_ratio_min || check.ratioMaxPublished !== target.throw_ratio_max) {
              fail(`Profile ${profile.optical_profile_id} cross-check ${index + 1} published ratio ${check.ratioMinPublished}-${check.ratioMaxPublished} does not match the ${target.label} ratio ${target.throw_ratio_min}-${target.throw_ratio_max} the app uses.`);
            }
          });
        }
        (Array.isArray(profile.aspectVariants) ? profile.aspectVariants : []).forEach((item) => {
          if (!Number.isFinite(item.aspect) || !Number.isFinite(item.throw_ratio_min) || !Number.isFinite(item.throw_ratio_max) || item.throw_ratio_min <= 0 || item.throw_ratio_max < item.throw_ratio_min || !item.label) {
            fail(`Profile ${profile.optical_profile_id} has an invalid aspect variant.`);
          }
        });
        // Maker shift limits must say how up and sideways shift combine, with the evidence level stated honestly.
        if (Number.isFinite(profile.lens_shift_vertical_percent_max)) {
          const rule = profile.lens_shift_combined_rule;
          const ruleSource = sourcesById.get(rule?.source_id);
          if (!rule || !['linear', 'ellipse'].includes(rule.shape) || !['maker_formula', 'maker_note', 'assumed'].includes(rule.basis) || !String(rule.note || '').trim() || !ruleSource) {
            fail(`Profile ${profile.optical_profile_id} must carry a lens_shift_combined_rule with a shape, an evidence basis, a note, and a source.`);
          } else if (rule.basis === 'maker_formula' && (rule.shape !== 'linear' || !String(rule.formula || '').trim())) {
            fail(`Profile ${profile.optical_profile_id} claims a maker formula for combined shift but does not record it.`);
          }
        }
      } else {
        if (!CALCULATION_BLOCKED_PROFILE_IDS.includes(profile.optical_profile_id)) fail(`Profile ${profile.optical_profile_id} is not in the reviewed ready or blocked lists.`);
        if (profile.automaticCalculationAllowed !== false) fail(`Profile ${profile.optical_profile_id} must be calculation-blocked.`);
        if (!['manufacturer_unspecified', 'conflicting', 'partial'].includes(profile.calculationState)) {
          fail(`Profile ${profile.optical_profile_id} has an invalid calculation state.`);
        }
        if (!String(profile.calculationGateReason || '').trim()) fail(`Profile ${profile.optical_profile_id} must explain why it is blocked.`);
      }
    });
    collectionRows.projectors.forEach((row) => {
      const body = row.body;
      if (!body || ![body.width_mm, body.height_mm, body.depth_mm, body.weight_kg].every((value) => Number.isFinite(value) && value > 0) || !body.source_id) fail(`Projector ${row.projector_id} must carry maker-published body dimensions with a source.`);
    });
  }
}

if (!avRegistry || !Array.isArray(avRegistry.tools)) fail('SBD_REGISTRY.tools did not load.');

requireMatch(main, /<!DOCTYPE html>/i, 'ProjectorThrow/index.html is missing its HTML document type.');
requireMatch(main, /<html\b[^>]*\blang=["']en["'][^>]*>/i, 'Throwline must remain a standalone HTML document without shared-theme opt-in attributes.');
requireMatch(main, /const DEFAULT_WORKSPACE = ["']Stage3D\.html["']/, 'Throwline must make Stage 3D the default workspace.');
requireMatch(main, /query\.get\(["']workspace["']\) === ["']planner["']/, 'Throwline must retain an explicit planner launch route.');
requireMatch(main, /window\.location\.hash\.length > 1/, 'Throwline must preserve existing hash-based planner share links.');
requireMatch(main, /window\.location\.replace\(`\$\{DEFAULT_WORKSPACE\}\$\{window\.location\.search\}`\)/, 'Throwline default launch must preserve query parameters when opening Stage 3D.');
if (/data-av-theme|data-av-tool|av-theme\.css/i.test(main)) fail('Throwline must not load or opt into the shared AV theme.');
if (/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/i.test(main)) fail('Throwline main app must not load an external stylesheet.');
const mainScriptSources = Array.from(main.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi), (match) => match[1]);
if (JSON.stringify(mainScriptSources) !== JSON.stringify(['./throwline-scene-state.js', '../js/vendor/gsap.min.js'])) {
  fail('Throwline main app must load only its shared scene-state contract and locally bundled GSAP runtime.');
}
if (!fs.existsSync(path.join(ROOT, 'js/vendor/gsap.min.js'))) fail('Throwline locally bundled GSAP runtime is missing.');
if (!avRegistry?.offlineAssets?.().includes('./js/vendor/gsap.min.js')) fail('Throwline GSAP runtime must remain in the AV offline asset manifest.');
if (/unpkg\.com|three(?:\.module)?\.js/i.test(main)) fail('Throwline main app must not depend on Three.js or unpkg.');
requireMatch(main, /const APP_VERSION = 4;/, 'Throwline must retain state schema 4.');
requireMatch(main, /html,\s*body\s*\{[\s\S]*?overflow:\s*hidden;/, 'Throwline must keep the document viewport locked without page scrolling.');
requireMatch(main, /--console-raised:\s*#fffdf8;[\s\S]*?--signal:\s*#216f9d;/, 'Throwline must retain the light optical-console surface and signal tokens.');
requireMatch(main, /html\[data-theme=["']dark["']\]\s*\{[\s\S]*?--console-raised:\s*#20242b;[\s\S]*?--signal:\s*#6bb8eb;/, 'Throwline must retain the dark optical-console surface and signal tokens.');
requireMatch(main, /\.readout::before\s*\{[\s\S]*?border-radius:\s*50%;/, 'Throwline must retain the live readout lens treatment.');
requireMatch(main, /\.badge::before\s*\{[\s\S]*?box-shadow:\s*0 0 8px currentColor;/, 'Throwline must retain illuminated status indicators.');
requireMatch(main, /class=["']workspace-tabs["'][^>]*role=["']tablist["']/, 'Throwline must expose setup stages as an accessible tablist.');
requireMatch(main, /class=["']result-tabs["'][^>]*role=["']tablist["']/, 'Throwline must expose diagnostics as an accessible tablist.');
requireMatch(main, /function\s+setSetupPanel\s*\(/, 'Throwline must retain setup-panel navigation.');
requireMatch(main, /function\s+setResultPanel\s*\(/, 'Throwline must retain diagnostic-panel navigation.');
requireMatch(main, /function\s+setMobileView\s*\(/, 'Throwline must retain the compact Setup, Live, and Inspect workspace switcher.');
requireMatch(main, /window\.gsap\.matchMedia\s*\(/, 'Throwline motion must use GSAP matchMedia for reduced-motion handling.');
['catalogProjector', 'catalogLens', 'catalogEvidence', 'calculationGate'].forEach((id) => {
  requireMatch(main, new RegExp(`id=["']${id}["']`), `Throwline main app is missing the ${id} catalog control.`);
});
['parseCatalog', 'eligibleProfile', 'resolveCatalogSelection', 'calculationInputFor'].forEach((name) => {
  requireMatch(main, new RegExp(`function\\s+${name}\\s*\\(`), `Throwline main app is missing the ${name} safety boundary.`);
});
['legacy_unverified', 'manufacturer_unspecified', 'manual', 'field_verified'].forEach((state) => {
  if (!main.includes(state)) fail(`Throwline main app is missing the ${state} calculation state.`);
});
requireMatch(main, /calculationState:\s*["']legacy_unverified["']/, 'Legacy built-in lenses must be explicitly calculation-blocked.');
requireMatch(main, /CAN[’']T CALCULATE YET/, 'Throwline must visibly identify calculation-blocked catalog selections in plain language.');
requireMatch(main, /function\s+solveGear\s*\([^)]+\)[\s\S]*?eligibleProfile\s*\(/, 'The gear solver must use the centralized automatic-calculation eligibility policy.');
requireMatch(main, /catalogProjectorId:\s*c\.catalogSelection\.projector/, 'Saved Throwline jobs must preserve the exact catalog projector selection.');
requireMatch(main, /catalogLensId:\s*c\.catalogSelection\.lens/, 'Saved Throwline jobs must preserve the exact catalog lens selection.');
requireMatch(main, /calculationState:\s*c\.calculationMode/, 'Saved Throwline jobs must preserve their calculation state.');
requireMatch(main, /put\(["']cp["'],\s*s\.catalogProjectorId\).*put\(["']cl["'],\s*s\.catalogLensId\).*put\(["']cs["'],\s*s\.calculationState\)/, 'Share links must preserve exact catalog IDs and calculation state.');
requireMatch(main, /calculationState:\s*p\.get\(["']cs["']\)\s*\|\|\s*["']legacy_unverified["']/, 'Legacy share links must migrate to calculation-blocked state.');
requireMatch(main, /\["actualDist",\s*"actualWidth",\s*"actualFl",\s*"verifiedBy"\][\s\S]*?verifiedAt\s*=\s*["']["']/, 'Editing field measurements must invalidate the field-verification stamp.');
requireMatch(main, /theme:\s*["']throwline:theme:v1["']/, 'Throwline theme storage key is missing.');
requireMatch(main, /localStorage\.getItem\(["']throwline:theme:v1["']\) === ["']dark["']/, 'Throwline startup must restore an explicit dark preference only.');
requireMatch(main, /localStorage\.setItem\(STORAGE\.theme, dark \? ["']dark["'] : ["']light["']\)/, 'Throwline theme toggle must persist its explicit choice.');
if (/localStorage\.removeItem\(["']throwline:theme:v1["']\)/.test(main)) fail('Throwline must not remove a saved theme preference.');
if (/matchMedia\(["'`]\s*\(prefers-color-scheme/i.test(main)) fail('Throwline must not override its explicit light default from the operating-system theme.');
requireMatch(main, /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'/i, 'Throwline main CSP is missing the offline standalone policy.');
['canonical', 'og:type', 'og:title', 'og:description', 'og:url', 'twitter:card', 'twitter:title', 'twitter:description'].forEach((token) => {
  if (!main.includes(token)) fail(`Throwline main metadata is missing ${token}.`);
});
requireMatch(main, /href=["']Stage3D\.html["']/, 'Throwline main app does not link to its optional Stage 3D companion.');
const cameras = Array.from(main.matchAll(/data-camera=["']([^"']+)["']/g), (match) => match[1]);
const expectedCameras = ['three-quarter', 'side', 'front', 'top', 'operator'];
if (cameras.length !== expectedCameras.length || expectedCameras.some((camera) => !cameras.includes(camera))) {
  fail(`Throwline must retain five inline SVG cameras (${expectedCameras.join(', ')}).`);
}
const duplicatedIds = duplicateIds(main);
if (duplicatedIds.length) fail(`Throwline has duplicate IDs: ${duplicatedIds.join(', ')}.`);

requireMatch(stage, /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*script-src 'self' 'unsafe-inline'[^>]*connect-src 'self'/i, 'Stage 3D CSP must keep the runtime local and offline-ready.');
if (/unpkg\.com|cdn\.jsdelivr\.net/.test(stage) || /unpkg\.com|cdn\.jsdelivr\.net/.test(sidecar)) fail('Stage 3D must not depend on a remote module CDN.');
requireMatch(stage, /"three":\s*"\.\/vendor\/three\/three\.module\.min\.js"/, 'Stage 3D import map must use the locally vendored Three.js engine.');
requireMatch(stage, /<script\s+src=["']\.\/throwline-scene-state\.js["']><\/script>[\s\S]*?<script\s+src=["']\.\.\/js\/vendor\/gsap\.min\.js["']><\/script>[\s\S]*?<script\s+src=["']\.\/three-d-stage\.js["']><\/script>/, 'Stage 3D must load the scene contract, local GSAP runtime, and sidecar in order.');
requireMatch(stage, /<script\s+src=["']\.\/three-d-stage\.js["']><\/script>/, 'Stage 3D must load its colocated sidecar.');
requireMatch(stage, /href=["']index\.html\?workspace=planner["']/, 'Stage 3D must expose the detailed Throwline planner.');
requireMatch(stage, /fallback=["']index\.html\?workspace=planner["']/, 'Stage 3D must offer the offline planner fallback.');
requireMatch(sidecar, /this\.getAttribute\(["']fallback["']\) \|\| ["']index\.html\?workspace=planner["']/, 'Stage 3D renderer failures must return to the explicit planner route.');
requireMatch(sidecar, /new THREE\.WebGLRenderer\(\{ antialias: true, alpha: true \}\)[\s\S]*?antialias: false[\s\S]*?powerPreference: ['"]low-power['"]/, 'Stage 3D must retry WebGL startup with lower graphics demand before using the 2D fallback.');
requireMatch(stage, /id=["']stageFallback["'][\s\S]*?id=["']stageFallbackDrawing["'][\s\S]*?2D plan view active/, 'Stage 3D must contain a visible live 2D fallback for browsers without WebGL 2.');
requireMatch(stage, /function\s+updateFallbackDiagram\s*\([\s\S]*?data-fallback-projector[\s\S]*?stageFallbackSvgDescription/, 'Stage 3D must redraw fallback projectors and its accessible scene description from live scene state.');
requireMatch(stage, /stage-dependency-error[\s\S]*?activateStageFallback\(\)[\s\S]*?2D plan view is active/, 'Stage 3D renderer startup failure must activate the live 2D plan.');
requireMatch(stage, /function\s+activateStageFallback\s*\([\s\S]*?\[data-cam\],[^\n]*#tenvelope,#tshift,#tdimensions[^\n]*\)[\s\S]*?control\.disabled=true/, 'Stage 3D fallback must disable controls that only operate the unavailable 3D view.');
requireMatch(stage, /Preparing offline use · local engine/i, 'Stage 3D must start with truthful offline-preparation wording.');
requireMatch(stage, /navigator\.serviceWorker\.register\(['"]\.\.\/av-suite-worker\.js['"]\)/, 'Stage 3D must register the existing AV offline worker on direct visits.');
requireMatch(stage, /function\s+controllingWorkerVersion\s*\([\s\S]*?navigator\.serviceWorker\?\.controller[\s\S]*?SBD_OFFLINE_VERSION/, 'Stage 3D must read the controlling service worker version before claiming offline readiness.');
requireMatch(stage, /if\(version!==OFFLINE_CACHE_VERSION\)return false;[\s\S]*?setOfflineStatus\(['"]ready['"]/, 'Stage 3D must claim Offline ready only for the current cache version.');
if (!stage.includes(`const OFFLINE_CACHE_VERSION = '${avRegistry?.version}';`)) fail('Stage 3D offline readiness must pin the current AV cache version.');
requireMatch(avWorker, /SBD_OFFLINE_VERSION[\s\S]*?SBD_REGISTRY\.version/, 'The AV service worker must report its active offline cache version.');
requireMatch(stage, /id=["']offlineBadge["'][^>]*role=["']status["'][^>]*aria-live=["']polite["']/, 'Stage 3D must expose its offline state visibly and accessibly.');
const localThreeAssets = [
  'ProjectorThrow/vendor/three/three.module.min.js',
  'ProjectorThrow/vendor/three/three.core.min.js',
  'ProjectorThrow/vendor/three/addons/controls/OrbitControls.js',
  'ProjectorThrow/vendor/three/addons/exporters/OBJExporter.js',
  'ProjectorThrow/vendor/three/addons/exporters/GLTFExporter.js',
  'ProjectorThrow/vendor/qrcode-generator/qrcode.js',
];
localThreeAssets.forEach((asset) => {
  if (!fs.existsSync(path.join(ROOT, asset))) fail(`Stage 3D local engine asset is missing: ${asset}.`);
  if (!avRegistry?.offlineAssets?.().includes(`./${asset}`)) fail(`Stage 3D offline manifest is missing ./${asset}.`);
});
requireMatch(sidecar, /renderer\.shadowMap\.type = THREE\.PCFShadowMap;/, 'Stage 3D must use PCFShadowMap.');
try {
  let Viewer;
  vm.runInNewContext(sidecar, { HTMLElement: class {}, customElements: { define(name, component) { if (name === 'three-d-stage') Viewer = component; } } });
  const host = {};
  Viewer.prototype.setActivationTargets.call(host, [
    { id: 'lane-A', objects: [{ isObject3D: true }] },
    { id: 'lane-A', objects: [{ isObject3D: true }] },
    { id: 'invalid', objects: [{}] },
  ], { context: 'inspection.fixture.v1' });
  if (host._activationTargets.length !== 1 || host._activationTargets[0].id !== 'lane-A' || host._activationContext !== 'inspection.fixture.v1') fail('Inspection target registration must retain exact IDs/context and reject duplicates or non-scene objects.');
  if (!Viewer.observedAttributes.includes('paused')) fail('Embedded viewers must support hidden-panel suspension.');
} catch (error) { fail(`Throwline inspection API failed: ${error.message}`); }
if (/PCFSoftShadowMap/.test(stage) || /PCFSoftShadowMap/.test(sidecar)) fail('Stage 3D must not use deprecated PCFSoftShadowMap.');
const stageCameraIds = Array.from(stage.matchAll(/<button\b[^>]*\bdata-cam=["']([^"']+)["'][^>]*>/g), (match) => match[1]);
const expectedStageCameraIds = ['three', 'side', 'front', 'top', 'op'];
if (stageCameraIds.length !== expectedStageCameraIds.length || expectedStageCameraIds.some((id, index) => stageCameraIds[index] !== id)) {
  fail(`Stage 3D camera contract must remain ${expectedStageCameraIds.join(', ')}; found ${stageCameraIds.join(', ') || 'none'}.`);
}
if (/data-cam=["']flown["']/.test(stage)) fail('Stage 3D must not add a flown-projector preset.');
[
  ['beam_volume', 'Stage 3D must render a named beam volume.'],
  ['beam_edges', 'Stage 3D must render named structural beam edges.'],
  ['optical_centerline', 'Stage 3D must render a named optical centerline.'],
  ['projected_image', 'Stage 3D must render a named projected-image plane.'],
  ['spill_left', 'Stage 3D must render named left spill geometry.'],
  ['spill_right', 'Stage 3D must render named right spill geometry.'],
  ['missing_coverage', 'Stage 3D must render named missing-coverage geometry.'],
].forEach(([token, message]) => {
  if (!stage.includes(token)) fail(message);
});
requireMatch(stage, /dataset\.projectionState\s*=/, 'Stage 3D must expose its derived projection state to styling and diagnostics.');
requireMatch(stage, /id=["']sceneSummary["'][^>]*role=["']status["']/, 'Stage 3D must expose an accessible scene summary status region.');
requireMatch(stage, /id=["']stageCalculationGate["'][^>]*role=["']status["']/, 'Stage 3D must expose its calculation gate as an accessible status.');
if (!stage.includes('MANUAL SIMULATION')) fail('Direct-open Stage 3D must be explicitly labeled MANUAL SIMULATION.');
['parseStageCatalog', 'resolveStageTransfer', 'opticalGeometryAllowed'].forEach((name) => {
  requireMatch(stage, new RegExp(`function\\s+${name}\\s*\\(`), `Stage 3D is missing the ${name} safety boundary.`);
});
requireMatch(stage, /dataset\.calculationMode\s*=/, 'Stage 3D must expose its calculation mode for diagnostics.');
requireMatch(stage, /new\s+URLSearchParams\(location\.search\)/, 'Stage 3D must validate planner transfer parameters.');
requireMatch(stage, /requestedMode\s*===\s*["']legacy_unverified["'][\s\S]*?Broad legacy source rows are reference-only/, 'Stage 3D must preserve the legacy-unverified gate reason from planner transfers.');
requireMatch(stage, /if\s*\(opticalGeometryAllowed\(\)\)[\s\S]*?buildProjection\s*\(/, 'Stage 3D must gate projection geometry through opticalGeometryAllowed().');
requireMatch(sceneState, /optical\.min\s*\*\s*optical\.basisWidth/, 'Throwline throw limits must use the transferred projected-raster width basis.');
requireMatch(stage, /geometry\.envelope\.wideDistance/, 'Stage 3D throw limits must come from the shared scene-state envelope.');
requireMatch(stage, /state\.dist\s*\/\s*state\.basisW/, 'Stage 3D required ratio must use the projected-raster width basis.');
requireMatch(stage, /type:\s*['"]snap-distance['"]/, 'Stage 3D snap controls must use the exact optical-stop intent instead of quarter-foot rounding.');
requireMatch(stage, /SceneState\.roomConflicts\(/, 'Stage 3D must derive room conflicts from the shared scene-state contract.');
requireMatch(stage, /geometry\.shift\b/, 'Stage 3D must judge lens shift through the direction-aware scene-state assessment.');
requireMatch(stage, /requestedMode\s*===\s*['"]field_verified['"][\s\S]*?length\(['"]md['"][\s\S]*?length\(['"]mw['"][\s\S]*?Date\.parse\(stamp\)/, 'Stage 3D must require measurement evidence and a real timestamp before honoring a FIELD VERIFIED transfer.');
requireMatch(main, /put\(["']md["'][\s\S]*?put\(["']mw["'][\s\S]*?put\(["']vb["']/, 'The planner must transfer the field measurement evidence with a field-verified Stage 3D link.');
['roomConflicts', 'PLACEMENT_TOLERANCE', "'snap-distance'", 'resolveProfileRatio', 'bodyExtents', "'set-body'", 'clearance', 'assessCombinedShift', "'shift-combined'", 'normalizeCombinedRule'].forEach((token) => {
  if (!sceneState.includes(token)) fail(`Throwline scene-state contract is missing ${token}.`);
});
if (!fs.existsSync(path.join(ROOT, 'scripts/probe_throwline_stage3d.js'))) fail('The Stage 3D browser regression probe is missing.');
requireMatch(browserProbe, /no-WebGL mode visibly replaces the failed canvas with a populated 2D plan[\s\S]*?2D fallback redraws from the same live scene state/, 'The browser probe must hard-fail unless the no-WebGL 2D fallback is visible, populated, and live.');
if (packageJson?.scripts?.['test:throwline-browser'] !== 'node scripts/probe_throwline_stage3d.js --no-sandbox && node scripts/probe_throwline_stage3d.js --no-sandbox --no-webgl') fail('Throwline browser verification must hard-fail WebGL and degraded-renderer probe runs.');
requireMatch(pagesWorkflow, /Verify Throwline browser runtime[\s\S]*?run:\s*npm run test:throwline-browser/, 'The Pages release gate must run the hard-fail Throwline browser regression suite.');
const stageTryIndex = stage.indexOf('const { THREE } = await stage.ready');
['function rebuildFacts(', 'function readout(', 'function updateWorkspaceFacts(', 'function applySceneIntent(', 'SceneState.createSceneState('].forEach((token) => {
  const index = stage.indexOf(token);
  if (index < 0 || stageTryIndex < 0 || index > stageTryIndex) fail(`Stage 3D must hydrate ${token.trim()} before awaiting the WebGL renderer so calculations survive a renderer failure.`);
});
requireMatch(stage, /SceneState\.assessInstallation\(/, 'Stage 3D headline must come from the aggregate installation check.');
requireMatch(stage, /bounded\(['"]tolPct['"]/, 'Stage 3D must accept the transferred planning tolerance.');
requireMatch(stage, /SceneState\.resolveProfileRatio\(profile,\s*rasterAspect\)/, 'Stage 3D must resolve verified catalog ratios by picture shape.');
requireMatch(stage, /id=["']roomC["']/, 'Stage 3D must expose the keep-clear margin control.');
requireMatch(stage, /bindSceneLengths\(bodyLengths,\s*['"]set-body['"]\)/, 'Stage 3D must edit projector bodies through the scene contract.');
requireMatch(stage, /buildProjector\(bodyDims\(/, 'Stage 3D must draw projector bodies at their scene dimensions.');
requireMatch(main, /put\(["']bw["']/, 'The planner must transfer maker body dimensions to Stage 3D.');
requireMatch(stage, /function\s+catalogShiftFor\s*\(/, 'Stage 3D must read maker shift limits from the catalog pair.');
requireMatch(stage, /params\.get\(['"]sc['"]\)\s*\|\|\s*catalogShift\?\.combined/, 'Stage 3D must take the combined shift rule from the link or the catalog profile.');
requireMatch(stage, /geometry\.shift[\s\S]*?combined/, 'Stage 3D must report the combined up-and-sideways shift judgement.');
requireMatch(stage, /shape===['"]linear['"][\s\S]*?shape===['"]ellipse['"]/, 'Stage 3D must draw the combined shift envelope in the maker rule shape.');
['shiftLeft', 'shiftRight', 'shiftCatalogNote'].forEach((id) => {
  requireMatch(main, new RegExp(`id=["']${id}["']`), `The planner is missing the ${id} shift control.`);
});
requireMatch(main, /function\s+catalogShiftProfileFor\s*\(/, 'The planner must fill shift limits from the catalog pair.');
requireMatch(main, /put\(["']sl["'][\s\S]*?put\(["']sr["'][\s\S]*?put\(["']sc["']/, 'The planner must transfer sideways limits and the combined rule to Stage 3D.');
requireMatch(main, /sceneApi\.resolveProfileRatio\(catalogSelection\.profile,\s*raster\.asp\)/, 'The planner must resolve verified catalog ratios by picture shape.');
requireMatch(main, /put\(["']tolPct["']/, 'The planner must transfer its planning tolerance to Stage 3D.');
['assessInstallation', "'set-tolerance'", 'axisOverlapInterval', 'COVERAGE_TOLERANCE'].forEach((token) => {
  if (!sceneState.includes(token)) fail(`Throwline scene-state contract is missing ${token}.`);
});
if (/id=["']hState["'][^>]*>FITS SUPPLIED RANGE</.test(stage)) fail('Stage 3D must not ship a hard-coded verdict in its markup.');
requireMatch(main, /id=["']stage3dLink["']/, 'The planner Stage 3D link must be state-aware.');
requireMatch(main, /function\s+stage3dUrlFor\s*\(/, 'The planner must serialize validated Stage 3D transfer state.');
requireMatch(main, /ThrowlineSceneState[\s\S]*?createSceneState/, 'The planner must normalize Stage 3D transfer values through the shared scene-state contract.');
requireMatch(sidecar, /Use keys 1 through 5 for cameras/, 'Stage 3D canvas instructions must expose all five camera shortcuts.');
requireMatch(stage, /<details\b[^>]*class=["'][^"']*adjust-panel/, 'Stage 3D controls must use a native Adjust disclosure.');
requireMatch(stage, /function\s+syncAdjustLayout\s*\(/, 'Stage 3D must synchronize the Adjust disclosure when crossing its mobile breakpoint.');
requireMatch(stage, /id=["']fieldVerifyToggle["']/, 'Stage 3D must expose a Field Verify control.');
requireMatch(stage, /id=["']fieldVerificationError["'][^>]*role=["']alert["'][^>]*hidden/, 'Stage 3D Field Verify must expose a visible validation alert.');
requireMatch(stage, /function\s+showFieldVerificationError\s*\([\s\S]*?aria-invalid[\s\S]*?\.focus\(\)/, 'Stage 3D Field Verify must mark invalid fields and focus the first error.');
requireMatch(stage, /class=["'][^"']*scene-toolbar/, 'Stage 3D must expose camera and layer controls beside the scene.');
requireMatch(stage, /class=["'][^"']*mobile-exports/, 'Stage 3D must place phone export actions after scene controls.');
requireMatch(stage, /<dialog\b[^>]*id=["']onboardingDialog["'][^>]*aria-labelledby=["']onboardingTitle["'][^>]*aria-describedby=["']onboardingIntro["']/, 'Stage 3D must expose an accessible first-run onboarding dialog.');
requireMatch(stage, /id=["']quickStartToggle["']/, 'Stage 3D must expose a persistent Quick Start control.');
['screen','projector','verify'].forEach((target) => {
  requireMatch(stage, new RegExp(`data-onboarding-target=["']${target}["']`), `Stage 3D onboarding is missing the ${target} workflow step.`);
});
requireMatch(stage, /const ONBOARDING_STORAGE_KEY = ["']throwline:stage-onboarding:v1["']/, 'Stage 3D onboarding must use its registered versioned storage key.');
requireMatch(stage, /window\.gsap\.matchMedia\(\)/, 'Stage 3D onboarding motion must use GSAP matchMedia.');
requireMatch(stage, /function\s+beginWorkflowStep\s*\(/, 'Stage 3D onboarding must launch real workflow controls.');
requireMatch(stage, /requestAnimationFrame\(\(\)=>\{if\(!onboardingDialog\.open\)return;animateOnboarding\(\);onboardingStart\.focus\(\);\}\)/, 'Stage 3D onboarding must not move focus after a same-frame dismissal.');
requireMatch(stage, /html,body\{overflow:hidden\}/, 'Stage 3D must lock the document to one viewport.');
requireMatch(stage, /height:100dvh;[^}]*grid-template-areas:"header" "stage" "dock"/, 'Stage 3D phone layout must keep the stage permanent above the dock.');
requireMatch(stage, /class=["']mobile-dock["'][^>]*>[\s\S]*data-mobile-panel-button=["']adjust["'][\s\S]*data-mobile-panel-button=["']view["'][\s\S]*data-mobile-panel-button=["']facts["'][\s\S]*data-mobile-panel-button=["']export["']/, 'Stage 3D phone workspace must expose Adjust, View, Facts, and Export sheets.');
requireMatch(stage, /body\[data-mobile-panel=adjust\][\s\S]*body\[data-mobile-panel=view\][\s\S]*body\[data-mobile-panel=facts\][\s\S]*body\[data-mobile-panel=export\]/, 'Stage 3D phone sheets must use one exclusive mobile-panel state.');
requireMatch(stage, /dataset\.fieldVerify\s*=/, 'Stage 3D must expose Field Verify state on the document.');
requireMatch(stage, /function\s+revealFieldVerification\s*\([\s\S]*?selectWorkflowPanel\(['"]deliver['"]\)[\s\S]*?measuredDistance[\s\S]*?\.focus\(\{preventScroll:true\}\)/, 'Stage 3D Field Verify must select Deliver and reveal the measured distance through focus without scrolling.');
requireMatch(stage, /if\s*\(enabled\s*&&\s*announceChange\)\s*revealFieldVerification\(\)/, 'Stage 3D Field Verify must reveal the verification fields when the operator enables it.');
requireMatch(main, /id=["']plannerFieldVerify["']/, 'Throwline main app must expose a Field Verify mode control.');
requireMatch(main, /dataset\.fieldVerify\s*=/, 'Throwline main app must expose Field Verify state on the document.');
requireMatch(main, /@media\(max-width:760px\)[\s\S]*?body\[data-field-verify=["']true["']\]\s+main\s*\{[^}]*grid-template-columns:\s*1fr/s, 'Throwline main Field Verify must collapse to one column on phone.');
requireMatch(sidecar, /id\s*=\s*["']controlsHelp["']/, 'Stage 3D must retain a discoverable Controls help trigger.');
requireMatch(sidecar, /stage-first-interaction/, 'Stage 3D must dismiss first-use help after a successful interaction.');
requireMatch(sidecar, /setManipulationTargets\s*\(targets\)/, 'Stage 3D renderer must expose registered direct-manipulation targets.');
requireMatch(sidecar, /stage-manipulation/, 'Stage 3D renderer must emit manipulation intents instead of owning geometry.');
['set-distance','set-lens-height','set-projector-x','set-projector-target-x','set-screen-width','set-screen-bottom'].forEach((intent) => {
  if (!stage.includes(intent)) fail(`Stage 3D is missing its ${intent} direct-manipulation path.`);
});
['placement_envelope','wide_stop','tele_stop','shift_guide','lens_shift_envelope','screen_width_dimension'].forEach((token) => {
  if (!stage.includes(token)) fail(`Stage 3D is missing the ${token} spatial overlay.`);
});
['addUnit','stackUnits','blendUnits','addObstacle','collisionAlert','roomW','roomD','roomH'].forEach((id) => {
  requireMatch(stage, new RegExp(`id=["']${id}["']`), `Stage 3D is missing the ${id} planning control.`);
});
['saveScene','restoreScene','importScene','downloadScene','resetScene'].forEach((id) => {
  requireMatch(stage, new RegExp(`id=["']${id}["']`), `Stage 3D is missing the ${id} scene-data control.`);
});
['normalizeSceneState','calculateProjectorGeometry','applyIntent','stampFieldVerification','obstacleIntersectsBeam'].forEach((name) => {
  requireMatch(sceneState, new RegExp(`function\\s+${name}\\s*\\(`), `Throwline scene state is missing the pure ${name} boundary.`);
});
requireMatch(sceneState, /provenance\.mode !== 'field_verified'[\s\S]*?FIELD_VERIFICATION\.reason/, 'Driving scene edits must invalidate field verification with the shared reason.');
requireMatch(sceneState, /const FIELD_VERIFICATION = Object\.freeze\(\{[\s\S]*?reason: 'MANUAL ESTIMATE[\s\S]*?drivingIntents:/, 'The scene contract must publish the one on-site verification rule (reason and driving intents).');
['invalidatesFieldVerification', 'lengthToFeet', 'LENGTH_UNITS'].forEach((token) => {
  if (!sceneState.includes(token)) fail(`Throwline scene-state contract is missing ${token}.`);
});
requireMatch(stage, /const UNITS_STORAGE_KEY = ['"]throwline:stage-units:v1['"]/, 'Stage 3D measurement units must use the registered versioned storage key.');
requireMatch(stage, /<select[^>]+id=["']unitToggle["'][^>]*>[\s\S]*?value="ftin"[\s\S]*?value="ft"[\s\S]*?value="m"/, 'Stage 3D must expose the three shared measurement units.');
requireMatch(stage, /id=["']fMeasure["']/, 'Stage 3D must say which units it shows and which units the link carried.');
requireMatch(stage, /SceneState\.lengthToFeet\(params\.get\(key\),\s*linkUnit\)/, 'Stage 3D must read link lengths through the shared unit marker.');
requireMatch(stage, /commissioningLengths\.map\(\(\{input,key\}\)=>\[key,fieldFeet\(input,displayUnit\)\]/, 'Stage 3D must convert every field measurement to canonical feet before stamping.');
requireMatch(main, /put\(["']u["'],\s*["']ft["']\)/, 'The planner must mark its Stage 3D link lengths as feet.');
requireMatch(main, /function\s+noteDrivingEdit\s*\(/, 'The planner must drop the on-site stamp on driving edits like Stage 3D.');
requireMatch(main, /ThrowlineSceneState\?\.FIELD_VERIFICATION\?\.reason/, 'The planner must reuse the shared on-site verification reason.');
requireMatch(main, /id=["']verifyReset["']/, 'The planner must show why an on-site stamp was dropped.');
// Crew job sheet: printable, plain language, with a QR link that reopens the exact scene offline.
requireMatch(stage, /<script\s+src=["']\.\/vendor\/qrcode-generator\/qrcode\.js["']><\/script>/, 'Stage 3D must load the vendored QR encoder locally.');
['jobSheetDialog', 'jobSheet', 'jobSheetOpen', 'mobileJobSheet', 'jobSheetPrint', 'jobSheetClose', 'jobSheetQr', 'jobSheetLink', 'jsPlacement', 'jsChecks', 'jsVerify'].forEach((id) => {
  requireMatch(stage, new RegExp(`id=["']${id}["']`), `Stage 3D job sheet is missing ${id}.`);
});
['function buildJobSheet(', 'function sceneLinkFor(', 'SceneState.transferParamsFor(sceneState)', "qrcode(0,'M')", 'window.print()'].forEach((token) => {
  if (!stage.includes(token)) fail(`Stage 3D job sheet is missing ${token}.`);
});
requireMatch(stage, /@media print\{html,body\{overflow:visible!important/, 'Stage 3D must unlock the viewport for printing the job sheet.');
requireMatch(stage, /body>\*:not\(#jobSheetDialog\)\{display:none!important\}/, 'Printing must show only the job sheet.');
requireMatch(stage, /length\(['"]rw['"][\s\S]*?boundedLength\(['"]px['"][\s\S]*?boundedLength\(['"]tx['"]/, 'Stage 3D must read position and room values back from a job-sheet link.');
['transferParamsFor', 'catalog: transfer.catalog'].forEach((token) => {
  if (!sceneState.includes(token)) fail(`Throwline scene-state contract is missing ${token}.`);
});
requireMatch(sceneState, /const STORAGE_KEY = 'throwline:stage-scene:v1'/, 'Stage 3D scene storage must use the registered versioned key.');
requireMatch(stage, /min-height:\s*44px/, 'Stage 3D must retain 44-pixel touch targets on phone.');

// Multi-projector, commissioning, handoff, direct manipulation, and demonstration history contract (2026-09-23).
['calculateMultiProjectorLayout','stampCommissioningRecord','commissioningRecordFor','createScenarioSnapshot','compareScenarioSnapshots','createScenarioHistory','commitScenario','undoScenario','redoScenario'].forEach((api) => {
  if (!sceneState.includes(api)) fail(`Throwline scene-state contract is missing ${api}.`);
});
['blendOverlapMin','blendOverlapMax','layoutMetrics','measuredLensHeight','measuredProjectorX','measuredTargetX','commissioningSummary','downloadHandoff','downloadCommissioning','scenarioName','saveScenario','undoScenario','redoScenario','jsCommissioning','jsDiagram'].forEach((id) => {
  requireMatch(stage, new RegExp(`id=["']${id}["']`), `Stage 3D expanded workflow is missing ${id}.`);
});
requireMatch(stage, /SceneState\.calculateMultiProjectorLayout\(sceneState\)/, 'Stage 3D must render the shared multi-projector calculation.');
requireMatch(stage, /SceneState\.stampCommissioningRecord\(sceneState/, 'Stage 3D must persist the expanded commissioning record before field calibration.');
requireMatch(stage, /function\s+exportHandoff\s*\([\s\S]*?throwline-scene[\s\S]*?throwline-scenario-history/, 'Stage 3D handoff HTML must embed the exact scene and demonstration history.');
requireMatch(stage, /function\s+exportCommissioningCsv\s*\([\s\S]*?planned_throw_ft[\s\S]*?measured_image_offset_ft/, 'Stage 3D must export planned, measured, and delta commissioning evidence.');
requireMatch(stage, /setDimensionAnnotations\([\s\S]*?image-aim[\s\S]*?screen-bottom/, 'Stage 3D must supply dimensioned image-aim and screen-bottom callouts.');
['setManipulationTargets','getManipulationTargets','selectManipulationTarget','clearManipulationSelection','setDimensionAnnotations','setDimensionView','capturePng'].forEach((api) => {
  if (!sidecar.includes(api)) fail(`Stage 3D renderer is missing ${api}.`);
});
requireMatch(sidecar, /stage-manipulation[\s\S]*?obstacleId[\s\S]*?snapStep[\s\S]*?delta/, 'Stage 3D manipulation events must carry object identity and snap evidence.');
requireMatch(sidecar, /_derivedDimensionAnnotations\([\s\S]*?Nearest body clearance[\s\S]*?obstacle-callout:/, 'Stage 3D dimension views must derive clearance and obstruction callouts.');

// Workflow deck and responsive menu contract (2026-09-20).
['setup', 'place', 'room', 'deliver'].forEach((name) => {
  const title = name[0].toUpperCase() + name.slice(1);
  requireMatch(stage, new RegExp(`role=["']tab["'][^>]*aria-controls=["']workflowPanel${title}["'][^>]*data-workflow-tab=["']${name}["']`), `Stage 3D workflow deck is missing the ${title} tab.`);
  requireMatch(stage, new RegExp(`id=["']workflowPanel${title}["'][^>]*role=["']tabpanel["'][^>]*data-workflow-panel=["']${name}["']`), `Stage 3D workflow deck is missing the ${title} panel.`);
});
['flightUnit', 'flightProvenance', 'flightScreen', 'flightSet', 'workflowBack', 'workflowNext', 'workflowPosition'].forEach((id) => {
  requireMatch(stage, new RegExp(`id=["']${id}["']`), `Stage 3D workflow deck is missing ${id}.`);
});
requireMatch(stage, /const WORKFLOW_STAGES = \['setup','place','room','deliver'\]/, 'Stage 3D must keep the workflow order explicit.');
requireMatch(stage, /function\s+selectWorkflowPanel\s*\([\s\S]*?aria-selected[\s\S]*?panel\.hidden[\s\S]*?workflowBack\.disabled[\s\S]*?workflowNext\.disabled/, 'Stage 3D workflow selection must synchronize tabs, panels, and navigation controls.');
requireMatch(stage, /ArrowRight[\s\S]*?ArrowLeft[\s\S]*?Home[\s\S]*?End/, 'Stage 3D workflow tabs must support arrow, Home, and End keys.');
requireMatch(stage, /\.workflow-panel\{[^}]*overflow:auto/, 'Stage 3D must keep scrolling inside the active workflow panel.');
requireMatch(stage, /\.workflow-panel\[hidden\]\{display:none\}/, 'Stage 3D must remove inactive workflow panels from layout and traversal.');
requireMatch(stage, /html\[data-offline=ready\] \.online-note\{[^}]*\}\s*html\[data-offline=ready\] \.online-note #offlineStatusDetail,html\[data-offline=ready\] \.online-note \.online-note-fallback\{display:none\}/, 'Stage 3D must collapse the offline explanation to a compact row only once readiness is confirmed.');
['Bottom edge height', 'Lens &amp; calculation', 'Throw-ratio range', 'Lens center height', 'Screen-to-lens distance', 'Projector left / right', 'Image center left / right', 'Recommended', 'Projector dimensions', 'Lens extension', 'Verify on site', 'Confirm site measurement', 'Save &amp; share', 'Export scene file', 'Projector units'].forEach((label) => {
  if (!stage.includes(label)) fail(`Stage 3D is missing the reviewed label "${label}".`);
});
requireMatch(stage, /UNIT_PROVENANCE_SHORT/, 'Stage 3D unit strip buttons must carry their provenance state.');
requireMatch(stage, /class=["']slider-scale["'][^>]*aria-hidden=["']true["'][^>]*><span>Left<\/span><span>Centre<\/span><span>Right<\/span>/, 'Stage 3D lateral sliders must show visible Left/Centre/Right meaning.');
requireMatch(stage, /function\s+sideFmt\s*\(/, 'Stage 3D lateral values must read left/right in words.');
requireMatch(stage, /button\.danger\{/, 'Stage 3D must visually distinguish destructive actions.');
requireMatch(stage, /button:disabled\{/, 'Stage 3D must visually distinguish disabled actions.');
requireMatch(stage, /clearObstacles['"]\)\.disabled=sceneState\.obstacles\.length===0/, 'Stage 3D must disable Clear obstructions when no obstruction exists.');
requireMatch(stage, /id=["']factsTrigger["'][^>]*type=["']button["'][^>]*aria-controls=["']stageFactsSheet["'][^>]*aria-expanded/, 'Stage 3D must expose a keyboard-operable Facts trigger for the intermediate widths.');
requireMatch(stage, /@media \(min-width:821px\) and \(max-width:1299px\)\{[\s\S]*?\.facts-trigger\{display:inline-flex\}[\s\S]*?\.facts\{display:none\}[\s\S]*?body\[data-facts-open=true\] \.facts\{display:block/, 'Stage 3D must define the 821-1299px intermediate mode: no permanent Facts, an on-demand sheet behind the trigger.');
requireMatch(stage, /function\s+setFactsSheet\s*\([\s\S]*?aria-expanded[\s\S]*?Escape[\s\S]*?setFactsSheet\(false,\{focusTrigger:true\}\)/, 'Stage 3D Facts sheet must be dismissible from the keyboard.');
requireMatch(stage, /@media \(max-width:360px\)\{[\s\S]*?\.theme-toggle,\.unit-toggle\{min-width:40px/, 'Stage 3D must keep the 360px header controls inside the viewport without shrinking their touch height.');
requireMatch(stage, /\.field-grid input,input\[type=text\]\{min-height:44px\}/, 'Stage 3D phone number and text inputs must be at least 44px tall.');
const workspaceProbe = read('scripts/probe_av_workspace.mjs');
requireMatch(workspaceProbe, /360,800[\s\S]*390,844[\s\S]*430,932[\s\S]*768,1024[\s\S]*820,1180[\s\S]*1024,1366[\s\S]*680,900/, 'Workspace probe must cover all requested phone/tablet sizes and the intermediate width.');
for (const token of ['portrait','landscape',"['light','dark']",'viewport lock','paged input or label clipped','small target','rotation state','onboarding clipped','Field Verify reveals Deliver','one bounded sheet stays clear of HUD','Escape dismisses sheet','theme persists']) {
  if (!workspaceProbe.includes(token)) fail(`Workspace probe must hard-fail ${token}.`);
}
for (const token of ['every baseline control, camera, and export route is present','prefers-reduced-motion','390px Field Verify error is visible']) {
  if (!browserProbe.includes(token)) fail(`Throwline browser probe must preserve ${token}.`);
}
requireMatch(sidecar, /:host\(\[field-verify\]\)\s+\.toolbar/, 'Stage exports must yield to planning data in Field Verify mode.');
requireMatch(sidecar, /@media\s*\(max-width:\s*820px\)[\s\S]*?\.toolbar\s*\{[^}]*display:\s*none/s, 'Stage 3D must hide its internal export toolbar on phone.');
requireMatch(sidecar, /\n\s+runExport\s*\(format\)/, 'Stage 3D must expose its existing export flow to phone controls.');
requireMatch(stage, /function\s+disposeObject3D\s*\(/, 'Stage 3D must dispose resources replaced during model rebuilds.');
requireMatch(sidecar, /visibilitychange/, 'Stage 3D must pause or gate rendering when the document is hidden.');
requireMatch(sidecar, /_contextLostHandler\s*=\s*\(event\)[\s\S]*?event\.preventDefault\(\)[\s\S]*?_showContextLoss\(\)[\s\S]*?webglcontextlost/, 'Stage 3D must handle runtime WebGL loss and permit restoration.');
requireMatch(sidecar, /_contextRestoredHandler\s*=\s*\(\)[\s\S]*?_restoreContext\(\)[\s\S]*?webglcontextrestored/, 'Stage 3D must restore its existing scene after WebGL returns.');
requireMatch(sidecar, /stage-context-lost[\s\S]*?stage-context-restored/, 'Stage 3D must report both runtime graphics transitions to the workspace.');
requireMatch(stage, /surf\.name\s*=\s*['"]screen['"]/, 'Stage 3D exports must name the screen mesh exactly screen.');
requireMatch(stage, /M\.alu,\s*['"]cart['"]\)/, 'Stage 3D exports must name the cart mesh exactly cart.');
requireMatch(sidecar, /requestRender\s*\(/, 'Stage 3D must use invalidation-driven rendering.');
if (/preserveDrawingBuffer\s*:\s*true/.test(sidecar)) fail('Stage 3D must not keep preserveDrawingBuffer enabled globally.');
requireMatch(sidecar, /captureCanvas\s*\(/, 'Stage 3D must expose a capture-specific immediate render path.');
requireMatch(sidecar, /renderer\.dispose\s*\(/, 'Stage 3D must dispose its renderer on final teardown.');
requireMatch(stage, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'Stage 3D must respect reduced-motion preferences.');
requireMatch(stage, /\.band::before/, 'Stage 3D range bars must include a non-color tick treatment.');
requireMatch(stage, /if\s*\(objectMounted\)\s*setCamera\(activeCamera/, 'Stage 3D must reframe the active camera after geometry changes.');
requireMatch(stage, /front:\s*\[0,0,-1\]/, 'Stage 3D front camera must inspect image fit from the projector side of the screen.');
requireMatch(stage, /stage\.frameObject\(views\[camera\]/, 'Stage 3D camera presets must frame the live scene so direct-manipulation handles remain reachable.');
requireMatch(main, /\.zoom-track::before/, 'Throwline main range bars must include a non-color tick treatment.');
const changelog = read('CHANGELOG.md');
requireMatch(changelog, /Throwline Stage 3D audit/i, 'CHANGELOG must describe the Throwline Stage 3D audit release.');
requireMatch(changelog, /Throwline Stage 3D spatial workspace/i, 'CHANGELOG must describe the no-scroll spatial workspace release.');
if (!fs.existsSync(path.join(ROOT, 'ProjectorThrow/README.md'))) fail('Throwline architecture documentation is missing.');
['pilot catalog', 'exact compatibility', 'calculation gate', 'manual simulation', 'field calibration', 'legacy migration', 'optical geometry suppression'].forEach((term) => {
  if (!changelog.toLowerCase().includes(term)) fail(`CHANGELOG must document Throwline ${term}.`);
});

const throwlineTools = (avRegistry?.tools || []).filter((tool) => tool.id === 'throwline');
if (throwlineTools.length !== 1 || throwlineTools[0].href !== 'ProjectorThrow/') {
  fail('Registry must contain exactly one Throwline entry at ProjectorThrow/.');
}
if (!throwlineTools[0]?.storageKeys?.some((item) => item.key === 'throwline:stage-scene:v1')) {
  fail('Registry must include the versioned Throwline Stage scene storage key.');
}
if (!throwlineTools[0]?.storageKeys?.some((item) => item.key === 'throwline:stage-onboarding:v1')) {
  fail('Registry must include the versioned Throwline Stage onboarding key.');
}
if (!throwlineTools[0]?.storageKeys?.some((item) => item.key === 'throwline:stage-units:v1')) {
  fail('Registry must include the versioned Throwline Stage measurement-units key.');
}
// ProjectorThrow/ only redirects to Stage3D.html, so the sitemap lists the final page.
['ProjectorThrow/Stage3D.html'].forEach((route) => {
  const url = `${originFor(route)}/${route}`;
  if (!sitemapFor(route).includes(`<loc>${url}</loc>`)) fail(`Sitemap is missing ${url}.`);
});

if (failures.length) {
  console.error('Throwline release verification failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Throwline release verification passed (schema=4, cameras=${cameras.length}, registry=${avRegistry.version}).`);
