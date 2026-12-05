// Every name the package writes about itself is in each of its languages: no table entry is missing a language or left empty, and the
// French titles read as French.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CUT_NAMES, JUDOGI_BELT_LABELS, LABEL_COLOUR_LABELS, LANGUAGE_IDS, PATCH_COLOUR_LABELS, PATTERN_NAMES, THREAD_LABELS, ZEKKEN_INK_LABELS,
  renderBanner, renderCap, renderHelmet, renderJersey, renderJudogi, renderKit,
} from "../src/index.ts";

const TABLES = { CUT_NAMES, PATTERN_NAMES, JUDOGI_BELT_LABELS, THREAD_LABELS, PATCH_COLOUR_LABELS, ZEKKEN_INK_LABELS, LABEL_COLOUR_LABELS };
const titleOf = (svg: string): string => /<title[^>]*>([^<]*)<\/title>/.exec(svg)?.[1] ?? "";

test("the languages are English, Japanese and French", () => {
  assert.deepEqual([...LANGUAGE_IDS], ["en", "ja", "fr"]);
});

test("every name table has every language, none empty, and its Japanese is Japanese", () => {
  for (const [table, entries] of Object.entries(TABLES)) {
    for (const [id, names] of Object.entries(entries)) {
      const byLang = names as Record<string, string>;
      for (const lang of LANGUAGE_IDS) assert.ok(typeof byLang[lang] === "string" && byLang[lang].trim() !== "", `${table}.${id}.${lang}`);
      assert.ok(/[぀-ヿ一-鿿]/.test(byLang.ja ?? ""), `${table}.${id}.ja is not Japanese`);
    }
  }
});

test("the French names are French, not the English copied", () => {
  const same = new Set(["Orange", "Rose", "Indigo", "Chevron"]);
  for (const [table, entries] of Object.entries(TABLES)) {
    for (const [id, names] of Object.entries(entries)) {
      const { en, fr } = names as { en: string; fr: string };
      if (en === fr) assert.ok(same.has(fr), `${table}.${id}: the French is the English (${fr})`);
    }
  }
});

test("each drawing's title is written in French when asked", () => {
  assert.equal(titleOf(renderJersey({ cut: "hockey", number: 9, language: "fr" })), "Chandail de hockey, numéro 9, devant");
  assert.equal(titleOf(renderJersey({ cut: "soccer", fit: "womens", view: "back", language: "fr" })), "Maillot de soccer pour femmes, dos");
  assert.equal(titleOf(renderKit({ cut: "hockey", language: "fr" })), "Chandail de hockey, devant, avec pantalon et bas");
  assert.equal(titleOf(renderCap({ language: "fr" })), "Casquette");
  assert.equal(titleOf(renderHelmet({ kind: "batting", language: "fr" })), "Casque de frappeur");
  assert.equal(titleOf(renderBanner({ number: 99, name: "Gretzky", language: "fr" })), "Bannière de numéro retiré 99, GRETZKY");
  assert.equal(titleOf(renderJudogi({ colour: "blue", mode: "suit", view: "back", language: "fr" })), "Judogi bleu, porté, dos");
});

test("a language that is not one of ours falls back to English", () => {
  assert.equal(titleOf(renderJersey({ cut: "hockey", language: "de" as never })), "Hockey sweater, front");
});
