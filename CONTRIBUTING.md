# Contributing

Thank you for helping. Bug reports, ideas and pull requests are all welcome.
Bug reports and ideas go in the
[issues](https://github.com/johnmorrisdotca/senshu-jerseys/issues).

## The rules

- **No runtime dependencies.** The package is a few modules of plain TypeScript that return strings; a dependency is not
  added for convenience.
- **The core is pure.** Every function returns new values and never changes what it was given. The pure entry (`src/index.ts`)
  has no timer, no DOM and no network; turning (`src/turn.ts`) and the element (`src/element.ts`) are their own entries.
- **A drawing is a pure function of its options.** No clock, no random number, no counter: the same options give the same
  string, and a test holds it. An id comes from a hash of the options.
- **Anything from outside is made safe.** A colour is read as `#rgb`, `#rrggbb` or `rgb()` and anything else is ignored; text is
  escaped or drawn as strokes; a crest is shown as an image. A new option that reaches the markup has a test with a hostile value.
- **No font.** Latin letters and numerals are the strokes of `src/glyphs.ts`; only a character with no glyph there (a Japanese
  name) is system text.
- **A preset is colours and stripes only.** No crest, logo, monogram, wordmark, chest lettering that is a team's mark, or
  sponsor's or manufacturer's mark, for a current team or a defunct one (their marks are still owned and sold). A preset is a line of
  text in `src/presets/<league>.ts` (the format is in `src/presets/core.ts`), with the source page of each team in a comment above
  its rows and `// unsure:` on any row whose layout could not be confirmed. Take facts from the uniform sections of Wikipedia
  articles, Wikidata and the clubs' published colour codes; never copy a picture from Wikimedia Commons. Look at the contact
  sheet (`node scripts/preset-sheet.mjs <module> out.png`) before you commit.
- **Japanese names are read** by someone who reads Japanese before they ship (the demo's `WORDS.ja`, `src/names.ts`, and each
  preset team's Japanese name).
- **Docs pages are single-language, except the README.** The README is in English and in Japanese in one file: every heading is `English / 日本語`, and every paragraph is in English and then in plain Japanese. Every page of `docs/` is in one language: one page per language, made from one source where that is practical, the Japanese one named `<name>.ja.md`, and the two linked at the top with a line such as `日本語 · English`. No page mixes English and Japanese in a table or in its prose, and a demo switches language with a control. Proper nouns and code identifiers (an id such as `gear:judogi`, a constant) stay as they are on both pages, and a Japanese term that is itself the subject (the package's own name, a knot) may appear once on an English page as a quoted name. The exception is a page about the translations themselves (`docs/strings-ja.md`, a terminology reference), which may show both languages side by side. A test, `docs-language.test`, holds the docs to this and lists each exception with its reason.
- **Test what you change.** Tests sit in `test/`. A rule you change has a test that would have caught it. `test/size.test.ts` holds
  the drawing, a cap, a helmet, a banner, the turn, the element and one league of presets to a size.
- **The docs.** Every export has a TSDoc summary, `@param`, `@returns` and an `@example` that imports the package by its name (`pnpm docs:check` runs them). Guides are Markdown in `docs/guides/` with their Japanese twins in `docs/guides/ja/`: one language to a page. A way of using the package is a file in `examples/`, listed in `scripts/check-usage.mjs`, and the guides hold its text word for word. `scripts/docs-site.mjs`, `scripts/check-standard.mjs`, `scripts/family-*.mjs` and `demo/family.css` are the family's shared files: never edit them here.
- **The README's examples run**: `pnpm test:readme` runs every `js` block of the README and of `docs/` against the built
  package, and checks that the README or the API guide names every export and that `docs/presets.md` is what the package makes (`pnpm presets:doc`).
- **Option values and names are kebab case where they are words** (`"lace-up"`, `"full-arm"`).
- **Development needs Node 22.18 or later.** Some scripts run TypeScript directly in Node.
- **Ports.** This package owns local ports 7150 to 7174 and nothing outside them. The demo's server is on 7150 (`scripts/dev.mjs`),
  the tests' on 7151 (`playwright.config.mjs`), the picture script's on 7152, and any other server or worktree takes 7153 and up.
  Check with `lsof -iTCP:<port> -sTCP:LISTEN` first, and stop a server by its process id, never by name.

## Reference images

Reference images live in Dropbox at `/Projects/Resources/senshu-jerseys/`, never in this repository (photo licences are
unknown): `national-quadrant` (Team Canada and USA national jersey layouts, files 1-9) and `womens` (women's cut references).

## Pull requests

One change per pull request. Say what changed and how you checked it, and add a line to `CHANGELOG.md` under **Unreleased**:
for a change a user would notice, and for one to the repository alone.

## Commands

```sh
pnpm lint           # Biome, using the shared Kazoku UI configuration
pnpm check          # Biome, strict types, build, Vitest with coverage floors, packed package
pnpm test:coverage  # V8 coverage for src/, written to coverage/
pnpm test:package   # pack it as npm does, install it in an empty project, import every entry, bundle one item
pnpm test:demo      # build the demo, run Playwright on phone and desktop, compare screenshots and run axe
pnpm test:readme    # run the examples of the README and of docs/ against the built package
pnpm test:usage     # every way to use the package (CDN, ESM, Vite, webpack, React, Vue, Svelte, Angular, iframe, TypeScript, Node), built or run from the package as npm packs it
pnpm docs:check     # the doc comments, the guides and their examples
pnpm docs:site      # the documentation site into site/docs (after pnpm site)
pnpm presets:doc    # rewrite docs/presets.md from the built package
pnpm revisions      # after pnpm build: keep the revision ledger (scripts/revisions.json) from the presets' reference drawings
pnpm revisions --release   # at a release only: as pnpm revisions, and stamps the revisions marked next with package.json's new version
pnpm screenshots    # the README's pictures, into docs/images
pnpm sheets         # contact sheets of every cut, pattern, cap, helmet and banner
pnpm dev            # the demo on http://127.0.0.1:7150/
```

The screenshot baselines use the Linux x64 Playwright image pinned in `.github/workflows/ci.yml`. To update them after an intended visual change, run
`TEST_PORT=7151 pnpm test:demo e2e/presentation.demo.mjs --project=chromium-phone --project=chromium-desk --update-snapshots=all`
in that image. Check the port first and use your worktree's assigned port when applicable. Review the images before committing them.

## Versions, revisions and ids

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

- **Patch**: fixes that do not change any drawing.
- **Minor**: new presets and options, and presets redrawn (always listed in `CHANGELOG.md` and in `revisions.json`).
- **Major**: removing a preset id or an export, or a breaking change to the API.

Anyone who needs a frozen look pins an exact version. Old versions stay on npm and on the CDN, and old drawings are not kept inside the package.

- **A preset id is permanent.** Never remove one, and never change a row's team key, years or way in a way that changes its id (`league:team-years-way`). To rename a preset, change its id and add the old id to `RENAMED_IDS` in `src/presets/renamed.ts` (old id, then new id). `presetOf`, `presetOptions` and the element's `preset` then give the preset it became, and `test/renamed.test.ts` shows what is held. The revisions move to the new id. `pnpm revisions` refuses a released id that is neither a preset nor in that map.
- **Revisions are counted, not typed.** A preset has no stored drawing, so `pnpm revisions` draws each preset's reference drawing (`renderJersey` of its options, front view) from the built package and fingerprints it: the first 16 digits of the SHA-256 of the text. The drawing carries no version and its default id comes from its options, so a release that changes only the version changes no fingerprint. `scripts/revisions.json` is the ledger: for each id, a list of `{ revision, version, hash }`. When a fingerprint changes, `pnpm revisions` adds a revision marked `next`, and a drawing changed again before the release is still the one revision. Run `pnpm build` first, commit the ledger with the change, never edit it by hand, and list the redrawn presets, or the cut whose drawing moved, in the changelog. A change that leaves the reference drawing as it was (a doc, a word, the turn) changes no revision.
- **At a release**, after the version is bumped and *Unreleased* is moved in `CHANGELOG.md`, run `pnpm build` and `pnpm revisions --release`: it stamps each revision marked `next` with the new version, and a test fails until it is done. `pnpm build` writes the ledger into the package as `revisions.json`, with each preset's current revision, the version it first shipped in, and its history.

## A release that adds something to look at

New visual feature (a cut, a uniform style, a clothing range, a pattern)? Update the README images (`pnpm screenshots`, or `ONLY=<name> node scripts/screenshots.mjs` for one) and add a showcase section to the docs if the current examples do not show it well, linked from the README. A small fix or an internal change needs neither.

## Releasing

Maintainers bump the version in `package.json` and in `src/version.ts`, move *Unreleased* to the new version in
`CHANGELOG.md`, dated, push, wait for CI and tag `vX.Y.Z`, the same as `package.json`'s version. The Release workflow
(`.github/workflows/release.yml`) checks and builds the package, attaches the tarball to a GitHub release and publishes it to
npm by trusted publishing, with provenance and no token. A version already on npm is not published again. The first publish is
by hand from a Mac with npm's one-time code; then the package's *Access* page on npmjs.com sets the trusted publisher
(this repository, the `release.yml` workflow). When it is published, take `senshu-jerseys` out of `FAMILY_NOT_ON_NPM` in every
repository's copy of `scripts/family-template.mjs`.
