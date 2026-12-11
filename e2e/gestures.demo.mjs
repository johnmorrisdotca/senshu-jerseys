// The family's gesture check (kazoku-ui checkGestures) on both interactive views: turn, roll, keys, wheel, pinch, the moves and fit.
import { expect, test } from "@playwright/test";
import { checkGestures } from "@johnmorrisdotca/kazoku-ui/testing";

const VIEWS = [
  ["the designer", "/judogi.html?mode=jacket&belt=black", "#judo-turntable", "#judo-bar", "judo-stage"],
  ["the Uniforms page", "/uniforms.html?garment=jacket", "#uni-turntable", "#uni-bar", "uni-stage"],
];

for (const [name, url, view, controls, stage] of VIEWS) {
  test(`${name}: every gesture the family has`, async ({ page }) => {
    test.skip(test.info().project.name !== "chromium-desk", "A mouse and a keyboard");
    test.setTimeout(240_000);
    await page.goto(url);
    await expect(page.locator(`#${stage} canvas`)).toBeVisible();
    await page.locator(controls).evaluate((el) => el.pause());
    await page.locator(view).scrollIntoViewIfNeeded();
    await page.locator(view).focus();
    const report = await checkGestures(page, view, { controls });
    expect(report.length).toBeGreaterThan(5);
  });
}
