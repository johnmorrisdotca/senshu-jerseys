# 種類からユニフォームを探す

[README に戻る](../README.md) · 日本語 · [English](tags.md)

どのプリセットにも、何の種類のユニフォームかを表すタグが付いています。競技、ホームかアウェー、柄や襟の形です。`findPresets` では、種類の名前（「ピンストライプ」「編み上げの襟」「横縞」など）や、チーム名、年代、ホームなどの区分で探せます。日本語、英語、フランス語で使えます。

```js
import { findPresets, PRESETS } from "@johnmorrisdotca/senshu-jerseys/presets";

console.log(findPresets(PRESETS, "ピンストライプ").every((preset) => preset.options.pattern === "pinstripes")); // true
console.log(findPresets(PRESETS, "横縞").every((preset) => preset.options.pattern === "hoops")); // true
console.log(findPresets(PRESETS, "カナダ代表", { tag: "hockey-sweater", limit: 2 }).length); // 2
```

- 探す対象の一覧を最初に渡します。一つのリーグだけを読み込んだページでは、そのリーグの中を探します。
- 種類の名前、読み、別の言い方をそのまま入れると、その種類がすべて見つかります。それ以外の言葉は、チーム名、id、年代、区分から探します。
- `tag` で種類を一つ、または複数指定して絞り込めます。`limit` で件数の上限を決められます。
- タグは、描かれる形に合わせて付けています。襟の指定がないホッケーのユニフォームは、編み上げの襟で描かれるので、そのタグが付きます。「縞模様」には袖や裾のラインも含みます。「横縞」は胴の横縞だけです。
- 赤や白などの区分は、ホームかアウェーか分からないので、どちらのタグも付きません。

柔道衣などの道着はプリセットではないため、タグはありません。
