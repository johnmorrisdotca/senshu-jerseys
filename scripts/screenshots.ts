// Takes the README's pictures into docs/images, as webp made in the browser: the seven cuts front, back and in line (each cut on the ground of its own sport), a hockey sweater turned through
// seven angles, the officials, the hockey patterns, the caps and helmets, the retired-number banners, the championship banners, a women's and a men's cut, a national layout, and jerseys on a phone (each light and dark). Every sheet stands on the family's shared backgrounds
// (scripts/family-backgrounds.ts, drawn in code, copied from taisen-brackets and never edited here), in the dark or the light variant, and its labels and line drawings take the ink the
// background returns, so they read. The grid runs edge to edge, every row is full, and a sheet may be cut into zones that each have a background of their own (the cuts, one ground per sport).
// It serves the demo on port 7302, or TEST_PORT (this package's own block, tests and tools from 7301 up) and stops the server it started. It needs a build (`pnpm screenshots` builds first).
// IMAGES_OUT writes somewhere else than docs/images; ONLY=name,name takes some; PRESET=name puts one background behind every zone of the sheets taken (to try them: use it with IMAGES_OUT).
// It also takes the family's thumbnail, dark thumbnail and icon (docs/images/thumbnail.png, thumbnail-dark.png, icon.png; scripts/family-thumbnail.mjs): `--thumbnail` (or ONLY=thumbnail) takes only those three.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

import type { BannerShape, CutId, CapOptions, HelmetKind, JerseyOptions, TitleBannerOptions, ViewId } from "../src/index.ts";
import { BACKGROUND_PRESETS, backgroundSvg, type BackgroundPresetName } from "./family-backgrounds.ts";
import { captureDrawing, composeThumbnails } from "./family-thumbnail.mjs";

type Library = typeof import("../src/index.ts");
type Turn = typeof import("../src/turn-entry.ts");
type Officials = typeof import("../src/presets/officials.ts");
type HockeyPatterns = typeof import("../src/presets/hockey-patterns.ts");
type Scheme = "light" | "dark";
type Zone = { preset: BackgroundPresetName; cols?: [number, number]; rows?: [number, number]; intensity?: number };
type Sheet = {
  width: number;
  cols: number;
  rows: number[];
  gap?: number;
  pad?: number;
  scheme?: Scheme;
  phone?: boolean;
  zones: Zone[];
  seed?: number;
  scale?: number;
};
type ThumbnailItem = ["cap", CapOptions] | ["jersey", JerseyOptions];

const root = fileURLToPath(new URL("..", import.meta.url));
const out = process.env.IMAGES_OUT ?? `${root}docs/images`;
const only = process.argv.includes("--thumbnail") ? ["thumbnail"] : process.env.ONLY ? process.env.ONLY.split(",") : null;
const override = BACKGROUND_PRESETS.find((preset) => preset === process.env.PRESET);
if (process.env.PRESET !== undefined && override === undefined) throw new Error(`PRESET ${process.env.PRESET} is not one of the family's backgrounds`);
mkdirSync(out, { recursive: true });
const port = Number(process.env.TEST_PORT ?? 7302);
const server = spawn(process.execPath, ["scripts/dev.ts"], { cwd: root, env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
try {
  await new Promise<void>((resolve, reject) => {
    const started = Date.now();
    const poll = async () => {
      try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) return resolve(); } catch { /* not up yet */ }
      if (Date.now() - started > 8000) return reject(new Error("the demo server did not start"));
      setTimeout(poll, 150);
    };
    poll();
  });
  const browser = await chromium.launch();
  /** Photographs a page element as a webp, made in the browser (no tool beyond Chromium), small enough for a README. */
  const webp = async (png: Buffer, file: string) => {
    const page = await browser.newPage();
    const base64 = await page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext("2d")!.drawImage(image, 0, 0);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.82));
      const reader = new globalThis.FileReader();
      reader.readAsDataURL(blob!);
      await new Promise((done) => { reader.onloadend = done; });
      return String(reader.result).split(",")[1];
    }, png.toString("base64"));
    await page.close();
    writeFileSync(file, Buffer.from(base64, "base64"));
  };
  /**
   * Opens the demo, replaces the page by a grid of equal cells the callback fills from the built package, and photographs it, standing on the family's backgrounds.
   * Every row is full (the cell count is `cols` times the number of `rows`), each row has its own height and the grid runs edge to edge, so no picture has a ragged last row or a band of empty paper.
   * `zones` says which preset stands behind which cells: `{ preset, cols: [from, to], rows: [from, to], intensity }` (all the cells by default). Each zone is drawn at its own size in the variant of the scheme,
   * and a cell takes the ink its zone returns (the cell's text colour, so a line-look jersey draws in it too, and `--muted` for a caption). The callback gets (S: Library, _T: Turn, O: Officials): the package, its turn and its officials' presets.
   */
  const sheet = async (name: string, { width, cols, rows, gap = 6, pad = 14, scheme = "light", phone = false, zones, seed = 1, scale = 2 }: Sheet, make: (library: Library, turn: Turn, officials: Officials, patterns: HockeyPatterns) => string) => {
    if (only && !only.includes(name)) return;
    const height = pad * 2 + rows.reduce((a, b) => a + b, 0) + gap * (rows.length - 1);
    const colW = (width - 2 * pad - gap * (cols - 1)) / cols;
    const colAt = (i: number) => (i <= 0 ? 0 : i >= cols ? width : pad + i * (colW + gap) - gap / 2);
    const rowAt = (i: number) => (i <= 0 ? 0 : i >= rows.length ? height : pad + rows.slice(0, i).reduce((a, b) => a + b, 0) + i * gap - gap / 2);
    const placed = zones.map((zone, n) => {
      const [c0, c1] = zone.cols ?? [0, cols];
      const [r0, r1] = zone.rows ?? [0, rows.length];
      const x0 = colAt(c0), x1 = colAt(c1), y0 = rowAt(r0), y1 = rowAt(r1);
      const w = Math.round(x1 - x0), h = Math.round(y1 - y0);
      const made = backgroundSvg(override ?? zone.preset, { width: w, height: h, theme: scheme, seed: seed + n, ...(zone.intensity === undefined ? {} : { intensity: zone.intensity }), id: `bg-${name}-${n}` });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:${Math.round(x0)}px;top:${Math.round(y0)}px;z-index:0" aria-hidden="true"><defs>${made.defs}</defs><rect width="${w}" height="${h}" fill="${made.ink.base}"/>${made.body}</svg>`;
      return { svg, ink: { text: made.ink.text, muted: made.ink.muted }, c0, c1, r0, r1 };
    });
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, hasTouch: phone, isMobile: phone, deviceScaleFactor: scale, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.waitForSelector("#stage svg");
    await page.evaluate(async ({ source, cols, rows, gap, pad, width, placed }) => {
      const S = await import("/dist/index.js" as string) as typeof import("../src/index.ts");
      const T = await import("/dist/turn-entry.js" as string) as typeof import("../src/turn-entry.ts");
      const O = await import("/dist/presets/officials.js" as string) as typeof import("../src/presets/officials.ts");
      const H = await import("/dist/presets/hockey-patterns.js" as string) as typeof import("../src/presets/hockey-patterns.ts");
      const box = document.createElement("div");
      box.id = "sheet";
      box.style.cssText = `position:relative;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));grid-template-rows:${rows.map((h) => `${h}px`).join(" ")};gap:${gap}px;padding:${pad}px;width:${width}px;box-sizing:border-box;font:600 11px system-ui,sans-serif`;
      box.innerHTML = placed.map((z) => z.svg).join("") + new Function("S", "T", "O", "H", `return (${source})(S, T, O, H)`)(S, T, O, H);
      const cells = [...box.children].filter((cell): cell is HTMLElement => cell.tagName === "FIGURE");
      cells.forEach((cell, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const zone = placed.find((z) => col >= z.c0 && col < z.c1 && row >= z.r0 && row < z.r1)!;
        cell.style.cssText += `;position:relative;z-index:1;color:${zone.ink.text};--muted:${zone.ink.muted}`;
      });
      document.body.replaceChildren(box);
    }, { source: make.toString(), cols, rows, gap, pad, width, placed });
    await webp(await (await page.$("#sheet"))!.screenshot({ type: "png" }), `${out}/${name}.webp`);
    await context.close();
  };
  // (Each function is sent to the page as text, so each carries what it uses.)
  // The seven cuts, front, back and in one line, one column each.
  const cuts = (S: Library) => {
    const cuts = ["hockey", "baseball", "basketball", "football", "soccer", "rugby", "handball"] as const;
    const look: (JerseyOptions & { cl?: string })[] = [
      { colors: ["#af1e2d", "#ffffff", "#192168"] },
      { colors: ["#f4f0e4", "#1b2a6b"], pattern: "pinstripes", cl: "button" },
      { colors: ["#1f3a8a", "#f4f0e4", "#e8b900"] },
      { colors: ["#0b6e4f", "#f4f0e4", "#e8b900"], sleeveStripes: 2 },
      { colors: ["#6cace4", "#ffffff"], pattern: "stripes", stripeCount: 9 },
      { colors: ["#14181c", "#ffffff"] },
      { colors: ["#c8102e", "#f4f0e4", "#1b2a6b"], pattern: "halves" },
    ];
    const row = (view: ViewId, extra: JerseyOptions = {}) => cuts.map((cut, i) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${S.renderJersey({ cut, ...look[i], number: [9, 3, 23, 12, 10, 8, 7][i], name: ["Beaumont", "Ruthven", "Morris", "Larocque", "Gray", "Tui", "Moreau"][i], view, size: 168, ...extra })}</figure>`).join("");
    return row("front") + row("back") + row("front", { look: "line", size: 96 });
  };
  // Four jerseys on a phone, two by two.
  const phoneCells = (S: Library) => (["hockey", "soccer", "basketball", "baseball"] as const).map((cut, i) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${S.renderJersey({ cut, colors: [["#af1e2d", "#ffffff", "#192168"], ["#6cace4", "#ffffff"], ["#1f3a8a", "#f4f0e4"], ["#f4f0e4", "#1b2a6b"]][i], pattern: cut === "soccer" ? "stripes" : cut === "baseball" ? "pinstripes" : "solid", number: [9, 10, 23, 3][i], name: ["Beaumont", "Gray", "Morris", "Ruthven"][i], view: "both", size: 150 })}</figure>`).join("");
  // A hockey sweater as a garment with volume, turned from the front through the side to the back, in one row of seven.
  const turned = (_S: Library, T: Turn) => [0, 30, 60, 90, 120, 150, 180].map((yaw) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${T.jerseyFrame({ cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], number: 9, name: "Beaumont", volume: true, yaw, size: 170 })}</figure>`).join("");
  // Officials: eight of the shirts, front (with the preset's id under it) and back (a made-up name and the number, the name straight as an official wears it).
  const officials = (S: Library, _T: Turn, O: Officials) => {
    S.usePresets(O.OFFICIALS);
    const ids = ["ref:nhl-modern-referee", "ref:nhl-modern-linesman", "ref:nba-modern", "ref:nfl", "ref:soccer-yellow", "ref:soccer-cyan", "ref:mlb-umpire-navy-protector", "ref:rugby-union-yellow"];
    const names = ["Beaumont", "Okafor", "Lindqvist", "Tanaka", "Marchetti", "Hollis", "Duval", "Reyes"];
    const one = (id: string, i: number, view: ViewId) => `<figure style="margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center">${S.renderJersey({ ...S.presetOptions(id), number: 14 + i * 7, name: names[i], nameArch: "straight", view, size: 158 })}${view === "front" ? `<figcaption style="margin-top:2px;color:var(--muted);font-size:11px">${id.slice(4)}</figcaption>` : ""}</figure>`;
    return ids.map((id, i) => one(id, i, "front")).join("") + ids.map((id, i) => one(id, i, "back")).join("");
  };
  // Caps (front, side), then football, hockey and batting helmets facing both ways, in the colours of Canada, the USA and Japan.
  const gear = (S: Library) => {
    const teams = [["#d52b1e", "#ffffff", "#0b2a6a"], ["#0b2a6a", "#ffffff", "#c8102e"], ["#ffffff", "#bc002d", "#1b2a6b"], ["#ffffff", "#d52b1e", "#d52b1e"], ["#c8102e", "#0b2a6a", "#ffffff"], ["#1f3a8a", "#ffffff", "#bc002d"]];
    const tones = ["solid", "two-tone", "solid", "two-tone", "solid", "two-tone"] as const;
    const letters = ["CAN", "USA", "JPN", "CAN", "USA", "JPN"];
    const kinds = ["football", "hockey", "batting"] satisfies HelmetKind[];
    const f = (svg: string) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${svg}</figure>`;
    return teams.map((c, i) => f(S.renderCap({ colors: c, tone: tones[i], initials: letters[i], size: 150 }))).join("")
      + teams.map((c, i) => f(S.renderCap({ colors: c, tone: tones[i], initials: letters[i], view: "side", size: 150 }))).join("")
      + teams.map((c, i) => f(S.renderHelmet({ kind: kinds[i % 3], colors: c, mark: i % 2 === 0 ? "number" : "star", number: [12, 9, 4, 27, 88, 17][i], size: 150 }))).join("")
      + teams.map((c, i) => f(S.renderHelmet({ kind: kinds[(i + 1) % 3], colors: c, mark: i % 2 === 0 ? "star" : "number", number: [34, 5, 21, 7, 10, 99][i], facing: "left", size: 150 }))).join("");
  };
  // Retired-number banners: three shapes in six sets of colours, the sweater above where the shape has room, and the same six again with the colours turned round.
  const banners = (S: Library) => {
    const sets: [BannerShape, string[], number, string, string, CutId][] = [
      ["rectangle", ["#d52b1e", "#ffffff", "#0b2a6a"], 9, "Beaumont", "1948-1963", "hockey"],
      ["pennant", ["#0b2a6a", "#ffffff", "#c8102e"], 12, "Brennan", "Retired 1972", "football"],
      ["shield", ["#1f3a8a", "#ffffff", "#bc002d"], 10, "Tanaka", "2001-2016", "soccer"],
      ["rectangle", ["#0b2a6a", "#ffffff", "#c8102e"], 4, "Ashworth", "1931-1947", "baseball"],
      ["shield", ["#d52b1e", "#ffffff", "#0b2a6a"], 33, "Fontaine", "1979-1996", "basketball"],
      ["pennant", ["#bc002d", "#ffffff", "#1b2a6b"], 99, "Suzuki", "Retired 1999", "hockey"],
    ];
    const one = ([shape, colors, number, name, years, cut]: (typeof sets)[number], flip: boolean) => {
      const c = flip ? [colors[1], colors[0], colors[2]] : colors;
      return `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${S.renderBanner({ shape, colors: c, number, name, years, sweater: { cut, colors: [c[1], c[0], c[2]], pattern: cut === "baseball" ? "pinstripes" : "solid" }, size: 200 })}</figure>`;
    };
    return sets.map((s) => one(s, false)).join("") + sets.map((s) => one(s, true)).join("");
  };
  // A women's cut beside the men's, the hockey sweater from the front and the back.
  const fitted = (S: Library) => (["front", "back"] as const).map((view) => (["mens", "womens"] as const).map((fit) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${S.renderJersey({ cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], number: 9, name: "Beaumont", fit, view, size: 200 })}</figure>`).join("")).join("");
  // One national layout: Canada's own mark and flag set along the diagonal, the front and the back.
  const national = (S: Library) => (["front", "back"] as const).map((view) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${S.renderJersey({ cut: "hockey", colors: ["#ffffff", "#d52b1e", "#ffffff"], national: "canada:diagonal", number: 9, name: "Beaumont", view, size: 240 })}</figure>`).join("");
  // Championship banners: a pennant and a garden flag in the colours of each set, the honour, the years.
  const titles = (S: Library) => ([
    { colors: ["#041e42", "#ff4c00"], title: "Stanley Cup", subtitle: "Champions", years: [1984, 1985, 1987, 1988, 1990] },
    { colors: ["#0b2a6a", "#c8102e", "#ffffff"], title: "Senshu", subtitle: "Champions", years: [1948, 1952, 1961] },
    { colors: ["#1f3a8a", "#e8b900"], title: "Stanley Cup", subtitle: "Champions", years: "2001 2004 2009 2012" },
    { kind: "garden", colors: ["#041e42", "#ff4c00"], city: "SENSHU", club: "KESTREL", title: "Cup", subtitle: "Champions", years: [1984, 1988] },
    { kind: "garden", colors: ["#0b2a6a", "#c8102e", "#ffffff"], city: "NORTHWIND", club: "GULLS", title: "League", subtitle: "Champions", years: [1972, 1979, 1983] },
    { kind: "garden", colors: ["#c8102e", "#ffffff"], city: "KOBE", club: "RAIJIN", title: "Shield", subtitle: "Champions", years: [1996] },
  ] satisfies TitleBannerOptions[]).map((o) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${S.renderTitleBanner({ size: 200, ...o })}</figure>`).join("");
  // The 2026 hockey patterns, home and away: shrinking bands with a pointed yoke, and sawtooth sleeves. The front above, with the preset's name, and the back below.
  const patterns = (S: Library, _T: Turn, _O: Officials, H: HockeyPatterns) => {
    S.usePresets(H.HOCKEY_PATTERNS);
    const ids = H.HOCKEY_PATTERNS.map((p) => p.id);
    const label = (id: string) => S.presetOptions(id) && H.HOCKEY_PATTERNS.find((p) => p.id === id)!.team + (id.endsWith("home") ? ", home" : ", away");
    const one = (id: string, i: number, view: ViewId) => `<figure style="margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center">${S.renderJersey({ ...S.presetOptions(id), number: [9, 17, 19, 88][i], name: ["Beaumont", "Okafor", "Tanaka", "Lindqvist"][i], view, size: 210 })}${view === "front" ? `<figcaption style="color:var(--muted)">${label(id)}</figcaption>` : ""}</figure>`;
    return ids.map((id, i) => one(id, i, "front")).join("") + ids.map((id, i) => one(id, i, "back")).join("");
  };
  // The judogi: the white jacket with a black belt and its trousers turned a little, as product photographs show them, the blue suit
  // worn, and the white jacket from the back with a brown belt. Each is the garment with volume, drawn by the package.
  const judogi = (S: Library) => [
    S.renderJudogi({ mode: "jacket", belt: "black", yaw: 20, width: 250 }),
    S.renderJudogi({ mode: "pants", yaw: 20, width: 172 }),
    S.renderJudogi({ mode: "suit", colour: "blue", belt: "black", yaw: -20, width: 178 }),
    S.renderJudogi({ mode: "jacket", view: "back", belt: "brown", yaw: -15, width: 250 }),
  ].map((svg) => `<figure style="margin:0;display:flex;align-items:center;justify-content:center">${svg}</figure>`).join("");
  // Which preset stands behind which picture (dark and light variants): each cut on the ground of its sport (ice, infield, hardwood, turf, pitch), the officials under floodlights (midnight in the dark),
  // the caps and the helmets on an infield and on turf, the banners on royal purple (crimson in the dark), the phone's four jerseys on four grounds and the turned sweater on ice.
  const grounds = ["ice", "infield", "hardwood", "turf", "pitch", "turf", "hardwood"] satisfies BackgroundPresetName[];
  for (const scheme of ["light", "dark"] as const) {
    await sheet(`hero-desk-${scheme}`, { width: 1400, cols: 7, rows: [200, 200, 118], scheme, zones: grounds.map((preset, i) => ({ preset, cols: [i, i + 1], intensity: 0.9 })) }, cuts);
    await sheet(`phone-${scheme}`, { width: 390, cols: 2, rows: [200, 200], gap: 4, pad: 8, phone: true, scheme, zones: ([["ice", 0, 0], ["pitch", 1, 0], ["hardwood", 0, 1], ["infield", 1, 1]] as const).map(([preset, c, r]) => ({ preset, cols: [c, c + 1], rows: [r, r + 1], intensity: 0.9 })) }, phoneCells);
    await sheet(`turn-desk-${scheme}`, { width: 1400, cols: 7, rows: [250], scheme, zones: [{ preset: "ice", intensity: 0.9 }] }, turned);
    await sheet(`fit-desk-${scheme}`, { width: 1000, cols: 4, rows: [250], scheme, zones: [{ preset: "ice", intensity: 0.9 }] }, fitted);
    await sheet(`national-desk-${scheme}`, { width: 760, cols: 2, rows: [300], scheme, zones: [{ preset: "ice", intensity: 0.9 }] }, national);
    await sheet(`titles-desk-${scheme}`, { width: 1400, cols: 3, rows: [270, 270], scheme, zones: [{ preset: scheme === "dark" ? "crimson" : "royal", intensity: 0.9 }] }, titles);
    await sheet(`patterns-desk-${scheme}`, { width: 1000, cols: 4, rows: [280, 250], scheme, zones: [{ preset: "ice", intensity: 0.9 }] }, patterns);
    await sheet(`officials-desk-${scheme}`, { width: 1400, cols: 8, rows: [230, 215], scheme, zones: [{ preset: scheme === "dark" ? "midnight" : "floodlights", intensity: 0.9 }] }, officials);
    await sheet(`caps-desk-${scheme}`, { width: 1400, cols: 6, rows: [170, 170, 170, 170], scheme, zones: [{ preset: "infield", rows: [0, 2], intensity: 0.9 }, { preset: "turf", rows: [2, 4], intensity: 0.9 }] }, gear);
    await sheet(`judogi-desk-${scheme}`, { width: 1100, cols: 4, rows: [330], scheme, zones: [{ preset: scheme === "dark" ? "midnight" : "floodlights", intensity: 0.9 }] }, judogi);
    await sheet(`banners-desk-${scheme}`, { width: 1400, cols: 6, rows: [270, 270], scheme, zones: [{ preset: scheme === "dark" ? "crimson" : "royal", intensity: 0.9 }] }, banners);
  }
  // The row of gi besides judo, as the home page shows it (the Uniforms page's tiles: a karate gi for each sleeve and cut, a jiu-jitsu gi in each colour with plain, IBJJF-legal and covered-in
  // patches, each taekwondo collar and cut), photographed from the page itself once every picture is in, in the light and the dark. The pictures are made one at a time on one graphics context.
  for (const scheme of ["light", "dark"] as const) {
    if (only && !only.includes(`gi-desk-${scheme}`)) continue;
    const context = await browser.newContext({ viewport: { width: 1100, height: 900 }, colorScheme: scheme, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.locator("#gi-row").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelectorAll("#gi-row .gi-tile[data-ready='1']").length >= 21, null, { timeout: 120000 });
    await webp(await page.locator("#gi").screenshot({ type: "png" }), `${out}/gi-desk-${scheme}.webp`);
    await context.close();
  }
  // The family's thumbnail: a row of the package's own drawings with no background (a soccer shirt, a baseball jersey, the hockey sweater from the back with its name and
  // number, biggest, a basketball jersey and a cap), laid by scripts/family-thumbnail.mjs on the family's paper and its black cloth; the icon is the hockey sweater alone, from the front.
  const thumbnailRow = async (scheme: Scheme, items: ThumbnailItem[]) => {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.waitForSelector("#stage svg");
    await page.evaluate(async (items) => {
      const S = await import("/dist/index.js" as string) as typeof import("../src/index.ts");
      const row = document.createElement("div");
      row.id = "thumbnail-stage";
      row.style.cssText = "display:flex;align-items:center;gap:6px;padding:8px;width:max-content";
      row.innerHTML = items.map(([kind, options]) => (kind === "cap" ? S.renderCap(options) : S.renderJersey(options))).join("");
      document.body.replaceChildren(row);
    }, items);
    return { page, drawing: await captureDrawing(page, "#thumbnail-stage") };
  };
  if (!only || only.includes("thumbnail")) {
    const hockey: JerseyOptions = { cut: "hockey", colors: ["#af1e2d", "#ffffff", "#192168"], number: 9, name: "Beaumont" };
    const row: ThumbnailItem[] = [
      ["jersey", { cut: "soccer", colors: ["#6cace4", "#ffffff"], pattern: "stripes", stripeCount: 9, number: 10, size: 240 }],
      ["jersey", { cut: "baseball", colors: ["#f4f0e4", "#1b2a6b"], pattern: "pinstripes", number: 3, size: 240 }],
      ["jersey", { ...hockey, view: "back", size: 320 }],
      ["jersey", { cut: "basketball", colors: ["#1f3a8a", "#f4f0e4", "#e8b900"], number: 23, size: 240 }],
      ["cap", { colors: ["#0b6e4f", "#ffffff", "#e8b900"], tone: "two-tone", size: 200 }],
    ];
    const light = await thumbnailRow("light", row);
    const dark = await thumbnailRow("dark", row);
    const icon = await thumbnailRow("light", [["jersey", { ...hockey, size: 460 }]]);
    for (const picture of await composeThumbnails({ page: icon.page, root, light: light.drawing, dark: dark.drawing, icon: icon.drawing, label: "Senshu Jerseys 選手" })) console.log(picture.file, `${Math.round(picture.bytes / 1024)} KB`);
    for (const one of [light, dark, icon]) await one.page.close();
  }
  await browser.close();
  console.log(`pictures written to ${out}`);
} finally {
  server.kill();
}
