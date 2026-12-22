// The search of presets by team, years, way and kind, in English, Japanese and French.
import type { Preset } from "./presets/core.ts";
import { presetTags, TAGS, type UniformTag } from "./presetTags.ts";

/**
 * What `findPresets` narrows its answer by.
 *
 * @example
 * ```ts
 * import { findPresets, PRESETS, type FindPresetsOptions } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * const options: FindPresetsOptions = { tag: ["hooped", "sash"], limit: 3 };
 * console.log(findPresets(PRESETS, "", options).length);
 * // 3
 * ```
 */
export interface FindPresetsOptions {
  /** One kind, or several: a preset of any one of them is kept. */
  tag?: UniformTag | readonly UniformTag[];
  /** The most presets to return. */
  limit?: number;
}

// Accents are dropped from Latin letters only: the marks of kana are other code points and stay.
const fold = (text: string): string => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFKC").toLowerCase().replace(/[’']/g, "").replace(/[\s,.:()（）/_-]+/g, " ").trim();
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;

const TERMS: ReadonlyMap<string, readonly UniformTag[]> = (() => {
  const terms = new Map<string, UniformTag[]>();
  for (const tag of TAGS) {
    for (const term of new Set([tag.id, tag.en, tag.ja, tag.reading, tag.fr, ...tag.search.en, ...tag.search.ja, ...tag.search.fr].map(fold))) terms.set(term, [...(terms.get(term) ?? []), tag.id]);
  }
  return terms;
})();

/** Japanese is found inside a word, having no spaces. A short Latin word is a whole word or its plural; a longer one may be the start of a word. */
function inText(text: string, word: string): boolean {
  if (JAPANESE.test(word)) return text.includes(word);
  return text.split(" ").some((one) => (word.length > 3 ? one.startsWith(word) : one === word || one === `${word}s`));
}

/** The query as kinds and plain words: the longest run of words that names a kind is that kind, and each word left over is looked for in the preset's own words. */
function read(query: string): { kinds: (readonly UniformTag[])[]; words: string[] } {
  const parts = fold(query).split(" ").filter(Boolean);
  const kinds: (readonly UniformTag[])[] = [];
  const words: string[] = [];
  for (let from = 0; from < parts.length; ) {
    let to = parts.length;
    while (to > from && !TERMS.has(parts.slice(from, to).join(" "))) to -= 1;
    const kind = TERMS.get(parts.slice(from, to).join(" "));
    if (to === from || kind === undefined) {
      words.push(...parts.slice(from, from + 1));
      from += 1;
    } else {
      kinds.push(kind);
      from = to;
    }
  }
  return { kinds, words };
}

/**
 * The presets a search finds, by team, years or way, or by kind, in English, Japanese or French. The name of a kind (`pinstripes`, `横縞`) finds every preset of it; other words are looked for in the team's names, the id, the years and the way; every part of the query must fit. A preset whose id or team name is the whole query comes first, and the rest keep their order.
 *
 * @param presets - the presets to search, such as `PRESETS` or one league's
 * @param query - the words to look for; an empty query finds every preset
 * @param options - `tag` keeps the presets of one kind or of any of several; `limit` caps how many are returned
 * @returns the presets found, a new array on each call
 * @example
 * ```ts
 * import { findPresets, PRESETS } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * console.log(findPresets(PRESETS, "striped hockey jersey").every((preset) => preset.options.cut === "hockey"));
 * // true
 * ```
 */
export function findPresets(presets: readonly Preset[], query: string, options: FindPresetsOptions = {}): Preset[] {
  const { kinds, words } = read(query);
  const only = typeof options.tag === "string" ? [options.tag] : (options.tag ?? []);
  const whole = fold(query);
  const first: Preset[] = [];
  const rest: Preset[] = [];
  for (const preset of presets) {
    const tags = presetTags(preset);
    if (only.length > 0 && !only.some((tag) => tags.includes(tag))) continue;
    if ([preset.id, preset.team, preset.ja].some((name) => fold(name) === whole)) first.push(preset);
    else if (kinds.every((any) => any.some((tag) => tags.includes(tag)))) {
      const text = fold(`${preset.id} ${preset.team} ${preset.ja} ${preset.years} ${preset.way}`);
      if (words.every((word) => inText(text, word))) rest.push(preset);
    }
  }
  return [...first, ...rest].slice(0, options.limit);
}
