/**
 * Replays the template's Webflow Interactions 2 data (src/data/ix2.json) with GSAP: hover, click, scroll-into-view,
 * scroll-progress and mouse-move interactions, page start/finish, page scroll up/down and dropdown events, with
 * Webflow's media queries, initial states, eases, units, smoothing and resting states.
 * Written for this theme (Morph, 2026-11-13); no Webflow code is shipped.
 */
import site from "../data/site.json";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

type Cfg = Record<string, any>;
interface Item { id: string; actionTypeId: string; config: Cfg }
interface ActionList {
  id: string;
  useFirstGroupAsInitialState?: boolean;
  actionItemGroups?: { actionItems: Item[] }[];
  continuousParameterGroups?: { id: string; type: string; continuousActionGroups: { keyframe: number; actionItems: Item[] }[] }[];
}
interface Ev {
  id: string;
  eventTypeId: string;
  action: { actionTypeId: string; config: Cfg; instant?: boolean };
  mediaQueries: string[];
  target: { id?: string; selector?: string; appliesTo?: string };
  config: Cfg | Cfg[];
}

const MQ: Record<string, string> = {
  main: "(min-width: 992px)",
  medium: "(min-width: 768px) and (max-width: 991px)",
  small: "(min-width: 480px) and (max-width: 767px)",
  tiny: "(max-width: 479px)",
};
const currentMq = () => Object.keys(MQ).find((k) => matchMedia(MQ[k]).matches) || "main";

/* ---------- eases (IX2 names -> GSAP) ---------- */
const BEZ: Record<string, number[]> = { ease: [0.25, 0.1, 0.25, 1], easeIn: [0.42, 0, 1, 1], easeOut: [0, 0, 0.58, 1], easeInOut: [0.42, 0, 0.58, 1] };
// Webflow's own IX2 easing functions (same formulas as its runtime), so curves match exactly.
const P = Math.pow;
const bounceOut = (e: number) =>
  e < 1 / 2.75 ? 7.5625 * e * e : e < 2 / 2.75 ? 7.5625 * (e -= 1.5 / 2.75) * e + 0.75 : e < 2.5 / 2.75 ? 7.5625 * (e -= 2.25 / 2.75) * e + 0.9375 : 7.5625 * (e -= 2.625 / 2.75) * e + 0.984375;
const elastic = (e: number, dir: "in" | "out") => {
  if (e === 0 || e === 1) return e;
  const n = 0.3, t = (n / (2 * Math.PI)) * Math.asin(1);
  return dir === "out" ? P(2, -10 * e) * Math.sin((2 * Math.PI * (e - t)) / n) + 1 : -(P(2, 10 * (e -= 1)) * Math.sin((2 * Math.PI * (e - t)) / n));
};
const FN: Record<string, (e: number) => number> = {
  linear: (e) => e,
  inQuad: (e) => P(e, 2), outQuad: (e) => -(P(e - 1, 2) - 1), inOutQuad: (e) => ((e /= 0.5) < 1 ? 0.5 * P(e, 2) : -0.5 * ((e -= 2) * e - 2)),
  inCubic: (e) => P(e, 3), outCubic: (e) => P(e - 1, 3) + 1, inOutCubic: (e) => ((e /= 0.5) < 1 ? 0.5 * P(e, 3) : 0.5 * (P(e - 2, 3) + 2)),
  inQuart: (e) => P(e, 4), outQuart: (e) => -(P(e - 1, 4) - 1), inOutQuart: (e) => ((e /= 0.5) < 1 ? 0.5 * P(e, 4) : -0.5 * ((e -= 2) * P(e, 3) - 2)),
  inQuint: (e) => P(e, 5), outQuint: (e) => P(e - 1, 5) + 1, inOutQuint: (e) => ((e /= 0.5) < 1 ? 0.5 * P(e, 5) : 0.5 * (P(e - 2, 5) + 2)),
  inSine: (e) => -Math.cos((Math.PI / 2) * e) + 1, outSine: (e) => Math.sin((Math.PI / 2) * e), inOutSine: (e) => -0.5 * (Math.cos(Math.PI * e) - 1),
  inExpo: (e) => (e === 0 ? 0 : P(2, 10 * (e - 1))), outExpo: (e) => (e === 1 ? 1 : -P(2, -10 * e) + 1),
  inOutExpo: (e) => (e === 0 ? 0 : e === 1 ? 1 : (e /= 0.5) < 1 ? 0.5 * P(2, 10 * (e - 1)) : 0.5 * (-P(2, -10 * --e) + 2)),
  inCirc: (e) => -(Math.sqrt(1 - e * e) - 1), outCirc: (e) => Math.sqrt(1 - P(e - 1, 2)),
  inOutCirc: (e) => ((e /= 0.5) < 1 ? -0.5 * (Math.sqrt(1 - e * e) - 1) : 0.5 * (Math.sqrt(1 - (e -= 2) * e) + 1)),
  outBounce: bounceOut, bounce: bounceOut,
  bouncePast: (e) =>
    e < 1 / 2.75 ? 7.5625 * e * e : e < 2 / 2.75 ? 2 - (7.5625 * (e -= 1.5 / 2.75) * e + 0.75) : e < 2.5 / 2.75 ? 2 - (7.5625 * (e -= 2.25 / 2.75) * e + 0.9375) : 2 - (7.5625 * (e -= 2.625 / 2.75) * e + 0.984375),
  inBack: (e) => e * e * (2.70158 * e - 1.70158), outBack: (e) => (e -= 1) * e * (2.70158 * e + 1.70158) + 1,
  inOutBack: (e) => { let t = 1.70158; return (e /= 0.5) < 1 ? 0.5 * (e * e * (((t *= 1.525) + 1) * e - t)) : 0.5 * ((e -= 2) * e * (((t *= 1.525) + 1) * e + t) + 2); },
  swingFrom: (e) => e * e * (2.70158 * e - 1.70158), swingTo: (e) => (e -= 1) * e * (2.70158 * e + 1.70158) + 1,
  swingFromTo: (e) => { let t = 1.70158; return (e /= 0.5) < 1 ? 0.5 * (e * e * (((t *= 1.525) + 1) * e - t)) : 0.5 * ((e -= 2) * e * (((t *= 1.525) + 1) * e + t) + 2); },
  inElastic: (e) => elastic(e, "in"), outElastic: (e) => elastic(e, "out"),
  inOutElastic: (e) => {
    if (e === 0) return 0;
    if ((e /= 0.5) === 2) return 1;
    const n = 0.45, t = (n / (2 * Math.PI)) * Math.asin(1);
    return e < 1 ? -0.5 * (P(2, 10 * (e -= 1)) * Math.sin((2 * Math.PI * (e - t)) / n)) : P(2, -10 * (e -= 1)) * Math.sin((2 * Math.PI * (e - t)) / n) * 0.5 + 1;
  },
};
const easeCache = new Map<string, string | gsap.EaseFunction>();
function ease(e: unknown): string | gsap.EaseFunction {
  if (!e) return "none";
  const k = JSON.stringify(e);
  if (easeCache.has(k)) return easeCache.get(k)!;
  let out: string | gsap.EaseFunction = "none";
  const b = Array.isArray(e) ? (e as number[]) : BEZ[e as string];
  if (b) out = CustomEase.create("ix" + easeCache.size, `M0,0 C${b[0]},${b[1]} ${b[2]},${b[3]} 1,1`);
  else if (FN[e as string]) out = FN[e as string];
  easeCache.set(k, out);
  return out;
}

/* ---------- values ---------- */
const unit = (u: string | undefined, fallback = "px") => {
  const x = (u || "").toLowerCase();
  return x === "" ? fallback : x;
};
function itemVars(it: Item): gsap.TweenVars {
  const c = it.config;
  const v: gsap.TweenVars = {};
  switch (it.actionTypeId) {
    case "TRANSFORM_MOVE": {
      for (const [ax, key, pk] of [["x", "xValue", "xPercent"], ["y", "yValue", "yPercent"], ["z", "zValue", ""]] as const) {
        if (c[key] == null) continue;
        const u = unit(c[ax + "Unit"]);
        if (u === "%" && pk) v[pk] = c[key];
        else v[ax] = u === "px" ? c[key] : `${c[key]}${u}`;
        if (pk && u !== "%") v[pk] = 0;
      }
      break;
    }
    case "TRANSFORM_SCALE":
      if (c.xValue != null) v.scaleX = c.xValue;
      if (c.yValue != null) v.scaleY = c.yValue;
      if (c.zValue != null) v.scaleZ = c.zValue;
      break;
    case "TRANSFORM_ROTATE":
      if (c.xValue != null) v.rotationX = c.xValue;
      if (c.yValue != null) v.rotationY = c.yValue;
      if (c.zValue != null) v.rotation = c.zValue;
      break;
    case "TRANSFORM_SKEW":
      if (c.xValue != null) v.skewX = c.xValue;
      if (c.yValue != null) v.skewY = c.yValue;
      break;
    case "STYLE_OPACITY":
      v.opacity = c.value;
      break;
    case "STYLE_SIZE": {
      const size = (val: unknown, u: string) => (u === "AUTO" ? "auto" : `${val}${unit(u).toLowerCase()}`);
      if (c.widthUnit && (c.widthValue !== undefined || c.widthUnit === "AUTO")) v.width = size(c.widthValue, c.widthUnit);
      if (c.heightUnit && (c.heightValue !== undefined || c.heightUnit === "AUTO")) v.height = size(c.heightValue, c.heightUnit);
      break;
    }
    case "STYLE_FILTER":
      v.filter = (c.filters || []).map((f: Cfg) => `${f.type === "hueRotate" ? "hue-rotate" : f.type}(${f.value}${f.unit ?? ""})`).join(" ") || "none";
      break;
    case "STYLE_TEXT_COLOR":
      v.color = `rgba(${c.rValue},${c.gValue},${c.bValue},${c.aValue})`;
      break;
    case "STYLE_BACKGROUND_COLOR":
      v.backgroundColor = `rgba(${c.rValue},${c.gValue},${c.bValue},${c.aValue})`;
      break;
    case "STYLE_BORDER":
      v.borderColor = `rgba(${c.rValue},${c.gValue},${c.bValue},${c.aValue})`;
      break;
    case "GENERAL_DISPLAY":
      v.display = c.value;
      break;
  }
  return v;
}

/* ---------- targets ---------- */
function targetsOf(it: Item, el: Element | null, preset: boolean): Element[] {
  const t = it.config.target;
  if (t === undefined || preset) return el ? [el] : [];
  if (!t || (!t.id && !t.selector)) return [];
  if (t.useEventTarget === true) return el ? [el] : [];
  if (t.selector) {
    if (t.useEventTarget === "CHILDREN") return el ? Array.from(el.querySelectorAll(t.selector)) : [];
    if (t.useEventTarget === "SIBLINGS")
      return el?.parentElement ? Array.from(el.parentElement.children).filter((c) => c !== el && c.matches(t.selector)) : [];
    if (t.useEventTarget === "PARENT") {
      const p = el?.parentElement?.closest(t.selector);
      return p ? [p] : [];
    }
    return Array.from(document.querySelectorAll(t.selector));
  }
  const wid = String(t.id).includes("|") ? String(t.id).split("|")[1] : String(t.id);
  if (!wid) return [];
  if (t.useEventTarget === "CHILDREN") return el ? Array.from(el.querySelectorAll(`[data-w-id="${wid}"]`)) : [];
  return Array.from(document.querySelectorAll(`[data-w-id="${wid}"]`));
}

/* ---------- lottie hook (set by main.ts) ---------- */
export const lotties = new WeakMap<Element, { goToAndStop: (f: number, isFrame: boolean) => void; totalFrames: number }>();
function lottieTween(tl: gsap.core.Timeline, els: Element[], it: Item, at: number, instant: boolean) {
  for (const el of els) {
    const anim = lotties.get(el);
    if (!anim) continue;
    const st = el as unknown as { __ixFrame?: number };
    const target = (it.config.value / 100) * anim.totalFrames;
    const proxy = { f: st.__ixFrame ?? 0 };
    const onUpdate = () => {
      st.__ixFrame = proxy.f;
      anim.goToAndStop(proxy.f, true);
    };
    if (instant) tl.call(() => { proxy.f = target; onUpdate(); }, [], at);
    else tl.to(proxy, { f: target, duration: (it.config.duration || 0) / 1000, ease: ease(it.config.easing), onUpdate }, at + (it.config.delay || 0) / 1000);
  }
}

/* ---------- action lists ---------- */
/**
 * Webflow writes start states as one transform string (translate3d … skew(xdeg, ydeg)). GSAP reads an existing
 * transform as a matrix, which turns a skewY into rotation + skewX, so a later tween back to skewY: 0 would leave the
 * element skewed. Elements whose start state has a skew get their values set by name first (2026-11-14).
 */
const primed = new WeakSet<Element>();
function primeTransform(el: Element) {
  if (primed.has(el)) return;
  primed.add(el);
  const s = (el as HTMLElement).style?.transform || "";
  if (!s) {
    // Webflow writes its own transform string, which replaces a transform set in the stylesheet; start from identity
    // too, instead of letting GSAP read the stylesheet's transform into its values
    const cs = getComputedStyle(el).transform;
    if (cs && cs !== "none") gsap.set(el, { x: 0, y: 0, z: 0, xPercent: 0, yPercent: 0, rotation: 0, rotationX: 0, rotationY: 0, skewX: 0, skewY: 0, scaleX: 1, scaleY: 1 });
    return;
  }
  const sk = s.match(/skew\(\s*(-?[\d.]+)deg,\s*(-?[\d.]+)deg\s*\)/);
  if (!sk) return;
  const v: Record<string, number> = { skewX: parseFloat(sk[1]), skewY: parseFloat(sk[2]) };
  const t = s.match(/translate3d\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\)/);
  if (t) {
    for (const [val, k, pk] of [[t[1], "x", "xPercent"], [t[2], "y", "yPercent"]] as const) v[val.trim().endsWith("%") ? pk : k] = parseFloat(val);
    v.z = parseFloat(t[3]);
  }
  const sc = s.match(/scale3d\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\)/);
  if (sc) { v.scaleX = parseFloat(sc[1]); v.scaleY = parseFloat(sc[2]); }
  const rx = s.match(/rotateX\((-?[\d.]+)deg\)/), ry = s.match(/rotateY\((-?[\d.]+)deg\)/), rz = s.match(/rotateZ\((-?[\d.]+)deg\)/);
  if (rx) v.rotationX = parseFloat(rx[1]);
  if (ry) v.rotationY = parseFloat(ry[1]);
  if (rz) v.rotation = parseFloat(rz[1]);
  (el as HTMLElement).style.transform = "";
  gsap.set(el, v);
}

function addItem(tl: gsap.core.Timeline, it: Item, els: Element[], at: number, instant: boolean) {
  if (!els.length) return 0;
  if (it.actionTypeId.startsWith("TRANSFORM_")) els.forEach(primeTransform);
  if (it.actionTypeId === "PLUGIN_LOTTIE") {
    lottieTween(tl, els, it, at, instant);
    return instant ? 0 : ((it.config.delay || 0) + (it.config.duration || 0)) / 1000;
  }
  const vars = itemVars(it);
  if (!Object.keys(vars).length) return 0;
  const dur = instant ? 0 : (it.config.duration || 0) / 1000;
  const delay = instant ? 0 : (it.config.delay || 0) / 1000;
  if (dur === 0) tl.set(els, vars, at + delay);
  else tl.to(els, { ...vars, duration: dur, ease: ease(it.config.easing) }, at + delay);
  return delay + dur;
}

function playList(list: ActionList, el: Element | null, opts: { preset?: boolean; skipFirst?: boolean; loop?: boolean } = {}) {
  const tl = gsap.timeline({ repeat: opts.loop ? -1 : 0 });
  let at = 0;
  const groups = list.actionItemGroups ?? [];
  groups.forEach((g, gi) => {
    if (opts.skipFirst && gi === 0) return;
    let longest = 0;
    for (const it of g.actionItems) longest = Math.max(longest, addItem(tl, it, targetsOf(it, el, !!opts.preset), at, false));
    at += longest;
  });
  return tl;
}

function applyInitial(list: ActionList, el: Element | null, preset = false) {
  const g = list.actionItemGroups?.[0];
  if (!g) return;
  const tl = gsap.timeline();
  for (const it of g.actionItems) addItem(tl, it, targetsOf(it, el, preset), 0, true);
  tl.progress(1);
}

/** Continuous lists: a 0..100 timeline; keyframes become tweens between consecutive values. */
function continuousTimeline(group: NonNullable<ActionList["continuousParameterGroups"]>[number], el: Element) {
  const tl = gsap.timeline({ paused: true });
  const tracks = new Map<string, { kf: number; it: Item }[]>();
  for (const k of group.continuousActionGroups)
    for (const it of k.actionItems) {
      const key = it.actionTypeId + JSON.stringify(it.config.target ?? null);
      (tracks.get(key) || tracks.set(key, []).get(key)!).push({ kf: k.keyframe, it });
    }
  for (const frames of tracks.values()) {
    frames.sort((a, b) => a.kf - b.kf);
    const els = targetsOf(frames[0].it, el, false);
    if (!els.length) continue;
    if (frames[0].it.actionTypeId.startsWith("TRANSFORM_")) {
      els.forEach(primeTransform);
      gsap.set(els, { willChange: "transform" }); // as Webflow does
    }
    tl.set(els, itemVars(frames[0].it), 0);
    for (let i = 1; i < frames.length; i++) {
      const a = frames[i - 1], b = frames[i];
      // easing of a segment: the end keyframe's (default) or, for designs measured that way on the live site, the start's
      const segEase = (site as { continuousEaseFrom?: boolean }).continuousEaseFrom ? a.it.config.easing : b.it.config.easing;
      tl.fromTo(els, itemVars(a.it), { ...itemVars(b.it), duration: Math.max(b.kf - a.kf, 0.0001), ease: ease(segEase), immediateRender: false }, a.kf);
    }
    const last = frames[frames.length - 1];
    if (last.kf < 100) tl.set(els, itemVars(last.it), 100);
  }
  if (tl.duration() < 100) tl.set({}, {}, 100);
  return tl;
}

/* ---------- smoothing loop ---------- */
type Smooth = { tl: gsap.core.Timeline; target: number; cur: number; s: number; measure?: () => number };
const smooth = new Set<Smooth>();
function setProgress(sm: Smooth, p: number, snap = false) {
  sm.target = Math.min(1, Math.max(0, p));
  if (snap || sm.s <= 0) {
    sm.cur = sm.target;
    // a fresh paused timeline doesn't render at progress 0: pass through the end so the start values are applied
    if (snap) sm.tl.progress(1, true);
    sm.tl.progress(sm.cur, true);
  } else smooth.add(sm);
}
gsap.ticker.add(() => {
  smooth.forEach((sm) => {
    // 2026-11-14: Webflow re-reads the trigger on every frame while easing, so a trigger whose size the animation
    // itself changes settles where Webflow's does
    if (sm.measure) sm.target = Math.min(1, Math.max(0, sm.measure()));
    sm.cur += (sm.target - sm.cur) * Math.max(1 - sm.s / 100, 0.01);
    if (Math.abs(sm.target - sm.cur) < 0.0005) {
      sm.cur = sm.target;
      smooth.delete(sm);
    }
    sm.tl.progress(sm.cur);
  });
});

function scrollProgress(el: Element, c: Cfg) {
  // Webflow's formula: offsets are a share of the element's height; "starts entering/exiting" flip them.
  const r = el.getBoundingClientRect();
  const vh = document.documentElement.clientHeight;
  const sh = document.documentElement.scrollHeight;
  let l = (c.addStartOffset ? c.addOffsetValue || 0 : 0) / 100;
  let a = (c.addEndOffset ? c.endOffsetValue || 0 : 0) / 100;
  l = c.startsEntering ? l : 1 - l;
  a = c.startsExiting ? a : 1 - a;
  const s = r.top + Math.min(r.height * l, vh);
  const f = Math.min(vh + (r.top + r.height * a - s), sh);
  return Math.min(Math.max(0, vh - s), f) / f;
}

/* ---------- init ---------- */
/** phase "early": events on the first screen (and page events), before the first paint; "late": the rest. */
export function initIx2(data: { events: Record<string, Ev>; actionLists: Record<string, ActionList> }, pageId: string, phase: "early" | "late" | "all" = "all") {
  gsap.registerPlugin(CustomEase);
  const mq = currentMq();
  const running = new Map<string, gsap.core.Timeline>(); // eventId|elementIndex -> timeline
  const elIds = new WeakMap<Element, number>();
  let nid = 0;
  const idOf = (el: Element) => elIds.get(el) ?? (elIds.set(el, ++nid), nid);
  const scrollUpdaters: (() => void)[] = [];
  const pageFinish: (() => void)[] = [];

  for (const ev of Object.values(data.events)) {
    if (!ev.mediaQueries.includes(mq)) continue;
    const t = ev.target;
    let els: Element[] = [];
    if (t.selector) els = Array.from(document.querySelectorAll(t.selector));
    else if (t.id) {
      if (!t.id.includes("|")) {
        if (t.appliesTo === "ELEMENT") els = Array.from(document.querySelectorAll(`[data-w-id="${t.id}"]`));
        else if (t.id === pageId) els = [document.documentElement];
      } else {
        const [pid, wid] = t.id.split("|");
        if (pid !== pageId) continue;
        els = Array.from(document.querySelectorAll(`[data-w-id="${wid}"]`));
      }
    }
    if (!els.length) continue;
    if (phase !== "all") {
      const onScreen = els.some((el) => el === document.documentElement || el.getBoundingClientRect().top < innerHeight);
      if (onScreen !== (phase === "early")) continue;
    }
    const ac = ev.action.config;
    const preset = ev.action.actionTypeId === "SLIDE_EFFECT" || ev.action.actionTypeId === "FADE_EFFECT" || ev.action.actionTypeId === "GROW_EFFECT";
    const list = data.actionLists[ac.actionListId];
    if (!list) continue;

    const start = (el: Element | null, opts: { loop?: boolean } = {}) => {
      const key = ev.id + "|" + (el ? idOf(el) : 0);
      if (ac.autoStopEventId) {
        const other = ac.autoStopEventId + "|" + (el ? idOf(el) : 0);
        running.get(other)?.kill();
      }
      running.get(key)?.kill();
      // Loops replay the list from the elements' current values (as Webflow does), not from recorded start values
      const tl = playList(list, el, { preset, skipFirst: !!list.useFirstGroupAsInitialState });
      // preset effects (slide/fade/grow...) carry their delay on the event, custom lists on the action
      const delay = ac.delay || (preset ? (Array.isArray(ev.config) ? ev.config[0] : ev.config)?.delay || 0 : 0);
      if (delay) tl.delay(delay / 1000);
      if (opts.loop && tl.duration() > 0) tl.eventCallback("onComplete", () => { if (running.get(key) === tl) start(el, opts); });
      running.set(key, tl);
    };

    // initial states
    if (list.useFirstGroupAsInitialState && list.actionItemGroups) for (const el of els) applyInitial(list, el, preset);

    const cfg = (Array.isArray(ev.config) ? ev.config[0] : ev.config) || {};
    switch (ev.eventTypeId) {
      case "MOUSE_OVER":
        els.forEach((el) => el.addEventListener("mouseenter", () => start(el)));
        break;
      case "MOUSE_OUT":
        els.forEach((el) => el.addEventListener("mouseleave", () => start(el)));
        break;
      case "MOUSE_CLICK":
      case "MOUSE_SECOND_CLICK": {
        const second = ev.eventTypeId === "MOUSE_SECOND_CLICK";
        els.forEach((el) => {
          const st = el as unknown as { __ixClicks?: number };
          el.addEventListener("click", () => {
            // both events share one counter per element: odd clicks -> first, even -> second
            if (!second) st.__ixClicks = (st.__ixClicks || 0) + 1;
            const n = st.__ixClicks || 0;
            if ((n % 2 === 1) !== second) start(el);
          });
        });
        break;
      }
      case "SCROLL_INTO_VIEW": {
        const off = cfg.scrollOffsetValue ?? 0;
        const unitPx = (cfg.scrollOffsetUnit || "%") === "PX";
        els.forEach((el) => {
          const io = new IntersectionObserver(
            (entries) => {
              for (const e of entries)
                if (e.isIntersecting) {
                  start(el);
                  if (!cfg.loop) io.disconnect();
                }
            },
            { rootMargin: unitPx ? `0px 0px -${off}px 0px` : `0px 0px -${off}% 0px` },
          );
          io.observe(el);
        });
        break;
      }
      case "SCROLL_OUT_OF_VIEW": {
        const off = cfg.scrollOffsetValue ?? 0;
        const unitPx = (cfg.scrollOffsetUnit || "%") === "PX";
        els.forEach((el) => {
          let was: boolean | undefined;
          const io = new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (!e.isIntersecting && was !== false) start(el);
                was = e.isIntersecting;
              }
            },
            { rootMargin: unitPx ? `0px 0px -${off}px 0px` : `0px 0px -${off}% 0px` },
          );
          io.observe(el);
        });
        break;
      }
      case "PAGE_START":
        start(els[0], { loop: !!cfg.loop });
        break;
      case "PAGE_FINISH":
        pageFinish.push(() => start(els[0], { loop: !!cfg.loop }));
        break;
      case "PAGE_SCROLL_DOWN":
      case "PAGE_SCROLL_UP": {
        const down = ev.eventTypeId === "PAGE_SCROLL_DOWN";
        let last = scrollY, dir = 0;
        addEventListener("scroll", () => {
          const d = scrollY > last ? 1 : scrollY < last ? -1 : 0;
          last = scrollY;
          if (d && d !== dir) {
            dir = d;
            if ((d === 1) === down) start(els[0]);
          }
        }, { passive: true });
        break;
      }
      case "DROPDOWN_OPEN":
      case "DROPDOWN_CLOSE":
        els.forEach((el) => el.addEventListener(ev.eventTypeId === "DROPDOWN_OPEN" ? "w-dropdown-open" : "w-dropdown-close", () => start(el)));
        break;
      // component events fired by wf-ui.ts at the same moments as Webflow's runtime (intro/outro)
      case "NAVBAR_OPEN":
      case "NAVBAR_CLOSE":
      case "TAB_ACTIVE":
      case "TAB_INACTIVE":
      case "SLIDER_ACTIVE":
      case "SLIDER_INACTIVE":
      case "ECOMMERCE_CART_OPEN":
      case "ECOMMERCE_CART_CLOSE": {
        const name = "w-ix-" + ev.eventTypeId.toLowerCase().replace(/_/g, "-");
        els.forEach((el) => el.addEventListener(name, () => start(el)));
        break;
      }
      case "MOUSE_DOWN":
      case "MOUSE_UP":
        els.forEach((el) => el.addEventListener(ev.eventTypeId === "MOUSE_DOWN" ? "mousedown" : "mouseup", () => start(el)));
        break;
      case "PAGE_SCROLL": {
        const params = (Array.isArray(ev.config) ? ev.config : [ev.config]) as Cfg[];
        for (const pc of params) {
          const group = list.continuousParameterGroups?.find((g) => g.id === pc.continuousParameterGroupId);
          if (!group) continue;
          const sm: Smooth = { tl: continuousTimeline(group, document.documentElement), target: 0, cur: 0, s: pc.smoothing ?? 0 };
          const upd = (snap = false) => {
            const max = document.documentElement.scrollHeight - innerHeight;
            const p = max > 0 ? scrollY / max : 0;
            setProgress(sm, pc.reverse ? 1 - p : p, snap);
          };
          upd(true);
          scrollUpdaters.push(() => upd());
        }
        break;
      }
      case "SCROLLING_IN_VIEW": {
        const params = (Array.isArray(ev.config) ? ev.config : [ev.config]) as Cfg[];
        for (const el of els)
          for (const pc of params) {
            const group = list.continuousParameterGroups?.find((g) => g.id === pc.continuousParameterGroupId);
            if (!group) continue;
            const sm: Smooth = { tl: continuousTimeline(group, el), target: 0, cur: 0, s: pc.smoothing ?? 0 };
            const upd = (snap = false) => setProgress(sm, scrollProgress(el, pc), snap);
            sm.measure = () => scrollProgress(el, pc);
            // Webflow starts these at 0, then measures once the page has loaded and eases there with its smoothing
            setProgress(sm, 0, true);
            if (document.readyState === "complete") setTimeout(() => upd(), 0);
            else addEventListener("load", () => upd(), { once: true });
            scrollUpdaters.push(() => upd());
          }
        break;
      }
      case "MOUSE_MOVE": {
        const params = (Array.isArray(ev.config) ? ev.config : [ev.config]) as Cfg[];
        for (const el of els)
          for (const pc of params) {
            const group = list.continuousParameterGroups?.find((g) => g.id === pc.continuousParameterGroupId);
            if (!group) continue;
            const sm: Smooth = { tl: continuousTimeline(group, el), target: 0, cur: 0, s: pc.smoothing ?? 0 };
            const rest = (pc.restingState ?? 50) / 100;
            setProgress(sm, rest, true);
            const x = pc.selectedAxis === "X_AXIS";
            const host = pc.basedOn === "VIEWPORT" || el === document.documentElement ? window : el;
            host.addEventListener("mousemove", (e) => {
              const me = e as MouseEvent;
              let p: number;
              if (pc.basedOn === "VIEWPORT") p = x ? Math.min(me.clientX, innerWidth) / innerWidth : Math.min(me.clientY, innerHeight) / innerHeight;
              else {
                const r = el.getBoundingClientRect();
                p = x ? (me.clientX - r.left) / r.width : (me.clientY - r.top) / r.height;
              }
              setProgress(sm, pc.reverse ? 1 - p : p);
            });
            if (pc.basedOn !== "VIEWPORT") el.addEventListener("mouseleave", () => setProgress(sm, rest));
          }
        break;
      }
    }
  }
  if (scrollUpdaters.length) {
    let raf = 0;
    const tick = () => {
      raf = 0;
      scrollUpdaters.forEach((f) => f());
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", tick);
  }
  if (phase === "all") document.documentElement.classList.add("w-mod-ix");
  const finish = () => pageFinish.forEach((f) => f());
  if (document.readyState === "complete") finish();
  else addEventListener("load", finish, { once: true });
}
