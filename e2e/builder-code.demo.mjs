// The Builder's code follows the reader's choices: change an option, and the code beside the preview says so, the
// preview takes it, and changing it back takes it out of the code again. A demo whose code ignored its options would
// teach the wrong code.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const site = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".wasm": "application/wasm",
};

async function serve(page) {
  await page.route("http://builder.test/**", (route) => {
    const { pathname } = new URL(route.request().url());
    const file = join(site, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
    if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({
      body: readFileSync(file),
      contentType: TYPES[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream",
    });
  });
}

const code = (page) => page.locator("#bld-code").textContent();
const preview = (page) => page.locator("#bld-stage").evaluate((stage) => stage.innerHTML);

test("changing an option rewrites the code, and the preview follows it", async ({ page }) => {
  test.setTimeout(60000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await serve(page);
  await page.goto("http://builder.test/builder.html?lang=en");
  await expect(page.locator("#bld-code")).not.toHaveText("");

  // Every button group of choices on the page, whichever options this package offers: press one not yet pressed.
  const groups = page
    .locator("#bld-groups [data-option]")
    .filter({ has: page.locator('button[aria-pressed="false"]') });
  const count = await groups.count();
  expect(count, "a builder with options offers at least one choice to press").toBeGreaterThan(0);
  const before = await code(page);
  let changed = null;
  for (let at = 0; at < count && changed === null; at += 1) {
    const group = groups.nth(at);
    // Which button of the group is pressed, by its place: a locator for "the pressed one" would find the new one after the press.
    const wasPlace = await group.locator("button").evaluateAll((buttons) => buttons.findIndex((button) => button.getAttribute("aria-pressed") === "true"));
    // The button itself is pressed, not found again by its value: a choice such as "none" may carry no value at all.
    const target = group.locator('button[aria-pressed="false"]').last();
    const value = await target.getAttribute("data-value");
    const previewBefore = await preview(page);
    await target.click();
    if ((await code(page)) !== before) changed = { group, wasPlace, value, previewBefore };
  }
  expect(changed, "pressing a choice changes the code").not.toBeNull();
  expect(await preview(page)).not.toBe(changed.previewBefore);
  // A choice with a value is written as that value, and the address carries it too, so a copied link opens the same page.
  if (changed.value) {
    expect(await code(page)).toContain(changed.value);
    await expect.poll(() => page.url()).toContain(`=${encodeURIComponent(changed.value).replaceAll("%20", "+")}`);
  }

  // Restoring the choice should restore both the code and the drawing.
  if (changed.wasPlace >= 0) {
    await changed.group.locator("button").nth(changed.wasPlace).click();
    expect(await code(page)).toBe(before);
    expect(await preview(page)).toBe(changed.previewBefore);
  }
  expect(errors).toEqual([]);
});

test("every format the page offers writes code for the same choices", async ({ page }) => {
  test.setTimeout(60000);
  await serve(page);
  await page.goto("http://builder.test/builder.html?lang=en");
  await expect(page.locator("#bld-code")).not.toHaveText("");
  await page.locator('[data-option="cut"] button[data-value="handball"]').click();
  const tabs = page.locator("#bld-formats [data-format]");
  const formats = [
    ["element", /^<script type="module".*element-define\.js/, 'cut="handball"'],
    ["module", /renderJersey\(\{/, '"cut": "handball"'],
    ["react", /useEffect/, 'cut="handball"'],
    ["vue", /onMounted/, 'cut="handball"'],
    ["angular", /@Component\(/, 'cut="handball"'],
    ["svelte", /onMount\(/, 'cut="handball"'],
    ["iframe", /^<iframe\s/, "cut=handball"],
    ["svg", /^<svg\s/, "Handball shirt"],
    ["data", /^data:image\/svg\+xml;charset=utf-8,/, "Handball%20shirt"],
    ["html", /^<!doctype html>/, 'cut="handball"'],
    ["url", /^https:\/\/.*\/embed\.html\?/, "cut=handball"],
  ];
  await expect(tabs).toHaveCount(formats.length);
  for (const [format, syntax, choice] of formats) {
    await page.locator(`#bld-formats [data-format="${format}"]`).click();
    const written = await code(page);
    expect(written, format).toMatch(syntax);
    expect(written, format).toContain(choice);
  }
});
