# Changelog

All notable changes to this project are written here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.4.0] - 2026-12-29

- The jersey builder adds custom colours, trim, lettering and kit choices. Copy a link to reopen the same design and code tab. / ジャージを作るページに、好きな色の指定と、縁取り、文字、ユニフォーム一式の設定を追加しました。コピーしたリンクから、同じデザインとコードのタブをもう一度開けます。

## [1.3.1] - 2026-12-28

- The builder page has the family's header, footer and look, and both languages.
- With Japanese chosen, the demo now says the kinds of uniform, the real belts and their systems, the backgrounds and the embed page in Japanese.
- The demo and the docs site have the family's new header, tabs, buttons and footer, from Kazoku UI 2.1.

## [1.3.0] - 2026-12-23

- Presets can be found by kind: `findPresets` searches by team, years, way or kind in English, Japanese and French, and `TAGS`, `presetTags` and `presetTagCounts` give the kinds (all in `/presets`). The demo's preset search uses it.
- Adopted Biome and Vitest with coverage floors. Added Playwright screenshot and axe accessibility checks for the demo.
- The demo pages now show a shared page heading, home link and data credits. The iframe shows compact credits. The demo and documentation use kazoku-ui 1.3.
- The Uniforms intro, the designer's view label and the judogi guide describe the 1.3 gestures (a drag turns, the wheel moves a zoomed view) instead of a sideways scroll.
- The README is a short front page in English and Japanese, and the detail is in guides in both languages.

## [1.2.0] - 2026-12-06

- Corrected the README's npm status, clarified the preset catalogue and iframe dimensions, and extended the README example check to nested guides.
- Fixed HTML and iframe embeds that lost accessible descriptions, RGB colours, shrinking stripes, sawtooth sleeves or explicitly disabled options.
- Preserved chest badge SVG artwork containing delimiters in HTML and iframe embeds and fixed links in the cuffs and text guide.
- Made changes to `autoplay`, `speed` and `yaw` apply to an already turnable `<senshu-jersey>`.
- Redrew `nhl:blues-2025-home` from the club's 2025 uniform references and added `nhl:blues-2025-away`.
- Added belt grade data and drawings for Aikikai Hombu Dojo aikido, DJJV Ju-Jutsu and FIKM civilian Krav Maga, each from the governing body's own text. Documented ABCAP capoeira cords in the martial arts belt guide.
- Updated the English and Japanese CDN guides to describe versioning from 1.0.0.

## [1.1.0] - 2026-12-06

French, as a third language for the package's own words.

- **`language: "fr"`.** `LANGUAGE_IDS` is `["en", "ja", "fr"]`. A jersey's, a kit's, a cap's, a helmet's, a banner's and a judogi's accessible title (and a judogi's description) are written in French when asked, for every renderer and the element's `language` attribute. A womens fit reads *Chandail de hockey pour femmes*.
- **French names** in `CUT_NAMES`, `PATTERN_NAMES`, `JUDOGI_BELT_LABELS`, `THREAD_LABELS`, `PATCH_COLOUR_LABELS`, `ZEKKEN_INK_LABELS` and `LABEL_COLOUR_LABELS` (each entry is now `{ en, ja, fr }`). The French follows Canadian usage where it differs: *chandail*, *soccer*, *bas*, a *brune* belt.
- `test/languages.test.ts` holds every name table to all three languages, with no entry left empty or copied from the English where the words differ, and checks the French titles.
- Unchanged: the demo stays in English and Japanese, and the preset team names stay in English and Japanese.

## [1.0.0] - 2026-12-03

This is the first stable version. From here the package follows semantic versioning: a patch fixes without changing any drawing, a minor adds presets and options and redraws presets (always listed here and in `revisions.json`), and a major removes an id or an export or breaks the API. A preset id is never removed. To keep a jersey looking exactly as it does, pin an exact version: old versions stay on npm and on the CDN.

- **A revision for each preset.** A preset has no stored drawing, it is drawn from its options, so `pnpm revisions` counts a revision from a fingerprint of its reference drawing (`renderJersey` of its options, front view), kept in `scripts/revisions.json`: a redrawn preset takes the next revision, and nothing else changes one. Every preset starts at revision 1, and its `revisedIn` is 1.0.0, the first release to keep a ledger (the 0.x drawings are not fingerprinted).
- **`revisions.json`.** The package ships `@johnmorrisdotca/senshu-jerseys/revisions.json`: for every preset its current revision, the version that revision first shipped in, and its history. `PresetRevision` and `RevisionsFile` in `/presets` type it.
- **Ids that never go.** A preset id is never removed or renamed so that it stops working. A renamed preset keeps its old id: `presetOf`, `presetOptions` and the element's `preset` give the preset it became, and `RENAMED_IDS` in `/presets` lists them. No preset is renamed yet, so the list is empty. `pnpm revisions` stops if a released id is neither a preset nor renamed.
- **Versions.** The package follows semantic versioning as set out above, in the README's *Versions*, in `CONTRIBUTING.md` and in the upgrading guide (English and Japanese). `CDN` and the CDN addresses of the README and the docs point at `@1`.
- **Test only**: the gift box's e2e test loads the judogi page four times in software WebGL, so on a slow WebKit runner it ran past its 30 s and failed at a `page.goto`; it is marked slow like the demo's other heavy tests (it failed at 0.4 CPU every time before, passes after).

## [0.38.0] - 2026-11-04

"Put it in your page" is the family's embed panel (SENSHU-JERSEYS-9).

- **The demo's "Put it in your page" and the builder's code section are kazoku-ui's `<kazoku-embed-panel>`** (kazoku-ui ^0.15.1). Nothing they had is gone, and a test counts it: the five ways (the tag as the HTML tab, iframe, JavaScript as the ES module tab, SVG, Data URI), a note for each in English and Japanese, Turnable, Copy (now "Copy code"), and Download SVG, which shows on the SVG tab.
- **Added by the panel**: React, Vue, Angular and Svelte tabs, a size (160, 200, 320, 480; 200 is the drawing's own and stays out of the code), the drawing beside the code (it never turns by itself, so it adds no frame loop), Open the embed page, Read the docs and the credit line. The address keeps the tab (`et=`; `element` still opens the HTML tab) and the size (`es=`).
- `demo/embedPanel.js` writes the framework tabs from the tag `embedCode` writes, and `test/embed-panel.test.ts` holds the five ways to the package's own text, the attributes to ones the element reads and the imports to the package's exports, and compiles the React, Vue, Angular and Svelte code.
- `scripts/check-standard.mjs` is kazoku-ui 0.15's (the `embed-panel` item); the demo moves to `@johnmorrisdotca/kazoku-ui` ^0.15.1.

## [0.37.0] - 2026-11-03

- New: `bindTurn`'s handle has `speed()` and `setSpeed(degreesASecond)`: it changes how fast the jersey turns by itself while it turns, at once and from where it is; a number that is not finite or not above 0 is left out. A unit test holds it, with a bad speed and the default of 40.
- Demo: Auto-turn's speeds are the family's speed buttons, 0.5×, 1× and 2× (`<kazoku-speed-buttons>`, kazoku-ui 0.14, `^0.14.0`), beside Auto-turn and Reverse (which stays the demo's own). They multiply the demo's 20 degrees a second, and the choice is kept in the address as `pace=2` (1× leaves it off). The Judogi designer and the Uniforms page, which use the family's view controls, have the same three buttons from kazoku-ui 0.14, and their address key is `pace`, not `speed`. Browser tests hold the buttons, the speed each sets while Auto-turn runs and the address.
- Test: the Judogi designer's wheel test follows kazoku-ui 0.13, which the new range brings: the wheel over the view zooms it about the pointer (a sideways swipe still turns it, and Ctrl and the wheel still zoom); it no longer tips a focused view.

## [0.36.0] - 2026-11-03

The demo's view controls are kazoku-ui 0.12: a Centre button, a pan that cannot lose the piece, and the zoom as a slider with marks. The package is unchanged.

### Changed

- **The designer and the Uniforms page take `@johnmorrisdotca/kazoku-ui` 0.12** (a dev dependency of the demo only; was 0.7). On a desk the bar is `layout="horizontal"`: the turn on one row and the zoom as a slider marked at 1x, 2x, 3x and 5x under it (a phone keeps the classic bar, which fits its width, and now has the pinned view the full width of the page instead of the width of its bar). Once the view is zoomed or moved a **Centre** button comes into the bar and puts the piece back in the middle at Fit and the resting angle; the Home key does it without the move. The demo tells the controls the piece's size at Fit (`object-size`, taken from the canvas's `data-bounds`, or the SVG's box for a flat drawing), so a pan keeps at least a quarter of the piece in view at any angle and tilt. Exact grab (`grab-radius`) is left out on purpose: a jacket, a pair of trousers and a belt are not round, so a drag keeps the controls' fixed angle across the view. The 2x button of the controls is gone in kazoku-ui 0.10 (a double press still goes to 2x). This release also carries the demo fix made after 0.35.0: Arrow Up tips the way a drag up does.

### Added

- **`e2e/centre.demo.mjs`**: on the designer and on the Uniforms page, with a real pointer, Centre is hidden at Fit, comes in after a zoom, a drag of thousands of pixels in every direction leaves a quarter of the piece in view, and Centre puts it back (zoom 1, no pan, angle and tilt 0, the piece in the middle); and the Home key. `e2e/ground.demo.mjs` (the family's drag rule, with `e2e/ground.mjs`) is unchanged and still passes.

### Also in this release

- Docs only (MODULES-247): two more guides, with Japanese twins: architecture (the pipeline from options to an SVG string, the rules and the checks) and presets, whole uniforms and lineups; `demo/builder.html`, a page where the cut, the pattern, the colours, the style, the view, the number and the name are chosen and the code that puts the jersey in a page is copied (`embedCode`), with `e2e/builder.demo.mjs`; three more README examples (TypeScript, React, Vue).
- The README opens with the package's thumbnail, and the demo carries it as its link preview (og:image) and publishes the card, a dark card and an icon on Pages at `thumbnail.png`, `thumbnail-dark.png` and `icon.png`.

## [0.35.0] - 2026-11-03

The package meets the family's must-have list: a documentation site in English and Japanese, a guide and a tested example for every way of using it.

### Added

- **A documentation site** at https://johnmorrisdotca.github.io/senshu-jerseys/docs/ (`scripts/docs-site.mjs`, the family's generator): a reference page for every export of every entry point, nine guides (getting started, a plain page from a CDN, Vite and webpack, React, Vue, Svelte and Angular, an iframe, TypeScript and Node, how it works, troubleshooting, upgrading) and a Japanese twin of each in `docs/guides/ja/`, search, `llms.txt`. Every export has a doc comment with a summary, `@param`, `@returns` and an `@example` that is type-checked and run when the site is built.
- **`examples/`** and `pnpm test:usage`: a script tag from jsDelivr and from unpkg, an ES module import, Vite, webpack, React (also rendered on a server), Vue, Svelte, Angular, an iframe of the embed page, TypeScript and Node, each built, type-checked or run against the package as npm packs it and opened in a browser where it has a page. The guides hold the examples' text word for word; CI runs it.
- `scripts/check-standard.mjs`, the family's check of the must-have list, run by `pnpm test`.
- The README's "Every way to use it" table.

### Fixed

- **Arrow Up on the judogi designer and the Uniforms page tips the surface up, as a drag up does** (the family's drag rule: the surface under the pointer follows the pointer, and the arrow keys agree). The two pages had `key-tilt="wheel"`, which made Arrow Up tip it the other way. A drag, the other arrow keys and Auto-turn already moved the surface the way the hand does; `e2e/ground.demo.mjs` now measures it on the judogi, with kazoku-ui's shared check (`e2e/ground.mjs`).

### Changed

- The npm description starts with the plain words for the job, as the family's titles do.
- No change to what any function draws.

## [0.34.0] - 2026-11-02

### Changed (repository)

- CI no longer passes the software-GL switch to Chromium (`playwright.config.mjs` uses it off CI only): with it the hosted runners were too slow and the demo job timed out. CI has no graphics card, so it draws in software anyway.

### Added

- **A row of every gi besides judo** on the home page, the judogi designer and the Uniforms page: a labelled picture tile for each karate gi (full, three-quarter and short sleeve, kumite cut, kata cut and a new plain one with no text or patches), each jiu-jitsu gi (white, blue and black, plain, with IBJJF-legal patches and covered in patches) and each taekwondo dobok (V-neck, poom collar, dan collar, ITF wrap, black-belt hem, 5th Dan stripes), in English and Japanese. A tile opens the garment on the Uniforms page, turning, with its controls; on the Uniforms page it chooses the garment in place. The pictures are painted one at a time on the one shared graphics context, each only when its tile is near the screen. New picture in the README (`docs/images/gi-desk-*.webp`) and `e2e/gi.demo.mjs`, which checks every tile has its own picture and name, on three pages, in both languages. A jiu-jitsu women's cut is not drawn yet: it waits for reference photos.
- **`@johnmorrisdotca/senshu-jerseys/brush-kana`** (`brushKana`, `BRUSH_KANA_CHARS`, `BRUSH_KANA_FONT`): the outlines of every hiragana and katakana, the long mark, a few marks of punctuation and the kanji of the arts' names and the numerals one to ten (`一` to `十`), in a pen hand (Klee One, SIL OFL 1.1, credited and the licence kept in the NOTICE), as the same `{ d, width, height, missing }` that `fontToPath` gives, for an embroidery's `path`. No font file to load. It is its own entry: 196 kB of text, 60 kB gzipped, paid only where it is imported. `scripts/make-brush-kana.mjs` cuts such a set from any TrueType font.
- `fontToPath` takes `box: "em"`: the line's em box (100 high, the baseline 88 down, as wide as the text is set) instead of the ink's, so a glyph keeps its place on the line.

## [0.33.3] - 2026-11-02

A safety release: the 3D view can no longer ask a lot of the machine (a 3D audit after a screen-freezing draw loop in another package of the family).

### Fixed

- **The canvas had no size limit** but a ratio of 4: a box as wide as a 5K screen at a ratio of 4 was 59 million pixels. `judogiCanvas` now holds the canvas to 4096 pixels a side, 6 million in all and a ratio of 2 (`src/pixels.ts`), and the faces' pictures to 4096 across each and 24 million together on the graphics card (`scale` 8 made two pictures of 4480 x 2560 for each piece, past some phones' limit and about 200 megabytes for a suit).
- **Every `judogiCanvas` made its own WebGL context** (a browser keeps about sixteen, and the Uniforms page made one per picture tile). All of them now share one hidden WebGL 2 context and copy each paint onto their own 2D canvas.
- **A lost WebGL context left a blank canvas.** The canvas keeps its picture, the 2D painter takes over at once and the graphics card paints again when the context is back.
- **`dispose` left things behind**: the bitmaps of the faces (never closed), the shaders (two for every canvas made: 152 left over after twenty changes in the test), and the canvases' memory. They are given back, and `turn` after `dispose` does nothing. A failed start closes what it made, and a card that fails to take the pictures no longer leaves the 2D painter without a context.
- **`turn` painted again for what it already showed.** It now paints nothing when the angle, tip, zoom and move are the same; `data-paints` counts the paints.
- **`bindTurn` kept turning out of sight** (a `<senshu-jersey autoplay>` scrolled away drew every frame) and drew at the screen's rate, 120 a second on a fast one. It waits while its container is out of sight (an `IntersectionObserver`), and draws about 60 a second at most.

### Changed

- The demo's judogi designer and Uniforms page ask the canvas to paint at most about 60 times a second, never in a hidden tab or out of sight (and once when back), and make one drawing at a time: a choice made while one is being made waits and the newest wins, so the graphics card is never asked for two suits at once.
- New browser tests (`e2e/freeze.demo.mjs`): nothing drawn or asked for at rest; one frame loop and a paint a frame while turning; nothing out of sight, in a hidden tab, or under reduced motion; one context over a whole load; graphics objects, textures and script memory flat over twenty changes and a soak (a minute in CI; ten minutes measured: the heap moves between 7.7 and 16.2 MB with what is on show and does not climb, 3 to 6 graphics objects, one context, one canvas); a lost and restored context; the canvas within budget on a 5K screen at zoom 1 to 8 and for the library called with any box and ratio. Unit tests for the budget and for `bindTurn`'s frame cap and sight.

### Added (repository)

- `pnpm test:freeze` plays `e2e/freeze.demo.mjs` alone. `playwright.config.mjs` draws every Chromium project in software (SwiftShader), never on the machine's graphics card (a test run once panicked a Mac's graphics driver), and, off CI, leaves the pages that draw WebGL to CI in WebKit, which has no software switch.

## [0.33.2] - 2026-11-02

### Changed

- **The demo takes the rest of the family's shared parts from `@johnmorrisdotca/kazoku-ui` 0.7** (a dev dependency used only by the demo; the library stays dependency-free). The Uniforms page's view is the shared `<kazoku-view-controls>`, as the designer's has been since 0.33.1: its own angle and tilt sliders, Auto-turn, zoom, Fit, pan pad and Move or Turn buttons, and the page's hands (`bindView` and `bindMoves` in `demo/judogiView.js`, now removed), are gone. The address keys (`yaw`, `tilt`, `zoom`, `drag`) are the same. The designer's Save SVG and Save PNG, and the playground's Download SVG, are the shared save-image part (`saveImage`) in place of the page's own download and canvas code. The three pages that wrote their choices into the address by hand (`demo.js`, `judogi.js`, `uniforms.js`) use the shared address state: the same keys, written once a quarter of a second after the last change, so a typed word is one write, not one for each letter.
- **The family header has the shared language picker and a theme switch** (family template 2026-11-02, the same file in every repo that carries it). The English and Japanese buttons are `<kazoku-language-picker>`, which keeps the choice in the address (`?lang=`) and in the same `localStorage` key as before, so a reader's saved language stays; `familyLanguage` still fills the page's words and `window.senshuLanguage` is unchanged. `<kazoku-theme-switch>` (Light, Dark, Auto; `?theme=`) is new beside it. The tests hold the new template's hash, the header's picker and switch, and the two downloads.

### Changed (repository)

- `release.yml` is a few lines that call kazoku-ui's shared `reusable-release.yml` (pinned to v0.7.3): the same checks, tag, GitHub release with the tarball, and npm publish by trusted publishing. The trusted publisher on npmjs.com stays `release.yml`.
- `AGENTS.md` is written from kazoku-ui's template: the family rules above a marker, this repo's board, ports, checks and rules below it.

## [0.33.1] - 2026-11-01

### Changed

- **The judogi designer's view controls are the family's shared `<kazoku-view-controls>`** (`@johnmorrisdotca/kazoku-ui`, a dev dependency used only by the demo; the library stays dependency-free). The angle and tilt sliders, Auto-turn, Front, zoom, Fit, the pan pad, the Move or Turn choice and the pointer, pinch, wheel and key hands now come from that package, and the demo's own copy of them (`bindView`, `bindMoves` use in the designer, and the buttons, sliders and address code that went with them) is gone from `demo/judogi.js` and `demo/judogi.html`. The address keys (`yaw`, `tilt`, `zoom`, `drag`) are the same, so old shared links open the same view. The controls zoom about the piece's middle (`anchor`), Arrow Up goes with the wheel up (`key-tilt="wheel"`), a press, the wheel or a key stops the turn (`stop-turn`) and a drag tips by whole degrees (`tilt-step="1"`), as before. The Uniforms page keeps its own hands for now. The designer's tests reach the controls inside the element's shadow root; a touch test and a first-screen test were added.

## [0.33.0] - 2026-10-31

### Added

- **The ITF's 4th to 6th Dan stripes and the degree on the black belt** (SPX-835). `dobok: { cut: "itf", grade: "dan", dan: 4 | 5 | 6 }` sews a black stripe 3 cm wide down the outer seam of each sleeve and each trouser leg, with a row of stitching along each edge, drawn on the flat and the turning views; `competition: true` leaves them off. The ITF Tournament Rules 2023, 17.3.1, say those holders "are not allowed to wear their Doboks with black stripes on their sleeves of the shirt and trousers during competition", and nothing about their width, their place or any other degree's trim, so none is drawn for the other degrees. `dan` (1 to 9) also puts the degree in gold Roman numerals across the black belt's end, as Appendix 2 requires ("must indicate the competitor's degree"), unless `beltStyle.numeral` says otherwise. `judogiCheck` reports what is drawn (`dobok-itf-stripes`). A dobok with no `dan` is drawn as before. Exports nothing new (`JudogiDobok` has `dan` and `competition`).
- **A Taekwondo dobok switch in the judogi designer, and a 5th Dan tile on the Uniforms page.** The switch (the karate gi's and the dobok exclude each other) brings the cut (WT V-neck or ITF wrap, as picture tiles), the grade (colour belt, poom, dan), the ITF black belt's degree and, for the 4th to 6th, training or competition, all kept in the address (`dg`, `dc`, `dgr`, `dd`, `dk`); the Japanese page has its words. `test:demo` covers it, including the controls' height and the address across a reload.

### Changed

- **The poom collar's layout is now sourced**: World Taekwondo's 2022 Guidelines of Identifications show the cadet's collar split along its length into two equal halves, red along the neck's edge and black outside it, on both bands and round the back of the neck, which is how it was already drawn (docs/judogi.md, "The taekwondo dobok", replaces "the package's reading" with this); a test holds the red nearer the neck than the black.

### Fixed

- `test/dobok.test.ts` compared two drawings' lengths with their ids in, and the ids' hash varies in length, so a flag-less jacket could come out longer than a flagged one. It compares them with the ids taken out.

## [0.32.2] - 2026-10-31

### Fixed

- **Worn trousers no longer show through the jacket's skirt** (SPX-835). On a suit with the belt tied, side on and a little round (60 to 120 and 240 to 300 degrees), the trousers' waistband and drawstring stood a little nearer than the belted jacket's skirt just under the belt, and the graphics card's depth test drew them over the cloth, so the skirt looked see-through. Worn, the gathered trousers are now shallower and narrower at the waist and hip rows (`D_WORN`, `H_WORN` in `judogiPants.ts`), as their drawstring pulls them in; laid out flat they are as they were, and the jacket, the belt and the canvas and SVG painters (which draw the trousers first) are unchanged. `test/skirtDepth.test.ts` puts both pieces on a depth buffer for the judogi (belted, unbelted, thick cloth), the karate gi, the jiu-jitsu gi and the dobok at ten side angles and checks that no trouser cell is in front of the skirt where the skirt covers it.

## [0.32.1] - 2026-10-31

### Fixed

- **A striped tail's edges are clean at 5x** (SPX-836). On a red-white belt with a tip or bars, a cell grown at its corners (`STRAP_GROW`, which keeps the ribbon spikes away) showed the kohaku red of the strap's edge strip beside the black or white bars, and the belt's own colour past a stripe along its edge, so the edges of a tail looked ragged in the WebGL, canvas and SVG painters. The tip and bars are now sewn round the edges: each end's colour blocks lie on the strap's edge strip and run out over every strip's margin, and a stripe along the belt that reaches an edge does the same. The grow, the cells, the flat drawings and every belt without stripes are as they were. `test/beltEdges.test.ts` samples the grown triangle of every cell of both ends and the edge strip and checks that no fringe point is a different colour from the cloth it grows from.

## [0.32.0] - 2026-10-31

### Added

- **The Judogi designer takes a font file, the country's letters and the trouser hem** (SPX-834). Each embroidery line has a "Choose a .ttf file" picker and an Across or Down choice: the file goes through `fontToPath` in the browser and becomes the line's `path`; the address keeps only the file's name and the direction (`e1file`, `e1dir`, `e2file`, `e2dir`), says "Pick the font again" after a reload, and shows `fontToPath`'s message for a file it refuses (CFF, WOFF). The country's letters (`nation`) have a code, Thread or Print, the shoulder, the letter colour and a print's band colour (`nc`, `ns`, `np`, `ni`, `nb`). The trouser hem (`hemAboveAnkleCm`) is 2, 5 or 10 cm (`hem`). The stage carries a `data-frame` fingerprint of the drawing so that the tests can tell it changed. The library is unchanged.

## [0.31.0] - 2026-10-31

### Added

- **The designer's view fits, zooms and pans** (SPX-738). The picture is the whole of the view and is fitted so that every piece, belt ends of 55 cm included, lies inside it with a margin at every angle and tilt, whatever the display. Zoomed in, a plain drag (one finger on a phone) moves the view; Move and Turn buttons choose between moving and turning (`drag=turn` in the address); arrow buttons move it a quarter of the view; Fit puts it back. + and − zoom about the middle of the piece as it is turned, a Ctrl or Command wheel, a pinch and a double press about the pointer. This closes the case where a belt at 2x, -179 degrees and -30 tilt was cut off with no way to move it. On the Judogi and Uniforms pages.
- `judogiCanvas` takes `fill: true` with `box`: the canvas is exactly the box and the drawing is fitted into it, and `turn` fits the drawing at every angle of the current tilt with its middle at the canvas's middle.

## [0.30.1] - 2026-10-31

### Fixed

- **A jiu-jitsu gi's trousers stop 2 cm above the ankle bone, the IBJJF's limit, unless a hem is asked for** (SPX-833). Until now every gi drew the 5 cm hem of the IJF. `hemAboveAnkleCm` still overrides it (`BJJ_HEM_CM` is the default, 2). The judogi, karate gi and dobok are as they were, byte for byte.

### Changed

- **The jiu-jitsu patches are cut by `shapedCloth`** (SPX-833): `bjjPatch.ts` no longer carries its own copy of the shapes, the inset outlines and the cloth (97 lines fewer). The drawing is the same: 2,604 renders (every preset in every colour, every display and view, and every shape, edge and thickness) are byte-equal before and after. `outlineOf` is gone from `bjjPatch.ts` (it was not exported from the package); use `clothOutline`.
- **The Uniforms page has a "Trouser hem" choice** (garment's own, 2, 5 or 10 cm), kept in the address as `hem`.

## [0.30.0] - 2026-10-31

### Added

- **`nation`: the country's letters on the shoulder, stitched or printed flat** (SPX-701). `nation: { code: "CAN", name, place, style, thread, ink, band, reading, heightCm, lengthCm }` puts a 2 to 4 letter code down the top of the sleeve from the collar, on `shoulder-left` (the default), `shoulder-right` or `shoulders`: as satin thread (`style: "embroidery"`, the default) or as a printed strip (`style: "print"`: flat ink on the cloth with no thickness, edge or shadow, with an optional ground, `band`). It sits in the IJF's shoulder stripe, held to 25 by 5 cm (IJF Judogi Rules 09 03 2022, C1.5 page 8; C1.4 page 7), and `judogiCheck` reports it as `nation`. New exports: `NATION_PLACES`, `NATION_STYLES` and the types `JudogiNation`, `NationPlace`, `NationStyle`.

## [0.29.0] - 2026-10-31

### Added

- **`fontToPath`: text to outlines, so embroidery can use a brush face without shipping or loading a font** (SPX-701). `fontToPath(bytes, text, { direction, spacing, precision })` reads the `.ttf` you give it and returns the text as one path, `{ d, width, height, missing }`, which is an embroidery's `path` as it stands: `{ place: "jacket-chest", path: fontToPath(brush, "柔道", { direction: "down" }), thread: "red" }`. Run it once and keep the result (four kanji in Yuji Syuku are about 10 kB of path, 7 kB at `precision: 0`): the page needs no font, no `@font-face`, and a saved SVG and the canvas painter draw it unchanged. `direction: "down"` stands each character upright in a column. A character the font lacks is left out and listed in `missing`. Reads TrueType `glyf` outlines with composites and character maps of formats 4 and 12, about 2.7 kB gzipped, no dependency, and tree-shaken out of a bundle that does not import it; CFF (`.otf`), WOFF, WOFF2 and `.ttc` are refused with a message that says so. Tried with Yuji Syuku, Yuji Mai and Klee One (SIL OFL 1.1, none shipped; docs/judogi.md names the fonts and their credit). Exports `fontToPath` and the types `FontPath` and `FontPathOptions`.

### Fixed

- **Thread on a `path` embroidery keeps its size whatever units the outline is in.** The satin rows, the edge, the shadow and the light line were drawn in the outline's own units, so an outline of 100 or 1000 units to the em, shrunk to a few centimetres on the cloth, came out as a flat tint with no rows. They are now the size they are on a letter (`satinDefs` and `satinShape` take a `unit`; the default leaves every other drawing byte for byte as it was).

## [0.28.1] - 2026-10-31

### Fixed

- **The jacket is as deep as a person, not a slab, turned to its side** (SPX-828). The half depth of the body rows is up from 14-32 to 14-38.5 units (shoulders 29 to 35, chest 32 to 38, skirt 31-32 to 33.5-38.5), so it is 0.70 of its width deep from the chest to the hem (it was 0.45 to 0.65) and 0.5 to 0.55 across the shoulders, from ANSUR II's chest, waist and hip depths (docs/judogi.md, "How deep the body is"). The trousers' hips are 1.2 times deeper. The belt, collar, patches, labels and sleeves follow the new depth.
- **The karate gi and the dobok no longer cover the judo knee panel with a copy of the trousers' cloth**: they draw the trousers with `knee: false`, and `plainKnees` is gone. `karateMarks` takes `(uid, karate)`.
- The demo's gift-box test reloads the page through a blank page (a WebKit run on the CI runner never finished a `goto` to the address the page had set with `replaceState`), and is two tests.

## [0.28.0] - 2026-10-31

### Added

- **A trouser hem option** (SPX-832). `hemAboveAnkleCm` on `renderJudogi` and `judogiFrame` (and the fifth argument of `pantsFace`) sets how far above the outer ankle bone the trousers stop, 2 to 10 cm, 5 by default so today's drawing is unchanged byte for byte. The IJF's limit is 5 cm (Judogi Rules), the IBJJF's 2 cm (its uniform rules); `PANTS_HEM_CM` and `pantsHemCm` are exported, and `judogiCheck` adds `trouser-hem` when the option is given. The knee panel stays where the knee is.
- **`shapedCloth`: a patch's cloth in any shape** (SPX-832). `cloth` cut to a rounded rectangle, circle, shield or a custom path, with the same thickness (`PATCH_MM`), edge (`PATCH_EDGES`), shade, lift and stitching; exported with `clothOutline`, `clothPath` and the `ClothShape` type. It draws what the jiu-jitsu gi's patches draw. See docs/judogi.md, "Back patches".

## [0.27.0] - 2026-10-31

### Added

- **The jiu-jitsu gi, with patches all over** (SPX-788). `bjj` on `renderJudogi` and `judogiFrame` draws a Brazilian jiu-jitsu gi on the judogi's volumes: a shorter, fitted jacket (its hem about 71 cm down at 170 cm, taken in 8 per cent at the waist, its skirt standing out over the trousers) in a pearl weave, tapered sleeves, a thick stitched collar (1.3 cm thick and 4.9 cm wide, seven rows of stitching, drawn as a rubber-filled roll), trousers with a long reinforced knee and loops on the waistband, in white, royal blue or black (`BJJ_COLOURS`), and the belt tied as that art ties it (`GARMENT_TIES.bjj`). Patches are sewn in named zones (`BJJ_ZONES`: shoulder, upper arm, forearm, lapel, upper back, lower back, skirt, hip, thigh, knee, shin, calf, the back of the arm), 0 to many, each a rectangle, a rounded one, a circle, a shield or a custom outline, with a size, a colour, a border and words or generic placeholder art, 3 to 4 mm thick with the edge stitched (`running` or `satin`), on the cloth so they turn with it. Two presets: `ibjjf`, a patch in each location the IBJJF's Uniform Manual for Manufactures (Section A, edition EN-07, section 6) authorizes, inside its size and 15 cm from the cuff, and `covered`, a patch in every zone. `judogiCheck` reports the manual's measures and which patches are in an authorized place. A uniforms-page tile for each colour and each look. See docs/judogi.md, "The jiu-jitsu gi".
- `GiCut` has `fit`, `skirtDepth`, `weave` and `lapelRows`, which the jiu-jitsu gi uses; the judogi's cut is unchanged.

### Fixed

- A jacket cut shorter than the judogi's no longer has its lapel hang below its hem in the turning view (the kumite karate gi's did, by 12 units).

## [0.26.1] - 2026-10-30

### Added

- **`knee: false` leaves out the trousers' knee panel** (SPX-827). `renderJudogi` and `judogiFrame` take `knee` (`true` by default, so today's drawing is unchanged); `pantsFace` takes it as a fourth argument. Only the front of the trousers changes.

### Fixed

- **The drawstring cord is valid XML** (SPX-827). `cord()` wrote `stroke-linecap` twice on its braid path, which browsers accept and a saved SVG does not. It writes it once. `test/judogiXml.test.ts` parses every judogi, karate gi and dobok drawing (the presets, the marks, the modes, the views and several angles) as strict XML with no repeated attribute; it found no other duplicate.

## [0.26.0] - 2026-10-30

### Added

- **Belt variants: how the belt is tied, and each art's belts** (SPX-787). `beltKnot` ties the belt `spread` (twice round, the ends parting from the square knot in a V: judo's), `hanging` (twice round, the ends hanging side by side, the one over the knot lying on the other where they touch) or `single` (once round, as the ITF's black belt is made: "of sufficient length to wrap only one time around the waist"), and `beltTailCm` sets how far the ends hang, 15 to 55 cm (`BELT_KNOTS`, `BELT_TAIL_CM`). Each garment ties its belt its own way unless asked (`GARMENT_TIES`): the judogi 25 cm in a V as before (its drawing is unchanged), the karate gi hanging to just above the knee, 50 cm, as in the reference photograph (25 cm on the kumite and kata cuts, inside the WKF's 15 cm to three-quarters of the thigh), the WT dobok hanging 38 cm and the ITF dobok once round, 40 cm. Long ends rest on the belt, then on the skirt, and past the hem hang straight on at the depth they left it; each samples a strip of its own of the belt's drawing with its cut end where the judogi's falls, so tips, bars, tags, names and a kohaku belt's red ends stay where they were; the flat views draw the same tie, and the jacket's and the belt's boxes grow to hold the ends. **Roman numerals** (`beltStyle.numeral`: `{ value: 4 }`, gold by default, across the left end, tops toward the knot, I to X as the package's own satin strokes): the ITF's degrees "in gold coloured Roman Numerals, positioned transversally across one end of the belt". **New presets, by art** (`BeltPreset.art`, and `tie` where the art ties it its own way): karate's brown kyu belts with black bars and black dan belts with one, three or five gold bars (a lead, style by style), the ITF's tipped colour belts, its senior black belts I, IV and VII and its junior black belt (a white stripe 1 cm wide, II), the poom belt (black over red, lengthwise) and a taekwondo dan belt with gold bars (a lead). `judogiCheck` reports the tie: the IJF's 20 to 30 cm and a V on a judogi, the WKF's limits on a competition karate gi, once round and at most 5 cm on an ITF dobok (`dobok-itf-belt`). The Uniforms page's belts are in a row per art (judo, jiu-jitsu, karate, taekwondo), drawn tied as they are worn, or folded when the folded belt is on show, and the knot and the ends' length are choices of their own (`knot`, `tail` in the address). Sources, read 2026-10-30: the ITF Umpire Rules, Appendix 2, Approved Clothing (in force January 1st, 2015), World Taekwondo's 2022 Guidelines of Identifications, the WKF Kumite Competition Rules 2024, Article 2, the IJF Judogi Rules (09 03 2022), and Wikipedia's "Karate gi" (docs/judogi.md, "How the belt is tied"). Exports `BELT_KNOTS`, `BELT_TAIL_CM`, `GARMENT_TIES`, `roman` and the types `BeltKnot`, `BeltTie`, `BeltNumeral`.

### Fixed

- **The karate gi's look, checked against a reference photograph.** The three-quarter sleeve ends clearly at mid-forearm and the short one just above the elbow (`KARATE_SLEEVE_SHARE` 0.88 and 0.68 of the sleeve, were 0.76 and 0.52, which both ended near the elbow). The round patches are 9 cm across (`SLEEVE_PATCH_CM`, `LEG_PATCH_CM`; they were 8.4 and 7.6 cm), the sleeve's a little lower on the upper arm where the sleeve is wide enough to hold it. The kanji down the chest are laid heavy, as a brush's strokes are stitched, the satin grown round each glyph (a new `heavy` width on the thread's text), with no font shipped. **No ghost of the knee panel on the karate gi's and the dobok's trousers**: the cover over the judogi's reinforced knee is now the leg exactly as drawn round it (cloth, twill and the trousers' own long folds, clipped to the cover), where its approximate folds left faint rectangles; a mark sewn on the thigh is drawn over it.

## [0.25.1] - 2026-10-30

### Fixed

- **Woven labels have thickness and a sewn edge** (SPX-793). The approval label (on the jacket, the trousers and the belt), the neck label and its size tag were flat cloth. They are now 3 mm thick by default, kept to 2 to 4 mm (`thicknessMm` on `label`; `LABEL_MM` holds the range, `{ min: 2, max: 4, default: 3 }`): the cut edge stands off the garment with a lift and shade when the piece turns, and a running stitch sits just inside the edge where the label is sewn on. Not bulky at small sizes, since the thickness scales with the drawing. A belt's end tags are unchanged. The package sets the label thickness (2026-10-30) because no published measurement was found. Tests in `test/judogiLabelBuild.test.ts` at yaw 0, 30, 70 and 150.

## [0.25.0] - 2026-10-30

### Added

- **A taekwondo dobok** (SPX-786): `dobok` on `renderJudogi` and `judogiFrame` draws the judogi's jacket, trousers and belt as a dobok in a lighter, plainer cloth, cut one of two ways (`cut`). `wt`: World Taekwondo's pullover with a V-neck 4 cm wide and about 18.6 cm deep, its two bands crossing at the V and running round the back of the neck as a band of their own in the turning view, sleeves that narrow to the wrist, a longer top with 20 cm side slits. `itf`: the ITF's jacket that wraps left over right, with a narrower plain lapel and its outer ties knotted at the wearer's right side. `grade` (`kup`, `poom`, `dan`) sets the trim: the V-neck is the cloth's white, black and red (the red along the neck's edge) or black; the ITF jacket of a black belt has a black band along its hem, front and back. The back is printed with black lettering (`lettering`, "TAEKWONDO" or "TAEKWON-DO" by default, up to 16 characters) in the box the rules give, and the flag's neutral placeholder is sewn at each cut's own spot (`flag`): the right upper arm (WT, 10 by 7 cm) or the right chest (ITF, 5 by 3 cm). The judogi's emblem has a new place for that, `chest-right`. The trousers have no reinforced knee. `judogiCheck` reports World Taekwondo's or the ITF's facts in place of the IJF's. Exports `DOBOK_CUTS`, `DOBOK_GRADES` and the types `DobokCut`, `DobokGrade`, `JudogiDobok`. The Uniforms page has five dobok tiles. Sources, read 2026-10-30: the World Taekwondo Guidelines on Logo, MI, CE and Technical Requirements (as of March 1, 2022), the ITF Tournament Rules 2023, and the ITF Umpire Rules, Appendices 2 and 8 (in force January 1st, 2015) (docs/judogi.md, "The taekwondo dobok"). The belt is worn as it is; long dobok belt ends, the poomsae divisions' coloured trousers and the ITF's 4th to 6th Dan stripes are not drawn.


## [0.24.1] - 2026-10-30

### Fixed

- **The worn belt's knot is a solid square knot** (SPX-792). It stood about 3.4 cm out from the cloth and, seen edge on (turns of 255 to 285 degrees, worst at 3x), read as a fan of thin ribbons. It is now two closed lengths of the belt with their own thickness from every side (face, back, two edges and cut ends): the wrap across the front, sinking into the turns at each side, and the crossing end lying over it and running down to the right-hand end, with a slight swell at the middle for the light. It stands 2.7 cm out at the most and its edge-on width never breaks into strips (`src/judogiKnot.ts`, which replaces the knot in `judogiStrap.ts`). A belt strap's cells are also grown less at their corners (0.3 against 0.9 of the cloth's, `STRAP_GROW`), so a cell seen along its face no longer shows as a spike. `test/beltWrap.test.ts` holds the knot within 2.9 cm of the body's outline and its edge-on silhouette at least 4.5 units wide and in one piece at 75, 90, 270 and 285 degrees, at tilts of -20, 0 and 15.

## [0.24.0] - 2026-10-30

### Added

- **A karate gi** (SPX-724): `karate` on `renderJudogi` and `judogiFrame` draws the judogi's jacket, trousers and belt as a karate gi: a lighter, plainer cloth (one fine weave, no quilted skirt, no waist seam, a single hem, softer folds), a narrower lapel and collar, no reinforced knee, a sleeve to the wrist, mid-forearm or the elbow (`sleeve: "full" | "three-quarter" | "short"`), a `training`, `kumite` or `kata` cut (`cut`; the hem and the softness of the cloth, and what is carried unasked), kanji stitched down the wearer's left chest (`text`, `thread`; `空手` by default on the training cut), a round patch on the left sleeve and left leg in neutral placeholder art (`patches`) (`tailCm` and longer belt ends are not part of this: the belt's hanging ends stay 25 cm until the belt variants land). `judogiCheck` reports the WKF's measures (sleeves between halfway down the forearm and the bend of the wrist, the jacket covering the hips, the trousers covering two thirds of the shin, the belt leaving 15 cm free each side of the knot, no personal embroidery on a competition gi) in place of the IJF's. Exports `KARATE_CUTS`, `KARATE_SLEEVES`, `KARATE_SLEEVE_SHARE`, `KARATE_TEXT` and the types `JudogiKarate`, `KarateCut`, `KarateSleeve`. The Uniforms page has a tile for each sleeve and for the kumite and kata cuts, and the designer a Karate gi switch with its controls. Sources, read 2026-10-30: the WKF Kumite Competition Rules (valid from 1.1.2024) and Karate Competition Rules (effective from 1.1.2020), Article 2, and Wikipedia's Karate gi (docs/judogi.md, "The karate gi").

## [0.23.3] - 2026-10-30

### Fixed

- **The worn belt's hanging ends lie on the jacket's skirt** (SPX-744). They hung straight down in front of it, so seen from the side (turns of 60 to 105 and 255 to 285 degrees) they stood 2 to 3 cm clear of the body's outline, and over the lapel they were hidden by it. Each end now rests on the belt's lower edge where it hangs from the knot and settles onto the cloth below (the jacket's rows ride in the belt's description, `StrapDesc.skirt`, about 0.2 kB a drawing), a lapel's thickness off the cloth. The belt ring wrapping the side walls, the sleeve in front of the belt and the knot's cells were already right since 0.21.3. `test/beltWrap.test.ts` holds the ends and the knot within reach of the body's outline at 60, 90, 105, 120, 240, 255, 270 and 285 degrees, the belt behind the near sleeve where it covers it, and the painter's order.

## [0.23.2] - 2026-10-30

### Added

- **A Uniforms page in the demo** (SPX-789): `uniforms.html` shows every garment side by side as picture tiles, each wearing the chosen belt (judogi white and blue now; a later garment is one more entry in `demo/uniformsList.js`), a row of belts folded (the grade colours and every real arrangement of `BELT_PRESETS`), and the chosen garment large and turnable (worn, belt alone or folded belt). Garment, belt, display, angle, tilt and zoom are kept in the address. It reuses the designer's view, tiles and styles. The package itself is unchanged.

### Changed

- **Sewn patches are 3 to 4 mm thick, 3.5 mm by default, with a stitched edge.** A back patch, an emblem and a flag patch stand off the cloth by their thickness and their cut edge shows in shade as the garment turns. The package uses this range (2026-10-30) for an embroidered or woven patch stitched onto the garment with its backing, without adding bulk. The back patch's edge is a running stitch near the edge (`edge: "running"`, the default), and a woven square and a bordered emblem have a satin border. `backPatch.thicknessMm` and `backPatch.edge` set them; `PATCH_MM` and `PATCH_EDGES` are exported. The flag patch's merrowed edge stays 1.7 mm.

## [0.23.1] - 2026-10-30

### Changed

- **The trousers' drawstring is a flat braided cord, 1 cm wide and about 4 mm thick** (it was a round cord drawn about 9 mm across). Its lower and right edges stand up as its thickness, the top is shaded across, and the braid shows as fine ticks; the bow's loops, the knots and the hanging ends turn with the trousers. The package sets the drawstring width at 1 cm and its thickness at 3 to 5 mm (2026-10-30). The makers' published pages consulted gave no drawstring width. `test/judogiDrawstring.test.ts` holds the width and thickness, face on and turned at 30, 60 and 90 degrees.

## [0.23.0] - 2026-10-28

### Fixed

- **The folded belt and the gift box draw quickly again, in WebKit as well as Chromium** (SPX-735). The folded belt had grown to about 9,100 cells (it was about 3,000), which took Safari's engine tens of seconds to paint as an SVG and a fifth of a second a turn. It is now about 3,700 cells, with the same look: a layer's run is cut only where the cloth bends (a run that lies on the straight line between its neighbours, to a fiftieth of a centimetre, is one cell, never longer than 6 cm), a fold takes eight steps round its half circle (it was sixteen), the broad face is two strips across (it was four) and each rounded edge two cells (it was three). **A drawing that stands still** (`view: "flat"` and `"flat-back"` of the folded belt and the box) **no longer carries the cells nobody sees**: those facing away, and those wholly covered by cells drawn after them (`seenCells`), so a folded belt's flat SVG is under 800 kB, where it was 4.8 MB. **Painting a face for the canvas** no longer carries the SVG's per-cell triangles and clips in its defs (they are in a group, `<g data-cells>`, that `judogiCanvas` leaves out): a jacket and trousers on the canvas take about a fifth of the time to set up. In the designer the folded belt and the box laid flat are drawn on the canvas like the turning views, and a canvas is made from the new **`bare: true`** option of `renderJudogi` and `judogiFrame` (each piece's description and the pictures of its faces, none of its cells: a third of the work for the page to make and parse), with the whole drawing used only where the canvas cannot be made.
- **Dragging turns the piece at every zoom** (SPX-750). In the previous release, dragging panned the view when zoomed in. To move a zoomed view: Shift and drag, the middle or right button, or two fingers. The Drag: move / Drag: turn button is gone. **The wheel tips the piece the way it first did** (wheel down shows it more from below, as before the drag fix flipped it, which was only meant for the drag); Arrow Up and Arrow Down go back with it. A drag up still lifts the front, and the Tilt slider is as it was. In a flat layout, which cannot turn, a drag still moves a zoomed view.

### Added

- **The Kodokan emblem** (SPX-751). `emblem: { mark: "kodokan" }` draws the Kodokan's emblem (a white flower of sixteen petals with a thin dark edge round a red disc) on the left chest or a sleeve, with no patch border unless `frame: "patch"` is asked for; artwork you give still wins. In the designer it is a tile of the emblem picker (`emblem=kodokan`). Drawn by the package as vector, about 1 kB, from how it looks, not from any file; the emblem's trademark status is unchecked (docs/judogi.md, NOTICE.md).
- **Marks no longer collide.** Every mark (embroidery, maker's logo, national emblem, Approved label, the branding's S) now belongs to an area of one face of a garment, held 1 cm in from seams, the side vent, the hem's stitching, the belt's band, the drawstring, the neck label, the knee panel and a belt end's tip and bars (`src/judogiPlaces.ts`). Marks are laid out in a fixed order; one that would touch another or leave its area is made smaller (down to 60 per cent) and moved to the nearest free spot in its area, with 1 cm between marks. One that cannot fit is not drawn, and `judogiCheck` reports it (`skipped-<mark>`, `met: false`); the designer shows the note. `test/mark-places.test.ts` checks every mark alone, every pair and every triple that can meet, at every belt width, for boxes inside their area and clear of everything else.
- **New places on the trousers:** `pants-thigh-left` and `pants-thigh-right` for an embroidery (the upper front of the leg, where a maker's tonal logo sits) and for the maker's logo; the existing `pants-left` and `pants-right` embroidery are KuSakura's "pants embroidery, left and right side" at the hip under the waistband, and the maker's woven patch `pants-waist-*` sits off centre beside the fly and drawstring.
- **`tonal: true`** on an embroidery and on a logo: thread the colour of the cloth (white on white, blue on blue), seen by its sheen and relief only. In the designer: a "Thread colour" switch on each embroidery line and a "Logo thread" switch, in the address as `e1n`, `e2n` and `logon`.
- The designer's embroidery places are grouped by garment (jacket, trousers, belt), with the new places in English and Japanese.
- **`mode: "folded"` and `mode: "box"`: a belt folded flat as a shop shows it, and in its gift box.** The folded belt is a stiff band doubled back on itself (see Changed), both free ends at the near end with the label right at the tip, lying at an angle, with an optional white paper band (`band`); it takes everything the belt takes (colour, kohaku sections, `beltStyle`, width, marks, label, branding). The box is a long kiri (paulownia) wood box 7 x 7 cm with a slide-on lid engraved `御帯` (`boxText`, `boxWood`), or a silver cardboard box with a white label strip and a neutral round red seal (`boxType`), closed, open with the lid beside it and the belt in it, or empty (`boxState`). The box size follows the belt size (`beltSize`, `boxSizeFor`, `boxDims`, `beltCmOfSize`): the wooden box holds a belt of size 6 at most and the silver one 6.5, and a longer belt is not drawn in a box (`judogiCheck` says so). Designer: two Display tiles, their controls and the address keys `bsz`, `bnd`, `bxt`, `bxs`, `bxx`, `bxw`, `bxz`. Docs: "The folded belt and the gift boxes" in docs/judogi.md.
- **Belt specifications as data** (`beltWidthsFor`, `BELT_MODELS`, `BELT_SIZES`, `KOHAKU`, `MAKER_EMBROIDERY`, `BELT_THICKNESSES`, `BELT_END_TAGS`, `BELT_SIZE_TAG_LINE`, `EMBROIDERY_STITCHINGS` and the helpers): the widths, stitch lines, thicknesses and lengths by size number that a maker's catalogue gives, the kohaku belt's sections, and the embroidery a maker offers, with sources and the day read (docs/judogi.md, "Belt specifications").
- **`stitching: "integrated"`** on an embroidery: worked into the belt as it is made, flatter than the default `applied`, on every garment.

### Changed

- **The folded belt is a stiff, thick band folded the way a shop folds it.** It is doubled back eight times for a size 4 (six to ten layers by the belt's length, always even, so both free ends are at the near end and the bundle is about seven belt widths long, where it was six layers, about ten), each layer with the belt's own thickness (a kohaku or black belt is drawn in its thick grade unless `beltThickness` says otherwise) and rounded edges. The layers never lie flat: they lie close in the middle of the bundle and spring apart toward its ends, so the stack is taller than its layers, and each fold is a thick round U-bend. The bundle bows a little, the lower layers stand out a little further at the near end, and the folds are uneven (the same way every time for the same belt). It is looked at from higher up (44 degrees, was 28) and turned (`FOLDED_TURN` -126) so that the top layer's whole face shows with its stitch rows, as in a shop's photograph. With `beltTags` the label and the size tag sit on the top layer's tip (the size tag shows the belt's size number, not the judogi's).
- **The folded belt is cloth, not planks, and its colours fall where they really do.** Each layer bends along its length (the gap to the layer below opens and closes along the bundle, the lower layers droop toward the near end, they bow and skew in plan and stand out unevenly), the cloth is a little crowned across its width with rounder edges, the folds are round and tight, and a loose belt is about 1.6 times its stitched thickness (about a centimetre a layer, as in the photographs). A kohaku belt's red and white sections are laid by the belt's real length (about 16 cm, an odd number of them so it is red at both ends, `kohakuSection`, `foldedPanels`): the top layer is red from the tip for the first section, then white, and a fold carries the colours round it. The maker's label and size tag sit at the tip as in a shop's photograph: with `beltTags` a folded belt shows a navy label with the Senshu S over its name and the fibre line, then the size tag (a black tag with an orange numeral and the "made in Japan" line), no white tag unless `white` is asked for, all lettered across the belt; new `makerColour`, `makerThread` and `sizeThread` on `beltTags` change them. The rows of stitches are finer (16 rows by default, fine dashes, each row started at its own place) and a white belt's thread is nearly the cloth's own.
- **A boxed belt is folded in eight, and a box keeps the maker's size.** The wooden box is 7 x 7 cm outside with a standard 4.5 cm belt (the maker's own figures; walls 6 mm and a 1 cm lid slab leave 5.4 cm inside) and the silver one about 5 cm wide with a 5.5 cm base, whatever the belt's thickness; a box grows only for a belt that needs more (wider than it takes with a little play, or so thick that pressed as far as it goes it still does not fit). With the lid on, the lid presses the springy bundle down: its layers are squeezed (up to a fifth of their thickness) and their gaps closed until the bundle is exactly as high as the inside (`closedBundle`, `boxInnerHeight`, `bundleHeight`). With the lid off, the bundle springs back and stands proud of the tray's rim by a few millimetres that follow the belt's thickness (`openBundle`, `SPRING_PROUD`: about 4 mm for a standard belt, a little more in the middle than at the ends), as a stiff belt does in the maker's photograph. The length still follows the box size. New exports `bundleHeight`, `closedBundle`, `openBundle`, `boxInnerHeight`, `foldedLayersFor` and the type `BoxFit`.
- **A folded belt's or a box's cells are grown less at their corners** (a quarter of a unit, was nine tenths), which drew spikes round the folds and the rounded edges, and a folded belt on its own is judged by depth per pixel on the graphics card.
- **The jacket is solid cloth inside as well as out** (turned, from any side and tip). The upper body has an inner face for the back and the front panel (the same weave, darker, shaded under the collar, a cloth's thickness inside the outer one), a rim round the neck's edge, and a wall down each inner side, so looking into the neck shows cloth, not the page. The V between the lapels is cut through the cloth (it was a flat grey card painted on the front), and through it the inside of the back shows. **The neck label and the size tag are sewn on the inside of the back panel**, just under the collar, and are seen only from the front through the opening (new mark place `jacket-back-inner`, which the marks keep clear of), no longer decals on the front's drawing. The face's picture carries the inner drawing below the jacket's own (`Face.extra`, `INNER_DY`); the flat views never show it. `VolumeDesc.inner`, `innerCells` (`judogiInner.ts`).
- **The collar sits on the neck with no gap** (the band stood 3 mm off the cloth) and, on the graphics card, is hidden by the body pixel by pixel where the body is in front (the lapels, seen from behind, no longer show as ragged tabs and notches at the neck): `placeCell(..., exact)` leaves out the whole-cell guess (`Cell.also`) there, and a collar stands 0.5 unit nearer than the cloth it lies on. The 2D painter and the SVG keep the whole-cell guess.
- **The judogi's proportions are measured from real photographs.** The jacket and trousers were redrawn to the medians measured from the reference photographs (landmarks marked on each photograph and divided by its own jacket height, so the picture's size drops out): shoulder to shoulder .64 of the jacket's height (photographs' median .62), armpit to armpit .43, the belted waist .45, the hem .55, the sleeves hanging 14 degrees from the body, the belt at .63 of the way down the jacket (the form's belts sit higher, a man's lower), the waistband of the trousers .345 and both legs at the hem .42 of their length. The wide cut of the last change (57 cm across the chest, which read as a bodybuilder's) is gone: the body is about 47 cm across under the shoulders, as the photographs show, and the shoulders are 3 cm wider than the cut before it, as the standing men's are. Laid over each photograph at the same height, the outline of the render now agrees with the photograph's (overlap 0.93 on the white form turned a little, 0.87 on the standing man). The depth of the body is unchanged: no photograph shows it. The belted waist is a little fuller (it was a form's), the skirt hangs shorter below the belt, and the trousers' hips are narrower inside the jacket. `test/judogiProportions.test.ts` pins each ratio to its photograph median.
- **The jacket's inside runs to the hem.** Tipped to look up into the open bottom (or from behind), the jacket showed nothing behind its front shell: the inner faces stopped at the chest. The back panel's and the front panel's inner faces and the walls between them now run down to the hem, with a rim of cloth along the hem's edge, shaded darker inward as at the neck (`INNER_TO` is the hem). A test renders the jacket alone tipped from below at every 20 degrees and finds no background inside its silhouette.
- **The national emblem is centred on the chest from the jacket's own outline.** The chest's area is worked out from the top lapel's band and the sleeve's seam (`chestSpan`, `CHEST_TOP`, `CHEST_BOTTOM`), not fixed numbers for an older cut, and the emblem sits in the middle of it, clear of both. The belt's band and the hem's corner follow the belt's new height (`BELT_BOTTOM`), and a sleeve's marks follow its real lean (`SLEEVE_ANGLE`). Tests: the emblem's whole box lies on the front's body, off both sleeves, in every style and belt width, and no sleeve covers its corners at turns of up to 30 degrees either way.
- **A flag patch is the flag edge to edge**, with only a thin merrowed (overlock) edge of 1.7 mm in the colours of the flag's own edge, as flag patches are made; it was a white patch with a wide stitched border and a margin of cloth round a small flag. `frame: "bordered"` keeps the old white patch with its margin, as an option; `frame: "none"` is the artwork alone. The Kodokan's round badge and a placeholder keep their own looks.
- **The designer's emblem controls:** "Emblem style" (picture tiles: flag patch, name under it, white square with a script word), "Words under the emblem" and "Emblem place" (left chest, left or right upper sleeve), in the address as `ems`, `emc` and `emp`, in English and Japanese. The trousers' thigh places are labelled "(not an IJF place)" in the lists, as `judogiCheck` says.
- **The emblem sits where real ones do** (high on the left chest, a hand under the shoulder and clear of the lapel, not at the collar) and **the lapel is slimmer** (4.8 cm, it was drawn 5.5 cm; the rules give 4 to 5). New `emblem.caption` (the country's name under the artwork) and `emblem.style: "square"` (a white woven square with the artwork and a word in script, as a Japan team patch), `emblem.place` for the sleeve.
- **The maker's logo `jacket-shoulder-left/right` is on the front of the outer upper sleeve**, under the shoulder seam and turned with the sleeve's slope (it was on the back, an upright diamond floating by the armhole). The emblem takes `place: "sleeve-left" | "sleeve-right"` for a flag patch there. Embroidery gets down to 50 per cent of its size to stay inside a belt end, kept 2.4 units from the strap's bowed edges (a long name overhung the belt's edge).
- **Marks moved to their real places.** The jacket's maker's logo and Approved label sit in the corner right of the belt's hanging end and left of the side vent, one above the other (the label was under the belt end and the logo 2 units from the vent); the shoulder strip text is held on the sleeve (it ran off the outer edge); belt-end text is kept to the belt end's length and clear of the logo and the label; the label on the trousers and the vertical name beside the drawstring no longer overlap. A name on the lapel's hem set `direction: "down"` now runs down the lapel.
- **A strap's cells grown at their corners take their depth from their own plane** on the graphics card (`judogiGl.ts`), so a large flat cell no longer fights thin cloth just behind it; a folded belt or a box (`solid`) is drawn in its settled order alone, without the depth test.
- **Woven labels show a twill** (diagonal ribs, a lit one and a dark one in turn) over their weave, and the Senshu S has a thin outline stitch in a lighter second colour round its satin.
- **A belt's width is one a belt of its grade is made in**: 4.2 cm for white and the rank colours, 4.5 cm for black, red-white and red (they were 4, 4.75 and 5); the designer's Belt width control lists only the widths that exist for the chosen belt (white 4.2 or 4.5, black 4.2, 4.5 or 4.7), and `judogiCheck`'s `belt-width` note fails a width the grade is not made in. The IJF rules' text gives no belt width, so the old "4 to 5 cm" claim is gone.

## [0.22.0] - 2026-10-28

### Added

- **A belt's end tags and grade lines** (`beltTags: true`, or `{ end, maker, size, sizeLine, white, gradeLines, gradeThread }`): the woven maker's label (neutral art, the Senshu S), right under it a size tag with the size number and `日本製` ("made in Japan", the wearer's to change or remove), and under that a small white tag, blank or with the wearer's own words, on the right end or the left; the tags go together (a size tag needs the label, the white tag needs the size tag); and up to ten short grade lines above them. They read down the end as embroidery does, on the worn, flat and turning belts. In the designer: an "End tags" switch, the end, and the grade lines (`tg`, `te`, `gl`).

### Changed

- The sleeve's head stands less proud of the body, so the armhole reads as a seam and not a shelf.

## [0.21.3] - 2026-10-28

### Fixed

- **The worn belt, the sleeves and the body cover one another as they stand.** On the graphics card the jacket with its collar and belt is one scene judged by nearness at each point (each piece's depth is brought to the same footing by where it lies in the drawing), where the belt, the sleeve and the body used to be drawn in groups: the belt no longer ends in mid-air at the body's side walls, the sleeve in front of it hides it whole, and the knot's cells no longer show as slabs. The 2D and SVG painters keep their order.
- A sleeve's head goes over to the round of the arm over a longer way and with its corner rounded, so the shoulder reads less as one tube set on another.

## [0.21.2] - 2026-10-28

### Fixed

- **A sleeve or a trouser leg ends in an open tube**, not a closed lid: the rim has the hem's thickness (a ring facing along the sleeve), the inside of the cloth goes in 5 cm, darker than the outside (`Cell.inside`), and a lining closes the bottom of it. Seen from below along a leg the hollow shows; the trousers' silhouette test still finds no hole.
- **A sleeve hid nothing at its seam**: pinholes along the sleeve's side let the belt behind show through as dashes. The cloth under each sleeve, leg, body and hip block now runs a little past its outline, so the cells along an edge find no see-through texel.
- **The approval label's shadow** is a hair all round (it was a slab down one side) and its curl is smaller and fainter.

## [0.21.1] - 2026-10-28

### Fixed

- **The whole piece is in view at 1x at every angle and tilt** (a belt seen from behind and tipped had its loop cut off at the top, with no way to move it). `judogiCanvas` fits the drawing as turned: smaller if it must be, moved only as far as it must be, with a margin (`camera.fit`, true by default, and `data-bounds` and `data-fit` on the canvas say where it lies); the zoom and the pan are on top of that.
- **Zoomed in, a plain drag moves the view**, and a toggle beside the zoom buttons (shown only when zoomed) gives the drag back to turning; Shift swaps whichever it is; on touch one finger turns at 1x and moves the view when zoomed, with two fingers still pinching and moving. A **Fit** button puts the zoom and the pan back. Zoom still centres on the pointer or the pinch, and the plus and minus buttons about the middle.

## [0.21.0] - 2026-10-28

### Added

- **`gradeBelt(grade)`**: a grade of any belt system (`BELT_SYSTEMS`) as the `belt` and `beltStyle` that draw it: its colour or two colours (split lengthwise, or in panels that take turns: the jiu-jitsu coral belt), a stripe along it, a tip block with bars, tags. `beltStyle` takes a `base` colour (grey, purple, silver, gold) and an `alternate` colour for such belts, and `silver` joins `STRIPE_COLOURS`.
- **A picture of every belt system** (`docs/images/belts/<system id>.webp`, made by `pnpm belt-sheets`) with all its grades drawn from its data, on `docs/martial-arts.md`. A test draws every grade of every system and checks the page and the pictures.

## [0.20.1] - 2026-10-28

### Changed

- **A kohaku belt's red and white sections are 12 to 18 cm**, longer with the size (12 cm at 150, 18 cm at 200), and the pattern is set so that both cut ends are well inside a red section, on the strap, the worn belt and the flat drawing. A test checks the sections and the ends.
- The README's belts picture and the animation script use the widths belts are made in (black 4.2, 4.5 or 4.7 cm; red-and-white 4.5).
- A test checks that text on a belt's two hanging ends reads down the end, top to bottom, on the left end as on the right, in the flat, worn and turning drawings.

## [0.20.0] - 2026-10-28

### Added

- **A belt's rows of stitching, thickness and cover** (`beltStitchLines` 8, 10, 13, 14, 15 or 16; `beltThickness` `standard`, `thick` or `extra-thick`; `beltCover` `cotton`, `shusu` or `silk`): the rows are drawn, the thickness (about 5, 6 and 7 mm) shows at every edge and fold of the strap, and a satin or silk cover has a sheen. The designer offers, for the belt colour on show, only what a belt of that colour is made with (`beltStitchLinesFor`, `beltThicknessesFor`, `beltCoversFor`), as `sl`, `th` and `cv` in the address. (The names carry `belt` because `thickness` is already the cloth's thickness at the edge on every garment.)

## [0.19.1] - 2026-10-28

### Fixed

- **No wedge or crack at the trousers' crotch.** Turned about 45 to 60 degrees and tipped, the trousers showed a dark wedge where the hip block meets the legs and a hairline of the page behind it. The legs were a little narrower than the hip's last row (the cleft's edge sat 2 units short and the lip of the block hung over them), they began only under the hip, and the cleft between the lobes began high and deep. The legs are now as wide as the hip's last row and begin 12 units up inside it, the cleft forms later and smoother (`LOBES`), cells at the cleft are judged from the middle of their own lobe, and the shade does not average across the crease. A test fills every seen cell for a turn every 15 degrees at seven tips and fails on a hole in the silhouette (it found one of 9.5 square units before).

## [0.19.0] - 2026-10-28

### Added

- **`beltStyle`: stripes, halves, tips and tags on the belt.** A second colour split lengthwise (`split`, the half grades), stripes along the belt (`along`: centre, edges, top, bottom or a place across it), bars or tags across the ends (`bars`: count, which ends, width, gap, distance from the end) and a tip block with degree stripes on it (`tip`), in any combination and any number, on the worn, flat, turned and belt-alone drawings, together with embroidery, labels, the brand and logos.
- **`BELT_PRESETS`, `beltPreset`, `STRIPE_COLOURS`**: Judo Canada's half grades, British Judo's 18 Mon grades (a coloured belt with one to three tags), the women's black belt with a white line down its length (the AJJF-approved kuro-obi), kids' centre stripes, a tip with degree stripes (`tip.fromEndCm` sets how far from the end it starts) and junior bars at the ends, each with its system and source, listed with the pages they rest on in `docs/judogi.md` (what could not be confirmed is said there).
- **The designer's "Stripes, tips and tags"** group: a list of the real systems and a control for each part (`ss`, `sc`, `st`, `stn`, `stc`, `sb`, `sbn`, `se` in the address, `bp=<preset id>` to start from one).

### Changed

- The README's belts picture shows a yellow-orange half grade, a green belt with a black centre stripe and a black belt with red bars.

## [0.18.5] - 2026-10-28

### Changed

- **The designer's Display tiles show the package's own drawing.** The five pictures (Pieces, Suit, Jacket, Trousers, Belt) were hand-drawn outlines, and the Suit one was wrong; each is now the judogi in that display mode, as the designer draws it, made small by `scripts/mode-icons.mjs` (`pnpm mode-icons`, after the drawing changes) into `demo/judogiIcons.js`. A test checks that every mode has one.

## [0.18.4] - 2026-10-28

### Changed

- **A flat layout shows no turn controls.** In the Flat and Flat, back views the Angle and Tilt sliders, Auto-turn and Front are taken away instead of greyed, with a line saying why (a flat layout is a drawing on the table; choose Front or Back to turn it). The zoom stays. A test goes through every display mode in every view for a control that does nothing.
- **The designer zooms from 1x to 5x** (it was 3x), with the pinch, Ctrl or Command and the wheel, the buttons and the keys as before; a double press still goes to 2x and back. The picture is drawn again sharper past 3.5x (`judogiCanvas` takes a `scale` up to 8 where it took 6; at 8 a face is 2240 by 2560 pixels, so the designer asks for it only at that zoom). The same suit turned at about 40 frames a second at 1x and 32 at 5x in a headless browser on software graphics.

## [0.18.3] - 2026-10-28

### Fixed

- **The designer's tilt goes the right way.** A drag up (or the wheel up, Arrow Up, the Tilt slider toward its top) now lifts the FRONT of the piece, as a mouse or a finger on the slider would expect; it lowered it. The Tilt value is positive when the front is up; the package's own `tilt` is unchanged (positive when the piece is seen more from above), the designer gives it the opposite sign. An address with `tilt=` from before tips the other way.

## [0.18.2] - 2026-10-28

### Fixed

- **What is sewn on a belt's end no longer shows on the other side.** Embroidery, labels and logos on a hanging end showed through the strap mirrored when it turned away, because the reverse face used the same drawing as the outer one. The reverse (and the inside of the turns) now has a plain strip of the same cloth. Tests check at 0, 90, 180 and 270 degrees that a belt's marks show on its outer face only, and that a jacket's front marks and back patch each lie on their own face.

## [0.18.1] - 2026-10-28

### Fixed

- **No slivers or saw-teeth through the belt's knot** at any turn or tip. The knot is two lengths of strap that cross one another and the turns, and ordering its cells by their middles drew some of the layer underneath over the one above. A band's cells are now ordered by where they lie over one another (the nearer one last), and the graphics-card painter tests how near each part of a strap or a collar is at each point.

## [0.18.0] - 2026-10-28

### Changed

- **Embroidery is raised and shows its stitching.** Thread (letters, kanji, patches' text) has a side wall and a thin shadow on the lower right, a fine light line inside its lit upper-left edge, and finer rows of satin stitches that read as rows when zoomed (to 5x); a patch's border stitch has a lit upper edge and a shadow in each needle hole. It is the same drawing at any zoom, so it costs the painters nothing: a suit with embroidery weighs 5 kB more and draws in the same 31 ms.

### Added

- **`BELT_SYSTEMS`**: the belt systems of the martial arts as data, each read from a governing body's own pages where one could be read (the day and the page are in the data): judo (the IJF's belts and ends, Judo Canada's half grades, the British Judo Association's 18 mon grades with their tags), Brazilian jiu-jitsu (the IBJJF's kids' belts with white or black stripes, the adult belts, the black bar with degrees, the coral and red belts), ITF taekwon-do tips, and WKF karate competition belts; karate's kyu and dan bars and the other arts are leads, marked so. Each grade is a body of one or two colours, a stripe, a tip block with bars, or tags; each system has its width, the hang of the ends, where it is worn and the text customary on it. `docs/martial-arts.md` is written from the data (`node scripts/make-martial-arts-doc.mjs`).

- **Hangul embroidery and lettering.** Korean text is set as one square per syllable, in a font stack that names Korean faces after the Japanese ones (Apple SD Gothic Neo, Noto Sans KR, Malgun Gothic, Nanum), and tagged `lang="ko"` so Han characters beside it take Korean forms (`ja` beside kana). A column (`direction: "down"`) works the same.

### Changed

- **Text from outside is cleaned the same way everywhere** (embroidery, back patches, labels, brand, banners, names): composed to NFC (Hangul sent as parts is one syllable), control, direction and joiner characters out, and emoji, flags and right-to-left scripts, which thread and type here cannot set, taken out; it is cut to its length in whole characters (an accented letter or an astral character is one). A text left empty draws nothing. An invalid SVG from a control character is no longer possible.
- **The zekken** is drawn at the smallest size the rule allows, 30 by 25 cm and 5 cm below the collar, and any back patch stops 1.3 cm above the belt's top edge.

### Fixed

- **Zekken and back-number lettering stays inside its patch:** system text is centred on its line (it sat a third of a letter too high), and lettering shrinks to fit down to half its height, then is cut with an ellipsis.

## [0.17.2] - 2026-10-27

### Added

- **`beltWidthCm`**: a belt's width in centimetres (3 to 6 drawn; `judogiCheck` reports one outside the IJF's 4 to 5). By default a belt keeps its grade's own width, 4 cm for the rank colours, 4.75 for black, 5 for red-white and red. The designer has a "Belt width" choice (`bw=4`, `4.5` or `5` in the address).

### Changed

- **The belts picture** in the README shows ten belts, no two dressed alike: plain, a maker's logo, the Senshu brand, a club name, a surname in kanji, handwriting script (`font: "cursive"`), a name at each end, the Approved label, the Kodokan name beside a surname, and a narrow and a wide black belt. Red is left out of it.

## [0.17.1] - 2026-10-27

### Added

- **Two new pictures in the README's "The best of it"**: a row of six judogi jackets (back numbers, a national emblem, branding, embroidery, red-and-white, brown, black and white belts, one without) and a row of ten belts in every grade colour with embroidery, labels and logos, each on a tatami mat under floodlights, one piece turning in each. `pnpm animations` makes them (`ONLY=judogi-turn,belts-turn`), and each caption links to the designer with that piece's choices in the address.

## [0.17.0] - 2026-10-27

### Added

- **`JUDOGI_BELT_RGB`**: the belt colours the package draws, as `[r, g, b]` by belt name, for a page that shows a swatch of each.
- **The designer's form is visual.** A colour is a swatch (cloth, belt, back-number band, zekken ink, thread, label and brand colours), a few-way choice is a picture tile (display mode, back patch, stitching, emblem, brush mark), on or off is a switch (the branding), a set of places is a set of checkboxes (the maker's logos), a short choice of words is a segmented control (view, lettering, rules), and a dropdown is left only for the size and the embroidery's place. It is in groups with headings and works on a phone.
- **Only what matters to the display is shown.** Trousers only has no belt, back patch, emblem or neck-label words, and its places are the trousers'; a belt alone has no cloth colour; the jacket's places show only where the jacket is. What is hidden stays in the address and is back as it was when the display changes.

### Changed

- **The maker's logos are none to many places** (`logo=jacket-hem,belt-end-left` in the address; the old single value still reads). The IJF's one logo to a garment is a note under the places, not a block: two places on one garment are both kept and the first picked is drawn.

### Fixed

- The two jacket shoulder logo places showed their keys (`judoLogo_jacket-shoulder-left`) instead of "Jacket, shoulder left" and "Jacket, shoulder right". A test holds every place, style, mode and font to a name in both languages.
- On a phone the pinned view took most of the screen; the picture is held to a third of its height and the control rows are one line each.

## [0.16.0] - 2026-10-27

### Added

- **`judogiCanvas` takes a camera.** `turn(yaw, tilt, camera)` looks from `tilt` degrees further above (negative: below) than the drawing was made for, up to 45, and zooms about the drawing's middle (`zoom`, 1 up to 8) and moves it (`panX`, `panY`, CSS pixels) inside the canvas, which the new `box` option can make wider than the SVG so a zoomed drawing has the room. A zoom costs the painter nothing more: the same cells are drawn at a larger scale into a canvas of the same size, and `scale` (the pictures' pixels a unit) gives it the sharpness. `judogiTurn(svg, yaw, tilt)` tips an SVG the same way.
- **The designer is turned by hand.** A drag across the view is a half turn and up and down tips it up to 30 degrees (on a finger the browser keeps the vertical drag to scroll the page, so the Tilt slider tips it); a sideways swipe on a trackpad turns it; the wheel over the view tips it when the view has focus and otherwise scrolls the page as before; the arrow keys step it. Grabbing it stops the automatic turn. The Tilt slider and the angle are in the address (`tilt`).
- **Zoom from 1x to 3x** by a pinch, Ctrl (or Command) and the wheel, the zoom buttons, the keys `+`, `-` and `0`, and a double press (in to 2x where it was pressed, and again back); Shift and a drag, or two fingers, move a zoomed view. In the address (`zoom`).

## [0.15.1] - 2026-10-27

### Fixed

- **The emblem stays on the chest.** The national emblem was set on the front's drawing over the sleeve's head, so turned a little its end showed on the sleeve. It is now placed above where the lapels cross, between the lapel and the sleeve, and kept inside that room however large it is asked for.
- **The emblem is small.** Its default is a hand's width (a flag about 9.5 by 4.75 cm, a placeholder 6.5 cm square), well inside the IJF's 100 cm2 limit, not most of the chest.
- **The jacket no longer widens when it turns a little.** A body with flat sides is wider turned some degrees than face on (its corners swing out); the jacket's side wall is now shallow (`side` on the volume), so its width only narrows from the front to the side, and the belt and the collar follow the same section. A test measures the body's width at 0, 1, 2, 3, 4, 8, 15, 30, 45, 60 and 90 degrees.
- **Patches are thin.** A sewn patch and the emblem's patch were drawn with a soft cushion of shadow a centimetre wide. They now have a hair of contact shadow and a thin cut edge on the shaded side, as 1 to 2 mm of cloth does.
- **The trousers' drawstring is a round cord**, not a flat band: it has a shadow on the cloth, shading across it, a light along it, the twist of its strands, a bow of two loops with a knot, and two ends that hang with a small knot at each tip.

## [0.15.0] - 2026-10-27

### Added

- **Branding** (`branding` on `renderJudogi` and `judogiFrame`): the package's own made-up brand Senshu (`選手`), in one swappable option. A woven neck label inside the back of the collar (the name in spaced letters, a brush mark in a ring, a small line, satin thread on dark cloth with a woven border), a size tag sewn under it (the garment's size, or yours such as `3B`), and the stylised S as the maker's logo at the spots the rules name (the jacket's bottom front or a shoulder, a trouser leg or waist, a belt end), one to a garment. The brush mark is drawn as tapered strokes, with no font: `手` hand (default), `力` strength or `心` heart, spirit; any other text is set in a system font. The name, the small line, the size, the cloth and thread colours, the logo (your own SVG in place of the S) and the spots are all yours to change. The approval label takes the brand's colours. New logo places `jacket-shoulder-left` and `jacket-shoulder-right`.

## [0.14.0] - 2026-10-27

### Added

- **The "Approved Judogi" label** (`label` on `renderJudogi` and `judogiFrame`): the package's own woven label, on by one option on the jacket's bottom front beside the maker's logo spot, the trousers' front near the waist and the belt's left hanging end. "APPROVED" above, "JUDOGI" below, and between them one white judogi in a circle ringed by "SENSHU JERSEYS FEDERATION". Five colour variants (navy, forest green `深緑`, black, wine `えんじ`, cream `生成り`) or your own cloth and thread. Woven cloth: weave, satin thread, woven border, sheen, a curled corner. It is not the IJF's label (none of its coloured judogi, red border, serif lettering or name), and the made-up Senshu Jerseys Federation it names certifies nothing. The designer switches it on and off and picks the variant.

## [0.13.0] - 2026-10-27

### Added

- **Embroidery** (`embroidery` on `renderJudogi` and `judogiFrame`): names and words stitched as satin thread (fine stitches across each stroke, a shadow under, a sheen along) in the places the rules name: the jacket's lapel hem, left chest, sleeves and shoulders, a belt's two ends (on the belt as it hangs, flat or turned) and the trousers' top. Latin in the package's own stroke letters, or Japanese and other text in a system font (`gothic`, `kaisho` `楷書体`, `gyosho` `行書体`, `cursive`), or in a font you pass (`font: { family, css }`, an `@font-face` with `data:` sources, which a saved SVG and the canvas painter both need), or as outlines you made (`path`). Text can run along, across or down. No font is shipped.
- **Thread colours**: the twenty-four named presets, each with its Japanese name (`THREAD_COLOURS`, `THREAD_LABELS`, `THREAD_RGB`), or any `#rrggbb`.
- **Manufacturer's logos** (`logos`): one to a garment in the named spots (the jacket's bottom front, a belt end, the trousers' waist and legs), your own SVG or a neutral placeholder.
- **National emblem** (`emblem`): the left chest as a sewn patch with a stitched border, from a flag as SVG text (Hata's, by country code or region), your own artwork or a neutral placeholder.
- **Limits** (`judogiCheck({ rules })`): each mark reported against the IJF Judogi Rules (09 03 2022) or the All Japan Judo Federation's marking rules, as a retailer's chart states them; drawings are held to the limits.
- The designer has two embroidery lines, a logo spot, the emblem (a flag by code) and the rules, in the address.

## [0.12.0] - 2026-10-27

### Added

- **Back patches** (`backPatch` on `renderJudogi` and `judogiFrame`): the IJF-style back number (a name band, the nation's three letters large, an optional bottom band for a club or sponsor; band colours blue, gold, red, black, white or your own; stitched round its edge and crossed into an X or three lines) and the Japanese domestic zekken `ゼッケン` (white cloth, the surname large in the upper two thirds, the affiliation below, black or vermilion `朱` ink). A patch is sewn cloth: a turned and stitched edge, a soft shadow, the weave over its lettering. It lies on the jacket's back, curves with the body and turns with it. Places and sizes cite the IJF Judogi Rules (09 03 2022) and the All Japan Judo Federation's zekken rules as a retailer's chart states them; no federation mark is drawn. `judogiCheck` reports a patch against its rules.
- **`flat-back` view**: the cloth laid out, seen from behind.
- The designer has the back patch's choices (style, words, colour, ink, stitching), all in the address.

## [0.11.0] - 2026-10-26

### Changed

- **The judogi, drawn again from the ground up.** 0.10.0's judogi was flat and did not look like one. Its proportions follow product photographs. The jacket now has a body to mid-thigh with side vents, measured from a product photograph of a contest judogi on a form: sloping shoulders to the points where the sleeves are set on, a body that narrows under the sleeves' heads and hangs straight and narrow from the armpit to the belt (about two thirds of the shoulders' width), and a skirt that flares out below the belt to the hem. The sleeves are straight bands, as wide under the arm as at the cuff, angled a little out from the body with a gap to it below the armpit; turned, each sleeve's head is set on along the armhole and goes over the shoulder, so no gap opens between sleeve and body and the shoulder is round side on. Side on, the jacket and the trousers are as deep as a person: some 24 cm at the chest and the hips, with round sleeves and legs. The collar is a thick band of six stitched rows standing round the back of the neck and running down the front, the wearer's left over the right, with the inside of the neck in shadow. The upper body has a fine grain weave and the skirt quilted diamonds below the waist seam. The trousers have a deep waistband gathered by a drawstring tied in a bow (worn under the jacket, the waist is drawn in and the hips sit inside the skirt; laid out, they keep their full width), full hips down to a low crotch that part into two straight legs set a little apart (they turn as two legs, not as one board), reinforced knees and a turned hem. The belt ties with a square knot and two hanging ends, and stands alone as a tied ring. Each body is cut into rows no more than 3 cm apart, so white cloth shades smoothly instead of in bands. The pieces layout ties the chosen belt on the jacket. Contest white is brighter and contest blue a royal blue. The options are the same.
- **The belt is a solid strap.** Turned, it is no longer a picture on the jacket or on an empty ring: its two turns are 5 mm thick each (IJF: 4–5 mm) with a top and a bottom edge, the square knot is two lengths of the strap itself (one wrapped across the front, the other folded over the top edge and crossing it down to an end), and each hanging end has a front, a back, two edges and a cut end. On its own, the far half of the ring shows its inside and from behind the knot's ends are seen from the back; worn, the knot and ends stand clear of the jacket side on, and the jacket carries only the belt's shadow. A rank belt is 4 cm wide, a black belt 4.75 cm and a master's red or red-white belt 5 cm, stitched in 10 rows (quality belts carry 8 to 15). A red-white belt's panels run along the belt, on its ends as on its turns, turned or flat.
- **The collar is a band of its own.** Turned, it is a separate piece 9 mm thick (IJF: up to 1 cm) laid on the jacket: it stands up round the back of the neck, lies down the front with its edges showing their thickness, and the top lapel lies over the under one. From behind the body hides the lapels.
- **The near sleeve hangs over the belt.** The collar and a tied belt are drawn after the jacket's body and before the sleeve nearest the eye, so a turned jacket no longer shows its belt across the arm. The same order holds in the SVG, on WebGL and on the 2D canvas.
- **A white cloth's shade.** A judogi piece is shaded smoothly, in opaque greys that multiply onto the cloth, so a white judogi no longer shows the grid of its cells as lines.

### Added

- **`judogiCanvas`** (from `@johnmorrisdotca/senshu-jerseys/turn`): paints a judogi's SVG on a canvas that turns it at the screen's full frame rate, every cell of a piece in one WebGL 2 draw, with a 2D canvas where WebGL 2 is missing. As an SVG, a pair of pieces took about a second a frame to turn in Safari. The returned SVG keeps the drawing itself.
- **`judogiTurn`** (from the same entry): turns a judogi's SVG already on a page to another angle in place.
- **The designer turns.** It stays still until a mouse comes over it or Auto-turn is pressed, turns in place with the angle slider, keeps its angle when a choice changes, and its controls are in the page's own style. A browser test holds it.

## [0.10.0] - 2026-10-23

### Added

- **Judogi** (`renderJudogi`, `judogiFrame`, `judogiCheck`): jacket, trousers and belt as original SVG. Contest white or blue; rank belts including red-white; named sizes (1–7 and 150–200 cm); display modes pieces, suit, jacket, trousers or belt; front, back and flat; a turning frame with cloth thickness. The designer is `judogi.html`, choices in the address, export to SVG or PNG. No maker or federation marks. Sizes cite the IJF Judogi Rules (09 03 2022). [docs/judogi.md](docs/judogi.md).

## [0.9.1] - 2026-10-21

The turning pictures show one thing moving: in a row, only the centre one turns.

### Changed

- **Only the centre jersey turns in the README's rows** (`pnpm animations`): five jerseys of five sports (the basketball tank turns, and a football jersey joins the row) and three hockey patterns (the black sawtooth sweater turns); the others stand still, a little turned. The hero sweater, which is alone, is unchanged, and so are the speed (half of the first pictures') and the still hero first. The demo already keeps every jersey still until the pointer is over it; nothing there changed.

## [0.9.0] - 2026-10-21

The jersey can turn the other way, and the pictures and the demo are slower and wait for the pointer.

### Added

- **`direction` for the automatic turn**: `bindTurn(container, options, { direction: "clockwise" })` (seen from above; the default, `"counterclockwise"`, is how it has always turned, the front swinging to the viewer's right). `handle.setDirection(direction)` changes it while it turns without stopping it, `handle.direction()` reads it, and `turnDirection(value)` is the check the option goes through (`./turn`). A drag, the keys and `setYaw` are not reversed. The `<senshu-jersey>` element has the attribute `direction`, `embed.html` the parameter `direction=clockwise`. Tests: `test/turn.test.ts` and the demo's.

### Changed

- **README: it opens on the still picture again** (seven jerseys, one in each cut) with the turned and phone pictures under it, as before 0.8.2. The moving pictures sit lower, each beside its own point of "The best of it" (the four kits beside the cuts, the hockey patterns, the single sweater beside turning), never stacked.
- **The moving pictures turn at half the speed** (`pnpm animations` shows each frame 140 ms, it was 70; `DELAY=70` for the old pace).
- **Demo: the jersey waits still and turns while the mouse is over it.** Leaving stops it where it is; a tap on a phone turns it and a second tap holds it (a drag turns it by hand as before). Auto-turn keeps it going wherever the pointer is, and `?turn=1` starts it with the page. The turn is 20 degrees a second (it was 40). A **Reverse** button (`逆回転`, "reverse rotation", with the label `逆向きに回す`, "Turn the other way") turns it the other way, kept in the address as `dir=cw`. A reader who prefers reduced motion is never turned for by the pointer. `turn=0`, `yaw=` and the other addresses work as before; the package's own default speed (40) is unchanged.

## [0.8.2] - 2026-10-20

The npm page and the demo open on a jersey that turns. No change to the package's code beyond its version.

### Changed

- **README: the first thing is a turning jersey.** A hockey sweater turning in 3D, four jerseys of four sports turning out of step and the hockey patterns turning, each an animated webp in a light and a dark twin (`docs/images/hero-turn-*.webp`, `kits-turn-*.webp`, `patterns-turn-*.webp`, each under 1 MB), then "The best of it": the seven cuts, the hockey patterns, the officials and the banners, a picture each. The detail of cuffs, diagonal text and arm bands moved to `docs/cuffs-and-text.md` (nothing removed); the README is shorter than before.
- **The pictures are made by a script from the demo:** `pnpm animations` (`scripts/animations.mjs`) takes one frame per angle with Playwright and joins them with `img2webp`.
- **Demo: it opens on the jersey turning by itself**, with its controls (the angle, Pause, Front, the fixed views, the volume switch) under it and the stage pinned in view while the options scroll past, on a phone and on a desk. Changing the cut, the look, the fit or the colours while it turns leaves the turn going from where it was. The address holds `turn=0` once it is paused (an address with an angle opens still); a reader who prefers reduced motion gets it still.

### Fixed

- The shared background module in `scripts/` (tooling for the demo and the README pictures; the package ships none of it) is now the family's version 1.0.1: the `id` it is given is made safe (letters, digits, `_` and `-`; `bg-` in front of one that does not start with a letter) before it is written into element ids and `url(#...)`. `test/family-backgrounds.test.ts` draws every preset with hostile ids.

## [0.8.1] - 2026-10-19

The npm page shows the hockey patterns of 0.8.0. No change to the package's code.

### Changed

- **README and docs: a showcase for the shrinking sleeve bands, the sawtooth sleeves and the pointed yoke.** A new picture of the four `hockey-patterns` sweaters, front and back, in a light and a dark twin, a new page, `docs/hockey-patterns.md`, with a short example, and a link to it from the README; the turning sweater's picture is remade with the closed sleeves. `ONLY=<name> node scripts/screenshots.mjs` takes one picture.
- **`CONTRIBUTING.md` has a release-checklist line for visual features:** new visual feature? update the README images and add a showcase section if the examples do not show it well.

## [0.8.0] - 2026-10-18

### Added

- **Shrinking sleeve bands, sawtooth sleeves and a pointed yoke.** `sleeveStripes` and `hemStripes` take `{ shrink: { count, from, to, colour?, gap? } }` (bands and gaps that thin out toward the cuff or the hem), `sleeveTeeth` draws a row of teeth where two sleeve colours meet (`at`, `colour`, `count`, `depth`, `direction`), and `yoke: "pointed"` ends in a V. The `hockey-patterns` presets ("Shrinking bands" and "Sawtooth sleeves", home and away) show them in plain colours; nothing in them is a team's mark. The preset spec has `sh=`, `hh=` and `tt=` and `y=p`.

### Added

- **Tilt the turning garment up to 30 degrees.** `pitch` now goes from 0 to 30 (it was 0 to 20; 8 is still the default), on `jerseyFrame`, `bindTurn` and the `<senshu-jersey>` element's `pitch` attribute. Past the default the picture grows taller so a sleeve is never cut off, and the cells, their order and the closed torso and arms hold at every tilt. The flat turn is a card and ignores it. The demo has a Tilt slider (`?pitch=`) beside the angle, shown with the volume view.

### Changed

- **A captain's C and A look like the ones on a hockey sweater.** They are the bare letter in a heavy block face with a thick outline in a contrasting colour (the second trim, white or black, whichever sets it off from the letter and the cloth), no disc, flat and on the turning garment. `style: "disc"` on a chest badge, and `patchStyle: "disc"` (the `patch-style` attribute) on the old `patch`, keep the round patch.

### Fixed

- **Sleeves are closed tubes in the volume view.** Each sleeve's cuff has a lining, so a side or three-quarter view no longer looks up an open tube (a T-shirt, soccer, baseball, football, rugby and handball sleeve, in both fits). A tank's rows now run in order from the neck to the hem, which removes the ragged edge and the see-through wedges at its side, and its side wall samples a little further in from the outline. `test/volume.test.ts` checks that nothing behind an arm shows through, in every cut and both fits.

## [0.7.1] - 2026-10-18

### Changed

- **The README's pictures are made from the current code.** The turning strip is the volume view (`volume: true`), the sweater turned in seven steps from the front through the side to the back, so it shows a solid garment instead of the flat cards. A women's and a men's cut side by side (`fit: "womens"`) and Canada's diagonal national layout (`national: "canada:diagonal"`) each have a picture, and the championship banners (`renderTitleBanner`) a new one. `scripts/screenshots.mjs` makes them all; the captions and alt text match.

## [0.7.0] - 2026-10-17

### Added

- **Women's cuts.** `fit: "womens"` (the `fit` attribute, `?fit=womens` in the demo) on every sport's cut: a shorter body, narrower shoulders and chest, narrower and slightly shorter sleeves, a waist that tapers in and a hem that flares back out (curved where the men's is level; a hockey sweater's stays level). The places for the number, name, text, crest and badges move and shrink with it. Every pattern, stripe, yoke, name, number, sleeve number, chest badge and national layout follows the women's outline, flat and in the volume view, whose body is lofted from it and stays closed at every angle. `fit: "mens"` is the default and its drawings are unchanged; the title says "Women's". `FIT_IDS`, `cutSpec(cut, fit)`, a fit control, and a men's and women's sheet of every cut in the demo, `docs/fit.md`.

### Changed

- **The diagonal national layout reads top-down.** The country's name now starts high on the chest and runs down toward the hem, with the split mark above it on the wearer's left, as on the Canada jersey it follows. `direction: "up"` (`national: "canada:diagonal:up"`, `{ country, layout, direction }`) keeps the old rising look. The name stays on its own side of the cut and the mark clears it, flat and on the turning garment (`NATIONAL_DIRECTIONS`).

## [0.6.0] - 2026-10-17

### Added

- **National layouts.** `national: "canada:diagonal"` (or `{ country, layout, text? }`) draws a country's own simplified mark and its flag in one of eight layouts: `quadrant`, `diagonal` (the mark cut along a slant, the name set up the cut), `centred`, `arched` (the name arched over the mark, marks at the hem corners and on the sleeves), `serrated`, `stepped`, `wordmark` and the whole `flag` (the stars over the chest and shoulders for the United States). All twelve countries of the national hockey styles have a mark (a leaf, a star, a Nordic cross, a plain cross, a wedge, a double cross, bars, a disc, a lily) and a flag; the marks are this package's own shapes, never a federation's crest. They work on every cut, in every look, flat and on the turning garment. `NATIONAL_COUNTRIES`, `NATIONAL_LAYOUTS`, `NATIONAL_NAMES`, `nationalStyle` (in `presets/hockey-styles`), the `national` attribute of the element and `embed.html`, a gallery of every country in each layout in the demo, and `docs/national.md`. The jersey bundle's size limit is raised to 28 kB gzipped (the banner's to 25, the turn's to 30, the element's to 36).

## [0.5.3] - 2026-10-17

### Fixed

- **Name and number letters are no longer cut off.** Glyph strokes were butt-capped, so the foot of an M, R, I or H stem stopped half a stroke short of the letter's box and the outline (a stroke of the same shape) never closed round the end. They are square-capped now, fill and outline, the dot, comma, colon and apostrophe were redrawn to match, and the Q's tail stays inside its box. Tests hold every letter and digit, in every weight, to its box.
- **A sleeve number is centred on the arm in a side view.** `around` now defaults to -90 (the middle of the arm's outer face), where it was -55, which put the number toward the front of the arm at 90 and 270 degrees. It stays on the arm as it turns; seen from the front it is edge-on, and `around: -55` brings the old place back. A test holds the number's middle to the arm's at a straight side view on four cuts.
- **A volume jersey's side view is solid.** The body's rows follow the side seam (and a tank's armhole) so a row is never wider than the drawing there, the side wall's two halves overlap at the middle, and every cell samples the drawing a little inside its edge. The slits under the sleeve at 84 and 90 degrees, the clear sliver at the shoulder tip and the ragged neck rim are gone. A test checks every 15 degrees that nothing behind the torso shows through.

## [0.5.2] - 2026-10-17

### Changed

- **Title-banner type is condensed sports sans.** Honour, city, club and years are SVG `<text>` (`Arial Narrow` and a condensed sans stack, even tracking, size drops to fit). They are no longer the jersey's tackle-twill stroke glyphs, which looked warped on a pennant. No `textLength`.
- **A volume jersey's side is cloth.** The torso's front and back halves no longer meet as a line at z = 0: a side wall wraps the drawing's own edge, so a side or three-quarter view is solid (stripes wrap) instead of a hole under the arm.

## [0.5.1] - 2026-10-17

### Added

- **`renderTitleBanner`**: championship pennants (black rod, gold knobs, honour and years) and garden flags (stars bar, city and club as letters, honour and years). The caller passes colours, honour, years and an optional logo; the package still draws no team's mark and no league shield. `TITLE_BANNER_KINDS`, `yearLines`.

## [0.5.0] - 2026-10-17

### Added

- **`kind: "hanging"`** on `renderBanner`: a hanging plate (last name, a large number, an optional caller-supplied logo, hem stripes, no years and no sweater), next to the rafter pennant. `logo` is an SVG document, a `data:image` address, or an `http(s)` or root-relative image; anything else is ignored (`logoHref`). The package still draws no team's own mark.

### Changed

- **A rafter banner's sweater fills the cloth.** The number and the last name sit on the jersey's back, the years sit below in a larger size, and a pennant can take a sweater too (it did not). `sweater: true` or its own options ask for this; a banner without a sweater is unchanged.

## [0.4.0] - 2026-10-16

### Added

- **A volumetric turn.** `jerseyFrame`, `bindTurn` and `applyTurn` take `volume: true` (and `pitch`, 0 to 20 degrees, 8 by default) and draw the shirt as a garment: a body lofted from the cut's measures and two tapered sleeves, with the front and back drawings wrapped over them in small triangles, cloth that faces away hidden, the sleeve behind the body drawn first, and a little shade. Front, back, both sides and the angles between keep a believable silhouette, and every option follows the surfaces. The flat turn is the default and is unchanged. `docs/turning.md` says how it is drawn; `test/volume.test.ts` holds it (the eight angles, every cut, the box, the matrices against the points, hostile values). The element takes `volume` and `pitch`, `embed.html` takes `volume=1` and `yaw`, and the demo has a Volume switch, fixed views (front, left side, back, right side, three-quarter) and a Compare of the flat card with the garment.
- A pattern that differs from side to side (halves, quarters, an odd stripe count) is mirrored on the back of the volumetric garment, so it runs on round the side seam.

- **Sleeve numbers and patches that stay on the arm.** `sleeveNumbers` takes `"left"` and `"right"` (the wearer's) as well as `true`, and `sleeveLeft` and `sleeveRight` give each sleeve its own number, size, place down the sleeve, place round the arm, fill and outline, and a plain patch (round, shield or square, with up to three letters). On the volumetric turn they are drawn on the arm's surface in their own cells: attached as the shirt turns, hidden where the arm turns away, never mirrored, and the back number is never taken for a sleeve number. A flat drawing with `sleeveNumbers: true` is unchanged. The element takes `sleeve-numbers="left"`, `sleeve-left` and `sleeve-right`; the demo has the controls; `docs/sleeves.md` says it all, and `test/sleeves.test.ts` holds it.
- **Chest badges.** `chestBadges` puts captain's and alternate's letters, plain patches and flags on the chest, each on the wearer's left or right breast, with a size, an offset and colours, up to four. A flag is the caller's: stripes, a canton and a disc from their colours, or any SVG or emblem id as `art`; the package draws none of its own. A badge keeps clear of the collar, the crest, the pocket, the chest text and number, the old `patch` and the other badges, by sliding down (`nudge: false` keeps it where it is put). The `patch` option is unchanged. On the volumetric turn a badge is on the chest and turns with it. The element takes `chest-badges`; the demo has the controls; `docs/chest.md` says it all, and `test/chest.test.ts` holds it.
- **Twelve national hockey styles** (`presets/hockey-styles`): Canada, the United States, Sweden, Finland, Czechia, Slovakia, Switzerland, Germany, Latvia, Norway, Japan and France, each home and away (24 presets, `style:<country>-2026-home`), each a layout of its own (a curved yoke, a chest band, raglan sleeves, hoops, chevrons, stripe sets, wide band, a sash, halves ...) with its own collar, cuffs and number treatment. Colours of the countries, layouts drawn here, no crest, flag, federation, sponsor or maker's mark. The presets are frozen and `personalStyle(id, overrides)` returns fresh options with a name, a number, a palette, the number's outline, the striping, the collar, a patch and chest badges laid over them. They turn on the volumetric garment with everything following the surfaces. The demo has a *National styles* section with the twelve at once (home or away) and the stage's controls to personalise one; `docs/hockey-styles.md` and `docs/hockey-styles.ja.md` (the first Japanese page of the docs) say it all, and `test/styles.test.ts` holds it.
- `test/photos.test.ts` checks five details from photographs of the Canadiens, Rangers, Kraken, Flames and Stars on the presets that carry them: red cuffs over the stripes and a yoke, diagonal chest text either way for the caller's letters, stripe sets in three colours, a wide elbow band, and a shoulder patch (the caller's, with the sleeve words; `docs/sleeves.md` shows it on the Stars' away shirt).
- **Officials: numbers on the sleeves and their caps.** The hockey, basketball and football officials' shirts (NHL, Hockey Canada and PWHL referees and linesmen, the NHL's candy stripes, the NBA's two striped shirts, the NFL, CFL, NCAA and high school) say `sn=1`, so a number given is drawn on the back and on both upper arms, flat and on the turning garment. `OFFICIAL_CAPS` (`presets/officials`): the white cap of the NFL and CFL referee, the black of their other officials and the umpire's navy, with no letters, for `renderCap`; the demo's Officials section shows them. `docs/officials.md` is updated and `test/officials.test.ts` holds both.

### Changed

- The size limits of the bundles are raised, gzipped, for the volume, the sleeves and the chest badges: the jersey's from 20 to 24 kB, the banner's from 16 to 20, the turn's from 17 to 25 and the element's from 24 to 32.


### Fixed

- **The letters on a cap seen from the side are whole.** They ran off the edge of the crown ("CAN" read "CA", "USA" read "US"). They are now turned away with the front panel, narrowed to just over half and set in the middle of the panel, clear of the seam and of the crown's edge, for one to three letters and for kanji. 
- **The letters on a two-tone cap seen from the front read on both colours.** The front panel is narrower than the letters, so "CAN" lost its "C" against a white panel and "USA" and "JPN" ran across the seam. The letters now have an outline in the other colour (a real cap's lettering has one), chosen so that the fill or the outline has at least 4.5 to 1 against the panel and the crown both. A one-colour cap is unchanged. On the side view the letters were also set lower and a little smaller, so they stay on the front panel and clear of its far edge.
- The cap and helmet pictures in the README are made again.

### Changed

- **The demo, the README and the docs show real countries instead of made-up teams.** The two-kit example is Japan against Canada (it was "Gulls" against "Bison"), the retired-number banners and the caps are in the colours of Canada, the USA and Japan (they were eight invented clubs, with names such as "Harbour City Gulls"), and the caps read CAN, USA and JPN. Colours and stripes only, as before: no crest, no federation mark, no flag. The names of the players are still made up. The banner and cap pictures are made again.
- The demo's banners are captioned with the country, in Japanese too (`カナダ代表`, `アメリカ代表`, `日本代表`, as in the national-team presets).
- **The docs are single-language.** `CONTRIBUTING.md` says so (one page per language, no mixed tables, the Japanese twin named `<name>.ja.md`), and a new test, `test/docs-language.test.ts`, fails when an English page holds Japanese outside code or a Japanese page holds English prose. The one exception, the list of the family in the README, is named in the test with its reason.

## [0.3.3] - 2026-10-14

### Fixed

- **The years and the name on a banner no longer touch the notch or the inner line.** On the rectangle with a sweater, the years ran across the inner line and into the swallow-tail notch; on the shield, a long run of years crossed the curve, and on the pennant a name or the years touched its sides. The writing is now stacked higher and shrunk where it must, so it stays on the cloth with clear space round it, for a long name and long years too. The banner itself is unchanged. `test/banner.test.ts` measures it from the finished drawing: every shape, with and without the sweater, in every look.
- The banner pictures in the README are made again.
- The demo's Background menu hint reads more naturally in Japanese.

## [0.3.2] - 2026-10-14

The README's pictures are redone, because npm shows only the README that was published: every picture now stands on one of the family's shared backgrounds, and the demo can put one behind the stage.

### Changed

- **Every README picture stands on a background** from the family's shared set (`scripts/family-backgrounds.ts`, version 1.0.0, copied byte for byte from taisen-brackets and held to its sha256 by `test/family-backgrounds.test.ts`), in a light and a dark twin: each of the seven cuts on the ground of its sport (ice, infield, hardwood, turf, pitch), the officials under floodlights (midnight in the dark), the caps on an infield and the helmets on turf, the retired-number banners on royal purple (crimson in the dark), the phone's four jerseys on four grounds and the turned sweater on ice. Line drawings and labels take the ink the background returns, and every grid is full and runs edge to edge.
- The pictures are webp now (1.3 MB in all, they were PNG). The officials, the caps and helmets and the banners have a picture of their own, in the README and in `docs/officials.md`; the turned sweater has a dark twin (`turn-desk-dark.webp`).
- `pnpm screenshots` makes every picture in one run, on port 7302 or `TEST_PORT` (`ONLY=name,name` takes some, `PRESET=name` tries one background, `IMAGES_OUT` writes elsewhere).

### Added

- **A Background menu in the demo's preview**, off by default (`?background=ice`): one of the twenty-five, in the dark or light variant of the page's look, behind the stage, with the stage's text in the ink it returns. It is presentation only: the jersey the package draws is the same string with or without it (an end-to-end test checks it), and the background module is loaded only when one is chosen. The package has no new code and still no dependency.

## [0.3.1] - 2026-10-14

### Added

- **`plate`** (spec word `bp=1` or `bp=<hex>`, attribute and query word `plate`): a solid plate behind the back's name and number, so stripes cannot reach a letter. `true` takes the lighter of the body and the trim, or give a colour (and `numberFill` for the ink on it). The NFL's and the NCAA's officials' shirts have a white one, and the 1950-1970 NBA striped shirt a black one with a white number.

### Fixed

- **Black numbers and surnames on black-and-white stripes were hard to read.** The lettering of the striped officials' shirts (the NHL referee and linesman, the NBA classic, the NFL, CFL, NCAA and high school football shirts and both lacrosse shirts) and of striped or hooped team shirts (Newcastle, Juventus, Leicester, Bath and others) had a hair of an outline, so a stripe the colour of the ink touched the edge of every letter. When the fill is lost on one of the stripe colours the outline is now `0.45` of a stroke wide on each side, rounded at the corners, and the colours a `repeat` uses (a second trim, the number's fill) count as grounds the ink must read on; the same holds for sleeve numbers over striped sleeves. A new test (`test/legible.test.ts`) paints each drawing and wants nothing of the ink's colour within a third of a stroke of a letter; it fails on 0.3.0 for 80 of the 122 striped presets, 15 of them officials.

## [0.3.0] - 2026-10-14

### Added

- **Officials' shirts**: a new preset module, `OFFICIALS` (`@johnmorrisdotca/senshu-jerseys/presets/officials`, ids `ref:...`, also in `PRESETS` and in the demo's Officials section and Jersey wall filter), of referees, linesmen and umpires, each sourced in `src/presets/officials.ts` and marked `// unsure:` where a colour, an era or a layout is a reading. Hockey: `ref:nhl-modern-referee` and `ref:nhl-modern-linesman` (the orange armbands are the difference), their zip-collar variants, Hockey Canada's red and the PWHL's purple armbands, the orange half-zip and the cream sweater of the 1930s to the 1950s, and `ref:nhl-1950s-candy` (red-and-white stripes, from a photograph, marked unsure). Basketball: `ref:nba-classic`, `ref:nba-modern` (grey with white pin-stripes, black sleeves, a red collar), the Summer League, WNBA, FIBA, EuroLeague, Australian NBL and NCAA shirts. Football: `ref:nfl`, `ref:cfl`, `ref:ncaa-football`, high school and the plain white shirt before the 1920s. Soccer: `ref:soccer-black-classic`, `-yellow`, `-lime`, `-coral`, `-cyan` and the red, green, burgundy, turquoise and purple of other eras, with a chest pocket and a plain badge spot (never the FIFA badge). Baseball: `ref:mlb-umpire-navy`, with a chest protector, the 1980 light blue shirt and the 2000 black polo. Rugby union and lacrosse officials. `docs/officials.md` lists them with their sources; `node scripts/officials-sheet.mjs <out.png>` draws a contact sheet of every one, front and back.
- **`armbands`** (spec word `ab=colour.width.at`): a band round each upper arm, square to the sleeve, in any look: a colour (1 trim, 2 second trim, 3 number's fill), a width in drawing units (3 to 30) and a place down the sleeve in percent (10 to 80). Also the `armbands` attribute and query word.
- **`pocket`** (`pk=1`) and **`badge`** (`bd=r`, `s` or `q`; `BADGE_IDS`): a patch pocket on the wearer's left chest, and a badge spot on it, a plain round, shield or square patch that never holds a mark; a caller's `crest` takes the spot's place.
- **`protector`** (`pr=1`): an umpire's chest protector over the front of a shirt.
- **Collars `zip` and `point`** (`co=z`, `co=t`): a stand collar over a zipper with its teeth and slider, and a dress collar with long points and three buttons. The hockey, baseball, football, soccer and rugby cuts take them (the baseball and football cuts also take `polo`).
- **`collarColor: 3`**: the collar in the number's fill colour. **`na=s`** in a spec: the name set straight.
- Tests (`test/officials.test.ts`) for the armbands, pocket, badge, zip and point collars, the preset decoding and the stripe widths, and demo tests for the Officials section, the wall filter and the new controls.

### Changed

- A number whose fill and outline are both given is kept over stripes of two colours when together they read on both (a black number with a white edge on black-and-white stripes), where before the pair was replaced by one ink that read on neither.
- The size limits are 20 kB gzipped for the drawing (it was 18), 16 for a banner (14.5), 17 for the turn (15.5) and 24 for the element (22), for the new parts of the shirt.

## [0.2.0] - 2026-10-14

### Added

- **`overlap`** for `jerseyLineup`, `kitMatchup` and the `both` view of `renderJersey`: neighbouring shirts tuck under each other, like shirts hung on a rail. It is a fraction of a shirt's width, 0 to 0.4 (anything else is clamped, and a value that is not a number is the default). Each shirt is drawn over the one on its left, so its body covers the last one's sleeve, with a soft shadow (one SVG filter) where it overlaps; the first shirt of a row casts none, and the document is as much narrower as the shirts moved. The default is 0.15 for a lineup and a matchup (its front and back in the `both` view): the sleeves slip under the next body and no number or collar is covered, where 0.25 begins to hide the shoulder and 0.35 the sleeve and part of the body. Pass `overlap: 0` for the spacing 0.1.1 drew. `renderJersey`'s `both` view stays side by side by default (`overlap: 0`), as the element, the embeds and the turn draw it. `docs/overlap.md`, `test/overlap.test.ts`.

### Changed

- A lineup and a matchup in the `both` view are tucked by 0.15 by default, so their documents are narrower than in 0.1.1 (a row of five by 9 percent); set `overlap: 0` for the old spacing.
- The size limit for the custom element's bundle is 22 kB gzipped (it was 21), for the shadow.

## [0.1.1] - 2026-10-14

### Added

- **`cuffs`**: the sleeve's end in a contrasting colour, with a length and a colour (`cuffs: [18, 1]`, spec word `cf=18.1`), a knit seam where it starts, drawn over the sleeve's stripes. The Canadiens' red tips.
- **`frontTextAngle`**: `"straight"`, `"arch"`, `"diagonal-up"` (each upright letter a step higher than the last, rising to the right) or `"diagonal-down"`, fitted to the chest of every cut and escaped like any other text. Basketball keeps the arch as its default. Also the `front-text-angle` attribute and query word, and `TEXT_ANGLE_IDS`.
- **Documented, no new option**: a set of three colours and a wide elbow band with thin edges are `sleeveStripes` and `hemStripes` lists with a gap first (README, `docs/presets.md`).
- Presets: Seattle Kraken home and away with the wide elbow band; Montreal Canadiens away with `cuffs`; New York Rangers with the stripes at the elbow and red numbers with white trim; Calgary Flames home with the yellow, white and yellow set, and a new away (`nhl:flames-2020-away`); Dallas Stars with the stripe sets at the elbow.

### Changed

- A number or name whose fill does not read on the cloth alone (red on royal blue) now keeps the fill when the outline asked for reads on the cloth and the fill reads on the outline, as tackle-twill does; without such an outline the fill is still replaced by one that reads at 4.5 to 1.

### Fixed

- A `patch` (the C or A) was drawn on the back as well as the front; it is on the front only.
- **The football, rugby, soccer and baseball shirts had their sleeves cut off by the box, still and turned, and handball's as it turned.** The drawing's box was the body's 200 by 232, and the sleeves of four cuts reach past it at rest (football by 9.1 units of 200 in the default sleeve and up to 14.1 in the elbow sleeve, rugby 3.4 and up to 8.3, soccer 3.3 and up to 5.4, baseball 2.1 and up to 4.2, each side, the `line` look the worst), while a turn pushes the cloth's edge further: by up to 2.3 more at the thickest (40) and at the worst angle, about 5 to 10 degrees either side of the front and the back (football 11.4, rugby 5.9, soccer 5.7, baseball 4.6 for the default sleeve), and the thick elbow sleeve of a handball shirt went 1.6 past it only as it turned. Each cut now has a box that holds its widest sleeve at every angle and thickness, `jerseyBox(cut)` (`CUTS[cut].reach` more on each side: football 16.9, rugby 11.2, soccer 8.4, baseball 7.2, handball 2.2; hockey and basketball keep the body's own box), and `renderJersey` (front, back and both), `jerseyFrame` and the resting view of `bindTurn` draw in it, so a turn is one size from the first frame to the last and the still is the same size. `size` is still the width of the body, so the shirt is drawn at the same scale in every cut and the document is `size` wide for hockey and basketball and 8 percent wider for soccer, the default cut, and up to 17 percent for football (the height is the same). The two shirts of the `both` view are a box and a gap apart (their sleeves touched in football), a `kitMatchup` and a whole uniform (`renderKit`) leave the room a cut's sleeves need, and the iframe an `embedCode` writes has the shape of the box. The uniform's column was also too short for a short sock: the football, baseball and basketball socks ran 16 units off the bottom and are no longer cut off. `test/jerseybox.test.ts` measures the ink of every cut, sleeve, look and view, still and at every angle and thickness, against its box; `node scripts/jersey-boxes.mjs` prints the `reach` a new cut needs and `node scripts/turn-sheet.mjs` draws a sheet to look at.

## [0.1.0] - 2026-10-14

The first preview.

### Added

- **`renderJersey`**: seven cuts (hockey, baseball, basketball, football, soccer, rugby, handball), front, back or both, in the `cloth`, `flat` and `line` styles. Collars (lace-up, V, crew, polo, round, wishbone, band), sleeves (long, elbow, short, none), yokes (curved, square, full-arm), baseball closures (button, pullover, vest), raglan sleeves and piping; ten patterns (solid, stripes, hoops, halves, quarters, sash, chevron, pinstripes, yoke, chest band) with any repeat of widths and colours, an equal count of stripes, and the choice to keep a pattern off the sleeves; sleeve, hem and chest bands as lists of widths and colours; side panels; shoulder numbers; a C or A patch; a crest as any SVG or an emblem id.
- **Numbers and names drawn as vectors**: block stroke glyphs for letters and numerals (no font file, no system font), an arched or straight nameplate, a stitched number with an outline, an ink with 4.5 to 1 contrast against what is behind it. A Japanese name is set as system text.
- **`renderCap`, `renderHelmet`, `renderBanner`**: a solid or two-tone cap, front or side; football, hockey and batting helmets; retired-number banners as a rectangle, a pennant or a shield with an optional small sweater.
- **`kitMatchup`, `kitClash` and `jerseyLineup`**: two kits side by side, whether they clash, and a formation of shirts.
- **`kit: true` and `renderKit`**: the pants or shorts, the socks and the helmet that go with a jersey.
- **Turning** (`./turn`): `jerseyFrame` at any angle (the front foreshortens to an edge where the cloth's thickness shows, the back shows from 90 to 270 degrees) and `bindTurn` with a drag, arrow keys, Home, Space and an automatic turn that waits for the reader, pauses while dragging and on a hidden tab, and starts still under `prefers-reduced-motion`.
- **`<senshu-jersey>`** (`./element`, `./define`) with an attribute for every option, `turnable`, `autoplay` and `speed`, and `embed.html` with `embedCode` for pages that cannot run script.
- **Presets** (`./presets/<league>`): 1,472 uniforms: the NHL and its defunct teams (418), national hockey teams (139), MLB, the NBA, the NFL, the CFL, soccer clubs and nations, and rugby, as colours and stripes only, one line of text each; never a crest, logo, monogram, wordmark or sponsor mark.
- **The demo**: Try it (every option, drag or Auto-turn), the Jersey wall (every preset, filtered by league and era), the Hall of rafters, matchup and lineup builders, caps and helmets, and Put it in your page; in English and Japanese, with every choice in the address.
