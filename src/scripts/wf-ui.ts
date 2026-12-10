/**
 * The Webflow UI components the template uses, rebuilt for this theme with the same markup, classes, timings and
 * easings as Webflow's runtime: navbar (menu button + overlay), dropdowns, tabs, slider, lightbox, custom checkboxes
 * and radios, and in-page anchor scrolling. Each component fires the events the interaction engine (ix2.ts) listens
 * to at the same moments as Webflow (open/close, tab and slide in/out). Written for this theme; no Webflow code is
 * shipped.
 */

/* ---------- transitions (Webflow's "tram" easing names -> CSS) ---------- */
const TRAM: Record<string, string> = {
  ease: "ease", "ease-in": "ease-in", "ease-out": "ease-out", "ease-in-out": "ease-in-out", linear: "linear",
  "ease-in-quad": "cubic-bezier(0.550, 0.085, 0.680, 0.530)", "ease-out-quad": "cubic-bezier(0.250, 0.460, 0.450, 0.940)", "ease-in-out-quad": "cubic-bezier(0.455, 0.030, 0.515, 0.955)",
  "ease-in-cubic": "cubic-bezier(0.550, 0.055, 0.675, 0.190)", "ease-out-cubic": "cubic-bezier(0.215, 0.610, 0.355, 1)", "ease-in-out-cubic": "cubic-bezier(0.645, 0.045, 0.355, 1)",
  "ease-in-quart": "cubic-bezier(0.895, 0.030, 0.685, 0.220)", "ease-out-quart": "cubic-bezier(0.165, 0.840, 0.440, 1)", "ease-in-out-quart": "cubic-bezier(0.770, 0, 0.175, 1)",
  "ease-in-quint": "cubic-bezier(0.755, 0.050, 0.855, 0.060)", "ease-out-quint": "cubic-bezier(0.230, 1, 0.320, 1)", "ease-in-out-quint": "cubic-bezier(0.860, 0, 0.070, 1)",
  "ease-in-sine": "cubic-bezier(0.470, 0, 0.745, 0.715)", "ease-out-sine": "cubic-bezier(0.390, 0.575, 0.565, 1)", "ease-in-out-sine": "cubic-bezier(0.445, 0.050, 0.550, 0.950)",
  "ease-in-expo": "cubic-bezier(0.950, 0.050, 0.795, 0.035)", "ease-out-expo": "cubic-bezier(0.190, 1, 0.220, 1)", "ease-in-out-expo": "cubic-bezier(1, 0, 0, 1)",
  "ease-in-circ": "cubic-bezier(0.600, 0.040, 0.980, 0.335)", "ease-out-circ": "cubic-bezier(0.075, 0.820, 0.165, 1)", "ease-in-out-circ": "cubic-bezier(0.785, 0.135, 0.150, 0.860)",
  "ease-in-back": "cubic-bezier(0.600, -0.280, 0.735, 0.045)", "ease-out-back": "cubic-bezier(0.175, 0.885, 0.320, 1.275)", "ease-in-out-back": "cubic-bezier(0.680, -0.550, 0.265, 1.550)",
};
const css = (name: string | null | undefined) => TRAM[name || "ease"] || "ease";
const reflow = (el: HTMLElement) => void el.offsetWidth;
const fire = (el: Element, name: string) => el.dispatchEvent(new CustomEvent(name));
const isTouch = "ontouchstart" in window;

type Tx = { x?: number; y?: number };
const txString = (t: Tx) => `translateX(${t.x ?? 0}px) translateY(${t.y ?? 0}px)`;
/** Like tram(el).add(transition).set(from).start(to).then(done). */
function animate(el: HTMLElement, prop: "transform" | "opacity", ms: number, easing: string, from: string | null, to: string, done?: () => void) {
  const key = prop === "transform" ? "transform" : "opacity";
  const st = el as HTMLElement & { __wfT?: number };
  clearTimeout(st.__wfT);
  if (from !== null) {
    el.style.transition = "none";
    el.style[key] = from;
    reflow(el);
  }
  el.style.transition = `${prop} ${ms}ms ${easing}`;
  el.style[key] = to;
  st.__wfT = window.setTimeout(() => {
    el.style.transition = "";
    done?.();
  }, ms + 20);
}

/* ---------- Dropdowns (.w-dropdown) ---------- */
type DD = { el: HTMLElement; toggle: HTMLElement; list: HTMLElement; links: HTMLElement[]; open: boolean; hovering: boolean; hover: boolean; delay: number; manageZ: boolean; delayId?: number; selectedIdx: number };
const dropdowns: DD[] = [];
function ddOpen(d: DD) {
  if (d.open) return;
  dropdowns.forEach((o) => { if (o !== d && !o.el.contains(d.el)) ddClose(o, { force: true }); });
  d.open = true;
  d.list.classList.add("w--open");
  d.toggle.classList.add("w--open");
  d.toggle.setAttribute("aria-expanded", "true");
  fire(d.el, "w-dropdown-open");
  if (d.manageZ) d.el.style.zIndex = "901";
  clearTimeout(d.delayId);
}
function ddClose(d: DD, { immediate = false, force = false } = {}) {
  if (!d.open || (d.hover && d.hovering && !force)) return;
  d.toggle.setAttribute("aria-expanded", "false");
  d.open = false;
  fire(d.el, "w-dropdown-close");
  clearTimeout(d.delayId);
  const complete = () => {
    d.list.classList.remove("w--open");
    d.toggle.classList.remove("w--open");
    if (d.manageZ) d.el.style.zIndex = "";
  };
  if (!d.delay || immediate) complete();
  else d.delayId = window.setTimeout(complete, d.delay);
}
function initDropdowns() {
  document.querySelectorAll<HTMLElement>(".w-dropdown").forEach((el, i) => {
    const toggle = [...el.children].find((c) => c.classList.contains("w-dropdown-toggle")) as HTMLElement | undefined;
    const list = [...el.children].find((c) => c.classList.contains("w-dropdown-list")) as HTMLElement | undefined;
    if (!toggle || !list) return;
    const z = Number(getComputedStyle(el).zIndex);
    const d: DD = {
      el, toggle, list, open: false, hovering: false, selectedIdx: -1,
      links: [...list.querySelectorAll<HTMLElement>("a")].filter((a) => a.closest(".w-dropdown") === el),
      hover: el.dataset.hover === "true" && !isTouch, delay: Number(el.dataset.delay) || 0, manageZ: z === 900 || z === 901,
    };
    dropdowns.push(d);
    toggle.id ||= "w-dropdown-toggle-" + i;
    list.id ||= "w-dropdown-list-" + i;
    toggle.setAttribute("aria-controls", list.id);
    toggle.setAttribute("aria-haspopup", "menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector(".w-icon-dropdown-toggle")?.setAttribute("aria-hidden", "true");
    if (toggle.tagName !== "BUTTON") {
      toggle.setAttribute("role", "button");
      if (!toggle.hasAttribute("tabindex")) toggle.setAttribute("tabindex", "0");
    }
    list.setAttribute("aria-labelledby", toggle.id);
    d.links.forEach((a) => { if (!a.hasAttribute("tabindex")) a.setAttribute("tabindex", "0"); });
    const toggleFn = () => setTimeout(() => (d.open ? ddClose(d, { force: true }) : ddOpen(d)), 0);
    if (d.hover) toggle.addEventListener("mouseenter", () => { d.hovering = true; ddOpen(d); });
    el.addEventListener("mouseleave", () => {
      if (!d.open || !d.hover) return;
      d.hovering = false;
      if (!d.links.includes(document.activeElement as HTMLElement)) ddClose(d);
    });
    toggle.addEventListener(isTouch ? "click" : "mouseup", toggleFn);
    toggle.addEventListener("click", (e) => { if (toggle.tagName === "A") e.preventDefault(); });
    toggle.addEventListener("keydown", (e) => {
      if (!d.open && (e.key === "ArrowUp" || e.key === "ArrowDown")) return e.stopPropagation();
      if (e.key === " " || e.key === "Enter") { toggleFn(); e.stopPropagation(); e.preventDefault(); }
    });
    el.addEventListener("keydown", (e) => {
      if (!d.open) return;
      d.selectedIdx = d.links.indexOf(document.activeElement as HTMLElement);
      const go = (i: number) => { d.selectedIdx = i; d.links[i]?.focus(); e.preventDefault(); };
      if (e.key === "Home") go(0);
      else if (e.key === "End") go(d.links.length - 1);
      else if (e.key === "Escape") { ddClose(d, { force: true }); toggle.focus(); e.stopPropagation(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") go(Math.min(d.links.length - 1, d.selectedIdx + 1));
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(Math.max(-1, d.selectedIdx - 1));
    });
    el.addEventListener("focusout", (e) => setTimeout(() => {
      if (!el.contains(e.relatedTarget as Node) && !el.contains(document.activeElement)) ddClose(d, { force: true });
    }, 0));
    document.addEventListener(isTouch ? "click" : "mouseup", (e) => setTimeout(() => {
      if (!d.open) return;
      const t = e.target as Element;
      if (t.closest?.(".w-dropdown-toggle")) return;
      if (!el.contains(t)) ddClose(d, { force: true });
    }, 0));
    el.closest(".w-nav")?.addEventListener("w-close", () => ddClose(d, { force: true }));
  });
}

/* ---------- Navbar (.w-nav): menu button, overlay and slide-down / slide-over menu ---------- */
function initNavbars() {
  document.querySelectorAll<HTMLElement>(".w-nav").forEach((el, n) => {
    const menu = el.querySelector<HTMLElement>(".w-nav-menu");
    const button = el.querySelector<HTMLElement>(".w-nav-button");
    if (!menu || !button) return;
    const animation = el.dataset.animation || "default";
    const cfg = {
      animation,
      animOver: /^over/.test(animation),
      animDirect: /left$/.test(animation) ? -1 : 1,
      easing: css(el.dataset.easing),
      easing2: css(el.dataset.easing2),
      duration: el.dataset.duration != null ? Number(el.dataset.duration) : 400,
      docHeight: el.dataset.docHeight,
    };
    const links = [...menu.querySelectorAll<HTMLElement>(".w-nav-link")];
    const dds = [...menu.querySelectorAll<HTMLElement>(".w-dropdown")];
    const ddToggles = [...menu.querySelectorAll<HTMLElement>(".w-dropdown-toggle")];
    const ddLists = [...menu.querySelectorAll<HTMLElement>(".w-dropdown-list")];
    const brand = el.querySelector<HTMLElement>(".w-nav-brand");
    if (brand && brand.getAttribute("href") === "/" && !brand.hasAttribute("aria-label")) brand.setAttribute("aria-label", "home");
    const overlayId = "w-nav-overlay-" + n;
    button.setAttribute("style", "-webkit-user-select: text;");
    if (!button.hasAttribute("aria-label")) button.setAttribute("aria-label", "menu");
    button.setAttribute("role", "button");
    button.setAttribute("tabindex", "0");
    button.setAttribute("aria-controls", overlayId);
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    const overlay = document.createElement("div");
    overlay.className = "w-nav-overlay";
    overlay.setAttribute("data-wf-ignore", "");
    overlay.id = overlayId;
    overlay.style.display = "none";
    el.appendChild(overlay);
    const parent = menu.parentElement!;
    let prev: Element | null = null;
    let open = false;
    const outer = (e: HTMLElement, w = false) => {
      const cs = getComputedStyle(e);
      return w ? e.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight) : e.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
    };
    const sizeOverlay = () => {
      let r = cfg.docHeight ? document.documentElement.scrollHeight : document.body.offsetHeight;
      if (cfg.animOver) menu.style.height = r + "px";
      else if (getComputedStyle(el).position !== "fixed") r -= outer(el);
      overlay.style.height = r + "px";
      return r;
    };
    const finishClose = () => {
      menu.style.height = "";
      menu.style.transition = "";
      menu.style.transform = "translateX(0px) translateY(0px)";
      menu.removeAttribute("data-nav-menu-open");
      links.forEach((l) => l.classList.remove("w--nav-link-open"));
      dds.forEach((d) => d.classList.remove("w--nav-dropdown-open"));
      ddToggles.forEach((d) => d.classList.remove("w--nav-dropdown-toggle-open"));
      ddLists.forEach((d) => d.classList.remove("w--nav-dropdown-list-open"));
      if (overlay.children.length) {
        if (prev && prev.parentElement) prev.after(menu);
        else parent.prepend(menu);
        overlay.setAttribute("style", "");
        overlay.style.display = "none";
      }
      el.dispatchEvent(new CustomEvent("w-close"));
      button.setAttribute("aria-expanded", "false");
    };
    const onOutside = (e: MouseEvent) => setTimeout(() => {
      if (open && (e.target as Element).closest?.(".w-nav-menu") !== menu && !button.contains(e.target as Node)) close();
    }, 0);
    function openNav(immediate = false) {
      if (open) return;
      open = true;
      menu!.setAttribute("data-nav-menu-open", "");
      links.forEach((l) => l.classList.add("w--nav-link-open"));
      dds.forEach((d) => d.classList.add("w--nav-dropdown-open"));
      ddToggles.forEach((d) => d.classList.add("w--nav-dropdown-toggle-open"));
      ddLists.forEach((d) => d.classList.add("w--nav-dropdown-list-open"));
      button!.classList.add("w--open");
      if (cfg.animation === "none" || cfg.duration <= 0) immediate = true;
      const bodyH = sizeOverlay();
      const menuH = outer(menu!), menuW = outer(menu!, true), navH = el.clientHeight;
      fire(el, "w-ix-navbar-open");
      document.addEventListener("click", onOutside);
      const done = () => button!.setAttribute("aria-expanded", "true");
      if (immediate) return done();
      prev = menu!.previousElementSibling;
      overlay.style.display = "block";
      overlay.append(menu!);
      if (cfg.animOver) {
        menu!.style.height = bodyH + "px";
        animate(menu!, "transform", cfg.duration, cfg.easing, txString({ x: cfg.animDirect * menuW }), txString({ x: 0 }), done);
        overlay.style.width = menuW + "px";
        return;
      }
      animate(menu!, "transform", cfg.duration, cfg.easing, txString({ y: -(navH + menuH) }), txString({ y: 0 }), done);
    }
    function close(immediate = false) {
      if (!open) return;
      open = false;
      button!.classList.remove("w--open");
      if (cfg.animation === "none" || cfg.duration <= 0) immediate = true;
      fire(el, "w-ix-navbar-close");
      document.removeEventListener("click", onOutside);
      if (immediate) return finishClose();
      const menuH = outer(menu!), menuW = outer(menu!, true), navH = el.clientHeight;
      if (cfg.animOver) return animate(menu!, "transform", cfg.duration, cfg.easing2, null, txString({ x: menuW * cfg.animDirect }), finishClose);
      animate(menu!, "transform", cfg.duration, cfg.easing2, null, txString({ y: -(navH + menuH) }), finishClose);
    }
    button.addEventListener("click", () => (open ? close() : openNav()));
    button.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") { (open ? close : openNav)(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); }
    });
    el.addEventListener("keydown", (e) => {
      if (open && e.key === "Escape") { close(); button.focus(); e.preventDefault(); e.stopPropagation(); }
    });
    menu.addEventListener("click", (e) => {
      const a = (e.target as Element).closest("a");
      if (a && (a.getAttribute("href") || "").startsWith("#") && open) close();
    });
    addEventListener("resize", () => {
      const collapsed = getComputedStyle(button).display !== "none";
      if (open && !collapsed) close(true);
      if (open) sizeOverlay();
    });
  });
}

/* ---------- Tabs (.w-tabs) ---------- */
function initTabs() {
  document.querySelectorAll<HTMLElement>(".w-tabs").forEach((el, n) => {
    const menu = [...el.children].find((c) => c.classList.contains("w-tab-menu")) as HTMLElement | undefined;
    const content = [...el.children].find((c) => c.classList.contains("w-tab-content")) as HTMLElement | undefined;
    if (!menu || !content) return;
    const links = [...menu.children].filter((c) => c.classList.contains("w-tab-link")) as HTMLAnchorElement[];
    const panes = [...content.children].filter((c) => c.classList.contains("w-tab-pane")) as HTMLElement[];
    const easing = css(el.dataset.easing);
    const intro = parseInt(el.dataset.durationIn || "", 10) || 0;
    const outro = parseInt(el.dataset.durationOut || "", 10) || 0;
    const id = "w-tabs-" + n;
    let current: string | null = null;
    menu.setAttribute("role", "tablist");
    links.forEach((l) => l.setAttribute("tabindex", "-1"));
    const select = (tab: string, immediate = false) => {
      if (tab === current) return;
      current = tab;
      let active: HTMLAnchorElement | undefined;
      links.forEach((l, i) => {
        if (immediate || (!intro && !outro)) {
          const p = panes[i];
          if (p) {
            l.id ||= `${id}-data-w-tab-${i}`;
            p.id ||= `${id}-data-w-pane-${i}`;
            l.href = "#" + p.id;
            l.setAttribute("aria-controls", p.id);
            p.setAttribute("role", "tabpanel");
            p.setAttribute("aria-labelledby", l.id);
          }
          l.setAttribute("role", "tab");
          l.setAttribute("aria-selected", "false");
        }
        if (l.dataset.wTab === tab) {
          active = l;
          l.classList.add("w--current");
          l.removeAttribute("tabindex");
          l.setAttribute("aria-selected", "true");
          fire(l, "w-ix-tab-active");
        } else if (l.classList.contains("w--current")) {
          l.classList.remove("w--current");
          l.setAttribute("tabindex", "-1");
          l.setAttribute("aria-selected", "false");
          fire(l, "w-ix-tab-inactive");
        }
      });
      const show = panes.filter((p) => p.dataset.wTab === tab);
      const hide = panes.filter((p) => p.dataset.wTab !== tab && p.classList.contains("w--tab-active"));
      const swap = () => {
        hide.forEach((p) => {
          p.classList.remove("w--tab-active");
          Object.assign(p.style, { opacity: "", transition: "", transform: "", width: "", height: "" });
        });
        show.forEach((p) => { p.classList.add("w--tab-active"); fire(p, "w-ix-tab-active"); });
        if (!intro) return show.forEach((p) => (p.style.opacity = "1"));
        show.forEach((p) => animate(p, "opacity", intro, easing, "0", "1"));
      };
      if (immediate || (!intro && !outro)) {
        show.forEach((p) => { p.classList.add("w--tab-active"); fire(p, "w-ix-tab-active"); });
        hide.forEach((p) => p.classList.remove("w--tab-active"));
        return;
      }
      const x = scrollX, y = scrollY;
      active?.focus();
      scrollTo(x, y);
      if (hide.length && outro) {
        hide.forEach((p) => fire(p, "w-ix-tab-inactive"));
        let left = hide.length;
        hide.forEach((p) => animate(p, "opacity", outro, easing, null, "0", () => { if (--left === 0) swap(); }));
      } else swap();
    };
    links.forEach((l) => l.addEventListener("click", (e) => { e.preventDefault(); const t = l.dataset.wTab; if (t) select(t); }));
    links.forEach((l) => l.addEventListener("keydown", (e) => {
      const idx = links.findIndex((x) => x.dataset.wTab === current);
      const map: Record<string, number> = { ArrowLeft: idx - 1, ArrowUp: idx - 1, ArrowRight: idx + 1, ArrowDown: idx + 1, End: links.length - 1, Home: 0 };
      if (!(e.key in map)) return;
      e.preventDefault();
      let i = map[e.key];
      if (i === -1) i = links.length - 1;
      if (i === links.length) i = 0;
      const t = links[i].dataset.wTab;
      if (t) select(t);
    }));
    const first = links.find((l) => l.classList.contains("w--current"))?.dataset.wTab || el.dataset.current;
    if (first) select(first, true);
  });
}

/* ---------- Slider (.w-slider) ---------- */
function initSliders() {
  document.querySelectorAll<HTMLElement>(".w-slider").forEach((el, n) => {
    const kids = [...el.children] as HTMLElement[];
    const mask = kids.find((c) => c.classList.contains("w-slider-mask"));
    if (!mask) return;
    const left = kids.find((c) => c.classList.contains("w-slider-arrow-left"));
    const right = kids.find((c) => c.classList.contains("w-slider-arrow-right"));
    const nav = kids.find((c) => c.classList.contains("w-slider-nav"));
    const slides = [...mask.children].filter((c) => c.classList.contains("w-slide")) as HTMLElement[];
    const truthy = (v?: string) => v === "1" || v === "true";
    let animation = el.dataset.animation || "slide";
    let crossOver = 0;
    if (animation === "outin") { animation = "cross"; crossOver = 0.5; }
    const cfg = {
      animation, crossOver, easing: css(el.dataset.easing),
      duration: el.dataset.duration != null ? parseInt(el.dataset.duration, 10) : 500,
      infinite: truthy(el.dataset.infinite), disableSwipe: truthy(el.dataset.disableSwipe), hideArrows: truthy(el.dataset.hideArrows),
      autoplay: truthy(el.dataset.autoplay), delay: parseInt(el.dataset.delay || "", 10) || 2000, timerMax: parseInt(el.dataset.autoplayLimit || "", 10),
      edge: right && right.offsetWidth ? right.offsetWidth + 40 : 100,
    };
    if (!el.hasAttribute("role")) el.setAttribute("role", "region");
    if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", "carousel");
    mask.id ||= "w-slider-mask-" + n;
    const live = document.createElement("div");
    live.className = "w-slider-aria-label";
    live.setAttribute("aria-live", "off");
    live.setAttribute("aria-atomic", "true");
    live.setAttribute("data-wf-ignore", "");
    mask.appendChild(live);
    for (const [a, label] of [[left, "previous slide"], [right, "next slide"]] as const) {
      if (!a) continue;
      a.setAttribute("role", "button");
      a.setAttribute("tabindex", "0");
      a.setAttribute("aria-controls", mask.id);
      if (!a.hasAttribute("aria-label")) a.setAttribute("aria-label", label);
    }
    let index = 0, previous = 0, depth = 1, offsetX = 0, endX = 0, pages = 0, maskWidth = 0;
    let anchors: { els: HTMLElement[]; x: number; width: number }[] = [];
    let shifted: HTMLElement[] | null = null;
    let timerId: number | null = null, timerCount = 1;
    const hasFocus = { mouse: false, keyboard: false };
    const outerW = (e: HTMLElement) => { const cs = getComputedStyle(e); return e.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight); };
    const set = (els: HTMLElement[], v: { x?: number; opacity?: number | string; visibility?: string; zIndex?: number }) => els.forEach((s) => {
      s.style.transition = "";
      if (v.x !== undefined) s.style.transform = `translateX(${v.x}px)`;
      if (v.opacity !== undefined) s.style.opacity = String(v.opacity);
      if (v.visibility !== undefined) s.style.visibility = v.visibility;
      if (v.zIndex !== undefined) s.style.zIndex = String(v.zIndex);
    });
    const go = (opts: { index: number; vector?: number; immediate?: boolean }) => {
      previous = index;
      let i = opts.index;
      const wrap: { x?: number; from?: number; to?: number } = {};
      if (i < 0) { i = anchors.length - 1; if (cfg.infinite) { wrap.x = -endX; wrap.from = 0; wrap.to = anchors[0].width; } }
      else if (i >= anchors.length) { i = 0; if (cfg.infinite) { wrap.x = anchors[anchors.length - 1].width; wrap.from = -anchors[anchors.length - 1].x; wrap.to = wrap.from - wrap.x; } }
      index = i;
      if (nav) [...nav.children].forEach((d, k) => {
        const on = k === i;
        d.classList.toggle("w-active", on);
        d.setAttribute("aria-pressed", String(on));
        d.setAttribute("tabindex", on ? "0" : "-1");
      });
      if (cfg.hideArrows) {
        if (right) right.style.display = index === anchors.length - 1 ? "none" : "";
        if (left) left.style.display = index === 0 ? "none" : "";
      }
      const prevX = offsetX;
      const x = (offsetX = -anchors[index].x);
      const target = { x, opacity: 1, visibility: "" };
      const cur = anchors[index].els;
      const old = anchors[previous]?.els ?? [];
      const others = slides.filter((s) => !cur.includes(s));
      const ms = Math.round(cfg.duration), vec = opts.vector || (index > previous ? 1 : -1);
      cur.forEach((s) => { s.removeAttribute("aria-hidden"); s.querySelectorAll("[aria-hidden]").forEach((c) => c.removeAttribute("aria-hidden")); s.querySelectorAll("a, button, input, select, textarea").forEach((c) => c.removeAttribute("tabindex")); });
      others.forEach((s) => { s.setAttribute("aria-hidden", "true"); s.querySelectorAll("a, button, input, select, textarea").forEach((c) => c.setAttribute("tabindex", "-1")); });
      cur.forEach((s) => fire(s, "w-ix-slider-active"));
      others.forEach((s) => fire(s, "w-ix-slider-inactive"));
      const after = () => {
        const v = { ...target } as { x: number; opacity: number; visibility: string };
        if (cfg.animation !== "slide") v.visibility = "hidden";
        set(slides.filter((s) => !anchors[index].els.includes(s)), v);
      };
      if (opts.immediate) { set(cur, target); after(); return; }
      if (index === previous) return;
      live.textContent = `Slide ${i + 1} of ${anchors.length}.`;
      if (cfg.animation === "cross") {
        const outMs = Math.round(ms - ms * cfg.crossOver), wait = Math.round(ms - outMs);
        set(old, { visibility: "" });
        old.forEach((s) => animate(s, "opacity", outMs, cfg.easing, null, "0"));
        set(cur, { visibility: "", x, opacity: 0, zIndex: depth++ });
        setTimeout(() => cur.forEach((s, k) => animate(s, "opacity", outMs, cfg.easing, null, "1", k === 0 ? after : undefined)), wait);
        return;
      }
      if (cfg.animation === "fade") {
        set(old, { visibility: "" });
        set(cur, { visibility: "", x, opacity: 0, zIndex: depth++ });
        cur.forEach((s, k) => animate(s, "opacity", ms, cfg.easing, null, "1", k === 0 ? after : undefined));
        return;
      }
      if (cfg.animation === "over") {
        set(old, { visibility: "" });
        set(cur, { visibility: "", zIndex: depth++, x: x + anchors[index].width * vec });
        cur.forEach((s, k) => animate(s, "transform", ms, cfg.easing, null, `translateX(${x}px)`, k === 0 ? () => set(others, { x: endX }) : undefined));
        return;
      }
      if (cfg.infinite && wrap.x !== undefined) {
        const rest = slides.filter((s) => !old.includes(s));
        set(rest, { visibility: "", x: wrap.x });
        rest.forEach((s) => animate(s, "transform", ms, cfg.easing, null, `translateX(${x}px)`));
        set(old, { visibility: "", x: wrap.from });
        old.forEach((s) => animate(s, "transform", ms, cfg.easing, null, `translateX(${wrap.to}px)`));
        shifted = old;
      } else {
        if (cfg.infinite && shifted) { set(shifted, { visibility: "", x: prevX }); shifted = null; }
        set(slides, { visibility: "" });
        slides.forEach((s, k) => animate(s, "transform", ms, cfg.easing, null, `translateX(${x}px)`, k === 0 ? after : undefined));
      }
    };
    const layout = () => {
      let page = 1, offset = 0, w = 0;
      const mw = maskWidth;
      let room = mw - cfg.edge;
      if (room < 0) room = 0;
      anchors = [{ els: [], x: 0, width: 0 }];
      slides.forEach((s, k) => {
        if (w - offset > room) { page++; offset += mw; anchors[page - 1] = { els: [], x: w, width: 0 }; }
        const sw = outerW(s);
        w += sw;
        anchors[page - 1].width += sw;
        anchors[page - 1].els.push(s);
        s.setAttribute("aria-label", `${k + 1} of ${slides.length}`);
        s.setAttribute("role", "group");
      });
      endX = w;
      if (nav && pages !== page) {
        pages = page;
        const spacing = el.dataset.navSpacing ? parseFloat(el.dataset.navSpacing) + "px" : null;
        nav.innerHTML = "";
        for (let k = 0; k < page; k++) {
          const dot = document.createElement("div");
          dot.className = "w-slider-dot";
          dot.setAttribute("data-wf-ignore", "");
          dot.setAttribute("aria-label", `Show slide ${k + 1} of ${page}`);
          dot.setAttribute("aria-pressed", "false");
          dot.setAttribute("role", "button");
          dot.setAttribute("tabindex", "-1");
          if (nav.classList.contains("w-num")) dot.textContent = String(k + 1);
          if (spacing) { dot.style.marginLeft = spacing; dot.style.marginRight = spacing; }
          nav.appendChild(dot);
        }
      }
      go({ immediate: true, index: Math.min(index, page - 1) });
    };
    const measure = () => {
      const w = mask.offsetWidth;
      if (w && w !== maskWidth) { maskWidth = w; layout(); }
    };
    const stop = () => { if (timerId != null) clearTimeout(timerId); timerId = null; };
    const next = () => go({ index: index + 1, vector: 1 });
    const prev = () => go({ index: index - 1, vector: -1 });
    const run = () => {
      stop();
      if (cfg.timerMax && timerCount++ > cfg.timerMax) return;
      timerId = window.setTimeout(() => { if (timerId != null) { next(); run(); } }, cfg.delay);
    };
    left?.addEventListener("click", prev);
    right?.addEventListener("click", next);
    for (const [a, fn] of [[left, prev], [right, next]] as const)
      a?.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { fn(); e.preventDefault(); e.stopPropagation(); } });
    nav?.addEventListener("click", (e) => {
      const dot = (e.target as Element).closest(".w-slider-dot");
      if (dot && dot.parentElement === nav) go({ index: [...nav.children].indexOf(dot) });
    });
    nav?.addEventListener("keydown", (e) => {
      const dot = (e.target as Element).closest(".w-slider-dot") as HTMLElement | null;
      if (!dot) return;
      const c = [...nav.children] as HTMLElement[], i = c.indexOf(dot);
      if (e.key === "Enter" || e.key === " ") { go({ index: i }); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { c[Math.max(i - 1, 0)].focus(); e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") { c[Math.min(i + 1, c.length - 1)].focus(); e.preventDefault(); }
      else if (e.key === "Home") { c[0].focus(); e.preventDefault(); }
      else if (e.key === "End") { c[c.length - 1].focus(); e.preventDefault(); }
    });
    if (cfg.autoplay) {
      run();
      const once = () => { stop(); el.removeEventListener("mousedown", once); el.removeEventListener("touchstart", once); };
      el.addEventListener("mousedown", once);
      el.addEventListener("touchstart", once, { passive: true });
    }
    const focus = (on: boolean, kind: "mouse" | "keyboard") => (e: Event) => {
      if (!on) {
        const rt = (e as FocusEvent | MouseEvent).relatedTarget as Node | null;
        if (rt && el.contains(rt)) return;
        hasFocus[kind] = false;
        if ((hasFocus.mouse && kind === "keyboard") || (hasFocus.keyboard && kind === "mouse")) return;
      } else hasFocus[kind] = true;
      live.setAttribute("aria-live", on ? "polite" : "off");
      if (cfg.autoplay) on ? stop() : run();
    };
    el.addEventListener("mouseenter", focus(true, "mouse"));
    el.addEventListener("focusin", focus(true, "keyboard"));
    el.addEventListener("mouseleave", focus(false, "mouse"));
    el.addEventListener("focusout", focus(false, "keyboard"));
    // swipe (Webflow's touch module: a quick horizontal drag)
    if (!cfg.disableSwipe) {
      let sx = 0, sy = 0, st = 0, active = false;
      el.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button !== 0) return; active = true; sx = e.clientX; sy = e.clientY; st = Date.now(); }, { passive: true });
      el.addEventListener("pointerup", (e) => {
        if (!active) return;
        active = false;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) && Date.now() - st < 1000) (dx < 0 ? next : prev)();
      });
    }
    measure();
    new ResizeObserver(measure).observe(mask);
  });
}

/* ---------- Lightbox (.w-lightbox) ---------- */
type LbItem = { url: string; type?: string; html?: string; width?: number; height?: number; caption?: string; thumbnailUrl?: string };
function initLightbox() {
  const links = document.querySelectorAll<HTMLElement>(".w-lightbox");
  if (!links.length) return;
  const groups: Record<string, LbItem[]> = {};
  const P = (s: string) => s.split(" ").map((c) => "w-lightbox-" + c).join(" ");
  const div = (cls: string, tag = "div") => { const d = document.createElement(tag); d.className = P(cls); return d; };
  let ui: { lightbox: HTMLElement; content: HTMLElement; strip: HTMLElement; spinner: HTMLElement; left: HTMLElement; right: HTMLElement; close: HTMLElement; view?: HTMLElement; items?: HTMLElement[] } | null = null;
  let items: LbItem[] = [], current: number | undefined, hidden: { node: HTMLElement; hidden: string | null; tab: string | null }[] = [];
  const videoHtml = (it: LbItem) => {
    // Webflow embeds the video through Embedly; here the same player loads straight from YouTube (privacy mode)
    const id = String(it.url || "").match(/(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/)?.[1];
    if (id) return `<iframe class="embedly-embed" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" width="${it.width || 940}" height="${it.height || 528}" scrolling="no" title="Video" frameborder="0" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen="true"></iframe>`;
    return it.html || "";
  };
  const destroy = () => {
    if (!ui) return;
    document.documentElement.classList.remove("w-lightbox-noscroll");
    ui.lightbox.remove();
    ui = null;
  };
  const build = () => {
    destroy();
    const left = div("control left inactive"), right = div("control right inactive"), close = div("control close");
    for (const [e, l] of [[left, "previous image"], [right, "next image"], [close, "close lightbox"]] as const) { e.setAttribute("role", "button"); e.setAttribute("aria-label", l); }
    left.setAttribute("aria-hidden", "true"); right.setAttribute("aria-hidden", "true");
    const spinner = div("spinner hide");
    spinner.setAttribute("role", "progressbar");
    const strip = div("strip"); strip.setAttribute("role", "tablist");
    const content = div("content"); content.append(spinner, left, right, close);
    const container = div("container"); container.append(content, strip);
    const lightbox = div("backdrop hide"); lightbox.append(container);
    lightbox.tabIndex = -1;
    const self = (fn: () => void) => (e: Event) => { if (e.target === e.currentTarget) { e.stopPropagation(); e.preventDefault(); fn(); } };
    left.addEventListener("click", self(prev));
    right.addEventListener("click", self(next));
    close.addEventListener("click", self(hide));
    content.addEventListener("click", (e) => { const t = e.target as Element; if (t.classList.contains("w-lightbox-image") || t.classList.contains("w-lightbox-caption")) next(); });
    container.addEventListener("click", (e) => { if ((e.target as Element).classList.contains("w-lightbox-view")) hide(); });
    strip.addEventListener("click", (e) => { const it = (e.target as Element).closest(".w-lightbox-item"); if (it) { e.preventDefault(); show([...strip.children].indexOf(it)); } });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "Escape") hide();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    });
    document.body.appendChild(lightbox);
    ui = { lightbox, content, strip, spinner, left, right, close };
  };
  const loadImg = (src: string, cb: (img: HTMLImageElement) => void) => {
    const img = document.createElement("img");
    img.addEventListener("load", () => cb(img), { once: true });
    img.src = src;
    return img;
  };
  function show(i: number) {
    if (!ui || i === current) return;
    const it = items[i];
    if (!it) return hide();
    const was = current;
    current = i;
    const sp = window.setTimeout(() => ui?.spinner.classList.remove("w-lightbox-hide"), 200);
    const ph = it.html || it.type === "video" ? "data:image/svg+xml;charset=utf-8," + encodeURI(`<svg xmlns="http://www.w3.org/2000/svg" width="${it.width}" height="${it.height}"/>`) : it.url;
    loadImg(ph, (img) => {
      if (!ui || i !== current) return;
      img.className = P("image");
      const fig = div("figure", "figure"); fig.append(img);
      const frame = div("frame"); frame.append(fig);
      const view = div("view"); view.tabIndex = 0; view.id = "w-lightbox-view"; view.append(frame);
      if (it.type === "video" || it.html) {
        const tmp = document.createElement("div");
        tmp.innerHTML = videoHtml(it);
        const emb = tmp.firstElementChild as HTMLElement | null;
        if (emb) { emb.classList.add("w-lightbox-embed"); fig.append(emb); }
      }
      if (it.caption) { const c = div("caption", "figcaption"); c.textContent = it.caption; fig.append(c); }
      ui.spinner.before(view);
      clearTimeout(sp);
      ui.spinner.classList.add("w-lightbox-hide");
      const noPrev = i - 1 < 0, noNext = i + 1 >= items.length;
      ui.left.classList.toggle("w-lightbox-inactive", noPrev);
      ui.left.setAttribute("aria-hidden", String(noPrev)); ui.left.tabIndex = noPrev ? -1 : 0;
      ui.right.classList.toggle("w-lightbox-inactive", noNext);
      ui.right.setAttribute("aria-hidden", String(noNext)); ui.right.tabIndex = noNext ? -1 : 0;
      if (ui.view) {
        const old = ui.view;
        animate(old, "opacity", 300, "ease", null, "0", () => old.remove());
        view.style.opacity = "0";
        view.style.transform = `translateX(${was !== undefined && i > was ? 80 : -80}px)`;
        reflow(view);
        view.style.transition = "opacity 0.3s, transform 0.3s";
        view.style.opacity = "1";
        view.style.transform = "translateX(0px)";
      } else view.style.opacity = "1";
      ui.view = view;
      if (ui.items) {
        ui.items.forEach((x) => { x.classList.remove("w-lightbox-active"); x.removeAttribute("aria-selected"); });
        ui.items[i]?.classList.add("w-lightbox-active");
        ui.items[i]?.setAttribute("aria-selected", "true");
      }
    });
    ui.close.tabIndex = 0;
    if (!hidden.length) {
      [...document.body.children].forEach((c) => {
        const h = c as HTMLElement;
        if (h.classList.contains("w-lightbox-backdrop") || h.tagName === "SCRIPT") return;
        hidden.push({ node: h, hidden: h.getAttribute("aria-hidden"), tab: h.getAttribute("tabindex") });
        h.setAttribute("aria-hidden", "true");
        h.setAttribute("tabindex", "-1");
      });
      ui.close.focus();
    }
  }
  function prev() { if (current !== undefined && current > 0) show(current - 1); }
  function next() { if (current !== undefined && current < items.length - 1) show(current + 1); }
  function hide() {
    if (!ui) return;
    animate(ui.lightbox, "opacity", 300, "ease", null, "0", () => {
      if (!ui) return;
      ui.strip.innerHTML = "";
      document.documentElement.classList.remove("w-lightbox-noscroll");
      ui.lightbox.classList.add("w-lightbox-hide");
      ui.view?.remove();
      ui.content.classList.remove("w-lightbox-group");
      ui.left.classList.add("w-lightbox-inactive");
      ui.right.classList.add("w-lightbox-inactive");
      current = ui.view = undefined;
      hidden.forEach((h) => {
        h.hidden ? h.node.setAttribute("aria-hidden", h.hidden) : h.node.removeAttribute("aria-hidden");
        h.tab ? h.node.setAttribute("tabindex", h.tab) : h.node.removeAttribute("tabindex");
      });
      hidden = [];
    });
  }
  function open(list: LbItem[], start: number) {
    items = list;
    if (!ui) build();
    if (!ui) return;
    if (items.length > 1) {
      ui.items = items.map((it, k) => {
        const item = div("item"); item.tabIndex = 0; item.setAttribute("role", "tab"); item.setAttribute("aria-label", `show item ${k + 1} of ${items.length}`);
        const th = div("thumbnail"); item.append(th);
        loadImg(it.thumbnailUrl || it.url, (img) => { img.className = P(img.naturalWidth > img.naturalHeight ? "wide" : "tall") + " " + P("thumbnail-image"); th.append(img); });
        return item;
      });
      ui.strip.replaceChildren(...ui.items);
      ui.content.classList.add("w-lightbox-group");
    } else ui.items = undefined;
    ui.lightbox.classList.remove("w-lightbox-hide");
    ui.lightbox.focus();
    animate(ui.lightbox, "opacity", 300, "ease", "0", "1");
    document.documentElement.classList.add("w-lightbox-noscroll");
    show(start || 0);
  }
  links.forEach((a) => {
    a.setAttribute("aria-label", a.getAttribute("aria-label") || "open lightbox");
    a.setAttribute("aria-haspopup", "dialog");
    let list: LbItem[] = [], idx = 0;
    try {
      const j = JSON.parse(a.querySelector("script.w-json")?.textContent || "{}");
      if (j.images) { j.images.forEach((x: LbItem) => (x.type = "image")); j.items = j.images; }
      if (j.embed) { j.embed.type = "video"; j.items = [j.embed]; }
      const g = j.group || j.groupId;
      const its: LbItem[] = j.items || [];
      if (g) { const arr = (groups[g] ||= []); idx = arr.length; arr.push(...its); list = arr; }
      else list = its;
    } catch {}
    a.addEventListener("click", (e) => { e.preventDefault(); if (list.length) open(list, idx); });
  });
}

/* ---------- Custom checkboxes and radios (forms) ---------- */
function initInputs() {
  document.querySelectorAll<HTMLInputElement>('.w-checkbox input[type="checkbox"], .w-radio input[type="radio"]').forEach((input) => {
    const custom = input.parentElement?.querySelector<HTMLElement>(".w-checkbox-input--inputType-custom, .w-radio-input--inputType-custom");
    if (!custom) return;
    const sync = () => {
      if (input.type === "radio")
        document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(input.name)}"]`).forEach((r) =>
          r.parentElement?.querySelector(".w-radio-input--inputType-custom")?.classList.toggle("w--redirected-checked", r.checked));
      else custom.classList.toggle("w--redirected-checked", input.checked);
    };
    input.addEventListener("change", sync);
    input.addEventListener("focus", () => custom.classList.add("w--redirected-focus"));
    input.addEventListener("blur", () => custom.classList.remove("w--redirected-focus"));
    sync();
  });
}

/* ---------- In-page anchors: Webflow's smooth scroll (same duration formula and easing, fixed-header offset) ---------- */
function initAnchorScroll() {
  if (document.documentElement.dataset.smoothScroll === "on") return; // Lenis handles anchors (main.ts)
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const style = document.createElement("style");
  style.textContent = '.wf-force-outline-none[tabindex="-1"]:focus{outline:none;}';
  document.head.prepend(style);
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    if (a.getAttribute("href") === "#") return e.preventDefault();
    if (a.classList.contains("w-tab-link")) return;
    if (!/^#[a-zA-Z0-9][\w:.-]*$/.test(a.hash) || a.host + a.pathname !== location.host + location.pathname) return;
    const target = document.querySelector<HTMLElement>(a.hash);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (location.hash !== a.hash) history.pushState({ hash: a.hash }, "", a.hash);
    const header = document.querySelector<HTMLElement>("header, body > .header, body > .w-nav:not([data-no-scroll])");
    const off = header && getComputedStyle(header).position === "fixed" ? header.offsetHeight : 0;
    const from = scrollY;
    let to = target.getBoundingClientRect().top + scrollY - off;
    if (target.dataset.scroll === "mid") { const room = innerHeight - off, h = target.offsetHeight; if (h < room) to -= Math.round((room - h) / 2); }
    if (from === to) return;
    let mult = 1;
    for (const el of [document.body, target]) { const t = parseFloat(el.getAttribute("data-scroll-time") || ""); if (!isNaN(t) && t >= 0) mult = t; }
    const dur = document.body.getAttribute("data-wf-scroll-motion") === "none" || reduce.matches ? 0 : (472.143 * Math.log(Math.abs(from - to) + 125) - 2000) * mult;
    const t0 = Date.now();
    const step = () => {
      const t = Date.now() - t0;
      const c = t / dur;
      scrollTo(0, t > dur ? to : from + (to - from) * (c < 0.5 ? 4 * c * c * c : (c - 1) * (2 * c - 2) * (2 * c - 2) + 1));
      if (t <= dur) requestAnimationFrame(step);
      else { target.setAttribute("tabindex", target.getAttribute("tabindex") || "-1"); target.classList.add("wf-force-outline-none"); target.focus({ preventScroll: true }); target.classList.remove("wf-force-outline-none"); }
    };
    requestAnimationFrame(step);
  });
}

/* ---------- Webflow Ecommerce look-alike: cart modal and "Add to Cart" (front-end only, no store) ---------- */
// Same open/close motion as Webflow's cart (fade 200ms, container scale 0.95 -> 1 with ease-out-quad). "Add to Cart"
// puts the product in the cart and opens it, as on the original; checkout is a static page. Connect a store
// (Snipcart, Lemon Squeezy, Shopify Buy Button...) to take real orders (README).
function initCommerce() {
  const wrappers = document.querySelectorAll<HTMLElement>(".w-commerce-commercecartwrapper");
  if (!wrappers.length) return;
  type Line = { name: string; price: number; img: string; qty: number; opts: [string, string][] };
  const lines: Line[] = [];
  const fmt = (n: number) => `$ ${n.toFixed(2)} USD`;
  const parse = (t: string) => Number((t.match(/[\d.,]+/)?.[0] || "0").replace(/,/g, "")) || 0;
  const render = () => {
    const count = lines.reduce((a, l) => a + l.qty, 0);
    document.querySelectorAll(".w-commerce-commercecartopenlinkcount").forEach((c) => (c.textContent = String(count)));
    wrappers.forEach((w) => {
      const form = w.querySelector<HTMLElement>(".w-commerce-commercecartform");
      const empty = w.querySelector<HTMLElement>(".w-commerce-commercecartemptystate");
      const list = w.querySelector<HTMLElement>(".w-commerce-commercecartlist");
      const tpl = (w as HTMLElement & { __tpl?: HTMLElement }).__tpl ||= list?.querySelector<HTMLElement>(".w-commerce-commercecartitem")?.cloneNode(true) as HTMLElement;
      if (!form || !empty || !list || !tpl) return;
      form.style.display = lines.length ? "" : "none";
      empty.style.display = lines.length ? "none" : "";
      list.replaceChildren(...lines.map((l, i) => {
        const it = tpl.cloneNode(true) as HTMLElement;
        const img = it.querySelector<HTMLImageElement>(".w-commerce-commercecartitemimage");
        if (img && l.img) { img.src = l.img; img.removeAttribute("srcset"); img.classList.remove("w-dyn-bind-empty"); }
        const name = it.querySelector<HTMLElement>(".w-commerce-commercecartproductname");
        if (name) { name.textContent = l.name; name.classList.remove("w-dyn-bind-empty"); }
        const price = name?.nextElementSibling as HTMLElement | null;
        if (price && /\$/.test(price.textContent || "")) price.textContent = fmt(l.price);
        const ol = it.querySelector<HTMLElement>(".w-commerce-commercecartoptionlist");
        if (ol) {
          const li = ol.querySelector("li");
          ol.replaceChildren(...l.opts.map(([k, v]) => { const x = (li?.cloneNode(true) as HTMLElement) || document.createElement("li"); const sp = x.querySelectorAll("span"); if (sp.length >= 3) { sp[0].textContent = k; sp[2].textContent = v; } else x.textContent = `${k}: ${v}`; return x; }));
        }
        const qty = it.querySelector<HTMLInputElement>(".w-commerce-commercecartquantity");
        if (qty) { qty.value = String(l.qty); qty.addEventListener("change", () => { l.qty = Math.max(0, parseInt(qty.value, 10) || 0); if (!l.qty) lines.splice(i, 1); render(); }); }
        it.querySelector("a[aria-label='Remove item from cart'], .w-commerce-commercecartitem a")?.addEventListener("click", (e) => { e.preventDefault(); lines.splice(i, 1); render(); });
        return it;
      }));
      const total = w.querySelector<HTMLElement>(".w-commerce-commercecartordervalue");
      if (total) total.textContent = fmt(lines.reduce((a, l) => a + l.qty * l.price, 0));
    });
  };
  wrappers.forEach((w) => {
    const panel = w.querySelector<HTMLElement>('[data-node-type="commerce-cart-container-wrapper"]');
    const box = panel?.querySelector<HTMLElement>(".w-commerce-commercecartcontainer");
    const openLink = w.querySelector<HTMLElement>('[data-node-type="commerce-cart-open-link"]');
    if (!panel || !box || !openLink) return;
    const dur = Number(w.dataset.wfCartDuration || 200);
    let open = false;
    const show = () => {
      if (open) return;
      open = true;
      panel.style.display = "flex";
      panel.style.transition = "none"; panel.style.opacity = "0";
      box.style.transition = "none"; box.style.transform = "scale(0.95)";
      reflow(panel);
      panel.style.transition = `all, opacity ${dur}ms`; panel.style.opacity = "1";
      box.style.transition = `all, transform ${dur}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`; box.style.transform = "scale(1)";
      fire(w, "w-ix-ecommerce-cart-open");
      box.focus?.();
    };
    const hide = () => {
      if (!open) return;
      open = false;
      panel.style.opacity = "0";
      box.style.transition = `all, transform ${dur}ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 50ms`; box.style.transform = "scale(0.95)";
      fire(w, "w-ix-ecommerce-cart-close");
      setTimeout(() => { if (!open) { panel.style.display = "none"; box.style.transition = "all"; box.style.transform = "none"; } }, dur + 50);
    };
    (w as HTMLElement & { __show?: () => void }).__show = show;
    openLink.addEventListener("click", (e) => { e.preventDefault(); show(); });
    panel.querySelectorAll('[data-node-type="commerce-cart-close-link"]').forEach((c) => c.addEventListener("click", (e) => { e.preventDefault(); hide(); }));
    panel.addEventListener("click", (e) => { if (e.target === panel) hide(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  });
  // option pills (e.g. plan duration): one selected per group, as Webflow does
  document.querySelectorAll<HTMLElement>('[data-node-type="commerce-add-to-cart-pill-group"]').forEach((g) => {
    const pills = [...g.querySelectorAll<HTMLElement>('[data-node-type="commerce-add-to-cart-pill"]')];
    pills.forEach((pill) => {
      pill.setAttribute("role", "radio");
      pill.setAttribute("aria-checked", "false");
      pill.tabIndex = 0;
      const pick = () => pills.forEach((x) => { x.classList.toggle("w--ecommerce-pill-selected", x === pill); x.setAttribute("aria-checked", String(x === pill)); });
      pill.addEventListener("click", pick);
      pill.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); pick(); } });
    });
  });
  document.querySelectorAll<HTMLFormElement>(".w-commerce-commerceaddtocartform").forEach((f) => {
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      // like Webflow: every option set must be chosen first
      const errBox = f.parentElement?.querySelector<HTMLElement>(".w-commerce-commerceaddtocarterror");
      const missing = [...f.querySelectorAll<HTMLSelectElement>("select")].some((sel) => !sel.value) ||
        [...f.querySelectorAll('[data-node-type="commerce-add-to-cart-pill-group"]')].some((g) => !g.querySelector(".w--ecommerce-pill-selected"));
      if (missing) {
        const msg = errBox?.querySelector<HTMLElement>("[data-w-add-to-cart-select-all-options-error]");
        if (msg) msg.textContent = msg.dataset.wAddToCartSelectAllOptionsError || msg.textContent;
        if (errBox) errBox.style.display = "block";
        return;
      }
      if (errBox) errBox.style.display = "none";
      const card = f.closest(".w-dyn-item, .card-container, section, .section") || document.body;
      const opts = [...f.querySelectorAll<HTMLElement>(".w--ecommerce-pill-selected")].map((x) => [x.closest("[aria-label]")?.getAttribute("aria-label") || "", x.textContent?.trim() || ""] as [string, string]);
      const inList = !!f.closest(".w-dyn-item");
      const name = inList ? card.querySelector("h1, h2, h3, h4")?.textContent?.trim() || "Item" : document.title.split(" - ")[0];
      const priceEl = [...card.querySelectorAll<HTMLElement>("*")].find((x) => x.children.length === 0 && /\$\s?[\d.,]+/.test(x.textContent || ""));
      const img = card.querySelector<HTMLImageElement>("img")?.getAttribute("src") || "";
      const qtyIn = f.querySelector<HTMLInputElement>('input[name="commerce-add-to-cart-quantity-input"]');
      const qty = Math.max(1, parseInt(qtyIn?.value || "1", 10) || 1);
      const key = name + JSON.stringify(opts);
      const line = lines.find((l) => l.name + JSON.stringify(l.opts) === key);
      if (line) line.qty += qty;
      else lines.push({ name, price: parse(priceEl?.textContent || "0"), img, qty, opts });
      render();
      const w = [...wrappers].find((x) => x.offsetParent !== null) || wrappers[0];
      (w as HTMLElement & { __show?: () => void }).__show?.();
    });
  });
}

export function initWebflowUi() {
  initCommerce();
  initAnchorScroll();
  initDropdowns();
  initNavbars();
  initTabs();
  initSliders();
  initLightbox();
  initInputs();
}
