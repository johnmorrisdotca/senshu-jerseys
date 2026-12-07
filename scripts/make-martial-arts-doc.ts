// Writes docs/martial-arts.md from src/beltSystems.ts, so the page and the data cannot differ: `node scripts/make-martial-arts-doc.ts` (add `--check` to fail when the file is stale).
import { readFileSync, writeFileSync } from "node:fs";
import { BELT_SYSTEMS, beltSystemSources, type BeltGrade } from "../src/beltSystems.ts";

const colours = (g: BeltGrade) => (g.body.length === 2 ? `${g.body[0]} and ${g.body[1]}${g.split === "lengthwise" ? " (split lengthwise)" : g.split === "alternating" ? " (alternating panels)" : ""}` : g.body[0]);
const look = (g: BeltGrade) => {
  const parts = [];
  if (g.centreStripe) parts.push(`${g.centreStripe} stripe along the whole belt`);
  if (g.tip) parts.push(`${g.tip.colour} block ${g.tip.lengthCm} cm long, ${g.tip.fromEndCm} cm from the end${g.tip.bars ? `, up to ${g.tip.bars.max} ${g.tip.bars.colour} bars across it` : ""}`);
  if (g.tags) parts.push(`${g.tags.count} ${g.tags.colour} ${g.tags.form === "tag" ? (g.tags.count === 1 ? "tag" : "tags") + " round the belt near one end" : "tip at the end"}`);
  return parts.length ? parts.join("; ") : "plain";
};
const cell = (s: string | number) => String(s ?? "").replace(/\|/g, "/");

let md = `# Martial arts belts

The package exposes its belt systems through the BELT_SYSTEMS export. This generated page lists each system’s grades, belt colours and marks, dimensions, and dated sources. **Sourced** means a governing body’s own text was read. **Partly** indicates that some details still come from leads. **Lead** means the system needs confirmation. The belt sheets show the package’s drawings.

\`\`\`js
import { BELT_SYSTEMS, beltSystem } from "@johnmorrisdotca/senshu-jerseys";

beltSystem("bjj-ibjjf-kids")?.grades.map((grade) => grade.name);
\`\`\`

`;
for (const s of BELT_SYSTEMS) {
  md += `## ${s.name}\n\n![Every grade of ${cell(s.name)}, drawn from its data](images/belts/${s.id}.webp)\n\nStatus: ${s.status}. Worn at the ${s.ends.worn}; width ${s.ends.widthCm.min} to ${s.ends.widthCm.max} cm (usually ${s.ends.widthCm.usual}); ends hang ${s.ends.hangCm.min} to ${s.ends.hangCm.max} cm from the knot (usually ${s.ends.hangCm.usual}).\n\n`;
  md += `| Grade | Colours | Marks | Ages |\n|---|---|---|---|\n`;
  for (const g of s.grades) md += `| ${cell(g.name)} | ${cell(colours(g))} | ${cell(look(g))}${g.note ? `. ${cell(g.note)}` : ""} | ${cell(g.ages ?? "")} |\n`;
  if (s.customary.length) {
    md += `\nCustomary text on the belt end:\n\n`;
    for (const t of s.customary) md += `- ${t.script} script, ${t.font} lettering${t.meaning ? `: ${t.meaning}` : ""} (${t.basis === "primary" ? "from a governing body" : "a lead"})\n`;
  }
  md += `\nNotes:\n\n${s.notes.map((n) => `- ${n}`).join("\n")}\n\nSources:\n\n${beltSystemSources(s).map((x) => `- [${x.title}](${x.url}), read ${x.read} (${x.kind}): ${x.note}`).join("\n")}\n\n`;
}
md += `## Capoeira: ABCAP adult cords

The Associação Brasileira de Capoeiristas uses cords for its adult grades. Its progression starts with unbleached cord, then unbleached and green, green, green and grey, green and yellow, unbleached and yellow, yellow, yellow and grey, unbleached and blue, blue and grey, blue and yellow, blue, white and grey, and white and green. This cord system is documented here separately from the fabric belt data and drawings.

- [ABCAP, Sistema de Graduação](https://www.abcap.com.br/sistema-graduacao-capoeira), read 2026-12-06 (primary).
`;
md = md.trimEnd() + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(new URL("../docs/martial-arts.md", import.meta.url), "utf8") !== md) { console.error("docs/martial-arts.md is stale: run node scripts/make-martial-arts-doc.ts"); process.exit(1); }
} else writeFileSync(new URL("../docs/martial-arts.md", import.meta.url), md);
