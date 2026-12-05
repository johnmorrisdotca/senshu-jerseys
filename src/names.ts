// The names the package says about itself, in English, Japanese and French: for a drawing's accessible title and for a page that lists the cuts and the patterns.
import type { CutId } from "./cuts.ts";
import type { LanguageId, PatternId } from "./options.ts";

/**
 * Each cut's name in English, Japanese and French.
 *
 * @example
 * ```ts
 * import { CUT_NAMES } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(CUT_NAMES));
 * ```
 */
export const CUT_NAMES: Readonly<Record<CutId, { en: string; ja: string; fr: string }>> = {
  hockey: { en: "Hockey sweater", ja: "アイスホッケーのジャージ", fr: "Chandail de hockey" },
  baseball: { en: "Baseball jersey", ja: "野球のユニフォーム", fr: "Chandail de baseball" },
  basketball: { en: "Basketball jersey", ja: "バスケットボールのユニフォーム", fr: "Maillot de basketball" },
  football: { en: "Football jersey", ja: "アメリカンフットボールのジャージ", fr: "Chandail de football" },
  soccer: { en: "Soccer shirt", ja: "サッカーのユニフォーム", fr: "Maillot de soccer" },
  rugby: { en: "Rugby shirt", ja: "ラグビーのジャージ", fr: "Maillot de rugby" },
  handball: { en: "Handball shirt", ja: "ハンドボールのユニフォーム", fr: "Maillot de handball" },
};

/**
 * Each pattern's name in English, Japanese and French.
 *
 * @example
 * ```ts
 * import { PATTERN_NAMES } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(PATTERN_NAMES).length);
 * ```
 */
export const PATTERN_NAMES: Readonly<Record<PatternId, { en: string; ja: string; fr: string }>> = {
  solid: { en: "Solid", ja: "無地", fr: "Uni" },
  stripes: { en: "Stripes", ja: "縦縞", fr: "Rayures verticales" },
  hoops: { en: "Hoops", ja: "横縞", fr: "Rayures horizontales" },
  halves: { en: "Halves", ja: "左右二分割", fr: "Moitiés" },
  quarters: { en: "Quarters", ja: "四分割", fr: "Quartiers" },
  sash: { en: "Sash", ja: "斜め帯", fr: "Bande diagonale" },
  chevron: { en: "Chevron", ja: "山形", fr: "Chevron" },
  pinstripes: { en: "Pinstripes", ja: "ピンストライプ", fr: "Fines rayures" },
  yoke: { en: "Yoke", ja: "ヨーク切り替え", fr: "Empiècement" },
  "chest-band": { en: "Chest band", ja: "胸の横帯", fr: "Bande sur la poitrine" },
};

/** The words of a title: `{ jersey, number, front, back, both }` in a language. */
export const TITLE_WORDS: Readonly<Record<LanguageId, { number: string; front: string; back: string; both: string; cap: string; helmet: string; banner: string; retired: string; titleBanner: string; womens: string }>> = {
  en: { number: "number", front: "front", back: "back", both: "front and back", cap: "Cap", helmet: "Helmet", banner: "Retired number banner", retired: "retired", titleBanner: "Championship banner", womens: "Women's " },
  ja: { number: "背番号", front: "前", back: "後ろ", both: "前と後ろ", cap: "キャップ", helmet: "ヘルメット", banner: "永久欠番バナー", retired: "永久欠番", titleBanner: "優勝バナー", womens: "女性用" },
  fr: { number: "numéro", front: "devant", back: "dos", both: "devant et dos", cap: "Casquette", helmet: "Casque", banner: "Bannière de numéro retiré", retired: "retiré", titleBanner: "Bannière de championnat", womens: "pour femmes" },
};
