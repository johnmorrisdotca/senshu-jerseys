// Sewn cloth marks for the judogi: a patch is a piece of cloth with a turned edge, stitched down, that lies on the garment and turns
// with it. The back patch is the IJF-style back number (a dark name band across the top, the nation's three letters large in the middle, an
// optional band below for a club, dojo or sponsor) or the Japanese domestic zekken (a white cloth, the surname large in its upper two thirds,
// the affiliation small below). Sizes and places are facts of the IJF Judogi Rules (09 03 2022: the back number is fixed horizontally and
// centrally 3 cm below the collar, stitched round its whole edge and crossed into an X or with three straight equidistant lines) and of the
// All Japan Judo Federation's zekken rules as a retailer's chart states them (white cloth 30 to 35 cm across and 25 to 30 cm tall, the surname in the
// upper two thirds and the affiliation in the lower third, in gothic or regular brush script, black for men and vermilion for women, sewn on 5 to
// 10 cm below the back collar and stitched across its diagonals). The rules' pictures and wording are not copied; the lettering is the
// package's own strokes. No federation mark is drawn, and the letters of a federation (IJF) are never printed.

import { blend, clean, graphemes, hashOf, hexOf, lum, readColour, shade, type Rgb } from "./colour.ts";
import { layout, drawRun } from "./text.ts";
import { BELT_TOP } from "./judogiJacket.ts";
import { mapPath, n2 } from "./path.ts";

/** The drawing's scale: units to the centimetre, for a 170 cm size (the jacket is 78 cm long and 200 units across its box). */
export const CM = 2.63;

/**
 * The kinds of back patch: none, the IJF's number or the Japanese zekken.
 *
 * @example
 * ```ts
 * import { PATCH_STYLES } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(PATCH_STYLES.length, PATCH_STYLES[0]);
 * ```
 */
export const PATCH_STYLES = ["none", "ijf", "zekken"] as const;
/**
 * The kind of back patch.
 *
 * @example
 * ```ts
 * import { PATCH_STYLES, type PatchStyle } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: PatchStyle | undefined = PATCH_STYLES[0];
 * console.log(first);
 * ```
 */
export type PatchStyle = (typeof PATCH_STYLES)[number];

/**
 * Band colours of the IJF-style back number: blue is the standard, gold an Olympic champion's and red a world champion's (IJF Judogi Rules, C1.8).
 *
 * @example
 * ```ts
 * import { PATCH_COLOURS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(PATCH_COLOURS.length, PATCH_COLOURS[0]);
 * ```
 */
export const PATCH_COLOURS = ["blue", "gold", "red", "black", "white"] as const;
/**
 * The colour of the band on a back patch.
 *
 * @example
 * ```ts
 * import { PATCH_COLOURS, type PatchColour } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: PatchColour | undefined = PATCH_COLOURS[0];
 * console.log(first);
 * ```
 */
export type PatchColour = (typeof PATCH_COLOURS)[number];

/**
 * Zekken ink: black (men) or vermilion (women), as the All Japan Judo Federation's rule has it.
 *
 * @example
 * ```ts
 * import { ZEKKEN_INKS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(ZEKKEN_INKS.length, ZEKKEN_INKS[0]);
 * ```
 */
export const ZEKKEN_INKS = ["black", "vermilion"] as const;
/**
 * The ink of a zekken.
 *
 * @example
 * ```ts
 * import { ZEKKEN_INKS, type ZekkenInk } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: ZekkenInk | undefined = ZEKKEN_INKS[0];
 * console.log(first);
 * ```
 */
export type ZekkenInk = (typeof ZEKKEN_INKS)[number];

/**
 * Each back-patch colour's name in English, Japanese and French.
 *
 * @example
 * ```ts
 * import { PATCH_COLOUR_LABELS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(PATCH_COLOUR_LABELS));
 * ```
 */
export const PATCH_COLOUR_LABELS: Record<PatchColour, { en: string; ja: string; fr: string }> = {
  blue: { en: "Blue", ja: "青", fr: "Bleu" },
  gold: { en: "Gold", ja: "金", fr: "Or" },
  red: { en: "Red", ja: "赤", fr: "Rouge" },
  black: { en: "Black", ja: "黒", fr: "Noir" },
  white: { en: "White", ja: "白", fr: "Blanc" },
};

/**
 * Each zekken ink's name in English, Japanese and French.
 *
 * @example
 * ```ts
 * import { ZEKKEN_INK_LABELS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(ZEKKEN_INK_LABELS));
 * ```
 */
export const ZEKKEN_INK_LABELS: Record<ZekkenInk, { en: string; ja: string; fr: string }> = {
  black: { en: "Black", ja: "黒", fr: "Noir" },
  vermilion: { en: "Vermilion", ja: "朱色", fr: "Vermillon" },
};

/**
 * The back patch as a person sets it: every word and colour is theirs.
 *
 * @example
 * ```ts
 * import type { JudogiBackPatch } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const patch: JudogiBackPatch = { style: "zekken", name: "ヤマダ", code: "JPN", ink: "vermilion" };
 * console.log(patch);
 * ```
 */
export interface JudogiBackPatch {
  style?: PatchStyle;
  /** IJF-style: the name band's text, usually "N. SURNAME". Zekken: the surname. */
  name?: string;
  /** IJF-style: the large letters in the middle, the nation's three-letter code by default of the person's choosing. Ignored by the zekken. */
  code?: string;
  /** IJF-style: the bottom band's text (a club, a dojo or a sponsor), empty for none. Zekken: the affiliation. */
  line?: string;
  /** IJF-style: the name band's colour, a preset or `#rrggbb`. */
  colour?: PatchColour | string;
  /** Zekken: black or vermilion letters. */
  ink?: ZekkenInk;
  /** How the stitching crosses the patch: an X (the default) or three straight lines (IJF-style only). */
  sewing?: "x" | "lines";
  /** The patch's size in centimetres, and how far its top is below the collar; each has the rules' value when not given. */
  widthCm?: number;
  heightCm?: number;
  topCm?: number;
  /** The patch's thickness in millimetres, 3 to 4 (an embroidered or woven patch on its backing, stitched on): 3.5 when not given. */
  thicknessMm?: number;
  /** The edge stitch: `running` (a stitch line near the edge, the default) or `satin` (a dense satin border). */
  edge?: PatchEdge;
}

export interface PatchSpec {
  style: Exclude<PatchStyle, "none">;
  name: string;
  code: string;
  line: string;
  band: Rgb;
  bandName: string;
  ink: ZekkenInk;
  sewing: "x" | "lines";
  widthCm: number;
  heightCm: number;
  topCm: number;
  mm: number;
  edge: PatchEdge;
}

const BAND: Record<PatchColour, Rgb> = {
  blue: [27, 58, 140],
  gold: [196, 152, 30],
  red: [182, 24, 36],
  black: [28, 28, 32],
  white: [250, 249, 246],
};

/** The rules' own numbers, and the defaults this package draws with (the IJF's text fixes the place and the stitching, not the size). */
/** The lowest a patch's bottom edge may be drawn: 1.3 cm above the top edge of the belt tied at the waist, whatever the belt's width (it hangs down from that edge). */
export const PATCH_LIMIT = BELT_TOP - 1.3 * CM;

/**
 * The measures of the back patches, in centimetres, from the IJF's and the All Japan Judo Federation's rules.
 *
 * @example
 * ```ts
 * import { PATCH_FACTS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(PATCH_FACTS));
 * ```
 */
export const PATCH_FACTS = {
  ijf: { top: 3, widthCm: 25, heightCm: 29 },
  zekken: { top: 5, topMin: 5, topMax: 10, widthMin: 30, widthMax: 35, heightMin: 25, heightMax: 30, widthCm: 30, heightCm: 25 },
} as const;

const num = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;

/** A back patch from outside, made safe; `undefined` when there is none. */
export function readPatch(raw: unknown): PatchSpec | undefined {
  if (raw === null || typeof raw !== "object") return undefined;
  const o = raw as JudogiBackPatch;
  if (o.style !== "ijf" && o.style !== "zekken") return undefined;
  const zek = o.style === "zekken";
  const f = PATCH_FACTS[o.style];
  const named = (PATCH_COLOURS as readonly string[]).includes(o.colour as string) ? (o.colour as PatchColour) : undefined;
  const custom = named === undefined ? readColour(o.colour) : undefined;
  const text = (v: unknown, max: number, fallback: string): string => (typeof v === "string" ? clean(v, max) ?? "" : fallback);
  return {
    style: o.style,
    name: text(o.name, 24, zek ? "山田" : "A. ATHLETE"),
    code: zek ? "" : text(o.code, 3, "SJF").toUpperCase(),
    line: text(o.line, 28, zek ? "" : ""),
    band: custom ?? BAND[named ?? "blue"],
    bandName: named ?? (custom === undefined ? "blue" : "custom"),
    ink: o.ink === "vermilion" ? "vermilion" : "black",
    sewing: o.sewing === "lines" && !zek ? "lines" : "x",
    widthCm: num(o.widthCm, 10, 40, f.widthCm),
    heightCm: num(o.heightCm, 8, 40, f.heightCm),
    topCm: num(o.topCm, 0, 20, f.top),
    mm: patchMm(o.thicknessMm),
    edge: o.edge === "satin" ? "satin" : "running",
  };
}

/** What the rules say of a patch, as checks: each is met or not, and the fact is cited. */
export function patchNotes(p: PatchSpec): { id: string; met: boolean; fact: string }[] {
  if (p.style === "ijf") {
    return [
      { id: "backnumber-place", met: Math.abs(p.topCm - PATCH_FACTS.ijf.top) < 0.05, fact: "The back number's top is fixed horizontally and centrally 3 cm from the bottom of the collar (IJF Judogi Rules, 09 03 2022)." },
      { id: "backnumber-sewing", met: true, fact: "The back number is stitched round its whole edge, its lower and upper edges crossed into an X or with three straight equidistant lines (IJF Judogi Rules, 09 03 2022)." },
    ];
  }
  const z = PATCH_FACTS.zekken;
  return [
    { id: "zekken-size", met: p.widthCm >= z.widthMin && p.widthCm <= z.widthMax && p.heightCm >= z.heightMin && p.heightCm <= z.heightMax, fact: "The zekken is white cloth 30 to 35 cm across and 25 to 30 cm tall (All Japan Judo Federation zekken rules, as a retailer's chart states them)." },
    { id: "zekken-place", met: p.topCm >= z.topMin && p.topCm <= z.topMax, fact: "The zekken is sewn on 5 to 10 cm below the back collar and stitched across its diagonals (All Japan Judo Federation zekken rules, as a retailer's chart states them)." },
    { id: "zekken-letters", met: true, fact: "The surname fills the upper two thirds and the affiliation the lower third, in black for men and vermilion for women (All Japan Judo Federation zekken rules, as a retailer's chart states them)." },
  ];
}

/** The id of everything a patch's drawing needs, so two patches on one page never share one. */
const idOf = (uid: string, p: PatchSpec): string => `${uid}pt${hashOf(JSON.stringify(p))}`;

/**
 * A sewn patch's thickness in millimetres: an embroidered or woven patch on its backing, stitched on (the owner's spec, 2026-10-30: 3 to 4 mm).
 *
 * @example
 * ```ts
 * import { PATCH_MM } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(PATCH_MM));
 * ```
 */
export const PATCH_MM = { min: 3, max: 4, default: 3.5 } as const;
/**
 * How a patch's edge is stitched: `running`, a stitch line near the edge (a back number, a zekken); `satin`, a dense satin border (a woven emblem).
 *
 * @example
 * ```ts
 * import { PATCH_EDGES } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(PATCH_EDGES.length, PATCH_EDGES[0]);
 * ```
 */
export const PATCH_EDGES = ["running", "satin"] as const;
/**
 * How a patch's edge is stitched.
 *
 * @example
 * ```ts
 * import { PATCH_EDGES, type PatchEdge } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: PatchEdge | undefined = PATCH_EDGES[0];
 * console.log(first);
 * ```
 */
export type PatchEdge = (typeof PATCH_EDGES)[number];
/** What a sewn patch is made of. `cloth` takes it: the thickness and the edge stitch are set here and nowhere else. */
export interface PatchBuild {
  mm?: number;
  edge?: PatchEdge;
}

/** A thickness in millimetres kept to the spec; the default when none is given. */
export const patchMm = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? Math.max(PATCH_MM.min, Math.min(PATCH_MM.max, v)) : PATCH_MM.default);

/**
 * The cut edge of a patch `mm` thick, on the side away from the light: layers from the face down to the backing, stacked down and to the right so that
 * a slant of the cloth shows them, and a faint lift of shadow beyond them. It is drawn under the face.
 */
export function patchEdge(x: number, y: number, w: number, h: number, mm: number, base: Rgb): string {
  const t = (mm * CM) / 10;
  const light = lum(base) > 0.4;
  const wall = hexOf(blend(base, [40, 46, 60], light ? 0.42 : 0.5));
  const deep = hexOf(blend(base, [20, 24, 36], light ? 0.6 : 0.7));
  const rect = (dx: number, dy: number, grow = 0): string => `x="${n2(x + dx - grow)}" y="${n2(y + dy - grow)}" width="${n2(w + grow * 2)}" height="${n2(h + grow * 2)}" rx="${n2(1.1 + grow)}"`;
  let s = "";
  for (const [k, o] of [[t * 1.6, 0.05], [t * 0.9, 0.09]] as const) s += `<rect ${rect(t * 0.5, t * 0.9, k)} fill="#1a2230" fill-opacity="${o}"/>`;
  const layers = 4;
  for (let i = layers; i >= 1; i--) {
    const f = i / layers;
    s += `<rect ${rect(t * 0.5 * f, t * 0.9 * f)} fill="${f > 0.5 ? deep : wall}"/>`;
  }
  return `<g data-thick="${mm.toFixed(1)}">${s}</g>`;
}

/** A satin-stitched border: a band of thread round the edge, its stitches as ribs across the band and a lit hair along the top. */
function satinEdge(x: number, y: number, w: number, h: number, thread: string): string {
  const b = 0.9;
  const box = (g: number): string => `M${n2(x + g)} ${n2(y + g)}H${n2(x + w - g)}V${n2(y + h - g)}H${n2(x + g)}Z`;
  return `<path d="${box(0)}${box(b)}" fill-rule="evenodd" fill="${thread}"/>` +
    `<path d="${box(b / 2)}" fill="none" stroke="#10141c" stroke-width="${n2(b)}" stroke-opacity="0.22" stroke-dasharray="0.22 0.22"/>` +
    `<path d="${box(0.3)}" fill="none" stroke="#fff" stroke-width="0.16" stroke-opacity="0.45"/>`;
}

/**
 * A piece of cloth sewn down: its own cloth and weave, a turned edge, its thickness (`build.mm`, 3 to 4 mm) with a lift off the garment, and its edge
 * stitched as `build.edge` says. `x, y, w, h` are its box in the drawing.
 */
export function cloth(id: string, x: number, y: number, w: number, h: number, base: Rgb, thread: Rgb, build: PatchBuild = {}): { defs: string; under: string; over: string } {
  const light = lum(base) > 0.4;
  const hi = hexOf(light ? blend(base, [255, 255, 255], 0.75) : shade(base, 0.22));
  const lo = hexOf(light ? blend(base, [70, 78, 96], 0.34) : blend(base, [0, 0, 0], 0.45));
  // The weave: a fine plain weave, a pair of dark threads and a pair of light ones, drawn small enough to read as cloth, not as a grid.
  const defs = `<pattern id="${id}W" width="1.1" height="1.1" patternUnits="userSpaceOnUse"><rect width="0.55" height="0.55" fill="${lo}" fill-opacity="${light ? 0.07 : 0.14}"/><rect x="0.55" y="0.55" width="0.55" height="0.55" fill="${lo}" fill-opacity="${light ? 0.07 : 0.14}"/><rect x="0.55" width="0.55" height="0.55" fill="${hi}" fill-opacity="${light ? 0.26 : 0.07}"/></pattern>` +
    `<linearGradient id="${id}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a2230" stop-opacity="0.12"/></linearGradient>` +
    `<clipPath id="${id}C"><rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="1.1"/></clipPath>`;
  const rect = (dx: number, dy: number, grow = 0): string => `x="${n2(x + dx - grow)}" y="${n2(y + dy - grow)}" width="${n2(w + grow * 2)}" height="${n2(h + grow * 2)}" rx="${n2(1.1 + grow)}"`;
  const tc = hexOf(thread);
  const stitched = (d: string, wd = 0.6): string =>
    `<path d="${d}" fill="none" stroke="${hexOf(blend(thread, [0, 0, 0], 0.5))}" stroke-width="${n2(wd + 0.6)}" stroke-dasharray="1.7 1.1" stroke-opacity="0.4" transform="translate(0.3 0.4)" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${tc}" stroke-width="${n2(wd)}" stroke-dasharray="1.7 1.1" stroke-linecap="round"/>` +
    // Each stitch is a short length of thread with a lit upper edge, and the hole it goes into is a dot of shadow between two stitches.
    `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="${n2(wd * 0.28)}" stroke-dasharray="1.7 1.1" stroke-linecap="round" transform="translate(-0.1 -0.14)"/>` +
    `<path d="${d}" fill="none" stroke="${hexOf(blend(thread, [0, 0, 0], 0.6))}" stroke-opacity="0.55" stroke-width="${n2(wd * 0.5)}" stroke-dasharray="0.01 2.79" stroke-dashoffset="-1.7" stroke-linecap="round"/>`;
  const m = 1.6;
  const mm = patchMm(build.mm);
  const edge = build.edge ?? "running";
  // The thickness: the cut edge stands off the cloth as a wall of layers (see `patchEdge`), then the face lies on top of it.
  const under = patchEdge(x, y, w, h, mm, base) + `<rect ${rect(0, 0)} fill="${hexOf(base)}"/>`;
  const over = `<g clip-path="url(#${id}C)" data-edge="${edge}"><rect ${rect(0, 0)} fill="url(#${id}W)"/><rect ${rect(0, 0)} fill="url(#${id}G)"/>` +
    // The turned edge: a band of the hem folded under (a little darker, with its overlocking), then a lit line along the top and the left.
    `<rect ${rect(0.9, 0.9, -0.9)} fill="none" stroke="${lo}" stroke-width="1.8" stroke-opacity="0.32"/>` +
    `<rect ${rect(0.4, 0.4, -0.4)} fill="none" stroke="${lo}" stroke-width="0.8" stroke-opacity="0.7" stroke-dasharray="0.5 0.35"/></g>` +
    `<rect ${rect(0, 0)} fill="none" stroke="${lo}" stroke-width="0.9" stroke-opacity="0.8"/>` +
    `<path d="M${n2(x + 1.3)} ${n2(y + h - 1.4)}V${n2(y + 1.3)}H${n2(x + w - 1.4)}" fill="none" stroke="${hi}" stroke-width="0.6" stroke-opacity="0.9" transform="translate(0.2 0.2)"/>` +
    (build.edge === "satin" ? satinEdge(x, y, w, h, tc) : stitched(`M${n2(x + m)} ${n2(y + m)}H${n2(x + w - m)}V${n2(y + h - m)}H${n2(x + m)}Z`));
  return { defs, under, over };
}

/**
 * The shapes `shapedCloth` cuts: a rectangle, a rounded one, a circle (an ellipse in a box that is not square), a heater shield, or `{ path }`, a custom outline.
 *
 * @example
 * ```ts
 * import type { ClothShape } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const value: ClothShape = { path: "M 0 0 L 10 0 L 10 10 Z" };
 * console.log(value);
 * ```
 */
export type ClothShape = "rectangle" | "rounded" | "circle" | "shield" | { path: string };

/**
 * A custom outline is a path of absolute commands (`M L C Q Z`) and numbers only, at most 400 characters, starting with `M`, drawn in a 100 by 100 box and stretched to the cloth's box.
 *
 * @param v - a path from the caller, or anything else
 * @returns the path when it is safe, and an empty string when it is not
 * @example
 * ```ts
 * import { clothPath } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(clothPath("M 0 0 L 10 0 L 10 10 Z"), JSON.stringify(clothPath("<script>")));
 * ```
 */
export const clothPath = (v: unknown): string => (typeof v === "string" && v.length <= 400 && /^[MLCQZ0-9eE.,\s-]+$/.test(v) && /^\s*M/.test(v) ? v.trim() : "");

/** One ellipse as four cubic curves (a path `mapPath` can scale about its middle), centred on the origin. */
function ellipse(w: number, h: number): string {
  const [rx, ry, k] = [w / 2, h / 2, 0.5523];
  return `M${n2(-rx)} 0C${n2(-rx)} ${n2(-ry * k)} ${n2(-rx * k)} ${n2(-ry)} 0 ${n2(-ry)}C${n2(rx * k)} ${n2(-ry)} ${n2(rx)} ${n2(-ry * k)} ${n2(rx)} 0C${n2(rx)} ${n2(ry * k)} ${n2(rx * k)} ${n2(ry)} 0 ${n2(ry)}C${n2(-rx * k)} ${n2(ry)} ${n2(-rx)} ${n2(ry * k)} ${n2(-rx)} 0Z`;
}

/** A rectangle with rounded corners as lines and quadratic curves, centred on the origin. */
function roundRect(w: number, h: number, r: number): string {
  const [x, y] = [w / 2, h / 2];
  const c = Math.min(r, x, y);
  return `M${n2(-x + c)} ${n2(-y)}L${n2(x - c)} ${n2(-y)}Q${n2(x)} ${n2(-y)} ${n2(x)} ${n2(-y + c)}L${n2(x)} ${n2(y - c)}Q${n2(x)} ${n2(y)} ${n2(x - c)} ${n2(y)}L${n2(-x + c)} ${n2(y)}Q${n2(-x)} ${n2(y)} ${n2(-x)} ${n2(y - c)}L${n2(-x)} ${n2(-y + c)}Q${n2(-x)} ${n2(-y)} ${n2(-x + c)} ${n2(-y)}Z`;
}

/** A heater shield: a flat top, straight sides, and the foot drawn in to a point, centred on the origin. */
function shieldPath(w: number, h: number): string {
  const [x, y] = [w / 2, h / 2];
  return `M${n2(-x)} ${n2(-y + 1.2)}Q${n2(-x)} ${n2(-y)} ${n2(-x + 1.2)} ${n2(-y)}L${n2(x - 1.2)} ${n2(-y)}Q${n2(x)} ${n2(-y)} ${n2(x)} ${n2(-y + 1.2)}L${n2(x)} ${n2(h * 0.08)}C${n2(x)} ${n2(h * 0.3)} ${n2(x * 0.45)} ${n2(y * 0.8)} 0 ${n2(y)}C${n2(-x * 0.45)} ${n2(y * 0.8)} ${n2(-x)} ${n2(h * 0.3)} ${n2(-x)} ${n2(h * 0.08)}Z`;
}

/**
 * A shape's outline in a box `w` by `h` centred on the origin, as one path (`M L C Q Z` only). A custom path that is not safe (see `clothPath`) is cut as a rounded rectangle.
 *
 * @param shape - the shape
 * @param w - the width of the box
 * @param h - the height of the box
 * @returns the outline as one path of `M L C Q Z` commands
 * @example
 * ```ts
 * import { clothOutline } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(clothOutline("circle", 40, 40).startsWith("M"));
 * ```
 */
export function clothOutline(shape: ClothShape, w: number, h: number): string {
  if (shape === "circle") return ellipse(w, h);
  if (shape === "rounded") return roundRect(w, h, Math.min(w, h) * 0.24);
  if (shape === "shield") return shieldPath(w, h);
  if (typeof shape === "object") {
    const d = clothPath(shape.path);
    return d === "" ? roundRect(w, h, Math.min(w, h) * 0.24) : mapPath(d, (x, y) => [(x / 100 - 0.5) * w, (y / 100 - 0.5) * h]);
  }
  return roundRect(w, h, 1.1);
}

/**
 * A piece of cloth of any shape sewn down: what `cloth` does for a rectangle (its own cloth and weave, a turned edge, its thickness `build.mm`, 3 to 4 mm, standing off the
 * garment as a wall of layers with a lift of shadow, a lit line along the upper left, and its edge stitched as `build.edge`: a running stitch or a satin border), cut to `shape`
 * in the box `x, y, w, h` of the drawing. `id` must be unique on the page. Returns `cloth`'s three parts: `defs`, `under` (drawn before what is printed on the patch) and `over`
 * (the face's weave, edge and stitching, drawn after it). The shape `"rectangle"` is `cloth` itself.
 *
 * @param id - an id that is not used elsewhere in the drawing
 * @param shape - the shape of the cloth
 * @param x - the left edge
 * @param y - the top edge
 * @param w - the width
 * @param h - the height
 * @param base - the cloth's colour as red, green and blue
 * @param thread - the stitching's colour as red, green and blue
 * @param build - the drawing's helpers: stitches, weave and shading
 * @returns the SVG for the cloth: its `defs`, the `under` layer and the `over` layer
 * @example
 * ```ts
 * import { shapedCloth } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(typeof shapedCloth);
 * ```
 */
export function shapedCloth(id: string, shape: ClothShape, x: number, y: number, w: number, h: number, base: Rgb, thread: Rgb, build: PatchBuild = {}): { defs: string; under: string; over: string } {
  if (shape === "rectangle") return cloth(id, x, y, w, h, base, thread, build);
  const [cx, cy] = [x + w / 2, y + h / 2];
  const place = (d: string): string => mapPath(d, (px, py) => [px + cx, py + cy]);
  const centred = clothOutline(shape, w, h);
  const d = place(centred);
  // The same outline drawn `m` in from every side (taken in about its middle).
  const inset = (m: number): string => {
    const [sx, sy] = [Math.max(0.05, 1 - (2 * m) / w), Math.max(0.05, 1 - (2 * m) / h)];
    return place(mapPath(centred, (px, py) => [px * sx, py * sy]));
  };
  const mm = patchMm(build.mm);
  const edge = build.edge ?? "running";
  const t = (mm * CM) / 10;
  const light = lum(base) > 0.4;
  const hi = hexOf(light ? blend(base, [255, 255, 255], 0.75) : shade(base, 0.22));
  const lo = hexOf(light ? blend(base, [70, 78, 96], 0.34) : blend(base, [0, 0, 0], 0.45));
  const wall = hexOf(blend(base, [40, 46, 60], light ? 0.42 : 0.5));
  const deep = hexOf(blend(base, [20, 24, 36], light ? 0.6 : 0.7));
  const defs = `<pattern id="${id}W" width="1.1" height="1.1" patternUnits="userSpaceOnUse"><rect width="0.55" height="0.55" fill="${lo}" fill-opacity="${light ? 0.07 : 0.14}"/><rect x="0.55" y="0.55" width="0.55" height="0.55" fill="${lo}" fill-opacity="${light ? 0.07 : 0.14}"/><rect x="0.55" width="0.55" height="0.55" fill="${hi}" fill-opacity="${light ? 0.26 : 0.07}"/></pattern>` +
    `<linearGradient id="${id}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a2230" stop-opacity="0.12"/></linearGradient>` +
    `<clipPath id="${id}C"><path d="${d}"/></clipPath><clipPath id="${id}L"><path d="M${n2(cx - w)} ${n2(cy - h)}L${n2(cx + w)} ${n2(cy - h)}L${n2(cx - w)} ${n2(cy + h)}Z"/></clipPath>`;
  const move = (dx: number, dy: number): string => `transform="translate(${n2(dx)} ${n2(dy)})"`;
  let under = "";
  for (const [k, o] of [[t * 3.2, 0.05], [t * 1.8, 0.09]] as const) under += `<path d="${d}" ${move(t * 0.5, t * 0.9)} fill="#1a2230" fill-opacity="${o}" stroke="#1a2230" stroke-opacity="${o}" stroke-width="${n2(k)}" stroke-linejoin="round"/>`;
  const layers = 4;
  for (let i = layers; i >= 1; i--) under += `<path d="${d}" ${move((t * 0.5 * i) / layers, (t * 0.9 * i) / layers)} fill="${i / layers > 0.5 ? deep : wall}"/>`;
  under += `<g data-thick="${mm.toFixed(1)}"><path d="${d}" fill="${hexOf(base)}"/></g>`;
  const b = 1.0;
  const tc = hexOf(thread);
  const running = (dd: string): string => {
    const wd = 0.6;
    return `<path d="${dd}" fill="none" stroke="${hexOf(blend(thread, [0, 0, 0], 0.5))}" stroke-width="${n2(wd + 0.6)}" stroke-dasharray="1.7 1.1" stroke-opacity="0.4" transform="translate(0.3 0.4)" stroke-linecap="round"/>` +
      `<path d="${dd}" fill="none" stroke="${tc}" stroke-width="${wd}" stroke-dasharray="1.7 1.1" stroke-linecap="round"/>` +
      `<path d="${dd}" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="${n2(wd * 0.28)}" stroke-dasharray="1.7 1.1" stroke-linecap="round" transform="translate(-0.1 -0.14)"/>`;
  };
  const satin = `<path d="${d}${inset(b)}" fill-rule="evenodd" fill="${tc}"/>` +
    `<path d="${inset(b / 2)}" fill="none" stroke="#10141c" stroke-width="${n2(b)}" stroke-opacity="0.22" stroke-dasharray="0.22 0.22"/>` +
    `<path d="${inset(0.3)}" fill="none" stroke="#fff" stroke-width="0.16" stroke-opacity="0.45"/>`;
  const over = `<g clip-path="url(#${id}C)" data-edge="${edge}"><path d="${d}" fill="url(#${id}W)"/><path d="${d}" fill="url(#${id}G)"/>` +
    `<path d="${inset(0.9)}" fill="none" stroke="${lo}" stroke-width="1.8" stroke-opacity="0.32"/>` +
    `<path d="${inset(0.4)}" fill="none" stroke="${lo}" stroke-width="0.8" stroke-opacity="0.7" stroke-dasharray="0.5 0.35"/></g>` +
    `<path d="${d}" fill="none" stroke="${lo}" stroke-width="0.9" stroke-opacity="0.8"/>` +
    `<g clip-path="url(#${id}L)"><path d="${inset(1.3)}" fill="none" stroke="${hi}" stroke-width="0.6" stroke-opacity="0.9" transform="translate(0.2 0.2)"/></g>` +
    (edge === "satin" ? satin : running(inset(1.6)));
  return { defs, under, over };
}

/** A run of letters in a fill, centred on `(cx, cy)`, as the package's own strokes (or system text for characters it has no stroke for). */
export function letters(text: string, cx: number, cy: number, height: number, maxWidth: number, fill: string, weight: "regular" | "bold" | "black" = "bold"): string {
  if (text === "") return "";
  const o = { height, maxWidth, weight, tracking: 0.35 };
  // Shrunk to fit down to half the height it was meant to have; below that the end is cut and an ellipsis marks it, so a long name stays legible.
  const whole = layout(text, cx, cy, { ...o, maxWidth: undefined }).height;
  let run = layout(text, cx, cy, o);
  const parts = graphemes(text);
  for (let n = parts.length - 1; n >= 1 && run.height < whole * 0.5; n--) run = layout(`${parts.slice(0, n).join("").trimEnd()}…`, cx, cy, o);
  return drawRun(run, fill, undefined, undefined);
}

/** The back patch drawn on the jacket's back face (the 200-wide box), its top the right number of centimetres below the collar's foot. */
export function backPatch(uid: string, p: PatchSpec, collarFootY: number): { defs: string; body: string } {
  const id = idOf(uid, p);
  const w = p.widthCm * CM;
  const y = collarFootY + p.topCm * CM;
  // A patch never reaches the belt: it stops PATCH_CLEAR units above where a 5 cm belt's top edge is, whatever was asked for (`judogiCheck` still reports the size).
  const h = Math.min(p.heightCm * CM, Math.max(8, PATCH_LIMIT - y));
  const x = 100 - w / 2;
  if (p.style === "ijf") {
    const white: Rgb = [250, 249, 246];
    const base = cloth(id, x, y, w, h, white, [150, 156, 170], { mm: p.mm, edge: p.edge });
    const band = hexOf(p.band);
    const dark = p.bandName === "white" ? "#1c2230" : hexOf(blend(p.band, [8, 10, 20], 0.4));
    const onBand = lum(p.band) > 0.5 ? "#141a28" : "#fff";
    const nameH = h * 0.245;
    const codeH = h * 0.38;
    // The name band: a dark band across the top with the athlete's name in white, a hairline of lighter cloth under it where it is sewn on.
    const bandBox = `<clipPath id="${id}N"><rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(nameH)}" rx="1.1"/></clipPath>`;
    let s = base.under +
      `<g clip-path="url(#${id}N)"><rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(nameH)}" fill="${band}"/></g>` +
      `<path d="M${n2(x + 0.6)} ${n2(y + nameH)}H${n2(x + w - 0.6)}" stroke="${dark}" stroke-width="0.7" stroke-opacity="0.8"/>` +
      letters(p.name, 100, y + nameH * 0.5, nameH * 0.56, w - 9, onBand, "bold") +
      letters(p.code, 100, y + nameH + (h - nameH) * 0.4, codeH * 0.86, w - 10, dark, "black");
    // The bottom band: the club, dojo or sponsor, in a rule of its own.
    if (p.line !== "") {
      s += `<path d="M${n2(x + 4)} ${n2(y + h * 0.78)}H${n2(x + w - 4)}" stroke="${dark}" stroke-width="0.5" stroke-opacity="0.5"/>` +
        letters(p.line, 100, y + h * 0.89, h * 0.1, w - 12, "#2a3140", "bold");
    }
    // The stitching goes over the lettering as it does on the cloth: drawn last.
    return { defs: base.defs + bandBox, body: s + base.over + stitchOver(id, x, y, w, h, p.sewing) };
  }
  const white: Rgb = [252, 251, 248];
  const base = cloth(id, x, y, w, h, white, [120, 126, 140], { mm: p.mm, edge: p.edge });
  const ink = p.ink === "vermilion" ? "#c9361c" : "#15181f";
  const top = h * 0.66;
  const s = base.under +
    letters(p.name, 100, y + top * 0.52, Math.min(top * 0.62, w * 0.36), w - 16, ink, "black") +
    letters(p.line, 100, y + top + (h - top) * 0.5, (h - top) * 0.46, w - 16, ink, "bold");
  return { defs: base.defs, body: s + base.over + stitchOver(id, x, y, w, h, "x", [120, 126, 140]) };
}

/** The stitching of a patch drawn over its lettering: the diagonals or the three lines (the edge's own stitching is under it already). */
function stitchOver(id: string, x: number, y: number, w: number, h: number, sewing: "x" | "lines", thread: Rgb = [150, 156, 170]): string {
  const m = 2.6;
  const tc = hexOf(thread);
  const dk = hexOf(blend(thread, [0, 0, 0], 0.45));
  const d = sewing === "x"
    ? `M${n2(x + m)} ${n2(y + m)}L${n2(x + w - m)} ${n2(y + h - m)}M${n2(x + w - m)} ${n2(y + m)}L${n2(x + m)} ${n2(y + h - m)}`
    : [1, 2, 3].map((k) => `M${n2(x + m + ((w - 2 * m) * k) / 4)} ${n2(y + m)}V${n2(y + h - m)}`).join("");
  return `<g data-sewn="${id}"><path d="${d}" fill="none" stroke="${dk}" stroke-width="1.05" stroke-dasharray="1.7 1.1" stroke-opacity="0.3" transform="translate(0.25 0.35)" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${tc}" stroke-width="0.55" stroke-dasharray="1.7 1.1" stroke-linecap="round"/></g>`;
}
