# Cross-Pollinate playtest

The direct-link preview at https://systembydave.com/puzzle/ serves a standalone,
generated artifact. Keep `puzzle/index.html` out of the sitemap while it is a
playtest preview. The page includes up-front site navigation, a skip link,
social metadata, and a CSP pinning the inline game script.

The build owner is the Cross-Pollinate repository. The export was built
from revision `f32a1b692cc448aa919813a89ead96ccb925aa74` with
`npm run build -- --system-by-dave`. Copy the whole `dist/system-by-dave/`
folder into `puzzle/` for updates: `index.html`, `manifest.webmanifest`,
`sw.js` and `icons/`. Changes to the game or its hosted markup belong in the
source repository.

Seven 11×11 gardens open from December 27, 2026 through January 2, 2027
UTC. Choose the date and select Open first grid to resume an earlier
attempt. The new puzzles keep separate Original and Replay progress.
The usual rotation resumes January 3.

The December 4 to 6 regular issues have harder clues selected by UTC date.
The original grids and saved attempts are unchanged.

The November 27 phone repair keeps all 27 in-game keyboard controls inside
320, 375 and 412 CSS-pixel portrait viewports. The 412-pixel case represents
the Galaxy Note 20 class viewport reported in the physical playtest. It also
contains the date card and Garden bed progress label without changing saved
attempt keys or requiring the phone keyboard or stylus.

The November 28 large-text repair keeps the title, date card, top bar and all 27
keyboard controls inside the same three viewports when every font is scaled
1.3x and 1.5x, which mimics an enlarged Android system text size. The source
probe fails on the previous build and passes on this one. Normal-size text
keeps the one-row header, and saved attempt keys are unchanged.

The November 28 challenge grid is a second, harder puzzle for that date. The
scheduled puzzle stays the default with its existing save key. The date picker
offers **Open challenge grid**, and a link ending in `#challenge` opens it
directly on November 28 UTC and afterwards. It saves under its own key.

The November 28 install support makes the route an installable web app. The page
links `puzzle/manifest.webmanifest` and registers `puzzle/sw.js`, whose scope is
`/puzzle/` only. Page loads are network first with the cached copy as the
offline fallback, and the worker removes only caches named `cross-pollinate-`
because other tools share this origin. Its cache name changes with every
release. The page policy adds `manifest-src 'self'` and `worker-src 'self'`.
Saved attempt keys are unchanged.

Later on November 28 the challenge grid was replaced with a harder 11 by 11
grid (71 open squares, 34 clues) after the first was solved in under five
minutes. It keeps the same picker button and `#challenge` link and saves under
a new key, so the first challenge solve is not overwritten.

The November 28 solve timer counts active solving time and shows it at the
finish. Each action adds the gap since the last one, and a gap longer than a
minute counts as one minute. A browser that opened a private player link also
reports each first solve (date, grid, size, clue count, seconds and hint
letters) to one endpoint on `workers.dev`; every other visitor sends nothing.
The page policy adds `connect-src` for that single origin. Saved attempt keys
are unchanged.

On November 30 the challenge's 34 clues were rewritten with secondary meanings,
wordplay, and a few direct footholds. The grid, seed rules, and saved attempts
carry forward. Players who finished the original attempt can use **Replay** to
try the new clues on a fresh board.
