import "./legacy-i18n.js";
import "./style.css";
import { EXTRA, type Lang } from "./i18n-extra";
import { FlightScene, type HotspotProjection, type PointerState } from "./scene/flight";
import { FlightAudio } from "./audio";
import { clamp, damp, formatNumber, smoothstep } from "./scene/utils";

const $ = <T extends Element>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T | null;
const $$ = <T extends Element>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll(sel)) as T[];

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let lang: Lang = "ru";
try {
  const saved = localStorage.getItem("aeroclub-demo-lang");
  if (saved === "ru" || saved === "en" || saved === "zh") lang = saved;
} catch {
  /* ignore */
}

const state = {
  airfield: "Куммолово",
  light: "day" as "day" | "sunset",
  date: "",
  weight: 80,
  chapter: 0,
  soundOn: false,
  hotspot: null as HotspotProjection["key"] | null,
};

const pointer: PointerState = { x: 0, y: 0 };
let touchDragging = false;

function T(key: string): string {
  const extra = EXTRA[key];
  if (extra) return extra[lang] || extra.ru;
  return window.tr ? window.tr(key) : key;
}

// ---------------------------------------------------------------------------
// DOM references
// ---------------------------------------------------------------------------
const body = document.body;
const loader = $("#loader") as HTMLElement;
const loaderBar = $("#loader-bar") as HTMLElement;
const loaderPct = $("#loader-pct") as HTMLElement;
const loaderAlt = $("#loader-alt") as HTMLElement;
const canvas = $("#scene") as HTMLCanvasElement;
const chapters = $$<HTMLElement>(".chapter");
const railItems = $$<HTMLButtonElement>(".rail__item");
const hudAlt = $("#hud-alt") as HTMLElement;
const hudSpd = $("#hud-spd") as HTMLElement;
const hudTime = $("#hud-time") as HTMLElement;
const hudTimeCell = $("#hud-time-cell") as HTMLElement;
const hudPhase = $("#hud-phase") as HTMLElement;
const flashEl = $("#flash") as HTMLElement;
const streaksEl = $("#streaks") as HTMLElement;
const scrollHint = $("#scroll-hint") as HTMLElement;
const hotspotBtns = $$<HTMLButtonElement>(".hotspot");
const hotspotCard = $("#hotspot-card") as HTMLElement;
const hotspotTitle = $("#hotspot-card-title") as HTMLElement;
const hotspotText = $("#hotspot-card-text") as HTMLElement;
const hotspotClose = $("#hotspot-close") as HTMLButtonElement;
const soundBtn = $("#sound-toggle") as HTMLButtonElement;
const langTrigger = $("#lang-trigger") as HTMLButtonElement;
const langTriggerLabel = $("#lang-current") as HTMLElement;
const langList = $("#lang-menu-list") as HTMLElement;

// ---------------------------------------------------------------------------
// Loader
// ---------------------------------------------------------------------------
let loaderValue = 0;
function setLoader(pct: number) {
  loaderValue = clamp(pct, 0, 100);
  loaderBar.style.width = `${loaderValue}%`;
  loaderPct.textContent = `${Math.round(loaderValue)}%`;
  loaderAlt.textContent = String(Math.round((loaderValue / 100) * 4000)).padStart(4, "0");
}
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
async function animateLoader(from: number, to: number, ms: number) {
  const t0 = performance.now();
  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const k = clamp((now - t0) / ms, 0, 1);
      setLoader(from + (to - from) * (1 - Math.pow(1 - k, 2)));
      if (k < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}
function hideLoader(immediate = false) {
  if (immediate) {
    loader.style.display = "none";
    return;
  }
  setLoader(100);
  loader.classList.add("is-done");
  window.setTimeout(() => {
    loader.style.display = "none";
  }, 900);
}

// ---------------------------------------------------------------------------
// Booking / prices
// ---------------------------------------------------------------------------
const pad2 = (n: number) => String(n).padStart(2, "0");
function toISO(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function parseISO(s: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function isWeekend(s: string) {
  const d = parseISO(s);
  if (!d) return false;
  const day = d.getDay();
  return day === 0 || day === 6;
}
function money(n: number) {
  const v = formatNumber(n, lang);
  if (lang === "ru") return `${v} ₽`;
  if (lang === "zh") return `${v} 元`;
  return `${v} RUB`;
}
function surchargeFor(weight: number) {
  if (!weight || weight <= 80) return 0;
  if (weight > 120) return 5000;
  if (weight > 110) return 4000;
  if (weight > 100) return 3000;
  if (weight > 90) return 2000;
  return 1000;
}
function currentTotal() {
  const base = isWeekend(state.date) ? 13500 : 13000;
  return base + surchargeFor(state.weight);
}
function updatePriceUI() {
  const base = isWeekend(state.date) ? 13500 : 13000;
  const surcharge = surchargeFor(state.weight);
  const set = (id: string, text: string) => {
    const el = $(id);
    if (el) el.textContent = text;
  };
  set("#price-base", money(base));
  set("#price-surcharge", money(surcharge));
  set("#price-total", money(base + surcharge));
  updateSuccessSummary();
}
function formatDateLabel(s: string) {
  const d = parseISO(s);
  if (!d) return "—";
  const locale = lang === "ru" ? "ru-RU" : lang === "zh" ? "zh-CN" : "en-GB";
  try {
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(d);
  } catch {
    return s;
  }
}
function updateSuccessSummary() {
  const el = $("#booking-success-summary");
  if (!el) return;
  el.textContent = `${T("booking_field_airfield")}: ${state.airfield} · ${T("booking_field_date")}: ${formatDateLabel(state.date)} · ${T("price_total")}: ${money(currentTotal())}`;
}

function setAirfield(name: string, fromUser = true) {
  state.airfield = name;
  $$<HTMLButtonElement>("[data-airfield]").forEach((btn) => {
    const active = btn.dataset.airfield === name;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  if (fromUser) flight?.setAirfield(name);
  updateSuccessSummary();
}

function setLight(light: "day" | "sunset") {
  state.light = light;
  $$<HTMLButtonElement>("[data-light]").forEach((btn) => {
    const active = btn.dataset.light === light;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  flight?.setTimeOfDay(light);
}

// ---------------------------------------------------------------------------
// Certificates teaser
// ---------------------------------------------------------------------------
const FEATURED_CERTS = ["13", "62", "63"];
function renderCertCards() {
  const grid = $("#cert-mini-grid");
  if (!grid) return;
  grid.textContent = "";
  for (const id of FEATURED_CERTS) {
    const card = document.createElement("a");
    card.className = "cert-card";
    card.href = "certificates.html";
    const media = document.createElement("div");
    media.className = "cert-card__media";
    const img = document.createElement("img");
    img.src = `./img/cert-${id}.jpg`;
    img.alt = "";
    img.loading = "lazy";
    img.width = 760;
    img.height = 570;
    media.appendChild(img);
    const bodyEl = document.createElement("div");
    bodyEl.className = "cert-card__body";
    const price = document.createElement("span");
    price.className = "cert-card__price";
    price.textContent = T(`cert_${id}_price`);
    const title = document.createElement("h3");
    title.textContent = T(`cert_${id}_t`);
    const desc = document.createElement("p");
    desc.textContent = T(`cert_${id}_p`);
    const link = document.createElement("span");
    link.className = "cert-card__link";
    link.textContent = `${T("cert_cta")} →`;
    bodyEl.append(price, title, desc, link);
    card.append(media, bodyEl);
    grid.appendChild(card);
  }
}

// ---------------------------------------------------------------------------
// Language
// ---------------------------------------------------------------------------
function applyExtra() {
  $$<HTMLElement>("[data-t]").forEach((el) => {
    el.textContent = T(el.dataset.t!);
  });
  $$<HTMLInputElement>("[data-t-placeholder]").forEach((el) => {
    el.placeholder = T(el.dataset.tPlaceholder!);
  });
}
function syncLangUI() {
  langTriggerLabel.textContent = lang.toUpperCase();
  $$<HTMLButtonElement>(".lang__opt").forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-checked", active ? "true" : "false");
  });
  soundBtn.setAttribute("aria-label", T(state.soundOn ? "sound_off" : "sound_on"));
  soundBtn.title = T(state.soundOn ? "sound_off" : "sound_on");
  langTrigger.setAttribute("aria-label", T("lang_label"));
}
function setLanguage(next: Lang) {
  lang = next;
  window.setLang?.(lang);
  applyExtra();
  syncLangUI();
  renderCertCards();
  updatePriceUI();
  updateHudPhase(true);
  refreshHotspotCard();
  setAirfield(state.airfield, false);
}

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------
let tops: number[] = [];
function measureTops() {
  tops = chapters.map((c) => c.offsetTop);
}
function getTimeline() {
  const y = window.scrollY || window.pageYOffset;
  const vh = window.innerHeight;
  for (let i = 0; i < chapters.length - 1; i++) {
    if (y < tops[i + 1]) {
      const span = Math.max(1, tops[i + 1] - tops[i]);
      const u = clamp((y - tops[i]) / span, 0, 1);
      return { chapter: i, u, global: (i + u) / 4 };
    }
  }
  const u = clamp((y - tops[4]) / Math.max(1, vh * 0.45), 0, 1);
  return { chapter: 4, u, global: (4 + u) / 4 };
}
function scrollToChapter(i: number) {
  const top = tops[i] ?? i * window.innerHeight;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
let lastPhaseKey = "";
let hudCache = { alt: "", spd: "", time: "", phase: "", timeVisible: false };
function phaseKeyFor(chapter: number) {
  return `phase_${chapter + 1}`;
}
function updateHudPhase(force = false) {
  const key = phaseKeyFor(state.chapter);
  if (force || key !== lastPhaseKey) {
    lastPhaseKey = key;
    let text = T(key);
    if (state.chapter === 1 && window.innerHeight > 0) {
      /* keep generic phase label */
    }
    hudPhase.textContent = text;
    hudCache.phase = text;
  }
}
function hudMetrics(chapter: number, u: number) {
  switch (chapter) {
    case 0:
      return { alt: 0, spd: 0, time: null as number | null };
    case 1: {
      if (u < 0.3) {
        const t = u / 0.3;
        return { alt: 0, spd: Math.round(35 + t * 95), time: null };
      }
      const v = (u - 0.3) / 0.7;
      return { alt: Math.round(Math.pow(v, 1.12) * 3820), spd: Math.round(130 + v * 70), time: null };
    }
    case 2:
      return {
        alt: Math.round(3970 - (3970 - 1360) * Math.pow(u, 1.12)),
        spd: Math.round(80 + 115 * smoothstep(0, 0.35, u)),
        time: Math.max(0, Math.round(55 * (1 - u))),
      };
    case 3:
      return { alt: Math.round(1480 - (1480 - 275) * (smoothstep(0, 1, u) * 0.55 + u * 0.45)), spd: 38, time: null };
    default:
      return { alt: 0, spd: 0, time: null };
  }
}
function updateHud(chapter: number, u: number) {
  const m = hudMetrics(chapter, u);
  const alt = String(m.alt).padStart(4, "0");
  if (alt !== hudCache.alt) {
    hudCache.alt = alt;
    hudAlt.textContent = alt;
  }
  const spd = String(m.spd);
  if (spd !== hudCache.spd) {
    hudCache.spd = spd;
    hudSpd.textContent = spd;
  }
  const showTime = m.time !== null;
  if (showTime !== hudCache.timeVisible) {
    hudCache.timeVisible = showTime;
    hudTimeCell.classList.toggle("is-visible", showTime);
  }
  if (showTime) {
    const t = String(m.time).padStart(2, "0");
    if (t !== hudCache.time) {
      hudCache.time = t;
      hudTime.textContent = t;
    }
  }
}

// ---------------------------------------------------------------------------
// Hotspots
// ---------------------------------------------------------------------------
function positionHotspots(hotspots: HotspotProjection[]) {
  for (const btn of hotspotBtns) {
    const hs = hotspots.find((h) => h.key === btn.dataset.hotspot);
    if (!hs) continue;
    const on = hs.visible;
    btn.classList.toggle("is-visible", on);
    btn.style.transform = `translate3d(${hs.x.toFixed(1)}px, ${hs.y.toFixed(1)}px, 0)`;
    btn.tabIndex = on ? 0 : -1;
    btn.setAttribute("aria-hidden", on ? "false" : "true");
  }
  if (state.hotspot) {
    const hs = hotspots.find((h) => h.key === state.hotspot);
    if (!hs || !hs.visible) {
      closeHotspot();
    } else {
      const cw = 310;
      const chh = hotspotCard.offsetHeight || 170;
      const left = clamp(hs.x + 26, 12, window.innerWidth - cw - 12);
      const top = clamp(hs.y - chh * 0.4, 84, window.innerHeight - chh - 16);
      hotspotCard.style.left = `${left}px`;
      hotspotCard.style.top = `${top}px`;
    }
  }
}
function openHotspot(key: HotspotProjection["key"]) {
  state.hotspot = key;
  hotspotTitle.textContent = T(`hotspot_${key}_t`);
  hotspotText.textContent = T(`hotspot_${key}_p`);
  hotspotCard.hidden = false;
  hotspotCard.classList.add("is-open");
  hotspotBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.hotspot === key));
}
function closeHotspot() {
  state.hotspot = null;
  hotspotCard.hidden = true;
  hotspotCard.classList.remove("is-open");
  hotspotBtns.forEach((b) => b.classList.remove("is-active"));
}
function refreshHotspotCard() {
  if (!state.hotspot) return;
  hotspotTitle.textContent = T(`hotspot_${state.hotspot}_t`);
  hotspotText.textContent = T(`hotspot_${state.hotspot}_p`);
}

// ---------------------------------------------------------------------------
// WebGL fallback
// ---------------------------------------------------------------------------
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    return !!gl;
  } catch {
    return false;
  }
}
const params = new URLSearchParams(location.search);
const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fallback = !hasWebGL() || prefersReduced || params.get("no3d") === "1";

// ---------------------------------------------------------------------------
// Scene + loop
// ---------------------------------------------------------------------------
let flight: FlightScene | null = null;
const audio = new FlightAudio();
let lastActiveChapter = -1;
let flashLast = -1;
let streakLast = -1;
let chapterChangedAt = 0;

function updateChapterUI(chapter: number, u: number, nowSec = performance.now() / 1000) {
  if (chapter !== lastActiveChapter) {
    lastActiveChapter = chapter;
    chapterChangedAt = nowSec;
    state.chapter = chapter;
    body.dataset.chapter = String(chapter);
    chapters.forEach((c, i) => c.classList.toggle("is-current", i === chapter));
    railItems.forEach((b, i) => {
      const active = i === chapter;
      b.classList.toggle("is-active", active);
      if (active) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    updateHudPhase();
    if (chapter !== 0) closeHotspot();
  }
  // short soft flash on chapter change (hides the camera cut, then decays by time
  // so jumping straight to a chapter never leaves the screen washed out)
  const sinceChange = nowSec - chapterChangedAt;
  const flash = chapter === 0 ? 0 : 0.5 * Math.max(0, 1 - sinceChange / 0.5);
  if (Math.abs(flash - flashLast) > 0.004) {
    flashLast = flash;
    flashEl.style.opacity = flash.toFixed(3);
  }
  // freefall speed streaks
  let streaks = 0;
  if (chapter === 2) {
    streaks = smoothstep(0, 0.18, u) * (1 - smoothstep(0.86, 1, u)) * 0.85;
  }
  if (Math.abs(streaks - streakLast) > 0.01) {
    streakLast = streaks;
    streaksEl.style.opacity = streaks.toFixed(3);
    body.classList.toggle("is-freefall", streaks > 0.15);
  }
  // hide scroll hint
  const hideHint = chapter > 0 || window.scrollY > 40;
  scrollHint.classList.toggle("is-hidden", hideHint);
  // UI (HUD, rail) yields once the footer takes over the screen
  const footer = $(".outro");
  if (footer) {
    const footerIn = footer.getBoundingClientRect().top < window.innerHeight * 0.55;
    if (footerIn !== outroVisible) {
      outroVisible = footerIn;
      body.classList.toggle("is-outro", footerIn);
    }
  }
}
let outroVisible = false;

let qualityChecks = 0;
let fpsFrames = 0;
let fpsTime = 0;
let qualityLevel = 0;

function adaptQuality(dt: number) {
  if (!flight || params.get("quality")) return;
  fpsFrames++;
  fpsTime += dt;
  if (fpsFrames >= 150) {
    const fps = fpsFrames / fpsTime;
    fpsFrames = 0;
    fpsTime = 0;
    if (fps < 30 && qualityChecks < 2) {
      qualityChecks++;
      qualityLevel++;
      flight.setPixelRatio(qualityLevel === 1 ? 1.0 : 0.75);
    }
  }
}

async function boot() {
  // always prepare shared content + UI
  measureTops();
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add("in");
      }
    },
    { threshold: 0.12 },
  );
  chapters.forEach((c) => revealObserver.observe(c));
  window.setLang?.(lang);
  applyExtra();
  syncLangUI();
  renderCertCards();
  updatePriceUI();
  setupUI();
  window.addEventListener("resize", () => {
    measureTops();
    flight?.resize();
  });
  window.addEventListener("load", measureTops);
  if (document.fonts?.ready) document.fonts.ready.then(measureTops).catch(() => undefined);

  if (fallback) {
    body.classList.add("no-3d");
    hideLoader(true);
    setLoader(100);
    setupFallback();
    return;
  }

  setLoader(4);
  // draw the first loader frames before the blocking scene build
  await nextFrame();
  await animateLoader(4, 58, 520);
  await nextFrame();

  try {
    flight = new FlightScene(canvas);
  } catch (err) {
    console.warn("3D scene failed to start, switching to photo fallback", err);
    flight = null;
    body.classList.add("no-3d");
    hideLoader(true);
    setupFallback();
    return;
  }

  flight.setAirfield(state.airfield);
  flight.setTimeOfDay(state.light, true);
  await animateLoader(58, 100, 420);
  await nextFrame();
  hideLoader();
  body.classList.add("is-ready");

  let last = performance.now();
  let elapsed = 0;
  let frames = 0;
  // Camera progress lags scroll slightly and catches up smoothly; UI/HUD still
  // use the exact scroll value. Snap on chapter change to avoid cross-fading cuts.
  const flightTl = { chapter: 0, u: 0 };
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    elapsed += dt;
    frames++;
    if (!flight) return;

    const tl = getTimeline();
    if (flightTl.chapter !== tl.chapter) {
      flightTl.chapter = tl.chapter;
      flightTl.u = tl.u;
    } else {
      flightTl.u = damp(flightTl.u, tl.u, 9, dt);
      if (Math.abs(flightTl.u - tl.u) < 0.0002) flightTl.u = tl.u;
    }
    updateChapterUI(tl.chapter, tl.u, elapsed);
    flight.update({ chapter: flightTl.chapter, u: flightTl.u, pointer, time: elapsed, dt });
    flight.render();
    updateHud(tl.chapter, tl.u);
    positionHotspots(flight.hotspots);
    audio.update(flight.audioTargets(tl.chapter, tl.u));
    adaptQuality(dt);
  };
  requestAnimationFrame(loop);

  // Pause-heavy tabs: reset time base when returning
  document.addEventListener("visibilitychange", () => {
    last = performance.now();
  });
}

function setupFallback() {
  // expose the same UI controls without WebGL
  scrollHint.classList.add("is-hidden");
  const ro = new ResizeObserver(() => measureTops());
  ro.observe($("#main") as HTMLElement);
  window.addEventListener("scroll", () => {
    const tl = getTimeline();
    updateChapterUI(tl.chapter, tl.u);
  }, { passive: true });
  updateChapterUI(0, 0);
}

function setupUI() {
  // ---- language dropdown ----
  const setLangMenu = (open: boolean) => {
    langList.hidden = !open;
    langTrigger.setAttribute("aria-expanded", open ? "true" : "false");
  };
  langTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    setLangMenu(langList.hidden);
  });
  $$<HTMLButtonElement>(".lang__opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLanguage(btn.dataset.lang as Lang);
      setLangMenu(false);
      langTrigger.focus();
    });
  });
  document.addEventListener("click", (e) => {
    if (!(e.target as Element).closest("#lang-menu")) setLangMenu(false);
  });
  langTrigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && langList.hidden) {
      e.preventDefault();
      setLangMenu(true);
      $<HTMLButtonElement>(".lang__opt", langList)?.focus();
    }
  });
  langList.addEventListener("keydown", (e) => {
    const opts = $$<HTMLButtonElement>(".lang__opt", langList);
    const i = opts.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      setLangMenu(false);
      langTrigger.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      opts[(i + dir + opts.length) % opts.length].focus();
    }
  });

  // ---- scroll controls ----
  $$<HTMLButtonElement>("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => scrollToChapter(Number(btn.dataset.scrollTo)));
  });
  railItems.forEach((item) => {
    item.addEventListener("click", () => scrollToChapter(Number(item.dataset.goto)));
  });
  // smooth-scroll in-page anchors to chapters from the footer/header
  $$<HTMLAnchorElement>('a[href^="#ch-"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href")!.slice(1);
      const idx = chapters.findIndex((c) => c.id === id);
      if (idx >= 0) {
        e.preventDefault();
        scrollToChapter(idx);
      }
    });
  });

  // ---- airfield & light controls ----
  $$<HTMLButtonElement>("[data-airfield]").forEach((btn) => {
    btn.addEventListener("click", () => setAirfield(btn.dataset.airfield!));
  });
  $$<HTMLButtonElement>("[data-light]").forEach((btn) => {
    btn.addEventListener("click", () => setLight(btn.dataset.light as "day" | "sunset"));
  });

  // ---- pointer ----
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" && !touchDragging) return;
    if (body.classList.contains("no-3d")) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" && !(e.target as Element).closest("button, a, input, .glass")) {
      touchDragging = true;
    }
  }, { passive: true });
  window.addEventListener("pointerup", () => {
    touchDragging = false;
  }, { passive: true });
  window.addEventListener("pointercancel", () => {
    touchDragging = false;
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => {
    pointer.x = 0;
    pointer.y = 0;
  });

  // ---- hotspots ----
  hotspotBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const key = btn.dataset.hotspot as HotspotProjection["key"];
      if (state.hotspot === key) closeHotspot();
      else openHotspot(key);
    });
  });
  hotspotClose.addEventListener("click", closeHotspot);
  document.addEventListener("click", (e) => {
    if (state.hotspot && !(e.target as Element).closest("#hotspot-card, .hotspot")) closeHotspot();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeHotspot();
      setLangMenu(false);
    }
    // chapter hotkeys 1–5 when not typing
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement).isContentEditable) return;
    if (e.key >= "1" && e.key <= "5" && !body.classList.contains("no-3d")) {
      scrollToChapter(Number(e.key) - 1);
    }
  });

  // ---- booking ----
  const form = $("#booking-form") as HTMLFormElement;
  const dateInput = $("#field-date") as HTMLInputElement;
  const dateError = $("#date-error") as HTMLElement;
  const weightInput = $("#field-weight") as HTMLInputElement;
  const successPanel = $("#booking-success") as HTMLElement;
  const successTitle = $("#booking-success-title") as HTMLElement;
  const resetBtn = $("#booking-reset") as HTMLButtonElement;

  const minDate = new Date();
  dateInput.min = toISO(minDate);
  weightInput.value = "";

  $$<HTMLButtonElement>("[data-date-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = new Date();
      const preset = btn.dataset.datePreset;
      if (preset === "tomorrow") d.setDate(d.getDate() + 1);
      else if (preset === "weekend") d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
      dateInput.value = toISO(d);
      state.date = dateInput.value;
      dateError.hidden = true;
      dateInput.removeAttribute("aria-invalid");
      updatePriceUI();
    });
  });
  dateInput.addEventListener("change", () => {
    state.date = dateInput.value;
    if (state.date) {
      dateError.hidden = true;
      dateInput.removeAttribute("aria-invalid");
    }
    updatePriceUI();
  });
  weightInput.addEventListener("input", () => {
    const v = parseFloat(weightInput.value);
    state.weight = Number.isFinite(v) && v > 0 ? v : 80;
    updatePriceUI();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    state.date = dateInput.value;
    if (!state.date) {
      dateError.hidden = false;
      dateInput.setAttribute("aria-invalid", "true");
      dateInput.focus();
      return;
    }
    dateError.hidden = true;
    dateInput.removeAttribute("aria-invalid");
    updateSuccessSummary();
    form.hidden = true;
    successPanel.hidden = false;
    successTitle.focus();
  });
  resetBtn.addEventListener("click", () => {
    successPanel.hidden = true;
    form.hidden = false;
    dateInput.focus();
  });

  // ---- sound ----
  soundBtn.addEventListener("click", async () => {
    if (body.classList.contains("no-3d")) return;
    state.soundOn = !state.soundOn;
    await audio.setEnabled(state.soundOn);
    soundBtn.classList.toggle("is-on", state.soundOn);
    soundBtn.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
    syncLangUI();
  });

  window.addEventListener("scroll", () => {
    // rail + hint are also driven from the render loop, keep a light scroll handler for fallback-free UI
    if (!flight) return;
    scrollHint.classList.toggle("is-hidden", (window.scrollY || 0) > 40);
  }, { passive: true });
}

boot().catch((err) => {
  console.error(err);
  body.classList.add("no-3d");
  hideLoader(true);
  setupFallback();
});

window.__aeroclub3d = {
  get state() {
    return state;
  },
  get flight() {
    return flight;
  },
};
