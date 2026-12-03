// A preset renamed after it was released keeps its old id: `presetOf`, `presetOptions` and the element's `preset` give the preset it became.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../src/presets-entry.ts";
import { RENAMED_IDS, currentId } from "../src/presets/renamed.ts";
import { loadedPresets, presetOf, presetOptions, usePresets } from "../src/registry.ts";

test("no preset is renamed yet", () => {
  assert.deepEqual(RENAMED_IDS, {});
  assert.equal(currentId("nhl:anything"), "nhl:anything");
});

test("an id that was renamed gives the preset it became, in presetOf and presetOptions", () => {
  const first = PRESETS[0];
  assert.ok(first);
  usePresets([first]);
  const renamed = RENAMED_IDS as Record<string, string>;
  renamed["old:first"] = first.id;
  try {
    assert.equal(currentId("old:first"), first.id);
    assert.equal(presetOf("old:first"), presetOf(first.id));
    assert.equal(presetOptions("old:first"), first.options);
    assert.equal(presetOf("old:nope"), undefined);
    assert.ok(!loadedPresets().some((preset) => preset.id === "old:first"), "the old id is not a preset of its own");
  } finally {
    delete renamed["old:first"];
  }
});
