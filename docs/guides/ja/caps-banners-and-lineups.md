---
title: 帽子、バナー、選手の並び
section: how-to
order: 15
description: 帽子、ヘルメット、永久欠番のバナー、柔道衣、2つのキット、選手の並びです。
---

## 帽子、ヘルメット、永久欠番のバナー

![カナダ、アメリカ、日本の色で CAN、USA、JPN の文字を入れた帽子6個を、正面と横から内野の上に並べた図です。その下の芝の上には、番号か星をつけた、右向きと左向きのアメリカンフットボール、アイスホッケー、打者用のヘルメットがあります。](../../images/caps-desk-light.webp)

![紫色の背景に優勝バナーが6枚並んでいます。STANLEY CUP CHAMPIONS、SENSHU CHAMPIONS、STANLEY CUP CHAMPIONS の文字と年が入った、竿から下げるペナント3枚と、星の列、都市名、クラブ名、CUP、LEAGUE、SHIELD の CHAMPIONS と年が入ったガーデンフラッグ3枚です。](../../images/titles-desk-light.webp)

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

柔道衣（上衣、ズボン、帯）は専用の絵で、それぞれが厚みのある衣服として回ります。左を右の上に重ねたステッチ入りの襟、落ちた肩から下がる袖、刺し子のある裾部分、腰で2本の脚に分かれるズボンがあります。デザイナーのデモは、すべての選択をアドレスに残します。帯と線、マーク、刺繍用の自分のフォントファイル（残すのは名前だけです）、肩の国名の文字、ズボンの裾です。[柔道衣](../../judogi.md)。

```js
import { JUDOGI_COLOURS, judogiCheck, renderJudogi } from "@johnmorrisdotca/senshu-jerseys";
console.log(JUDOGI_COLOURS.join(",")); // white,blue
console.log(judogiCheck({ size: "170" }).ok); // true
console.log(renderJudogi({ colour: "white", mode: "jacket" }).includes("<svg")); // true
```

帽子（3文字まで）とバナーには、自分で指定した文字を入れられます。優勝バナーは、表彰名、都市、クラブ、年を、ジャージの縫いつけ文字ではなく、幅の狭いスポーツ書体（SVG の `<text>`）で組みます。ヘルメット、帽子、バナーが、チームのマークを自分で描くことはありません。下げるバナーや優勝バナーにロゴが出るのは、呼び出し側が渡した場合だけです。トロフィーと指輪は [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) にあります。

## 2つのキットと選手の並び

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

隣り合うシャツは、初めからレールに掛けたシャツのように少し重なります。左のシャツの上に重ねて描き、重なるところにはやわらかい影がつきます。`overlap` はシャツの幅に対する割合で、0 から 0.4 です。

| オプション | 使う場所 | 働き |
| --- | --- | --- |
| `overlap` | `jerseyLineup` | 列の各シャツが、次のシャツの下にどれだけ入るか。既定は 0.15。0 にすると、重ならず離れます。 |
| `overlap` | `kitMatchup` | 同じく、`both` の表示で各チームの背面と正面に使います（片面の表示には重ねるものがありません）。既定は 0.15。 |
| `overlap` | `renderJersey` | 同じく、`view: "both"` に使います。既定は 0 で、指定しなければ2枚は並んで表示されます。 |

```js
import { jerseyLineup, renderJersey } from "@johnmorrisdotca/senshu-jerseys";

const players = Array.from({ length: 11 }, (_, i) => ({ number: i + 1 }));
const apart = jerseyLineup(players, { rows: [5, 6], overlap: 0 });
const tucked = jerseyLineup(players, { rows: [5, 6], overlap: 0.25 });
console.log(apart.includes("<filter")); // false
console.log(tucked.includes("<filter")); // true
console.log(renderJersey({ view: "both", overlap: 0.2 }).includes("<filter")); // true
```

くわしくは [docs/overlap.md](../../overlap.md) にあります。
