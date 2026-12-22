---
title: About the presets
section: explanation
order: 9
description: What the presets hold and leave out, how to find one, and where the facts come from.
---

## Presets

More than fifteen hundred uniforms of one team in one era, each written as a short line of colours and stripes and read into `renderJersey`'s options: [docs/presets.md](../presets.md) lists every one with its id. They reproduce **colours and stripe patterns only, with no logos or crests**: no club crest, logo, monogram, wordmark or sponsor mark is drawn, and the chest stays empty or takes your own `crest`. That holds for defunct teams too, whose marks are still owned and sold today. Where a uniform's identity is mostly its chest mark, the preset still reads by its colours and stripes.

Apart from the real teams, `presets/hockey-styles` holds twelve original national hockey styles, home and away, each with a layout of its own and made to be personalised (`personalStyle`): see [national styles](../hockey-styles.md), and [national layouts](../national.md) for each country's own mark or flag in eight arrangements (`national: "canada:diagonal"`).

`findPresets`, `presetTags`, `presetTagCounts` and `TAGS` find presets by kind, such as pinstripes or lace-up, in English, Japanese or French: [find a uniform by kind](../tags.md) ([日本語](../tags.ja.md)).

The four `presets/hockey-patterns` sweaters show the shrinking sleeve bands, the sawtooth sleeves and the pointed yoke ([hockey patterns](../hockey-patterns.md)).

![Canada's own mark, the maple leaf, set along a diagonal across the chest of a white hockey sweater, with CANADA running down beside it toward the hem; the back shows a name and the number 9.](../images/national-desk-light.webp)

The colours are facts taken from Wikipedia, Wikidata and the clubs' published colour codes, recorded as data here; no picture is copied, and a row that could not be confirmed is marked `unsure`. [Presets, whole uniforms and lineups](presets-and-uniforms.md) has the code.
