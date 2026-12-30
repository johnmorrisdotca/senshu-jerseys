---
title: API、オプション、色とテーマ
section: how-to
order: 17
description: すべての関数とオプションと、スタイルごとの色のつき方です。
---

## API

| 名前 | 働き |
| --- | --- |
| `renderJersey(options)`, `renderKit(options)` | ジャージ（またはユニフォーム一式）を SVG にします。 |
| `titleOf(resolved)` | `language` の言語で、絵につく読み上げ用のタイトル。 |
| `renderCap`, `renderHelmet`, `renderBanner`, `renderTitleBanner` | 帽子、ヘルメット、永久欠番のバナー、優勝ペナントやガーデンフラッグ。 |
| `renderJudogi`, `judogiFrame`, `judogiCheck`, `judogiHeightCm`, `JUDOGI_COLOURS`, `JUDOGI_BELTS`, `JUDOGI_BELT_LABELS`, `JUDOGI_BELT_RGB`, `BELT_PRESETS`, `beltPreset`, `STRIPE_COLOURS`, `roman`, `BELT_KNOTS`, `BELT_TAIL_CM`, `GARMENT_TIES`, `gradeBelt`, `JUDOGI_MODES`, `JUDOGI_VIEWS`, `JUDOGI_SIZES`, `PATCH_STYLES`, `PATCH_COLOURS`, `PATCH_COLOUR_LABELS`, `PATCH_FACTS`, `PATCH_MM`, `PATCH_EDGES`, `ZEKKEN_INKS`, `ZEKKEN_INK_LABELS`, `THREAD_COLOURS`, `THREAD_LABELS`, `THREAD_RGB`, `EMBROIDERY_PLACES`, `NATION_PLACES`, `NATION_STYLES`, `EMBROIDERY_FONTS`, `FONT_STACKS`, `fontToPath`, `LOGO_PLACES`, `MARK_RULES`, `LABEL_COLOURS`, `LABEL_COLOUR_LABELS`, `LABEL_MM`, `BRAND_KANJI`, `BRAND_KANJI_LABELS`, `KARATE_CUTS`, `KARATE_SLEEVES`, `KARATE_SLEEVE_SHARE`, `KARATE_TEXT`, `SLEEVE_PATCH_CM`, `LEG_PATCH_CM`, `DOBOK_CUTS`, `DOBOK_GRADES`, `BJJ_COLOURS`, `BJJ_PRESETS`, `BJJ_ZONES`, `BJJ_ZONE_IDS`, `COLLAR_CM`, `HEM_CLEAR_CM`, `presetPatches`, `PATCH_SHAPES`, `PATCH_ARTS`, `PATCH_TEXT_MAX` | 柔道衣（`karate` で空手衣、`dobok` でテコンドー道着、`bjj` でワッペンつきの柔術衣）。上衣、ズボン、帯、試合用の白か青、回転のコマ、背中のゼッケン類（IJF 式の背番号とゼッケン）、糸の刺繍、規定の場所のメーカーロゴと国のエンブレム、独自の織り認定ラベル、Senshu のブランド表示（襟ラベル、サイズタグ、S のロゴ）、出典つきのサイズとマークの確認があります。[柔道衣](../../judogi.md)。 |
| `shapedCloth`, `clothOutline`, `clothPath`, `PANTS_HEM_CM`, `pantsHemCm` | 好きな形に切った縫いつけワッペンの布と、ズボンの裾をくるぶしからどれだけ上にできるかの範囲：[柔道衣](../../judogi.md)。 |
| `BELT_SYSTEMS`, `BELT_SOURCES`, `beltSystem`, `beltSystemSources` | 柔道、ブラジリアン柔術、テコンドー、空手の帯の制度をデータにしたものです。各段級の色、線、先端の帯、タグ、制度ごとの幅と端の下がり方と、調べたページと日付があります。[武道の帯](../../martial-arts.md)。 |
| `BELT_MODELS`, `BELT_SIZES`, `BELT_SPEC_SOURCES`, `BELT_STITCH_LINES`, `BELT_THICKNESSES`, `BELT_COVERS`, `BELT_END_TAGS`, `BELT_SIZE_TAG_LINE`, `BELT_TAG_NEEDS`, `EMBROIDERY_STITCHINGS`, `KOHAKU`, `MAKER_EMBROIDERY`, `beltWidthsFor`, `beltDefaultWidthCm`, `beltWidthIsReal`, `beltCoversFor`, `beltStitchLinesFor`, `beltThicknessesFor`, `beltThicknessOf`, `beltLengthFor` | メーカーが公開している仕様から分かる、実際の柔道の帯です。色ごとに作られる幅、型ごとのステッチの本数、サイズ番号ごとの長さ、紅白帯の区切り、厚さの区分、端の近くのタグ、メーカーが入れる刺繍があります。[柔道衣](../../judogi.md#belt-specifications)。 |
| `BOX_TYPES`, `BOX_STATES`, `BOX_SIZES`, `BOX_TAKES`, `BOX_MAX_BELT`, `BOX_TEXT_DEFAULT`, `KIRI_WOODS`, `FOLD_LAYERS`, `beltCmOfSize`, `beltSizeForJudogi`, `boxSizeFor`, `boxDims`, `boxInnerCm`, `boxInnerHeight`, `bundleHeight`, `closedBundle`, `openBundle`, `foldedLayersFor`, `BoxFit`, `lidTextLayout` | たたんだ帯と、帯の贈答箱（`mode: "folded"` と `"box"`）。箱の種類、状態、大きさ、どの箱にどの帯が入るか、箱の寸法（高さと幅は中のたたんだ帯で決まります：`boxDims(size, type, { w, t })`、`bundleHeight`）、帯を何重にたたむか、ふたの文字の置き場所があります（[docs/judogi.md](../../judogi.md)）。 |
| `kitMatchup`, `kitClash`, `jerseyLineup`, `formationRows` | 向かい合う2つのキット、色がぶつかるか、シャツの陣形（`overlap` で重ねます）、陣形を表す行。 |
| `useEmblems` | エンブレムの描画処理をつなぎ、`crest` に id を使えるようにします。 |
| `usePresets`, `presetOf`, `presetOptions`, `loadedPresets`, `decode`, `defineLeague` | プリセットを読み込み、探し、プリセットの1行の指定を読み書きします。 |
| `findPresets`, `presetTags`, `presetTagCounts`, `TAGS` (from `/presets`) | 種類、チーム、年代でのプリセット検索、1件の種類、種類ごとの数、種類の一覧：[種類からユニフォームを探す](../../tags.ja.md)。 |
| `embedCode`, `EMBED_KINDS`, `SITE`, `CDN` | ジャージをページに置くためのコード。要素、iframe、モジュール、SVG、データアドレス。 |
| `OPTION_ATTRIBUTES`, `attributesFromOptions`, `optionsFromAttributes`, `jerseyToParams`, `jerseyFromParams` | オプションを、属性やクエリとして扱います。 |
| `JERSEY_OPTIONS`, `JERSEY_OPTION_GROUPS`, `JERSEY_OPTIONS_LEFT_OUT` | ビルダーの設定項目、分類、表示しない項目とその理由です。 |
| `CUT_IDS`, `CUTS`, `COLLAR_IDS`, `SLEEVE_IDS`, `BADGE_IDS`, `PATTERN_IDS`, `TEXT_ANGLE_IDS`, `YOKE_IDS`, `CLOSURE_IDS`, `VIEW_IDS`, `LOOK_IDS`, `ARCH_IDS`, `PATCH_IDS`, `CHEST_KINDS`, `LANGUAGE_IDS` | オプションに使える値の一覧と、各形の寸法。 |
| `CUT_NAMES`, `PATTERN_NAMES` | 英語、日本語、フランス語の名前。 |
| `NATIONAL_COUNTRIES`, `NATIONAL_LAYOUTS`, `NATIONAL_DIRECTIONS`, `NATIONAL_NAMES` | 12の国、8つの国別の配置、斜めの名前が流れる向き（`down`、`up`）、各国が胸に置く言葉：[国別の配置](../../national.md)。 |
| `FIT_IDS`, `cutSpec` | 型（`mens`、`womens`）と、その型の寸法の表：[メンズとレディースの型](../../fit.md)。 |
| `HELMET_KINDS`, `HELMET_MARKS`, `BANNER_SHAPES`, `BANNER_KINDS`, `TITLE_BANNER_KINDS`, `logoHref`, `yearLines` | ヘルメット、そのマーク、バナーの形、天井から下げる型か、竿から吊るす型、優勝ペナントかガーデンフラッグ、呼び出し側のロゴの確認、優勝年の行分け。 |
| `contrast`, `readColour` | 2色のコントラスト比と、文字列から読む色。 |
| `JERSEY_WIDTH`, `JERSEY_HEIGHT`, `jerseyBox`, `VERSION` | 身頃の 200 × 232 の単位、形を描く枠（袖が身頃より外に出る形では少し広くなります）、パッケージのバージョン。 |

### オプション

`cut`、`fit`、`colors` または `body`、`trim`、`accent`、`numberFill`、`numberOutline`、`pattern`、`repeat`、`stripeCount`、`patternSleeves`、`collar`、`sleeve`、`yoke`、`closure`、`raglan`、`piping`、`armStripes`、`sleeveStripes`、`hemStripes`、`sleeveTeeth`、`cuffs`、`armbands`、`pocket`、`badge`、`protector`、`plate`、`chestBand`、`chestY`、`collarColor`、`sleeveColor`、`panels`、`number`、`name`、`nameArch`、`national`、`frontText`、`frontTextAngle`、`frontNumber`、`patch`、`patchStyle`、`sleeveNumbers`、`sleeveLeft`、`sleeveRight`、`chestBadges`、`crest`、`view`、`look`、`size`、`language`、`title`、`description`、`kit`、`pants`、`pantsTrim`、`pantsBands`、`socks`、`socksTrim`、`socksBands`、`helmet` があります。使えない値は既定の値に置き換え、エラーにはしません。`size` はジャージ1着の身頃の幅（ピクセル、既定は200）です。袖が身頃より外に出る形（アメリカンフットボール、ラグビー、サッカー、野球、ハンドボール）は少し広い枠に描くので、文書の幅は `size` より少し広くなります。

## 色とテーマ

`cloth` と `flat` のスタイルは、自分の色を持っています。`line` のスタイルは `currentColor` で描くので、ページの文字色になり、明るい表示と暗い表示に合わせて変わります。カスタム要素の絵は、`part="box"` を持つ開いた shadow root の中にあります。
