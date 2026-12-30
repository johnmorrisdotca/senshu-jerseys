---
title: API, options and theming
section: how-to
order: 17
description: Every function and option, and how the styles take colours.
---

## API

| Name | What it does |
| --- | --- |
| `renderJersey(options)`, `renderKit(options)` | A jersey (or the whole uniform) as SVG. |
| `titleOf(resolved)` | The accessible title a drawing gets, in `language`. |
| `renderCap`, `renderHelmet`, `renderBanner`, `renderTitleBanner` | A cap, a helmet, a retired-number banner, a championship pennant or garden flag. |
| `renderJudogi`, `judogiFrame`, `judogiCheck`, `judogiHeightCm`, `JUDOGI_COLOURS`, `JUDOGI_BELTS`, `JUDOGI_BELT_LABELS`, `JUDOGI_BELT_RGB`, `BELT_PRESETS`, `beltPreset`, `STRIPE_COLOURS`, `roman`, `BELT_KNOTS`, `BELT_TAIL_CM`, `GARMENT_TIES`, `gradeBelt`, `JUDOGI_MODES`, `JUDOGI_VIEWS`, `JUDOGI_SIZES`, `PATCH_STYLES`, `PATCH_COLOURS`, `PATCH_COLOUR_LABELS`, `PATCH_FACTS`, `PATCH_MM`, `PATCH_EDGES`, `ZEKKEN_INKS`, `ZEKKEN_INK_LABELS`, `THREAD_COLOURS`, `THREAD_LABELS`, `THREAD_RGB`, `EMBROIDERY_PLACES`, `NATION_PLACES`, `NATION_STYLES`, `EMBROIDERY_FONTS`, `FONT_STACKS`, `fontToPath`, `LOGO_PLACES`, `MARK_RULES`, `LABEL_COLOURS`, `LABEL_COLOUR_LABELS`, `LABEL_MM`, `BRAND_KANJI`, `BRAND_KANJI_LABELS`, `KARATE_CUTS`, `KARATE_SLEEVES`, `KARATE_SLEEVE_SHARE`, `KARATE_TEXT`, `SLEEVE_PATCH_CM`, `LEG_PATCH_CM`, `DOBOK_CUTS`, `DOBOK_GRADES`, `BJJ_COLOURS`, `BJJ_PRESETS`, `BJJ_ZONES`, `BJJ_ZONE_IDS`, `COLLAR_CM`, `HEM_CLEAR_CM`, `presetPatches`, `PATCH_SHAPES`, `PATCH_ARTS`, `PATCH_TEXT_MAX` | A judogi (or, with `karate`, a karate gi, with `dobok`, a taekwondo dobok, and with `bjj`, a jiu-jitsu gi with patches): jacket, trousers and belt, contest white or blue, a turning frame, back patches (the IJF-style back number and the zekken), embroidery in thread, maker's logos and the national emblem in the places the rules name, the package's own woven approval label, the Senshu branding (neck label, size tag, S logo), and the cited size and marks check. [Judogi](../judogi.md). |
| `shapedCloth`, `clothOutline`, `clothPath`, `PANTS_HEM_CM`, `pantsHemCm` | A sewn patch's cloth cut to a shape, and how far above the ankle bone the trousers' hem may stop: [Judogi](../judogi.md). |
| `BELT_SYSTEMS`, `BELT_SOURCES`, `beltSystem`, `beltSystemSources` | The belt systems of judo, Brazilian jiu-jitsu, taekwon-do and karate as data: every grade with its colours, stripes, tip bars and tags, each system's width and the hang of its ends, and the pages each was read from, with the day. [Martial arts belts](../martial-arts.md). |
| `BELT_MODELS`, `BELT_SIZES`, `BELT_SPEC_SOURCES`, `BELT_STITCH_LINES`, `BELT_THICKNESSES`, `BELT_COVERS`, `BELT_END_TAGS`, `BELT_SIZE_TAG_LINE`, `BELT_TAG_NEEDS`, `EMBROIDERY_STITCHINGS`, `KOHAKU`, `MAKER_EMBROIDERY`, `beltWidthsFor`, `beltDefaultWidthCm`, `beltWidthIsReal`, `beltCoversFor`, `beltStitchLinesFor`, `beltThicknessesFor`, `beltThicknessOf`, `beltLengthFor` | What a judo belt really is, from a maker's published specifications: the widths each grade colour is made in, the stitch lines of each model, the lengths by size number, the sections of a kohaku belt, the thickness grades, the tags near an end, and what a maker embroiders. [Judogi](../judogi.md#belt-specifications). |
| `BOX_TYPES`, `BOX_STATES`, `BOX_SIZES`, `BOX_TAKES`, `BOX_MAX_BELT`, `BOX_TEXT_DEFAULT`, `KIRI_WOODS`, `FOLD_LAYERS`, `beltCmOfSize`, `beltSizeForJudogi`, `boxSizeFor`, `boxDims`, `boxInnerCm`, `boxInnerHeight`, `bundleHeight`, `closedBundle`, `openBundle`, `foldedLayersFor`, `BoxFit`, `lidTextLayout` | The folded belt and the belt's gift boxes (`mode: "folded"` and `"box"`): the box kinds, states and sizes, which box takes which belt, a box's figures (its height and width follow the folded belt it holds: `boxDims(size, type, { w, t })`, `bundleHeight`), how many layers a belt is folded in, and where the words go on its lid ([docs/judogi.md](../judogi.md)). |
| `kitMatchup`, `kitClash`, `jerseyLineup`, `formationRows` | Two kits face to face, whether they clash, a formation of shirts (tucked under each other with `overlap`), and the rows a formation means. |
| `useEmblems` | Plug in an emblem renderer so that `crest` can be an id. |
| `usePresets`, `presetOf`, `presetOptions`, `loadedPresets`, `decode`, `defineLeague` | Load presets, find one, and read or write a preset's one-line spec. |
| `findPresets`, `presetTags`, `presetTagCounts`, `TAGS` (from `/presets`) | Presets by kind, team or years, the kinds of one, how many there are of each, and the kinds themselves: [find a uniform by kind](../tags.md). |
| `embedCode`, `EMBED_KINDS`, `SITE`, `CDN` | The text that puts a jersey in a page: element, iframe, module, SVG or data address. |
| `OPTION_ATTRIBUTES`, `attributesFromOptions`, `optionsFromAttributes`, `jerseyToParams`, `jerseyFromParams` | Options as attributes and as a query. |
| `JERSEY_OPTIONS`, `JERSEY_OPTION_GROUPS`, `JERSEY_OPTIONS_LEFT_OUT` | The builder's controls, their sections and the reasons for leaving out some options. |
| `CUT_IDS`, `CUTS`, `COLLAR_IDS`, `SLEEVE_IDS`, `BADGE_IDS`, `PATTERN_IDS`, `TEXT_ANGLE_IDS`, `YOKE_IDS`, `CLOSURE_IDS`, `VIEW_IDS`, `LOOK_IDS`, `ARCH_IDS`, `PATCH_IDS`, `CHEST_KINDS`, `LANGUAGE_IDS` | The lists of what an option may be, and each cut's measures. |
| `CUT_NAMES`, `PATTERN_NAMES` | English, Japanese and French names. |
| `NATIONAL_COUNTRIES`, `NATIONAL_LAYOUTS`, `NATIONAL_DIRECTIONS`, `NATIONAL_NAMES` | The twelve countries, the eight national layouts, the way the diagonal's name runs (`down`, `up`), and the words each country sets on the chest: [national layouts](../national.md). |
| `FIT_IDS`, `cutSpec` | The fits (`mens`, `womens`) and a cut's table in a fit: [men's and women's cuts](../fit.md). |
| `HELMET_KINDS`, `HELMET_MARKS`, `BANNER_SHAPES`, `BANNER_KINDS`, `TITLE_BANNER_KINDS`, `logoHref`, `yearLines` | The helmets, their marks, the banner shapes, the rafter or hanging kind, championship pennant or garden, a check of a caller-supplied logo, and championship years split onto lines. |
| `contrast`, `readColour` | The contrast ratio of two colours, and a colour read from text. |
| `JERSEY_WIDTH`, `JERSEY_HEIGHT`, `jerseyBox`, `VERSION` | The body's 200 by 232 units, the box a cut is drawn in (a little wider than the body for a cut whose sleeves reach past it), and the package's version. |

### Options

`cut`, `fit`, `colors` or `body`, `trim`, `accent`, `numberFill`, `numberOutline`, `pattern`, `repeat`, `stripeCount`, `patternSleeves`, `collar`, `sleeve`, `yoke`, `closure`, `raglan`, `piping`, `armStripes`, `sleeveStripes`, `hemStripes`, `sleeveTeeth`, `cuffs`, `armbands`, `pocket`, `badge`, `protector`, `plate`, `chestBand`, `chestY`, `collarColor`, `sleeveColor`, `panels`, `number`, `name`, `nameArch`, `national`, `frontText`, `frontTextAngle`, `frontNumber`, `patch`, `patchStyle`, `sleeveNumbers`, `sleeveLeft`, `sleeveRight`, `chestBadges`, `crest`, `view`, `look`, `size`, `language`, `title`, `description`, `kit`, `pants`, `pantsTrim`, `pantsBands`, `socks`, `socksTrim`, `socksBands` and `helmet`. A value that is not one of the allowed ones is replaced by the default; nothing throws. `size` is the width of one jersey's body in pixels (200 by default); a cut whose sleeves reach past the body (football, rugby, soccer, baseball and handball) is drawn in a box a little wider, so its document is a little wider than `size`.

## Theming

The `cloth` and `flat` styles carry their own colours. The `line` style is drawn in `currentColor`, so it takes the text colour of the page and follows light and dark mode. The custom element's drawing sits in an open shadow root with a `part="box"`.
