[English](element.md) · 日本語

# カスタム要素と埋め込みページ

## `<senshu-jersey>`

`renderJersey` のオプションは、すべて属性で指定できます。描画は open モードのシャドウルートの中に置かれます。

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/senshu-jerseys@1/dist/element-define.js"></script>

<senshu-jersey cut="hockey" colors="#af1e2d,#ffffff,#192168" number="9" name="Beaumont" turnable autoplay speed="30"></senshu-jersey>
```

| 属性 | 用途 |
| --- | --- |
| `cut`、`fit`、`colors`、`body`、`trim`、`accent`、`number-fill`、`number-outline` | 型、フィット、配色。`colors` は色をカンマで区切ります。 |
| `pattern`、`repeat`、`stripe-count`、`pattern-sleeves`、`collar`、`sleeve`、`yoke`、`closure`、`raglan`、`piping` | 生地の柄、襟や袖の形、肩の切り替え、前合わせ、縁飾り。 |
| `sleeve-stripes`、`hem-stripes`、`arm-stripes`、`cuffs`、`chest-band`、`chest-y`、`collar-color`、`sleeve-color`、`panels` | 縞や縁取り。`attributesFromOptions` は、幅がだんだん細くなる縞（`shrink`）を、幅と色の組に展開します。 |
| `sleeve-teeth` | のこぎり歯状の袖を指定する JSON オブジェクト。例は `{"at":58,"colour":2,"count":7,"depth":9}`。 |
| `number`、`name`、`name-arch`、`front-text`、`front-text-angle`、`front-number`、`patch`、`patch-style`、`sleeve-numbers`、`sleeve-left`、`sleeve-right`、`chest-badges`、`national`、`crest` | 名前、背番号、ワッペン、エンブレム。 |
| `armbands`、`pocket`、`badge`、`protector`、`plate` | 審判服の腕章、胸ポケット、バッジの位置、プロテクター、背中の名前と番号の下地。 |
| `view`、`look`、`size`、`language`、`title`、`description` | 表示する面、描き方、大きさ、言語、タイトル、説明。 |
| `kit`、`pants`、`pants-trim`、`pants-bands`、`socks`、`socks-trim`、`socks-bands`、`helmet` | ユニフォーム一式。 |
| `preset` | `usePresets` で読み込んだプリセットの ID。 |
| `turnable` | 読む人が回せます（ドラッグ、矢印キー、Home キー、スペースキー）。 |
| `autoplay`、`speed`、`direction`、`yaw` | 自動回転、速度（既定値は毎秒40度）、向き（既定値は `counterclockwise`）、角度。動きを減らす設定のときは自動で回りません。 |
| `volume`、`pitch` | 厚みのある表示と、見下ろす角度。 |

プリセットの設定に `options` プロパティを重ね、最後に属性を適用します。`chest-band="false"` や `sleeve-numbers="false"` で設定を解除できます。`play()`、`pause()`、`togglePlay()` で回転を操作できます。回転表示中の `autoplay`、`speed`、`direction`、`yaw` の変更はその場で反映されます。要素をページから削除すると、後始末も自動で行われます。

`chest-badges` の SVG に区切り文字（`;` または `|`）が含まれる場合は、パーセントエンコードして `art-uri` に指定します。埋め込みコードを生成する関数は自動で変換します。

```js
import { SENSHU_ATTRIBUTES, SENSHU_TAG } from "@johnmorrisdotca/senshu-jerseys/element";

console.log(SENSHU_TAG); // senshu-jersey
console.log(SENSHU_ATTRIBUTES.includes("turnable")); // true
```

`@johnmorrisdotca/senshu-jerseys/element` はクラスと `defineSenshuJersey(tag)` を公開します。読み込んだだけでは要素は登録されません。`@johnmorrisdotca/senshu-jerseys/define` を読み込むと `senshu-jersey` が登録されます。

## `embed.html`

スクリプトを使えないページ（CMS など）では、デモの `embed.html` を `<iframe>` で表示できます。アドレスに書かれたとおりに描きます。書き方は [iframe のガイド](./guides/ja/embed-in-an-iframe.md)を見てください。アドレスのクエリに、要素の属性を指定します。色の先頭の `#` は省けます。`turn=1` で読む人が回せるようになり、`turn=auto` で自動で回ります。

`embedCode(options, kind)` は `element`、`iframe`、`module`、`svg`、`data` の形式で埋め込み用のコードを生成します。

```js
import { embedCode } from "@johnmorrisdotca/senshu-jerseys";

console.log(embedCode({ cut: "hockey", number: 9 }, "element").includes("<senshu-jersey")); // true
console.log(embedCode({ cut: "hockey", number: 9 }, "data").startsWith("data:image/svg+xml")); // true
```
