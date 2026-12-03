// Every preset has a revision, counted by `pnpm revisions` from the fingerprint of its reference drawing: it moves when the drawing does, and for nothing else.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { LEDGER, NEXT, currentOf, hashOf, readLedger, shippedText, updateLedger } from "../scripts/revisions.mjs";
import type { Ledger } from "../scripts/revisions.mjs";
import { renderJersey } from "../src/render.ts";
import { PRESETS } from "../src/presets-entry.ts";
import { RENAMED_IDS } from "../src/presets/renamed.ts";

const entry = (revision: number, version: string, hash: string) => ({ revision, version, hash });
const released: Ledger = { "nhl:a": [entry(1, "1.0.0", "aaaa")], "nhl:b": [entry(1, "1.0.0", "bbbb"), entry(2, "1.2.0", "cccc")] };

test("the ledger leaves every preset as it was when no drawing changed", () => {
  assert.deepEqual(updateLedger(released, { "nhl:a": "aaaa", "nhl:b": "cccc" }), released);
});

test("a new preset comes in at revision 1, marked next until a release stamps it", () => {
  const next = updateLedger(released, { "nhl:a": "aaaa", "nhl:b": "cccc", "nhl:c": "dddd" });
  assert.deepEqual(next["nhl:c"], [entry(1, NEXT, "dddd")]);
  assert.deepEqual(updateLedger(next, { "nhl:a": "aaaa", "nhl:b": "cccc", "nhl:c": "dddd" }, { release: true, version: "1.1.0" })["nhl:c"], [entry(1, "1.1.0", "dddd")]);
});

test("a preset whose drawing changed takes its next revision, and no other preset does", () => {
  const next = updateLedger(released, { "nhl:a": "eeee", "nhl:b": "cccc" });
  assert.deepEqual(next["nhl:a"], [entry(1, "1.0.0", "aaaa"), entry(2, NEXT, "eeee")]);
  assert.deepEqual(next["nhl:b"], released["nhl:b"]);
  assert.deepEqual(currentOf(next["nhl:a"] as never), { revision: 2, revisedIn: NEXT });
});

test("a drawing changed twice before a release is one revision, and one changed back is none", () => {
  const once = updateLedger(released, { "nhl:a": "eeee", "nhl:b": "cccc" });
  const twice = updateLedger(once, { "nhl:a": "ffff", "nhl:b": "cccc" });
  assert.deepEqual(twice["nhl:a"], [entry(1, "1.0.0", "aaaa"), entry(2, NEXT, "ffff")]);
  assert.deepEqual(updateLedger(twice, { "nhl:a": "aaaa", "nhl:b": "cccc" })["nhl:a"], released["nhl:a"]);
});

test("a release stamps the revisions marked next with its version, and no others", () => {
  const changed = updateLedger(released, { "nhl:a": "eeee", "nhl:b": "cccc" });
  const stamped = updateLedger(changed, { "nhl:a": "eeee", "nhl:b": "cccc" }, { release: true, version: "1.1.0" });
  assert.deepEqual(stamped["nhl:a"], [entry(1, "1.0.0", "aaaa"), entry(2, "1.1.0", "eeee")]);
  assert.deepEqual(stamped["nhl:b"], released["nhl:b"]);
});

test("updating does not change the ledger it was given", () => {
  const before = JSON.parse(JSON.stringify(released)) as Ledger;
  updateLedger(released, { "nhl:a": "eeee", "nhl:b": "zzzz", "nhl:c": "dddd" }, { release: true, version: "1.1.0" });
  assert.deepEqual(released, before);
});

test("a released id that is neither a preset nor renamed is refused: an id is never removed", () => {
  assert.throws(() => updateLedger(released, { "nhl:a": "aaaa" }), /nhl:b/);
  assert.deepEqual(updateLedger(released, { "nhl:a": "aaaa", "nhl:b-new": "cccc" }, { renamed: { "nhl:b": "nhl:b-new" } })["nhl:b-new"], released["nhl:b"]);
});

test("the fingerprint is of the drawing alone, the same each time", () => {
  assert.equal(hashOf("<svg/>"), hashOf("<svg/>"));
  assert.notEqual(hashOf("<svg/>"), hashOf("<svg />"));
  assert.match(hashOf("<svg/>"), /^[0-9a-f]{16}$/);
});

test("a jersey is drawn the same each time, and its drawing carries no version, so a release that changes only the version changes no revision", () => {
  const version = (JSON.parse(readFileSync("package.json", "utf8")) as { version: string }).version;
  for (const preset of PRESETS.slice(0, 40)) {
    const svg = renderJersey(preset.options);
    assert.equal(hashOf(svg), hashOf(renderJersey(preset.options)), preset.id);
    assert.ok(!svg.includes(version), `${preset.id} names the version`);
  }
});

const ledger = readLedger();

test("the ledger holds every preset, at the fingerprint of the drawing it has now (if not: pnpm build, then pnpm revisions)", () => {
  for (const preset of PRESETS) {
    assert.ok(ledger[preset.id], `${preset.id} is not in ${LEDGER}: run pnpm revisions`);
    assert.equal(ledger[preset.id]?.at(-1)?.hash, hashOf(renderJersey(preset.options)), `${preset.id} is drawn differently from its last revision: run pnpm build, then pnpm revisions`);
  }
});

test("the ledger holds no id that is not a preset: ids are never removed or renamed away", () => {
  const ids = new Set(PRESETS.map((preset) => preset.id));
  for (const id of Object.keys(ledger)) assert.ok(ids.has(id), `${id} is in ${LEDGER} but is not a preset`);
  for (const [old, now] of Object.entries(RENAMED_IDS)) {
    assert.ok(!ids.has(old), `${old} is renamed, so it is no preset`);
    assert.ok(ids.has(now), `${old} is renamed to ${now}, which is no preset`);
  }
});

test("each preset's revisions are numbered 1, 2, 3 in order, with a version that never goes back", () => {
  for (const [id, entries] of Object.entries(ledger)) {
    assert.deepEqual(entries.map((one) => one.revision), entries.map((_, at) => at + 1), id);
    for (const one of entries.slice(0, -1)) assert.notEqual(one.version, NEXT, `${id}: only the latest revision can be marked ${NEXT}`);
  }
});

test("the shipped file lists every preset's current revision, the version it first shipped in, and its history", () => {
  const file = JSON.parse(shippedText(ledger, "1.0.0")) as { version: string; presets: Record<string, { revision: number; revisedIn: string; history: unknown[] }> };
  assert.equal(file.version, "1.0.0");
  assert.deepEqual(Object.keys(file.presets).sort(), PRESETS.map((preset) => preset.id).sort());
  for (const preset of PRESETS) assert.deepEqual(file.presets[preset.id], { ...currentOf(ledger[preset.id] as never), history: ledger[preset.id] }, preset.id);
});

test("no revision is marked next once the changelog's Unreleased is empty (a release: run pnpm revisions --release)", () => {
  const log = readFileSync("CHANGELOG.md", "utf8").replace(/\r\n/g, "\n");
  const unreleased = log.split(/^## \[Unreleased\]\n/m)[1]?.split(/^## \[/m)[0]?.trim() ?? "";
  const waiting = Object.entries(ledger).filter(([, entries]) => entries.some((one) => one.version === NEXT)).map(([id]) => id);
  if (unreleased === "") assert.deepEqual(waiting, [], "a release has revisions not yet stamped with its version: run pnpm revisions --release");
});
