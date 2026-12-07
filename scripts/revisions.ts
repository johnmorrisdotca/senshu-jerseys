// The revision ledger: for each preset id, the list of its drawings as released, each with the package version it first shipped in
// and a fingerprint of the finished drawing. `pnpm revisions` keeps scripts/revisions.json by it: a drawing that changes gets the next
// revision, and one that does not change keeps its own. Nothing here is typed by hand.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

export interface LedgerEntry {
  revision: number;
  version: string;
  hash: string;
}

export type Ledger = Record<string, LedgerEntry[]>;

export const LEDGER = "scripts/revisions.json";

/** The version a revision carries until a release stamps it. */
export const NEXT = "next";

/** A fingerprint of one preset's reference drawing (`renderJersey` of its options, front view), the drawing a person sees. The drawing carries no version, and its default id is made from its options, so the text is the same in every release that draws the same jersey. */
export const hashOf = (svg: string) => createHash("sha256").update(svg).digest("hex").slice(0, 16);

export const readLedger = (): Ledger => JSON.parse(readFileSync(LEDGER, "utf8"));

/** One preset to a line, in id order, so a changed drawing is a one-line change in the ledger. */
export const ledgerText = (ledger: Ledger) => `{\n${Object.keys(ledger).sort().map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(ledger[id])}`).join(",\n")}\n}\n`;

export const writeLedger = (ledger: Ledger) => writeFileSync(LEDGER, ledgerText(ledger));

/**
 * The ledger after a run of `pnpm revisions`. `hashes` is each current preset's fingerprint; `renamed` maps an old id to the id it became.
 * A new preset starts at revision 1, and a changed drawing takes the next revision, both marked `next` until a release stamps them
 * with `version` (`release`). A drawing that changes again before that release stays the one revision, and one changed back to
 * what was released is no revision at all. A released id that is neither a preset nor renamed is an error: ids are never removed.
 */
export function updateLedger(ledger: Ledger, hashes: Record<string, string>, { renamed = {}, release = false, version = "" }: { renamed?: Record<string, string>; release?: boolean; version?: string } = {}) {
  const next: Ledger = {};
  for (const [id, entries] of Object.entries(ledger)) next[id] = entries.map((entry) => ({ ...entry }));
  for (const [old, now] of Object.entries(renamed)) {
    if (next[old] !== undefined && next[now] === undefined) next[now] = next[old];
    delete next[old];
  }
  const gone = Object.keys(next).filter((id) => hashes[id] === undefined);
  if (gone.length > 0) throw new Error(`a released id was removed: ${gone.join(", ")}. An id is never removed; rename it in src/presets/renamed.ts, or release a major version`);
  for (const [id, hash] of Object.entries(hashes)) {
    const entries = (next[id] ??= []);
    const last = entries.at(-1);
    if (last === undefined) entries.push({ revision: 1, version: NEXT, hash });
    else if (last.hash !== hash) {
      if (last.version !== NEXT) entries.push({ revision: last.revision + 1, version: NEXT, hash });
      else if (entries.length > 1 && entries.at(-2)!.hash === hash) entries.pop();
      else last.hash = hash;
    }
  }
  if (release) for (const entries of Object.values(next)) for (const entry of entries) if (entry.version === NEXT) entry.version = version;

  return next;
}

/** What the ledger says of each preset: its current revision and the package version that revision first shipped in. */
export const currentOf = (entries: LedgerEntry[]) => ({ revision: entries.at(-1)!.revision, revisedIn: entries.at(-1)!.version });

/** The file shipped as `revisions.json`: for each preset its current revision, the version it first shipped in, and every revision it has had. */
export const shippedText = (ledger: Ledger, version: string) =>
  `${JSON.stringify({ version, presets: Object.fromEntries(Object.keys(ledger).sort().map((id) => [id, { ...currentOf(ledger[id]), history: ledger[id] }])) })}\n`;
