// Embroidery thread: the named colours of a retailer's thread chart (as English names with the Japanese beside them) and the drawing of thread on
// cloth. A satin stitch is a row of parallel threads laid across a stroke, so a stroke is drawn as its base colour with fine dark gaps cut across
// it at a right angle to its length (a dashed stroke, whose dashes lie across the line), a sheen along it, and a shadow under it where the
// thread stands proud of the cloth. System text, which has no centre line, takes the same look from a fine diagonal pattern. Original drawing.

import { blend, esc, hexOf, readColour, type Rgb } from "./colour.ts";
import { n2 } from "./path.ts";
import { langAttr, type Run } from "./text.ts";

/**
 * The named thread colours.
 *
 * @example
 * ```ts
 * import { THREAD_COLOURS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(THREAD_COLOURS.length, THREAD_COLOURS[0]);
 * ```
 */
export const THREAD_COLOURS = [
  "red", "gold-brown", "green", "black", "gold", "fluo-pink", "pink", "blue", "yellow-green", "white", "silver", "fluo-orange",
  "wine", "navy", "yellow", "purple", "grey", "fluo-yellow", "brown", "dark-navy", "indigo", "light-blue", "silver-grey", "fluo-green",
] as const;
/**
 * A named thread colour.
 *
 * @example
 * ```ts
 * import { THREAD_COLOURS, type ThreadColour } from "@johnmorrisdotca/senshu-jerseys";
 *
 * const first: ThreadColour | undefined = THREAD_COLOURS[0];
 * console.log(first);
 * ```
 */
export type ThreadColour = (typeof THREAD_COLOURS)[number];

/**
 * The named presets: English, Japanese and French names of the thread colours.
 *
 * @example
 * ```ts
 * import { THREAD_LABELS } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(THREAD_LABELS).length);
 * ```
 */
export const THREAD_LABELS: Record<ThreadColour, { en: string; ja: string; fr: string }> = {
  red: { en: "Red", ja: "赤", fr: "Rouge" },
  "gold-brown": { en: "Gold-brown", ja: "金茶", fr: "Brun doré" },
  green: { en: "Green", ja: "緑", fr: "Vert" },
  black: { en: "Black", ja: "黒", fr: "Noir" },
  gold: { en: "Gold", ja: "ゴールド", fr: "Or" },
  "fluo-pink": { en: "Fluo pink", ja: "蛍光ピンク", fr: "Rose fluo" },
  pink: { en: "Pink", ja: "ピンク", fr: "Rose" },
  blue: { en: "Blue", ja: "青", fr: "Bleu" },
  "yellow-green": { en: "Yellow-green", ja: "黄緑", fr: "Vert-jaune" },
  white: { en: "White", ja: "白", fr: "Blanc" },
  silver: { en: "Silver", ja: "シルバー", fr: "Argent" },
  "fluo-orange": { en: "Fluo orange", ja: "蛍光オレンジ", fr: "Orange fluo" },
  wine: { en: "Wine", ja: "えんじ", fr: "Bordeaux" },
  navy: { en: "Navy", ja: "紺", fr: "Bleu marine" },
  yellow: { en: "Yellow", ja: "黄", fr: "Jaune" },
  purple: { en: "Purple", ja: "紫", fr: "Violet" },
  grey: { en: "Grey", ja: "グレー", fr: "Gris" },
  "fluo-yellow": { en: "Fluo yellow", ja: "蛍光イエロー", fr: "Jaune fluo" },
  brown: { en: "Brown", ja: "茶", fr: "Brun" },
  "dark-navy": { en: "Dark navy", ja: "濃紺", fr: "Bleu marine foncé" },
  indigo: { en: "Indigo", ja: "花紺", fr: "Indigo" },
  "light-blue": { en: "Light blue", ja: "水色", fr: "Bleu clair" },
  "silver-grey": { en: "Silver-grey", ja: "シルバーグレー", fr: "Gris argent" },
  "fluo-green": { en: "Fluo green", ja: "蛍光グリーン", fr: "Vert fluo" },
};

/**
 * Each thread colour as red, green and blue.
 *
 * @example
 * ```ts
 * import { THREAD_RGB } from "@johnmorrisdotca/senshu-jerseys";
 *
 * console.log(Object.keys(THREAD_RGB).length);
 * ```
 */
export const THREAD_RGB: Record<ThreadColour, Rgb> = {
  red: [200, 16, 46],
  "gold-brown": [166, 116, 44],
  green: [31, 122, 61],
  black: [26, 26, 30],
  gold: [212, 165, 42],
  "fluo-pink": [255, 79, 163],
  pink: [244, 160, 184],
  blue: [31, 86, 196],
  "yellow-green": [155, 197, 61],
  white: [246, 244, 238],
  silver: [188, 192, 200],
  "fluo-orange": [255, 122, 26],
  wine: [122, 31, 51],
  navy: [20, 35, 75],
  yellow: [240, 207, 28],
  purple: [107, 58, 138],
  grey: [123, 127, 134],
  "fluo-yellow": [232, 242, 12],
  brown: [107, 66, 38],
  "dark-navy": [11, 19, 48],
  indigo: [31, 63, 143],
  "light-blue": [127, 196, 234],
  "silver-grey": [154, 160, 168],
  "fluo-green": [53, 224, 74],
};

/** A thread colour from outside: a preset name or `#rrggbb`; `fallback` when it is neither. */
export function readThread(value: unknown, fallback: ThreadColour): { name: string; rgb: Rgb } {
  if (typeof value === "string" && (THREAD_COLOURS as readonly string[]).includes(value)) return { name: value, rgb: THREAD_RGB[value as ThreadColour] };
  const custom = readColour(value);
  if (custom !== undefined) return { name: "custom", rgb: custom };
  return { name: fallback, rgb: THREAD_RGB[fallback] };
}

/** The colours a thread is drawn with: its body, the gap between stitches, the sheen and the shadow it throws. */
interface Thread {
  fill: string;
  gap: string;
  sheen: string;
  shadow: string;
}

function threadOf(rgb: Rgb): Thread {
  const dark = rgb[0] + rgb[1] + rgb[2] < 200;
  return {
    fill: hexOf(rgb),
    gap: hexOf(blend(rgb, [0, 0, 0], dark ? 0.55 : 0.42)),
    sheen: hexOf(blend(rgb, [255, 255, 255], dark ? 0.5 : 0.7)),
    shadow: "#1a2230",
  };
}

/** The fine diagonal pattern of satin on a shape with no centre line: threads side by side at an angle, a dark gap between each pair. */
export function satinDefs(id: string, rgb: Rgb, unit = 1): string {
  const t = threadOf(rgb);
  // Threads side by side at an angle, each a fine lit ridge with a dark gap beside it (finer than before, so a closer look shows rows and not a flat tint).
  return `<pattern id="${id}" width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)${unit === 1 ? "" : ` scale(${+unit.toPrecision(4)})`}">` +
    `<rect width="0.5" height="0.14" fill="${t.gap}" fill-opacity="0.55"/><rect y="0.2" width="0.5" height="0.1" fill="${t.sheen}" fill-opacity="0.5"/></pattern>`;
}

/**
 * Stitched strokes along `d`: a shadow under, the thread, the fine gaps between its stitches (dashes laid across the line) and a sheen down its
 * middle. `sw` is the width of the stroke.
 */
export function satinStroke(d: string, sw: number, rgb: Rgb, flat = false): string {
  const t = threadOf(rgb);
  const cap = 'fill="none" stroke-linejoin="round"';
  const unit = Math.max(0.5, Math.min(1.1, sw * 0.4));
  // Worked into the belt as it was made (integrated): lying in the cloth, not on it, so no side wall, no light line and a fainter shadow.
  if (flat) {
    return `<path d="${d}" ${cap} stroke-linecap="round" stroke="${t.shadow}" stroke-opacity="0.16" stroke-width="${n2(sw + 0.3)}"/>` +
      `<path d="${d}" ${cap} stroke-linecap="round" stroke="${hexOf(blend(rgb, [0, 0, 0], 0.12))}" stroke-width="${n2(sw)}"/>` +
      `<path d="${d}" ${cap} stroke="${t.gap}" stroke-opacity="0.4" stroke-width="${n2(sw * 0.98)}" stroke-dasharray="${n2(unit * 0.22)} ${n2(unit * 0.5)}"/>`;
  }
  // Raised a hair off the cloth: the thread's side wall (a darker rim round the stroke, a little low and to the right), a thin shadow beyond it, the stroke, and a fine
  // light line just inside its lit (upper left) edge.
  return `<path d="${d}" ${cap} stroke-linecap="round" stroke="${t.gap}" stroke-opacity="0.8" stroke-width="${n2(sw + 0.34)}" transform="translate(${n2(Math.min(0.14, sw * 0.08))} ${n2(Math.min(0.2, sw * 0.12))})"/>` +
    `<path d="${d}" ${cap} stroke-linecap="round" stroke="${t.shadow}" stroke-opacity="0.34" stroke-width="${n2(sw + Math.min(0.9, sw * 0.45))}" transform="translate(${n2(Math.min(0.35, sw * 0.2))} ${n2(Math.min(0.5, sw * 0.28))})"/>` +
    `<path d="${d}" ${cap} stroke-linecap="round" stroke="${t.fill}" stroke-width="${n2(sw)}"/>` +
    `<path d="${d}" ${cap} stroke="${t.gap}" stroke-opacity="0.55" stroke-width="${n2(sw * 0.98)}" stroke-dasharray="${n2(unit * 0.22)} ${n2(unit * 0.5)}"/>` +
    `<path d="${d}" ${cap} stroke-linecap="round" stroke="${t.sheen}" stroke-opacity="0.34" stroke-width="${n2(sw * 0.3)}" transform="translate(${n2(-sw * 0.12)} ${n2(-sw * 0.16)})"/>` +
    `<path d="${d}" ${cap} stroke-linecap="round" stroke="#fff" stroke-opacity="0.22" stroke-width="${n2(Math.max(0.16, sw * 0.07))}" transform="translate(${n2(-sw * 0.36)} ${n2(-sw * 0.4)})"/>`;
}

/** A run of text as thread (`wholeText`: the full text it is a part of, when the language is told by the rest of it, as in a column set one character at a time): the stroke glyphs as satin strokes, or system text with the satin pattern over it. `id` names the pattern the caller defined. */
export function satinRun(run: Run, rgb: Rgb, id: string, family: string, edge?: string, wholeText?: string, flat = false, heavy = 0): string {
  if (run.kind === "glyph") return run.d === "" ? "" : satinStroke(run.d, run.sw, rgb, flat);
  const t = threadOf(rgb);
  let out = "";
  const lang = langAttr(wholeText ?? run.chars.map((ch) => ch.c).join(""));
  for (const ch of run.chars) {
    const at = (dx = 0, dy = 0): string => `transform="translate(${n2(ch.x + dx)} ${n2(ch.y + dy)}) rotate(${n2(ch.r)})" font-size="${n2(ch.size)}" text-anchor="middle" font-weight="700" font-family="${esc(family)}"${lang}`;
    if (heavy > 0 && !flat) {
      // A heavy brush stroke: every layer is the glyph grown by `heavy` (a stroke of its own paint round it), so a thin face is laid as thick satin.
      const w = (extra: number): string => n2(heavy + extra);
      out += `<text ${at(0.35, 0.5)} fill="${t.shadow}" fill-opacity="0.3" stroke="${t.shadow}" stroke-opacity="0.3" stroke-width="${w(0.7)}" stroke-linejoin="round">${esc(ch.c)}</text>`;
      out += `<text ${at(0.16, 0.22)} fill="${t.gap}" fill-opacity="0.7" stroke="${t.gap}" stroke-opacity="0.7" stroke-width="${w(0.3)}" stroke-linejoin="round">${esc(ch.c)}</text>`;
      out += `<text ${at()} fill="${edge ?? t.gap}" fill-opacity="0.55" stroke="${edge ?? t.gap}" stroke-opacity="0.55" stroke-width="${w(0.5)}" stroke-linejoin="round">${esc(ch.c)}</text>`;
      out += `<text ${at()} fill="${t.fill}" stroke="${t.fill}" stroke-width="${w(0)}" stroke-linejoin="round">${esc(ch.c)}</text>`;
      out += `<text ${at()} fill="url(#${id})" stroke="url(#${id})" stroke-width="${w(0)}" stroke-linejoin="round">${esc(ch.c)}</text>`;
      continue;
    }
    if (flat) {
      out += `<text ${at(0.15, 0.2)} fill="${t.shadow}" fill-opacity="0.14" stroke="${t.shadow}" stroke-opacity="0.14" stroke-width="0.4">${esc(ch.c)}</text>`;
      out += `<text ${at()} fill="${hexOf(blend(rgb, [0, 0, 0], 0.12))}" stroke="${edge ?? t.gap}" stroke-opacity="0.4" stroke-width="0.2" stroke-linejoin="round">${esc(ch.c)}</text>`;
      out += `<text ${at()} fill="url(#${id})">${esc(ch.c)}</text>`;
      continue;
    }
    out += `<text ${at(0.35, 0.5)} fill="${t.shadow}" fill-opacity="0.3" stroke="${t.shadow}" stroke-opacity="0.3" stroke-width="0.7">${esc(ch.c)}</text>`;
    // The thread's side wall, then the thread, its rows, a thin dark edge, and a fine light line inside the lit (upper left) edges: slightly raised.
    out += `<text ${at(0.16, 0.22)} fill="${t.gap}" fill-opacity="0.7" stroke="${t.gap}" stroke-opacity="0.7" stroke-width="0.3" stroke-linejoin="round">${esc(ch.c)}</text>`;
    out += `<text ${at()} fill="${t.fill}" stroke="${edge ?? t.gap}" stroke-opacity="0.55" stroke-width="0.25" stroke-linejoin="round">${esc(ch.c)}</text>`;
    out += `<text ${at()} fill="url(#${id})">${esc(ch.c)}</text>`;
    out += `<text ${at(0.12, 0.16)} fill="none" stroke="#fff" stroke-opacity="0.32" stroke-width="0.16" stroke-linejoin="round">${esc(ch.c)}</text>`;
  }
  return out;
}

/** A shape given as an outline path (an outline a person made from a font) filled with thread. */
export function satinShape(d: string, rgb: Rgb, id: string, transform: string, outline?: Rgb, unit = 1): string {
  const t = threadOf(rgb);
  // `unit` is how many of the shape's own units make one unit of the drawing (outlines from a font are 100 to the em): the thread's width, shadow and gaps keep their size whatever the shape's.
  const u = (v: number): string => `${+(v * unit).toPrecision(4)}`;
  // A thin outline stitch in a second colour round the satin (the cover stitch a logo has), drawn under the fill so only its outer half shows.
  const ring = outline === undefined ? "" : `<path d="${d}" fill="none" stroke="${hexOf(outline)}" stroke-width="${u(1.1)}" stroke-linejoin="round"/>`;
  return `<g transform="${transform}"><path d="${d}" fill="${t.shadow}" fill-opacity="0.3" transform="translate(${u(0.35)} ${u(0.5)})"/>${ring}<path d="${d}" fill="${t.fill}" stroke="${t.gap}" stroke-opacity="0.5" stroke-width="${u(0.25)}" stroke-linejoin="round"/><path d="${d}" fill="url(#${id})"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="${u(0.16)}" stroke-linejoin="round" transform="translate(${u(0.12)} ${u(0.16)})"/></g>`;
}
