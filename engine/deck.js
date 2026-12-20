// deck.js — reveal.js + GSAP runtime: entrances, clicks, HUD, per-slide hooks. Content-free.
//
// Extend it per deck instead of editing it:
//   FX.name      = { show(el, instant), hide(el) }   // a click effect:  <span class="fragment" data-fx="name">
//   SLIDES.key   = { enter(sec), leave(sec) }        // per-slide setup: <section data-k="key">
//   PARTS.push({ selector, enter(el, sec), leave(el, sec) })   // reusable component found inside any slide
import Reveal from "reveal.js";
import Notes from "reveal.js/plugin/notes/notes.esm.js";
import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(ScrambleTextPlugin, MotionPathPlugin);
gsap.ticker.lagSmoothing(0);

export const EASE = "expo.out";
export const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (RM) document.documentElement.classList.add("no-anim");
export const $$ = (root, sel) => Array.from(root.querySelectorAll(sel));
export const inFragment = el => !!el.closest(".fragment");
export const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const D = (d, instant) => (instant || RM) ? .01 : d;
export { gsap, Reveal };
export const FX = {}, SLIDES = {}, PARTS = [];

/* ── entrance vocabulary (reuse these; they are the deck's motion signature) ── */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·#";
export function scramble(el, delay = 0) {
  if (!el.dataset.text) el.dataset.text = el.textContent;
  gsap.to(el, { duration: D(.9), delay, ease: "none", scrambleText: { text: el.dataset.text, chars: GLYPHS, speed: .7, revealDelay: .15 } });
}
export function countUp(el, instant) {
  const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), sep = el.hasAttribute("data-sep"), s = { v: 0 };
  const fmt = v => sep ? Math.round(v).toLocaleString(document.documentElement.lang || "en") : v.toFixed(dec);
  gsap.to(s, { v: to, duration: D(1.6, instant), ease: "power3.out", onUpdate: () => el.textContent = fmt(s.v) });
}
export function growBars(root, instant, delay = .15) { $$(root, "[data-bar]").forEach((el, i) =>
  gsap.fromTo(el, { width: "0%" }, { width: el.dataset.w + "%", duration: D(1.3, instant), delay: (instant || RM) ? 0 : delay + i * .12, ease: "power3.out" })); }
export function drawPaths(root) { $$(root, "[data-draw]").forEach(p => { const L = p.getTotalLength();
  gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: D(2.2), delay: RM ? 0 : .5, ease: "power2.inOut" }); }); }

function entrance(sec) {
  if (sec.hasAttribute("data-static")) return;
  gsap.fromTo($$(sec, ".mask > span"), { yPercent: 105 }, { yPercent: 0, duration: D(1), ease: EASE, stagger: RM ? 0 : .09, delay: RM ? 0 : .1, overwrite: true });
  const disp = $$(sec, ".display[data-in]");
  disp.length && gsap.fromTo(disp, { opacity: 1, clipPath: "inset(0 0 100% 0)", y: 36 }, { clipPath: "inset(0 0 -10% 0)", y: 0, duration: D(1), ease: EASE, delay: RM ? 0 : .12, overwrite: true });
  const rest = $$(sec, "[data-in]").filter(el => !inFragment(el) && !el.classList.contains("display"));
  rest.length && gsap.fromTo(rest, { opacity: 0, y: 30, filter: "blur(8px)" },
    { opacity: 1, y: 0, filter: "blur(0px)", duration: D(.9), ease: "power3.out", stagger: RM ? 0 : .07, delay: RM ? 0 : .18, overwrite: true, clearProps: "filter" });
  $$(sec, "[data-scramble]").forEach((el, i) => scramble(el, RM ? 0 : .1 + i * .1));
  $$(sec, "[data-count]").filter(el => !inFragment(el)).forEach(el => countUp(el));
  $$(sec, "[data-bar]").filter(el => !inFragment(el)).forEach((el, i) =>
    gsap.fromTo(el, { width: "0%" }, { width: el.dataset.w + "%", duration: D(1.3), delay: RM ? 0 : .4 + i * .1, ease: "power3.out" }));
  drawPaths(sec);
}
function rearm(sec) { // the slide we left plays its entrance again next time
  if (sec.hasAttribute("data-static")) return;
  gsap.set($$(sec, "[data-in]"), { opacity: 0 }); gsap.set($$(sec, ".mask > span"), { yPercent: 105 });
}

/* ── clicks ── */
function fragShow(el, instant = false) { FX[el.dataset.fx]?.show?.(el, instant); $$(el, "[data-count]").forEach(c => countUp(c, instant)); growBars(el, instant); }
function fragHide(el) { FX[el.dataset.fx]?.hide?.(el); }

/* ── HUD: .rail span[data-ch], .section, .count live inside .hud (markup written per deck) ── */
function hud(sec) {
  const ch = +(sec.dataset.ch || 0), root = document.querySelector(".hud");
  root.classList.toggle("hide-rail", ch === 0);
  $$(root, ".rail span").forEach(s => s.classList.toggle("on", +s.dataset.ch === ch));
  const label = root.querySelector(".section"); if (label) label.textContent = sec.dataset.section || "";
  const count = root.querySelector(".count"), main = $$(document, ".reveal .slides > section:not([data-appendix])"), pad = n => String(n).padStart(2, "0");
  if (count) count.innerHTML = sec.hasAttribute("data-appendix") ? "<b>+</b> · " + (root.dataset.backup || "backup") : (i => i > 0 ? `<b>${pad(i + 1)}</b> / ${pad(main.length)}` : "")(main.indexOf(sec));
}
/* only the current slide's videos play; data-autoplay videos restart from 0 when their slide opens */
function videos(sec) { $$(document, ".reveal .slides video").forEach(v => {
  if (!sec.contains(v)) return v.pause();
  if (v.hasAttribute("data-autoplay")) { v.currentTime = 0; v.play().catch(() => {}); } }); }

export function startDeck({ stage, options = {} }) {
  let prev = null;
  function enter(sec) {
    if (prev && prev !== sec) { rearm(prev); SLIDES[prev.dataset.k]?.leave?.(prev); PARTS.forEach(p => $$(prev, p.selector).forEach(el => p.leave?.(el, prev))); }
    prev = sec;
    stage.go(sec.dataset.cam || "rest");
    document.body.classList.toggle("calm", sec.hasAttribute("data-calm"));
    document.body.classList.toggle("calm-strong", sec.dataset.calm === "strong");
    hud(sec); videos(sec);
    SLIDES[sec.dataset.k]?.enter?.(sec);
    PARTS.forEach(p => $$(sec, p.selector).forEach(el => p.enter?.(el, sec)));
    entrance(sec);
    $$(sec, ".fragment.visible").forEach(f => fragShow(f, true)); // arriving backwards: replay shown clicks instantly
  }
  Reveal.initialize({ width: 1920, height: 1080, margin: 0, minScale: .05, maxScale: 4, controls: false, progress: false, hash: true, center: false,
    slideNumber: false, transition: "fade", transitionSpeed: "fast", backgroundTransition: "none", viewDistance: 3, plugins: [Notes], pdfSeparateFragments: false, ...options })
    .then(() => { PARTS.forEach(p => p.init?.()); const cur = Reveal.getCurrentSlide(); if (cur) enter(cur); else console.warn("deck.html has no <section> slides yet"); });
  Reveal.on("slidechanged", e => enter(e.currentSlide));
  Reveal.on("fragmentshown", e => e.fragments.forEach(f => fragShow(f)));
  Reveal.on("fragmenthidden", e => e.fragments.forEach(f => fragHide(f)));
  window.deck = Reveal;
  return Reveal;
}
