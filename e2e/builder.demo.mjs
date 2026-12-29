// The builder page: each row of choices redraws the jersey and rewrites the code, the number and the name are fields, and nothing is wider than the screen.
import { expect, test } from "@playwright/test";

test("a choice redraws the jersey and rewrites the code", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto("/builder.html");
  await page.waitForSelector('html[data-ready="true"]');
  await expect(page.locator("#bld-stage > svg")).toBeVisible();
  const code = page.locator("#bld-code");
  await expect(code).toContainText('cut="hockey"');
  await expect(code).toContainText('name="Beaumont"');
  await expect(page.locator("#opt-name")).toHaveValue("Beaumont");
  const named = await page.locator("#bld-stage").innerHTML();
  await page.locator("#opt-name").fill("");
  await expect(code).not.toContainText("name=");
  expect(await page.locator("#bld-stage").innerHTML()).not.toBe(named);
  await page.locator("#opt-name").fill("Beaumont");
  await expect(code).toContainText('name="Beaumont"');
  expect(await page.locator("#bld-stage").innerHTML()).toBe(named);
  await page.locator('[data-option="cut"] button[data-value="soccer"]').click();
  await expect(code).not.toContainText("cut=");
  await expect(page.locator("#bld-stage title")).toContainText("Soccer shirt");
  await page.locator("#opt-number").fill("10");
  await page.locator("#opt-name").fill("Gray");
  await expect(page.locator("#bld-stage")).toContainText("number 10");
  await page.locator('#bld-formats button[data-format="iframe"]').click();
  await expect(code).toContainText("embed.html?colors=");
  await page.locator('#bld-formats button[data-format="module"]').click();
  await expect(code).toContainText("renderJersey");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("with Japanese chosen, the builder says its rows and the panel in Japanese", async ({ page }) => {
  await page.goto("/builder.html?lang=ja");
  await page.waitForSelector('html[data-ready="true"]');
  await expect(page.locator('[data-option="view"] button')).toHaveText(["前", "後ろ", "両面"]);
  await expect(page.locator('[data-option="pattern"] button').first()).toHaveText("無地");
  await expect(page.locator('#bld-formats button[data-format="data"]')).toHaveText("データURI");
});

test("the published rows and their sections come from the package", async ({ page }) => {
  await page.goto("/builder.html");
  await page.waitForSelector('html[data-ready="true"]');
  const expected = await page.evaluate(async () => {
    const { JERSEY_OPTIONS, JERSEY_OPTION_GROUPS } = await import("./dist/index.js");
    return Object.keys(JERSEY_OPTION_GROUPS).map((group) => ({
      group,
      ids: JERSEY_OPTIONS.filter((row) => row.group === group).map((row) => row.id).sort(),
    }));
  });
  const actual = await page.locator("#bld-groups > [data-group]").evaluateAll((groups) => groups.map((group) => ({
    group: group.dataset.group,
    ids: [...group.querySelectorAll("[data-option]")].map((row) => row.dataset.option).sort(),
  })));
  expect(actual).toEqual(expected);
});

test("a shared link keeps the changes, cleared fields and selected format", async ({ page }) => {
  await page.goto("/builder.html?cut=baseball&palette=Sky+and+white");
  const code = page.locator("#bld-code");
  await expect(code).toContainText('colors="#6cace4,#ffffff,#1c2c5b"');
  await page.locator("#opt-name").fill("");
  await page.locator('[data-section="colours"]').click();
  await page.locator("#opt-body").fill("#112233");
  await page.locator('[data-section="kit"]').click();
  await page.locator("#opt-kit").click();
  await expect(code).toContainText('colors="#112233,#ffffff,#1c2c5b"');
  await expect(code).toContainText('kit="true"');
  await page.locator('[data-format="svg"]').click();
  const svg = await code.textContent();
  const drawing = await page.locator("#bld-stage").innerHTML();
  const link = page.url();
  await page.goto("/builder.html");
  await page.goto(link);
  await expect(page.locator("#opt-name")).toHaveValue("");
  await expect(page.locator('[data-format="svg"]')).toHaveAttribute("aria-selected", "true");
  expect(await code.textContent()).toBe(svg);
  expect(await page.locator("#bld-stage").innerHTML()).toBe(drawing);
  await page.locator("#bld-reset").click();
  await expect(page.locator("#opt-name")).toHaveValue("Beaumont");
});

test("text stays inside the drawing and the copied attributes", async ({ page }) => {
  await page.goto("/builder.html");
  const name = 'A" <b>{B}';
  await page.locator("#opt-name").fill(name);
  const code = page.locator("#bld-code");
  await expect(code).toContainText('name="A&quot; &lt;b&gt;{B}"');
  await expect(page.locator("#bld-stage b")).toHaveCount(0);
  await page.locator('[data-format="svelte"]').click();
  await expect(code).toContainText('name="A&quot; &lt;b&gt;&#123;B&#125;"');
  await page.locator('[data-format="url"]').click();
  expect(new URL(await code.textContent()).searchParams.get("name")).toBe(name);
});

test("the Angular template keeps special characters inside the title", async ({ page }) => {
  await page.goto("/builder.html");
  await page.locator('[data-section="description"]').click();
  await page.locator("#opt-title").fill(`A\`{B}\\<C>\${D}`);
  await page.locator('[data-format="angular"]').click();
  await expect(page.locator("#bld-code")).toContainText('title="A\\`&#123;B&#125;\\\\&lt;C&gt;\\$&#123;D&#125;"');
});

test("a shared name stays valid text when it ends in half a character", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/builder.html");
  const name = page.locator("#opt-name");
  await name.evaluate((input) => {
    input.value = "A\ud800";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(name).toHaveValue("A\ufffd");
  await expect(page.locator("#bld-code")).toContainText('name="A\ufffd"');
  const link = page.url();
  expect(new URLSearchParams(new URL(link).hash.slice(1)).get("name")).toBe("A\ufffd");
  await page.goto("/builder.html");
  await page.goto(link);
  await expect(name).toHaveValue("A\ufffd");
  await page.goto("/builder.html?name=ABCDEFGHIJKLM%F0%9F%8F%92");
  await expect(page.locator("#bld-code")).toContainText('name="ABCDEFGHIJKLM"');
  await page.locator('[data-format="data"]').click();
  await expect(page.locator("#bld-code")).toHaveText(/^data:image\/svg\+xml/);
  expect(errors).toEqual([]);
});

test("resetting one colour restores the selected palette in the field and drawing", async ({ page }) => {
  await page.goto("/builder.html");
  await page.locator('[data-section="colours"]').click();
  const body = page.locator("#opt-body");
  const preview = page.locator("#bld-stage");
  await expect(body).toHaveValue("#af1e2d");
  const original = await preview.innerHTML();
  await body.fill("#112233");
  await expect(page.locator("#bld-code")).toContainText('colors="#112233,#ffffff,#192168"');
  expect(await body.evaluate((input) => input.defaultValue)).toBe("#af1e2d");
  expect(await preview.innerHTML()).not.toBe(original);
  await page.locator('[data-option="body"] button').click();
  await expect(body).toHaveValue("#af1e2d");
  await expect(page.locator("#bld-code")).toContainText('colors="#af1e2d,#ffffff,#192168"');
  expect(await preview.innerHTML()).toBe(original);
});
