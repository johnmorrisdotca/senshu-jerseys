// Keeps the revision ledger, scripts/revisions.json (`pnpm revisions`, after `pnpm build`): each preset's reference drawing, `renderJersey` of its options, is fingerprinted, and a drawing that changed is the
// preset's next revision. A preset has no stored drawing, it is drawn from its options, so the drawing is the thing the fingerprint holds. `pnpm revisions --release`, run when a release is prepared and
// package.json has the new version, stamps the revisions still marked `next` with that version.
import { readFileSync } from "node:fs";
import process from "node:process";
import { URL } from "node:url";
import { hashOf, readLedger, updateLedger, writeLedger } from "./revisions.ts";

const dist = (name: string) => new URL(`../dist/${name}`, import.meta.url).href;
const { renderJersey } = await import(dist("index.js")) as typeof import("../src/index.ts");
const { PRESETS, RENAMED_IDS } = await import(dist("presets-entry.js")) as typeof import("../src/presets-entry.ts");
const version = (JSON.parse(readFileSync("package.json", "utf8")) as { version: string }).version;

const hashes = Object.fromEntries(PRESETS.map((preset) => [preset.id, hashOf(renderJersey(preset.options))]));
const ledger = updateLedger(readLedger(), hashes, { renamed: RENAMED_IDS, release: process.argv.includes("--release"), version });
writeLedger(ledger);
const waiting = Object.values(ledger).filter((entries) => entries.at(-1)!.version === "next").length;
console.log(`revisions: ${Object.keys(ledger).length} presets, ${waiting} marked next`);
