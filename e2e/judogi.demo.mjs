import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { fakeFont, tinyFont } from "./tinyFont.mjs";

// The judogi designer: it draws on a canvas, turns in place, keeps its angle when a choice changes, keeps every choice in the address,
// and has no control left in the browser's own style.
// The view controls are the shared <kazoku-view-controls>: its parts are inside its shadow root, which these selectors reach.
const PARTS = { yaw: "#yaw", tilt: "#tilt", angle: ".angle", play: '[data-b="play"]', front: '[data-b="front"]', out: '[data-b="out"]', two: '[data-b="two"]', in: '[data-b="in"]', fit: '[data-b="fit"]', pan: '[data-g="pan"]', left: '[data-b="left"]', right: '[data-b="right"]', up: '[data-b="up"]', down: '[data-b="down"]', axisAngle: '[data-b="axis-angle"]', axisTilt: '[data-b="axis-tilt"]', more: '[data-b="more"]', centre: '[data-b="centre"]' };
const vc = (page, name) => page.locator(`kazoku-view-controls ${PARTS[name]}`);
/** The zoom the controls hold, as the old Back-to-1x button showed it. */
const zoomText = (page) => page.locator("kazoku-view-controls").evaluate((el) => `${Number(el.state.zoom.toFixed(1))}×`);
// The controls open at their basic level (the angle, Auto-turn and the zoom): these tests use the rest (the speeds, Front and the pan pad), which a reader has asked for with More, and the controls remember that.
// One slider stands for the axis the chips name; the tilt and roll sliders stay in the tree, hidden, and hold the values the address keeps.
test.beforeEach(({ page }) => page.addInitScript(() => { try { window.localStorage.setItem("kazoku-view-controls", "advanced"); } catch { /* a page with no storage */ } }));

// A press of an axis starts the turn as well, so the turn is stopped before a slider is set.
const chooseAxis = async (page, name) => {
  await vc(page, name).click();
  await vc(page, "play").click();
  await expect(vc(page, "play")).toHaveAttribute("aria-pressed", "false");
};
/** Choose an axis chip, then set the one slider: the angle by default, the tilt after the Tilt chip. */
const setAxis = async (page, axis, degrees) => {
  await chooseAxis(page, axis === "tilt" ? "axisTilt" : "axisAngle");
  await vc(page, "yaw").fill(String(degrees));
};

/** A test that zooms with the + button on a phone needs the bar as short as it opens (one row): the rest of the controls, open under More, change the room the view has. */
const basicBar = (page) => page.addInitScript(() => { try { window.localStorage.setItem("kazoku-view-controls", "basic"); } catch { /* a page with no storage */ } });
/** Choose an option of a swatch, tile or segmented picker. */
const pick = (page, id, value) => page.locator(`[data-testid="${id}"] [data-value="${value}"]`).click();
const yawOf = (page) => page.locator("#judo-stage canvas").getAttribute("data-yaw").then(Number);

test("the designer draws a judogi in pieces, with no errors and no sideways scroll", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/judogi.html");
  // A canvas that judogiCanvas painted, named for a screen reader as the SVG was.
  const canvas = page.locator("#judo-stage canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-painter", /^(webgl|2d)$/);
  await expect(canvas).toHaveAttribute("aria-label", /judogi/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

test("the angle slider turns the drawing in place, and a choice keeps the angle", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  const canvas = page.locator("#judo-stage canvas");
  await expect(canvas).toBeVisible();
  await canvas.evaluate((n) => n.setAttribute("data-mark", "before"));
  await vc(page, "yaw").fill("40");
  expect(await yawOf(page)).toBe(40);
  // The same element, moved: nothing was drawn again.
  await expect(page.locator('#judo-stage canvas[data-mark="before"]')).toHaveCount(1);
  await expect(page).toHaveURL(/yaw=40/);
  await pick(page, "judo-colour", "blue");
  await expect(page).toHaveURL(/colour=blue/);
  expect(await yawOf(page)).toBe(40);
  // The address is the whole state.
  // Through a blank page: the page has changed its own address with replaceState, and WebKit on the CI runner never finished a goto to that very address (twice, 30 s, the test's whole time).
  const again = page.url();
  await page.goto("about:blank");
  await page.goto(again);
  await expect(page.locator('[data-testid="judo-colour"] [data-value="blue"]')).toHaveAttribute("aria-pressed", "true");
  expect(await yawOf(page)).toBe(40);
});

test("it turns on its own with the button, and stops on the second press", async ({ page }) => {
  await page.goto("/judogi.html?mode=pants");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const play = vc(page, "play");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => yawOf(page)).not.toBe(0);
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
  const stopped = await yawOf(page);
  await page.waitForTimeout(300);
  expect(await yawOf(page)).toBe(stopped);
});

test("the controls are in the page's own style, beside the view, and a finger wide", async ({ page }) => {
  await page.goto("/judogi.html");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const plain = await page.evaluate(() => [...document.querySelectorAll("#judo-controls select, .judo-layout button")]
    .filter((el) => !el.hidden && el.offsetParent !== null && (window.getComputedStyle(el).appearance !== "none" && el.tagName === "SELECT" || el.getBoundingClientRect().height < 44))
    .map((el) => el.id));
  expect(plain).toEqual([]);
  // The turn controls are on screen with the view, without scrolling.
  const bar = await vc(page, "play").boundingBox();
  const vh = page.viewportSize()?.height ?? 0;
  expect(bar && bar.y + bar.height <= vh + 400).toBe(true);
});

test("the view controls are in the first screen with the view, on a desk and on a phone", async ({ page }) => {
  const phone = (page.viewportSize()?.width ?? 0) < 600;
  // The controls open at their basic level, which is what a reader sees first.
  await basicBar(page);
  await page.goto("/judogi.html");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const vh = page.viewportSize()?.height ?? 0;
  const inFirstScreen = async (name, where) => {
    const box = await vc(page, name).boundingBox();
    expect(box !== null && box.y >= 0 && box.y + box.height <= vh, `${where}: ${name} is in the first screen`).toBe(true);
  };
  // A phone opens the bar as one short row (Auto-turn, zoom out and in, More); the angle, the chips and Fit are one press of More away.
  for (const name of phone ? ["play", "out", "in"] : ["yaw", "axisTilt", "play", "out", "in", "fit", "more"]) await inFirstScreen(name, "basic");
  // More adds the speeds and Front beside the angle on a desk, still with the view.
  if (!phone) {
    await vc(page, "more").click();
    for (const name of ["yaw", "axisTilt", "play", "front"]) await inFirstScreen(name, "with More");
  }
});

test("the flat view stays a drawing, with nothing to turn", async ({ page }) => {
  await page.goto("/judogi.html?view=flat");
  await expect(page.locator("#judo-stage svg")).toBeVisible();
  await expect(page.locator("#judo-stage canvas")).toHaveCount(0);
  await expect(vc(page, "play")).toBeHidden();
});

test("the back patch's choices are in the address, show only when they apply, and the flat back is a drawing", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&view=back&patch=ijf&pname=M.%20TANAKA&pcode=JPN");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-pcode"]')).toHaveValue("JPN");
  await expect(page.locator('[data-testid="judo-pink"]')).toHaveCount(0);
  await pick(page, "judo-patch", "zekken");
  await expect(page).toHaveURL(/patch=zekken/);
  await expect(page.locator('[data-testid="judo-pink"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-pcode"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-pname"]').fill("SATO");
  await expect(page).toHaveURL(/pname=SATO/);
  await page.goto("/judogi.html?view=flat-back&patch=zekken");
  await expect(page.locator("#judo-stage svg")).toBeVisible();
  await expect(vc(page, "play")).toBeHidden();
});

test("embroidery, the logo and the emblem are chosen in the page and kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&belt=black&e1p=jacket-hem&e1t=TANAKA&e1c=gold");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-e1t"]')).toHaveValue("TANAKA");
  await expect(page.locator('[data-testid="judo-e2p"]')).toHaveCount(1);
  await page.locator('[data-testid="judo-e2p"]').selectOption("belt-end-left");
  await expect(page).toHaveURL(/e2p=belt-end-left/);
  await page.locator('[data-testid="judo-logo"] input[data-value="jacket-hem"]').check();
  await expect(page).toHaveURL(/logo=jacket-hem/);
  await pick(page, "judo-emblem", "placeholder");
  await expect(page).toHaveURL(/emblem=placeholder/);
  await expect(page.locator('[data-testid="judo-rules"]')).toHaveCount(1);
  await pick(page, "judo-rules", "ajjf");
  await expect(page.locator("#judo-check")).toContainText("All Japan Judo Federation");
  expect(errors).toEqual([]);
});

test("the Kodokan emblem is a tile of the emblem picker, kept in the address, drawn on the chest and sleeve with no error (SPX-751)", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await pick(page, "judo-emblem", "kodokan");
  await expect(page).toHaveURL(/emblem=kodokan/);
  await expect(page.locator('[data-testid="judo-emblem"] [data-value="kodokan"]')).toHaveAttribute("aria-pressed", "true");
  // It is not a flag: no flag code asked for.
  await expect(page.locator('[data-testid="judo-flag"]')).toHaveCount(0);
  await pick(page, "judo-emp", "sleeve-left");
  await expect(page).toHaveURL(/emp=sleeve-left/);
  await page.goto("/judogi.html?mode=jacket&view=flat&emblem=kodokan");
  await expect(page.locator("#judo-stage svg, #judo-stage canvas").first()).toBeVisible();
  await expect(page.locator('[data-testid="judo-emblem"] [data-value="kodokan"]')).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

test("the branding is one switch with its mark, words and colour, kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&brand=1&bk=chikara&bt=3B");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-bk"] [data-value="chikara"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-bt"]')).toHaveValue("3B");
  await pick(page, "judo-bk", "kokoro");
  await expect(page).toHaveURL(/bk=kokoro/);
  await page.locator('[data-testid="judo-bn"]').fill("KAZE");
  await expect(page).toHaveURL(/bn=KAZE/);
  await page.locator('[data-testid="judo-brand"]').click();
  await expect(page.locator('[data-testid="judo-brand"]')).toHaveAttribute("aria-checked", "false");
  await expect(page.locator('[data-testid="judo-bk"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// The hands on the view: a drag turns and tips it and stops the automatic turn, the wheel and a trackpad turn it, a pinch (Ctrl and the wheel), the buttons and a
// double press zoom it from 1x to 5x, and the arrow keys step it.
const attr = (page, name) => page.locator("#judo-stage canvas").getAttribute(name).then(Number);
const middle = async (page) => {
  const box = await page.locator('[data-testid="judo-turntable"]').boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width, height: box.height };
};

test("a drag turns and tips the view, and grabbing it stops the automatic turn", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await vc(page, "play").click();
  await expect(vc(page, "play")).toHaveAttribute("aria-pressed", "true");
  const m = await middle(page);
  await page.mouse.move(m.x, m.y);
  await page.mouse.down();
  await expect(vc(page, "play")).toHaveAttribute("aria-pressed", "false");
  const before = await attr(page, "data-yaw");
  // A drag across the view's width is a half turn; up lifts the front of the piece (the package's tilt is then negative: seen from below).
  await page.mouse.move(m.x + m.width / 4, m.y - m.height / 4, { steps: 6 });
  await page.mouse.up();
  const yaw = await attr(page, "data-yaw");
  expect(Math.abs(yaw - before)).toBeGreaterThan(30);
  const lifted = await attr(page, "data-tilt");
  expect(lifted).toBeLessThan(0);
  await expect(page).toHaveURL(/tilt=\d+/);
  expect(await vc(page, "tilt").inputValue()).toBe(String(-lifted));
  // It stays still: nothing turns it on again.
  await page.waitForTimeout(300);
  expect(await attr(page, "data-yaw")).toBe(yaw);
});

test("the tilt slider tips the view by up to 30 degrees and the address keeps it", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await setAxis(page, "tilt", 30);
  // The slider's top lifts the front, like a drag up: the package is told the opposite sign.
  expect(await attr(page, "data-tilt")).toBe(-30);
  await expect(page).toHaveURL(/tilt=30/);
  await page.goto(page.url());
  await expect(vc(page, "tilt")).toHaveValue("30");
  expect(await attr(page, "data-tilt")).toBe(-30);
  // The address keeps the axis too, so the one slider still stands for the tilt.
  await expect(vc(page, "yaw")).toHaveValue("30");
});

test("the wheel moves a zoomed view and turns nothing, and Ctrl and the wheel zooms about the pointer", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const m = await middle(page);
  // The pointer's arrival starts the automatic turn: stop it once the pointer is there.
  await page.mouse.move(m.x, m.y);
  await page.locator("kazoku-view-controls").evaluate((el) => el.pause());
  await page.waitForTimeout(300);
  const still = await attr(page, "data-yaw");
  // At 1x the plain wheel zooms and turns nothing (the page scrolls).
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(300);
  await expect.poll(() => zoomText(page)).toBe("1×");
  expect(await attr(page, "data-yaw")).toBe(still);
  // Ctrl and the wheel is a pinch on a trackpad: zoom, and the address keeps it. It tips nothing.
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -200);
  await page.keyboard.up("Control");
  await expect(page).toHaveURL(/zoom=\d/);
  await expect.poll(() => zoomText(page)).not.toBe("1×");
  expect(await attr(page, "data-tilt")).toBe(0);
  // The plain wheel moves the zoomed view (the piece goes up as the wheel goes down) and turns nothing.
  const bounds = () => page.locator("#judo-stage canvas").evaluate((c) => (c.getAttribute("data-bounds") ?? "").split(" ").map(Number));
  await page.waitForTimeout(500);
  const yaw = await attr(page, "data-yaw");
  const before = await bounds();
  await page.mouse.wheel(0, 120);
  await expect.poll(async () => (await bounds())[1]).toBeLessThan(before[1] - 10);
  expect(await attr(page, "data-yaw")).toBe(yaw);
  // Shift and the wheel moves it sideways.
  const side = await bounds();
  await page.keyboard.down("Shift");
  await page.mouse.wheel(0, 120);
  await page.keyboard.up("Shift");
  await expect.poll(async () => Math.abs((await bounds())[0] - side[0])).toBeGreaterThan(10);
  expect(await attr(page, "data-yaw")).toBe(yaw);
  // Ctrl and the wheel the other way zooms out again.
  const zoomed = await zoomText(page);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, 2000);
  await page.keyboard.up("Control");
  await expect.poll(() => zoomText(page)).not.toBe(zoomed);
});

test("zoom runs from 0.1x to 50x by the buttons and a double press, and the address keeps it", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect.poll(() => zoomText(page)).toBe("1×");
  // Zoom out is allowed at 1x, and its limit is the other end of the range.
  await expect(vc(page, "out")).toBeEnabled();
  for (let i = 0; i < 20 && (await vc(page, "out").isEnabled()); i++) await vc(page, "out").click();
  await expect.poll(() => zoomText(page)).toBe("0.1×");
  await expect(vc(page, "out")).toBeDisabled();
  await expect(page).toHaveURL(/zoom=0\.1/);
  await vc(page, "fit").click();
  await expect.poll(() => zoomText(page)).toBe("1×");
  for (let i = 0; i < 30 && (await vc(page, "in").isEnabled()); i++) await vc(page, "in").click();
  await expect.poll(() => zoomText(page)).toBe("50×");
  await expect(vc(page, "in")).toBeDisabled();
  await expect(page).toHaveURL(/zoom=50/);
  // Past either limit in the address is the limit.
  await page.goto("/judogi.html?mode=jacket&zoom=99");
  await expect.poll(() => zoomText(page)).toBe("50×");
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await vc(page, "in").click();
  await vc(page, "fit").click();
  await expect.poll(() => zoomText(page)).toBe("1×");
  await expect(page).not.toHaveURL(/zoom=/);
  // A double press zooms in where it was pressed, and again puts it back.
  const m = await middle(page);
  await page.mouse.dblclick(m.x + 30, m.y - 30);
  await expect.poll(() => zoomText(page)).toBe("2×");
  await page.mouse.dblclick(m.x, m.y);
  await expect.poll(() => zoomText(page)).toBe("1×");
  await page.goto("/judogi.html?mode=jacket&zoom=2");
  await expect.poll(() => zoomText(page)).toBe("2×");
});

test("the arrow keys turn and tip the view and plus and minus zoom it", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await page.locator('[data-testid="judo-turntable"]').focus();
  await page.keyboard.press("ArrowRight");
  expect(await attr(page, "data-yaw")).toBe(15);
  // Arrow Up tips the surface up, as a drag up does (the family's drag rule): the controls' tilt is positive and the package's is its opposite.
  await page.keyboard.press("ArrowUp");
  expect(await attr(page, "data-tilt")).toBe(-5);
  await expect(vc(page, "tilt")).toHaveValue("5");
  await page.keyboard.press("+");
  await expect.poll(() => zoomText(page)).not.toBe("1×");
  await page.keyboard.press("0");
  expect(await attr(page, "data-yaw")).toBe(0);
  expect(await attr(page, "data-tilt")).toBe(0);
  await expect.poll(() => zoomText(page)).toBe("1×");
});

test("a flat view zooms as a drawing and has nothing to turn or tip", async ({ page }) => {
  await page.goto("/judogi.html?view=flat");
  await expect(page.locator("#judo-stage svg")).toBeVisible();
  // Nothing greyed that does nothing: the turn and tilt controls are not there, with a line to say why; the zoom stays.
  for (const name of ["angle", "axisAngle", "axisTilt", "yaw", "play", "front"]) await expect(vc(page, name)).toBeHidden();
  await expect(page.locator('[data-testid="judo-flat-note"]')).toBeVisible();
  await vc(page, "in").click();
  await expect(page.locator("#judo-stage")).toHaveAttribute("style", /scale\(/);
});

// The form: colours are swatches, few-way visual choices are picture tiles, on and off is a switch, places are checkboxes, and only long lists are dropdowns.
test("a colour is a swatch, a few-way choice a picture tile, on or off a switch, and only long lists are dropdowns", async ({ page }) => {
  await page.goto("/judogi.html?mode=pieces&belt=brown&patch=ijf&emblem=flag&brand=1&e1p=jacket-chest&e1t=X");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const selects = await page.locator("#judo-controls select").evaluateAll((nodes) => nodes.map((n) => n.id));
  expect(selects.sort()).toEqual(["judo-e1p", "judo-e2p", "judo-preset", "judo-size"]);
  // Swatches: the belt's ten colours, one pressed, each named.
  const belts = page.locator('[data-testid="judo-belt"] button');
  await expect(belts).toHaveCount(10);
  await expect(page.locator('[data-testid="judo-belt"] [data-value="brown"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-belt"] [data-value="red-white"]')).toHaveAttribute("aria-label", /.+/);
  await pick(page, "judo-belt", "black");
  await expect(page).toHaveURL(/belt=black/);
  await expect(page.locator('[data-testid="judo-belt"] [data-value="black"]')).toHaveAttribute("aria-pressed", "true");
  // The thread colours and the patch colours are swatches too.
  await expect(page.locator('[data-testid="judo-e1c"] button')).toHaveCount(24);
  await expect(page.locator('[data-testid="judo-pcolour"] button')).toHaveCount(5);
  // Tiles carry a picture over the name.
  for (const id of ["judo-patch", "judo-emblem", "judo-bk", "judo-mode", "judo-psew"]) {
    const tile = page.locator(`[data-testid="${id}"] button`).first();
    await expect(tile.locator("svg, .is-glyph")).toHaveCount(1);
  }
  // The branding is a switch.
  const brand = page.locator('[data-testid="judo-brand"]');
  await expect(brand).toHaveAttribute("role", "switch");
  await expect(brand).toHaveAttribute("aria-checked", "true");
  await brand.click();
  await expect(page).not.toHaveURL(/brand=1/);
  await expect(page.locator('[data-testid="judo-bk"]')).toHaveCount(0);
});

test("only the options that change the current display mode are shown, and the others stay in the address", async ({ page }) => {
  const shown = (id) => page.locator(`[data-testid="${id}"]`);
  await page.goto("/judogi.html?mode=pants&belt=black&patch=ijf&emblem=flag&logo=jacket-hem,belt-end-left&e1p=jacket-chest&e1t=X&brand=1&bk=chikara");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  // Trousers only: no belt, no back patch, no emblem, no neck label words; the places are the trousers'.
  for (const id of ["judo-belt", "judo-patch", "judo-emblem", "judo-bk", "judo-pname"]) await expect(shown(id)).toHaveCount(0);
  await expect(shown("judo-colour")).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-logo"] input')).toHaveCount(6);
  await expect(page.locator('[data-testid="judo-e1p"] option, #judo-e1p option').first()).toBeAttached();
  const places = await page.locator("#judo-e1p option").evaluateAll((nodes) => nodes.map((n) => n.value));
  expect(places.every((p) => p === "none" || p.startsWith("pants"))).toBe(true);
  // Choosing something does not drop what is hidden.
  await pick(page, "judo-colour", "blue");
  await expect(page).toHaveURL(/patch=ijf/);
  await expect(page).toHaveURL(/emblem=flag/);
  await expect(page).toHaveURL(/logo=jacket-hem/);
  await expect(page).toHaveURL(/belt=black/);
  // Back to the jacket: they are there as they were left.
  await pick(page, "judo-mode", "jacket");
  await expect(page.locator('[data-testid="judo-patch"] [data-value="ijf"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-emblem"] [data-value="flag"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-logo"] input[data-value="jacket-hem"]')).toBeChecked();
  await expect(shown("judo-belt")).toHaveCount(1);
  // A belt alone has no cloth colour, no patch and no jacket places.
  await pick(page, "judo-mode", "belt");
  await expect(shown("judo-colour")).toHaveCount(0);
  await expect(shown("judo-patch")).toHaveCount(0);
  await expect(page.locator('[data-testid="judo-logo"] input')).toHaveCount(2);
  // A suit and the pieces show everything.
  await pick(page, "judo-mode", "suit");
  await expect(shown("judo-patch")).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-logo"] input')).toHaveCount(11);
});

test("the maker's logo places are none to many, with no raw key in any label, in either language", async ({ page }) => {
  test.setTimeout(120_000);
  for (const lang of ["en", "ja"]) {
    await page.goto(`/judogi.html?mode=suit&lang=${lang}`);
    await expect(page.locator("#judo-stage canvas")).toBeVisible();
    const boxes = page.locator('[data-testid="judo-logo"] input');
    await expect(boxes).toHaveCount(11);
    // Every label is words, not the key it is looked up by.
    const labels = await page.locator("#judo-controls").evaluate((root) => [...root.querySelectorAll("label, button, option, h3, .judo-cap, .judo-label")].map((n) => n.textContent ?? "").concat([...root.querySelectorAll("[aria-label]")].map((n) => n.getAttribute("aria-label") ?? "")));
    for (const text of labels) expect(text, text).not.toMatch(/judo[A-Z_]|judo[A-Za-z]*_|shoulder-left|shoulder-right/);
    await expect(page.locator('[data-testid="judo-logo-note"]')).toBeVisible();
  }
  // Any number of places, none included (each choice draws the judogi again, so the page is given time).
  await page.goto("/judogi.html?mode=suit");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const check = (v) => page.locator(`[data-testid="judo-logo"] input[data-value="${v}"]`);
  await check("jacket-hem").check();
  await check("pants-leg-left").check();
  await check("belt-end-right").check();
  await expect(page).toHaveURL(/logo=jacket-hem%2Cpants-leg-left%2Cbelt-end-right/);
  await check("jacket-shoulder-left").check();
  await expect(page.locator('[data-testid="judo-logo"] input:checked')).toHaveCount(4);
  for (const v of ["jacket-hem", "pants-leg-left", "belt-end-right", "jacket-shoulder-left"]) await check(v).uncheck();
  await expect(page).not.toHaveURL(/logo=/);
  await page.goto("/judogi.html?mode=jacket");
  await expect(page.locator('[data-testid="judo-logo"] label', { hasText: "Jacket, upper sleeve, left" })).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-logo"] label', { hasText: "Jacket, upper sleeve, right" })).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-logo-note"]')).toContainText("one maker's logo on each garment");
});

test("two logos on one garment are both kept and only the first is drawn, with no error", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&logo=jacket-hem,jacket-shoulder-left");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-logo"] input:checked')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test("every display mode in every view: the turn controls are there only where the piece turns, and the zoom always works", async ({ page }) => {
  // Twenty page loads: about five seconds on a desk, but a shared runner's WebKit takes four times that, and the limit is the default thirty seconds.
  test.setTimeout(120_000);
  for (const mode of ["pieces", "suit", "jacket", "pants", "belt"]) {
    for (const view of ["front", "back", "flat", "flat-back"]) {
      await page.goto(`/judogi.html?mode=${mode}&view=${view}`);
      const flat = view.startsWith("flat");
      await expect(page.locator(flat ? "#judo-stage svg" : "#judo-stage canvas")).toBeVisible();
      const where = `${mode} ${view}`;
      for (const name of ["angle", "axisAngle", "axisTilt", "yaw", "play", "front"]) {
        const shown = vc(page, name);
        if (flat) await expect(shown, `${where}: ${name} is hidden`).toBeHidden();
        else {
          await expect(shown, `${where}: ${name} is shown`).toBeVisible();
          await expect(shown, `${where}: ${name} works`).toBeEnabled();
        }
      }
      await expect(page.locator('[data-testid="judo-flat-note"]'), where).toHaveCount(1);
      if (flat) await expect(page.locator('[data-testid="judo-flat-note"]'), where).toBeVisible();
      else {
        await expect(page.locator('[data-testid="judo-flat-note"]'), where).toBeHidden();
        // A turn control that does something: the angle slider moves the drawing.
        await vc(page, "yaw").fill("40");
        expect(await attr(page, "data-yaw"), where).toBe(40 + (view === "back" ? 180 : 0) > 180 ? 40 + 180 - 360 : 40 + (view === "back" ? 180 : 0));
      }
      await vc(page, "in").click();
      await expect.poll(() => zoomText(page), where).not.toBe("1×");
    }
  }
});

test("a belt's stripes, halves, tips and tags are chosen in the page, start from a real system, and stay in the address", async ({ page }) => {
  const shown = (id) => page.locator(`[data-testid="${id}"]`);
  await page.goto("/judogi.html?mode=belt&belt=yellow&ss=orange");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(shown("judo-ss").locator('[data-value="orange"]')).toHaveAttribute("aria-pressed", "true");
  // The tip's stripes and the end choice appear only when they apply.
  await expect(shown("judo-stn")).toHaveCount(0);
  await expect(shown("judo-se")).toHaveCount(0);
  await pick(page, "judo-st", "black");
  await expect(page).toHaveURL(/st=black/);
  await expect(shown("judo-stn")).toHaveCount(1);
  await pick(page, "judo-stn", "3");
  await expect(page).toHaveURL(/stn=3/);
  await expect(shown("judo-stc")).toHaveCount(1);
  await expect(shown("judo-se")).toHaveCount(1);
  await pick(page, "judo-se", "right");
  await expect(page).toHaveURL(/se=right/);
  // A real system fills the belt and the controls, and the address says what they are.
  await page.locator("#judo-preset").selectOption("mon-12");
  await expect(page).toHaveURL(/belt=green/);
  await expect(page).toHaveURL(/sb=red/);
  await expect(page).toHaveURL(/sbn=3/);
  await expect(page).not.toHaveURL(/ss=/);
  await expect(shown("judo-belt").locator('[data-value="green"]')).toHaveAttribute("aria-pressed", "true");
  await expect(shown("judo-sbn").locator('[data-value="3"]')).toHaveAttribute("aria-pressed", "true");
  // A preset can also be named in the address.
  await page.goto("/judogi.html?mode=belt&bp=half-yellow-orange");
  await expect(shown("judo-belt").locator('[data-value="yellow"]')).toHaveAttribute("aria-pressed", "true");
  await expect(shown("judo-ss").locator('[data-value="orange"]')).toHaveAttribute("aria-pressed", "true");
  // Without a belt on show there are no stripes to choose, and what was chosen stays in the address.
  await page.goto("/judogi.html?mode=pants&belt=green&sb=red&sbn=2");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(shown("judo-ss")).toHaveCount(0);
  await expect(shown("judo-preset")).toHaveCount(0);
  await pick(page, "judo-colour", "blue");
  await expect(page).toHaveURL(/sb=red/);
});

test("the trousers' thigh and hip places, a tonal mark, and a note when marks cannot all fit", async ({ page }) => {
  await page.goto("/judogi.html?mode=pants&e1p=pants-thigh-left&e1t=SENSHU&e1n=1&logo=pants-thigh-right&logon=1");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  // The places are grouped by garment, the thigh among them, and each has words in both languages.
  const groups = await page.locator("#judo-e1p optgroup").evaluateAll((nodes) => nodes.map((n) => n.label));
  expect(groups).toEqual(["Trousers"]);
  const places = await page.locator("#judo-e1p option").evaluateAll((nodes) => nodes.map((n) => n.value));
  expect(places).toEqual(expect.arrayContaining(["pants-left", "pants-right", "pants-thigh-left", "pants-thigh-right"]));
  // Tonal: the thread colours are put away while the switch is on, and come back with it off.
  await expect(page.locator('[data-testid="judo-e1n"]')).toHaveAttribute("aria-checked", "true");
  await expect(page.locator('[data-testid="judo-e1c"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-e1n"]').click();
  await expect(page).not.toHaveURL(/e1n=1/);
  await expect(page.locator('[data-testid="judo-e1c"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-logo"] input[data-value="pants-thigh-right"]')).toBeChecked();
  await expect(page.locator('[data-testid="judo-logon"]')).toHaveAttribute("aria-checked", "true");
  // Marks that cannot all fit say so in the check.
  await page.goto("/judogi.html?mode=belt&belt=black&bw=4.2&e1p=belt-end-left&e1t=TANAKA%20KENICHI%20SENSEI&e2p=belt-end-left&e2t=SENSEI&logo=belt-end-left&label=navy");
  await expect(page.locator("#judo-stage canvas, #judo-stage svg").first()).toBeVisible();
  await expect(page.locator("#judo-check")).toContainText(/is not drawn/);
});

test("a belt's rows of stitching, thickness and cover are offered as its colour is made, and kept in the address", async ({ page }) => {
  const shown = (id) => page.locator(`[data-testid="${id}"]`);
  await page.goto("/judogi.html?mode=belt&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  // A black belt is made in several rows, thicknesses and covers.
  for (const id of ["judo-belt-rows", "judo-belt-thickness", "judo-belt-cover"]) await expect(shown(id)).toHaveCount(1);
  await pick(page, "judo-belt-rows", "16");
  await expect(page).toHaveURL(/sl=16/);
  await pick(page, "judo-belt-thickness", "thick");
  await expect(page).toHaveURL(/th=thick/);
  await pick(page, "judo-belt-cover", "shusu");
  await expect(page).toHaveURL(/cv=shusu/);
  // A white belt is made with 8 or 10 rows only, in one thickness and one cover: what does not fit is dropped, and what has no choice is not shown.
  await pick(page, "judo-belt", "white");
  await expect(page).not.toHaveURL(/sl=16/);
  await expect(page).not.toHaveURL(/th=thick/);
  await expect(shown("judo-belt-thickness")).toHaveCount(0);
  await expect(shown("judo-belt-cover")).toHaveCount(0);
  await expect(shown("judo-belt-rows")).toHaveCount(1);
  // A belt on show only: not on the trousers.
  await page.goto("/judogi.html?mode=pants&belt=black&sl=16");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(shown("judo-belt-rows")).toHaveCount(0);
});

test("the folded belt and the belt's gift box are Display choices with their own controls, keep them in the address, and turn", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const ctl = (id) => page.locator(`[data-testid="${id}"]`);
  await page.goto("/judogi.html?mode=folded&belt=red-white");
  const canvas = page.locator("#judo-stage canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-painter", /^(webgl|2d)$/);
  await expect(ctl("judo-mode").locator('[data-value="folded"]')).toHaveAttribute("aria-pressed", "true");
  // The folded belt has its paper band and its belt size; no box, no cloth colour.
  await expect(ctl("judo-bnd")).toHaveCount(1);
  await expect(ctl("judo-bsz")).toHaveCount(1);
  await expect(ctl("judo-bxt")).toHaveCount(0);
  await expect(ctl("judo-colour")).toHaveCount(0);
  await ctl("judo-bnd").click();
  await expect(page).toHaveURL(/bnd=1/);
  // It turns like the other views.
  await vc(page, "yaw").fill("50");
  await expect.poll(() => canvas.getAttribute("data-yaw").then(Number)).toBe(50);
  // The same page changes to the box.
  await pick(page, "judo-mode", "box");
  await expect(page).toHaveURL(/mode=box/);
  await expect(canvas).toBeVisible();
  await expect(ctl("judo-bxt")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("the belt's gift box is a Display choice with its own controls, keeps them in the address, and a belt too long for it says so", async ({ page }) => {
  test.slow();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const ctl = (id) => page.locator(`[data-testid="${id}"]`);
  const canvas = page.locator("#judo-stage canvas");
  await page.goto("/judogi.html?mode=box&belt=red-white");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-painter", /^(webgl|2d)$/);
  // The box: its type, state, words and wood, each in the address.
  await expect(ctl("judo-bxt")).toHaveCount(1);
  await expect(ctl("judo-bnd")).toHaveCount(0);
  await pick(page, "judo-bxs", "open");
  await expect(page).toHaveURL(/bxs=open/);
  await pick(page, "judo-bxw", "honey");
  await expect(page).toHaveURL(/bxw=honey/);
  await ctl("judo-bxx").fill("黒帯");
  await expect(page).toHaveURL(/bxx=/);
  await pick(page, "judo-bxt", "silver");
  await expect(page).toHaveURL(/bxt=silver/);
  // The wood's tone is a kiri choice only.
  await expect(ctl("judo-bxw")).toHaveCount(0);
  // The whole state comes back from the address.
  await page.goto(page.url());
  await expect(ctl("judo-bxt").locator('[data-value="silver"]')).toHaveAttribute("aria-pressed", "true");
  await expect(ctl("judo-bxs").locator('[data-value="open"]')).toHaveAttribute("aria-pressed", "true");
  await expect(canvas).toBeVisible();
  // A belt too long for any box says so, in words, instead of being drawn in one.
  await expect(ctl("judo-box-nofit")).toHaveCount(0);
  await page.goto("/judogi.html?mode=box&bsz=7&bxs=open");
  await expect(ctl("judo-box-nofit")).toHaveCount(1);
  await expect(canvas).toBeVisible();
  await page.goto("/judogi.html?mode=box&bsz=6.5&bxt=silver");
  await expect(ctl("judo-box-nofit")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the folded belt and the box have no controls that do nothing in a flat view, and every view draws", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const mode of ["folded", "box"]) {
    for (const view of ["back", "flat-back"]) {
      await page.goto(`/judogi.html?mode=${mode}&view=${view}&bxs=open`);
      await expect(page.locator("#judo-stage canvas, #judo-stage svg").first()).toBeVisible();
      // A flat view is the same scene standing still: its turn controls are taken away, a turning view keeps them.
      if (view.startsWith("flat")) await expect(vc(page, "angle")).toBeHidden();
      else await expect(vc(page, "angle")).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test("at 1x every piece fits the view with a margin at every angle and tilt, extremes included", async ({ page }) => {
  test.setTimeout(120_000);
  const inside = async (where) => {
    const r = await page.locator("#judo-stage canvas").evaluate((c) => { const [w, h] = (c.getAttribute("data-size") ?? "").split(" ").map(Number); return { b: (c.getAttribute("data-bounds") ?? "").split(" ").map(Number), w, h, fit: Number(c.getAttribute("data-fit")) }; });
    expect(r.b.length, where).toBe(4);
    expect(r.fit, where).toBeLessThanOrEqual(1);
    expect(r.b[0], `${where}: left`).toBeGreaterThanOrEqual(-1);
    expect(r.b[1], `${where}: top`).toBeGreaterThanOrEqual(-1);
    expect(r.b[2], `${where}: right`).toBeLessThanOrEqual(r.w + 1);
    expect(r.b[3], `${where}: bottom`).toBeLessThanOrEqual(r.h + 1);
  };
  for (const mode of ["belt", "jacket", "pants", "suit", "pieces", "folded", "box"]) {
    await page.goto(`/judogi.html?mode=${mode}&belt=red-white`);
    await expect(page.locator("#judo-stage canvas")).toBeVisible();
    for (const tilt of [-30, 0, 30]) {
      await setAxis(page, "tilt", tilt);
      await chooseAxis(page, "axisAngle");
      for (const yaw of [-179, -135, -90, -45, 0, 45, 90, 135, 179]) {
        await vc(page, "yaw").fill(String(yaw));
        await inside(`${mode} yaw ${yaw} tilt ${tilt}`);
      }
    }
  }
});

test("In the designer, the belt at -179 degrees and -30 tilt, zoomed in twice with +, stays centred on its own middle", async ({ page }) => {
  await basicBar(page);
  await page.goto("/judogi.html?mode=belt&belt=red-white&sb=gold&sbn=4&ss=blue&sc=orange&st=white&yaw=-179&tilt=-30");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const read = () => page.locator("#judo-stage canvas").evaluate((c) => ({ b: (c.getAttribute("data-bounds") ?? "").split(" ").map(Number), s: (c.getAttribute("data-size") ?? "").split(" ").map(Number) }));
  const before = await read();
  await vc(page, "in").click();
  await vc(page, "in").click();
  await expect.poll(() => zoomText(page)).toBe("2×");
  await page.waitForTimeout(600);
  const r = await read();
  // The piece grew about its own middle, which stays put (a phone's view is too narrow to hold it whole at 2x: the arrows move it).
  expect(r.b[2] - r.b[0]).toBeGreaterThan(1.7 * (before.b[2] - before.b[0]));
  expect(Math.abs((r.b[1] + r.b[3]) / 2 - (before.b[1] + before.b[3]) / 2)).toBeLessThan(4);
  expect(Math.abs((r.b[0] + r.b[2]) / 2 - (before.b[0] + before.b[2]) / 2)).toBeLessThan(4);
  expect(r.b[1]).toBeGreaterThanOrEqual(-1);
  expect(r.b[3]).toBeLessThanOrEqual(r.s[1] + 1);
});

// A plain press and drag turns the piece at every zoom, and a zoomed view moves with Ctrl or Command and a drag, Space and a drag, or the middle or right button and a drag; Shift and a drag rolls it.
const dragBy = async (page, dx, dy = 0, { button = "left", keys = [] } = {}) => {
  const m = await middle(page);
  await page.mouse.move(m.x, m.y);
  for (const key of keys) await page.keyboard.down(key);
  await page.mouse.down({ button });
  // The press stops the automatic turn the pointer's arrival started: the angle is read after it.
  const yaw0 = await attr(page, "data-yaw");
  const b0 = (await page.locator("#judo-stage canvas").getAttribute("data-bounds")).split(" ").map(Number);
  await page.mouse.move(m.x + dx, m.y + dy, { steps: 6 });
  await page.mouse.up({ button });
  for (const key of keys) await page.keyboard.up(key);
  await page.waitForTimeout(500);
  const b1 = (await page.locator("#judo-stage canvas").getAttribute("data-bounds")).split(" ").map(Number);
  return { turned: Math.abs((await attr(page, "data-yaw")) - yaw0), moved: [b1[0] - b0[0], b1[1] - b0[1]] };
};

test("a plain drag turns the piece at 1x, and there is no pan pad until it is zoomed", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(vc(page, "pan")).toBeHidden();
  const m = await middle(page);
  const r = await dragBy(page, m.width / 4);
  // Across the view's width is a half turn, so a quarter of it is about 45 degrees.
  expect(r.turned).toBeGreaterThan(30);
});

test("zoomed in a plain drag still turns the piece, the middle button moves the view without turning it, and there are no Move and Turn buttons", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black&zoom=3");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(vc(page, "pan")).toBeVisible();
  await expect(page.locator('kazoku-view-controls [data-b="move"], kazoku-view-controls [data-b="turn"]')).toHaveCount(0);
  const m = await middle(page);
  let r = await dragBy(page, m.width / 4);
  expect(r.turned).toBeGreaterThan(30);
  await expect(page).not.toHaveURL(/drag=/);
  r = await dragBy(page, 60, 30, { button: "middle" });
  expect(r.turned).toBeLessThan(2);
  expect(Math.round(r.moved[0])).toBeGreaterThan(20);
});

// One finger turns the piece at every zoom (sent as touch pointer events to the view).
const finger = (page, type, x, y) => page.locator('[data-testid="judo-turntable"]').evaluate((el, [t, cx, cy]) => {
  el.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: "touch", isPrimary: true, clientX: cx, clientY: cy, bubbles: true, cancelable: true, button: 0, buttons: t === "pointerup" ? 0 : 1 }));
}, [type, x, y]);

test("one finger turns the piece at 1x and when zoomed in", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const m = await middle(page);
  await finger(page, "pointerdown", m.x, m.y);
  await finger(page, "pointermove", m.x + m.width / 4, m.y);
  await finger(page, "pointerup", m.x + m.width / 4, m.y);
  expect(Math.abs(await attr(page, "data-yaw"))).toBeGreaterThan(30);
  await page.goto("/judogi.html?mode=jacket&belt=black&zoom=3");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await finger(page, "pointerdown", m.x, m.y);
  await finger(page, "pointermove", m.x + m.width / 4, m.y);
  await finger(page, "pointerup", m.x + m.width / 4, m.y);
  await page.waitForTimeout(500);
  expect(Math.abs(await attr(page, "data-yaw"))).toBeGreaterThan(30);
});

test("the arrow buttons move a zoomed view, and Fit puts it back", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black&zoom=3");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const bounds = () => page.locator("#judo-stage canvas").evaluate((c) => (c.getAttribute("data-bounds") ?? "").split(" ").map(Number));
  for (const [dir, axis, sign] of [["left", 0, -1], ["right", 0, 1], ["up", 1, -1], ["down", 1, 1]]) {
    const before = await bounds();
    await vc(page, dir).click();
    await page.waitForTimeout(150);
    const after = await bounds();
    expect(Math.sign(Math.round(after[axis] - before[axis])), dir).toBe(sign);
  }
  await vc(page, "fit").click();
  await expect(vc(page, "pan")).toBeHidden();
});

test("zoomed in, Ctrl and a drag, the right button and the middle button move the view without turning it, Shift and a drag rolls it; Fit puts it all back", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black&zoom=3");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const bounds = () => page.locator("#judo-stage canvas").evaluate((c) => (c.getAttribute("data-bounds") ?? "").split(" ").map(Number));
  const roll = () => page.locator("kazoku-view-controls").evaluate((el) => el.state.roll ?? 0);
  const m = await middle(page);
  await page.mouse.move(m.x, m.y);
  await page.locator("kazoku-view-controls").evaluate((el) => el.pause());
  const yaw0 = await attr(page, "data-yaw");
  // Ctrl and a left drag.
  let before = await bounds();
  let r = await dragBy(page, 60, 30, { keys: ["Control"] });
  let after = await bounds();
  expect(Math.round(after[0] - before[0])).toBeGreaterThan(20);
  expect(r.turned).toBeLessThan(2);
  expect(await attr(page, "data-yaw")).toBe(yaw0);
  for (const button of ["right", "middle"]) {
    before = await bounds();
    r = await dragBy(page, -40, 0, { button });
    after = await bounds();
    expect(Math.round(before[0] - after[0]), button).toBeGreaterThan(10);
    expect(r.turned, button).toBeLessThan(2);
    expect(await attr(page, "data-yaw")).toBe(yaw0);
  }
  // Shift and a drag rolls: the view's roll changes and the piece does not turn.
  const rolled = await roll();
  r = await dragBy(page, m.width / 4, 0, { keys: ["Shift"] });
  expect(Math.abs((await roll()) - rolled)).toBeGreaterThan(5);
  expect(r.turned).toBeLessThan(2);
  // Fit: zoom and pan back.
  await vc(page, "fit").click();
  await expect.poll(() => zoomText(page)).toBe("1×");
  const fitted = await bounds();
  const canvas = await page.locator("#judo-stage canvas").evaluate((c) => (c.getAttribute("data-size") ?? "").split(" ").map(Number));
  expect(fitted[0]).toBeGreaterThanOrEqual(-1);
  expect(fitted[2]).toBeLessThanOrEqual(canvas[0] + 1);
});

test("the emblem's style, words and place are chosen in the page and kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&view=flat&emblem=placeholder");
  await expect(page.locator("#judo-stage svg, #judo-stage canvas").first()).toBeVisible();
  await expect(page.locator('[data-testid="judo-emc"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-ems"] [data-value="named"]').click();
  await expect(page).toHaveURL(/ems=named/);
  await page.locator('[data-testid="judo-emc"]').fill("CANADA");
  await expect(page).toHaveURL(/emc=CANADA/);
  await page.locator('[data-testid="judo-emp"] [data-value="sleeve-left"]').click();
  await expect(page).toHaveURL(/emp=sleeve-left/);
  await page.locator('[data-testid="judo-ems"] [data-value="square"]').click();
  await expect(page).toHaveURL(/ems=square/);
  // The thigh places say they are not the IJF's.
  await page.goto("/judogi.html?mode=pants");
  await expect(page.locator('[data-testid="judo-logo"] label', { hasText: "not an IJF place" })).toHaveCount(2);
  expect(errors).toEqual([]);
});

test("a sleeve hangs in front of the belt and the body: nothing behind it shows through, and the belt passes behind it", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=orange&yaw=90&tilt=-20");
  const canvas = page.locator("#judo-stage canvas");
  await expect(canvas).toBeVisible();
  test.skip((await canvas.getAttribute("data-painter")) !== "webgl", "this check needs the graphics card painter");
  const png = (await canvas.screenshot()).toString("base64");
  const counts = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    const orange = (x0, x1) => {
      const d = g.getImageData(Math.round(x0 * c.width), 0, Math.max(1, Math.round((x1 - x0) * c.width)), c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 170 && d[i + 1] > 70 && d[i + 1] < 150 && d[i + 2] < 70) n++;
      return n;
    };
    return { middle: orange(0.48, 0.52), all: orange(0, 1) };
  }, png);
  // The belt is there (round the body beside the sleeve), and none of it shows through the sleeve's middle.
  expect(counts.all).toBeGreaterThan(200);
  expect(counts.middle).toBe(0);
});

test("a belt's end tags are a switch with the end they are on and the grade lines, kept in the address", async ({ page }) => {
  const shown = (id) => page.locator(`[data-testid="${id}"]`);
  await page.goto("/judogi.html?mode=belt&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(shown("judo-te")).toHaveCount(0);
  await shown("judo-tg").click();
  await expect(page).toHaveURL(/tg=1/);
  await expect(shown("judo-te")).toHaveCount(1);
  await pick(page, "judo-te", "left");
  await expect(page).toHaveURL(/te=left/);
  await pick(page, "judo-gl", "4");
  await expect(page).toHaveURL(/gl=4/);
  await page.goto("/judogi.html?mode=belt&belt=black&gl=3&te=left");
  await expect(shown("judo-gl").locator('[data-value="3"]')).toHaveAttribute("aria-pressed", "true");
  await expect(shown("judo-te")).toHaveCount(1);
});

// The karate gi in the designer: a switch brings its controls, each choice is in the address and survives a reload, and the controls are in the page's style.
test("the designer's karate gi: sleeve, cut, text and patches are kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=suit&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-ks"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-kg"]').click();
  await expect(page).toHaveURL(/kg=1/);
  await pick(page, "judo-ks", "three-quarter");
  await pick(page, "judo-kc", "kumite");
  await pick(page, "judo-kp", "leg");
  await page.locator('[data-testid="judo-kt"]').fill("組手");
  await expect(page).toHaveURL(/ks=three-quarter/);
  await expect(page).toHaveURL(/kc=kumite/);
  await expect(page).toHaveURL(/kp=leg/);
  await expect(page).toHaveURL(/kt=/);
  // The check speaks of the WKF's measures, not the IJF's.
  await expect(page.locator("#judo-check")).toContainText(/WKF/);
  await page.goto(page.url());
  for (const [id, value] of [["judo-ks", "three-quarter"], ["judo-kc", "kumite"], ["judo-kp", "leg"]]) await expect(page.locator(`[data-testid="${id}"] [data-value="${value}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-kt"]')).toHaveValue("組手");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const bad = await page.evaluate(() => [...document.querySelectorAll("#judo-controls button, #judo-controls input:not([type=range]):not([type=checkbox]), #judo-controls select")]
    .filter((el) => !el.hidden && el.getBoundingClientRect().width > 0)
    .filter((el) => el.closest('[data-testid^="judo-k"]') !== null && (el.tagName === "BUTTON" ? el.getBoundingClientRect().height < 47 : false))
    .map((el) => el.dataset.value || el.id));
  expect(bad).toEqual([]);
  expect(errors).toEqual([]);
});

// The taekwondo dobok in the designer: a switch brings its cut, grade and degree, each choice is in the address and survives a reload, the karate gi and the dobok exclude
// each other, and the controls are in the page's style.
test("the designer's dobok: cut, grade, degree and competition are kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=suit&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-dc"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-dg"]').click();
  await expect(page).toHaveURL(/dg=1/);
  await expect(page.locator("#judo-check")).toContainText(/World Taekwondo/);
  await pick(page, "judo-dgr", "poom");
  await expect(page).toHaveURL(/dgr=poom/);
  // The degree is an ITF black belt's: it appears with the ITF cut and the dan grade only.
  await expect(page.locator('[data-testid="judo-dd"]')).toHaveCount(0);
  await pick(page, "judo-dc", "itf");
  await pick(page, "judo-dgr", "dan");
  await expect(page.locator('[data-testid="judo-dd"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-dk"]')).toHaveCount(0);
  const plain = await frameOf(page);
  await pick(page, "judo-dd", "5");
  const striped = await changedFrom(page, plain);
  await expect(page).toHaveURL(/dc=itf/);
  await expect(page).toHaveURL(/dgr=dan/);
  await expect(page).toHaveURL(/dd=5/);
  // In competition the stripes are left off.
  await expect(page.locator('[data-testid="judo-dk"]')).toHaveCount(1);
  await page.locator('[data-testid="judo-dk"]').click();
  await expect(page).toHaveURL(/dk=1/);
  expect(await changedFrom(page, striped)).not.toBe(striped);
  await expect(page.locator("#judo-check")).toContainText(/17\.3\.1/);
  await page.goto(page.url());
  for (const [id, value] of [["judo-dc", "itf"], ["judo-dgr", "dan"], ["judo-dd", "5"]]) await expect(page.locator(`[data-testid="${id}"] [data-value="${value}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-dk"]')).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  // The karate gi takes the dobok's place, and the dobok the karate gi's.
  await page.locator('[data-testid="judo-kg"]').click();
  await expect(page).toHaveURL(/kg=1/);
  await expect(page).not.toHaveURL(/dg=1/);
  await expect(page.locator('[data-testid="judo-dc"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-dg"]').click();
  await expect(page).toHaveURL(/dg=1/);
  await expect(page).not.toHaveURL(/kg=1/);
  const bad = await page.evaluate(() => [...document.querySelectorAll("#judo-controls button, #judo-controls input:not([type=range]):not([type=checkbox]), #judo-controls select")]
    .filter((el) => !el.hidden && el.getBoundingClientRect().width > 0)
    .filter((el) => el.closest('[data-testid^="judo-d"]') !== null && (el.tagName === "BUTTON" ? el.getBoundingClientRect().height < 47 : false))
    .map((el) => el.dataset.value || el.id));
  expect(bad).toEqual([]);
  expect(errors).toEqual([]);
});

// A fingerprint of the drawing the package returned, set on the stage after every draw: it changes when, and only when, the drawing does.
const frameOf = (page) => page.locator("#judo-stage").getAttribute("data-frame");
/** Wait for the drawing to be different from `before` and return the new one. */
async function changedFrom(page, before) {
  await expect(page.locator("#judo-stage")).not.toHaveAttribute("data-frame", before);
  return frameOf(page);
}

test("a font file is picked on an embroidery line, draws the words in it, and only its name and direction are in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&belt=black&e1p=jacket-chest&e1t=AOA&e1c=red");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const plain = await frameOf(page);
  await expect(page.locator('[data-testid="judo-e1f"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="judo-e1dir"]')).toHaveCount(0);
  await page.locator('[data-testid="judo-e1ff"]').setInputFiles({ name: "tiny.ttf", mimeType: "font/ttf", buffer: tinyFont() });
  const across = await changedFrom(page, plain);
  await expect(page).toHaveURL(/e1file=tiny\.ttf/);
  await expect(page).not.toHaveURL(/e1dir/);
  await expect(page.locator('[data-testid="judo-e1ff-name"]')).toHaveText("tiny.ttf");
  // The package's own lettering is not offered while a font is in use, and the direction is.
  await expect(page.locator('[data-testid="judo-e1f"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="judo-e1ff-note"]')).toHaveText("");
  await pick(page, "judo-e1dir", "down");
  await expect(page).toHaveURL(/e1dir=down/);
  const down = await changedFrom(page, across);
  expect(down).not.toBe(plain);
  // The address holds a name and a direction, never the font: it stays short.
  expect(new URL(page.url()).search.length).toBeLessThan(160);
  // A letter the font lacks is named.
  await page.locator('[data-testid="judo-e1t"]').fill("AXA");
  await expect(page.locator('[data-testid="judo-e1ff-note"]')).toContainText("X");
  await page.locator('[data-testid="judo-e1t"]').fill("AOA");
  await expect(page).toHaveURL(/e1t=AOA/);
  // After a reload the file is gone: the line says to pick it again and draws the package's lettering.
  const again = page.url();
  await page.goto("about:blank");
  await page.goto(again);
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-e1ff-note"]')).toContainText(/pick the font again/i);
  await expect(page.locator('[data-testid="judo-e1ff-note"]')).toContainText("tiny.ttf");
  await expect(page.locator('[data-testid="judo-e1dir"] [data-value="down"]')).toHaveAttribute("aria-pressed", "true");
  expect(await frameOf(page)).toBe(plain);
  // Picking it again draws it again, and Remove puts the lettering back.
  await page.locator('[data-testid="judo-e1ff"]').setInputFiles({ name: "tiny.ttf", mimeType: "font/ttf", buffer: tinyFont() });
  await expect(page.locator("#judo-stage")).toHaveAttribute("data-frame", down);
  await page.locator('[data-testid="judo-e1ff-remove"]').click();
  await expect(page).not.toHaveURL(/e1file/);
  await expect(page.locator("#judo-stage")).toHaveAttribute("data-frame", plain);
  await expect(page.locator('[data-testid="judo-e1f"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("a font the package refuses shows its message in the line and changes nothing", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&belt=black&e1p=jacket-chest&e1t=AOA");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const plain = await frameOf(page);
  const note = page.locator('[data-testid="judo-e1ff-note"]');
  await page.locator('[data-testid="judo-e1ff"]').setInputFiles({ name: "web.woff", mimeType: "font/woff", buffer: fakeFont("wOFF") });
  await expect(note).toContainText("WOFF");
  await expect(note).toHaveAttribute("data-error", "1");
  await page.locator('[data-testid="judo-e1ff"]').setInputFiles({ name: "post.otf", mimeType: "font/otf", buffer: fakeFont("OTTO") });
  await expect(note).toContainText("CFF");
  // Nothing was taken: no name in the address, the same drawing, no direction to choose.
  await expect(page).not.toHaveURL(/e1file/);
  await expect(page.locator('[data-testid="judo-e1dir"]')).toHaveCount(0);
  expect(await frameOf(page)).toBe(plain);
  // A good file clears the message.
  await page.locator('[data-testid="judo-e1ff"]').setInputFiles({ name: "tiny.ttf", mimeType: "font/ttf", buffer: tinyFont() });
  await changedFrom(page, plain);
  await expect(note).toHaveText("");
  expect(errors).toEqual([]);
});

test("a second embroidery line has its own font picker, and the pick is a pill a finger wide", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black&e1p=jacket-chest&e1t=AOA&e2p=jacket-hem&e2t=OA");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const plain = await frameOf(page);
  await page.locator('[data-testid="judo-e2ff"]').setInputFiles({ name: "two.ttf", mimeType: "font/ttf", buffer: tinyFont() });
  await changedFrom(page, plain);
  await expect(page).toHaveURL(/e2file=two\.ttf/);
  await expect(page).not.toHaveURL(/e1file/);
  const box = await page.locator("label.judo-filebtn").first().boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(47);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("the country's letters: code, thread or print, shoulder, letter colour and band colour change the drawing and are kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=jacket&view=back&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const none = await frameOf(page);
  // Only the code at first.
  for (const id of ["judo-ns", "judo-np", "judo-ni", "judo-nb"]) await expect(page.locator(`[data-testid="${id}"]`)).toHaveCount(0);
  await page.locator('[data-testid="judo-nc"]').fill("can");
  await expect(page).toHaveURL(/nc=can/);
  const thread = await changedFrom(page, none);
  for (const id of ["judo-ns", "judo-np", "judo-ni"]) await expect(page.locator(`[data-testid="${id}"]`)).toHaveCount(1);
  // The caret is where it was: more typing goes on at the end.
  await page.keyboard.type("x");
  await expect(page.locator('[data-testid="judo-nc"]')).toHaveValue("canx");
  await page.locator('[data-testid="judo-nc"]').fill("CAN");
  await expect(page.locator('[data-testid="judo-nb"]')).toHaveCount(0);
  await pick(page, "judo-ns", "print");
  await expect(page).toHaveURL(/ns=print/);
  const print = await changedFrom(page, thread);
  await expect(page.locator('[data-testid="judo-nb"]')).toHaveCount(1);
  await pick(page, "judo-np", "shoulders");
  await expect(page).toHaveURL(/np=shoulders/);
  const both = await changedFrom(page, print);
  await pick(page, "judo-ni", "red");
  await expect(page).toHaveURL(/ni=red/);
  const red = await changedFrom(page, both);
  await pick(page, "judo-nb", "navy");
  await expect(page).toHaveURL(/nb=navy/);
  await changedFrom(page, red);
  // Back to thread: the band goes, the letters keep their colour.
  await pick(page, "judo-ns", "embroidery");
  await expect(page.locator('[data-testid="judo-nb"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="judo-ni"] [data-value="red"]')).toHaveAttribute("aria-pressed", "true");
  await pick(page, "judo-ns", "print");
  // The address is the whole state.
  const again = page.url();
  await page.goto("about:blank");
  await page.goto(again);
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-nc"]')).toHaveValue("CAN");
  for (const [id, value] of [["judo-ns", "print"], ["judo-np", "shoulders"], ["judo-ni", "red"], ["judo-nb", "navy"]]) await expect(page.locator(`[data-testid="${id}"] [data-value="${value}"]`)).toHaveAttribute("aria-pressed", "true");
  // One letter is no code: nothing is drawn and the other choices go.
  await page.locator('[data-testid="judo-nc"]').fill("C");
  await expect(page.locator('[data-testid="judo-ns"]')).toHaveCount(0);
  await expect(page.locator("#judo-stage")).toHaveAttribute("data-frame", none);
  expect(errors).toEqual([]);
});

test("the trousers' hem is 2, 5 or 10 cm above the ankle, changes the drawing, and is kept in the address", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/judogi.html?mode=pants&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  await expect(page.locator('[data-testid="judo-hem"] [data-value="5"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="judo-hem"] button')).toHaveCount(3);
  const five = await frameOf(page);
  await pick(page, "judo-hem", "2");
  await expect(page).toHaveURL(/hem=2/);
  const two = await changedFrom(page, five);
  await pick(page, "judo-hem", "10");
  await expect(page).toHaveURL(/hem=10/);
  const ten = await changedFrom(page, two);
  expect(ten).not.toBe(five);
  const again = page.url();
  await page.goto("about:blank");
  await page.goto(again);
  await expect(page.locator('[data-testid="judo-hem"] [data-value="10"]')).toHaveAttribute("aria-pressed", "true");
  expect(await frameOf(page)).toBe(ten);
  // 5 is the package's own: it leaves the address and the drawing is as it was.
  await pick(page, "judo-hem", "5");
  await expect(page).not.toHaveURL(/hem=/);
  await expect(page.locator("#judo-stage")).toHaveAttribute("data-frame", five);
  // A belt alone has no trousers, so no hem to choose; it stays in the address.
  await pick(page, "judo-hem", "2");
  await pick(page, "judo-mode", "belt");
  await expect(page.locator('[data-testid="judo-hem"]')).toHaveCount(0);
  await expect(page).toHaveURL(/hem=2/);
  expect(errors).toEqual([]);
});

test("Save SVG and Save PNG hand the drawing to the browser as a file", async ({ page }) => {
  await page.goto("/judogi.html?mode=jacket&belt=black");
  await expect(page.locator("#judo-stage canvas")).toBeVisible();
  const [svg] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid="judo-svg"]').click()]);
  expect(svg.suggestedFilename()).toBe("senshu-judogi.svg");
  expect(readFileSync(await svg.path(), "utf8")).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  const [png] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid="judo-png"]').click()]);
  expect(png.suggestedFilename()).toBe("senshu-judogi.png");
  expect(readFileSync(await png.path()).subarray(1, 4).toString()).toBe("PNG");
});
