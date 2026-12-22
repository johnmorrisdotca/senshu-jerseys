---
title: Caps, banners and lineups
section: how-to
order: 15
description: Caps, helmets, retired-number banners, the judogi, two kits side by side and a lineup.
---

## Caps, helmets and retired banners

![Six caps from the front and from the side, in the colours of Canada, the USA and Japan, lettered CAN, USA and JPN, on an infield; below them, on turf, football, hockey and batting helmets facing right and left, with a number or a star.](../images/caps-desk-light.webp)

![Six championship banners on royal purple: three pennants hung from a rod that say STANLEY CUP CHAMPIONS, SENSHU CHAMPIONS and STANLEY CUP CHAMPIONS, with their years, and three garden flags with a row of stars, a city, a club, CUP, LEAGUE or SHIELD CHAMPIONS and the years.](../images/titles-desk-light.webp)

```js
import { renderBanner, renderCap, renderHelmet, renderTitleBanner } from "@johnmorrisdotca/senshu-jerseys";

const cap = renderCap({ colors: ["#d52b1e", "#0b2a6a", "#ffffff"], tone: "two-tone", initials: "CAN" });
const helmet = renderHelmet({ kind: "football", colors: ["#1f3a8a", "#f4f0e4"], mark: "number", number: 12, facing: "left" });
const banner = renderBanner({ shape: "pennant", colors: ["#d52b1e", "#ffffff", "#0b2a6a"], number: 9, name: "Beaumont", years: "1948-1963", sweater: true });
const hanging = renderBanner({ kind: "hanging", colors: ["#041e42", "#ffffff", "#ff4c00"], number: 99, name: "Lindqvist" });
const pennant = renderTitleBanner({ kind: "pennant", colors: ["#041e42", "#ff4c00"], title: "Stanley Cup", subtitle: "Champions", years: [1984, 1985, 1987, 1988, 1990] });

console.log(cap.includes("<title")); // true
console.log(helmet.includes("<title")); // true
console.log(banner.includes("Retired number banner 9")); // true
console.log(hanging.includes("Retired number banner 99")); // true
console.log(pennant.includes("Championship banner")); // true
```

A judogi (jacket, trousers and belt) is its own drawing, each piece a garment with volume that turns: a stitched lapel crossing left over right, sleeves hanging from a dropped shoulder, a quilted skirt, and trousers whose hips part into two legs. The designer demo keeps every choice in the address: the belt and its stripes, the marks, a font file of your own for embroidery (only its name is kept), the country's letters on the shoulder and the trouser hem. [Judogi](../judogi.md).

```js
import { JUDOGI_COLOURS, judogiCheck, renderJudogi } from "@johnmorrisdotca/senshu-jerseys";
console.log(JUDOGI_COLOURS.join(",")); // white,blue
console.log(judogiCheck({ size: "170" }).ok); // true
console.log(renderJudogi({ colour: "white", mode: "jacket" }).includes("<svg")); // true
```

A caller's own letters go on a cap (up to three) and a banner. Title banners set honour, city, club and years as condensed sports sans (SVG `<text>`), not the jersey's tackle-twill glyphs. No helmet, cap or banner draws a team's mark of its own: a hanging banner or a title banner shows a logo only when the caller passes one. Trophies and rings are in [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports).

## Two kits and a lineup

```js
import { jerseyLineup, kitClash, kitMatchup } from "@johnmorrisdotca/senshu-jerseys";

const away = { cut: "soccer", colors: ["#1f3a8a", "#ffffff"], label: "Japan" };
const home = { cut: "soccer", colors: ["#d52b1e", "#ffffff"], label: "Canada" };
console.log(kitMatchup({ away, home }).includes("Japan vs Canada")); // true
console.log(kitClash(away, home)); // false
console.log(kitClash({ colors: ["#c8102e"] }, { colors: ["#c8102f"] })); // true

const players = Array.from({ length: 11 }, (_, i) => ({ number: i + 1, name: `Player ${i + 1}` }));
console.log(jerseyLineup(players, { formation: "4-4-2", jersey: { cut: "soccer", colors: ["#c8102e", "#ffffff"] } }).includes("Lineup, 4-4-2")); // true
```

Neighbouring shirts tuck under each other by default, like shirts hung on a rail: each is drawn over the one on its left, with a soft shadow where it overlaps. `overlap` is a fraction of a shirt's width, from 0 to 0.4.

| Option | Where | What it does |
| --- | --- | --- |
| `overlap` | `jerseyLineup` | How far each shirt in a row tucks under the next. 0.15 by default; 0 leaves the shirts apart, not touching. |
| `overlap` | `kitMatchup` | The same, for each side's back and front in the `both` view (a single view has nothing to tuck). 0.15 by default. |
| `overlap` | `renderJersey` | The same, for `view: "both"`. 0 by default, so the two shirts stay side by side unless asked. |

```js
import { jerseyLineup, renderJersey } from "@johnmorrisdotca/senshu-jerseys";

const players = Array.from({ length: 11 }, (_, i) => ({ number: i + 1 }));
const apart = jerseyLineup(players, { rows: [5, 6], overlap: 0 });
const tucked = jerseyLineup(players, { rows: [5, 6], overlap: 0.25 });
console.log(apart.includes("<filter")); // false
console.log(tucked.includes("<filter")); // true
console.log(renderJersey({ view: "both", overlap: 0.2 }).includes("<filter")); // true
```

More in [docs/overlap.md](../overlap.md).
