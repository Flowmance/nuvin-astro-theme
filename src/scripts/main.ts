/**
 * Runtime for the theme: Lenis smooth scroll (the original's settings), the small Webflow UI behaviours the template
 * uses (Lottie icons, dropdown, forms, video lightbox) and the interaction engines that replay the original
 * Webflow interaction data (ix2.ts, ix3.ts).
 */
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { initIx2, lotties } from "./ix2";
import { initIx3 } from "./ix3";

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
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}

/* ---------- Videos: load and play only near the screen; the first screen starts after the intro ---------- */
const videos = document.querySelectorAll<HTMLVideoElement>("video[data-autoplay], video[data-poster]");
if (videos.length) {
  const vio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) {
          if (v.dataset.poster && !v.getAttribute("poster")) v.poster = v.dataset.poster;
          if (v.dataset.autoplay) {
            if (v.preload === "none") v.preload = "auto";
            v.play().catch(() => {});
          }
        } else if (!v.paused) v.pause();
      }
    },
    { rootMargin: "50% 0px" },
  );
  afterFirstPaint(() => videos.forEach((v) => vio.observe(v)), document.querySelector(".preloader") ? 1600 : 0);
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
const lottieEls = document.querySelectorAll<HTMLElement>('[data-animation-type="lottie"]');
if (lottieEls.length) {
  const loadLottie = () =>
    import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
      lottieEls.forEach((el) => {
        const anim = lottie.loadAnimation({
          container: el,
          renderer: "svg",
          loop: el.dataset.loop === "1",
          autoplay: el.dataset.autoplay === "1",
          path: el.dataset.src,
        });
        anim.addEventListener("DOMLoaded", () => {
          lotties.set(el, { goToAndStop: (f, isFrame) => anim.goToAndStop(f, isFrame), totalFrames: anim.totalFrames });
          const init = el.dataset.ix2InitialState;
          if (init && el.dataset.autoplay !== "1") anim.goToAndStop((Number(init) / 100) * anim.totalFrames, true);
        });
      });
    });
  afterFirstPaint(loadLottie);
}

/* ---------- Dropdowns (.w-dropdown) ---------- */
document.querySelectorAll<HTMLElement>(".w-dropdown").forEach((dd) => {
  const toggle = dd.querySelector<HTMLElement>(".w-dropdown-toggle");
  const list = dd.querySelector<HTMLElement>(".w-dropdown-list");
  if (!toggle || !list) return;
  const hover = dd.dataset.hover === "true";
  const set = (open: boolean) => {
    if (open === toggle.classList.contains("w--open")) return;
    toggle.classList.toggle("w--open", open);
    list.classList.toggle("w--open", open);
    toggle.setAttribute("aria-expanded", String(open));
    dd.dispatchEvent(new CustomEvent(open ? "w-dropdown-open" : "w-dropdown-close"));
  };
  toggle.addEventListener("click", (e) => {
    e.preventDefault();
    set(!toggle.classList.contains("w--open"));
  });
  if (hover) {
    dd.addEventListener("mouseenter", () => set(true));
    dd.addEventListener("mouseleave", () => set(false));
  }
  document.addEventListener("click", (e) => { if (!dd.contains(e.target as Node)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
});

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

/* ---------- Video lightbox (.w-lightbox): set data-video="<YouTube or MP4 URL>" on the link; without it the button does nothing ---------- */
document.querySelectorAll<HTMLElement>(".w-lightbox").forEach((a) => {
  const json = a.querySelector<HTMLScriptElement>("script.w-json")?.textContent;
  a.addEventListener("click", (e) => {
    e.preventDefault();
    let url = "";
    try {
      const item = a.dataset.video ? { url: a.dataset.video } : JSON.parse(json || "{}").items?.[0];
      const id = String(item?.url || "").match(/(?:v=|youtu\.be\/)([\w-]{6,})/)?.[1];
      url = id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : item?.url || "";
    } catch {}
    if (!url) return;
    const box = document.createElement("div");
    box.className = "mono-lightbox";
    box.innerHTML = `<button type="button" aria-label="Close">×</button><iframe src="${url}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="Video"></iframe>`;
    const close = () => box.remove();
    box.addEventListener("click", close);
    document.addEventListener("keydown", function esc(k) { if (k.key === "Escape") { close(); document.removeEventListener("keydown", esc); } });
    document.body.appendChild(box);
  });
});

/* ---------- Navbar (.w-nav): the collapsed menu button opens the menu like Webflow's navbar (same overlay, slide,
   duration and easing from the data-* attributes; NAVBAR_OPEN / NAVBAR_CLOSE interactions fire on the navbar) ---------- */
const CSS_EASE: Record<string, string> = { ease: "0.25,0.1,0.25,1", "ease-in": "0.42,0,1,1", "ease-out": "0,0,0.58,1", "ease-in-out": "0.42,0,0.58,1", linear: "0,0,1,1" };
document.querySelectorAll<HTMLElement>(".w-nav").forEach((nav) => {
  const button = nav.querySelector<HTMLElement>(".w-nav-button");
  const menu = nav.querySelector<HTMLElement>(".w-nav-menu");
  if (!button || !menu) return;
  const overlay = document.createElement("div");
  overlay.className = "w-nav-overlay";
  overlay.setAttribute("data-wf-ignore", "");
  nav.appendChild(overlay);
  const home = menu.parentElement!;
  const sibling = menu.previousElementSibling;
  const dur = (Number(nav.dataset.duration ?? 400) || 0) / 1000;
  const animation = nav.dataset.animation || "default";
  const over = /^over/.test(animation);
  const dir = /left$/.test(animation) ? -1 : 1;
  const bez = (e?: string) => {
    const b = CSS_EASE[e || "ease"] ?? (e && /cubic-bezier\(([^)]+)\)/.exec(e)?.[1]) ?? CSS_EASE.ease;
    return CustomEase.create("nav" + b, `M0,0 C${b} 1,1`);
  };
  gsap.registerPlugin(CustomEase);
  const easeOpen = bez(nav.dataset.easing), easeClose = bez(nav.dataset.easing2);
  let open = false;
  button.setAttribute("aria-label", button.getAttribute("aria-label") || "menu");
  button.setAttribute("role", "button");
  button.setAttribute("tabindex", "0");
  button.setAttribute("aria-controls", "w-nav-overlay");
  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-expanded", "false");
  overlay.id = "w-nav-overlay" + ([...document.querySelectorAll(".w-nav")].indexOf(nav) || "");
  const show = () => {
    if (open) return;
    open = true;
    menu.setAttribute("data-nav-menu-open", "");
    menu.querySelectorAll(".w-nav-link").forEach((l) => l.classList.add("w--nav-link-open"));
    button.classList.add("w--open");
    nav.dispatchEvent(new CustomEvent("w-nav-open"));
    overlay.style.display = "block";
    // Webflow sizes the overlay from its top to the end of the page
    overlay.style.height = document.body.getBoundingClientRect().height - overlay.offsetTop + "px";
    overlay.appendChild(menu);
    const h = menu.offsetHeight, w = menu.offsetWidth;
    if (dur <= 0 || animation === "none") return button.setAttribute("aria-expanded", "true");
    if (over) {
      overlay.style.width = w + "px";
      gsap.fromTo(menu, { x: dir * w, height: document.documentElement.clientHeight }, { x: 0, duration: dur, ease: easeOpen, onComplete: () => button.setAttribute("aria-expanded", "true") });
    } else gsap.fromTo(menu, { y: -(nav.offsetHeight + h) }, { y: 0, duration: dur, ease: easeOpen, onComplete: () => button.setAttribute("aria-expanded", "true") });
  };
  const hide = (instant = false) => {
    if (!open) return;
    open = false;
    button.classList.remove("w--open");
    nav.dispatchEvent(new CustomEvent("w-nav-close"));
    const done = () => {
      gsap.set(menu, { clearProps: "transform,height" });
      menu.removeAttribute("data-nav-menu-open");
      menu.querySelectorAll(".w-nav-link").forEach((l) => l.classList.remove("w--nav-link-open"));
      if (sibling && sibling.parentElement === home) sibling.after(menu);
      else home.prepend(menu);
      overlay.removeAttribute("style");
      overlay.style.display = "none";
      button.setAttribute("aria-expanded", "false");
    };
    if (instant || dur <= 0 || animation === "none") return done();
    const h = menu.offsetHeight, w = menu.offsetWidth;
    if (over) gsap.to(menu, { x: dir * w, duration: dur, ease: easeClose, onComplete: done });
    else gsap.to(menu, { y: -(nav.offsetHeight + h), duration: dur, ease: easeClose, onComplete: done });
  };
  overlay.style.display = "none";
  button.addEventListener("click", (e) => { e.preventDefault(); open ? hide() : show(); });
  button.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open ? hide() : show(); } });
  menu.addEventListener("click", (e) => { if ((e.target as Element).closest("a")) hide(); });
  document.addEventListener("click", (e) => { if (open && !nav.contains(e.target as Node)) hide(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { hide(); button.focus(); } });
  addEventListener("resize", () => { if (open && getComputedStyle(button).display === "none") hide(true); });
});

/* ---------- Webflow Ecommerce forms: no store in a static theme; "Add to cart" goes where "Buy now" goes ---------- */
document.querySelectorAll<HTMLFormElement>(".w-commerce-commerceaddtocartform").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = form.querySelector<HTMLAnchorElement>(".w-commerce-commercebuynowbutton")?.href || "/contact";
  });
});

/* ---------- Start states written into the markup (Webflow's inline transforms): hand them to GSAP as separate
   values, so percentages stay percentages (GSAP would otherwise read them back as pixels) ---------- */
document.querySelectorAll<HTMLElement>('[style*="translate3d("]').forEach((el) => {
  const st = el.style.transform || el.getAttribute("style") || "";
  const m = /translate3d\(([^,]+),\s*([^,]+),\s*([^)]+)\)/.exec(st);
  if (!m) return;
  const vars: gsap.TweenVars = {};
  const axis = (v: string, px: "x" | "y", pc: "xPercent" | "yPercent") => {
    v = v.trim();
    if (v.endsWith("%")) { vars[pc] = parseFloat(v); vars[px] = 0; }
    else { vars[px] = /^-?[\d.]+$/.test(v) ? parseFloat(v) : v; vars[pc] = 0; }
  };
  axis(m[1], "x", "xPercent");
  axis(m[2], "y", "yPercent");
  const z = m[3].trim(); vars.z = /^-?[\d.]+(px)?$/.test(z) ? parseFloat(z) : z;
  const sc = /scale3d\(([^,]+),\s*([^,]+),/.exec(st);
  if (sc) { vars.scaleX = parseFloat(sc[1]); vars.scaleY = parseFloat(sc[2]); }
  const deg = (re: RegExp) => { const r = re.exec(st); return r ? parseFloat(r[1]) * (/rad/.test(r[1]) ? 57.2958 : 1) : 0; };
  vars.rotationX = deg(/rotateX\(([^)]+)\)/);
  vars.rotationY = deg(/rotateY\(([^)]+)\)/);
  vars.rotation = deg(/rotateZ\(([^)]+)\)/);
  const sk = /skew\(([^,]+),\s*([^)]+)\)/.exec(st);
  if (sk) { vars.skewX = parseFloat(sk[1]); vars.skewY = parseFloat(sk[2]); }
  el.style.removeProperty("transform");
  el.style.removeProperty("-webkit-transform");
  gsap.set(el, vars);
  el.dataset.ixTf = "1";
});

/* ---------- Smooth scroll: Lenis with the original's settings ---------- */
if (root.dataset.smoothScroll === "on" && !reduceMotion) {
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time: number) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  // in-page anchors scroll smoothly too
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href")!;
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        lenis.scrollTo(id);
      }
    }),
  );
}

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
document.querySelectorAll(".main-content > *, .page-content > *, section").forEach((el) => ro.observe(el));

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
    early2.slice(i, i + 6).forEach((job) => { try { job(); } catch {} });
    await tick();
  }
  for (const job of ix3Jobs("early")) {
    try { loads.push(job()); } catch {}
    await tick();
  }
  root.classList.add("w-mod-ix", "w-mod-ix3");
  loads.forEach((play) => play());
  await new Promise((r) => requestAnimationFrame(r));
  for (const job of [...ix2Groups("late"), ...ix3Jobs("late")]) { try { job(); } catch {} await tick(); }
  refresh(); // one debounced re-measure once everything is set up
})();

(window as unknown as { ScrollTrigger: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger; // for debugging, like the original
