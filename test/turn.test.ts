import assert from "node:assert/strict";
import { test } from "vitest";

import { JERSEY_WIDTH } from "../src/jersey.ts";
import { SENSHU_ATTRIBUTES } from "../src/element-entry.ts";
import { applyTurn, bindTurn, jerseyFrame, normalYaw, turnDirection, turnState } from "../src/turn-entry.ts";
import { wellFormed } from "./helpers.ts";

const YAWS = [-720, -270, -180, -135, -90, -45, 0, 30, 45, 89.9, 90, 90.1, 135, 180, 270, 360, 1000];

test("every angle draws a finite, well-formed frame, in every look", () => {
  for (const look of ["cloth", "flat", "line"] as const) {
    for (const yaw of YAWS) {
      const svg = jerseyFrame({ cut: "hockey", number: 9, name: "Gray", look, yaw, colors: ["#af1e2d", "#fff", "#192168"] });
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${look} ${yaw}`);
      assert.equal(wellFormed(svg), null, `${look} ${yaw}`);
    }
  }
});

test("the front shows from -90 to 90, the back from 90 to 270, and at 90 degrees neither: the edge", () => {
  const s = (yaw: number) => turnState(yaw);
  assert.equal(s(0).front.visible, true);
  assert.equal(s(0).back.visible, false);
  assert.equal(s(60).front.visible, true);
  assert.equal(s(-60).front.visible, true);
  assert.equal(s(120).front.visible, false);
  assert.equal(s(120).back.visible, true);
  assert.equal(s(180).back.visible, true);
  assert.equal(s(-120).back.visible, true);
  assert.equal(s(315).front.visible, true, "315 is -45 round: the front is coming round");
  assert.equal(s(90).front.visible, false);
  assert.equal(s(90).back.visible, false);
  assert.equal(s(-90).front.visible, false);
});

test("a positive yaw takes the front to the right and the back to the left, so a drag to the right (a positive yaw) turns the jersey with the hand", () => {
  const middle = (matrix: string): number => {
    const [a, , , , e] = (/matrix\(([^)]+)\)/.exec(matrix)?.[1] ?? "").split(" ").map(Number) as [number, number, number, number, number];
    return a * (JERSEY_WIDTH / 2) + e;
  };
  for (const yaw of [20, 45, 70]) {
    assert.ok(middle(turnState(yaw).front.matrix) > JERSEY_WIDTH / 2, `${yaw}: the front is right of the middle`);
    assert.ok(middle(turnState(-yaw).front.matrix) < JERSEY_WIDTH / 2, `-${yaw}: and left of it for a turn the other way`);
    assert.ok(middle(turnState(180 - yaw).back.matrix) < JERSEY_WIDTH / 2, `${180 - yaw}: the back that comes round is left of the middle`);
  }
});

test("the front foreshortens by the cosine, and at the edge the cloth's thickness is what shows", () => {
  const m = (matrix: string): number[] => (/matrix\(([^)]+)\)/.exec(matrix)?.[1] ?? "").split(" ").map(Number);
  assert.equal(m(turnState(0).front.matrix)[0], 1);
  assert.ok(Math.abs((m(turnState(60).front.matrix)[0] as number) - 0.5) < 0.01);
  assert.ok(Math.abs(m(turnState(90).front.matrix)[0] as number) < 0.001);
  // The slices of the edge are the outline at depths through the cloth: at 90 degrees they sit side by side across the thickness.
  const edge = turnState(90, 14).slices.map((x) => m(x)[4] as number);
  assert.ok(Math.max(...edge) - Math.min(...edge) > 13 && Math.max(...edge) - Math.min(...edge) < 15);
  const flat = turnState(0, 14).slices.map((x) => m(x)[4] as number);
  assert.ok(Math.max(...flat) - Math.min(...flat) < 0.01, "face on, the slices lie one on another");
  // A back face is the mirror image: at 180 degrees its scale is 1.
  assert.equal(m(turnState(180).back.matrix)[0], 1);
});

test("a face darkens as it turns away", () => {
  assert.equal(turnState(0).front.shade, 0);
  assert.ok(turnState(60).front.shade > 0.15);
  assert.ok(turnState(89).front.shade > turnState(60).front.shade);
  assert.ok(turnState(89).front.shade <= 0.42);
});

test("angles are taken round, and anything that is not a number is the front", () => {
  assert.equal(normalYaw(190), -170);
  assert.equal(normalYaw(-190), 170);
  assert.equal(normalYaw(360), 0);
  assert.equal(normalYaw(Number.NaN), 0);
  assert.equal(normalYaw("90"), 0);
  assert.equal(normalYaw(Infinity), 0);
  assert.equal(jerseyFrame({ yaw: Number.NaN }), jerseyFrame({ yaw: 0 }));
});

test("the front frame holds the front's markup and the back frame the back's: the name and number are on the back face", () => {
  const svg = jerseyFrame({ cut: "soccer", number: 10, name: "Gray", yaw: 180 });
  const back = svg.slice(svg.indexOf('data-turn="back"'));
  const front = svg.slice(svg.indexOf('data-turn="front"'), svg.indexOf('data-turn="back"'));
  assert.ok(back.length > 100 && front.length > 100);
  // The back is drawn with a name and a number (strokes of letters); the front, with neither, has none.
  assert.ok(back.includes("stroke-miterlimit"));
  assert.ok(!front.includes("stroke-miterlimit"));
  assert.match(svg, /data-yaw="-?180"/);
});

test("applyTurn moves the transforms of a frame that is already there, as the container does each tick", () => {
  const calls: [string, string][] = [];
  const node = (name: string) => ({ setAttribute: (k: string, v: string) => calls.push([name + k, v]), removeAttribute: (k: string) => calls.push([name + k, ""]) });
  const slices = [node("s0"), node("s1"), node("s2"), node("s3"), node("s4"), node("s5")];
  const nodes: Record<string, ReturnType<typeof node>> = { '[data-turn="front"]': node("f"), '[data-turn="back"]': node("b"), '[data-turn="front-shade"]': node("fs"), '[data-turn="back-shade"]': node("bs") };
  const svg = {
    hasAttribute: () => false,
    setAttribute: (k: string, v: string) => calls.push(["svg" + k, v]),
    querySelectorAll: () => ({ forEach: (f: (n: unknown, i: number) => void) => slices.forEach((n, i) => { f(n, i); }) }),
    querySelector: (q: string) => nodes[q] ?? null,
  };
  assert.equal(applyTurn(svg as unknown as Element, 200), -160);
  assert.ok(calls.some(([k, v]) => k === "bdisplay" || (k === "btransform" && v.startsWith("matrix("))));
  assert.ok(calls.some(([k, v]) => k === "fdisplay" && v === "none"));
  assert.ok(calls.some(([k]) => k === "svgdata-yaw"));
});

// DOM events and a clock that only moves when the test says so.
function fakeStage(prefersReducedMotion = false) {
  let now = 0;
  let next: ((time: number) => void) | null = null;
  const win = {
    matchMedia: () => ({ matches: prefersReducedMotion }),
    requestAnimationFrame: (callback: (time: number) => void) => { next = callback; return 1; },
    cancelAnimationFrame: () => { next = null; },
    performance: { now: () => now },
  };
  const doc = Object.assign(new EventTarget(), { defaultView: win, hidden: false });
  const attributes = new Map<string, string>();
  const captured = new Set<number>();
  const container = Object.assign(new EventTarget(), {
    ownerDocument: doc,
    innerHTML: "",
    style: {},
    clientWidth: 300,
    querySelector: () => null,
    setAttribute(name: string, value: string) { attributes.set(name, value); },
    setPointerCapture(id: number) { captured.add(id); },
    replaceChildren() { this.innerHTML = ""; },
  });
  return {
    container: container as unknown as HTMLElement,
    doc,
    attributes,
    captured,
    frame(ms: number) {
      now += ms;
      const callback = next;
      next = null;
      callback?.(now);
    },
  };
}

test("the automatic turn goes counterclockwise by default and clockwise when asked, at the same speed, and the direction can change while it turns", () => {
  assert.equal(turnDirection("clockwise"), "clockwise");
  for (const other of ["counterclockwise", "anticlockwise", "CLOCKWISE", "", undefined, null, 1, {}]) assert.equal(turnDirection(other), "counterclockwise", String(other));
  assert.ok((SENSHU_ATTRIBUTES as readonly string[]).includes("direction"));
  for (const [direction, sign] of [[undefined, 1], ["counterclockwise", 1], ["clockwise", -1]] as const) {
    const seen: number[] = [];
    const stage = fakeStage();
    const handle = bindTurn(stage.container, { cut: "hockey" }, { autoPlay: true, speed: 40, ...(direction === undefined ? {} : { direction }), onChange: (yaw) => seen.push(yaw) });
    assert.equal(handle.direction(), direction ?? "counterclockwise");
    stage.frame(50);
    stage.frame(50);
    // 40 degrees a second for a twentieth of a second is two degrees, twice.
    assert.deepEqual(seen, [sign * 2, sign * 4], String(direction));
    handle.setDirection(sign === 1 ? "clockwise" : "counterclockwise");
    stage.frame(50);
    assert.equal(seen.at(-1), sign * 2, "it goes back the way it came, from where it was");
    assert.equal(handle.playing(), true, "changing the direction does not stop it");
    handle.destroy();
  }
});

test("the speed can change while it turns, at once and from where it was, and a bad speed is left out", () => {
  const seen: number[] = [];
  const stage = fakeStage();
  const handle = bindTurn(stage.container, { cut: "hockey" }, { autoPlay: true, speed: 40, onChange: (yaw) => seen.push(yaw) });
  assert.equal(handle.speed(), 40);
  stage.frame(50);
  assert.deepEqual(seen, [2]);
  handle.setSpeed(80);
  assert.equal(handle.speed(), 80);
  stage.frame(50);
  assert.equal(seen.at(-1), 6, "a twentieth of a second at 80 degrees a second is four degrees more");
  handle.setSpeed(20);
  stage.frame(50);
  assert.equal(seen.at(-1), 7);
  for (const bad of [0, -5, Number.NaN, Number.POSITIVE_INFINITY, "40", undefined, null]) {
    handle.setSpeed(bad as number);
    assert.equal(handle.speed(), 20, String(bad));
  }
  assert.equal(handle.playing(), true, "changing the speed does not stop it");
  handle.destroy();
  // the default is 40
  assert.equal(bindTurn(fakeStage().container, { cut: "hockey" }).speed(), 40);
});

test("the direction does not change what a drag or setYaw does", () => {
  const stage = fakeStage();
  const handle = bindTurn(stage.container, { cut: "hockey" }, { direction: "clockwise" });
  handle.setYaw(30);
  assert.equal(handle.yaw(), 30);
  handle.setYaw(-170);
  handle.setYaw(190);
  assert.equal(handle.yaw(), -170);
  handle.destroy();
});

test("the automatic turn draws about sixty frames a second at most, and keeps one frame asked for", () => {
  const stage = fakeStage();
  const seen: number[] = [];
  const handle = bindTurn(stage.container, { cut: "hockey" }, { autoPlay: true, speed: 40, onChange: (yaw) => seen.push(yaw) });
  // a screen that asks every 4 ms (250 a second): a frame is drawn about every 16 ms
  for (let i = 0; i < 250; i++) stage.frame(4);
  assert.ok(seen.length <= 64 && seen.length >= 55, String(seen.length));
  // 40 degrees a second for a second, whatever the screen's rate
  assert.ok(Math.abs((seen.at(-1) ?? 0) - 40) < 1, String(seen.at(-1)));
  handle.destroy();
});

test("the automatic turn waits while its container is out of sight and goes on when it is back", () => {
  let report: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
  let watched = false;
  let gone = false;
  const stage = fakeStage();
  const doc = (stage.container as unknown as { ownerDocument: { defaultView: Record<string, unknown> } }).ownerDocument;
  doc.defaultView.IntersectionObserver = class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
      report = callback;
    }
    observe() {
      watched = true;
    }
    disconnect() {
      gone = true;
    }
  };
  const seen: number[] = [];
  const handle = bindTurn(stage.container, { cut: "hockey" }, { autoPlay: true, speed: 40, onChange: (yaw) => seen.push(yaw) });
  assert.equal(watched, true);
  stage.frame(50);
  assert.equal(seen.length, 1);
  report?.([{ isIntersecting: false }]);
  stage.frame(50);
  stage.frame(50);
  assert.equal(seen.length, 1, "nothing is drawn, nothing is asked for");
  report?.([{ isIntersecting: true }]);
  stage.frame(50);
  assert.equal(seen.length, 2);
  handle.destroy();
  assert.equal(gone, true);
});

test("the keyboard turns the focusable jersey, and updating it keeps the angle and changes its name", () => {
  const { container, attributes, frame } = fakeStage();
  const playing: boolean[] = [];
  const handle = bindTurn(container, { cut: "hockey" }, { onPlay: (active) => playing.push(active) });
  const key = (value: string, modifiers: KeyboardEventInit = {}) => {
    const event = Object.assign(new Event("keydown", { cancelable: true }), { key: value, ...modifiers });
    container.dispatchEvent(event);
    return event.defaultPrevented;
  };

  assert.equal(attributes.get("tabindex"), "0");
  assert.equal(attributes.get("aria-roledescription"), "turntable");
  assert.match(attributes.get("aria-label") ?? "", /hockey/i);
  assert.equal(key("ArrowLeft", { ctrlKey: true }), false);
  assert.equal(key("Enter"), false);
  assert.equal(handle.yaw(), 0);
  assert.equal(key("ArrowLeft", { shiftKey: true }), true);
  assert.equal(handle.yaw(), -45);
  assert.equal(key("ArrowRight"), true);
  assert.equal(handle.yaw(), -30);

  handle.update({ cut: "soccer", number: 10 });
  assert.match(attributes.get("aria-label") ?? "", /soccer.*number 10/i);
  assert.match(container.innerHTML, /data-yaw="-30"/);
  assert.equal(key("Home"), true);
  assert.equal(handle.yaw(), 0);
  assert.equal(key(" "), true);
  frame(50);
  assert.equal(handle.yaw(), 2);
  assert.equal(key("Spacebar"), true);
  frame(50);
  assert.equal(handle.yaw(), 2);
  assert.deepEqual(playing, [true, false]);

  handle.destroy();
  handle.destroy();
  handle.update({ cut: "baseball" });
  assert.equal(container.innerHTML, "");
  assert.equal(key("Home"), false);
  assert.equal(handle.yaw(), 2);
});

test("dragging pauses the automatic turn until the pointer is released or cancelled", () => {
  const { container, captured, frame } = fakeStage();
  const handle = bindTurn(container, {}, { autoPlay: true });
  const pointer = (type: string, x: number, button = 0, pointerType = "mouse") => {
    container.dispatchEvent(Object.assign(new Event(type), { pointerType, button, clientX: x, pointerId: 1 }));
  };

  pointer("pointerdown", 50, 2);
  pointer("pointermove", 200);
  frame(50);
  assert.equal(captured.size, 0);
  assert.equal(handle.yaw(), 2);

  pointer("pointerdown", 50, 0, "touch");
  assert.ok(captured.has(1));
  pointer("pointermove", 200, 0, "touch");
  assert.equal(handle.yaw(), 92);
  frame(50);
  assert.equal(handle.yaw(), 92);
  pointer("pointercancel", 200, 0, "touch");
  frame(50);
  assert.equal(handle.yaw(), 94);

  pointer("pointerdown", 200);
  pointer("pointermove", 50);
  pointer("pointerup", 50);
  assert.equal(handle.yaw(), 4);
  handle.destroy();
});

test("reduced motion starts still, and hiding the page pauses a requested turn without a jump", () => {
  const stage = fakeStage(true);
  const handle = bindTurn(stage.container, {}, { autoPlay: true, yaw: 30 });
  stage.frame(50);
  assert.equal(handle.playing(), false);
  assert.equal(handle.yaw(), 30);

  handle.play();
  stage.frame(50);
  assert.equal(handle.yaw(), 32);
  stage.doc.hidden = true;
  stage.doc.dispatchEvent(new Event("visibilitychange"));
  stage.frame(5_000);
  assert.equal(handle.yaw(), 32);
  stage.doc.hidden = false;
  stage.doc.dispatchEvent(new Event("visibilitychange"));
  stage.frame(50);
  assert.equal(handle.yaw(), 34);
  handle.destroy();

  const forced = fakeStage(true);
  const override = bindTurn(forced.container, {}, { autoPlay: true, force: true });
  forced.frame(50);
  assert.equal(override.yaw(), 2);
  override.destroy();
});
