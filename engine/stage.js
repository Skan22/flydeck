// stage.js — the camera, the flights and the render loop. It draws NOTHING itself: the deck's world.js does.
//
// world.js contract (written fresh for every deck, from its topic):
//   export default {
//     fog: 0.012,                       // optional FogExp2 density (fog colour = --paper)
//     bloom: { strength, radius, threshold },   // optional UnrealBloom (use on dark worlds with emissive things)
//     env: 0.35,                        // optional soft image-based light on Standard/Physical materials (0–1)
//     shadows: true,                    // optional soft shadows (see lights() in prims.js)
//     exposure: 1,                      // optional tone-mapping exposure
//     build(ctx) {                      // ctx = { THREE, scene, camera, renderer, color(cssVar), css(cssVar), rng, reduced }
//       ...add meshes to ctx.scene...
//       return {
//         mood:  { heat: 0, … },        // any numeric knobs YOUR update() understands, with their resting values
//         shots: { name: { p:[x,y,z], t:[x,y,z], roll:0, fov:40, orbit:0, side:0, s:{ …mood overrides } } },
//         update({ t, dt, mood }) {},   // per frame; read mood.*, animate your objects
//       };
//     },
//   };
// Every slide names a shot with data-cam="name". The engine flies there (2.4 s) and tweens mood (1.8 s).
import * as THREE from "three";
import { gsap } from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rng } from "./prims.js";

export function createStage(canvas, world, { reduced = false } = {}) {
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const color = n => new THREE.Color(css(n));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = world.exposure ?? 1;
  if (world.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(color("--paper"), world.fog ?? .012);
  if (world.env) { const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = world.env; pmrem.dispose(); }
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 800);
  const built = world.build({ THREE, scene, camera, renderer, color, css, rng, reduced });
  const shots = built.shots, mood = { ...(built.mood || {}) };
  if (!shots.rest) shots.rest = Object.values(shots)[0];

  let composer = null;
  if (world.bloom) {
    // the composer draws off screen, where the canvas's antialiasing does not apply: ask for MSAA on its target
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(1024, 576), world.bloom.strength ?? .6, world.bloom.radius ?? .45, world.bloom.threshold ?? .3));
    composer.addPass(new OutputPass());
  }

  // current camera state, tweened between shots. `side` pushes the subject toward the right half of the frame.
  const cv = { x: 0, y: 40, z: 40, tx: 0, ty: 0, tz: 0, roll: 0, fov: 40, orbit: 0 };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", e => { ptr.tx = (e.clientX / innerWidth - .5) * 2; ptr.ty = (e.clientY / innerHeight - .5) * 2; });
  const resolve = sh => { // apply `side` once
    if (!sh.side) return sh;
    const f = new THREE.Vector3(sh.t[0] - sh.p[0], 0, sh.t[2] - sh.p[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
    return { ...sh, t: [sh.t[0] - r.x * sh.side, sh.t[1], sh.t[2] - r.z * sh.side], side: 0 };
  };
  for (const k in shots) shots[k] = resolve(shots[k]);

  let orbitA = 0;
  const syncFov = () => { camera.fov = cv.fov; camera.updateProjectionMatrix(); };
  function go(name, instant = false) {
    const sh = shots[name] || shots.rest; orbitA = 0;
    gsap.to(cv, { x: sh.p[0], y: sh.p[1], z: sh.p[2], tx: sh.t[0], ty: sh.t[1], tz: sh.t[2], roll: sh.roll ?? 0, fov: sh.fov ?? 40,
      orbit: reduced ? 0 : (sh.orbit ?? 0), duration: instant ? 0 : 2.4, ease: "power3.inOut", overwrite: true, onUpdate: syncFov });
    if (sh.s) gsap.to(mood, { ...sh.s, duration: instant ? 0 : 1.8, ease: "power2.inOut", overwrite: true });
  }

  const fwd = new THREE.Vector3(), clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .05), t = reduced ? 0 : clock.elapsedTime;
    orbitA += cv.orbit * dt;
    ptr.x += (ptr.tx - ptr.x) * .03; ptr.y += (ptr.ty - ptr.y) * .03;
    const dx = cv.x - cv.tx, dz = cv.z - cv.tz, co = Math.cos(orbitA), si = Math.sin(orbitA);
    camera.position.set(cv.tx + dx * co - dz * si + ptr.x * .8, cv.y + Math.sin(t * .25) * .4 - ptr.y * .5, cv.tz + dx * si + dz * co);
    camera.up.set(0, 1, 0); camera.lookAt(cv.tx, cv.ty, cv.tz);
    fwd.set(0, 0, -1).applyQuaternion(camera.quaternion); camera.rotateOnWorldAxis(fwd, THREE.MathUtils.degToRad(cv.roll));
    built.update?.({ t, dt, mood, camera });
    composer ? composer.render() : renderer.render(scene, camera);
  }
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); composer?.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener("resize", resize); resize();
  go("rest", true); frame();
  return { go, shots, mood, scene, camera };
}
