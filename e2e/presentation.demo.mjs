import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const views = [
  { name: "Jersey playground", path: "/", ready: "#stage svg", snapshot: "playground.png" },
  { name: "Jersey builder", path: "/builder.html", ready: 'html[data-ready="true"] #bld-stage svg', snapshot: "builder.png" },
  { name: "Judogi designer", path: "/judogi.html", ready: "#judo-stage canvas", snapshot: "judogi.png" },
  { name: "Uniforms gallery", path: "/uniforms.html", ready: "#uni-stage canvas", snapshot: "uniforms.png" },
  { name: "Jersey embed", path: "/embed.html", ready: '#frame[data-ready="true"] svg' },
  { name: "Documentation", path: "/docs/index.html", ready: "main h1" },
];

test.use({ colorScheme: "light", reducedMotion: "reduce" });
test.skip(({ browserName }) => browserName !== "chromium", "axe and image baselines run in Chromium");

for (const { name, path, ready, snapshot } of views) {
  test.describe(name, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      await expect(page.locator(ready)).toBeVisible({ timeout: 20_000 });
      await page.evaluate(() => document.fonts.ready);
    });

    test("meets automated WCAG accessibility checks", async ({ page }, testInfo) => {
      test.setTimeout(90_000);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      if (violations.length > 0) {
        await testInfo.attach("axe violations", { body: JSON.stringify(violations), contentType: "application/json" });
      }
      const unexpected = violations.flatMap(({ id, nodes }) => nodes
        // KAZOKU-UI-180 tracks this exact published light palette pair.
        .filter((node) => id !== "color-contrast" || !node.any.some(({ data }) =>
          data?.fgColor === "#6b6f68" && data?.bgColor === "#f4efe4"))
        .map(({ target, failureSummary }) => ({ rule: id, target, failure: failureSummary })));
      expect(unexpected).toEqual([]);
    });

    if (snapshot !== undefined) {
      test("matches the visual baseline", async ({ page }) => {
        test.skip(process.platform !== "linux" || process.arch !== "x64", "baselines use the Linux x64 browser image from CI");
        test.setTimeout(75_000);
        if (path === "/builder.html") await page.locator(ready).scrollIntoViewIfNeeded();
        if (path === "/uniforms.html") {
          // The gallery paints the tiles near the viewport one at a time.
          await page.waitForFunction(() => [...document.querySelectorAll(".uni-tiles .judo-tile")].every((tile) => {
            const { top, bottom } = tile.getBoundingClientRect();
            if (top >= window.innerHeight || bottom <= 0) return true;
            const image = tile.querySelector("img");
            return tile.getAttribute("data-ready") === "1" && image?.complete === true && image.naturalWidth > 0;
          }), undefined, { timeout: 30_000 });
        }
        await expect(page).toHaveScreenshot(snapshot, { animations: "disabled", caret: "hide", scale: "css", timeout: 20_000 });
      });
    }
  });
}
