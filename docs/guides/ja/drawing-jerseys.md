---
title: ジャージを描く
section: how-to
order: 14
description: 柄、型、番号、紋章、プリセット、審判、ユニフォーム一式、回転、文字列のオプションです。
---

## 使用例

### ジャージを描く

`cut` はシャツの形、`colors` は `[本体, ふち取り, 2つ目のふち取り, 番号の塗り, 番号の縁]`（または `body`、`trim`、`accent`）、`view` は `front`、`back`、`both` です。

```js
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

const front = renderJersey({ cut: "football", colors: ["#0b6e4f", "#f4f0e4", "#e8b900"], number: 12, sleeveNumbers: true, frontNumber: true });
const back = renderJersey({ cut: "football", colors: ["#0b6e4f", "#f4f0e4", "#e8b900"], number: 12, name: "Larocque", view: "back" });

console.log(front.includes("Football jersey, number 12, front")); // true
console.log(back.includes("Football jersey, number 12, back")); // true
```

### 柄、襟、縞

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

袖、裾、胸の帯は、2つずつ読む数の並びです。描画単位の幅と、色（`0` が本体、`1` がふち取り、`2` が2つ目のふち取り、`3` が番号の塗りで4番目の色）を、端から内側へ順に指定します。`[4, 0, 3, 2, 6, 1, 3, 2]` は、4の間隔、2つ目のふち取りの線、ふち取りの帯、2つ目のふち取りの線です。

```js
import { renderJersey } from "@johnmorrisdotca/senshu-jerseys";

const svg = renderJersey({ cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], sleeveStripes: [4, 0, 3, 2, 6, 1, 3, 2], hemStripes: [4, 0, 3, 2, 6, 1, 3, 2], collar: "lace-up" });

console.log(svg.includes("<title")); // true
```

### メンズとレディースの型

`fit: "womens"`（属性は `fit`）は、どの競技でも体に合わせた型を描きます。身頃が短く、肩と袖が細く、ウエストがしぼれて裾で広がります。`fit: "mens"` が既定で、これまでと変わりません。柄、線、名前、番号、バッジは、平面でも立体でもレディースの輪郭に沿います。`cutSpec(cut, fit)` は寸法の表を返し、`FIT_IDS` は型の一覧です。[メンズとレディースの型](../../fit.md)をご覧ください。

![アイスホッケーのセーターの正面と背面を、メンズとレディースの型で並べた図です。レディースは身頃が短く、肩が細く、ウエストがしぼれています。](../../images/fit-desk-light.webp)

### 袖口、斜めの文字、幅の広い腕の帯

`cuffs` は袖の先を対比する色にします。`frontTextAngle` は胸の文字の流れ（`"straight"`、`"arch"`、`"diagonal-up"`、`"diagonal-down"`）です。幅の広いひじの帯や3色の組み合わせは `sleeveStripes` と `hemStripes` だけで作れ、`sleeveNumbers`、`sleeveLeft`、`sleeveRight`、`patch` は腕と胸に番号やマークを置きます。オプション、値、すべての例は1ページにあります。[袖口、斜めの文字、幅の広い腕の帯](../../cuffs-and-text.md)と、[袖](../../sleeves.md)、[胸のバッジ](../../chest.md)です。

### 読める番号と名前

番号の色は、指定した色がシャツの上で読めればその色、読めなければ黒か白です。縞の上では縁どりをつけます。文字は線で描くので、ラテン文字の名前に `<text>` は使いません。

```js
import { contrast, readColour, renderJersey } from "@johnmorrisdotca/senshu-jerseys";

// White number asked for on a white shirt: the drawing writes dark ink.
const svg = renderJersey({ colors: ["#ffffff", "#ffffff"], number: 5, view: "back" });
console.log(svg.includes('stroke="#111111"')); // true
console.log(svg.includes("<text")); // false
console.log(contrast(readColour("#000000"), readColour("#ffffff"))); // 21
```

### 胸に自分の紋章を置く

`crest` には SVG 文書を文字列で渡します。画像として表示するので、スクリプトは実行されず、何も読み込みません。`useEmblems` で [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) などの描画処理をつなぐと、エンブレムの id も使えます。

```js
import { renderJersey, useEmblems } from "@johnmorrisdotca/senshu-jerseys";

const crest = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#f4f0e4"/></svg>`;
console.log(renderJersey({ cut: "soccer", crest }).includes("<image")); // true

// With dougu-sports: useEmblems(renderEmblem), then crest: "crest:shield".
useEmblems((id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>${id}</title></svg>`);
console.log(renderJersey({ cut: "soccer", crest: "crest:shield" }).includes("<image")); // true
useEmblems(undefined);
```

### プリセット：チームの色と縞

プリセットは、あるチームのある年代の色、縞の配置、ヨーク、襟、番号の色と、分かる場合は合わせるパンツ、靴下、ヘルメットを持っています。紋章、ロゴ、頭文字のマーク、ロゴ文字、スポンサーのマークは描きません。リーグを読み込んでから、id でプリセットを使います。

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

### 審判：レフェリー、ラインズマン、アンパイア

審判のシャツは、専用のオプションで作ったプリセット（`ref:nhl-modern-referee`、`ref:soccer-yellow`、`ref:mlb-umpire-navy`）です。`armbands`（色、幅、上腕の位置）、`pocket`、`badge`（無地の位置で、競技団体のマークは描きません）、`protector`、`zip` と `point` の襟、`collarColor: 3` があります。[docs/officials.md](../../officials.md) に出典つきの一覧があります。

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

### ユニフォーム一式

`kit: true` は、ジャージの下にパンツやショーツ、靴下、ヘルメット（または帽子）を描きます。`pants`、`pantsTrim`、`pantsBands`、`socks`、`socksTrim`、`socksBands`、`helmet` を使います。分かる場合は、プリセットにこれらが入っています。`renderKit` は、同じ呼び出しの別名です。

```js
import { renderJersey, renderKit } from "@johnmorrisdotca/senshu-jerseys";

const set = { cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], pants: "#192168", pantsBands: [4, 2, 3, 1], socks: "#af1e2d", socksBands: [20, 0, 5, 1, 3, 2, 5, 1], helmet: "#192168" };
console.log(renderJersey({ ...set, kit: true }) === renderKit(set)); // true
```

### ジャージを回す

`jerseyFrame` は、ある角度のジャージです。0 は正面、90 は生地の厚みが見える真横、180 は背面です。`bindTurn` は入れ物を回せるようにします。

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

ポインター、キー、向き、`prefers-reduced-motion` については[回転](../../turning.md)をご覧ください。平らな板ではなく、身頃、袖、裾のある厚みのある衣服として回す `volume: true` も、そこにあります。

### オプションを文字列で読み書きする

要素の属性と、埋め込みページのクエリは同じ言葉です。1つの関数で読み、別の関数で書き出します。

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
