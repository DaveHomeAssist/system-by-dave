# Learn contract

> **Superseded.** AV by Dave moved to [`DaveHomeAssist/avbydave`](https://github.com/DaveHomeAssist/avbydave) on 2026-12-15. The maintained copy of this document is [there](https://github.com/DaveHomeAssist/avbydave/blob/main/docs/kb-contract.md).

Learn is the AV by Dave article library at `avbydave.com/learn/`. It is free,
venue-neutral and sourced. The console's Learn group opens it first, and every
article is a console search result.

## Files

| File | Schema | Role |
| --- | --- | --- |
| `data/kb/index.json` | `system-by-dave.kb-index.v1` | Categories and article order |
| `data/kb/articles/<id>.md` | `system-by-dave.kb-article.v1` | Front matter plus the article body |
| `data/kb/boundary.json` | `system-by-dave.kb-boundary.v1` | Private terms, patterns and the example addresses allowed |
| `scripts/kb_lib.mjs` | | Front matter parser, Markdown renderer, checks |
| `scripts/build_kb.mjs` | | Writes `learn/index.html` and `learn/<id>/index.html`; `--check` fails when they are stale |
| `learn/learn.css`, `learn/learn.js` | | Hand-written shell styles and the theme toggle |

Edit articles in `data/kb/`, then run `npm run build:kb`. Never hand-edit the
generated `learn/**/index.html` pages.

## Article front matter

`id`, `title`, `category` (an `index.json` category), `type` (explainer,
how-to, decision-guide, troubleshooting, field-note, gear-guide, reference),
`summary`, `audience`, `status` (draft, review, published), `last_verified`
(YYYY-MM-DD), `related_tools` (registry tool or guide ids, not retired),
`related_gear` (Gear Reference ids), `glossary`, `sources` (id, title, https
url) and `accuracy` (claim, status, source, note).

Only `published` articles are generated. Accuracy uses the Gear Reference
scale: `confirmed` and `corrected` need a listed source; `unverified` and
`estimate` are shown to readers as such. Glossary buttons come from
`js/av-glossary.mjs` terms found in the article body.

## Public boundary

- No links to Notion, Claude artifacts or any private workspace.
- No venue, show, client or crew names tied to real work. A real fault may
  appear only as a reviewed, anonymized field note.
- No real IP addresses, serials, credentials, local paths or personal email
  addresses. Example and protocol addresses are listed in `boundary.json`.
- No prices. Describe roles and tiers; readers check current dealer pages.
- No em dashes.

## Wiring

- `js/sbd-registry.js` holds the `learn` guide (`LIBRARY`), one `ARTICLE`
  guide per published article, `MENU.learn` starting with `learn`, and the
  `learn/` pages in the offline list. `build_kb.mjs` fails when any is missing.
- `scripts/domain-sites.json` publishes `learn/` on avbydave.com, and
  `scripts/gen_sitemap.py` lists the library and each generated article.

## Layout

The page never scrolls: the body is locked to `100dvh`, the article panel and
the rail scroll inside themselves. At 680 px and below the rail becomes a short
strip above the article and the header links stay visible. The toggle writes
the shared `av-theme-mode.v1` preference.

## Verification

`npm run verify:kb` runs the unit tests and the generator check (also in the
Site contracts job). `npm run test:learn-browser` serves the repository and
checks every page at 1280, 680 and 390 px in both themes: no page scroll, skip
link first, one h1, a current location, the toggle flipping and saving the
theme, glossary mounting, 44 px targets and no console errors. Set `BASE_URL`
to read back the live site.
