// The kinds of uniform a preset is, for browsing and searching: one vocabulary, and which of it a preset carries, read from its options the way the drawing reads them. Nothing here holds a preset.
import { cutSpec, type CutId } from "./cuts.ts";
import type { Preset } from "./presets/core.ts";

interface TagDefinition {
  readonly id: string;
  readonly en: string;
  readonly ja: string;
  /** `ja` in kana. */
  readonly reading: string;
  readonly fr: string;
  readonly parent?: string;
  readonly search: { readonly en: readonly string[]; readonly ja: readonly string[]; readonly fr: readonly string[] };
}

/**
 * The kinds of uniform, each with its name in English, Japanese and French, the Japanese name in kana, its broader kind if it has one, and the other words that find it.
 *
 * @example
 * ```ts
 * import { TAGS } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * console.log(TAGS.find((tag) => tag.id === "hooped")?.ja);
 * // 横縞
 * ```
 */
export const TAGS = [
  { id: "uniform", en: "Uniform", ja: "ユニフォーム", reading: "ゆにふぉーむ", fr: "Uniforme", search: { en: ["uniforms"], ja: ["ユニホーム"], fr: ["uniformes", "tenue"] } },
  { id: "jersey", en: "Jersey", ja: "ジャージ", reading: "じゃーじ", fr: "Maillot", parent: "uniform", search: { en: ["jerseys", "shirt", "shirts"], ja: ["シャツ"], fr: ["maillots", "chandail", "chandails"] } },
  { id: "hockey-sweater", en: "Hockey sweater", ja: "ホッケーのユニフォーム", reading: "ほっけーのゆにふぉーむ", fr: "Chandail de hockey", parent: "jersey", search: { en: ["hockey", "hockey sweaters", "hockey jersey", "hockey jerseys", "hockey uniform", "hockey uniforms"], ja: ["ホッケー", "アイスホッケー", "ホッケージャージ"], fr: ["chandails de hockey"] } },
  { id: "baseball-jersey", en: "Baseball jersey", ja: "野球のユニフォーム", reading: "やきゅうのゆにふぉーむ", fr: "Chandail de baseball", parent: "jersey", search: { en: ["baseball", "baseball jerseys", "baseball uniform", "baseball uniforms"], ja: ["野球", "やきゅう"], fr: ["chandails de baseball"] } },
  { id: "basketball-jersey", en: "Basketball jersey", ja: "バスケットボールのユニフォーム", reading: "ばすけっとぼーるのゆにふぉーむ", fr: "Maillot de basketball", parent: "jersey", search: { en: ["basketball", "basketball jerseys", "basketball uniform", "basketball uniforms"], ja: ["バスケ", "バスケットボール"], fr: ["maillots de basketball"] } },
  { id: "football-jersey", en: "Football jersey", ja: "アメフトのユニフォーム", reading: "あめふとのゆにふぉーむ", fr: "Chandail de football", parent: "jersey", search: { en: ["football", "american football", "canadian football", "football jerseys", "football uniform", "football uniforms"], ja: ["アメフト", "アメリカンフットボール", "カナディアンフットボール"], fr: ["chandails de football"] } },
  { id: "football-kit", en: "Football kit", ja: "サッカーのユニフォーム", reading: "さっかーのゆにふぉーむ", fr: "Maillot de soccer", parent: "jersey", search: { en: ["soccer", "football kits", "football shirt", "football shirts", "soccer kit", "soccer kits", "soccer jersey", "soccer jerseys", "soccer shirt", "soccer shirts"], ja: ["サッカー"], fr: ["maillots de soccer"] } },
  { id: "rugby-shirt", en: "Rugby shirt", ja: "ラグビーのジャージ", reading: "らぐびーのじゃーじ", fr: "Maillot de rugby", parent: "jersey", search: { en: ["rugby", "rugby shirts", "rugby jersey", "rugby jerseys"], ja: ["ラグビー"], fr: ["maillots de rugby"] } },
  { id: "officials", en: "Officials' shirt", ja: "審判のシャツ", reading: "しんぱんのしゃつ", fr: "Chandail d'officiel", parent: "jersey", search: { en: ["officials", "referee", "referees", "umpire", "umpires"], ja: ["審判", "しんぱん"], fr: ["arbitre", "arbitres"] } },
  { id: "home", en: "Home", ja: "ホーム", reading: "ほーむ", fr: "Domicile", search: { en: ["home uniform", "home jersey"], ja: ["ホーム用"], fr: ["à domicile"] } },
  { id: "away", en: "Away", ja: "アウェー", reading: "あうぇー", fr: "Extérieur", search: { en: ["road", "visitor", "away jersey"], ja: ["アウェイ", "ビジター"], fr: ["à l'extérieur", "visiteur"] } },
  { id: "alternate", en: "Alternate", ja: "サードユニフォーム", reading: "さーどゆにふぉーむ", fr: "Troisième maillot", search: { en: ["alt", "third", "third jersey", "alternate jersey"], ja: ["オルタネート"], fr: ["troisième chandail"] } },
  { id: "striped", en: "Striped", ja: "縞模様", reading: "しまもよう", fr: "Rayé", search: { en: ["stripes", "stripe"], ja: ["ストライプ", "縞"], fr: ["rayures", "rayée"] } },
  { id: "vertical-striped", en: "Vertical stripes", ja: "縦縞", reading: "たてじま", fr: "Rayures verticales", parent: "striped", search: { en: ["vertically striped"], ja: ["縦じま"], fr: ["rayé à la verticale"] } },
  { id: "hooped", en: "Hooped", ja: "横縞", reading: "よこじま", fr: "Cerclé", parent: "striped", search: { en: ["hoop", "hoops"], ja: ["横じま", "ボーダー"], fr: ["cerceaux", "cerclée"] } },
  { id: "pinstriped", en: "Pinstriped", ja: "ピンストライプ", reading: "ぴんすとらいぷ", fr: "Fines rayures", parent: "striped", search: { en: ["pinstripes", "pinstripe"], ja: ["細い縦縞"], fr: ["rayures fines"] } },
  { id: "trim-stripes", en: "Sleeve or hem stripes", ja: "袖や裾のライン", reading: "そでやすそのらいん", fr: "Bandes aux manches ou à la taille", parent: "striped", search: { en: ["sleeve stripes", "hem stripes"], ja: ["袖のライン", "裾のライン"], fr: ["bandes aux manches"] } },
  { id: "chest-band", en: "Chest band", ja: "胸の帯", reading: "むねのおび", fr: "Bande à la poitrine", search: { en: ["chest bands", "chest stripe"], ja: ["胸のライン"], fr: ["bande de poitrine"] } },
  { id: "halved", en: "Halved", ja: "左右の色分け", reading: "さゆうのいろわけ", fr: "Mi-parti", search: { en: ["halves"], ja: ["ハーフ"], fr: ["moitiés"] } },
  { id: "quartered", en: "Quartered", ja: "四分割の色分け", reading: "よんぶんかつのいろわけ", fr: "Écartelé", search: { en: ["quarters"], ja: ["四分割"], fr: ["quartiers"] } },
  { id: "sash", en: "Sash", ja: "たすき", reading: "たすき", fr: "Écharpe", search: { en: ["sashes", "diagonal band"], ja: ["斜めの帯", "ななめのおび"], fr: ["bande diagonale"] } },
  { id: "chevron", en: "Chevron", ja: "V字の帯", reading: "ぶいじのおび", fr: "Chevron", search: { en: ["chevrons"], ja: ["シェブロン", "山形"], fr: ["chevrons"] } },
  { id: "yoke", en: "Yoke", ja: "ヨーク", reading: "よーく", fr: "Empiècement", search: { en: ["yokes"], ja: ["肩の切り替え", "かたのきりかえ"], fr: ["empiècement aux épaules"] } },
  { id: "lace-up", en: "Lace-up collar", ja: "編み上げの襟", reading: "あみあげのえり", fr: "Col à lacets", search: { en: ["lace-up", "lace up", "lace up collar", "laces"], ja: ["レースアップ", "紐の襟", "ひものえり"], fr: ["lacets"] } },
  { id: "sleeveless", en: "Sleeveless", ja: "袖なし", reading: "そでなし", fr: "Sans manches", search: { en: ["no sleeves", "tank top"], ja: ["ノースリーブ"], fr: ["camisole"] } },
] as const satisfies readonly TagDefinition[];

type Definition = (typeof TAGS)[number];

/**
 * The id of a kind of uniform.
 *
 * @example
 * ```ts
 * import type { UniformTag } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * const tag: UniformTag = "lace-up";
 * console.log(tag);
 * ```
 */
export type UniformTag = Definition["id"];

const byId: ReadonlyMap<string, Definition> = new Map(TAGS.map((tag) => [tag.id, tag]));

const CUT_TAGS: Partial<Record<CutId, UniformTag>> = { hockey: "hockey-sweater", baseball: "baseball-jersey", basketball: "basketball-jersey", football: "football-jersey", soccer: "football-kit", rugby: "rugby-shirt" };
// Officials of other sports than soccer are drawn in the soccer cut too.
const BASKETBALL_OFFICIALS = /^ref:(nba|wnba|fiba|euroleague|nbl|ncaa-basketball)/;
const WAY_TAGS: Readonly<Record<string, UniformTag>> = { home: "home", away: "away", alt: "alternate", third: "alternate" };

/** Whether stripes as a preset writes them show: a count over none, bands with a colour in them, or shrinking stripes; `standard` is what the cut wears when the preset says nothing. */
function shows(stripes: unknown, standard: number): boolean {
  if (stripes === undefined) return standard > 0;
  if (typeof stripes === "number") return stripes > 0;
  if (Array.isArray(stripes)) return stripes.some((value, i) => i % 2 === 1 && value !== 0);
  return true;
}

/**
 * The kinds a preset is, broader kinds included, in alphabetical order. A collar, sleeves or stripes the preset does not mention are those its cut is drawn with.
 *
 * @param preset - a preset, one of the package's or your own
 * @returns the ids of its kinds, a new array on each call
 * @example
 * ```ts
 * import { presetTags, PRESETS } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * const leafs = PRESETS.find((preset) => preset.id === "nhl:toronto-1967-1970-blue");
 * console.log(leafs && presetTags(leafs).join(" "));
 * // hockey-sweater jersey lace-up striped trim-stripes uniform
 * ```
 */
export function presetTags(preset: Preset): UniformTag[] {
  const o = preset.options;
  const cut = o.cut ?? "soccer";
  const spec = cutSpec(cut, "mens");
  const sleeveless = cut === "basketball" || o.sleeve === "none" || (cut === "baseball" && o.sleeve === undefined && o.closure === "vest");
  const collar = o.collar !== undefined && spec.collars.includes(o.collar) ? o.collar : spec.collar;
  const found = new Set<UniformTag>();
  const add = (tag: UniformTag): void => {
    found.add(tag);
    const definition = byId.get(tag);
    if (definition !== undefined && "parent" in definition) add(definition.parent);
  };
  add("jersey");
  const borrowed = preset.league === "ref" && cut === "soccer" && !preset.id.startsWith("ref:soccer-");
  const sport = !borrowed ? CUT_TAGS[cut] : BASKETBALL_OFFICIALS.test(preset.id) ? "basketball-jersey" : undefined;
  if (sport !== undefined) add(sport);
  if (preset.league === "ref") add("officials");
  const way = WAY_TAGS[preset.way.split(" ")[0] ?? ""];
  if (way !== undefined) add(way);
  if (o.pattern === "stripes") add("vertical-striped");
  if (o.pattern === "hoops") add("hooped");
  if (o.pattern === "pinstripes") add("pinstriped");
  if (o.pattern === "halves") add("halved");
  if (o.pattern === "quarters") add("quartered");
  if (o.pattern === "sash") add("sash");
  if (o.pattern === "chevron") add("chevron");
  if (o.pattern === "chest-band" || o.chestBand !== undefined) add("chest-band");
  if (o.pattern === "yoke" || (o.yoke !== undefined && o.yoke !== "none")) add("yoke");
  if ((!sleeveless && shows(o.sleeveStripes, spec.sleeveStripes)) || shows(o.hemStripes, spec.hemStripes) || shows(o.armStripes, 0)) add("trim-stripes");
  if (collar === "lace-up") add("lace-up");
  if (sleeveless) add("sleeveless");
  return [...found].sort();
}

/**
 * How many of the presets are of each kind, each counted once for a kind.
 *
 * @param presets - the presets to count, such as `PRESETS` or what `findPresets` returned
 * @returns the number for every kind, zero where there is none
 * @example
 * ```ts
 * import { presetTagCounts, PRESETS } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * console.log(presetTagCounts(PRESETS).uniform === PRESETS.length);
 * // true
 * ```
 */
export function presetTagCounts(presets: readonly Preset[]): Record<UniformTag, number> {
  const counts = Object.fromEntries(TAGS.map((tag) => [tag.id, 0])) as Record<UniformTag, number>;
  for (const preset of new Set(presets)) for (const tag of presetTags(preset)) counts[tag] += 1;
  return counts;
}
