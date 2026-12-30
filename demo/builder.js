import { builder, jerseyOptions } from "./builder-code.js";
import { jerseyToParams, renderJersey } from "./dist/index.js";
import { WORDS } from "./words.js";

const byId = (id) => document.getElementById(id);
const language = window.senshuLanguage;
const sections = byId("builder-sections");
let active = Object.keys(builder.groups)[0];

function showSection() {
  for (const button of sections.children) {
    button.textContent = builder.groups[button.dataset.section][language.lang];
    button.setAttribute("aria-pressed", String(button.dataset.section === active));
  }
  for (const group of byId("bld-groups").children) group.hidden = group.dataset.group !== active;
}

for (const section of Object.keys(builder.groups)) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.section = section;
  button.addEventListener("click", () => {
    active = section;
    showSection();
  });
  sections.append(button);
}

// Older links used the palette's English name in the query string.
const query = new URLSearchParams(location.search);
const palettes = builder.options.find((option) => option.id === "colors");
const colors = palettes.choices.find((value) => palettes.choiceLabels.en[value] === query.get("palette"));
const start = { cut: "hockey", pattern: "stripes", view: "both", number: "9", name: "Beaumont", colors: colors ?? palettes.choices[0] };

// The builder writes the address on input, before the preview runs.
byId("bld-groups").addEventListener("input", ({ target }) => {
  if (target.type === "text" && !target.value.isWellFormed()) target.value = target.value.toWellFormed();
}, true);

builder.mount({
  words: WORDS,
  language: ({ onChange }) => {
    window.addEventListener("senshu-language", onChange);
    return language;
  },
  initial: { jersey: { ...start, ...builder.fromAddress(location.search, builder.options).settings } },
  colourDefault: (option) => byId(`opt-${option.id}`)?.defaultValue || "#000000",
  renderPreview: ({ stage, call, settings }) => {
    const options = jerseyOptions(call);
    stage.innerHTML = renderJersey(options);
    byId("builder-open").href = `embed.html?${jerseyToParams(options)}`;
    byId("builder-docs").href = language.lang === "ja" ? "docs/ja/index.html" : "docs/";
    showSection();
    byId("opt-number").inputMode = "numeric";
    byId("opt-number").maxLength = 2;
    byId("opt-name").maxLength = 14;
    byId("opt-front-text").maxLength = 14;
    const palette = settings.colors?.split(",") ?? ["#1f3a8a", "#f4f0e4", options.trim ?? "#f4f0e4"];
    for (const [index, key] of ["body", "trim", "accent"].entries()) {
      const input = byId(`opt-${key}`);
      input.defaultValue = palette[index];
      if (settings[key] === undefined) input.value = input.defaultValue;
    }
  },
});
