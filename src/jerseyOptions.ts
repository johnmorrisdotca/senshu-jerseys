import { COLLAR_IDS, CUT_IDS, FIT_IDS, SLEEVE_IDS } from "./cuts.ts";
import { CUT_NAMES, PATTERN_NAMES } from "./names.ts";
import {
  ARCH_IDS, BADGE_IDS, CLOSURE_IDS, LANGUAGE_IDS, LOOK_IDS, PATCH_IDS, PATTERN_IDS, TEXT_ANGLE_IDS, VIEW_IDS, YOKE_IDS,
  type JerseyOptions,
} from "./options.ts";

/**
 * The sections of the jersey builder, in page order.
 *
 * @example
 * ```ts
 * import { JERSEY_OPTION_GROUPS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JERSEY_OPTION_GROUPS.shirt.ja);
 * ```
 */
export const JERSEY_OPTION_GROUPS = {
  shirt: { en: "Jersey", ja: "ジャージ" },
  colours: { en: "Colours", ja: "色" },
  trim: { en: "Trim", ja: "縁取り" },
  lettering: { en: "Lettering", ja: "文字と番号" },
  kit: { en: "Kit", ja: "ユニフォーム一式" },
  description: { en: "Description", ja: "説明" },
} as const;

type Group = keyof typeof JERSEY_OPTION_GROUPS;
type Labels = Record<string, string>;
type Control =
  | { kind: "text" | "colour"; default?: undefined }
  | { kind: "boolean"; default: boolean }
  | { kind: "number"; range: { min: number; max: number; step: number }; default?: undefined }
  | { kind: "choice"; choices: readonly string[]; default?: string; choiceLabels?: { en: Labels; ja: Labels } };

function row(group: Group, name: keyof JerseyOptions, en: string, ja: string, control: Control, help = ["", ""]) {
  const id = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  return {
    id, group, names: { jersey: name, element: id },
    say: { en: { label: en, help: help[0] }, ja: { label: ja, help: help[1] } },
    ...control,
  };
}

function choice(choices: readonly string[], en: readonly string[], ja: readonly string[], initial?: string): Control {
  const labels = (words: readonly string[]) => Object.fromEntries(choices.map((id, at) => [id, words[at]]));
  return { kind: "choice", choices, choiceLabels: { en: labels(en), ja: labels(ja) }, default: initial };
}

function named(choices: readonly string[], names: Record<string, { en: string; ja: string }>, initial: string) {
  return choice(choices, choices.map((id) => names[id].en), choices.map((id) => names[id].ja), initial);
}

const toggle = (initial = false): Control => ({ kind: "boolean", default: initial });
const range = (min: number, max: number): Control => ({ kind: "number", range: { min, max, step: 1 } });
const colour = { kind: "colour" } as const;
const field = { kind: "text" } as const;
const stripes = { kind: "choice", choices: ["0", "1", "2", "3"] } as const;
const ink = ["Body", "Trim", "Second trim", "Number"];
const inkJa = ["身頃", "縁取り", "2色目の縁取り", "番号"];

/**
 * The jersey builder's controls. Each row names a drawing option and its element attribute.
 * An unset choice lets the cut supply its own value.
 *
 * @example
 * ```ts
 * import { JERSEY_OPTIONS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JERSEY_OPTIONS.map((row) => row.names.jersey));
 * ```
 */
export const JERSEY_OPTIONS = [
  row("shirt", "cut", "Cut", "競技", named(CUT_IDS, CUT_NAMES, "soccer")),
  row("shirt", "view", "View", "向き", choice(VIEW_IDS, ["Front", "Back", "Both"], ["前", "後ろ", "両面"], "front")),
  row("shirt", "look", "Style", "描き方", choice(LOOK_IDS, ["Cloth", "Flat", "Line"], ["布地", "フラット", "線画"], "cloth")),
  row("shirt", "fit", "Fit", "型", choice(FIT_IDS, ["Men's", "Women's"], ["男性用", "女性用"], "mens")),
  row("shirt", "pattern", "Pattern", "柄", named(PATTERN_IDS, PATTERN_NAMES, "solid")),
  row("shirt", "stripeCount", "Vertical stripes", "縦縞の本数", range(2, 24), ["For stripes only.", "縦縞の柄のときだけ使います。"]),
  row("shirt", "patternSleeves", "Pattern on sleeves", "袖にも柄を入れる", toggle(true)),
  row("shirt", "number", "Number", "背番号", field, ["Up to two digits.", "数字は2桁まで。"]),
  row("shirt", "name", "Name", "名前", field),
  row("colours", "colors", "Palette", "配色", choice(
    ["#af1e2d,#ffffff,#192168", "#1f3a8a,#f4f0e4,#d52b1e", "#0b6e4f,#e8b900,#f4f0e4", "#14181c,#f58220,#ffffff", "#6cace4,#ffffff,#1c2c5b"],
    ["Red and navy", "Blue and white", "Green and gold", "Black and orange", "Sky and white"],
    ["赤と紺", "青と白", "緑と金", "黒とオレンジ", "水色と白"],
  ), ["Pick a colour below to change one part.", "下の色を選ぶと、その部分だけ色を変えられます。"]),
  row("colours", "body", "Body", "身頃", colour),
  row("colours", "trim", "Trim", "縁取り", colour),
  row("colours", "accent", "Second trim", "2色目の縁取り", colour),
  row("colours", "numberFill", "Number", "番号", colour),
  row("colours", "numberOutline", "Outline", "番号の縁", colour),
  row("trim", "collar", "Collar", "襟", choice(COLLAR_IDS,
    ["Crew", "V-neck", "Lace-up", "Polo", "Round", "Wishbone", "Band", "Zip", "Long point"],
    ["クルーネック", "Vネック", "ひも付き", "ポロ襟", "丸首", "ウィッシュボーン", "スタンドカラー", "ジップ襟", "ロングポイントカラー"])),
  row("trim", "sleeve", "Sleeves", "袖", choice(SLEEVE_IDS, ["Long", "Elbow", "Short", "None"], ["長袖", "五分袖", "半袖", "袖なし"])),
  row("trim", "closure", "Baseball front", "前立て（野球）", choice(CLOSURE_IDS, ["Buttons", "Pullover", "Vest"], ["ボタン", "プルオーバー", "ベスト"], "button")),
  row("trim", "yoke", "Yoke", "ヨーク", choice(YOKE_IDS, ["None", "Curved", "Square", "Pointed", "Full arm"], ["なし", "曲線", "直線", "尖った形", "袖まで全面"], "none")),
  row("trim", "collarColor", "Collar colour", "襟の色", choice(["0", "1", "2", "3"], ink, inkJa, "1")),
  row("trim", "sleeveColor", "Sleeve colour", "袖の色", choice(["0", "1", "2"], ink, inkJa)),
  row("trim", "panels", "Panels", "切り替え部分", choice(["0", "1", "2"], ink, inkJa, "1")),
  row("trim", "raglan", "Raglan sleeves", "ラグラン袖", toggle()),
  row("trim", "piping", "Piping", "パイピング", toggle()),
  row("trim", "sleeveStripes", "Sleeve stripes", "袖のライン", stripes),
  row("trim", "hemStripes", "Hem stripes", "裾のライン", stripes),
  row("trim", "chestBand", "Chest band", "胸の横帯", toggle()),
  row("trim", "chestY", "Band position", "横帯の位置", range(40, 190)),
  row("trim", "cuffs", "Cuff length", "袖口の長さ", range(3, 48)),
  row("trim", "armbands", "Armbands", "腕章", choice(["1", "2", "3"], ink.slice(1), inkJa.slice(1))),
  row("trim", "pocket", "Chest pocket", "胸ポケット", toggle()),
  row("trim", "badge", "Badge spot", "バッジの位置", choice(BADGE_IDS, ["Round", "Shield", "Square"], ["丸", "盾型", "四角"])),
  row("trim", "protector", "Chest protector", "プロテクター", toggle()),
  row("lettering", "nameArch", "Name shape", "名前の形", choice(ARCH_IDS, ["Arched", "Straight"], ["アーチ", "直線"], "arched")),
  row("lettering", "plate", "Back plate", "背中の文字の背景", toggle()),
  row("lettering", "frontText", "Chest text", "胸の文字", field),
  row("lettering", "frontTextAngle", "Text shape", "文字の形", choice(TEXT_ANGLE_IDS,
    ["Straight", "Arched", "Diagonal up", "Diagonal down"], ["まっすぐ", "アーチ", "右上がり", "右下がり"])),
  row("lettering", "frontNumber", "Front number", "胸の番号", toggle()),
  row("lettering", "sleeveNumbers", "Sleeve numbers", "袖の番号", choice(["both", "left", "right"],
    ["Both", "Wearer's left", "Wearer's right"], ["両袖", "着用者の左", "着用者の右"])),
  row("lettering", "patch", "Captain's patch", "キャプテンマーク", { kind: "choice", choices: PATCH_IDS.filter(Boolean) }),
  row("lettering", "patchStyle", "Patch style", "キャプテンマークの形", choice(["letter", "disc"], ["Letter", "Disc"], ["文字", "丸型"], "letter")),
  row("kit", "kit", "Whole uniform", "ユニフォーム一式", toggle()),
  row("kit", "pants", "Pants", "パンツ", colour),
  row("kit", "pantsTrim", "Pants trim", "パンツの縁取り", colour),
  row("kit", "socks", "Socks", "靴下", colour),
  row("kit", "socksTrim", "Socks trim", "靴下の縁取り", colour),
  row("kit", "helmet", "Helmet", "ヘルメット", colour),
  row("description", "language", "Drawing language", "図の言語", choice(LANGUAGE_IDS, ["English", "Japanese", "French"], ["英語", "日本語", "フランス語"], "en")),
  row("description", "title", "Title", "タイトル", field),
  row("description", "description", "Description", "説明", field),
] as const;

/**
 * Options that need more than a single control or belong to the host page.
 *
 * @example
 * ```ts
 * import { JERSEY_OPTIONS_LEFT_OUT } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JERSEY_OPTIONS_LEFT_OUT["jersey.crest"]);
 * ```
 */
export const JERSEY_OPTIONS_LEFT_OUT: Readonly<Record<string, string>> = {
  "jersey.repeat": "A repeat needs a list of band widths and colours.",
  "jersey.armStripes": "Each stripe needs a width and a colour.",
  "jersey.sleeveTeeth": "The edge needs a position, colour, count, depth and direction.",
  "jersey.national": "A layout combines a country, a design and optional text.",
  "jersey.chestBadges": "Each of up to four badges needs its own design and position.",
  "jersey.sleeveLeft": "A sleeve needs separate number and patch settings.",
  "jersey.sleeveRight": "A sleeve needs separate number and patch settings.",
  "jersey.crest": "Artwork can contain a whole SVG document and is too large for a shared link.",
  "jersey.size": "The frame sets its own drawing size and scales it to fit the host.",
  "jersey.pantsBands": "Each band needs a width and a colour.",
  "jersey.socksBands": "Each band needs a width and a colour.",
  "element.preset": "A preset needs a separate league import. The builder writes the colours directly.",
  "element.turnable": "The SVG and data address show a still drawing.",
  "element.autoplay": "Only a turning element or frame can play.",
  "element.speed": "Speed applies only to a turning jersey.",
  "element.direction": "Direction applies only to a turning jersey.",
  "element.yaw": "The builder shows the front, back or both faces of a still jersey.",
  "element.volume": "The drawing and the frame must show the same flat view.",
  "element.pitch": "Pitch applies only to a jersey drawn in volume.",
};
