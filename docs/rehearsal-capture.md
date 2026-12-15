# Rehearsal Capture on avbydave.com

Rehearsal Capture is the Rehearsal Review viewer from
[`DaveHomeAssist/frozen-rehearsal-capture`](https://github.com/DaveHomeAssist/frozen-rehearsal-capture)
(`viewer/src/`, built to `viewer/dist/rehearsal-review.html`). That repository stays
the only place its behavior changes. This repository publishes it at
`https://avbydave.com/rehearsal-capture/` as a managed release, the same way it treats NoteForge.

## Files

| Path | What it is |
| --- | --- |
| `apps/rehearsal-capture/upstream/rehearsal-review.html` | The viewer build, byte for byte as committed upstream. Not published. |
| `apps/rehearsal-capture/release.json` | Source repository, commit, path, sha256 and build time of that copy. |
| `apps/rehearsal-capture/avbydave.css` | AV by Dave skin: maps the public viewer's `--rc-*` palette to `css/avd/tokens.css`. |
| `scripts/build_rehearsal_capture.mjs` | Writes `rehearsal-capture/index.html`. `--check` fails on drift; `--sync <checkout>` repins. |
| `rehearsal-capture/index.html` | Generated page. Never hand-edit it. |
| `run-review/index.html` | Generated forward from the page's first address. Keeps the query and hash. Never hand-edit it. |

The build swaps only the shell: title, description, canonical and social metadata,
favicon, token stylesheet, skip link, the AV by Dave / Console / Rehearsal Capture breadcrumb,
the theme key, the saved-copy home link and the public sample download, then recomputes the CSP hashes with
`wst/hosting/scripts/review-csp.mjs`. Every swap names the exact upstream text it
replaces, so an upstream change to any of them fails the build instead of shipping a
half-branded page.

Upstream hard-codes its hosted asset path as `/run-review/`, the Frozen route. The build
swaps that one string for `/rehearsal-capture/` so hosted mode, once wired, looks beside
this page. Making the path configurable upstream would let this swap go.

The page first shipped as Run Review at `/run-review/` on November 26 and was renamed the
same day. `/run-review/` stays as a noindex forward so saved links keep working.

## Updating the viewer

```
node scripts/build_rehearsal_capture.mjs --sync ../frozen-rehearsal-capture
npm run verify:rehearsal-capture
```

`--sync` refuses a checkout whose committed `viewer/dist/rehearsal-review.html` has local
changes. Commit the refreshed `apps/rehearsal-capture/` and `rehearsal-capture/index.html` together.

## What works and what is not wired

- **Local mode works.** With no `catalog.json` beside the page, the viewer opens a capture
  `.zip` and an optional Notion cue snapshot `.json` from the operator's computer. Nothing
  is uploaded.
- **Public sample.** Choose Download sample archive on the welcome screen, then Open archive to review the downloaded ZIP. It is the same synthetic session offered by the AV by Dave homepage.
- **Review marks and notes are per browser.** They live in this browser's storage and
  leave as CSV, Markdown or JSON exports. There is no shared sync and no save API.
- **Hosted mode is a seam, not wired.** The published page does not request
  `catalog.json` or `source/config.json`, so a visit does not 404 those files.
  Nothing publishes a production's capture to avbydave.com. The Frozen
  evidence stays in the WST Worker's R2 bucket behind `wst.housevideo.app/run-review/`.
- **Per-production names come from the files.** Show, session and cue names are read from
  the archive and snapshot. The public shell uses neutral CSS tokens, menu IDs and a viewer-scoped theme API. The staged-site check allows the previous preference names only in their compatibility readers.
- **Theme.** The page shares `av-theme-mode.v1` with the console and announces changes
  as `rehearsal-capture:themechange`. White and Black read as light and dark. On read,
  `rehearsal-capture.theme.v1`, `rehearsal-capture.monitor-theme.v1` and
  `rehearsal-capture.ui.v1` are filled from the earlier `wst.frozen.*` and `projctl.*`
  keys when the new key is empty. The photo layout and older review theme follow the same copy-on-read policy. Older values remain available if writing a new preference fails. Session notes keep their existing per-session keys and export format.
- **Saved-data regression.** Run `node --test scripts/rehearsal_saved_data.test.mjs` with Playwright Chromium installed. Two synthetic archives share a cue ID and carry different saved notes and marks. The test reopens both, exports JSON and exercises a refused storage write.

## Boundaries

- `wst.housevideo.app/run-review/` is built by `wst/hosting/scripts/integrate-review.mjs`
  and is untouched by this release.
- The route is indexable with its canonical on avbydave.com and a 1200x630 Open Graph
  image (`img/rehearsal-capture-og.png`, a capture of the page with the synthetic sample
  archive open). It is listed in the avbydave.com sitemap but is not a registry tool, so the
  public tool count is unchanged.
- The console lists it as the `rehearsal-capture` own-app handoff in `js/sbd-registry.js`
  (`EXTERNALS`, `MENU.showTools`), not as a registry tool, so tool counts and the offline
  suite are unchanged.


## Local notes runs

**Notes run without MIDI** opens from the welcome screen or the Notes tab. Each timestamped observation can hold text, a review mark and an original JPEG, PNG or WebP photo. Runs are stored in a separate IndexedDB database on this origin. Exported notes-run JSON includes the images and can be reopened on another device. If a write fails or another tab saves a newer revision, export the current in-memory copy. Captured cue archives retain their existing reader, identities and review storage.
