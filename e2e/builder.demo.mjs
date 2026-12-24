// The builder page: each row of choices redraws the jersey and rewrites the code, the number and the name are fields, and nothing is wider than the screen.
import { expect, test } from "@playwright/test";

test("a choice redraws the jersey and rewrites the code", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto("/builder.html");
  await page.waitForSelector('body[data-ready="true"]');
  await expect(page.locator('[data-testid="stage"] > svg')).toBeVisible();
  const code = page.locator('#embed-panel [part="code"]');
  await expect(code).toContainText('cut="hockey"');
  await page.locator('[data-choice="cut"] button[data-value="soccer"]').click();
  await expect(code).toContainText('cut="soccer"');
  await page.locator('[data-testid="number"]').fill("10");
  await page.locator('[data-testid="name"]').fill("Gray");
  await expect(page.locator('[data-testid="stage"]')).toContainText("number 10");
  await page.locator('#embed-panel button[data-kind="iframe"]').click();
  await expect(code).toContainText("embed.html?cut=soccer");
  await page.locator('#embed-panel button[data-kind="module"]').click();
  await expect(code).toContainText("renderJersey");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("with Japanese chosen, the builder says its rows and the panel in Japanese", async ({ page }) => {
  await page.goto("/builder.html?lang=ja");
  await page.waitForSelector('body[data-ready="true"]');
  await expect(page.locator('[data-choice="view"] button')).toHaveText(["前", "後ろ", "両面"]);
  await expect(page.locator('[data-choice="pattern"] button').first()).toHaveText("無地");
  await expect(page.locator('#embed-panel button[data-kind="data"]')).toHaveText("データURI");
});
