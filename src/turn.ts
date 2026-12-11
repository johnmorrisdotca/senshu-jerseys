// Turning: the jersey as a thin piece of cloth that turns about its vertical axis. The front foreshortens as it turns, to an edge at 90 degrees where the cloth's thickness
// shows (at the shoulders and the hem and down the sides), and the back, with its name and number, shows from 90 to 270 degrees. 2.5D: flat drawings on a turning plane,
// each a string of SVG. `jerseyFrame` is one angle; `bindTurn` is the pointer, the keys and the automatic turn, in a container.
import { cutSpec } from "./cuts.ts";
import { hexOf, shade } from "./colour.ts";
import { JERSEY_HEIGHT, JERSEY_WIDTH, jerseyBox, jerseyView, uidOf, type View } from "./jersey.ts";
import { resolve, type JerseyOptions } from "./options.ts";
import { titleOf } from "./title.ts";
import type { EmblemRenderer } from "./emblems.ts";
import { esc } from "./colour.ts";
import { n2 } from "./path.ts";
import { applyVolume, cellsOf, volumeDesc, volumeDetails, volumeMarkup, type VolumeDesc } from "./volume.ts";

export const DEFAULT_TURN_SPEED = 40;

/**
 * A jersey to turn: the options of `renderJersey` with the angle, the thickness of the cloth, whether to draw it with depth and how far to tip it.
 *
 * @example
 * ```ts
 * import type { TurnOptions } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const options: TurnOptions = { cut: "hockey", colors: ["#af1e2d", "#ffffff"], number: 9, yaw: 45, volume: true };
 * console.log(options.yaw);
 * ```
 */
export interface TurnOptions extends JerseyOptions {
  /** The turn about the vertical axis in degrees: 0 the front, 90 the edge, 180 the back. Any number; it is taken round. */
  yaw?: number;
  /** How thick the cloth shows at the edge, in drawing units (0 to 40; 14 by default). */
  thickness?: number;
  /**
   * Draw the shirt as a garment with volume (see `volume.ts`): a body and two sleeves with depth that turn as one, the flat front and back drawings wrapped over them, in every angle. False
   * (the default) keeps the flat card with its edge, which `thickness` shapes.
   */
  volume?: boolean;
  /** For `volume`: how far the camera looks down on the shirt, in degrees (0 to 20; 8 by default). */
  pitch?: number;
  emblems?: EmblemRenderer;
}

const SLICES = 6;
/** The shortest time between two frames of the automatic turn, in milliseconds (about sixty a second). */
const MIN_FRAME_MS = 15;

/**
 * A turn taken into -180 up to 180; anything that is not a number is 0.
 *
 * @param yaw - an angle in degrees, or anything else
 * @returns the angle from -180 up to 180; 0 when it is not a finite number
 * @example
 * ```ts
 * import { normalYaw } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * console.log(normalYaw(270), normalYaw("x"));
 * ```
 */
export function normalYaw(yaw: unknown): number {
  if (typeof yaw !== "number" || !Number.isFinite(yaw)) return 0;
  const t = ((((yaw + 180) % 360) + 360) % 360) - 180;
  return Object.is(t, -0) ? 0 : t;
}

/**
 * What one angle looks like: which face shows, each face's matrix, how dark the foreshortened face is, and the matrix of each slice of the edge.
 *
 * @example
 * ```ts
 * import { turnState, type TurnState } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const state: TurnState = turnState(60);
 * console.log(state.front.visible, state.slab);
 * ```
 */
export interface TurnState {
  yaw: number;
  front: { visible: boolean; matrix: string; shade: number };
  back: { visible: boolean; matrix: string; shade: number };
  slices: string[];
  /** The edge-on profile of the cloth, a narrow upright slab: its left side and its width. */
  slab: { x: number; width: number };
}

/**
 * Where each part of a flat jersey is at one angle: which face shows, its matrix and shade, the matrices of the slices of the edge and the slab between.
 *
 * @param yawDeg - the angle in degrees, 0 the front and 180 the back
 * @param thickness - how thick the cloth is, 0 to 40 (14 by default)
 * @returns the state of the turn at that angle
 * @example
 * ```ts
 * import { turnState } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const state = turnState(90);
 * console.log(state.yaw, state.front.visible, state.slices.length);
 * ```
 */
export function turnState(yawDeg: unknown, thickness = 14): TurnState {
  const yaw = normalYaw(yawDeg);
  const t = Math.max(0, Math.min(40, Number.isFinite(thickness) ? thickness : 14));
  const rad = (yaw * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const cx = JERSEY_WIDTH / 2;
  const m = (a: number, e: number): string => `matrix(${n2(a)} 0 0 1 ${n2(e)} 0)`;
  const shadeOf = (v: number): number => Math.round(Math.min(0.42, 0.42 * (1 - Math.abs(v))) * 100) / 100;
  const slices: string[] = [];
  for (let i = 0; i < SLICES; i++) {
    const z = (-0.5 + i / (SLICES - 1)) * t;
    slices.push(m(c, cx - cx * c + s * z));
  }
  const slabWidth = Math.max(2, t * Math.abs(s));
  return {
    yaw,
    slab: { x: Math.round((cx - slabWidth / 2) * 100) / 100, width: Math.round(slabWidth * 100) / 100 },
    front: { visible: c > 0.0005, matrix: m(c, cx - cx * c + (s * t) / 2), shade: shadeOf(c) },
    back: { visible: c < -0.0005, matrix: m(-c, cx + cx * c - (s * t) / 2), shade: shadeOf(c) },
    slices,
  };
}

/**
 * The jersey at one angle as an SVG document.
 *
 * @param options - the jersey as for `renderJersey`, with `yaw` (the angle in degrees), `thickness`, `volume` (a garment with depth) and `pitch`
 * @returns an SVG document of the jersey at that angle
 * @example
 * ```ts
 * import { jerseyFrame } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const svg = jerseyFrame({ cut: "hockey", colors: ["#af1e2d", "#ffffff"], number: 9, yaw: 45 });
 * console.log(svg.startsWith("<svg"));
 * ```
 */
export function jerseyFrame(options?: TurnOptions): string {
  const o: TurnOptions = options !== null && typeof options === "object" ? options : {};
  const base = { ...o, view: "front" as const };
  const rf = resolve(base);
  const rb = resolve({ ...o, view: "back" });
  const volume = o.volume === true;
  const front = jerseyView(rf, "front", uidOf(rf, "tf"), o.emblems, volume ? { rim: false, details: false } : {});
  const back = jerseyView(rb, "back", uidOf(rb, "tb"), o.emblems, volume ? { mirror: true, rim: false, details: false } : {});
  if (volume) return volumeFrame(o, rf, front, back);
  const st = turnState(o.yaw, o.thickness);
  const edge = hexOf(shade(rf.body, -0.38));
  const edgeLit = hexOf(shade(rf.body, -0.22));
  const line = rf.look === "line";
  let slices = "";
  st.slices.forEach((matrix, i) => {
    slices += `<use href="#${front.outlineId}" data-turn="slice" fill="${line ? "none" : i % 2 === 0 ? edge : edgeLit}" ${line ? 'stroke="currentColor" stroke-width="3" ' : ""}transform="${matrix}"/>`;
  });
  const spec = cutSpec(rf.cut, rf.fit);
  const slab = `<rect data-turn="slab" x="${st.slab.x}" y="${spec.ny - 5}" width="${st.slab.width}" height="${spec.hy - spec.ny + 5}" rx="2.5" fill="${line ? "none" : edge}"${line ? ' stroke="currentColor" stroke-width="3"' : ""}/>`;
  const face = (which: "front" | "back", v: typeof front, s: TurnState["front"]): string =>
    `<g data-turn="${which}" transform="${s.matrix}"${s.visible ? "" : ' display="none"'}>${v.body}<use href="#${v.outlineId}" data-turn="${which}-shade" fill="#000" fill-opacity="${s.shade}" stroke="none"/></g>`;
  // The box of the cut, the same at every angle and every thickness and the one the still is drawn in: a sleeve swung out, or the cloth's edge, never leaves it.
  const box = jerseyBox(rf.cut);
  const w = n2((rf.size * box.w) / JERSEY_WIDTH);
  const h = Math.round(((rf.size * JERSEY_HEIGHT) / JERSEY_WIDTH) * 100) / 100;
  const id = uidOf(rf, "turn");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(box.x)} 0 ${n2(box.w)} ${JERSEY_HEIGHT}" width="${w}" height="${h}" role="img" aria-labelledby="${id}T" data-yaw="${n2(st.yaw)}"><title id="${id}T">${esc(titleOf(rf))}</title><defs>${front.defs}${back.defs}</defs><g data-turn="edge">${slab}${slices}</g>${face("front", front, st.front)}${face("back", back, st.back)}</svg>`;
}

/** How far the garment, tipped by `desc.pitch`, goes above the top and below the bottom of a picture `height` tall at any turn, in whole units (0 when it stays inside, as it does at the default tip). */
export function tipReach(desc: VolumeDesc, height: number): [number, number] {
  if (desc.pitch <= 8) return [0, 0];
  const cp = Math.cos((desc.pitch * Math.PI) / 180);
  const sp = Math.sin((desc.pitch * Math.PI) / 180);
  let lo = 0;
  let hi = height;
  for (const c of cellsOf(desc)) {
    for (let k = 0; k < 3; k++) {
      const x = c.p[3 * k] as number;
      const y = c.p[3 * k + 1] as number;
      const z = c.p[3 * k + 2] as number;
      // The farthest the point's depth reaches over a whole turn is its distance from the axis.
      const r = Math.hypot(x, z);
      lo = Math.min(lo, y * cp - r * sp);
      hi = Math.max(hi, y * cp + r * sp);
    }
  }
  return [Math.max(0, Math.ceil(-lo)), Math.max(0, Math.ceil(hi - height))];
}

/** The shirt as a garment with volume, at one angle: the two drawings once in the defs, the cells (see `volume.ts`) wrapped over a body and two sleeves. */
function volumeFrame(o: TurnOptions, rf: ReturnType<typeof resolve>, front: View, back: View): string {
  const box = jerseyBox(rf.cut);
  const id = uidOf(rf, "vol");
  const pitch = typeof o.pitch === "number" && Number.isFinite(o.pitch) ? Math.max(0, Math.min(30, o.pitch)) : 8;
  const yaw = normalYaw(o.yaw);
  const desc = volumeDesc(rf, pitch);
  // Tipped forward, a sleeve's end swings above and below the drawing's own height: the picture grows to hold it, at every angle.
  const [up, down] = tipReach(desc, JERSEY_HEIGHT);
  const w = n2((rf.size * box.w) / JERSEY_WIDTH);
  const h = Math.round(((rf.size * (JERSEY_HEIGHT + up + down)) / JERSEY_WIDTH) * 100) / 100;
  const mk = volumeMarkup(desc, id, `${id}F`, `${id}B`, front.clipId, back.clipId, yaw, rf.look !== "line", volumeDetails(rf));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(box.x)} ${-up} ${n2(box.w)} ${JERSEY_HEIGHT + up + down}" width="${w}" height="${h}" role="img" aria-labelledby="${id}T" data-yaw="${n2(yaw)}" data-vol="${JSON.stringify(desc).replace(/"/g, "&quot;")}"><title id="${id}T">${esc(titleOf(rf))}</title><defs>${front.defs}${back.defs}<g id="${id}F">${front.body}</g><g id="${id}B">${back.body}</g>${mk.defs}</defs>${mk.body}</svg>`;
}

/**
 * Move an SVG made by `jerseyFrame` to an angle without redrawing it: only the transforms change.
 *
 * @param svg - the SVG element `jerseyFrame` made, on the page
 * @param yawDeg - the angle in degrees, 0 the front and 180 the back; anything that is not a number is 0
 * @param thickness - how thick the cloth is, 0 to 40 (14 by default); only a flat drawing uses it
 * @returns the angle it was set to, taken into -180 up to 180
 * @example
 * ```ts no-run
 * import { applyTurn, jerseyFrame } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const host = document.createElement("div");
 * host.innerHTML = jerseyFrame({ cut: "hockey", colors: ["#af1e2d", "#ffffff"], number: 9 });
 * const svg = host.querySelector("svg");
 * if (svg) console.log(applyTurn(svg, 90));
 * ```
 */
export function applyTurn(svg: Element, yawDeg: unknown, thickness = 14): number {
  if (svg.hasAttribute("data-vol")) {
    const yaw = normalYaw(yawDeg);
    svg.setAttribute("data-yaw", n2(yaw));
    applyVolume(svg, yaw);
    return yaw;
  }
  const st = turnState(yawDeg, thickness);
  svg.setAttribute("data-yaw", n2(st.yaw));
  const slab = svg.querySelector('[data-turn="slab"]');
  slab?.setAttribute("x", String(st.slab.x));
  slab?.setAttribute("width", String(st.slab.width));
  const slices = svg.querySelectorAll('[data-turn="slice"]');
  slices.forEach((el, i) => { el.setAttribute("transform", st.slices[i] ?? ""); });
  for (const which of ["front", "back"] as const) {
    const g = svg.querySelector(`[data-turn="${which}"]`);
    const s = st[which];
    if (g === null) continue;
    g.setAttribute("transform", s.matrix);
    if (s.visible) g.removeAttribute("display");
    else g.setAttribute("display", "none");
    svg.querySelector(`[data-turn="${which}-shade"]`)?.setAttribute("fill-opacity", String(s.shade));
  }
  return st.yaw;
}

/**
 * Which way the jersey turns by itself, seen from above. `"counterclockwise"` is how it has always turned: the front swings to the viewer's right and the wearer's right side comes round to face
 * the viewer. `"clockwise"` is the other way: the front swings to the viewer's left and the wearer's left side comes round. Dragging, the keys and `setYaw` are not affected: a drag to the right
 * always swings the front to the right.
 *
 * @example
 * ```ts
 * import type { TurnDirection } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const value: TurnDirection = "clockwise";
 * console.log(value);
 * ```
 */
export type TurnDirection = "clockwise" | "counterclockwise";

/**
 * A direction from anything: `"clockwise"` is clockwise, and everything else is the default, `"counterclockwise"`.
 *
 * @param value - a direction, or anything else
 * @returns `"clockwise"` for `"clockwise"` and `"counterclockwise"` for everything else
 * @example
 * ```ts
 * import { turnDirection } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * console.log(turnDirection("clockwise"), turnDirection(undefined));
 * ```
 */
export function turnDirection(value: unknown): TurnDirection {
  return value === "clockwise" ? "clockwise" : "counterclockwise";
}

/**
 * How a turn behaves: where it starts, whether and how fast it turns by itself, its direction, and what to call on a change.
 *
 * @example
 * ```ts
 * import type { TurnSettings } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const settings: TurnSettings = { autoPlay: true, speed: 30, direction: "clockwise" };
 * console.log(settings);
 * ```
 */
export interface TurnSettings {
  /** The angle to start at. */
  yaw?: number;
  /** Begin turning by itself (not under `prefers-reduced-motion`, unless `force`). */
  autoPlay?: boolean;
  /** Degrees a second while it turns by itself (40 by default). */
  speed?: number;
  /** Which way it turns by itself (`"counterclockwise"`, the way it always has, by default). */
  direction?: TurnDirection;
  /** Turn by itself even where the reader prefers reduced motion. */
  force?: boolean;
  /** Called with the angle after each change. */
  onChange?: (yaw: number) => void;
  /** Called with whether it is turning by itself, each time that changes (a key, a button or a call). */
  onPlay?: (playing: boolean) => void;
}

/**
 * What `bindTurn` gives back: read and set the angle, start and stop the turn, change its direction, draw again and take it down.
 *
 * @example
 * ```ts
 * import type { TurnHandle } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const spin = (turn: TurnHandle) => turn.setYaw(turn.yaw() + 90);
 * console.log(typeof spin);
 * ```
 */
export interface TurnHandle {
  yaw(): number;
  setYaw(yaw: number): void;
  playing(): boolean;
  play(): void;
  pause(): void;
  togglePlay(): void;
  /** Which way it turns by itself. */
  direction(): TurnDirection;
  /** Change which way it turns by itself, at once and without stopping it. */
  setDirection(direction: TurnDirection): void;
  /** Degrees a second while it turns by itself. */
  speed(): number;
  /** Change how fast it turns by itself (degrees a second, a finite number above 0), at once and without stopping it. Anything else is left as it was. */
  setSpeed(speed: number): void;
  /** Draw again with new options, keeping the angle. */
  update(options: TurnOptions): void;
  destroy(): void;
}

/**
 * A jersey you can turn, in a container: drag it, press the left and right arrows (15 degrees; Shift for 45), Home to face the front, Space to start and stop it, or turn it by
 * itself. It does nothing while nobody has asked: no timer runs while it is still, it stops when the tab is hidden, and it starts still under `prefers-reduced-motion`.
 *
 * @param container - the element to draw the jersey in
 * @param options - the jersey, as for `jerseyFrame`
 * @param settings - the angle to start at, whether it turns by itself, how fast, which way and what to call when it changes
 * @returns a handle to read and set the angle, start and stop the turn, change the direction, draw again with new options and take it all down
 * @example
 * ```ts no-run
 * import { bindTurn } from "@johnmorrisdotca/senshu-jerseys/turn";
 *
 * const box = document.querySelector<HTMLElement>("#jersey");
 * if (box) {
 *   const turn = bindTurn(box, { cut: "hockey", colors: ["#af1e2d", "#ffffff"], number: 9 }, { autoPlay: true });
 *   turn.setYaw(180);
 * }
 * ```
 */
export function bindTurn(container: HTMLElement, options?: TurnOptions, settings: TurnSettings = {}): TurnHandle {
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  let opts: TurnOptions = { ...options };
  let yaw = normalYaw(settings.yaw ?? opts.yaw ?? 0);
  let speed = typeof settings.speed === "number" && Number.isFinite(settings.speed) ? settings.speed : DEFAULT_TURN_SPEED;
  let way = turnDirection(settings.direction);
  let svg: Element | null = null;
  let alive = true;
  let want = false;
  let frame = 0;
  let last = 0;
  let seen = true;
  let observer: IntersectionObserver | undefined;
  let dragging = false;
  let from = { x: 0, yaw: 0 };
  const reduced = (): boolean => win?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;

  const draw = (): void => {
    container.innerHTML = jerseyFrame({ ...opts, yaw });
    svg = container.querySelector("svg");
  };
  const show = (next: number): void => {
    yaw = normalYaw(next);
    if (svg !== null) applyTurn(svg, yaw, opts.thickness);
    settings.onChange?.(yaw);
  };
  const running = (): boolean => frame !== 0;
  const stopLoop = (): void => {
    if (frame !== 0) win?.cancelAnimationFrame(frame);
    frame = 0;
  };
  const tick = (now: number): void => {
    frame = 0;
    if (!alive || !want || dragging || doc.hidden || !seen) return;
    // About sixty a second at most, on a screen that draws more: the next frame is asked for, and the time since the last one drawn is kept.
    if (now - last < MIN_FRAME_MS) {
      frame = win?.requestAnimationFrame(tick) ?? 0;
      return;
    }
    // The time since the last frame, clamped, so that a tab that was away does not jump.
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    show(yaw + (way === "clockwise" ? -1 : 1) * speed * dt);
    frame = win?.requestAnimationFrame(tick) ?? 0;
  };
  const start = (): void => {
    if (!alive || !want || dragging || doc.hidden || !seen || running() || win === null) return;
    last = win.performance.now();
    frame = win.requestAnimationFrame(tick);
  };

  draw();
  container.setAttribute("tabindex", "0");
  container.setAttribute("role", "group");
  container.setAttribute("aria-roledescription", "turntable");
  container.setAttribute("aria-label", titleOf(resolve(opts)));
  container.style.touchAction = "pan-y";
  container.style.cursor = "grab";
  container.style.userSelect = "none";

  const onDown = (e: PointerEvent): void => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    from = { x: e.clientX, yaw };
    stopLoop();
    try {
      container.setPointerCapture(e.pointerId);
    } catch {
      /* a pointer that is already gone */
    }
    container.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent): void => {
    if (!dragging) return;
    const width = container.clientWidth || JERSEY_WIDTH;
    // A drag across the container's width is a half turn.
    show(from.yaw + ((e.clientX - from.x) / width) * 180);
  };
  const onUp = (): void => {
    if (!dragging) return;
    dragging = false;
    container.style.cursor = "grab";
    start();
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const big = e.shiftKey ? 45 : 15;
    switch (e.key) {
      case "ArrowLeft": show(yaw - big); break;
      case "ArrowRight": show(yaw + big); break;
      case "Home": show(0); break;
      case " ":
      case "Spacebar": handle.togglePlay(); break;
      default: return;
    }
    e.preventDefault();
  };
  const onVisible = (): void => {
    if (doc.hidden) stopLoop();
    else start();
  };
  container.addEventListener("pointerdown", onDown);
  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerup", onUp);
  container.addEventListener("pointercancel", onUp);
  container.addEventListener("keydown", onKey);
  doc.addEventListener("visibilitychange", onVisible);
  // Out of sight it does not turn: it starts again when it comes back.
  if (typeof win?.IntersectionObserver === "function") {
    observer = new win.IntersectionObserver((entries) => {
      seen = entries[entries.length - 1]?.isIntersecting !== false;
      if (seen) start();
      else stopLoop();
    });
    observer.observe(container);
  }

  const handle: TurnHandle = {
    yaw: () => yaw,
    setYaw: (next) => show(next),
    playing: () => want,
    play() {
      const was = want;
      want = true;
      start();
      if (!was) settings.onPlay?.(true);
    },
    pause() {
      const was = want;
      want = false;
      stopLoop();
      if (was) settings.onPlay?.(false);
    },
    togglePlay() {
      if (want) handle.pause();
      else handle.play();
    },
    direction: () => way,
    setDirection(next) {
      way = turnDirection(next);
    },
    speed: () => speed,
    setSpeed(next) {
      if (typeof next === "number" && Number.isFinite(next) && next > 0) speed = next;
    },
    update(next) {
      if (!alive) return;
      opts = { ...next };
      draw();
      container.setAttribute("aria-label", titleOf(resolve(opts)));
    },
    destroy() {
      if (!alive) return;
      alive = false;
      want = false;
      stopLoop();
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerup", onUp);
      container.removeEventListener("pointercancel", onUp);
      container.removeEventListener("keydown", onKey);
      doc.removeEventListener("visibilitychange", onVisible);
      observer?.disconnect();
      container.replaceChildren();
    },
  };
  if (settings.autoPlay === true && (settings.force === true || !reduced())) handle.play();
  return handle;
}
