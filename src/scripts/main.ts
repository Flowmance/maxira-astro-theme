/**
 * Runtime for the theme: Lenis smooth scroll (the original's settings), the small Webflow UI behaviours the template
 * uses (Lottie icons, forms, lazy media; navbar, dropdowns, tabs, slider and lightbox are in wf-ui.ts) and the interaction engines that replay the original
 * Webflow interaction data (ix2.ts, ix3.ts).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initIx2, lotties } from "./ix2";
import { initIx3 } from "./ix3";
import { initWebflowUi } from "./wf-ui";

const root = document.documentElement;
const pageId = root.dataset.wfPage || "";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const data = JSON.parse(document.getElementById("ix-data")?.textContent || '{"ix2":{"events":{},"actionLists":{}},"ix3":{"interactions":[],"timelines":[]}}');

/** Run after the page has loaded and painted (keeps heavy work off the first paint). */
function afterFirstPaint(fn: () => void, extra = 0) {
  const go = () => {
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => void }).requestIdleCallback;
    setTimeout(() => (idle ? idle(fn, { timeout: 1500 }) : fn()), extra);
  };
  // The load event can fire before the first frame is painted; wait for the next frame, then a task (after its paint).
  const ready = () => requestAnimationFrame(() => setTimeout(go, 0));
  if (document.readyState === "complete") ready();
  else addEventListener("load", ready, { once: true });
}

/* ---------- Videos: load and play only near the screen; the first screen starts after the intro ---------- */
const videos = document.querySelectorAll<HTMLVideoElement>("video[data-autoplay]");
if (videos.length) {
  const vio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) {
          if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster;
          if (v.preload === "none") v.preload = "auto";
          v.play().catch(() => {});
        } else if (!v.paused) v.pause();
      }
    },
    { rootMargin: "50% 0px" },
  );
  afterFirstPaint(() => videos.forEach((v) => vio.observe(v)), Number(root.dataset.videoDelay || 0));
}

/* ---------- Large CSS backgrounds load one screen ahead; anything left loads once the page is idle ---------- */
import("../data/lazy-bg.json").then(({ default: lb }) => {
  if (!lb.selector) return;
  const show = (el: Element) => el.classList.add("mono-bg");
  const rest = [...document.querySelectorAll<HTMLElement>(lb.selector)].filter((el) => !el.classList.contains("mono-bg"));
  // closed overlays (menu, cards shown on hover): load on the first interaction, or a few seconds after load
  const isShown = (el: HTMLElement) => !el.checkVisibility || el.checkVisibility({ opacityProperty: true });
  const hidden = rest.filter((el) => !isShown(el) || (lb.exclude && el.closest(lb.exclude)));
  const lio = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && (show(e.target), lio.unobserve(e.target))), { rootMargin: "100% 0px" });
  rest.filter((el) => !hidden.includes(el)).forEach((el) => lio.observe(el));
  let done = false;
  const loadHidden = () => {
    if (done) return;
    done = true;
    hidden.forEach((el, i) => setTimeout(() => show(el), i * 150)); // one at a time: no long decode task
  };
  ["pointerover", "touchstart", "keydown", "scroll"].forEach((t) => addEventListener(t, loadHidden, { once: true, passive: true }));
  afterFirstPaint(loadHidden, 4000);
});
const bgs = document.querySelectorAll<HTMLElement>("[data-bg]");
if (bgs.length) {
  const bio = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          const el = e.target as HTMLElement;
          el.style.backgroundImage = `url("${el.dataset.bg}")`;
          bio.unobserve(el);
        }
    },
    { rootMargin: "100% 0px" },
  );
  bgs.forEach((el) => bio.observe(el));
}

/* ---------- Lottie (data-animation-type="lottie"): the player loads after first paint, only where used ---------- */
if (document.querySelector('[data-animation-type="lottie"]')) afterFirstPaint(() => import("./lottie").then((m) => m.initLottie(lotties)));

/* ---------- Webflow components: navbar, dropdowns, tabs, slider, lightbox, custom inputs (wf-ui.ts) ---------- */
initWebflowUi();

/* ---------- Forms (.w-form): show the original success message (connect your form service in README) ---------- */
document.querySelectorAll<HTMLFormElement>(".w-form form").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    const action = form.getAttribute("action");
    const wrap = form.closest(".w-form");
    const done = wrap?.querySelector<HTMLElement>(".w-form-done");
    const fail = wrap?.querySelector<HTMLElement>(".w-form-fail");
    e.preventDefault();
    let ok = true;
    if (action && /^https?:/.test(action)) {
      try {
        const res = await fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        ok = res.ok;
      } catch {
        ok = false;
      }
    }
    if (ok) {
      form.style.display = "none";
      if (done) done.style.display = "block";
      if (fail) fail.style.display = "none";
    } else if (fail) fail.style.display = "block";
  });
});

/* ---------- Smooth scroll: Lenis with the original's settings (only in themes whose original uses it) ---------- */
if (root.dataset.smoothScroll === "on" && !reduceMotion) import("./smooth").then((m) => m.initSmooth());

/* ---------- Interactions ---------- */
// Keep scroll-trigger positions in step with the layout, as Webflow's runtime does: re-measure after fonts and
// images settle and whenever a section changes size (sizes animated by interactions move everything below).
let refreshTimer = 0;
const refresh = () => {
  clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
};
document.fonts?.ready.then(refresh);
if (document.readyState === "complete") refresh();
else addEventListener("load", refresh, { once: true });
const ro = new ResizeObserver(refresh);
document.querySelectorAll("body > *, .main-content > *, .page-content > *, .page-wrapper > *, main > *, section").forEach((el) => ro.observe(el));

gsap.config({ nullTargetWarn: false });
// Interactions start in small tasks (no long task blocks the page): first-screen ones first, then the page is
// revealed (w-mod-ix / w-mod-ix3) and its load intro plays; the rest follow right after.
const tick = () => new Promise<void>((r) => setTimeout(r, 0));
function ix2Groups(phase: "early" | "late") {
  // events on the same target stay together (hover in/out stop each other)
  const groups = new Map<string, Record<string, unknown>>();
  for (const [k, e] of Object.entries(data.ix2.events as Record<string, { target: { id?: string; selector?: string } }>)) {
    const key = e.target.selector || e.target.id || k;
    (groups.get(key) || groups.set(key, {}).get(key)!)[k] = e;
  }
  return [...groups.values()].map((events) => () => initIx2({ events: events as never, actionLists: data.ix2.actionLists }, pageId, phase));
}
function ix3Jobs(phase: "early" | "late") {
  return (data.ix3.interactions as unknown[]).map((ix) => () => initIx3({ interactions: [ix] as never, timelines: data.ix3.timelines }, pageId, phase));
}
(async () => {
  const loads: (() => void)[] = [];
  // the first screen in short steps (a few ms each), then the page is revealed and its intro plays
  const early2 = ix2Groups("early");
  for (let i = 0; i < early2.length; i += 6) {
    early2.slice(i, i + 6).forEach((job) => job());
    await tick();
  }
  for (const job of ix3Jobs("early")) {
    loads.push(job());
    await tick();
  }
  root.classList.add("w-mod-ix", "w-mod-ix3");
  loads.forEach((play) => play());
  await new Promise((r) => requestAnimationFrame(r));
  for (const job of [...ix2Groups("late"), ...ix3Jobs("late")]) { job(); await tick(); }
  refresh(); // one debounced re-measure once everything is set up
})();

(window as unknown as { ScrollTrigger: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger; // for debugging, like the original
