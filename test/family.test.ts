// The demo pages and README use the shared family template and README writer.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import * as writer from "@johnmorrisdotca/kazoku-ui/family-readme";
import * as template from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageProblems } from "@johnmorrisdotca/kazoku-ui/page-frame";

const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const pkg = JSON.parse(read("package.json")) as { name: string };
const id = pkg.name.replace(/^@[^/]+\//, "");

test("it lists every package of the family, in order, each with its Japanese name and a line on it", () => {
  assert.deepEqual(template.FAMILY_GROUPS.flatMap((group) => group.members), template.FAMILY.map((one) => one.id));
  for (const group of template.FAMILY_GROUPS) assert.deepEqual(group.members, [...group.members].sort());
  for (const one of template.FAMILY) {
    const slug = one.id === "michroma-jp" && one.name === "Microma JP" ? one.id : one.name.toLowerCase().replaceAll(" ", "-");
    assert.ok(one.id === slug || one.id.startsWith(`${slug}-`), one.id);
    assert.match(one.kana, /\S/, one.id);
    assert.match(template.FAMILY_PITCH[one.id] ?? "", /^(?:Japanese |[^A-Z.]).*[^.]$/, one.id);
  }
  assert.deepEqual(Object.keys(template.FAMILY_PITCH).sort(), template.FAMILY.map((one) => one.id).sort());
  assert.ok(template.FAMILY.some((one) => one.id === id));
});

test("this package is on npm: the header has the npm pill and the footer links to it", () => {
  assert.ok(!template.FAMILY_NOT_ON_NPM.includes(id));
  assert.ok(template.familyHeader({ id }).includes(`https://www.npmjs.com/package/@johnmorrisdotca/${id}`));
  assert.ok(template.familyFooter({ id, creditsHref: "NOTICE.md" }).includes(`https://www.npmjs.com/package/@johnmorrisdotca/${id}`));
  assert.ok(!template.familyFooter({ id, creditsHref: "NOTICE.md" }).includes("Not on npm yet"));
});

test("the demo page is made with the family's header and footer", () => {
  const page = read("scripts/page.mjs");
  for (const call of ["familyHead(", "familyHeader(", "familyFooter(", "familyUnreviewed(", "FAMILY_SCRIPT"]) assert.ok(page.includes(call), call);
  const html = read("demo/index.html");
  for (const marker of ["family:head", "family:header", "family:unreviewed", "family:footer", "family:scripts"]) assert.ok(html.includes(`<!--${marker}`), marker);
});

test("each rendered page has a title and credits, and the full pages link home", async () => {
  const pages = (await import(new URL("../scripts/page.mjs", import.meta.url).href)) as Record<string, () => string>;
  for (const name of ["renderJudogi", "renderUniforms", "renderBuilder", "renderEmbed"]) {
    const html = pages[name]!();
    const embed = name === "renderEmbed";
    assert.deepEqual(pageProblems(html, { embed }), [], name);
    assert.equal(html.includes("<kazoku-page-header"), !embed, name);
    assert.match(html, /<kazoku-page-credits[^>]*credits-ja="[^"]+"[^>]*href="[^"]*\/NOTICE\.md"/, name);
    if (!embed) assert.match(html, /<kazoku-page-header[^>]*what-ja="[^"]+"[^>]*home="index\.html"/, name);
  }
  // The front page is in tabs: the family's header and footer say what it is and credit its drawings.
  const front = pages["renderIndex"]!();
  assert.match(front, /<title[^>]*>[^<]*\S[^<]*<\/title>/);
  assert.match(front, /role="tablist"/);
  assert.match(front, /<footer[\s\S]*\/NOTICE\.md/);
});

test("the README's family is the block the shared writer makes, under a heading of its own, naming every package once", () => {
  const readme = read("README.md");
  const block = writer.familyBlockOf(readme);
  assert.notEqual(block, null, "README.md has no family markers");
  assert.equal(block, writer.familyReadmeBlock(id));
  assert.equal(readme.split("<!-- family:start").length - 1, 1);
  assert.match(readme, /\n#{2,3} The family(?: \/ [^\n]+)?\n+<!-- family:start/);
  for (const one of template.FAMILY) assert.equal((block ?? "").split(`](${template.familyRepo(one.id)})`).length - 1, 1, one.id);
});
