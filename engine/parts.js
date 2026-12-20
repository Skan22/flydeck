// parts.js — OPTIONAL reusable mechanics. Import it only if the deck needs them. These are the parts that are
// genuinely fiddly (3D transform maths, an in-slide WebGL graph, path+comet); they ship NO layout and NO look.
// Slide layouts are written per deck (see references/slide-recipes.md).
//
//  carousel   <div class="carousel"><div class="ring"><figure>…</figure>×N</div></div>   click: data-fx="step" data-to="i"
//             optional list <li data-step="i"> is lit with .on.  Size via CSS vars --car-w/--car-h on .carousel.
//  depth      <div class="depthstack"><figure>…</figure>×N</div>                          click: data-fx="depth" data-to="i"
//             optional <li data-dstep="i"> lit with .on.
//  at         <… data-at="k">                                                              click: data-fx="at" data-to="n"  → .on on every [data-at] with k ≤ n (diagram parts that appear in order)
//  lit        <… data-lit>…                                                               click: data-fx="lit" data-to="n"  → .on on the first n+1 [data-lit] of the slide
//  comet      <svg><path data-comet-path/><circle data-comet-dot r="7"/></svg>            draws the path on enter, then the dot circles it forever
//  graph3d    <div class="graph3d" data-graph="id"></div> + GRAPHS.id = spec              click: data-fx="graph" data-to="stage"
//             spec = { bloom?:{strength,radius,threshold}, nodes:{id:{p:[x,y,z],label,color,r}}, edges:[[from,to,color,stage,rate,lift]], cam?:{p,t,fov} }
//             optional captions <div class="graph-cap"><p>…</p>×(stages+1)</div>: the nth is shown at stage n.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { gsap, FX, PARTS, $$, D, RM } from "./deck.js";

const within = el => el.closest("section");

/* ── carousel ── */
const cars = new WeakMap();
function carState(sec) { const el = sec.querySelector(".carousel"); if (!el) return null; if (!cars.has(el)) cars.set(el, { el, a: 0, idx: -1 }); return cars.get(el); }
function carGeom(st) { const figs = $$(st.el, "figure"), n = figs.length || 1, w = figs[0]?.offsetWidth || 1040; return { figs, n, step: 360 / n, R: (w / 2) / Math.tan(Math.PI / n) + 80 }; }
const carApply = st => { const r = st.el.querySelector(".ring"); if (r) r.style.transform = `translateZ(${-carGeom(st).R}px) rotateY(${st.a}deg)`; };
function carGo(sec, i, instant) {
  const st = carState(sec); if (!st || (i === st.idx && !instant)) return;
  const dir = i > st.idx ? 1 : -1; st.idx = i;
  const { figs, n, step } = carGeom(st);
  gsap.to(st, { a: -i * step, duration: D(1.5, instant), ease: "power3.inOut", onUpdate: () => carApply(st) });
  if (!instant && !RM) gsap.timeline().to(st.el, { rotationZ: 2.6 * dir, rotationX: 3, scale: .93, duration: .7, ease: "power2.in" }).to(st.el, { rotationZ: 0, rotationX: 0, scale: 1, duration: .9, ease: "power3.out" });
  figs.forEach((f, k) => { const d = Math.min(Math.abs(k - i), n - Math.abs(k - i)); gsap.to(f, { opacity: d === 0 ? 1 : d === 1 ? .2 : 0, duration: D(.9, instant) }); f.classList.toggle("on", d === 0); });
  $$(sec, "[data-step]").forEach(li => li.classList.toggle("on", +li.dataset.step === i));
}
FX.step = { show(el, i) { carGo(within(el), +el.dataset.to, i); }, hide(el) { carGo(within(el), +el.dataset.to - 1); } };
PARTS.push({ selector: ".carousel", enter(el, sec) { const st = carState(sec), { figs, step, R } = carGeom(st);
  figs.forEach((f, k) => f.style.transform = `rotateY(${k * step}deg) translateZ(${R}px)`); st.idx = -1; carApply(st); carGo(sec, 0, true); } });

/* ── depth stack ── */
const deps = new WeakMap();
function depthGo(sec, i, instant) {
  const el = sec.querySelector(".depthstack"); if (!el) return; const prev = deps.get(el) ?? -1; if (i === prev && !instant) return; deps.set(el, i);
  const dir = i > prev ? 1 : -1;
  $$(el, "figure").forEach((f, k) => { const r = k - i;
    const to = r === 0 ? { x: 0, y: 0, z: 0, rotationY: -6, rotationX: 0, opacity: 1, zIndex: 10 }
      : r > 0 ? { x: 70 * r, y: -46 * r, z: -170 * r, rotationY: -6, rotationX: 0, opacity: r === 1 ? .6 : .3, zIndex: 10 - r }
      : { x: -160, y: 90, z: 320, rotationY: 8, rotationX: -6, opacity: 0, zIndex: 20 };
    gsap.to(f, { ...to, duration: D(1.3, instant), ease: "power3.inOut" }); f.classList.toggle("on", r === 0); });
  if (!instant && !RM) gsap.timeline().to(el, { rotationZ: -2.2 * dir, scale: .95, duration: .6, ease: "power2.in" }).to(el, { rotationZ: 0, scale: 1, duration: .8, ease: "power3.out" });
  $$(sec, "[data-dstep]").forEach(li => li.classList.toggle("on", +li.dataset.dstep === i));
}
FX.depth = { show(el, i) { depthGo(within(el), +el.dataset.to, i); }, hide(el) { depthGo(within(el), +el.dataset.to - 1); } };
PARTS.push({ selector: ".depthstack", enter(el, sec) { deps.delete(el); depthGo(sec, 0, true); } });

/* ── lit: highlight the first n+1 [data-lit] items (loops, step lists, layers) ── */
const lit = (sec, n) => $$(sec, "[data-lit]").forEach((el, i) => el.classList.toggle("on", i <= n));
FX.lit = { show(el) { lit(within(el), +el.dataset.to); }, hide(el) { lit(within(el), +el.dataset.to - 1); } };
PARTS.push({ selector: "[data-lit]", enter(el, sec) { if (el === sec.querySelector("[data-lit]")) lit(sec, 0); } });

/* ── at: any element with data-at="k" gets .on once the slide's click stage reaches k. Style .on/.off yourself.
      clicks: <span class="fragment" data-fx="at" data-to="n">. Use it for diagrams whose parts appear/light in a chosen order. ── */
const setAt = (sec, n) => $$(sec, "[data-at]").forEach(el => el.classList.toggle("on", +el.dataset.at <= n));
FX.at = { show(el) { setAt(within(el), +el.dataset.to); }, hide(el) { setAt(within(el), +el.dataset.to - 1); } };
PARTS.push({ selector: "[data-at]", enter(el, sec) { if (el === sec.querySelector("[data-at]")) setAt(sec, 0); } });

/* ── comet: draw a closed path, then a dot orbits it ── */
PARTS.push({ selector: "[data-comet-path]",
  enter(path, sec) { const L = path.getTotalLength(), dot = path.ownerSVGElement.querySelector("[data-comet-dot]");
    gsap.fromTo(path, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: D(2.4), ease: "power2.inOut", delay: RM ? 0 : .4 });
    if (dot && !RM) gsap.fromTo(dot, { opacity: 1 }, { motionPath: { path, align: path, alignOrigin: [.5, .5] }, duration: 7, ease: "none", repeat: -1 }); },
  leave(path) { const dot = path.ownerSVGElement.querySelector("[data-comet-dot]"); if (dot) gsap.killTweensOf(dot); } });

/* ── graph3d ── */
export const GRAPHS = {};
const graphs = new WeakMap();
function makeGraph(el, spec) {
  const W = () => el.clientWidth || 1920, H = () => el.clientHeight || 1080;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping;
  el.appendChild(renderer.domElement); Object.assign(renderer.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  const labels = document.createElement("div"); Object.assign(labels.style, { position: "absolute", inset: "0", pointerEvents: "none" }); el.appendChild(labels);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(spec.cam?.fov ?? 34, 1, .1, 100), cp = spec.cam?.p ?? [.3, 1.2, 21], ct = spec.cam?.t ?? [.3, .6, 0];
  const composer = spec.bloom ? new EffectComposer(renderer) : null;
  if (composer) { composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(1024, 576), spec.bloom.strength ?? .6, spec.bloom.radius ?? .45, spec.bloom.threshold ?? .3)); composer.addPass(new OutputPass()); }
  const P = id => new THREE.Vector3(...spec.nodes[id].p), objs = {}, tags = [];
  for (const [id, n] of Object.entries(spec.nodes)) {
    const g = new THREE.Group(), r = n.r || .26; g.position.copy(P(id));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ color: n.color })));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.9, 32, 16), new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: .1, depthWrite: false })));
    scene.add(g); objs[id] = g;
    if (n.label) { const t = document.createElement("div"); t.textContent = n.label; t.className = "g-label"; Object.assign(t.style, { position: "absolute", left: 0, top: 0, whiteSpace: "nowrap" }); labels.appendChild(t); tags.push({ id, t, r }); } }
  const pk = new THREE.SphereGeometry(.07, 12, 8);
  const edges = spec.edges.map(([a, b, color, st, rate = 1.5, lift = .3]) => {
    const A = P(a), B = P(b), mid = A.clone().lerp(B, .5); mid.y += lift; mid.z += lift * .4;
    const curve = new THREE.QuadraticBezierCurve3(A, mid, B), line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0 }));
    scene.add(line);
    const n = Math.max(1, Math.round(rate * 2.2)), packets = Array.from({ length: n }, (_, k) => { const m = new THREE.Mesh(pk, new THREE.MeshBasicMaterial({ color })); m.visible = false; scene.add(m); return { m, off: k / n }; });
    return { curve, line, packets, rate, st, on: 0 }; });
  const v = new THREE.Vector3(); let running = false, level = 0; const t0 = performance.now();
  const resize = () => { renderer.setSize(W(), H(), false); composer?.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); };
  function frame(now) { if (!running) return; const t = RM ? 0 : (now - t0) / 1000;
    cam.position.set(cp[0] + Math.sin(t * .12) * 2, cp[1] + Math.sin(t * .09) * .4, cp[2]); cam.lookAt(...ct);
    for (const e of edges) { e.on += (+(level >= e.st) - e.on) * .06; e.line.material.opacity = .08 + .5 * e.on;
      for (const p of e.packets) { p.m.visible = e.on > .5; if (p.m.visible) e.curve.getPoint((t * e.rate * .35 + p.off) % 1, p.m.position); } }
    for (const { id, t: tag, r } of tags) { v.copy(objs[id].position).project(cam); tag.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * W()}px,${(1 - v.y) / 2 * H() - (r * 90 + 22)}px)`; }
    composer ? composer.render() : renderer.render(scene, cam); requestAnimationFrame(frame); }
  addEventListener("resize", () => running && resize());
  return { start() { if (!running) { running = true; resize(); requestAnimationFrame(frame); } }, stop() { running = false; }, stage(n) { level = n; } };
}
function graphStage(sec, n) { const g = sec.querySelector(".graph3d"); const h = g && graphs.get(g); h?.stage(n);
  $$(sec, ".graph-cap p").forEach((p, i) => p.classList.toggle("on", i === n)); }
FX.graph = { show(el) { graphStage(within(el), +el.dataset.to); }, hide(el) { graphStage(within(el), +el.dataset.to - 1); } };
PARTS.push({ selector: ".graph3d",
  enter(el, sec) { if (!graphs.has(el)) graphs.set(el, makeGraph(el, GRAPHS[el.dataset.graph])); const h = graphs.get(el); h.stage(0); graphStage(sec, 0); h.start(); },
  leave(el) { graphs.get(el)?.stop(); } });
