---
title: Versions, limits and accessibility
section: explanation
order: 18
description: Version rules, limits, accessibility, browsers, languages and architecture.
---

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | What changes in it |
| --- | --- |
| Patch (1.0.**1**) | Fixes that do not change any drawing. |
| Minor (1.**1**.0) | New presets and options, and presets redrawn. A redrawn preset is always named in the [changelog](../../CHANGELOG.md) and its `revision` goes up in `revisions.json`. |
| Major (**2**.0.0) | Removing a preset id or an export, or a breaking change to the API. |

A preset id is a promise: it is never removed, and never renamed so that it stops working. If a preset is renamed, the old id finds the same preset in `presetOf`, `presetOptions` and the element's `preset`, and `RENAMED_IDS` (in `/presets`) lists it.

A jersey is drawn from its options, and a preset is a name for a set of them, so a preset has no stored drawing. Its reference drawing is `renderJersey` of its options, front view, and its `revision` (1, 2, 3 and on) goes up when that drawing changes. `@johnmorrisdotca/senshu-jerseys/revisions.json` holds each preset's current `revision`, `revisedIn` (the version where it first shipped) and every revision before it. A change to a cut moves the drawing of every preset on it, so each of them takes a new revision.

```ts no-run
import type { RevisionsFile } from "@johnmorrisdotca/senshu-jerseys/presets";

const address = "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/senshu-jerseys@1/dist/revisions.json";
const file: RevisionsFile = await (await fetch(address)).json();
console.log(file.presets["nhl:montreal-1909-1910-home"]?.revision);
```

If your pages need a jersey to look exactly as it does today, pin an exact version (`"@johnmorrisdotca/senshu-jerseys": "1.0.0"`, or `senshu-jerseys@1.0.0` in a CDN address) rather than a range or `@1`. Old versions stay on npm and on the CDN. The package does not keep old drawings inside itself.

## Limits

Every limit here is held by a test.

- **A drawing is a pure function of its options.** The same options give the same string, with ids that are the same for the same drawing and differ between drawings, so several can share a page.
- **Every colour is checked.** Only `#rgb`, `#rrggbb` and `rgb()` are taken; anything else is the default.
- **Every text is escaped or drawn as strokes.** A crest is shown as an image, which runs no script and loads nothing.
- **No font is used** for a Latin number or name. A name with a character that has no glyph here (a Japanese name) is set as system text.
- **The drawing is about 19 kB gzipped; the turn about 14 kB more; a league of presets about 5 kB.**
- **A preset is colours and stripes only.** No crest, logo, monogram, wordmark or sponsor mark.

## Accessibility

Each drawing is `role="img"` with a `<title>` that says the cut, the number and the view, in English, Japanese or French (`language`: `"en"`, `"ja"` or `"fr"`). A turning container is a focusable group that says it turns, with the arrow keys, Home and Space; it starts still under `prefers-reduced-motion`, stops while a tab is hidden, and does nothing while nobody asks. Every control in the demo is 44 pixels or more.

## Browser and runtime support

Node 22 or later, and any current browser. The turn needs `requestAnimationFrame` and pointer events; the element needs custom elements and shadow DOM.

## Languages

The package's own words (cut, pattern and colour names, accessible titles and descriptions) are in English, Japanese and French; the demo is in English and Japanese. The French follows Canadian usage where it differs: *chandail* for a hockey or baseball sweater, *soccer* for association football and *football* for the gridiron game, *bas* for socks. Team names in the presets stay in English and Japanese. Corrections are welcome: [docs/references.md](../references.md) lists where the facts come from.

## Roadmap

- More eras, and the real count of stripes where a source gives it.
- Checked patterns and argyle.
- A cuff and a collar in a second colour for the tank cut.
- Kit view for turning.

## Architecture

`src/index.ts` is the pure entry. A jersey is drawn from a **cut** (a table of measures in a box 200 wide: the neck, shoulders, sleeves, armpits and hem), its silhouette is a rounded polygon mirrored about the middle, and what it carries (collar, bands, pattern, panels, folds) is laid over it inside clips. Letters are centre lines with a stroke. The turn is a pair of matrices on the front and the back and a few slices of the outline for the edge. [docs/turning.md](../turning.md) says how.
