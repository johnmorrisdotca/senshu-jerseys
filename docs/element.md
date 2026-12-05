[日本語](element.ja.md) · English

# The element and the embed page

## `<senshu-jersey>`

Every option of `renderJersey` is an attribute. The drawing is in an open shadow root.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/senshu-jerseys@1/dist/element-define.js"></script>

<senshu-jersey cut="hockey" colors="#af1e2d,#ffffff,#192168" number="9" name="Beaumont" turnable autoplay speed="30"></senshu-jersey>
```

| Attribute | Meaning |
| --- | --- |
| `cut`, `fit`, `colors`, `body`, `trim`, `accent`, `number-fill`, `number-outline` | The shirt, its [fit](./fit.md) and its colours. Separate the colours in `colors` with commas. |
| `pattern`, `repeat`, `stripe-count`, `pattern-sleeves`, `collar`, `sleeve`, `yoke`, `closure`, `raglan`, `piping` | What it carries. |
| `sleeve-stripes`, `hem-stripes`, `arm-stripes`, `cuffs`, `chest-band`, `chest-y`, `collar-color`, `sleeve-color`, `panels` | Bands and trim. `attributesFromOptions` expands shrinking bands to width and colour pairs. |
| `sleeve-teeth` | A JSON object for [sawtooth sleeves](./hockey-patterns.md), such as `{"at":58,"colour":2,"count":7,"depth":9}`. |
| `number`, `name`, `name-arch`, `front-text`, `front-text-angle`, `front-number`, `patch`, `patch-style`, `sleeve-numbers`, `sleeve-left`, `sleeve-right`, `chest-badges`, `national`, `crest` | Lettering, badges and emblems. See [sleeves](./sleeves.md), [chest badges](./chest.md) and [national layouts](./national.md). |
| `armbands`, `pocket`, `badge`, `protector`, `plate` | [Officials' shirts](./officials.md). |
| `view`, `look`, `size`, `language`, `title`, `description` | How it is drawn. |
| `kit`, `pants`, `pants-trim`, `pants-bands`, `socks`, `socks-trim`, `socks-bands`, `helmet` | The whole uniform. |
| `preset` | The id of a preset loaded with `usePresets`. |
| `turnable` | The reader can turn it (drag, arrow keys, Home, Space). |
| `autoplay`, `speed`, `direction`, `yaw` | Automatic turning, degrees per second (40 by default), direction (`counterclockwise` by default) and angle. Automatic turning respects `prefers-reduced-motion`. |
| `volume`, `pitch` | [Turn with depth](./turning.md#volume-the-shirt-as-a-garment) and set the camera's downward angle. |

The element starts with the preset's options, applies the `options` property and then applies its attributes. Write `chest-band="false"` or `sleeve-numbers="false"` to clear those options. `play()`, `pause()` and `togglePlay()` control the turn. Changing `autoplay`, `speed`, `direction` or `yaw` applies to an active turn. The element cleans up when it is removed from the page.

In `chest-badges`, use `art-uri` with percent-encoded SVG artwork when it contains either delimiter (`;` or `|`). The embed helpers encode these automatically.

```js
import { SENSHU_ATTRIBUTES, SENSHU_TAG } from "@johnmorrisdotca/senshu-jerseys/element";

console.log(SENSHU_TAG); // senshu-jersey
console.log(SENSHU_ATTRIBUTES.includes("turnable")); // true
```

`@johnmorrisdotca/senshu-jerseys/element` exports the class and `defineSenshuJersey(tag)`; importing it registers nothing. `@johnmorrisdotca/senshu-jerseys/define` registers `senshu-jersey`.

## `embed.html`

For a CMS that cannot run script: an `<iframe>` of the demo's `embed.html` that draws what its address says.

```html
<iframe src="https://johnmorrisdotca.github.io/senshu-jerseys/embed.html?cut=hockey&colors=af1e2d,ffffff,192168&number=9&view=both" title="Hockey sweater" style="width:100%;max-width:420px;aspect-ratio:420 / 232;border:0"></iframe>
```

The query is the element's attributes (colours may leave out the `#`). `turn=1` lets the reader turn it and `turn=auto` turns it by itself. `embedCode(options, kind)` writes the snippet for a set of options in any of five ways: `element`, `iframe`, `module`, `svg` and `data`.

```js
import { embedCode } from "@johnmorrisdotca/senshu-jerseys";

console.log(embedCode({ cut: "hockey", number: 9 }, "element").includes("<senshu-jersey")); // true
console.log(embedCode({ cut: "hockey", number: 9 }, "data").startsWith("data:image/svg+xml")); // true
```
