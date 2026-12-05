import assert from "node:assert/strict";
import { test } from "node:test";

import * as S from "../src/index.ts";
import { SenshuJersey, SENSHU_ATTRIBUTES, defineSenshuJersey } from "../src/element-entry.ts";
import { wellFormed } from "./helpers.ts";

const OPTIONS: S.JerseyOptions = { cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], number: 9, name: "Beaumont", view: "both", look: "flat", sleeveStripes: 2, hemStripes: [4, 0, 3, 2], pattern: "hoops", repeat: [10, 1, 10, 0], frontNumber: true, patch: "C", sleeveNumbers: true };

test("options written as attributes and read back draw the same jersey", () => {
  const attrs = S.attributesFromOptions(OPTIONS);
  const back = S.optionsFromAttributes((name) => attrs[name] ?? null);
  assert.equal(S.renderJersey(back), S.renderJersey(OPTIONS));
});

test("options written as a query (colours without #) and read back draw the same jersey", () => {
  const q = S.jerseyToParams(OPTIONS);
  assert.ok(!q.toString().includes("%23"), "no # in the query");
  assert.equal(S.renderJersey(S.jerseyFromParams(new URLSearchParams(q.toString()))), S.renderJersey(OPTIONS));
});

test("embeds preserve RGB palettes, accessible descriptions, and shrinking and sawtooth sleeves", () => {
  const options: S.JerseyOptions = {
    cut: "hockey",
    national: "canada:wordmark",
    view: "both",
    colors: ["rgb(20, 30, 80)", "#fff", "rgb(255, 0, 30)"],
    description: "A striped sweater with sawtooth sleeves",
    sleeveStripes: { shrink: { count: 5, from: 9, to: 2, colour: 2, gap: 1.5 } },
    hemStripes: [],
    sleeveTeeth: { at: 58, colour: 2, count: 7, depth: 9, direction: "cuff" },
    chestBand: false,
  };
  const attrs = S.attributesFromOptions(options);
  const markup = S.renderJersey(options);
  assert.equal(S.renderJersey(S.optionsFromAttributes((name) => attrs[name] ?? null)), markup);
  assert.equal(S.renderJersey(S.jerseyFromParams(S.jerseyToParams(options))), markup);
  assert.match(S.embedCode(options, "element"), /sleeve-teeth="\{&quot;at&quot;:58,/);
});

test("false attributes can override an enabled preset or options property", () => {
  const options = { raglan: false, kit: false, pocket: false, sleeveNumbers: false, frontNumber: false, plate: false, chestBand: false };
  const attrs = S.attributesFromOptions(options);
  assert.deepEqual(S.optionsFromAttributes((name) => attrs[name] ?? null), options);
});

test("chest badge artwork can contain SVG style and text delimiters", () => {
  const art = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>A|B</title><circle cx="5" cy="5" r="4" style="fill:blue;stroke:white" opacity="50%"/></svg>';
  const options: S.JerseyOptions = { chestBadges: [{ kind: "patch", art }, { kind: "A", side: "right" }] };
  const attrs = S.attributesFromOptions(options);
  const markup = S.renderJersey(options);
  assert.ok(markup.includes("<image "));
  assert.match(attrs["chest-badges"] ?? "", /art-uri:/);
  assert.equal(S.renderJersey(S.optionsFromAttributes((name) => attrs[name] ?? null)), markup);
  assert.equal(S.renderJersey(S.jerseyFromParams(S.jerseyToParams(options))), markup);
  assert.deepEqual(S.jerseyFromParams(new URLSearchParams("chest-badges=kind%3Apatch%3Bart-uri%3A%25")).chestBadges, [{ kind: "patch" }]);
});

test("chest badge artwork stays an inert image in the drawing and in every embed", () => {
  const art = '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><image href="https://example.com/x.png"/><title>"><script>alert(2)</script>|x</title></svg>';
  const options: S.JerseyOptions = { chestBadges: [{ kind: "patch", art }] };
  const markup = S.renderJersey(options);
  const outside = markup.replace(/href="data:image\/svg\+xml;charset=utf-8,[^"]*"/g, "");
  assert.equal(markup.match(/<image /g)?.length, 1);
  assert.doesNotMatch(outside, /<script|onload|example\.com|alert/i);
  const attrs = S.attributesFromOptions(options);
  assert.equal(S.renderJersey(S.optionsFromAttributes((name) => attrs[name] ?? null)), markup);
  const element = S.embedCode(options, "element");
  assert.doesNotMatch(element.replace(/<script type="module"[^>]*><\/script>/, ""), /<script|<svg|onload="/i);
  const src = /src="([^"]+)"/.exec(S.embedCode(options, "iframe"))?.[1] ?? "";
  assert.doesNotMatch(src, /[<>]/);
  assert.equal(S.renderJersey(S.jerseyFromParams(new URL(src.replaceAll("&amp;", "&")).searchParams)), markup);
});

test("an attribute that is not valid is ignored, never thrown at", () => {
  const read = (name: string): string | null => ({ cut: "curling", colors: "red,#zzz", number: "<b>", "sleeve-stripes": "x", "sleeve-teeth": "not JSON", size: "-5", "chest-band": "1 2 3", view: "up" } as Record<string, string>)[name] ?? null;
  const o = S.optionsFromAttributes(read);
  assert.equal(wellFormed(S.renderJersey(o)), null);
  assert.equal(o.cut, undefined);
  assert.equal(o.sleeveTeeth, undefined);
});

test("every way of putting a jersey in a page gives text that holds it", () => {
  const element = S.embedCode(OPTIONS, "element", { turnable: true, autoplay: true });
  assert.match(element, /<script type="module" src="[^"]*element-define\.js"><\/script>/);
  assert.match(element, /<senshu-jersey\n {2}cut="hockey"/);
  assert.match(element, /\n {2}turnable\n {2}autoplay\n/);
  const iframe = S.embedCode(OPTIONS, "iframe", { turnable: true });
  const src = /src="([^"]+)"/.exec(iframe)?.[1] ?? "";
  assert.match(src, /^https:\/\/johnmorrisdotca\.github\.io\/senshu-jerseys\/embed\.html\?/);
  assert.match(src, /turn=1/);
  assert.match(S.embedCode(OPTIONS, "iframe", { autoplay: true }), /turn=auto/);
  assert.equal(S.renderJersey(S.jerseyFromParams(new URL(src.replaceAll("&amp;", "&")).searchParams)), S.renderJersey({ ...OPTIONS }));
  const module = S.embedCode(OPTIONS, "module");
  assert.match(module, /import \{ renderJersey \} from /);
  assert.match(module, /renderJersey\(\{/);
  const svg = S.embedCode(OPTIONS, "svg");
  assert.equal(svg, S.renderJersey(OPTIONS));
  const data = S.embedCode(OPTIONS, "data");
  assert.ok(data.startsWith("data:image/svg+xml;charset=utf-8,"));
  assert.equal(decodeURIComponent(data.slice(data.indexOf(",") + 1)), svg);
});

test("an attribute value that holds markup is escaped in the element's code", () => {
  const code = S.embedCode({ name: '"><script>alert(1)</script>' }, "element");
  assert.doesNotMatch(code, /<script>alert/);
  assert.match(code, /&quot;&gt;&lt;script&gt;/);
});

test("the element's module loads where there is no DOM, registers nothing there, and lists the attributes it reads", () => {
  assert.equal(typeof SenshuJersey, "function");
  defineSenshuJersey();
  for (const a of ["cut", "colors", "number", "name", "turnable", "autoplay", "speed", "preset", "look", "view"]) assert.ok((SENSHU_ATTRIBUTES as readonly string[]).includes(a), a);
  // Option names are written in kebab case.
  for (const a of S.OPTION_ATTRIBUTES) assert.match(a, /^[a-z]+(-[a-z]+)*$/);
});

test("a preset loaded by id is what the element would draw from preset=", () => {
  S.usePresets([{ id: "test:one", league: "test", team: "One", ja: "ワン", years: "2000s", way: "home", options: { cut: "soccer", body: "#112233", trim: "#ffeedd" } }]);
  assert.equal(S.presetOptions("test:one")?.cut, "soccer");
  assert.equal(S.presetOf("test:one")?.team, "One");
  assert.equal(S.presetOf("nope"), undefined);
});
