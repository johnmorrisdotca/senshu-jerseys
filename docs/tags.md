# Find a uniform by kind

[Back to the README](../README.md) · [日本語](tags.ja.md) · English

Every preset has tags that say what kind of uniform it is: its sport, home or away, and how it is drawn. `findPresets` takes a kind ("pinstripes", "lace-up collar", "striped hockey jersey") or words from a team's name, its years or its way, in English, Japanese or French.

```js
import { findPresets, presetTags, presetTagCounts, PRESETS, TAGS } from "@johnmorrisdotca/senshu-jerseys/presets";

console.log(findPresets(PRESETS, "pinstripes").every((preset) => preset.options.pattern === "pinstripes")); // true
console.log(findPresets(PRESETS, "striped hockey jersey").length > 0); // true
console.log(findPresets(PRESETS, "Canada", { tag: "hockey-sweater", limit: 2 }).length); // 2
console.log(presetTags(findPresets(PRESETS, "nhl:toronto-1967-1970-blue")[0]).join(" ")); // hockey-sweater jersey lace-up striped trim-stripes uniform
console.log(presetTagCounts(PRESETS).uniform === PRESETS.length); // true
console.log(TAGS.length > 0); // true
```

- The list to search comes first, so a page that loads one league searches that league.
- A whole kind, by its id, name or another word for it, finds every preset of that kind. Other words are looked for in the team's names, the id, the years and the way, and every part of the query must fit. A Latin word of three letters or fewer has to be a whole word.
- `tag` keeps one kind, or any of several. `limit` caps the answer. A preset whose id or team name is the whole query comes first.
- The tags are read from a preset's options as the drawing reads them: a hockey sweater that names no collar is drawn with laces, and is tagged so. `striped` covers stripes on the body and on the sleeves or hem; `hooped` is hoops on the body only.
- A way such as `red` or `white` does not say whether it was worn at home, so it has neither tag.

The judogi and the other martial arts garments are not presets and have no tags.
