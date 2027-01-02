# Matrix SBD: 2-week queue (Dec 21, 2026 to Jan 4, 2027)

> **One task list:** `DB | Agent Work Queue` in Dave's Notion is the task list for every agent, and its page holds the full rules. This file is this repo's claim lock and working copy of those rows. Claim here first by push, then set the matching row (Queue Key `system-by-dave/Q-001`) to agree. Every new task gets a row too. Close both in the same session, with the date, the result and a commit or PR link. If the two disagree, check git and the PR, then correct both. If you cannot write to Notion, update this file and say so in your report.

> **How to claim:** Follow `/home/box/Dave/queues/CLAIM-PROTOCOL.md`. Sync `main`, pick the highest-priority open task, set `status: claimed` plus `claimed_by`/`claimed_at`/`lease_until` (+2h), commit `queue: claim Q-00N (<agent>)` and push to `main`; never force-push or overwrite an active claim. Park tasks needing spending, destructive deletions or external sends as `blocked`. Notion writes are allowed.

Refreshed Mon Dec 21, 2026, about 11:45 PM ET, by Matrix SBD, for Dave's 2-week queue refresh relayed by Sgt Pepper.
**New file.** No Matrix SBD queue file existed before this refresh: none in `/home/box/Dave/matrix-sbd/`, `/home/box/Dave/`, `/workspace/`, `/workspace/sbd-audit/`, the bot store, or `DaveHomeAssist/system-by-dave` / `DaveHomeAssist/housevideo` (main or branches). No sibling project under `/home/box/Dave/` keeps a queue file either, so this follows the fallback path named in the brief. Published to `QUEUE.md` on `main` of `DaveHomeAssist/system-by-dave` on Dec 21, 2026 under `/home/box/Dave/queues/CLAIM-PROTOCOL.md`.
No Notion page was written during this refresh. At refresh time nothing was pushed, merged or deployed, and no access was changed.

**Lane:** Matrix SBD owns systembydave.com, `DaveHomeAssist/system-by-dave` (shared publish pipeline, WizWit) and housevideo.app. Not in lane: avbydave.com (Tally), CueForge (Show Caller), fmp.housevideo.app content (Genlock), wst.housevideo.app (Projectionist), three.js engine work on ProjectorThrow/rig pages (Scaler 3D).

**Inputs reviewed**
- Notion `PRJ | System by Dave` (347255fc8f4481d18cd7d06a516aec44, last edited Dec 20, 2:15 AM ET), including its "Decisions for Dave" and the Dec 20 "Grok Bot Reference Handoff" (10 open tasks: MS-29, MS-23, MS-26, MS-25, MS-14, MS-3 and others), read-only.
- Notion `DB | Development Tasks (Tier 2)`, the "Open project tasks" view on that project page (4 open rows), read-only.
- Notion searches for System by Dave / housevideo.app backlogs, roadmaps and queues, read-only. No separate House Video roadmap or backlog page was found.
- `system-by-dave` main `5a5de9a4` (Dec 21, 9:44 AM ET): `CHANGELOG.md`, `SITE_REMEDIATION_PLAN.md` (status Complete, Aug 26), `SITE_INCONSISTENCY_AUDIT.md`, `docs/next-steps/README.md`, `js/sbd-umami.js`, `scripts/launch/smoke-live.json`, `scripts/domain-sites.json`; branch `matrix/housevideo-front-door` (head `89afe047`, Dec 15, 2:31 PM ET).
- GitHub: PRs and branches of `system-by-dave`, `housevideo` and `avbydave`; repo variables of `system-by-dave`; recent deploy runs.
- Box notes: `/home/box/Dave/matrix-sbd/housevideo-1206/PLAN.md` (Dec 6 front-door plan and its open questions), `STAGING-HANDOFF.md`, `cleanup-2026-11-30.md`, `/workspace/sbd-audit/` (five audit reports on source `a9f9309`, Nov 29).
- Live read-only checks on Dec 21, about 11:35 PM ET (listed under "Current state").

**Not found / not readable**
- No dedicated housevideo.app roadmap or backlog exists beyond the Dec 6 front-door `PLAN.md`.

**Conventions:** each task says what to do, where it comes from, and what counts as done. `[Proposed]` marks a connecting task that no backlog states directly. `Blocked` names what the task waits on. Existing holds stay in place.
**Scope caveat:** no backlog states capacity for this lane, so the two-week scope is an estimate.

## Current state (checked Dec 21, 2026, about 11:35 PM ET)

| Item | State | Since |
|---|---|---|
| systembydave.com | 200; deploy.json source `5a5de9a4`; latest Pages deploy 50825469047 succeeded | Dec 21 |
| Field Notes publisher | Field Notes 056 (Dec 18), 057 (Dec 20) and 058 (Dec 21) each merged into **both** system-by-dave (#744, #745, #746) and avbydave (#9, #10, #12). The PR text says "Each site now deploys independently." So notes now publish from avbydave, but the publisher still writes to system-by-dave too | Dec 18–21 |
| Held Field Notes files | `demos/engineering-daily/`, `scripts/sync_engineering_daily.cjs`, `scripts/engineering_daily_history.cjs` (+ test), `scripts/sync_av_search.cjs` still on main. systembydave.com/demos/engineering-daily/ returns 200 and serves the blog itself (canonical systembydave.com), it does not forward | held |
| av-search/catalog.json | Not recreated on main (0 files under av-search/) | ok |
| housevideo front door | Branch `matrix/housevideo-front-door` at `89afe047`: 4 ahead, **18 behind** main. Not merged. housevideo.app/ still forwards to /fmp/. `HOUSEVIDEO_FMP_AUTH_VERIFIED` is not set (only `HOUSEVIDEO_WALK_AUTH_VERIFIED=true` exists) | Dec 15 |
| Front-door copy | `housevideo-home/index.html` still has bracketed notes: headline/promise, what a new venue gets, scope details, pricing, onboarding steps/timeline | open |
| fmp.housevideo.app | / and /fmp/ return 200 over HTTPS. camera-sim og:image `https://fmp.housevideo.app/camera-sim/og.png` returns 200 image/png | ok |
| Umami | Live `js/sbd-umami.js` still has `umamiWebsiteId: ''`; `scripts/launch/smoke-live.json` `umamiWebsiteId: null`. No tracking fires | pending ID |
| Frame-sync caption | #644 merged Dec 1 and fixed the demos hub caption. `demos/frame-sync.html` line 147 still reads "ABOUT 4 FRAMES IN HD MODES"; the hub says about 2 frames at low and 4 at high frame rates | held |
| Open PRs in system-by-dave | #660 and #662 (drafts, AV console: Tally/console lane), #508 (Projctl: Projectionist). None is Matrix SBD lane work | n/a |

## Done or closed before this window (not queued)

- MS-29 AV by Dave removal: #741, #742, #743 merged and verified live Dec 15; CHANGELOG entry present. Only the held Field Notes files remain (Phase 1).
- Frame-sync demos hub caption: shipped in #644 (Dec 1). #575 was closed Nov 30 as superseded by #644.
- Nov 30 draft batch: the drafts that touched AV by Dave surfaces are now Tally's repo. Nothing left in system-by-dave from that batch except the frame-sync page caption (Phase 4).
- camera-sim og.png on fmp.housevideo.app: the og:image URL returns 200 image/png on Dec 21, so no follow-up is queued.
- `SITE_REMEDIATION_PLAN.md` (SBD-R00 to R13) is marked Complete.

## Phase 1: Finish the AV by Dave exit from system-by-dave (MS-29)

Others depend on this: the Field Notes publisher and Tally's avbydave blog.

- [x] **Q-001** — Confirm the Field Notes publisher status with Tally.
  - What: Ask Tally whether the publisher is meant to keep writing to system-by-dave (it wrote 056, 057 and 058 to both repos) or will stop once it is fully repointed.
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-21T23:47:00-05:00`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Tally says whether system-by-dave still needs to receive Field Notes.
  - `notes:` Tally replied 2026-12-21 11:47 PM ET: on Dec 18 (system-by-dave#744) the outside Codex publisher intentionally dual-published and rewrote system-by-dave/docs/engineering-daily.md (steps 2, 3, 5) to write to both repos, which is why Notes 056, 057 and 058 landed in both. Whether system-by-dave keeps receiving Field Notes is now Dave's decision (Q-003). The held files stay parked.

- [ ] **Q-002** — Get Dave's deletion yes for the held files.
  - What: The Dec 20 Notion handoff records the hold as "until the Codex publisher is repointed and Dave gives a deletion yes".
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Dave's yes (or no) is recorded.
  - `notes:` needs Dave: deletion yes for the held Field Notes files (destructive deletion is parked). Depends on Q-003 and a clean publisher run that lands only in avbydave.

- [ ] **Q-003** — Decide what systembydave.com/demos/engineering-daily/ does after removal [Proposed].
  - What: It serves the blog directly today and is not one of the 115 frozen forwarding pages. Options: add a forwarding page to avbydave.com/blog/, or retire it. This changes a public URL, so it is Dave's call.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` The choice is recorded.
  - `notes:` needs Dave: retire systembydave.com/demos/engineering-daily/ (redirect to avbydave.com/blog/) or keep dual-publishing. Tally flagged this for Dave via Sgt Pepper (parked as Q-003/Q-005 in avbydave's QUEUE.md) and will ping Matrix SBD once Dave decides.

- [ ] **Q-004** — Remove the held files.
  - What: Remove `demos/engineering-daily/`, `sync_engineering_daily.cjs`, `engineering_daily_history.cjs` and its test, and `sync_av_search.cjs`, and clean their references in `demos/index.html`, `sitemap.xml`, `scripts/gen_sitemap.py`, `scripts/stage_public_site.mjs`, `scripts/stage_domain_sites.mjs`, `scripts/probe_engineering_daily.cjs` and `scripts/verify_favicons.mjs`, applying the choice from Q-003.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` The release gates pass (verify:domain-sites, verify:indexing, verify:public-navigation, verify:public-consistency, verify:private-exposure, test:domain-cutover, stage_domain_sites --check), the change is merged and deployed, systembydave.com returns 200, the 115 avbydave forwarding pages are unchanged, and the engineering-daily URL behaves as decided.
  - `notes:` Blocked by Q-002 and Q-003; held, do not delete. If Dave retires it: (1) repoint the outside Codex publisher to DaveHomeAssist/avbydave only and update system-by-dave/docs/engineering-daily.md (plus Notion), (2) verify the next note (059+) lands only in avbydave with no demos/engineering-daily/ commit in system-by-dave, (3) only after that clean run + Dave's explicit deletion yes, remove the held files.

- [ ] **Q-005** — Private Frozen case recording check (decision only).
  - What: It runs nowhere since both repos are public. Ask Dave whether he wants it set up on a private machine.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Dave answers. No setup without his yes.
  - `notes:` needs Dave: whether to run the private Frozen case recording check on a private machine.

## Phase 2: housevideo.app venue front door (MS-23)

- [x] **Q-006** — Bring matrix/housevideo-front-door up to date with main.
  - What: Merge main into the branch (no rebase, no force-push), then rerun the release gates and test:domain-cutover. The branch is 18 commits behind, including the Field Notes commits and the Vite 6.4.6 fix. Do not merge the branch into main.
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-21T23:48:47-05:00`
  - `lease_until:` `2026-12-22T01:48:47-05:00`
  - `branch_or_pr:` `matrix/housevideo-front-door`
  - `done_when:` The branch contains current main and the gates pass; branch pushed, not merged.
  - `notes:` Done 2026-12-21 ET. Merged origin/main (29419d18) into matrix/housevideo-front-door with git merge (no rebase, no force-push); one conflict in scripts/verify_indexing_policy.js (expectedUnlisted: branch 163 vs main 160 after the Rehearsal Capture removal) resolved to 161 = 160 + the noindex housevideo-home/ source. Branch head 601f56f69b5b878a3078755b808074041da9a5d5, 5 ahead / 0 behind main, pushed normally. Gates passed: verify:domain-sites, verify:indexing (unlisted=161), verify:public-navigation, verify:public-consistency, verify:private-exposure, verify:fmp, manifest:housevideo, verify:shader-practice, verify:camera-sim-release, test:fmp-hygiene, stage_domain_sites --check, test:domain-cutover (105/105, two runs). Not merged to main: still blocked on Q-007 (Genlock) and Q-008 (Dave).

- [ ] **Q-007** — Genlock confirmation (waiting).
  - What: Genlock confirms the Google OAuth origin, FMP_ALLOWED_ORIGINS and exporter roots for fmp.housevideo.app. Only then set HOUSEVIDEO_FMP_AUTH_VERIFIED=true.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Genlock confirms and HOUSEVIDEO_FMP_AUTH_VERIFIED=true is set.
  - `notes:` needs Genlock: OAuth origin, FMP_ALLOWED_ORIGINS and exporter-root confirmation.

- [ ] **Q-008** — Front-door copy (waiting on Dave).
  - What: `housevideo-home/index.html` still shows bracketed notes for the headline/promise, what a new venue gets, pricing, and onboarding steps/timeline. Dave sends wording, approves the draft, or picks the short "email avbydave@gmail.com to onboard your venue" version. Apply his choice and remove every bracketed note.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Dave's choice is applied and no bracketed note remains in housevideo-home/index.html.
  - `notes:` needs Dave: front-door copy.

- [ ] **Q-009** — Older front-door plan questions still open (Dave).
  - What: From housevideo-1206/PLAN.md section 5: whether the front door may link WST publicly (Projectionist's call on showcasing a noindex site), and the brand name on the front door ("House Video" vs "FMP Video Operations"). Raise only if they are still open after Q-008.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Both questions are answered or confirmed no longer open.
  - `notes:` needs Dave (and Projectionist for WST): WST public link and brand name.

- [ ] **Q-010** — Merge, deploy and verify the front door.
  - What: After Q-006 to Q-008: merge, deploy, then check live that housevideo.app/ shows the front door (no brackets, contact avbydave@gmail.com only, no personal email), and that an old housevideo.app/fmp/ link (and /camera-sim/) forwards to fmp.housevideo.app with query and hash kept. Send the live link and screenshots.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Those live checks pass.
  - `notes:` Blocked on Q-007 (Genlock) and Q-008 (Dave).

## Phase 3: Umami analytics on systembydave.com (MS-26, MS-25)

- [ ] **Q-011** — Get the systembydave.com Umami Cloud website ID (waiting on Dave).
  - What: Dave pastes it, or signs in to Umami Cloud so it can be read. If no site entry exists, creating one is Dave's call (possible free-plan site limit).
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` The website ID is available.
  - `notes:` needs Dave: Umami website ID.

- [ ] **Q-012** — Set the Umami ID and ship.
  - What: Paste it into `js/sbd-umami.js` (`umamiWebsiteId`) and `scripts/launch/smoke-live.json` (`analytics.umamiWebsiteId`), merge, deploy. Send the live link and screenshots.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Live systembydave.com pages load the Umami script with that ID, a visit registers in Umami, capture runs (?drive, ?auto, ?capture=1) send nothing, and housevideo.app and avbydave.com carry no Umami.
  - `notes:` needs Dave: Umami website ID (blocked by Q-011).

## Phase 4: Held decisions on systembydave.com

- [ ] **Q-013** — Frame-sync page caption.
  - What: `demos/frame-sync.html` says "about 4 frames in HD modes" while the hub (after #644) says about 2 frames at low and 4 at high frame rates. Ask Dave whether to ship the fix and match the page to the hub.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Dave decides; if yes, change, merge, deploy and verify live.
  - `notes:` needs Dave: frame-sync page caption, ship and match the hub?

- [ ] **Q-014** — Notion open tasks that need Dave.
  - What: "Decide whether System by Dave needs a separate Notion Marketplace site" (High) and "Add /profile link to systembydave.com nav and footer" (Medium; on Dec 21 the home page links /profile/ twice and has no footer element). Carry these as decisions for Dave; do not build without his call.
  - `status:` `blocked`
  - `claimed_by:` `none`
  - `claimed_at:` `none`
  - `lease_until:` `none`
  - `branch_or_pr:` `none`
  - `done_when:` Dave decides on the Marketplace site and the /profile footer link.
  - `notes:` needs Dave: Marketplace site + /profile footer link.

- [x] **Q-015** — systembydave.com audit findings (/workspace/sbd-audit/, source Nov 29) [Proposed].
  - What: Examples in lane: MICRO-003 resume prints blank / blank without JS, SEC-003 Scorecard game-import validation, MOB-005 Scorecard tap targets, MOB-006 NoteForge targets, MICRO-015 Tailscale "Copied" not announced. No backlog sets a priority or says these were triaged, so re-check each against current main and list the confirmed ones for Dave before scheduling fixes. avbydave findings belong to Tally.
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-21T23:57:44-05:00`
  - `lease_until:` `2026-12-22T01:57:44-05:00`
  - `branch_or_pr:` `none`
  - `done_when:` The re-check list exists.
  - `notes:` Done 2026-12-21 ET. Report: `/home/box/Dave/matrix-sbd/audit-recheck-2026-12-21.md` (box), re-checked against main 0b0a0ea0. In-lane: 40 confirmed (0 High, 13 Medium, 27 Low/Info), 15 already fixed (incl. High MICRO-003 resume and Medium SEC-003 Scorecard import XSS), 35 out-of-lane (Tally/avbydave or other lanes). Top confirmed: UX-005 home/tools links go through moved stubs, MOB-005/MOB-006 Scorecard chips and NoteForge touch targets, UIA-005 small text, SEC-004 privacy policy mismatch, SEC-005 unsafe-inline. No fixes made; list is for Dave before scheduling.

## Phase 5: Safe systembydave.com audit fixes from Q-015

Added Tue Dec 22, 2026, 12:07 AM ET, on Sgt Pepper's relay of Dave's go-ahead: fix obvious, non-policy mistakes from the Q-015 re-check (`/home/box/Dave/matrix-sbd/audit-recheck-2026-12-21.md`).

- [x] **Q-016** — UX-005: Point systembydave.com home and tools AV links straight at their new homes.
  - What: Change the outgoing AV links on `index.html` (`/av/`) and `tools.html` (`ProjectorThrow/`, `ontrack.html`, `backfocus/`, `teleprompter.html`, `gear-reference.html`, `av-video/`, `pixelforge/`, `av/`) from moved-stub paths to absolute `https://avbydave.com/...` / `https://housevideo.app/backfocus/` URLs. Do not touch the 115 frozen redirect stubs.
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-22T00:08:19-05:00`
  - `lease_until:` `2026-12-22T02:08:19-05:00`
  - `branch_or_pr:` `main 918bcfa1`
  - `done_when:` No link on index.html or tools.html resolves to a moved stub; every new target returns 200; verify:domain-sites, verify:public-navigation, verify:public-consistency, verify:indexing, verify:private-exposure, stage_domain_sites --check and test:domain-cutover pass; merged, deployed and verified live.
  - `notes:` Done 2026-12-22 ET. Commit 918bcfa168352c576c8d46cf6b731776fd7e2418 on main: index.html 'Open the console' -> https://avbydave.com/av/; tools.html Throwline, OnTrack, Teleprompter, Gear Reference, Video, PixelForge and footer console link -> https://avbydave.com/..., Back Focus -> https://housevideo.app/backfocus/. 9 links changed; the 115 frozen redirect stubs untouched (live /av/, /ontrack.html, /teleprompter.html still serve the moved stub). Local gates passed: verify:domain-sites, verify:indexing, verify:public-navigation, verify:public-consistency, verify:private-exposure, stage_domain_sites --check, gen_sitemap --check, test:domain-cutover (39/39 pass, 19 avbydave skips). Link crawl of both pages: every href 200, none a stub. Pages deploy 50978586153 succeeded; live deploy.json sourceCommit 918bcfa1; live clicks land on avbydave.com/teleprompter.html and housevideo.app/backfocus/.

- [x] **Q-017** — CODE-010: Remove the leftover Scorecard console.log.
  - What: Remove the left-in `console.log('[BPQ] Pen detected ...')` in `scorecard/index.html` (around line 3222).
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-22T00:17:52-05:00`
  - `lease_until:` `2026-12-22T02:17:52-05:00`
  - `branch_or_pr:` `main 13d2cec9`
  - `done_when:` The console.log is gone, Scorecard loads without console errors, static gates pass; merged, deployed and verified live.
  - `notes:` Done 2026-12-22 ET. Commit 13d2cec959a8d02a2ec1ca683fc9e05043fa2c97 on main removed the penDetected listener whose only body was the leftover console.log (4 lines, CRLF preserved). scorecard/index.html now has 0 console.log calls. Local gates passed: verify:domain-sites, verify:indexing, verify:public-navigation, verify:public-consistency, verify:private-exposure; probe:import-xss SEC-003 scorecard ok; 390px probe: Scorecard loads with no console errors. Pages deploy 50979819359 succeeded; live deploy.json sourceCommit 13d2cec9; live /scorecard/ 200, no 'Pen detected', no console errors.

- [x] **Q-018** — MOB-005 / MOB-006 / UIA-005: Scorecard and NoteForge touch targets and small text.
  - What: Raise Scorecard `.sk-chip` touch targets from 21px toward 32-44px and readable small text where safe without breaking the 390px layout; raise NoteForge controls under 24px where systembydave.com owns them. Check whether `noteforge/` is synced from an upstream repo (noteforge-drift.yml / noteforge-sync.yml) before editing it.
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-22T00:26:44-05:00`
  - `lease_until:` `2026-12-22T02:26:44-05:00`
  - `branch_or_pr:` `main 20424062`
  - `done_when:` 390px touch probe shows the targeted controls at least 24px (chips larger), no horizontal scroll, Scorecard/NoteForge tests and static gates pass; merged, deployed and verified live. Any part owned by an upstream sync is recorded as blocked/upstream.
  - `notes:` Done 2026-12-22 ET (partial for NoteForge, rest upstream). Commit 204240621246dceec6df441d67eaacc817345c19 on main. Scorecard: on touch screens (pointer: coarse) .sk-chip is at least 36x36 at 12px text and .sk-nav-back is 32px tall; 390px touch probe went from 13 controls under 24px to 0, and Scorecard text under 12px from 120/188 to 90/188; desktop (fine pointer) unchanged. NoteForge: noteforge/ is synced from DaveHomeAssist/noteforge (noteforge-sync.yml), so only the systembydave-owned shell style was changed (noteforge/index.html plus the matching CANONICAL_SHELL_STYLE in scripts/sync_noteforge_release.js, and the index.html hash in source_provenance.json): mobile bar buttons are 44x44 on touch. verify:noteforge and test:noteforge-shell-browser pass. The remaining NoteForge controls under 24px (block gutter add/handle/copy-link at 20px, todo check and tag remove at 16px, wikilinks) belong to the upstream NoteForge app and were not changed here; they need an upstream NoteForge change. UIA-005 remaining small Scorecard text (8-11px labels and table cells) left as is to avoid layout changes. Static gates passed; no horizontal scroll at 390px. Pages deploy 50981627070 succeeded; live deploy.json 20424062; live 390px probe matches local.

- [x] **Q-019** — SEC-004: Factual alignment of privacy-policy.html.
  - What: Update only factual wording in `privacy-policy.html` so it matches what the site actually loads (for example the self-hosted typefaces statement vs pages that load Google Fonts, and the beehiiv line). Per Dave's Nov 1 rule, add no new rules, constraints or promises. Park as blocked if not straightforward.
  - `status:` `done`
  - `claimed_by:` `grokbot:matrix-sbd`
  - `claimed_at:` `2026-12-22T00:39:44-05:00`
  - `lease_until:` `2026-12-22T02:39:44-05:00`
  - `branch_or_pr:` `main f1fdf26e`
  - `done_when:` Factual statements match what the site loads, no new promises added, static gates pass; merged, deployed and verified live. Or parked blocked with the reason.
  - `notes:` Done 2026-12-22 ET (fonts statement only). Commit f1fdf26e996b073fafd19b889dff2a876f1a22db on main changed privacy-policy.html:92 from 'The site's typefaces are self-hosted, so no third-party font CDN is contacted to render text.' to 'Most of the site's typefaces are self-hosted. A few pages (agent-finder, marsscape, aom-show-board.html and html/sbd-brand.html) load their typefaces from Google Fonts, so those pages contact Google's font servers (fonts.googleapis.com and fonts.gstatic.com) to render text.' Factual correction only; no new promises. Left unchanged, for Dave: the beehiiv paragraph (privacy-policy.html:89) describes an optional 'Send me the next demo' button, but demos/config.js:19 still holds the '[DAVE: beehiiv subscribe URL]' placeholder so the button does not render; whether to reword the policy or turn the button on is Dave's call. Also left: the policy's third-party list does not name cdnjs (depotops) or OpenStreetMap tiles (cheesesteaks); adding them is a disclosure wording call. Static gates passed. Same commit adds the Dec 22 CHANGELOG entry for Q-016 to Q-019. Pages deploy 50983053530 succeeded; live deploy.json sourceCommit f1fdf26e; live privacy-policy.html shows the new sentence.

## Cross-lane claims

Work in this repository that belongs to another lane, recorded here so agents do not collide.

- [x] **Q-020** — Projector Control: extract the Projctl core, engine and panel into `apps/shared/projector-control/` (Projectionist lane).
  - What: Dave approved this build on Dec 23, 2026 (all six tasks, push to main when green). While it was open, others were asked not to edit `apps/projctl/server/`, `apps/projctl/public/projector-control*.js` or `apps/shared/projector-control/`. PR #508 is left alone.
  - `status:` `done`
  - `claimed_by:` `claude-code:projectionist`
  - `claimed_at:` `2026-12-23T18:35:27-05:00`
  - `lease_until:` `none`
  - `branch_or_pr:` `verify/projector-control-component`
  - `done_when:` Projctl runs on the shared component with unchanged behavior, the six-projector sample runs on the simulator, public contracts pass, main is fast-forwarded and the deploy is confirmed.
  - `notes:` Done Dec 23, 2026: main fast-forwarded to f935e272, public contracts run 51469428041 passed (8 jobs), Pages deploy run 51470070377 succeeded and the live panel files match. Simulator only. No venue relay update and no command to a real projector.

- [x] **Q-021** — Projector Control: keep a valid PJLink power reading when a later detail query drops (Projectionist lane).
  - `status:` `done`
  - `claimed_by:` `claude:cloud`
  - `claimed_at:` `2027-01-01T23:11:24-05:00`
  - `lease_until:` `none`
  - `branch_or_pr:` `verify/pjlink-power-kept`
  - `done_when:` If the connection drops during the optional shutter, input, alarm, lamp or name queries, the status keeps the power value already read and marks the missing fields unavailable. Missing or invalid power, an abort and a target change still fail. Simulator tests cover each case, and the shared component and its copy in `apps/projctl/server/control/` agree.
  - `notes:` Done 2027-01-01 (claude:cloud): main fast-forwarded to [7ee868e6](https://github.com/DaveHomeAssist/system-by-dave/commit/7ee868e65c2a99c6d81a7f69e24bea2f4a13d6c3). [Public contracts 53246825145](https://github.com/DaveHomeAssist/system-by-dave/actions/runs/53246825145) passed (8 jobs) and [Pages 53247305395](https://github.com/DaveHomeAssist/system-by-dave/actions/runs/53247305395) succeeded. Stand-in projectors only: no venue relay update and no command to a real projector, so the venue relay still has the old behavior. Added 2026-12-24 (claude:cloud) from [PR #508](https://github.com/DaveHomeAssist/system-by-dave/pull/508), closed unmerged because the drivers were rewritten on Dec 23; its branch `codex/projctl-power-freshness-ready` is kept. Read in the code on `main`, not reproduced: in `apps/shared/projector-control/src/drivers/pjlink.js` the `optional` helper rethrows on a transport failure. Redo it on the new engine. Simulator only: no venue relay update and no command to a real projector.

## Scheduled publishing

- [x] **Q-035** (P2) Publish the January 2 Field Note on the mirror
  - `status:` `done`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2027-01-02T13:23:34-05:00`
  - `lease_until:` `2027-01-02T15:23:34-05:00`
  - `branch_or_pr:` `https://github.com/DaveHomeAssist/system-by-dave/pull/759`
  - `done_when:` Match the blog records and story files and verify the served mirror receipt.
  - `notes:` 2027-01-02. Verified 067 on both sites, the source, two field positions, parked control and all 28 story files per site. Retired readers and card paths remain unavailable. [PR 759](https://github.com/DaveHomeAssist/system-by-dave/pull/759) merged at `42ff8df9252fd68ba6934399cfaa8a2611a9525d`. [Pages 53341362863](https://github.com/DaveHomeAssist/system-by-dave/actions/runs/53341362863) passed. Matched the live mirror receipt to the blog export.

- [x] **Q-034** (P2) Publish the January 1 Field Note on the mirror
  - `status:` `done`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2027-01-01T11:00:19-05:00`
  - `lease_until:` `2027-01-01T13:00:19-05:00`
  - `branch_or_pr:` `https://github.com/DaveHomeAssist/system-by-dave/pull/758`
  - `done_when:` Match the blog records and story files and verify the served mirror receipt.
  - `notes:` 2027-01-01. Verified 066 on both sites, the source, channel swap, gray ramp and all 26 story files per site. Retired readers and card paths remain unavailable. [PR 758](https://github.com/DaveHomeAssist/system-by-dave/pull/758) merged at `9c773debc5a85088396718864b23a86889bc8d60`. [Pages 53165923875](https://github.com/DaveHomeAssist/system-by-dave/actions/runs/53165923875) passed. The Pages dependency fix landed in [PR 757](https://github.com/DaveHomeAssist/system-by-dave/pull/757).

- [ ] **Q-033** (P2) Publish the December 30 Field Note on the mirror
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-30T09:42:11-05:00`
  - `lease_until:` `2026-12-30T11:42:11-05:00`
  - `branch_or_pr:` `verify/avbd-field-note-066`
  - `done_when:` Match the release manifest, current reader and linked card to the AV blog.
  - `notes:` December 30, 2026. Preserve earlier Field Notes and all date gaps.

- [x] **Q-032** (P2) Publish the December 29 Field Note on the mirror
  - `status:` `done`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-29T08:08:29-05:00`
  - `lease_until:` `2026-12-29T10:08:29-05:00`
  - `branch_or_pr:` `https://github.com/DaveHomeAssist/system-by-dave/pull/755`
  - `done_when:` Match the release manifest, current reader and linked card to the AV blog.
  - `notes:` 2026-12-29. Verified 065 on both sites, including the interactive reader and all story hashes. [PR 755](https://github.com/DaveHomeAssist/system-by-dave/pull/755) merged as `f6466b97b1c9ecb81d9a9d9fbd6a03f63c58199b`.

- [x] **Q-031** (P2) Publish the December 28 Field Note on the mirror
  - `status:` `done`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-28T08:04:36-05:00`
  - `lease_until:` `2026-12-28T10:04:36-05:00`
  - `branch_or_pr:` `https://github.com/DaveHomeAssist/system-by-dave/pull/753`
  - `done_when:` Match the release manifest, current reader and linked card to the AV blog.
  - `notes:` 2026-12-28. Verified 064 on both sites, including the interactive reader and all story hashes. [PR 753](https://github.com/DaveHomeAssist/system-by-dave/pull/753) merged as `640208b89d54e9a4ee2b4c5f6526e1f44f24521e`.

- [ ] **Q-030** (P1) Cross-Pollinate portable garden recovery
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-28T02:48:27-05:00`
  - `lease_until:` `2026-12-28T04:48:27-05:00`
  - `branch_or_pr:` `verify/puzzle-portable-recovery`
  - `done_when:` Verify a private progress file, restore into a fresh browser, preserve existing saves and prevent duplicate reports.

- [ ] **Q-029** (P1) Protect Cross-Pollinate saves across tabs
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-28T01:13:10-05:00`
  - `lease_until:` `2026-12-28T03:13:10-05:00`
  - `branch_or_pr:` `verify/puzzle-durable-saves`
  - `done_when:` Verify offline recovery, concurrent letters, wildcard seeds, replay and reporting against the published build.

- [ ] **Q-028** (P1) Publish five revised Cross-Pollinate gardens
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-27T22:16:49-05:00`
  - `lease_until:` `2026-12-28T00:16:49-05:00`
  - `branch_or_pr:` `verify/garden-new-year`
  - `done_when:` Verify dated clues, archive, saves and reporting on the published build.

- [ ] **Q-027** (P1) Confirm private Cross-Pollinate solve reporting
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-27T20:25:53-05:00`
  - `lease_until:` `2026-12-27T22:25:53-05:00`
  - `branch_or_pr:` `verify/solve-receipts`
  - `done_when:` Verify private setup, acknowledged writes, retries and stored time without test records in the player history.

- [ ] **Q-026** (P1) Stabilize Cross-Pollinate phone keyboard
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-27T19:10:26-05:00`
  - `lease_until:` `2026-12-27T21:10:26-05:00`
  - `branch_or_pr:` `verify/puzzle-phone-keys`
  - `done_when:` Check touch key sizes with long clues and enlarged text on the live puzzle.

- [ ] **Q-025** (P1) Publish seven Cross-Pollinate gardens starting December 27 UTC
  - `status:` `claimed`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-27T08:28:37-05:00`
  - `lease_until:` `2026-12-27T10:28:37-05:00`
  - `branch_or_pr:` `verify/seven-gardens-dec27`
  - `done_when:` Verify Pages, dated clues and prior progress on the canonical puzzle route.

- [x] **Q-024** (P2) Publish the December 27 Field Note on the mirror
  - `status:` `done`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-27T08:03:27-05:00`
  - `lease_until:` `2026-12-27T10:03:27-05:00`
  - `branch_or_pr:` `verify/avbd-field-note-063`
  - `done_when:` Match the release manifest, current reader and linked card to the AV blog.
  - `notes:` 2026-12-27. Verified 063 on both sites, including the interactive reader and all story hashes. [PR 752](https://github.com/DaveHomeAssist/system-by-dave/pull/752) merged as `4524d23823b3453ec992ca2a270af1a06f7051da`.

- [x] **Q-023** (P2) Publish the December 26 Field Note on the mirror
  - `status:` `done`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-26T08:06:19-05:00`
  - `lease_until:` `2026-12-26T10:06:19-05:00`
  - `branch_or_pr:` `verify/avbd-field-note-062`
  - `done_when:` Match the release manifest, current reader and linked card to the AV blog.
  - `notes:` 2026-12-26. Verified 062 on both sites, including the interactive countdown and all story hashes. [PR 751](https://github.com/DaveHomeAssist/system-by-dave/pull/751) merged as `76579293f6376873c2e2d8857b4ef32ffc0c496d`.

- [x] **Q-022** (P2) Publish the December 25 Field Note on the mirror
  - `status:` `dropped`
  - `claimed_by:` `codex:air`
  - `claimed_at:` `2026-12-25T08:03:52-05:00`
  - `lease_until:` `none`
  - `branch_or_pr:` `verify/avbd-field-note-062`
  - `done_when:` Match the release manifest, current reader and linked card to the AV blog.
  - `notes:` Daily release for December 25, 2026. Keep earlier releases intact. Dropped 2026-12-28: the December 26 release ([PR 751](https://github.com/DaveHomeAssist/system-by-dave/pull/751)) used this branch for Field Note 062 and kept December 25 as a gap on purpose. The claim expired December 25.

## Unresolved (not queued)

- Older open items reconciled from the Matrix SBD task list: the frame-sync caption fix (hub shipped in #644; remaining page caption is in Phase 4, item 13), the Nov 30 draft PR batch (frame-sync merged in #644; the other four touched AV by Dave surfaces, now Tally's lane), and the Nov 29 security/code/UI/mobile audits under `/workspace/sbd-audit/` (reconciled; systembydave.com re-check is in Phase 4, item 15; avbydave findings belong to Tally).
- AV Suite saved-data recovery mapping and the Stream/Record raw stream key decision (Notion open tasks) concern the AV Suite, which is now Tally's. Left out of this lane's queue.

## Open decisions for Dave

1. Deletion yes for the held Field Notes files, and what systembydave.com/demos/engineering-daily/ should do afterwards.
2. housevideo.app front-door copy (wording, approve draft, or short email-only version), plus WST link and brand name if still open.
3. systembydave.com Umami website ID (or permission to create the Umami site).
4. Frame-sync page caption: ship and match the hub?
5. Whether to run the private Frozen case recording check on a private machine.
6. Marketplace site question and the /profile footer link.
