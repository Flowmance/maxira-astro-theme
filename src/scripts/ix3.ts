/**
 * Replays the template's Webflow Interactions 3 data (src/data/ix3.json) with GSAP, ScrollTrigger and SplitText,
 * following the same rules as Webflow's runtime: eases by index, tween types (to / from / fromTo / set), staggers,
 * split text with masks, scroll triggers (start/end/scrub/clamp/toggle actions), hover (play / reverse) and load.
 * Written for this theme (Morph, 2026-11-13); no Webflow code is shipped.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

type TargetSpec = [string, unknown, { relationship?: string; filterBy?: [string, unknown]; firstMatchOnly?: boolean }?];
type Trigger = [string, Record<string, any>, TargetSpec?];
interface Interaction { id: string; scope: { type: string; value?: string[] }; triggers: Trigger[]; timelineIds: string[]; deleted?: boolean }
interface Action {
  id: string;
  targets: TargetSpec[];
  timing?: { duration?: number; position?: number | string; stagger?: Record<string, any>; ease?: number | Record<string, any>; repeat?: number; repeatDelay?: number; yoyo?: boolean };
  tt?: number;
  properties?: Record<string, Record<string, [unknown, unknown] | unknown>>;
  splitText?: { type: string; mask?: string } | string;
}
interface Timeline { id: string; actions: Action[]; settings?: Record<string, any>; deleted?: boolean }

const EASES = ["none", "power1.in", "power1.out", "power1.inOut", "power2.in", "power2.out", "power2.inOut", "power3.in", "power3.out", "power3.inOut", "power4.in", "power4.out", "power4.inOut", "back.in", "back.out", "back.inOut", "bounce.in", "bounce.out", "bounce.inOut", "circ.in", "circ.out", "circ.inOut", "elastic.in", "elastic.out", "elastic.inOut", "expo.in", "expo.out", "expo.inOut", "sine.in", "sine.out", "sine.inOut"];

const ease = (e: unknown) => (e == null ? "none" : typeof e === "number" ? EASES[e] || "none" : "none");
const toSec = (v: unknown) => (typeof v === "string" && v.endsWith("ms") ? parseFloat(v) / 1000 : (v as number));

function resolve(spec: TargetSpec | undefined, trigger: Element | null): Element[] {
  if (!spec) return trigger ? [trigger] : [];
  const [type, value, opts = {}] = spec;
  let found: Element[] = [];
  if (type === "wf:trigger-only") return trigger ? [trigger] : [];
  if (type === "wf:body") return [document.body];
  if (type === "wf:class") {
    // 2026-11-14: a class target can be empty in the data (a deleted class): it matches nothing, as on the live site
    const names = (value as string[]).filter((c) => c && c.split(".").some(Boolean));
    if (!names.length) return [];
    const sel = names.map((c) => "." + c.split(".").filter(Boolean).join(".")).join(",");
    const within = opts.relationship === "within" && trigger;
    found = Array.from((within ? trigger : document).querySelectorAll(sel));
  } else if (type === "wf:selector") {
    found = Array.from(document.querySelectorAll(Array.isArray(value) ? value.join(",") : String(value)));
  } else if (type === "wf:inst") {
    const [page, id] = value as [string, string];
    found = Array.from(document.querySelectorAll(`[data-wf-target*=${JSON.stringify(JSON.stringify([page, id]))}]`));
  } else if (type === "wf:id") {
    const el = document.getElementById(String(value));
    found = el ? [el] : [];
  }
  return opts.firstMatchOnly ? found.slice(0, 1) : found;
}

const splits = new Map<Element, SplitText>();
function splitParts(targets: Element[], cfg: Action["splitText"]): Element[] {
  if (!cfg) return targets;
  const c = typeof cfg === "string" ? { type: cfg } : cfg;
  const type = c.type as "chars" | "words" | "lines";
  const out: Element[] = [];
  for (const t of targets) {
    let s = splits.get(t);
    if (!s) {
      const types = type === "chars" ? "words, chars" : type;
      s = SplitText.create(t, { type: types, mask: (c.mask as "chars" | "words" | "lines") || undefined, charsClass: "gsap_split_letter++", wordsClass: "gsap_split_word++", linesClass: "gsap_split_line++" });
      splits.set(t, s);
      // SplitText puts aria-label on the element; on <p>/<div> that is not allowed, so give screen readers a hidden copy.
      const label = t.getAttribute("aria-label");
      if (label && !t.getAttribute("role") && /^(P|DIV|SPAN)$/.test(t.tagName)) {
        t.removeAttribute("aria-label");
        const sr = document.createElement("span");
        sr.className = "mono-sr-only";
        sr.textContent = label;
        t.appendChild(sr);
      }
    }
    out.push(...((s as any)[type] as Element[]));
  }
  return out.length ? out : targets;
}

function tweenConfig(prop: string, values: Record<string, any>) {
  const to: Record<string, any> = {};
  const from: Record<string, any> = {};
  for (const k of Object.keys(values || {})) {
    const v = values[k];
    let a = Array.isArray(v) ? v[1] : v;
    let b = Array.isArray(v) ? v[0] : undefined;
    if (prop === "wf:transform" && (k === "opacity" || k === "autoAlpha")) {
      if (typeof a === "string") a = parseFloat(a) / 100;
      if (typeof b === "string") b = parseFloat(b) / 100;
    } else if (prop === "wf:transform" && (k === "xPercent" || k === "yPercent")) {
      if (typeof a === "string") a = parseFloat(a);
      if (typeof b === "string") b = parseFloat(b);
    }
    if (a != null) to[k] = a;
    if (b != null) from[k] = b;
  }
  return { to, from };
}

function build(tl: gsap.core.Timeline, def: Timeline, trigger: Element | null) {
  const seen = new Map<string, Set<string>>();
  for (const a of def.actions) {
    let targets: Element[] = [];
    for (const spec of a.targets ?? []) targets.push(...resolve(spec, trigger));
    targets = [...new Set(targets)];
    if (!targets.length) continue;
    const splitKey = a.splitText ? (typeof a.splitText === "string" ? a.splitText : a.splitText.type) : "none";
    const els = splitParts(targets, a.splitText);
    const key = JSON.stringify(a.targets) + splitKey;
    let first = true;
    for (const vals of Object.values(a.properties ?? {})) {
      const set = seen.get(key) || new Set();
      seen.set(key, set);
      for (const k of Object.keys((vals as object) || {})) (set.has(k) ? (first = false) : set.add(k));
    }
    const t = a.timing ?? {};
    let dur = t.duration ?? 0.5;
    const stagger = t.stagger
      ? {
          ...(t.stagger.amount != null && { amount: toSec(t.stagger.amount) }),
          ...(t.stagger.each != null && { each: toSec(t.stagger.each) }),
          ...(t.stagger.from != null && { from: t.stagger.from }),
          ...(t.stagger.ease != null && { ease: ease(t.stagger.ease) }),
        }
      : undefined;
    if (stagger && dur === 0) dur = 0.001;
    const pos = typeof t.position === "string" && t.position.endsWith("ms") ? toSec(t.position) : (t.position ?? 0);
    const base: gsap.TweenVars = {
      force3D: true,
      ...(!first && { immediateRender: false }),
      ...(a.tt !== 3 && { duration: toSec(dur) }),
      ...(t.repeat != null && { repeat: t.repeat }),
      ...(t.repeatDelay != null && { repeatDelay: toSec(t.repeatDelay) }),
      ...(t.yoyo != null && { yoyo: t.yoyo }),
      ...(stagger && { stagger }),
      ease: ease(t.ease),
    };
    for (const [prop, vals] of Object.entries(a.properties ?? {})) {
      if (prop !== "wf:transform" && prop !== "wf:style") continue;
      const { to, from } = tweenConfig(prop, vals as Record<string, any>);
      const hasTo = Object.keys(to).length > 0;
      const hasFrom = Object.keys(from).length > 0;
      const tt = a.tt ?? 0;
      if ((tt === 0 || tt === 3) && !hasTo) continue;
      if (tt === 1 && !hasFrom) continue;
      if (tt === 2 && !hasTo && !hasFrom) continue;
      if (tt === 1) tl.from(els, { ...base, ...from }, pos as number);
      else if (tt === 2) tl.fromTo(els, { ...from }, { ...base, ...to }, pos as number);
      else if (tt === 3) tl.set(els, { ...base, ...to }, pos as number);
      else tl.to(els, { ...base, ...to }, pos as number);
    }
  }
}

function newTimeline(def: Timeline) {
  const s = def.settings || {};
  return gsap.timeline({
    paused: true,
    defaults: {
      ...(s.duration != null && { duration: toSec(s.duration) }),
      ...(s.ease != null && { ease: ease(s.ease) }),
    },
    ...(s.delay != null && { delay: toSec(s.delay) }),
    ...(s.repeat != null && { repeat: s.repeat }),
    ...(s.yoyo != null && { yoyo: s.yoyo }),
  });
}

function isDynamic(def: Timeline) {
  return def.actions.some((a) => (a.targets ?? []).some((t) => t[0] === "wf:trigger-only" || t[2]?.relationship === "within"));
}

/** Interactions that matter for the first screen: load triggers, or triggers already on screen. */
function isEarly(ix: Interaction) {
  return ix.triggers.some(([type, , spec]) => {
    if (type === "wf:load") return true;
    if (!spec) return false;
    return resolve(spec, null).some((el) => el.getBoundingClientRect().top < innerHeight);
  });
}

/**
 * phase "early": load interactions and those triggered on the first screen (runs before the first paint, then the
 * page is revealed); phase "late": everything else, right after the first paint (below the fold, so nothing shows).
 */
export function initIx3(data: { interactions: Interaction[]; timelines: Timeline[] }, pageId: string, phase: "early" | "late" | "all" = "all") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const defs = new Map(data.timelines.filter((t) => !t.deleted).map((t) => [t.id, t]));
  const loads: gsap.core.Timeline[] = [];
  for (const ix of data.interactions) {
    if (ix.deleted) continue;
    if (ix.scope.type === "pages" && !(ix.scope.value ?? []).includes(pageId)) continue;
    if (phase !== "all" && isEarly(ix) !== (phase === "early")) continue;
    for (const tid of ix.timelineIds) {
      const def = defs.get(tid);
      if (!def) continue;
      const dynamic = isDynamic(def);
      const shared = new Map<Element | null, gsap.core.Timeline>();
      const timelineFor = (trigger: Element | null) => {
        const k = dynamic ? trigger : null;
        let tl = shared.get(k);
        if (!tl) {
          tl = newTimeline(def);
          build(tl, def, k);
          shared.set(k, tl);
        }
        return tl;
      };
      for (const [type, cfg, spec] of ix.triggers) {
        const triggers = spec ? resolve(spec, null) : [null];
        for (const trigger of triggers) {
          const tl = timelineFor(trigger);
          if (type === "wf:load") loads.push(tl);
          else if (type === "wf:hover" && trigger) {
            const ev = cfg.pluginConfig?.type === "mouseleave" ? "mouseleave" : "mouseenter";
            trigger.addEventListener(ev, () => (cfg.control === "reverse" ? tl.reverse() : tl.play()));
          } else if (type === "wf:click" && trigger) {
            trigger.addEventListener("click", () => (cfg.control === "reverse" ? tl.reverse() : tl.play()));
          } else if (type === "wf:scroll" && trigger) {
            const c = cfg.scrollTriggerConfig || {};
            const acts = [c.enter || "none", c.leave || "none", c.enterBack || "none", c.leaveBack || "none"];
            const vars: ScrollTrigger.Vars & { animation?: gsap.core.Animation } = {
              trigger,
              start: c.clamp ? `clamp(${c.start})` : c.start || "top bottom",
              end: c.clamp ? `clamp(${c.end})` : c.end || "bottom top",
              scrub: c.scrub ?? false,
              horizontal: c.horizontal || false,
            };
            if (c.pin === true && trigger.parentElement !== document.body) vars.pin = true;
            if (vars.scrub !== false && vars.scrub != null) vars.animation = tl;
            else {
              const run = (a: string) => () => {
                if (a === "play") tl.play();
                else if (a === "pause") tl.pause();
                else if (a === "resume") tl.resume();
                else if (a === "reverse") tl.reverse();
                else if (a === "restart") tl.restart();
                else if (a === "reset") tl.pause(0);
                else if (a === "complete") tl.progress(1);
              };
              if (acts[0] !== "none") vars.onEnter = run(acts[0]);
              if (acts[1] !== "none") vars.onLeave = run(acts[1]);
              if (acts[2] !== "none") vars.onEnterBack = run(acts[2]);
              if (acts[3] !== "none") vars.onLeaveBack = run(acts[3]);
            }
            ScrollTrigger.create(vars);
          }
        }
      }
    }
  }
  if (phase === "all") document.documentElement.classList.add("w-mod-ix3");
  return () => loads.forEach((tl) => tl.play());
}
