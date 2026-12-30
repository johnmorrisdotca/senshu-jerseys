import {
  JERSEY_OPTION_GROUPS, JERSEY_OPTIONS, JERSEY_OPTIONS_LEFT_OUT, SITE, VERSION,
  attributesFromOptions, embedCode, jerseyToParams, readColour,
} from "./dist/index.js";
import { KINDS, PACKAGE, panelCode } from "./embedPanel.js";
import { attrText, embedSnippet } from "./kazoku-ui/embed-panel/index.js";
import { familyEmbedBuilder } from "./kazoku-ui/family-template/index.mjs";
import { WORDS } from "./words.js";

// A palette is one choice in the address and a list in the drawing. A single
// colour picked afterwards replaces just that part of the palette.
export function jerseyOptions(call) {
  const options = Object.fromEntries(call.map(({ name, value }) => [name, value]));
  if (options.colors) {
    options.colors = options.colors.split(",");
    for (const [index, key] of ["body", "trim", "accent"].entries()) {
      if (readColour(options[key])) options.colors[index] = options[key];
      delete options[key];
    }
  }
  if (options.number !== undefined) {
    if (/^\d{1,2}$/.test(options.number)) options.number = Number(options.number);
    else delete options.number;
  }
  if (options.name !== undefined) {
    options.name = options.name.trim().slice(0, 14);
    // A name from a link can cross the field limit halfway through a character.
    if (!options.name.isWellFormed()) options.name = options.name.slice(0, -1);
    if (!options.name) delete options.name;
  }
  return options;
}

// Braces in a name or title must stay text in a framework template.
function snippet(kind, spec) {
  const attrs = attrText(spec.attrs);
  // Angular writes the tag inside a template literal.
  const written = kind === "angular" ? attrs.replace(/\\|`|\$\{/g, "\\$&") : attrs;
  const escaped = written.replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("{", "&#123;").replaceAll("}", "&#125;");
  return embedSnippet(kind, spec).replace(written, () => escaped);
}

export const builder = familyEmbedBuilder({
  id: "senshu-jerseys",
  packageName: PACKAGE,
  major: VERSION.split(".")[0],
  site: SITE,
  title: "Jersey",
  titleJa: "ジャージ",
  defaultMaker: "jersey",
  makers: {
    jersey: {
      names: "jersey", element: "element", tag: "senshu-jersey", embed: "embed.html",
      description: "builderLede",
      formats: ["element", ...KINDS.filter((kind) => kind !== "html"), "html", "url"],
    },
  },
  options: JERSEY_OPTIONS,
  groups: JERSEY_OPTION_GROUPS,
  leftOut: JERSEY_OPTIONS_LEFT_OUT,
  code: ({ format, call }) => {
    const options = jerseyOptions(call);
    if (format === "url") return new URL(`embed.html?${jerseyToParams(options)}`, SITE).href;
    if (format === "element") return embedCode(options);
    if (format === "html") {
      return `<!doctype html>\n<html lang="${options.language ?? "en"}">\n<meta charset="utf-8">\n<title>Jersey</title>\n${embedCode(options)}\n</html>`;
    }
    const code = panelCode({ attributesFromOptions, embedCode, embedSnippet: snippet }, format, options);
    return format === "module" ? code.replaceAll("<", "\\u003c") : code;
  },
});

builder.formats.svg = { label: { en: "SVG", ja: "SVG" }, language: "html" };
builder.formats.data = { label: { en: WORDS.en.tabData, ja: WORDS.ja.tabData }, language: "text" };
