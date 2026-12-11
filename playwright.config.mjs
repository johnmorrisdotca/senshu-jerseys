// The demo's own tests: a real browser, real taps. `pnpm test:demo` builds the demo and runs them.
// The server is scripts/dev.mjs on port 7151: this package's block of ports is 7150 to 7174, and tests use 7151 and up.
import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { defineConfig, devices } from "@playwright/test";

// This package's ports are 7150 to 7174; tests use 7151 unless TEST_PORT names another (a worktree takes its own).
const port = Number(process.env.TEST_PORT ?? 7151);
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
// Every WebGL page is drawn in software (SwiftShader), never on the machine's graphics card: a test run once panicked a Mac's graphics driver. CI has no graphics card, so it needs no switch (with the switch its runners were too slow and the demo job timed out).
const gl = process.env.CI ? {} : { launchOptions: { args: [...SOFTWARE_GL_ARGS] } };
// WebKit has no software switch, so on a developer's machine it skips the pages that draw WebGL; CI (a hosted runner, no graphics card) plays them.
const webglPages = /(judogi|uniforms|freeze|gi|ground)\.demo/;

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.demo.mjs",
  fullyParallel: true,
  forbidOnly: true,
  workers: process.platform === "darwin" ? 1 : undefined,
  updateSnapshots: process.env.CI ? "none" : undefined,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, reducedMotion: "no-preference", locale: "en-US" },
  webServer: { command: "node scripts/dev.mjs --site", env: { PORT: String(port) }, url: `http://127.0.0.1:${port}/`, reuseExistingServer: false },
  projects: [
    { name: "chromium-phone", use: { ...devices["Desktop Chrome"], ...phone, ...gl } },
    { name: "chromium-desk", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 }, ...gl } },
    // WebKit on a desktop viewport with touch: `isMobile` is Chromium's to honour.
    { name: "webkit-phone", use: { ...devices["Desktop Safari"], viewport: phone.viewport, hasTouch: true }, testIgnore: process.env.CI ? undefined : webglPages },
  ],
});
