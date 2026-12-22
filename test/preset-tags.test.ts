// The kinds of uniform: the vocabulary, which presets carry what, and the searches they are for.
import assert from "node:assert/strict";
import { test } from "vitest";

import { findPresets, PRESETS, presetTagCounts, presetTags, TAGS } from "../src/presets-entry.ts";
import type { Preset, UniformTag } from "../src/presets-entry.ts";

const tagged = new Map(PRESETS.map((preset) => [preset, presetTags(preset)]));
const found = (query: string): Preset[] => findPresets(PRESETS, query);
const all = (list: Preset[], tag: UniformTag): boolean => list.length > 0 && list.every((preset) => tagged.get(preset)!.includes(tag));

test("every tag has its names in every language, a reading in kana, a parent that exists and at least one preset", () => {
  const ids = new Set<string>(TAGS.map((tag) => tag.id));
  assert.equal(ids.size, TAGS.length);
  const counts = presetTagCounts(PRESETS);
  for (const tag of TAGS) {
    assert.match(tag.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(tag.en && tag.ja && tag.fr && tag.search.en.length && tag.search.ja.length && tag.search.fr.length, tag.id);
    assert.match(tag.reading, /^[ぁ-ゖー]+$/);
    if ("parent" in tag) assert.ok(ids.has(tag.parent) && tag.parent !== tag.id, tag.id);
    assert.ok(counts[tag.id] > 0, tag.id);
  }
});

test("every preset has a kind, sorted and with the broader kinds", () => {
  for (const [preset, tags] of tagged) {
    assert.ok(tags.includes("uniform") && tags.includes("jersey"), preset.id);
    assert.deepEqual(tags, [...new Set(tags)].sort(), preset.id);
    for (const one of tags) {
      const definition = TAGS.find((tag) => tag.id === one);
      if (definition !== undefined && "parent" in definition) assert.ok(tags.includes(definition.parent), `${preset.id} ${one}`);
    }
  }
});

test("every name, reading and search word of a tag finds its presets", () => {
  for (const tag of TAGS) {
    const members = PRESETS.filter((preset) => tagged.get(preset)!.includes(tag.id));
    for (const term of [tag.id, tag.en, tag.ja, tag.reading, tag.fr, ...tag.search.en, ...tag.search.ja, ...tag.search.fr]) {
      const got = new Set(found(term));
      assert.ok(members.every((preset) => got.has(preset)), term);
    }
  }
}, 120_000);

test("the searches by construction match how the uniform is drawn", () => {
  assert.ok(all(found("pinstripes"), "pinstriped"));
  assert.ok(all(found("lace-up collar"), "lace-up"));
  assert.ok(all(found("横縞"), "hooped"));
  assert.ok(found("横縞").every((preset) => preset.options.pattern === "hoops"));
  const striped = found("striped hockey jersey");
  assert.ok(all(striped, "striped") && all(striped, "hockey-sweater"));
  assert.ok(all(found("サッカー ストライプ"), "football-kit"));
  assert.ok(all(found("football kit"), "football-kit"));
  assert.ok(all(found("Toronto Maple Leafs away"), "away"));
  assert.ok(found("サッカー").every((preset) => !preset.id.startsWith("ref:") || preset.id.startsWith("ref:soccer-")));
  assert.ok(found("basketball referee").some((preset) => preset.id === "ref:nba-modern"));
  assert.ok(all(found("ホッケー"), "hockey-sweater"));
  assert.deepEqual(found("zzzx-no-such-kind"), []);
});

test("an exact team name comes first, and the tag option and the limit narrow the answer", () => {
  assert.equal(found("Canada")[0]?.team, "Canada");
  assert.equal(found("").length, PRESETS.length);
  assert.equal(findPresets(PRESETS, "", { tag: [] }).length, PRESETS.length);
  const either = findPresets(PRESETS, "", { tag: ["sash", "quartered"] });
  assert.ok(either.every((preset) => tagged.get(preset)!.some((tag) => tag === "sash" || tag === "quartered")));
  assert.equal(findPresets(PRESETS, "", { tag: "sash", limit: 2 }).length, 2);
  assert.ok(found("red").every((preset) => /(^|[^a-z])reds?([^a-z]|$)/i.test(`${preset.id} ${preset.team} ${preset.way}`)));
});
