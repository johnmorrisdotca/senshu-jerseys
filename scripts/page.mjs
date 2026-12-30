// The demo's pages, made from demo/*.html and the family's shared head, header, footer and language chooser. The Pages build (site.mjs) writes
// them into site/, and the dev server (dev.mjs) serves the same text, so the tests play the page that is published.
import { readFileSync } from "node:fs";

import { transformSync } from "esbuild";

import { WORDS } from "../demo/words.js";
import { FAMILY_EMBED_BUILDER_WORDS, FAMILY_SCRIPT, familyFooter, familyHead, familyHeader, familyUnreviewed, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageCreditsHtml, pageHeaderHtml, pageTitle } from "@johnmorrisdotca/kazoku-ui/page-frame";

const id = "senshu-jerseys";
const NOTICE = "https://github.com/johnmorrisdotca/senshu-jerseys/blob/main/NOTICE.md";
const CREDITS = {
  en: "Drawings by Senshu Jerseys (MIT).",
  ja: "図版は Senshu Jerseys が制作（MITライセンス）。",
};

/** A page's text with the family's blocks put in where its comments say. The page's words (both languages) are the table in demo/words.js. */
function withFamily(html, texts, credits = CREDITS, words = WORDS) {
  const title = pageTitle(texts.en, "en");
  const head = familyHead({ id, title, description: texts.en.description })
    .replace("<title>", `<title data-text-en="${title}" data-text-ja="${pageTitle(texts.ja, "ja")}">`);
  const links = [
    ...(credits === CREDITS ? [{ href: "index.html", say: "navTry" }] : []),
    { href: "docs/index.html", say: "pageDocs" },
    { href: "api.html", say: "pageApi" },
  ];
  return html
    .replace("<!--family:head-->", head)
    .replace("<!--family:header-->", familyHeader({ id, links }))
    .replace("<!--frame:header-->", pageHeaderHtml(texts, { meta: true }))
    .replace("<!--frame:credits-->", pageCreditsHtml(credits, { href: NOTICE }))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", familyFooter({ id, credits: credits.en, creditsJa: credits.ja, creditsHref: NOTICE }))
    .replace(
      /<!--family:scripts ([\w.-]+)-->/,
      (_, script) => `<script>${FAMILY_SCRIPT}</script>\n<script>window.senshuLanguage = familyLanguage({ id: ${JSON.stringify(id)}, words: ${JSON.stringify(words)}, onChange: function (lang) { window.dispatchEvent(new CustomEvent("senshu-language", { detail: lang })); } });</script>\n<script>(function () { var link = document.querySelector('header [data-say="pageDocs"]'); var set = function (lang) { link.setAttribute("href", lang === "ja" ? "docs/ja/index.html" : "docs/index.html"); }; set(window.senshuLanguage.lang); window.addEventListener("senshu-language", function (event) { set(event.detail); }); })();</script>\n<script type="module">import "./kazoku-ui/language-picker/define.js"; import "./kazoku-ui/theme-switch/define.js"; import "./kazoku-ui/menu/define.js"; import "./kazoku-ui/page-frame/define.js";</script>${script === "none" ? "" : `\n<script type="module" src="${script}"></script>`}`,
    );
}

/** demo/index.html, the playground. */
export function renderIndex() {
  const html = withFamily(readFileSync(new URL("../demo/index.html", import.meta.url), "utf8"), {
    en: { name: "Senshu Jerseys 選手", what: "Sports jerseys as SVG", description: "Jerseys, sweaters, kits, caps, helmets and retired-number banners as SVG strings, front and back, with optional 2.5D turning and a custom element. Zero dependencies." },
    ja: { name: "選手 Senshu Jerseys", what: "スポーツユニフォームのSVG", description: "ユニフォーム、キャップ、ヘルメット、永久欠番バナーの表と裏をSVGで描画します。2.5Dの回転表示とカスタム要素にも対応し、依存関係はありません。" },
  }, { en: WORDS.en.credits, ja: WORDS.ja.credits });
  return withFamilyTabs(html, {
    id, docs: "docs/index.html", api: "api.html",
    own: [{ id: "gallery", en: "Gallery", ja: "ギャラリー" }],
  });
}

/** demo/judogi.html, the judogi designer. */
export function renderJudogi() {
  return withFamily(readFileSync(new URL("../demo/judogi.html", import.meta.url), "utf8"), {
    en: { name: "Senshu Jerseys", what: "Judogi designer", description: "Jacket, trousers and belt as SVG. Contest white or blue, rank belts, named sizes, pieces or a worn suit." },
    ja: { name: "選手 Senshu Jerseys", what: "柔道着デザイナー", description: "試合用の白・青の柔道着と、級や段に応じた帯をSVGで描画します。上衣、下穿き、帯を個別に、または着用した状態で表示できます。" },
  });
}

/** demo/uniforms.html, every garment side by side. */
export function renderUniforms() {
  return withFamily(readFileSync(new URL("../demo/uniforms.html", import.meta.url), "utf8"), {
    en: { name: "Senshu Jerseys", what: "Martial arts uniforms", description: "Every martial-arts garment side by side, each wearing a belt you choose: judogi and belts, turning in 3D." },
    ja: { name: "選手 Senshu Jerseys", what: "武道着と帯の一覧", description: "武道着を並べて見比べられます。好きな帯を選び、柔道着と帯を3Dで回転させて確認できます。" },
  });
}

/** demo/builder.html, the standalone jersey builder and code panel. */
export function renderBuilder() {
  const texts = {
    en: { name: "Senshu Jerseys", what: "Build a jersey and copy the code", description: "Choose the cut, the pattern, the colours, the number and the name, see the jersey, and copy the code that puts it in a page: a custom element, a frame, a module, an SVG or a data address." },
    ja: { name: "選手 Senshu Jerseys", what: "ユニフォーム作成とコードのコピー", description: "形、柄、色、背番号、名前を選んでユニフォームを作成し、ウェブページに組み込むコードをコピーできます。" },
  };
  const words = {
    en: { ...FAMILY_EMBED_BUILDER_WORDS.en, ...WORDS.en },
    ja: { ...FAMILY_EMBED_BUILDER_WORDS.ja, ...WORDS.ja },
  };
  return withFamily(readFileSync(new URL("../demo/builder.html", import.meta.url), "utf8"), texts, CREDITS, words);
}

/** demo/embed.html, the frame a page puts in an iframe. */
export function renderEmbed() {
  return readFileSync(new URL("../demo/embed.html", import.meta.url), "utf8")
    .replace("<!--frame:credits-->", pageCreditsHtml(CREDITS, { embed: true, href: NOTICE }));
}

/** The family's background module as the plain JavaScript the demo's preview imports when a background is chosen (the module is TypeScript, copied from taisen-brackets into scripts/; the demo is the only thing that loads it). */
export function backgroundsModule() {
  return transformSync(readFileSync(new URL("family-backgrounds.ts", import.meta.url), "utf8"), { loader: "ts", format: "esm" }).code;
}
