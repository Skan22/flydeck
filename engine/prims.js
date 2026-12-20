// prims.js — parts for building a world. None of these is a "look": they are the verbs (scatter, instance,
// outline, flow, drift). What the world IS (which things, how they are arranged) comes from the topic.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// soft round sprite, so points read as dust or light instead of squares
let dotTex;
const dot = () => { if (dotTex) return dotTex;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff"); r.addColorStop(.5, "rgba(255,255,255,.8)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return dotTex = new THREE.CanvasTexture(c); };

/** sky/ground fill, one shadow-casting key light and a rim from behind. The colours set the time of day.
 *  Shadows show only with world.shadows and castShadow/receiveShadow on meshes; extent = half-width they cover. */
export function lights({ sky = 0xbfd4ff, ground = 0x1a1410, sun = 0xfff1dd, rim = 0x6f8cff, from = [18, 26, 12], intensity = 2.2, fill = .7, extent = 30 } = {}) {
  const group = new THREE.Group(), key = new THREE.DirectionalLight(sun, intensity), back = new THREE.DirectionalLight(rim, intensity * .45);
  key.position.set(...from); back.position.set(-from[0], from[1] * .5, -from[2]);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .04;
  Object.assign(key.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: .5, far: Math.hypot(...from) + extent * 2 });
  group.add(new THREE.HemisphereLight(sky, ground, fill), key, back);
  return { group, key, back };
}

/** lit ground following height(x,z), coloured per vertex by color(x,y,z). Stand objects on it with the same height(). */
export function terrain({ size = 140, seg = 160, height = () => 0, color = () => new THREE.Color(0x333333), roughness = .95 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = height(x, z), c = color(x, y, z); p.setY(i, y); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness }));
  mesh.receiveShadow = true; return mesh;
}

/** gradient sky dome. Keep horizon close to --paper (the fog colour) so the ground dissolves into it. */
export function sky({ top = 0x05080f, horizon = 0x24344a, radius = 400, falloff = .6 } = {}) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(top) }, horizon: { value: new THREE.Color(horizon) }, falloff: { value: falloff } },
    vertexShader: "varying float h; void main() { h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform vec3 top, horizon; uniform float falloff; varying float h; void main() { gl_FragColor = vec4(mix(horizon, top, pow(max(h, 0.), falloff)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }));
}

/** seeded random (mulberry32) so a world is identical on every load */
export const rng = seed => () => { seed |= 0; seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** smooth organic scalar field in [-1.2, 1.2], for heights / density */
export const noise2 = (x, z) => .5 * Math.sin(x * .31 + z * .17) + .35 * Math.sin(x * .11 - z * .27 + 1.7) + .25 * Math.sin((x + z) * .53 + .4) + .15 * Math.sin(x * 1.31 - z * .91);
export const clamp01 = v => Math.max(0, Math.min(1, v));

/** points [[x,z]] on a grid (hex or square) that satisfy keep(x,z). Use for any footprint: a map, a floor plan, a logo. */
export function gridPoints({ extent = 30, step = .9, hex = true, keep = () => true }) {
  const out = [], n = Math.ceil(extent / step);
  for (let q = -n; q <= n; q++) for (let r = -n; r <= n; r++) {
    const x = hex ? step * Math.sqrt(3) * (q + r / 2) : q * step, z = hex ? step * 1.5 * r : r * step;
    if (keep(x, z)) out.push([x, z]);
  }
  return out;
}
/** point-in-polygon, for keep() from an outline: keep: (x,z) => inside(poly, x, z) */
export function inside(poly, x, z) { let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }

/** InstancedMesh with a friendly setter: f.set(i, {x,y,z,sx,sy,sz,ry}, colorOrNull); call f.commit() after the loop */
export function instanced(geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler(), up = new THREE.Vector3(0, 1, 0);
  let colored = false;
  return { mesh,
    set(i, { x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ry = 0 } = {}, color) {
      q.setFromAxisAngle(up, ry); m.compose(p.set(x, y, z), q, s.set(sx, sy, sz)); mesh.setMatrixAt(i, m);
      if (color) { mesh.setColorAt(i, color); colored = true; } },
    commit() { mesh.instanceMatrix.needsUpdate = true; if (colored && mesh.instanceColor) mesh.instanceColor.needsUpdate = true; } };
}

/** a flat sheet of points (a "floor" of dots) */
export function lattice({ w = 60, d = 60, step = .9, y = 0, color = 0xffffff, size = .04, opacity = .4, cz = 0 } = {}) {
  const a = [];
  for (let x = -w / 2; x <= w / 2; x += step) for (let z = -d / 2; z <= d / 2; z += step) a.push(x, y, z + cz);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: dot(), transparent: true, opacity, depthWrite: false }));
}

/** wireframe "object" of a given kind: ico | box | ring | cone | cross | frustum. Line art reads as a diagram, not a prop: use it for overlays and abstract things, not as a physical object. */
export function gizmo(kind = "ico", size = 1, color = 0xffffff, opacity = .9) {
  const geo = { ico: () => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(size, 0)), box: () => new THREE.EdgesGeometry(new THREE.BoxGeometry(size * 1.6, size, size)),
    ring: () => new THREE.RingGeometry(size * .9, size, 64), cone: () => new THREE.EdgesGeometry(new THREE.ConeGeometry(size, size * 2.4, 5)),
    cross: () => { const g = new THREE.BufferGeometry(); g.setFromPoints([[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]].map(v => new THREE.Vector3(...v).multiplyScalar(size))); return g; },
    frustum: () => new THREE.EdgesGeometry(new THREE.CylinderGeometry(size * .3, size, size * 1.6, 4, 1, true)) }[kind]();
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  return kind === "ring" ? new THREE.LineLoop(geo, mat) : new THREE.LineSegments(geo, mat);
}

/** glowing point (core of a node). Pair with gizmo() for "wire body + lit core". */
export const core = (r = .3, color = 0xffffff) => new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshBasicMaterial({ color }));

/** a bezier arc between two points with sparks travelling along it. update(t, dt, strength) fades/animates it. */
export function arc(A, B, { lift = 2, color = 0xffffff, opacity = .35, sparks = 2, sparkSize = .12, speed = .1 } = {}) {
  const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), mid = a.clone().lerp(b, .5); mid.y += lift + a.distanceTo(b) * .2;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  const group = new THREE.Group(); group.add(line);
  const geo = new THREE.SphereGeometry(sparkSize, 10, 10), list = [];
  for (let i = 0; i < sparks; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.userData.t = Math.random(); m.userData.v = speed * (.8 + Math.random() * .6); group.add(m); list.push(m); }
  return { group, curve, update(t, dt, strength = 1) { line.material.opacity = opacity * strength;
    for (const s of list) { s.userData.t = (s.userData.t + s.userData.v * dt) % 1; curve.getPoint(s.userData.t, s.position); s.material.opacity = strength * Math.sin(s.userData.t * Math.PI); } } };
}

/** ambient drifting points inside a box [w,h,d] (dust, pollen, embers, snow, data). rise > 0 makes them climb and respawn. */
export function particles({ count = 800, box = [120, 40, 120], size = .06, color = 0xffffff, opacity = .3, rise = 0, at = [0, 0, 0] } = {}) {
  const pos = new Float32Array(count * 3), age = new Float32Array(count);
  const spawn = i => { pos[i * 3] = at[0] + (Math.random() - .5) * box[0]; pos[i * 3 + 1] = at[1] + Math.random() * box[1]; pos[i * 3 + 2] = at[2] + (Math.random() - .5) * box[2]; age[i] = Math.random(); };
  for (let i = 0; i < count; i++) spawn(i);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, map: dot(), transparent: true, opacity, depthWrite: false });
  const points = new THREE.Points(g, mat);
  return { points, material: mat, update(dt, strength = 1) { mat.opacity = opacity * strength;
    if (!rise || strength < .01) return;
    for (let i = 0; i < count; i++) { age[i] += dt * .12; pos[i * 3 + 1] += dt * rise * (.7 + i % 7 * .1); if (age[i] > 1) spawn(i); }
    g.attributes.position.needsUpdate = true; } };
}

/** expanding ground rings from a point (sonar, ripple, broadcast, impact) */
export function pulseRings({ at = [0, 0, 0], color = 0xffffff, count = 5, reach = 22, speed = .22 } = {}) {
  const geo = new THREE.RingGeometry(.96, 1, 96); geo.rotateX(-Math.PI / 2);
  const group = new THREE.Group(), rings = [];
  for (let i = 0; i < count; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })); m.position.set(at[0], .06, at[2]); m.userData.o = i / count; group.add(m); rings.push(m); }
  return { group, update(t, strength = 1) { for (const m of rings) { const k = (t * speed + m.userData.o) % 1, s = .5 + k * reach; m.scale.set(s, 1, s); m.material.opacity = (1 - k) * .55 * strength; } } };
}

/** load a .glb/.gltf (hero object from the real project: a device, a venue, a product). Returns the scene Group. */
export async function loadGLB(url) { const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  return new Promise((res, rej) => new GLTFLoader().load(url, g => res(g.scene), undefined, rej)); }

/** build a shot that orbits a point: dist/height/azimuth(deg) around target, with a sideways push (side) so the subject sits right */
export function shotAround(target, { dist = 12, h = 2, az = 0, roll = 0, fov = 38, side = 0, orbit = 0, s = {} } = {}) {
  const a = az * Math.PI / 180;
  return { p: [target[0] + Math.sin(a) * dist, target[1] + h, target[2] + Math.cos(a) * dist], t: target, roll, fov, side, orbit, s };
}
export { THREE, mergeGeometries };
