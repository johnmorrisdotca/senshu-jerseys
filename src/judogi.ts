// Original judogi drawings: jacket (uwagi), trousers (zubon) and belt (obi). Contest white or blue, rank-belt
// colours, named IJF sizes, product pieces or a worn suit. No maker, federation or sponsor marks. Sizes and
// positions cite the IJF Judogi Rules (09 03 2022) as facts; that document's pictures and wording are not copied.

import { BELT_COVERS, BELT_STITCH_LINES, BELT_THICKNESSES, beltThicknessesFor, beltWidthIsReal, beltDefaultWidthCm, type BeltCover, type BeltStitchLines, type BeltThickness } from "./beltSpecs.ts";
import { BOX_STATES, BOX_TEXT_DEFAULT, BOX_TYPES, KIRI_WOODS, beltCmOfSize, boxSizeFor, sceneOf, solidBounds, type BoxSize, type BoxState, type BoxType, type KiriWood } from "./beltBox.ts";
import { solidFace } from "./beltBoxFace.ts";
import { hashOf, type Rgb } from "./colour.ts";
import { beltFace, beltPaint, foldedPanels, kohakuSection } from "./judogiBelt.ts";
import { toneOf, type BeltPaint, type Face, type GiInk, type Mark } from "./judogiCloth.ts";
import { collarPiece } from "./judogiCollar.ts";
import { BACK_COLLAR_FOOT, BELT_TOP, beltRound, collarDesc, jacketDesc, jacketFace, LAPEL_BAND } from "./judogiJacket.ts";
import type { JudogiBranding } from "./judogiBrand.ts";
import { buildMarks, layoutMarks, markNotes, readMarks, type JudogiEmblem, type JudogiNation, type JudogiEmbroidery, type JudogiLabel, type JudogiLogo, type MarkRules, type MarkSet } from "./judogiMarks.ts";
import { backPatch, patchNotes, readPatch, type JudogiBackPatch, type PatchSpec } from "./judogiPatch.ts";
import { PANTS_HEM_CM, pantsDesc, pantsFace, pantsHemCm } from "./judogiPants.ts";
import { STRAP_T, STRIP_MARGIN, UNITS_PER_CM, strapDesc, strapFace, strapWidth, type StrapDesc } from "./judogiStrap.ts";
import { endTagsMark, readEndTags, type JudogiEndTags, type ReadEndTags } from "./judogiEndTags.ts";
import { END_LENGTH, bandsOf, endBlocks, endMark, readStyle, type JudogiBeltStyle, type ReadStyle } from "./judogiStripes.ts";
import { JUDO_CUT, type GiCut } from "./giCut.ts";
import { karateMarks, karateNotes, readKarate, type JudogiKarate, type ReadKarate } from "./karategi.ts";
import { BJJ_HEM_CM, bjjMarks, bjjNotes, readBjj, type JudogiBjj, type ReadBjj } from "./bjjgi.ts";
import { dobokFlag, dobokMarks, dobokNotes, dobokPantsMarks, readDobok, type JudogiDobok, type ReadDobok } from "./dobok.ts";
import { GARMENT_TIES, isJudoTie, readTie, tieReach, wrapsOf, type BeltKnot, type BeltTie } from "./beltTie.ts";
import { LANGUAGE_IDS, type LanguageId } from "./options.ts";
import { n2 } from "./path.ts";
import { wrapSvg } from "./svg.ts";
import { FACE_BOX, pieceMarkup, type Draw } from "./pieceVolume.ts";
import type { VolumeDesc } from "./volume.ts";

/**
 * The colours of a judogi.
 *
 * @example
 * ```ts
 * import { JUDOGI_COLOURS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JUDOGI_COLOURS.length, JUDOGI_COLOURS[0]);
 * ```
 */
export const JUDOGI_COLOURS = ["white", "blue"] as const;
/**
 * The colour of a judogi.
 *
 * @example
 * ```ts
 * import { JUDOGI_COLOURS, type JudogiColour } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: JudogiColour | undefined = JUDOGI_COLOURS[0];
 * console.log(first);
 * ```
 */
export type JudogiColour = (typeof JUDOGI_COLOURS)[number];

/**
 * The belts a judogi can wear: `none` or a colour.
 *
 * @example
 * ```ts
 * import { JUDOGI_BELTS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JUDOGI_BELTS.length, JUDOGI_BELTS[0]);
 * ```
 */
export const JUDOGI_BELTS = ["none", "white", "yellow", "orange", "green", "blue", "brown", "black", "red-white", "red"] as const;
/**
 * A judogi belt: `none` or a colour.
 *
 * @example
 * ```ts
 * import { JUDOGI_BELTS, type JudogiBelt } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: JudogiBelt | undefined = JUDOGI_BELTS[0];
 * console.log(first);
 * ```
 */
export type JudogiBelt = (typeof JUDOGI_BELTS)[number];

/**
 * What a judogi drawing shows: the pieces apart, the suit, the jacket, the trousers, the belt, the belt folded or the belt in its box.
 *
 * @example
 * ```ts
 * import { JUDOGI_MODES } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JUDOGI_MODES.length, JUDOGI_MODES[0]);
 * ```
 */
export const JUDOGI_MODES = ["pieces", "suit", "jacket", "pants", "belt", "folded", "box"] as const;
/**
 * What a judogi drawing shows.
 *
 * @example
 * ```ts
 * import { JUDOGI_MODES, type JudogiMode } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: JudogiMode | undefined = JUDOGI_MODES[0];
 * console.log(first);
 * ```
 */
export type JudogiMode = (typeof JUDOGI_MODES)[number];

/**
 * The views of a judogi: the front, the back, and the cloth laid out flat from each side.
 *
 * @example
 * ```ts
 * import { JUDOGI_VIEWS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JUDOGI_VIEWS.length, JUDOGI_VIEWS[0]);
 * ```
 */
export const JUDOGI_VIEWS = ["front", "back", "flat", "flat-back"] as const;
/**
 * Which side of a judogi to draw.
 *
 * @example
 * ```ts
 * import { JUDOGI_VIEWS, type JudogiView } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: JudogiView | undefined = JUDOGI_VIEWS[0];
 * console.log(first);
 * ```
 */
export type JudogiView = (typeof JUDOGI_VIEWS)[number];

/**
 * Traditional 1–7 and the IJF height sizes in centimetres (150–200, every 5).
 *
 * @example
 * ```ts
 * import { JUDOGI_SIZES } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(JUDOGI_SIZES.length, JUDOGI_SIZES[0]);
 * ```
 */
export const JUDOGI_SIZES = [
  "1", "2", "3", "4", "5", "6", "7",
  "150", "155", "160", "165", "170", "175", "180", "185", "190", "195", "200",
] as const;
/**
 * A judogi size: 1 to 7, or a height in centimetres.
 *
 * @example
 * ```ts
 * import { JUDOGI_SIZES, type JudogiSize } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: JudogiSize | undefined = JUDOGI_SIZES[0];
 * console.log(first);
 * ```
 */
export type JudogiSize = (typeof JUDOGI_SIZES)[number];

/**
 * Each belt colour's name in English, Japanese and French.
 *
 * @example
 * ```ts
 * import { JUDOGI_BELT_LABELS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(JUDOGI_BELT_LABELS).length);
 * ```
 */
export const JUDOGI_BELT_LABELS: Record<Exclude<JudogiBelt, "none">, { en: string; ja: string; fr: string }> = {
  white: { en: "White", ja: "白", fr: "Blanche" },
  yellow: { en: "Yellow", ja: "黄", fr: "Jaune" },
  orange: { en: "Orange", ja: "橙", fr: "Orange" },
  green: { en: "Green", ja: "緑", fr: "Verte" },
  blue: { en: "Blue", ja: "青", fr: "Bleue" },
  brown: { en: "Brown", ja: "茶", fr: "Brune" },
  black: { en: "Black", ja: "黒", fr: "Noire" },
  "red-white": { en: "Red-white", ja: "紅白", fr: "Rouge et blanche" },
  red: { en: "Red", ja: "赤", fr: "Rouge" },
};

/**
 * A judogi: colour, belt, size, mode, view, patches, embroidery, logos and the rest.
 *
 * @example
 * ```ts
 * import { renderJudogi, type JudogiOptions } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const options: JudogiOptions = { colour: "blue", belt: "brown", mode: "suit", view: "back", language: "ja" };
 * console.log(renderJudogi(options).startsWith("<svg"));
 * ```
 */
export interface JudogiOptions {
  colour?: JudogiColour;
  belt?: JudogiBelt;
  size?: JudogiSize;
  mode?: JudogiMode;
  view?: JudogiView;
  language?: LanguageId;
  title?: string;
  /** Width of the drawing in CSS pixels. Default 320. */
  width?: number;
  /** Turn about the vertical axis, degrees: 0 the front, 90 the edge, 180 the back. */
  yaw?: number;
  /** Cloth thickness at the edge, in drawing units (0–28; 12 by default). */
  thickness?: number;
  /** A patch sewn on the back of the jacket: the IJF-style back number or the Japanese zekken. None by default. */
  backPatch?: JudogiBackPatch;
  /** Names and words stitched in the places the rules name (the jacket's hem, its chest, sleeves and shoulders, a belt's ends, the trousers' top), in thread. */
  embroidery?: JudogiEmbroidery[];
  /** The country's letters on the shoulder, stitched or printed as a flat strip, in the IJF's 25 by 5 cm shoulder stripe (`JudogiNation`). */
  nation?: JudogiNation;
  /** The manufacturer's logo: one to a garment, in the rules' spots. Without artwork, a neutral placeholder is drawn. */
  logos?: JudogiLogo[];
  /** The national emblem on the left chest: a flag (SVG text from Hata, say), your own artwork, or a neutral placeholder. */
  emblem?: JudogiEmblem;
  /** The belt's width in centimetres, 3 to 6 drawn (the IJF allows 4 to 5, and `judogiCheck` says when it is outside). By default the grade's own: 4 for the rank colours, 4.75 for black, 5 for red-white and red. */
  beltWidthCm?: number;
  /** The rows of stitching along the belt: 8, 10, 13, 14, 15 or 16 (the counts belts are made with; 10 by default). */
  beltStitchLines?: BeltStitchLines;
  /** How thick the belt is: `standard` (about 5 mm, the IJF's figure), `thick` or `extra-thick` (the cores of the heavier black and kohaku belts), seen at its edges and folds. */
  beltThickness?: BeltThickness;
  /** What covers the belt: plain `cotton` (the default), satin-woven `shusu` or `silk`, the last two with a sheen. */
  beltCover?: BeltCover;
  /** What most belts carry near one end: a woven maker's label with a size tag and a white tag under it, and grade lines (see `JudogiEndTags`); `true` for the usual three on the right end. */
  beltTags?: boolean | JudogiEndTags;
  /** Stripes, a second colour, a tip block, bars or tags on the belt, any number in any arrangement (`BELT_PRESETS` has the common real ones). Nothing by default. */
  beltStyle?: JudogiBeltStyle;
  /**
   * How the belt is tied (`BELT_KNOTS`): `spread`, twice round with the ends parting from the square knot in a V (judo's); `hanging`, twice round with the ends hanging
   * down side by side (a long karate or WT belt); `single`, once round (the ITF's rule). By default the garment's own: spread on a judogi, hanging on a karate gi and a WT
   * dobok, single on an ITF dobok (`GARMENT_TIES`).
   */
  beltKnot?: BeltKnot;
  /** How far the belt's ends hang from the knot, in centimetres, 15 to 55: by default the garment's own, 25 on a judogi (the IJF's 20 to 30), 50 on a karate gi (25 in the kumite and kata cuts), 38 and 40 on a WT and an ITF dobok. */
  beltTailCm?: number;
  /** The package's own woven "Approved Judogi" label on the jacket, the trousers and the belt: `true`, or a colour variant and thread. */
  label?: boolean | JudogiLabel;
  /** The Senshu branding: a woven neck label with a size tag, the brush kanji mark, and the S as the maker's logo, every part swappable. `true` for the defaults. */
  branding?: boolean | JudogiBranding;
  /** Whose limits the check holds marks to: the IJF's (default) or the All Japan Judo Federation's. */
  rules?: MarkRules;
  /**
   * A karate gi instead of a judogi: the same drawing with a lighter, plainer cloth, a narrower lapel, a sleeve cut to the wrist, mid-forearm or the elbow, a training, kumite or kata
   * cut, kanji down the wearer's left chest, a round patch on the left sleeve and left leg, (see `JudogiKarate`). `true` for the defaults. The check then reports the WKF's measures, not the IJF's.
   */
  karate?: boolean | JudogiKarate;
  /**
   * A taekwondo dobok instead of a judogi: the same drawing with a lighter cloth, cut as World Taekwondo's V-neck pullover (`wt`) or as the ITF's jacket that wraps and ties
   * (`itf`), its trim by grade (a black or black-and-red V-neck, or a black band along the ITF jacket's hem), lettering printed across the back and the flag's spot of each
   * cut (see `JudogiDobok`). `true` for the defaults. The check then reports World Taekwondo's or the ITF's facts. A karate gi asked for at the same time wins.
   */
  dobok?: boolean | JudogiDobok;
  /** The trousers' reinforced knee panel (a second layer over each knee, stitched round). `true` by default; `false` leaves it out. On a jiu-jitsu gi it is the longer doubled knee of that gi. */
  knee?: boolean;
  /** How far above the outer ankle bone the trousers' hem stops, in centimetres, 2 to 10: 5 by default, the IJF's limit; 2 is the IBJJF's (`PANTS_HEM_CM`). The check then tests the hem against the rules of the gi it is for. */
  hemAboveAnkleCm?: number;
  /**
   * A Brazilian jiu-jitsu gi instead of a judogi: the same drawing with a shorter, fitted jacket in a pearl weave, a thick stitched collar, knees reinforced, loops on the trousers'
   * waistband and a belt tied as that art ties it, in white, royal blue or black, with patches sewn in named zones (see `JudogiBjj`: none, the `ibjjf` preset that keeps to the
   * IBJJF's authorized locations, the `covered` look, or a list). `true` for the plain gi. The check then reports the IBJJF's Uniform Manual. A karate gi or a dobok asked for at
   * the same time wins.
   */
  bjj?: boolean | JudogiBjj;
  /** The belt's size number as the maker lists it (1 to 8, halves too), which sets the folded belt's length and the box that holds it. By default the one that goes with the judogi's size. */
  beltSize?: number;
  /** The gift box of mode `box`: `kiri` (wood, the default) or `silver` (cardboard); its state (`closed`, `open` with the lid beside it and the belt in it, `empty`); the words on the lid (御帯 by default); the wood's tone; a box size to use instead of the one the belt needs. */
  boxType?: BoxType;
  boxState?: BoxState;
  boxText?: string;
  boxWood?: KiriWood;
  boxSize?: BoxSize;
  /** The shop's paper band round the middle of a folded belt (mode `folded`). Off by default. */
  band?: boolean;
  /**
   * Draw only what `judogiCanvas` reads: each piece's description and the pictures of its faces, with no cell (a turning view's markup is tens of thousands of elements, which a canvas
   * never looks at). Not a drawing to show or to save: put it through `judogiCanvas`, and use the markup without this option where the canvas cannot be made. Off by default.
   */
  bare?: boolean;
}

/** A belt size number for each judogi size, near enough for a default (a size 4 judogi takes about a size 4 belt; the height sizes go by the usual waist). */
const BELT_SIZE_FOR: Record<JudogiSize, number> = {
  "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7,
  "150": 2, "155": 2.5, "160": 3, "165": 3, "170": 3.5, "175": 4, "180": 4.5, "185": 5, "190": 5.5, "195": 6, "200": 6.5,
};

/**
 * The belt size number a judogi size defaults to.
 *
 * @param size - a judogi size
 * @returns the belt size number
 * @example
 * ```ts
 * import { beltSizeForJudogi } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(beltSizeForJudogi("180"));
 * ```
 */
export const beltSizeForJudogi = (size: JudogiSize): number => BELT_SIZE_FOR[size];

/** The belt width asked for, in centimetres, or undefined for the grade's own. */
const readBeltCm = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

/**
 * What `judogiCheck` found: whether the size meets the cited facts, and each fact.
 *
 * @example
 * ```ts
 * import { judogiCheck, type JudogiCheck } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const check: JudogiCheck = judogiCheck({ size: "180" });
 * console.log(check.ok, check.notes.length);
 * ```
 */
export interface JudogiCheck {
  ok: boolean;
  size: JudogiSize;
  heightCm: number;
  notes: { id: string; met: boolean; fact: string }[];
}

/** Contest white is an off-white, never pure white; contest blue is a strong royal blue (as in contest photographs), not navy. */
const WHITE_GI: Rgb = [248, 247, 243];
const BLUE_GI: Rgb = [28, 74, 168];

const HEIGHT_OF: Record<JudogiSize, number> = {
  "1": 150, "2": 160, "3": 170, "4": 175, "5": 180, "6": 190, "7": 200,
  "150": 150, "155": 155, "160": 160, "165": 165, "170": 170, "175": 175,
  "180": 180, "185": 185, "190": 190, "195": 195, "200": 200,
};

const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T =>
  typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : fallback;

/**
 * The height in centimetres a named size stands for.
 *
 * @param size - a size: 1 to 7, or a height in centimetres from 150 to 195
 * @returns the height in centimetres
 * @example
 * ```ts
 * import { judogiHeightCm } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(judogiHeightCm("5"), judogiHeightCm("180"));
 * ```
 */
export function judogiHeightCm(size: JudogiSize): number {
  return HEIGHT_OF[size];
}

/**
 * Whether a named size meets the cited IJF length facts (09 03 2022).
 *
 * @param options - the judogi: its size is the one checked
 * @returns whether every cited length fact is met, with each fact and the height the size stands for
 * @example
 * ```ts
 * import { judogiCheck } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const check = judogiCheck({ size: "180" });
 * console.log(check.ok, check.heightCm);
 * ```
 */
export function judogiCheck(options?: JudogiOptions): JudogiCheck {
  const size = pick(JUDOGI_SIZES, options?.size, "170");
  const h = HEIGHT_OF[size];
  const jacket = Math.round(h * 0.42);
  const sleeve = Math.round(h * 0.32);
  const trouser = Math.round(h * 0.58);
  const patch = readPatch(options?.backPatch);
  const beltCm = readBeltCm(options?.beltWidthCm);
  const karate = readKarate(options?.karate);
  const dobok = karate === undefined ? readDobok(options?.dobok) : undefined;
  const bjj = karate === undefined && dobok === undefined ? readBjj(options?.bjj, options?.colour === "blue" ? "blue" : "white") : undefined;
  // Asked for a hem, the trousers are held to the limit of the gi they are for: the IJF's 5 cm above the ankle bone, the IBJJF's 2 cm.
  const hemCm = pantsHemCm(options?.hemAboveAnkleCm ?? (bjj === undefined ? undefined : BJJ_HEM_CM));
  const hemNotes = options?.hemAboveAnkleCm === undefined ? [] : [bjj === undefined
    ? { id: "trouser-hem", met: hemCm <= PANTS_HEM_CM.ijf, fact: `The distance between the bottom of the trousers and the outer ankle bone (malleolus) must be 5 cm or less (IJF Judogi Rules); drawn ${hemCm} cm.` }
    : { id: "trouser-hem", met: hemCm <= PANTS_HEM_CM.ibjjf, fact: `Gi pants should reach no more than 2 cm above the tibial malleolus (ankle bone) (IBJJF uniform rules, ibjjf.com/uniform); drawn ${hemCm} cm.` }];
  const tie = tieFor(options ?? {}, karate, dobok, bjj);
  const beltHang = tie.tailCm;
  const marked = options === undefined ? undefined : readMarks(withFlag(options, dobok));
  if (dobok !== undefined) {
    const skipped = marked === undefined ? [] : markNotes(marked, layoutMarks(marked, strapWidth(pick(JUDOGI_BELTS, options?.belt, "white"), beltCm), readStyle(dobokBeltStyle(options?.beltStyle, dobok, pick(JUDOGI_BELTS, options?.belt, "white")))).skipped).filter((n) => n.id.startsWith("skipped-"));
    const gi = [...dobokNotes(dobok, pick(JUDOGI_COLOURS, options?.colour, "white") === "white" ? "white" : BLUE_GI), ...(dobok.cut === "itf" ? [itfBeltNote(tie, beltCm ?? beltDefaultWidthCm(pick(JUDOGI_BELTS, options?.belt, "black")))] : [])];
    return { ok: [...gi, ...skipped].every((n) => n.met), size, heightCm: h, notes: [...gi, ...skipped] };
  }
  if (bjj !== undefined) {
    const skipped = marked === undefined ? [] : markNotes(marked, layoutMarks(marked, strapWidth(pick(JUDOGI_BELTS, options?.belt, "white"), beltCm), readStyle(options?.beltStyle)).skipped).filter((n) => n.id.startsWith("skipped-"));
    const gi = [...bjjNotes(bjj, h), ...hemNotes];
    return { ok: [...gi, ...skipped].every((n) => n.met), size, heightCm: h, notes: [...gi, ...skipped] };
  }
  if (karate !== undefined) {
    const skipped = marked === undefined ? [] : markNotes(marked, layoutMarks(marked, strapWidth(pick(JUDOGI_BELTS, options?.belt, "white"), beltCm), readStyle(options?.beltStyle)).skipped).filter((n) => n.id.startsWith("skipped-"));
    const gi = karateNotes(karate, h, pick(JUDOGI_COLOURS, options?.colour, "white"), tie.tailCm);
    return { ok: [...gi, ...skipped].every((n) => n.met), size, heightCm: h, notes: [...gi, ...skipped] };
  }
  const notes = [
    { id: "jacket-cover", met: jacket >= h * 0.38 && jacket <= h * 0.48, fact: "Jacket reaches mid-thigh and covers the buttocks (IJF Judogi Rules, 09 03 2022)." },
    { id: "sleeve-wrist", met: sleeve >= h * 0.28 && sleeve <= h * 0.36, fact: "Sleeves cover the arm and leave about 5 cm to the wrist (IJF Judogi Rules, 09 03 2022)." },
    { id: "lapel", met: true, fact: "Lapel width is 4–5 cm (IJF Judogi Rules, 09 03 2022)." },
    { id: "wrap", met: true, fact: "Jacket wraps left over right (IJF Judogi Rules, 09 03 2022)." },
    { id: "trouser-ankle", met: trouser >= h * 0.52 && trouser <= h * 0.64, fact: "Trousers cover the shin and leave about 5 cm to the ankle (IJF Judogi Rules, 09 03 2022)." },
    { id: "belt-width", met: beltCm === undefined || options?.belt === undefined || options.belt === "none" || beltWidthIsReal(options.belt, beltCm), fact: "A belt is made in the width of its grade: 4.2 cm for white and the rank colours (4.5 cm for an IJF-style white), 4.2, 4.5 or 4.7 cm for black, 4.5 cm for red-white and red (KuSakura belt guide and catalogue, read 2026-10-27); the IJF Judogi Rules (09 03 2022) give a belt's thickness and the hang of its ends, and no width." },
    { id: "belt-ends", met: beltHang >= 20 && beltHang <= 30 && tie.knot === "spread", fact: `Belt hanging ends are 20–30 cm from the central knot, the belt tied twice round (IJF Judogi Rules, 09 03 2022); drawn ${beltHang} cm, ${tie.knot === "spread" ? "parting in a V" : tie.knot === "hanging" ? "hanging side by side" : "tied once round"}.` },
    { id: "contest-colour", met: true, fact: "Contest judogi is white or blue (IJF Judogi Rules, 09 03 2022)." },
    ...(options?.mode === "box" ? [boxFitNote(options)] : []),
    ...hemNotes,
    ...(patch === undefined ? [] : patchNotes(patch)),
    ...(marked === undefined ? [] : markNotes(marked, layoutMarks(marked, strapWidth(pick(JUDOGI_BELTS, options?.belt, "white"), beltCm), readStyle(options?.beltStyle)).skipped)),
  ];
  return { ok: notes.every((n) => n.met), size, heightCm: h, notes };
}

/** The options with the dobok's flag placeholder at its cut's own spot, when the dobok asks for one and no emblem is given. */
function withFlag(o: JudogiOptions, dobok: ReadDobok | undefined): JudogiOptions {
  return dobok === undefined || !dobok.flag || o.emblem !== undefined ? o : { ...o, emblem: dobokFlag(dobok) };
}

/** Whether the belt of this size goes in the box asked for: the maker's wooden box fits a belt of size 6 at most and the silver one 6.5. */
function boxFitNote(o: JudogiOptions): { id: string; met: boolean; fact: string } {
  const type = pick(BOX_TYPES, o.boxType, "kiri");
  const size = readBeltSize(o.beltSize) ?? BELT_SIZE_FOR[pick(JUDOGI_SIZES, o.size, "170")];
  return { id: "belt-box-fit", met: boxSizeFor(size, type) !== undefined, fact: `A ${type === "kiri" ? "wooden (kiri)" : "silver cardboard"} gift box holds a belt of size ${type === "kiri" ? 6 : 6.5} at most (KuSakura gift-box pages, read 2026-10-28); a longer belt does not go in a box.` };
}

/** The belt's style as asked, and for an ITF black belt with a degree (`dobok.dan`) the degree in gold numerals across one end unless the style names one. */
function dobokBeltStyle(style: JudogiBeltStyle | undefined, dobok: ReadDobok | undefined, belt: JudogiBelt): JudogiBeltStyle | undefined {
  if (dobok?.dan === undefined || belt !== "black" || style?.numeral !== undefined) return style;
  return { ...style, numeral: { value: dobok.dan } };
}

/** The ITF's black belt: once round the waist, at most 5 cm wide, the degree in gold Roman numerals across one end (`numeral` on `beltStyle`). */
function itfBeltNote(tie: BeltTie, widthCm: number): { id: string; met: boolean; fact: string } {
  return { id: "dobok-itf-belt", met: wrapsOf(tie) === 1 && widthCm <= 5, fact: `An ITF black belt is "of sufficient length to wrap only one time around the waist", at most 5 cm wide, and shows the degree in gold coloured Roman numerals across one end (ITF Umpire Rules, Appendix 2, Approved Clothing, in force January 1st, 2015); drawn ${wrapsOf(tie) === 1 ? "once" : "twice"} round, ${Math.round(widthCm * 10) / 10} cm wide.` };
}

/** How the belt is tied: what was asked, or the garment's own (a karate gi's or a dobok's long belt). */
function tieFor(o: JudogiOptions, karate: ReadKarate | undefined, dobok: ReadDobok | undefined, bjj?: ReadBjj): BeltTie {
  const own = bjj !== undefined ? GARMENT_TIES.bjj : karate !== undefined ? GARMENT_TIES[karate.cut === "training" ? "karate" : "karate-competition"] : dobok !== undefined ? GARMENT_TIES[dobok.cut === "itf" ? "dobok-itf" : "dobok-wt"] : GARMENT_TIES.judogi;
  return readTie(o.beltKnot, o.beltTailCm, own);
}

/** The belt size asked for, or undefined: 1 to 8 in halves. */
const readBeltSize = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? Math.max(1, Math.min(8, Math.round(v * 2) / 2)) : undefined);

/**
 * A judogi as SVG. Front and back are a garment with volume; flat is the cloth laid out. The library does not read the clock.
 *
 * @param options - the judogi: colour, belt, size, mode, view, patches, embroidery and the rest
 * @returns an SVG document of the judogi
 * @example
 * ```ts
 * import { renderJudogi } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const svg = renderJudogi({ colour: "white", belt: "black", mode: "suit", view: "front" });
 * console.log(svg.startsWith("<svg"));
 * ```
 */
export function renderJudogi(options?: JudogiOptions): string {
  const o = read(options);
  const drawn = compose(o);
  return wrapSvg({
    id: o.uid, x: drawn.x, y: drawn.y, w: drawn.w, h: drawn.h, width: o.width,
    title: o.title, description: o.description, defs: drawn.defs, body: drawn.body, yaw: isFlat(o.view) ? undefined : drawn.yaw,
  });
}

/**
 * The same drawing as `renderJudogi`, including its turn.
 *
 * @param options - the judogi, as for `renderJudogi`, with `yaw` and `thickness`
 * @returns an SVG document of the judogi at that angle
 * @example
 * ```ts
 * import { judogiFrame } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(judogiFrame({ mode: "suit", view: "front", yaw: 30 }).startsWith("<svg"));
 * ```
 */
export function judogiFrame(options?: JudogiOptions): string {
  return renderJudogi(options);
}

interface Ready {
  colour: JudogiColour;
  belt: JudogiBelt;
  size: JudogiSize;
  mode: JudogiMode;
  view: JudogiView;
  language: LanguageId;
  title: string;
  description: string;
  width: number;
  yaw: number;
  thickness: number;
  /** The belt width asked for in centimetres, kept to what can be drawn. */
  beltCm: number | undefined;
  /** What is laid on the belt besides its colour, checked. */
  style: ReadStyle | undefined;
  /** How the belt is tied: the garment's own unless asked; undefined for the judogi's own (a drawing then carries nothing of it). */
  tie: BeltTie | undefined;
  /** The belt's rows of stitching, its thickness in drawing units and its cover. */
  beltRows: BeltStitchLines | undefined;
  beltT: number;
  beltCover: BeltCover;
  endTags: ReadEndTags | undefined;
  cloth: Rgb;
  uid: string;
  karate: ReadKarate | undefined;
  dobok: ReadDobok | undefined;
  bjj: ReadBjj | undefined;
  /** The jacket's cut: the judogi's, the karate gi's or the dobok's. */
  cut: GiCut;
  patch: PatchSpec | undefined;
  marks: MarkSet | undefined;
  beltSize: number;
  boxType: BoxType;
  boxState: BoxState;
  boxText: string;
  boxWood: KiriWood;
  boxSize: BoxSize | undefined;
  band: boolean;
  bare: boolean;
  /** Whether the trousers carry the reinforced knee panel. */
  knee: boolean;
  /** How far above the ankle bone the trousers' hem stops, in centimetres. */
  hem: number;
  /** Whether each end of the belt carries an embroidery of its own (the label and logo then keep the places they have). */
  beltEmb: { left: boolean; right: boolean };
}

interface Sheet {
  defs: string;
  body: string;
  x: number;
  y: number;
  w: number;
  h: number;
  yaw: number;
}

function read(options?: JudogiOptions): Ready {
  const o: JudogiOptions = options !== null && typeof options === "object" ? options : {};
  const colour = pick(JUDOGI_COLOURS, o.colour, "white");
  const belt = pick(JUDOGI_BELTS, o.belt, "white");
  const size = pick(JUDOGI_SIZES, o.size, "170");
  const mode = pick(JUDOGI_MODES, o.mode, "pieces");
  const view = pick(JUDOGI_VIEWS, o.view, "front");
  const language = pick(LANGUAGE_IDS, o.language, "en");
  const width = typeof o.width === "number" && Number.isFinite(o.width) ? Math.max(48, Math.min(2400, o.width)) : 320;
  const yaw = typeof o.yaw === "number" && Number.isFinite(o.yaw) ? o.yaw : 0;
  const thickness = typeof o.thickness === "number" && Number.isFinite(o.thickness) ? Math.max(0, Math.min(28, o.thickness)) : 12;
  const beltAsked = readBeltCm(o.beltWidthCm);
  const beltCm = beltAsked === undefined ? undefined : Math.max(3, Math.min(6, beltAsked));
  const beltRows = (BELT_STITCH_LINES as readonly unknown[]).includes(o.beltStitchLines) ? o.beltStitchLines : undefined;
  // A folded belt or a boxed one lies as it is made: a belt that comes in a thick grade (the kohaku, the black) is shown thick unless a grade is asked for.
  const stiff = (o.mode === "folded" || o.mode === "box") && o.belt !== undefined && beltThicknessesFor(o.belt).includes("thick");
  const beltThickness = pick(BELT_THICKNESSES, o.beltThickness, stiff ? "thick" : "standard");
  const beltCover = pick(BELT_COVERS, o.beltCover, "cotton");
  // Folded, a belt shows its tags on the top layer's tip, as a shop does.
  const beltSize = readBeltSize(o.beltSize) ?? BELT_SIZE_FOR[size];
  const folded = mode === "folded" || mode === "box";
  const tags = readEndTags(o.beltTags, folded ? String(beltSize) : size, folded);
  const endTags = tags !== undefined && folded ? { ...tags, end: 0 as const } : tags;
  const patch = readPatch(o.backPatch);
  const karate = readKarate(o.karate);
  const dobok = karate === undefined ? readDobok(o.dobok) : undefined;
  const style = readStyle(dobokBeltStyle(o.beltStyle, dobok, belt));
  const bjj = karate === undefined && dobok === undefined ? readBjj(o.bjj, colour === "blue" ? "blue" : "white") : undefined;
  const cloth = bjj?.cloth ?? (colour === "blue" ? BLUE_GI : WHITE_GI);
  const spec = readMarks(withFlag(o, dobok));
  const tied = tieFor(o, karate, dobok, bjj);
  const tie = isJudoTie(tied) ? undefined : tied;
  const boxType = pick(BOX_TYPES, o.boxType, "kiri");
  const boxState = pick(BOX_STATES, o.boxState, "closed");
  const boxWood = pick(KIRI_WOODS, o.boxWood, "natural");
  const boxText = typeof o.boxText === "string" ? [...o.boxText.trim()].slice(0, 6).join("") : BOX_TEXT_DEFAULT;
  const boxSize = ([2, 3, 4, 5, 6] as const).find((s) => s === o.boxSize);
  const band = o.band === true;
  const bare = o.bare === true;
  const knee = o.knee !== false;
  const hem = pantsHemCm(o.hemAboveAnkleCm ?? (bjj === undefined ? undefined : BJJ_HEM_CM));
  const solid = mode === "folded" || mode === "box" ? [beltSize, boxType, boxState, boxText, boxWood, boxSize, band] : undefined;
  const uid = `jg${hashOf(JSON.stringify([colour, belt, size, mode, view, language, Math.round(yaw), thickness, beltCm, style, beltRows, beltThickness, beltCover, patch, spec, solid, karate, dobok, bjj, ...(tie === undefined ? [] : [tie]), ...(knee ? [] : ["bare-knee"]), ...(hem === PANTS_HEM_CM.default ? [] : [`hem${hem}`])]))}`;
  const marks = spec === undefined ? undefined : buildMarks(`${uid}k`, spec, cloth, strapWidth(belt, beltCm), style);
  const title = o.title?.trim() || defaultTitle(language, bjj?.colour ?? colour, mode, view, karate !== undefined ? "karate" : dobok !== undefined ? "dobok" : bjj !== undefined ? "bjj" : "judo");
  return {
    colour, belt, size, mode, view, language, title, width, yaw, thickness, beltCm, style, tie, beltRows, beltT: BELT_T[beltThickness], beltCover, endTags, cloth, uid, karate, dobok, bjj, cut: karate?.gi ?? dobok?.gi ?? bjj?.gi ?? JUDO_CUT, patch, marks, beltSize, boxType, boxState, boxText, boxWood, boxSize, band, bare, knee, hem,
    beltEmb: { left: (o.embroidery ?? []).some((e) => e?.place === "belt-end-left"), right: (o.embroidery ?? []).some((e) => e?.place === "belt-end-right") },
    description: karate !== undefined
      ? language === "ja" ? "空手着。上衣、ズボン、帯。メーカーや連盟のマークは描いていません。" : language === "fr" ? "Un karatégi\u00a0: veste, pantalon et ceinture. Aucune marque de fabricant ni de fédération." : "A karate gi: jacket, trousers and belt. No maker or federation marks."
      : dobok !== undefined
        ? language === "ja" ? "テコンドーの道着。上衣、ズボン、帯。メーカーや連盟のマークは描いていません。" : language === "fr" ? "Un dobok de taekwondo\u00a0: veste, pantalon et ceinture. Aucune marque de fabricant ni de fédération." : "A taekwondo dobok: jacket, trousers and belt. No maker or federation marks."
      : bjj !== undefined
        ? language === "ja" ? "ブラジリアン柔術の道着。上衣、ズボン、帯、ワッペン。メーカーや連盟のマークは描いていません。" : language === "fr" ? "Un kimono de jiu-jitsu brésilien\u00a0: veste, pantalon et ceinture, avec écussons cousus. Aucune marque de fabricant ni de fédération." : "A jiu-jitsu gi: jacket, trousers and belt, with sewn patches. No maker or federation marks."
      : language === "ja"
        ? "柔道着。上衣、ズボン、帯。メーカーや連盟のマークは描いていません。"
        : language === "fr"
          ? "Un judogi\u00a0: veste, pantalon et ceinture. Aucune marque de fabricant ni de fédération."
          : "A judogi: jacket, trousers and belt. No maker or federation marks.",
  };
}

function defaultTitle(language: LanguageId, colour: JudogiColour | "black", mode: JudogiMode, view: JudogiView, kind: "judo" | "karate" | "dobok" | "bjj" = "judo"): string {
  if (language === "ja") {
    const c = colour === "blue" ? "青" : colour === "black" ? "黒" : "白";
    const m = { pieces: "上衣とズボン", suit: "着用", jacket: "上衣", pants: "ズボン", belt: "帯", folded: "畳んだ帯", box: "帯の箱" }[mode];
    const v = { front: "前", back: "後ろ", flat: "平置き", "flat-back": "平置き（後ろ）" }[view];
    return `${c}の${{ judo: "柔道着", karate: "空手着", dobok: "テコンドーの道着", bjj: "柔術着" }[kind]}、${m}、${v}`;
  }
  if (language === "fr") {
    const c = colour === "blue" ? "bleu" : colour === "black" ? "noir" : "blanc";
    const m = { pieces: "veste et pantalon", suit: "porté", jacket: "veste", pants: "pantalon", belt: "ceinture", folded: "ceinture pliée", box: "coffret de ceinture" }[mode];
    const v = { front: "devant", back: "dos", flat: "à plat", "flat-back": "à plat, dos" }[view];
    return `${{ judo: "Judogi", karate: "Karatégi", dobok: "Dobok", bjj: "Kimono de jiu-jitsu" }[kind]} ${c}, ${m}, ${v}`;
  }
  const c = colour === "blue" ? "Blue" : colour === "black" ? "Black" : "White";
  const m = { pieces: "jacket and trousers", suit: "suit", jacket: "jacket", pants: "trousers", belt: "belt", folded: "belt folded flat", box: "belt gift box" }[mode];
  return `${c} ${{ judo: "judogi", karate: "karate gi", dobok: "dobok", bjj: "jiu-jitsu gi" }[kind]}, ${m}, ${view}`;
}

function inkOf(o: Ready, part: string, belt?: BeltPaint, marks?: GiInk["marks"]): GiInk {
  return { uid: `${o.uid}${part}`, cloth: o.cloth, ...(belt === undefined ? {} : { belt }), ...(marks === undefined ? {} : { marks }) };
}

/** The strap's thickness for each grade, in drawing units (2.63 to the centimetre): about 5, 6 and 7 mm. */
const BELT_T: Record<BeltThickness, number> = { standard: STRAP_T, thick: 1.6, "extra-thick": 1.85 };

const join = (a: Mark | undefined, b: Mark | undefined): Mark | undefined => (a === undefined ? b : b === undefined ? a : { defs: a.defs + b.defs, body: a.body + b.body });

/** What is sewn on the jacket's faces: the back patch and the marks on either face. */
function jacketMarks(o: Ready): GiInk["marks"] | undefined {
  const patch: Mark | undefined = o.patch === undefined ? undefined : backPatch(`${o.uid}j`, o.patch, BACK_COLLAR_FOOT);
  const own = o.dobok === undefined ? undefined : dobokMarks(o.dobok, toneOf(o.cloth), `${o.uid}D`);
  const bjj = o.bjj === undefined ? undefined : bjjMarks(`${o.uid}B`, o.bjj, o.mode === "suit", o.knee);
  const front = join(join(join(o.marks?.jacket.front, o.karate === undefined ? undefined : karateMarks(`${o.uid}K`, o.karate).jacket), own?.front), bjj?.jacketFront);
  const back = join(join(join(patch, own?.back), bjj?.jacketBack), o.marks?.jacket.back);
  const backInner = o.marks?.jacket.backInner;
  if (front === undefined && back === undefined && backInner === undefined) return undefined;
  return { ...(front === undefined ? {} : { front }), ...(back === undefined ? {} : { back }), ...(backInner === undefined ? {} : { backInner }) };
}

/** What is sewn on the trousers' front. */
function pantsMarks(o: Ready): GiInk["marks"] | undefined {
  const worn = o.mode === "suit";
  const bjj = o.bjj === undefined ? undefined : bjjMarks(`${o.uid}B`, o.bjj, worn, o.knee);
  const own = o.dobok === undefined ? undefined : dobokPantsMarks(o.dobok, o.hem, worn);
  const front = join(join(join(o.karate === undefined ? undefined : karateMarks(`${o.uid}K`, o.karate).pants, own?.front), bjj?.pantsFront), o.marks?.pants.front);
  const back = join(own?.back, bjj?.pantsBack);
  if (front === undefined && back === undefined) return undefined;
  return { ...(front === undefined ? {} : { front }), ...(back === undefined ? {} : { back }) };
}

/** A belt's paint with what is sewn on its ends, and the defs those marks need. */
function paintOf(o: Ready, belt: string, sectionCm?: number): BeltPaint | undefined {
  // A kohaku belt's red and white sections are 12 to 18 cm, longer with the size of the belt (a longer belt for a taller wearer).
  const section = sectionCm ?? 12 + (6 * (HEIGHT_OF[o.size] - 150)) / 50;
  const base = beltPaint(o.uid, belt, section, o.style?.base, o.style?.alternate);
  if (base === undefined) return undefined;
  const bands = bandsOf(o.style);
  const half = strapWidth(belt, o.beltCm) / 2;
  const margin = o.mode === "folded" || o.mode === "box" ? 0.9 : undefined;
  const tagL = endTagsMark(o.endTags, 0, half, o.uid, margin);
  const tagR = endTagsMark(o.endTags, 1, half, o.uid, margin);
  const stripes = { left: endMark(o.style, 0, half) + tagL.body, right: endMark(o.style, 1, half) + tagR.body, half };
  const p: BeltPaint = {
    ...base,
    defs: base.defs + tagL.defs + tagR.defs,
    ...(bands.length === 0 ? {} : { bands }),
    ...(o.beltRows === undefined ? {} : { rows: o.beltRows }),
    ...(o.beltCover === "cotton" ? {} : { cover: o.beltCover }),
    ...(stripes.left === "" && stripes.right === "" ? {} : { stripeEnds: stripes, stripeBlocks: { left: endBlocks(o.style, 0, half, STRIP_MARGIN), right: endBlocks(o.style, 1, half, STRIP_MARGIN) } }),
    ...(o.tie === undefined || margin !== undefined ? {} : { tie: o.tie }),
  };
  const { left, right } = o.marks?.belt ?? {};
  if (left === undefined && right === undefined) return p;
  return { ...p, defs: p.defs + (left?.defs ?? "") + (right?.defs ?? ""), ends: { ...(left === undefined ? {} : { left }), ...(right === undefined ? {} : { right }) } };
}

/** Where each layout puts its pieces, at the jacket's scale: the view box, and the trousers' offset from the jacket. */
const JACKET_BOX = [-30, -2, 260, 216] as const;
const PANTS_BOX = [8, 0, 184, 270] as const;
const BELT_BOX = [16, 6, 168, 124] as const;
/** Where the knot's middle is on the flat drawing of the belt alone (judogiBelt.ts, `beltFace`: its turns at 28, sagging 3, the knot half a belt down). */
const FLAT_KNOT_Y = 28 + 3 + 6;

/** The tie as the strap carries it: nothing for the judogi's own. */
const tieDesc = (o: Ready): Pick<StrapDesc, "knot" | "tail"> => (o.tie === undefined ? {} : { knot: o.tie.knot, tail: o.tie.tailCm });

/** The belt alone's box, grown down to hold ends that hang longer than the judogi's, for a knot whose middle is `knotY` down. */
function beltBox(o: Ready, knotY: number): readonly [number, number, number, number] {
  if (o.tie === undefined) return BELT_BOX;
  const [x, y, w, h] = BELT_BOX;
  return [x, y, w, Math.max(h, knotY + tieReach(o.tie) + 6 - y)];
}

/** The jacket's box, grown down where a tied belt's ends hang below its hem. */
function jacketBox(o: Ready, belted: boolean): readonly [number, number, number, number] {
  if (o.tie === undefined || !belted) return JACKET_BOX;
  const [x, y, w, h] = JACKET_BOX;
  return [x, y, w, Math.max(h, BELT_TOP + 2.5 + 6 + tieReach(o.tie) + 6 - y)];
}

/** Product pictures show the trousers beside the jacket and a little lower; worn, their waistband sits under the belt. */
const PIECES_AT = [206, 28] as const;
const WORN_AT = 102;

/** Each piece wrapped on its own volume; a back view starts half a turn round. A belt is tied on the jacket (the flat view lays it out on its own instead). */
function compose(o: Ready): Sheet {
  if (isFlat(o.view)) return flatSheet(o);
  const yaw = normalYaw(o.yaw + (o.view === "back" ? 180 : 0));
  if (o.mode === "folded" || o.mode === "box") return solidSheet(o, yaw);
  const depth = Math.max(0.2, o.thickness / 12);
  const paint = paintOf(o, o.belt);
  const defs = paint?.defs ?? "";
  const width = strapWidth(o.belt, o.beltCm);
  if (o.mode === "belt") {
    const p = paint ?? (paintOf(o, "white") as BeltPaint);
    // A tied ring seen a little from above: its far half shows its inside, its edges their thickness.
    const ring: StrapDesc = { y: 28, sag: 3, w: width, t: o.beltT, a: 66, b: Math.round(30 * Math.max(0.35, Math.min(1.6, depth)) * 10) / 10, full: 2, side: 0, worn: false, ...tieDesc(o) };
    const belt = volumeOf(`${o.uid}b`, strapDesc(ring, 14), strapFace(p, width, undefined, true), NO_FACE, yaw, drawOf(o));
    return box(p.defs + belt.defs, belt.body, beltBox(o, 28 + 3 + width / 2), yaw);
  }
  const tied = o.mode === "pants" ? undefined : paint;
  const ink = { ...inkOf(o, "j", tied, jacketMarks(o)), beltApart: true as const };
  const body = jacketDesc(depth, tied !== undefined, o.cut);
  // The collar and a tied belt are pieces of their own worn on the jacket: drawn after its body and before the sleeve nearest the eye.
  const jacketVolume: VolumeDesc = { ...body, worn: tied === undefined ? 1 : 2 };
  const jacket = o.mode === "pants" ? undefined : volumeOf(`${o.uid}j`, jacketVolume, jacketFace(ink, "front", o.cut), jacketFace(ink, "back", o.cut), yaw, drawOf(o));
  const tone = toneOf(o.cloth);
  const trim = o.cut.band;
  const collarPaint: BeltPaint = trim === undefined
    ? { fill: tone.fill, edge: tone.seam, stitch: tone.stitch, defs: "", ...(o.marks?.collar === undefined ? {} : { strip: o.marks.collar }) }
    : { fill: trim.fill, edge: trim.edge, stitch: trim.stitch, defs: "", ...(trim.bands === undefined ? {} : { bands: trim.bands }), ...(o.marks?.collar === undefined ? {} : { strip: o.marks.collar }) };
  const collar = jacket === undefined ? undefined : volumeOf(`${o.uid}c`, collarPiece(collarDesc(body, o.cut), body.pitch), strapFace(collarPaint, LAPEL_BAND, o.cut.lapelRows ?? (o.dobok === undefined ? 6 : 2)), NO_FACE, yaw, drawOf(o));
  // A tied belt is a strap of its own over the jacket, so it has thickness and its knot and ends stand off the cloth when it turns.
  const strap = jacket === undefined || tied === undefined ? undefined : volumeOf(`${o.uid}s`, strapDesc({ ...beltRound(depth, width, o.cut), sag: 2.5, w: width, t: o.beltT, worn: true, skirt: body.y.flatMap((y, j) => (y >= BELT_TOP ? [y, body.a[j] as number, body.b[j] as number] : [])), ...tieDesc(o) }, body.pitch), strapFace(tied, width, undefined, true), NO_FACE, yaw, drawOf(o));
  const belted = `${collar?.body ?? ""}${strap?.body ?? ""}${jacket?.tail ?? ""}`;
  const beltDefs = `${collar?.defs ?? ""}${strap?.defs ?? ""}`;
  // Worn, the trousers are gathered at the waist and sit inside the jacket; laid out, they keep their full width.
  const worn = o.mode === "suit";
  const pants = o.mode === "jacket" ? undefined : volumeOf(`${o.uid}p`, pantsDesc(depth * PANTS_DEEP, worn, o.hem), pantsFace(inkOf(o, "p", undefined, pantsMarks(o)), "front", worn, o.knee && o.bjj === undefined && o.karate === undefined && o.dobok === undefined, o.hem), pantsFace(inkOf(o, "p", undefined, pantsMarks(o)), "back", worn, true, o.hem), yaw, drawOf(o));
  if (jacket !== undefined && pants === undefined) return box(defs + jacket.defs + beltDefs, jacket.body + belted, jacketBox(o, tied !== undefined), yaw);
  if (pants !== undefined && jacket === undefined) return box(pants.defs, pants.body, PANTS_BOX, yaw);
  if (jacket === undefined || pants === undefined) return box("", "", JACKET_BOX, yaw);
  if (o.mode === "suit") {
    const [x, y, w] = JACKET_BOX;
    return box(defs + pants.defs + jacket.defs + beltDefs, `<g transform="translate(0 ${WORN_AT})">${pants.body}</g>${jacket.body}${belted}`, [x, y, w, WORN_AT + PANTS_BOX[1] + PANTS_BOX[3] - y], yaw);
  }
  const [px, py] = PIECES_AT;
  return box(defs + jacket.defs + beltDefs + pants.defs, `${jacket.body}${belted}<g transform="translate(${px} ${py})">${pants.body}</g>`, [JACKET_BOX[0], JACKET_BOX[1], px + PANTS_BOX[0] + PANTS_BOX[2] - JACKET_BOX[0], py + PANTS_BOX[3] - JACKET_BOX[1]], yaw);
}

/** The trousers' hips are deeper than judogiPants.ts draws them: ANSUR II has the buttocks 246 mm deep by 346 across the hips (0.71), the drawing's hip block 0.55 to 0.59. */
const PANTS_DEEP = 1.2;

/** The folded belt, or the belt's gift box (with the belt folded in it): one piece of cells, see beltBox.ts. */
function solidSheet(o: Ready, yaw: number, still = false): Sheet {
  const draw: Draw = o.bare ? "bare" : still ? "still" : "all";
  const box = o.mode === "box";
  // A folded belt's red and white sections are laid by its real length: an odd number of them, so that it is red at both ends.
  // (About 16 cm, as in the maker's photographs of a size 4: red for the first stretch of the top layer from the tip, and white to its fold.)
  const section = kohakuSection(beltCmOfSize(o.beltSize), 16);
  const plain = o.belt === "none" && box ? undefined : paintOf(o, o.belt === "none" ? "white" : o.belt, section);
  // Folded, a belt shows its label at the free end, as a shop shows it: what is sewn on a hanging end sits well up from its tip, so it is moved toward the tip until the tip-most of it is
  // a few centimetres from the cut (the label, with its size tag under it). Close up, the rows of stitching are dashed stitches (white thread on a kohaku) and the cloth shows its twill.
  const toTip = (m: Mark | undefined, end: 0 | 1): Mark | undefined => {
    if (m === undefined) return m;
    const placed = (o.marks?.layout.placed ?? []).filter((q) => q.item.target === (end === 0 ? "belt-left" : "belt-right"));
    const reach = Math.max(0, ...placed.map((q) => q.box.x + (Math.abs(Math.cos((q.box.rot * Math.PI) / 180)) * q.box.w + Math.abs(Math.sin((q.box.rot * Math.PI) / 180)) * q.box.h) / 2));
    const shift = Math.max(0, (END_LENGTH[end] as number) - 2 * UNITS_PER_CM - reach);
    return shift === 0 ? m : { ...m, body: `<g transform="translate(${n2(shift)} 0)">${m.body}</g>` };
  };
  const fine = plain === undefined ? undefined : { ...plain, rows: plain.rows ?? 16, fine: { thread: o.belt === "red-white" ? "#ffffff" : o.belt === "white" ? "#cfccc2" : plain.stitch } };
  const sections = fine?.panels === undefined ? undefined : foldedPanels(o.uid, fine.panels.a, fine.panels.b, section);
  const laid: BeltPaint | undefined = fine === undefined || sections === undefined ? fine : { ...fine, stripFill: sections.fill, defs: fine.defs + sections.defs };
  const paint: BeltPaint | undefined = laid?.ends === undefined ? laid : { ...laid, ends: { ...(laid.ends.left === undefined ? {} : { left: toTip(laid.ends.left, 0) as Mark }), ...(laid.ends.right === undefined ? {} : { right: toTip(laid.ends.right, 1) as Mark }) } };
  const widthCm = o.beltCm ?? beltDefaultWidthCm(o.belt === "none" ? "white" : o.belt);
  const { fits, boxSize, ...desc } = sceneOf({
    beltSize: o.beltSize, widthCm, thickCm: o.beltT / UNITS_PER_CM, belt: paint !== undefined, band: !box && o.band, period: 2 * section * UNITS_PER_CM, seed: [...o.uid].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7),
    ...(box ? { box: { type: o.boxType, state: o.boxState, ...(o.boxSize === undefined ? {} : { size: o.boxSize }) } } : {}),
  });
  void fits;
  void boxSize;
  const look = { wood: o.boxWood, text: o.boxText, sizeLabel: String(o.beltSize) };
  const face = solidFace(desc, paint, look, o.uid);
  // The view box holds the scene turned any way and tipped by the whole range the designer allows, so nothing is ever cut off.
  const bound = solidBounds(desc);
  const vol: VolumeDesc = { y: [], a: [], b: [], nt: 0, nf: 0, nh: 0, sl: [], sd: [], pitch: o.mode === "folded" ? FOLDED_PITCH : SOLID_PITCH, piece: true, solid: desc };
  const v = volumeOf(`${o.uid}x`, vol, face, NO_FACE, yaw, draw);
  const w = Math.ceil(2 * bound.radius + 12);
  const top = Math.floor(bound.top - 6);
  const h = Math.ceil(bound.bottom + 6 - top);
  return box_(`${paint?.defs ?? ""}${v.defs}`, v.body, [100 - w / 2, top, w, h], yaw);
}

/** How far the camera looks down on a folded belt or a box, in degrees. */
const SOLID_PITCH = 28;
/** A folded belt is looked at from higher up, as a shop photographs it. */
const FOLDED_PITCH = 44;

/** Whether a view is the cloth laid out with no turn: its front, or its back. */
export const isFlat = (view: JudogiView): boolean => view === "flat" || view === "flat-back";

/** The pieces drawn flat, as their front faces (or their back faces) with no turn: the jacket, the trousers beside it, the belt under the jacket. */
function flatSheet(o: Ready): Sheet {
  const side = o.view === "flat-back" ? "back" : "front";
  // A folded belt and a box are objects, not cloth: their flat views are the same scene, standing still (from the front or the back).
  if (o.mode === "folded" || o.mode === "box") return solidSheet(o, side === "back" ? 180 : 0, true);
  const paint = paintOf(o, o.belt);
  const defs = paint?.defs ?? "";
  const flat = (f: Face): string => `${f.defs}`;
  if (o.mode === "belt") {
    const p = paint ?? (paintOf(o, "white") as BeltPaint);
    const b = beltFace(p, side);
    return box(p.defs + flat(b), b.body, beltBox(o, FLAT_KNOT_Y), 0);
  }
  const tied = o.mode === "suit" || o.mode === "jacket" ? paint : undefined;
  const j = jacketFace(inkOf(o, "j", tied, jacketMarks(o)), side, o.cut);
  const p = pantsFace(inkOf(o, "p", undefined, pantsMarks(o)), side, o.mode === "suit", o.knee && o.bjj === undefined && o.karate === undefined && o.dobok === undefined, o.hem);
  if (o.mode === "jacket") return box(defs + flat(j), j.body, jacketBox(o, tied !== undefined), 0);
  if (o.mode === "pants") return box(flat(p), p.body, PANTS_BOX, 0);
  if (o.mode === "suit") {
    const [x, y, w] = JACKET_BOX;
    return box(defs + flat(j) + flat(p), `<g transform="translate(0 ${WORN_AT})">${p.body}</g>${j.body}`, [x, y, w, WORN_AT + PANTS_BOX[1] + PANTS_BOX[3] - y], 0);
  }
  const [px, py] = PIECES_AT;
  const laid = paint === undefined ? "" : `<g transform="translate(0 ${JACKET_BOX[3] - 6})">${beltFace(paint, side).body}</g>`;
  const extra = paint === undefined ? 0 : beltBox(o, FLAT_KNOT_Y)[3];
  return box(defs + flat(j) + flat(p), `${j.body}${laid}<g transform="translate(${px} ${py})">${p.body}</g>`, [JACKET_BOX[0], JACKET_BOX[1], px + PANTS_BOX[0] + PANTS_BOX[2] - JACKET_BOX[0], Math.max(py + PANTS_BOX[3], JACKET_BOX[3] + extra) - JACKET_BOX[1]], 0);
}

/** The back face of a strap, which draws every cell from its one face. */
const NO_FACE: Face = { defs: "", body: "", clip: [] };

/** What a drawing carries of its cells: all (it turns in the page), or none but what a canvas reads (`bare`). */
const drawOf = (o: Ready): Draw => (o.bare ? "bare" : "all");

/** What opens the group of a piece's per-cell defs (each cell's triangle, its clip and the shades' gradients): the pictures of the faces do not need them, and a canvas leaves them out (`judogiCanvas`). */
const CELLS_OPEN = '<g data-cells="">';

function volumeOf(uid: string, desc: VolumeDesc, front: Face, back: Face, yaw: number, draw: Draw = "all"): { defs: string; body: string; tail: string } {
  const mk = pieceMarkup(desc, uid, `${uid}F`, `${uid}B`, `${uid}Fc`, `${uid}Bc`, yaw, draw);
  const clip = (f: Face): string => f.clip.map((d) => `<path d="${d}"/>`).join("");
  const defs = `${front.defs}${back.defs}<clipPath id="${uid}Fc">${clip(front)}</clipPath><clipPath id="${uid}Bc">${clip(back)}</clipPath><g id="${uid}F" data-face="${FACE_BOX.join(" ")}">${front.body}${front.extra ?? ""}</g><g id="${uid}B" data-face="${FACE_BOX.join(" ")}">${back.body}${back.extra ?? ""}</g>${CELLS_OPEN}${mk.defs}</g>`;
  return { defs, body: mk.body, tail: mk.tail };
}

const box_ = (defs: string, body: string, b: readonly [number, number, number, number], yaw: number): Sheet => box(defs, body, b, yaw);

function box(defs: string, body: string, b: readonly [number, number, number, number], yaw: number): Sheet {
  return { defs, body, x: b[0], y: b[1], w: b[2], h: b[3], yaw };
}

function normalYaw(yaw: unknown): number {
  if (typeof yaw !== "number" || !Number.isFinite(yaw)) return 0;
  const t = ((((yaw + 180) % 360) + 360) % 360) - 180;
  return Object.is(t, -0) ? 0 : t;
}
