# AGENTS.md: Conventions for agents working on this repo

Read [`CLAUDE.md`](./CLAUDE.md) first for project orientation. This file is the
rulebook.

## Contents

- [Instruction precedence](#instruction-precedence)
- [Golden rules](#golden-rules)
- [HTML conventions](#html-conventions)
- [CSS conventions](#css-conventions)
- [JS conventions](#js-conventions)
- [AV tool registry](#av-tool-registry-single-source-of-truth)
- [Security and CSP baseline](#security-and-csp-baseline)
- [Data, storage, and privacy](#data-storage-and-privacy)
- [Accessibility baseline](#accessibility-baseline)
- [Dependencies and supply chain](#dependencies-and-supply-chain)
- [SEO and housekeeping](#seo-and-housekeeping)
- [Validation and evidence](#validation-and-evidence)
- [Governance and release controls](#governance-and-release-controls)
- [Documentation update triggers](#documentation-update-triggers)
- [Review checklist](#review-checklist)

---

## Instruction precedence

> [!IMPORTANT]
> Direct task requirements and security requirements take priority over this
> document. When repository documents conflict, `AGENTS.md` governs
> implementation conventions, while `js/sbd-registry.js` governs the active AV
> tool inventory, routes, storage keys, and offline assets. Do not make
> architectural exceptions without recording the rationale in the pull request
> or `CHANGELOG.md`.

Resolution order, highest first:

| Rank | Authority | Scope |
|:--:|:--|:--|
| 1 | Security, privacy, and legal requirements | Overrides everything below |
| 2 | Explicit task instructions from the operator | Overrides convention, not security |
| 3 | `AGENTS.md` | Implementation conventions and process |
| 4 | `js/sbd-registry.js` | AV tool identity, routes, keys, offline manifest |
| 5 | `CLAUDE.md` | Orientation, page inventory, current state |
| 6 | Existing code patterns | Tie breaker when nothing above applies |

When the page inventory in `CLAUDE.md` and the registry disagree, **the
registry wins** and `CLAUDE.md` gets corrected in the same change.

Exceptions require three things: a stated reason, a named blast radius, and a
`CHANGELOG.md` entry. An undocumented exception is a defect.

---

## Golden rules

1. **Product first architecture.** The current public site is served by GitHub
   Pages, but that is an implementation detail, not a product constraint.
   Build tooling, frameworks, and package managers are allowed when they are
   the right way to build an app quality surface.
2. **Shared styles live in `css/style.css`.** Any style that could be reused
   belongs there. Page specific overrides go in a single inline `<style>`
   block in that page's `<head>`.
3. **Use the right tool for the surface.** Static pages can stay simple. App
   grade workflows may use framework code, shared packages, or generated
   assets when the added complexity is justified by product behavior.
4. **The registry is not optional.** Any AV tool reachable by a user is
   registered. An unregistered route is invisible to nav, offline cache, and
   the sitemap, which makes it a field failure waiting to happen.
5. **Field conditions are the design target.** Assume a phone, a dark room,
   gloved hands, bad Wi Fi, and a show in progress. Optimize for recovery, not
   for elegance.

---

## HTML conventions

Every user facing page must have:

- A full `<head>` with `<title>`, `<meta name="description">`, canonical link,
  and theme color.
- Open Graph meta: `og:type`, `og:title`, `og:description`, `og:url`,
  `og:image`.
- Twitter Card meta: `twitter:card`, `twitter:title`, `twitter:description`,
  `twitter:image`.
- A `Content-Security-Policy` meta tag matching the baseline below.
- `rel="noopener noreferrer"` on all external links, plus `target="_blank"`
  when opening in a new tab.

**Scope:** every route listed in the Pages tables of `CLAUDE.md`, which is
generated from the registry for AV tools. `html/sbd-brand.html` is an internal
design doc and is exempt from the meta and CSP requirements.

Adding a page means adding it to the registry when it is a tool, or to the
`CLAUDE.md` Pages table when it is not. Do not maintain a third list here.

---

## CSS conventions

- Design tokens live in the `:root` block of `css/style.css`: colors, fonts,
  shadows. Use the custom properties rather than hard coded values.
- Mobile breakpoint is **680px**. The mobile nav must keep the primary links
  visible at that breakpoint. Do not collapse them into a hamburger only menu.
- Status must never be communicated by color alone. Pair every color state
  with text, an icon, or a shape.
- Respect `prefers-reduced-motion`. Motion is decoration; nothing operational
  may depend on it.

---

## JS conventions

- Inline `<script>` only where needed. No module bundling on static pages.
- Prefer progressive enhancement. Pages must render correctly with JS off.
- Wrap storage reads in try/catch. A corrupt or quota blocked store must
  degrade to an empty tool, not a blank page.
- Never swallow an error silently in a tool that holds show data. Surface it.

---

## AV tool registry (single source of truth)

`js/sbd-registry.js` owns the AV tool list: names, routes, departments, phases,
per tool `localStorage` keys, per phase recommendations, aliases, and the
offline asset manifest. The AV Suite console, `js/sbd-nav.js`,
`js/av-suite-context.js`, and `av-suite-worker.js` all consume it.
`scripts/gen_sitemap.py` regenerates `sitemap.xml` from it.

### Add a tool

1. Add one entry to `tools`.
2. Add its id to `navDepartments` if it belongs in the universal nav.
3. Bump `SBD_REGISTRY.version` so the service worker cache rolls.
4. Run `python scripts/gen_sitemap.py`.
5. Add the route to the `CLAUDE.md` Pages table.

### Include order on tool pages

```text
js/sbd-registry.js
js/sbd-handoff.js        (only when the page sends or receives handoffs,
                          loaded before the tool's inline script)
js/av-suite-context.js
js/sbd-nav.js            (defer)
```

### Cross tool handoffs

Use `js/sbd-handoff.js` (`sbd.handoff.v1`): stage the target tool's own import
JSON shape, navigate with `SBD_HANDOFF.carryContext()`, and let the target's
`normalizeState()` import it behind a confirm prompt. A handoff never
overwrites existing data without confirmation.

---

## Security and CSP baseline

A CSP meta tag with no agreed policy protects nothing. Use this baseline.

### Baseline for static pages

```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  base-uri 'self';
  form-action 'self';
  object-src 'none';
  img-src 'self' data:;
  style-src 'self' 'unsafe-inline';
  script-src 'self' 'unsafe-inline';
  font-src 'self';
  connect-src 'self';
  manifest-src 'self';
  worker-src 'self';
  upgrade-insecure-requests;
">
```

### Accepted limitations

| Limitation | Why | Position |
|:--|:--|:--|
| `'unsafe-inline'` on `script-src` | Static hosting cannot issue nonces, and the architecture mandates inline scripts | Accepted. Compensate by allowing **no** third party script origins |
| `frame-ancestors` absent | The directive is ignored in `<meta>` and GitHub Pages cannot set response headers | Accepted. Do not add it to meta and assume protection |
| No `report-uri` | Also unsupported in `<meta>`, and reporting would require a server | Accepted |

### Rules

- **No wildcards.** `*`, `https:`, and `data:` outside `img-src` require a
  written justification in the commit or PR.
- **Adding an origin is a material change.** Any new entry in `connect-src`,
  `img-src`, `frame-src`, `media-src`, `font-src`, or `script-src` requires a
  data flow note: what is sent, to whom, why, and what happens when it fails.
- **Vendor, do not hotlink.** Third party scripts, fonts, and styles are
  copied into the repo rather than loaded from a CDN.
- **Document remote services.** PWA behavior, file transfer, WebRTC signaling,
  analytics, iframes, and embedded media each need an entry in the relevant
  ADR.

### Remote Desktop review gate

> [!WARNING]
> `remote-desktop.html` handles peer signaling, screen sharing, file transfer,
> and input style events. Every material change to it requires an explicit
> security review before merge, even though the page is intentionally
> serverless.

The review covers, at minimum:

- Permission scope: what `getDisplayMedia` requests and how consent is bound.
- Origin and peer authentication: the Short Authentication String remains bound
  to both DTLS fingerprints.
- Signaling safety: no automatic connection, no auto accept.
- File transfer: chunked, hashed, no auto run, explicit user action to open.
- Kill switch: the sticky sharing banner and one click stop stay reachable at
  all times and at all viewports.
- Threat model delta: state what the change makes newly possible.

---

## Data, storage, and privacy

> [!CAUTION]
> Treat local browser data, imported files, copied reports, and exported CSV
> and JSON as potentially confidential show data. Do not add third party
> transmission, analytics capture of form values, or cloud synchronization
> without a documented data flow review.

Tiers are defined in `CLAUDE.md` under Data classification.

### Storage rules

| Rule | Requirement |
|:--|:--|
| **Key ownership** | Every `localStorage` key is declared in the registry. No ad hoc keys |
| **Namespace** | New keys follow `sbd.<tool>.v<N>` |
| **Schema versioning** | A breaking shape change increments the stored version |
| **Migration** | `normalizeState()` either migrates the prior version or resets with a visible notice. Silent data loss is a defect |
| **Export payloads** | Carry the schema version so a future import can migrate |
| **Secrets** | Store labels, not secrets. `stream-plan.html` stores key labels, and that pattern is the rule |
| **Fixtures** | Sample and demo data uses fictional names, numbers, and clients |
| **Telemetry** | None. No analytics on form values, no keystroke capture, no error payloads containing show data |

### Retention

Tools are local first and hold data until the operator clears it. Every tool
that stores Tier 2 data provides a visible way to clear its own storage. The
suite level show package backup is an explicit user action, never automatic.

---

## Accessibility baseline

Target **WCAG 2.1 AA**. These tools are used in dark rooms, under time
pressure, on phones, during live shows. Accessibility here is operational
reliability, not compliance theater.

| # | Requirement |
|:--|:--|
| 1 | Reach and operate every control by keyboard, including modals and dialogs |
| 2 | Show a visible focus indicator on all interactive elements |
| 3 | Trap focus inside open dialogs and restore it on close |
| 4 | Label icon only controls with accessible text |
| 5 | Meet 4.5:1 contrast for text and 3:1 for UI and non text indicators |
| 6 | Size touch targets at 44 by 44 CSS pixels minimum |
| 7 | Honor `prefers-reduced-motion` |
| 8 | Communicate readiness and status with text or icon, never color alone |
| 9 | Keep tables scrollable with headers intact rather than hiding operational fields |
| 10 | Preserve labels and status semantics in print views |
| 11 | Announce async state changes through a live region where the change matters |

**Definition of done for new interactive controls:** keyboard reach, visible
focus, and an accessible name, verified and stated in the commit or PR.

---

## Dependencies and supply chain

- Justify every new runtime dependency against the app surface it serves.
- Pin exact versions and commit the lockfile when a package manager is used.
- Vendor third party assets into the repo. No CDN script tags on static pages.
- Prefer zero dependency solutions for anything running on a static page.
- Record the provenance of vendored code: source URL, version, license, date.
- Do not add a dependency that phones home.

---

## SEO and housekeeping

- `sitemap.xml` is generated. Run `python scripts/gen_sitemap.py` after content
  changes. Tool URLs come from the registry and lastmod comes from git.
- `robots.txt` stays hand maintained.
- Keep `CHANGELOG.md` meaningful. Note material content or layout changes.
- Keep the `CLAUDE.md` Recent work section to roughly ten entries. Older
  entries move to `CHANGELOG.md`.

---

## Validation and evidence

> [!IMPORTANT]
> Claiming a check passed is not the same as running it. State what was run and
> what was observed.

### Expected validation scripts

| Script | Validates |
|:--|:--|
| `scripts/gen_sitemap.py` | Regenerates `sitemap.xml` from the registry and git |
| `scripts/check_meta.py` | Title, description, canonical, theme color, OG, Twitter, and CSP tags on every user facing page |
| `scripts/check_links.py` | External `target="_blank"` links carry `rel="noopener noreferrer"` |
| `scripts/check_registry.py` | Every registered route resolves to a file, and every tool page exists in the registry |
| `scripts/check_sitemap.py` | Registry routes are represented in `sitemap.xml` |
| `scripts/check_offline.py` | Every asset in the offline manifest exists and is cacheable |

Scripts that do not exist yet are a backlog item, not an excuse.

### Evidence rule

Before commit, run the available repository validation commands. If validation
tooling does not exist for a checklist item, document the manual verification
performed and the viewports tested. Acceptable evidence looks like:

```text
Ran: python scripts/gen_sitemap.py, python scripts/check_meta.py
Manual: rendered crew-call.html at 1440px and 680px in Chrome; tabbed the
        new filter row end to end, focus ring visible on all six controls;
        cleared site data and reloaded to confirm empty state.
Not done: no screen reader pass on the print view.
```

State what was **not** checked. An unstated gap is worse than a known one.

---

## Governance and release controls

- Direct task requirements and security requirements override this document.
  `AGENTS.md` governs implementation conventions; `js/sbd-registry.js` governs
  AV tool identity, routing, tool metadata, and offline assets.
- The default branch is production. A merge is a deploy.
- A material change is defined in `CLAUDE.md`. In short: a new AV tool, changed
  route, changed storage schema, new external origin, new browser permission,
  or service worker change.

### Material changes require

1. Relevant validation commands or documented manual checks.
2. Desktop and 680px verification.
3. Keyboard access and visible focus verification for changed controls.
4. Sitemap regeneration when page content or registry routes change.
5. A meaningful `CHANGELOG.md` entry.
6. A reviewable commit or PR carrying the validation notes.

### Cache affecting releases

Any change to `SBD_REGISTRY.version`, the offline manifest, or
`av-suite-worker.js` must be tested in a clean browser profile **and** on an
existing install after the worker updates. Confirm the new version is served
rather than the cached one.

### Rollback

1. Revert the release commit.
2. Bump `SBD_REGISTRY.version` when the reverted change touched cached assets,
   otherwise field users keep the broken build.
3. Verify recovery on an existing install, not only in a fresh profile.
4. Log the incident.

### Incidents

A production incident gets a dated entry in `CHANGELOG.md` or an incident log
with four fields: impact, cause, mitigation, follow up. A hotfix is a material
change under time pressure, not a change exempt from the rules.

---

## Documentation update triggers

| When you… | Update |
|:--|:--|
| Add, rename, or remove a tool | Registry, `CLAUDE.md` Pages, `sitemap.xml`, `CHANGELOG.md` |
| Change a route or alias | Registry, `CLAUDE.md` Pages, `sitemap.xml` |
| Change a storage key or schema | Registry, storage version, `CHANGELOG.md` |
| Change the worker or offline manifest | `SBD_REGISTRY.version`, `CHANGELOG.md` |
| Add an external origin or permission | CSP, relevant ADR, `CHANGELOG.md` |
| Change the architecture | New file in `docs/decisions/` |
| Ship a material change | `CLAUDE.md` Recent work, `CHANGELOG.md` |
| Resolve an incident | Incident entry with impact, cause, mitigation, follow up |

---

## Review checklist

### Always

- [ ] Render at desktop and at the 680px breakpoint.
- [ ] Keep OG and Twitter meta present on user facing pages.
- [ ] Keep CSP meta present and matching the baseline.
- [ ] Confirm external links carry `rel="noopener noreferrer"`.
- [ ] Bump `sitemap.xml` lastmod if content changed.
- [ ] Confirm the page still renders with JS disabled.
- [ ] Confirm no hard coded values where a design token exists.
- [ ] State the validation evidence, including what was not checked.

### Material changes, in addition

- [ ] Add the registry entry and bump `SBD_REGISTRY.version`.
- [ ] Run `python scripts/gen_sitemap.py`.
- [ ] Verify keyboard reach, visible focus, and accessible names on new controls.
- [ ] Verify status is readable without color.
- [ ] Verify storage migration or a visible reset on schema change.
- [ ] Verify offline behavior in a clean profile and on an existing install.
- [ ] Document any new origin, permission, or data flow.
- [ ] Justify any new runtime dependency and record its provenance.
- [ ] Write the `CHANGELOG.md` entry.
- [ ] Update `CLAUDE.md` Pages and Recent work.

### Security sensitive surfaces

- [ ] Complete the Remote Desktop review gate for changes to `remote-desktop.html`.
- [ ] Confirm no Tier 3 data is stored, defaulted, exported, or included in fixtures.
- [ ] Confirm no Tier 2 data leaves the browser.