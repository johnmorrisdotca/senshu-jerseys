---
title: Upgrading
section: upgrading
order: 12
description: "What changed between versions and what to do about it, and how the package is versioned from 1.0.0."
---

From 1.0.0 the package follows semantic versioning (see [To 1.0](#to-10-versions-and-ids) below). Before it, at 0.x, a minor version (0.37 to 0.38) could change behaviour. Each release's notes are in the [changelog](../../CHANGELOG.md); this page lists what needs your action.

## To 1.1: French

Nothing you have breaks. `language` takes `"fr"` as well as `"en"` and `"ja"`, and the name tables (`CUT_NAMES`, `PATTERN_NAMES` and the judogi colour labels) have an `fr` name beside `en` and `ja`. If your own code keeps a `Record<LanguageId, ...>`, TypeScript asks for its `fr` entry.

## To 1.0: versions and ids

Nothing you have breaks. From 1.0.0 the package follows [semantic versioning](https://semver.org/):

- Patch (1.0.1): fixes that do not change any drawing.
- Minor (1.1.0): new presets and options, and presets redrawn. A redrawn preset is always named in the changelog.
- Major (2.0.0): removing a preset id or an export, or a breaking change to the API.

A preset id is a promise: it is never removed, and never renamed so that it stops working. If a preset is renamed, the old id finds the same preset in `presetOf`, `presetOptions` and the element's `preset`, and `RENAMED_IDS` in `/presets` lists it. None is renamed yet.

```ts
import { RENAMED_IDS } from "@johnmorrisdotca/senshu-jerseys/presets";

console.log(Object.keys(RENAMED_IDS).length);
```

A preset has no stored drawing: it is drawn from its options. So each preset has a reference drawing, and a `revision` that goes up each time that drawing changes. `@johnmorrisdotca/senshu-jerseys/revisions.json` lists, for every preset, its `revision`, `revisedIn` (the version where it first shipped) and every revision before it. A change to a cut changes every preset on it, so each of them takes a new revision.

To keep a jersey looking exactly as it does now, pin one exact version of the package, not a range or `@1`. Old versions stay on npm and on the CDN, and the package does not carry old drawings.

## To 0.37: speed buttons

New: `bindTurn`'s handle has `speed()` and `setSpeed(degreesASecond)`, to change how fast it turns by itself while it turns. Nothing you have breaks. The demo takes kazoku-ui 0.14: Auto-turn's speeds are the family's buttons, 0.5×, 1× and 2× (Slow, Medium and Fast are gone), kept in the address as `pace` (`?pace=2`) and not `speed`; the jersey's own Reverse button stays.

## To 0.36: Centre in the demo

Nothing in the package changed. The demo's designer and Uniforms page take kazoku-ui 0.12: a Centre button, a pan that cannot lose the piece, and a zoom slider with marks.

## To 0.35: the documentation site

Nothing in the package changed. New: the documentation site, a guide for each way of using the package, and doc comments with an example on every export.

## To 0.34: kana outlines

New entry point `@johnmorrisdotca/senshu-jerseys/brush-kana` (`brushKana`) and `box: "em"` for `fontToPath`. Nothing you have breaks.

## To 0.33.3: a limit on the canvas

`judogiCanvas` holds its canvas to 4096 pixels a side and 6 million in all, and all canvases share one WebGL context. A box wider than that is drawn smaller; nothing in your code changes.

## Before 0.33

See the changelog: each entry says what was added or changed, and a change that needs your action is marked.
