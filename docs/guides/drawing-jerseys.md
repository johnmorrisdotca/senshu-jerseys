---
title: Drawing jerseys
section: how-to
order: 14
description: Patterns, fits, numbers, crests, presets, officials, whole uniforms, turning and options as text.
---

## Examples

### Draw a jersey

`cut` picks the shirt, `colors` is `[body, trim, second trim, number fill, number outline]` (or `body`, `trim` and `accent`), and `view` is `front`, `back` or `both`.

```js
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

const front = renderJersey({ cut: "football", colors: ["#0b6e4f", "#f4f0e4", "#e8b900"], number: 12, sleeveNumbers: true, frontNumber: true });
const back = renderJersey({ cut: "football", colors: ["#0b6e4f", "#f4f0e4", "#e8b900"], number: 12, name: "Larocque", view: "back" });

console.log(front.includes("Football jersey, number 12, front")); // true
console.log(back.includes("Football jersey, number 12, back")); // true
```

### Patterns, collars and stripes

```js
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

// Barber-pole hoops: 9 units of trim, 9 of the second trim, 9 of the body.
const hoops = renderJersey({ cut: "hockey", colors: ["#c8102e", "#ffffff", "#14181c"], pattern: "hoops", repeat: [9, 1, 9, 2, 9, 0], collar: "crew", sleeveStripes: 0, hemStripes: 0 });
// Nine equal stripes, the sleeves plain.
const stripes = renderJersey({ cut: "soccer", colors: ["#6cace4", "#ffffff"], pattern: "stripes", stripeCount: 9, patternSleeves: false });
// A sash, and a yoke with the arms in the trim colour.
const sash = renderJersey({ cut: "soccer", colors: ["#ffffff", "#c8102e"], pattern: "sash" });
const yoke = renderJersey({ cut: "hockey", colors: ["#1f3a8a", "#f4f0e4"], yoke: "full-arm", collar: "v" });

console.log([hoops, stripes, sash, yoke].every((svg) => svg.startsWith("<svg"))); // true
```

Sleeve, hem and chest bands are lists of numbers read in pairs: a width in drawing units and a colour (`0` the body, `1` the trim, `2` the second trim, `3` the number's fill, the fourth colour), from the edge inward. `[4, 0, 3, 2, 6, 1, 3, 2]` is a gap of 4, a line of the second trim, a band of the trim, a line of the second trim.

```js
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

const svg = renderJersey({ cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], sleeveStripes: [4, 0, 3, 2, 6, 1, 3, 2], hemStripes: [4, 0, 3, 2, 6, 1, 3, 2], collar: "lace-up" });

console.log(svg.includes("<title")); // true
```

### Men's and women's cuts

`fit: "womens"` (the `fit` attribute) draws the tailored cut of any sport: a shorter body, narrower shoulders and sleeves, and a waist that tapers in and flares to the hem. `fit: "mens"` is the default and is unchanged. Patterns, stripes, names, numbers and badges follow the women's outline, flat and in volume; `cutSpec(cut, fit)` returns the table and `FIT_IDS` lists the fits. See [men's and women's cuts](../fit.md).

![A hockey sweater from the front and the back, a men's cut and a women's cut side by side: the women's is shorter in the body, narrower in the shoulders and tapers in at the waist.](../images/fit-desk-light.webp)

### Cuffs, diagonal text and wide arm bands

`cuffs` ends the sleeve in a contrasting colour, `frontTextAngle` sets how the chest text runs (`"straight"`, `"arch"`, `"diagonal-up"`, `"diagonal-down"`), a wide elbow band and sets of three colours need only `sleeveStripes` and `hemStripes`, and `sleeveNumbers`, `sleeveLeft`, `sleeveRight` and `patch` put numbers and patches on the arms and chest. The options, their values and every example are on one page: [cuffs, diagonal text and wide arm bands](../cuffs-and-text.md), with [sleeves](../sleeves.md) and [chest badges](../chest.md).

### Numbers and names that read

The number's colour is the one asked for if it reads on the shirt, and black or white if it does not. Over stripes it gets an outline. The letters are strokes, so there is no `<text>` for a Latin name.

```js
import { contrast, readColour, renderJersey } from "@johnmorrisdotca/senshu-jerseys";

// White number asked for on a white shirt: the drawing writes dark ink.
const svg = renderJersey({ colors: ["#ffffff", "#ffffff"], number: 5, view: "back" });
console.log(svg.includes('stroke="#111111"')); // true
console.log(svg.includes("<text")); // false
console.log(contrast(readColour("#000000"), readColour("#ffffff"))); // 21
```

### Put your own crest on the chest

`crest` is any SVG document as text, shown as an image (so it runs no script and loads nothing), or an emblem's id if you plug in a renderer such as [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) with `useEmblems`.

```js
import { renderJersey, useEmblems } from "@johnmorrisdotca/senshu-jerseys";

const crest = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#f4f0e4"/></svg>`;
console.log(renderJersey({ cut: "soccer", crest }).includes("<image")); // true

// With dougu-sports: useEmblems(renderEmblem), then crest: "crest:shield".
useEmblems((id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>${id}</title></svg>`);
console.log(renderJersey({ cut: "soccer", crest: "crest:shield" }).includes("<image")); // true
useEmblems(undefined);
```

### Presets: a team's colours and stripes

A preset holds a team's colours, stripe layout, yoke, collar and number colours for one era, and the matching pants, socks and helmet where they are known. It never draws a crest, a logo, a monogram, a wordmark or a sponsor's mark. Load a league, then use a preset by its id.

```js
import { renderJersey, usePresets, presetOptions } from "@johnmorrisdotca/senshu-jerseys";
import { MLB } from "@johnmorrisdotca/senshu-jerseys/presets/mlb";

usePresets(MLB);
const options = presetOptions("mlb:yankees-1929-home");
const svg = renderJersey({ ...options, number: 3, name: "Ruth", view: "both" });

console.log(options.pattern); // pinstripes
console.log(svg.startsWith("<svg")); // true
console.log(MLB.some((p) => p.team === "Houston Astros")); // true
```

### Officials: referees, linesmen and umpires

The officials' shirts are presets (`ref:nhl-modern-referee`, `ref:soccer-yellow`, `ref:mlb-umpire-navy`) built from options of their own: `armbands` (a colour, a width and a place on the upper arm), `pocket`, `badge` (a plain spot, never a federation's mark), `protector`, the `zip` and `point` collars, and `collarColor: 3`. [docs/officials.md](../officials.md) lists them with their sources.

```js
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

// A referee: striped, a black zip collar, orange armbands. The linesman is the same without them.
const striped = { cut: "hockey", colors: ["#ffffff", "#101010", "#f58220"], pattern: "stripes", repeat: [5, 0, 10, 1, 5, 0], sleeveStripes: 0, hemStripes: 0, collar: "zip" };
const referee = renderJersey({ ...striped, armbands: [2, 12, 30], number: 14, name: "Beaumont", nameArch: "straight", view: "back" });
const linesman = renderJersey({ ...striped, number: 14, name: "Beaumont", nameArch: "straight", view: "back" });
// A soccer referee: a chest pocket with a plain shield for the badge spot.
const soccer = renderJersey({ cut: "soccer", colors: ["#f7e017", "#111111"], pocket: true, badge: "shield", cuffs: [7, 1] });

console.log(referee.length > linesman.length); // true
console.log(soccer.startsWith("<svg")); // true
```

### A whole uniform

`kit: true` draws the pants or shorts, the socks and the helmet (or the cap) under the jersey, from `pants`, `pantsTrim`, `pantsBands`, `socks`, `socksTrim`, `socksBands` and `helmet`. A preset holds them where they are known. `renderKit` is the same call by name.

```js
import { renderJersey, renderKit } from "@johnmorrisdotca/senshu-jerseys";

const set = { cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], pants: "#192168", pantsBands: [4, 2, 3, 1], socks: "#af1e2d", socksBands: [20, 0, 5, 1, 3, 2, 5, 1], helmet: "#192168" };
console.log(renderJersey({ ...set, kit: true }) === renderKit(set)); // true
```

### Turn a jersey

`jerseyFrame` is the jersey at one angle: 0 is the front, 90 an edge where the cloth's thickness shows, 180 the back. `bindTurn` makes a container turn.

```js
import { jerseyFrame } from "@johnmorrisdotca/senshu-jerseys/turn";

const frames = [0, 45, 90, 135, 180].map((yaw) => jerseyFrame({ cut: "hockey", number: 9, name: "Gray", yaw }));
console.log(frames.length); // 5
console.log(frames[2].includes('data-yaw="90"')); // true
```

```js no-run
import { bindTurn } from "@johnmorrisdotca/senshu-jerseys/turn";

const turn = bindTurn(document.querySelector("#shirt"), { cut: "hockey", number: 9, name: "Gray" }, { autoPlay: false });
turn.play(); // or turn.pause(), turn.togglePlay(), turn.setYaw(180)
turn.setDirection("clockwise"); // seen from above: the other way (the default, `"counterclockwise"`, swings the front to the viewer's right)
turn.setSpeed(80); // degrees a second while it turns by itself (40 by default), changed at once
```

See [turning](../turning.md) for the pointer, the keys, the direction and `prefers-reduced-motion`, and for `volume: true`, which turns the shirt as a garment with depth (a body, sleeves, a hem) instead of a flat card.

### Read and write options as text

The attributes of the element and the query of the embed page are the same words, read by one function and written by another.

```js
import { attributesFromOptions, embedCode, jerseyFromParams, jerseyToParams, optionsFromAttributes } from "@johnmorrisdotca/senshu-jerseys";

const options = { cut: "rugby", colors: ["#000000", "#ffffff"], number: 8 };
const attributes = attributesFromOptions(options);
console.log(attributes.cut); // rugby
console.log(optionsFromAttributes((name) => attributes[name] ?? null).number); // 8
console.log(jerseyToParams(options).toString().startsWith("cut=rugby")); // true
console.log(jerseyFromParams(new URLSearchParams("cut=rugby&number=8")).cut); // rugby
console.log(embedCode(options, "iframe").includes("embed.html?cut=rugby")); // true
```
