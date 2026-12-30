import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

import { SENSHU_ATTRIBUTES } from "../src/element.ts";
import {
  ARCH_IDS, BADGE_IDS, CLOSURE_IDS, COLLAR_IDS, CUT_IDS, FIT_IDS, JERSEY_OPTION_GROUPS, JERSEY_OPTIONS,
  JERSEY_OPTIONS_LEFT_OUT, LANGUAGE_IDS, LOOK_IDS, OPTION_ATTRIBUTES, PATCH_IDS, PATTERN_IDS, SLEEVE_IDS,
  TEXT_ANGLE_IDS, VIEW_IDS, YOKE_IDS,
} from "../src/index.ts";
import { resolve } from "../src/options.ts";

test("every jersey option has one row or a reason for leaving it out", () => {
  const source = readFileSync(new URL("../src/options.ts", import.meta.url), "utf8");
  const declaration = source.split("export interface JerseyOptions {")[1]!.split("\n}")[0]!;
  const fields = [...declaration.matchAll(/^ {2}(\w+)\??:/gm)].map((match) => match[1]!);
  const names: string[] = JERSEY_OPTIONS.map((row) => row.names.jersey);
  const elementOnly: string[] = [];
  for (const [key, reason] of Object.entries(JERSEY_OPTIONS_LEFT_OUT)) {
    assert.match(key, /^(jersey|element)\./);
    assert.match(reason, /\S/);
    if (key.startsWith("element.")) elementOnly.push(key.slice("element.".length));
    else names.push(key.slice("jersey.".length));
  }
  assert.deepEqual(names.sort(), fields.sort());
  const attributes = names.map((name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));
  assert.deepEqual(attributes.sort(), [...OPTION_ATTRIBUTES].sort());
  assert.deepEqual([...attributes, ...elementOnly].sort(), [...SENSHU_ATTRIBUTES].sort());
  assert.deepEqual([...new Set(JERSEY_OPTIONS.map((row) => row.group))], Object.keys(JERSEY_OPTION_GROUPS));
  for (const row of JERSEY_OPTIONS) {
    assert.equal(row.id, row.names.element);
    assert.ok(OPTION_ATTRIBUTES.some((name) => name === row.id), row.id);
    for (const lang of ["en", "ja"] as const) {
      assert.match(JERSEY_OPTION_GROUPS[row.group][lang], /\S/);
      assert.match(row.say[lang].label, /\S/);
      if (row.kind === "choice" && row.choiceLabels) {
        for (const value of row.choices) assert.match(row.choiceLabels[lang][value]!, /\S/, value);
      }
    }
  }
});

test("the builder uses the drawing's choices and leaves its defaults out", () => {
  const choices = {
    cut: CUT_IDS, fit: FIT_IDS, view: VIEW_IDS, look: LOOK_IDS, pattern: PATTERN_IDS,
    collar: COLLAR_IDS, sleeve: SLEEVE_IDS, yoke: YOKE_IDS, closure: CLOSURE_IDS,
    nameArch: ARCH_IDS, frontTextAngle: TEXT_ANGLE_IDS, badge: BADGE_IDS, language: LANGUAGE_IDS,
    patch: PATCH_IDS.filter(Boolean),
  };
  const defaults = resolve({});
  for (const [name, values] of Object.entries(choices)) {
    const row = JERSEY_OPTIONS.find((option) => option.names.jersey === name);
    assert.ok(row?.kind === "choice", name);
    assert.deepEqual(row.choices, values, name);
    if (row.default !== undefined) assert.equal(row.default, defaults[name as keyof typeof defaults], name);
  }
  assert.equal(JERSEY_OPTIONS.find((row) => row.id === "pattern-sleeves")?.default, defaults.patternSleeves);
});
