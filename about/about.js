// The About section's hobbies: four spinning 3D objects, each opening its own skeuomorphic piece
// (Clicking = film reel, Doodling = sketchbook, Tinkering = pegboard, Grooving = hover reveal).
// The homepage is a Framer export that rebuilds its own DOM when it loads, so this section is not written into
// index.html. Instead it is built here and mounted into Framer's #about block (whose own content is hidden by
// about.css); if Framer re-renders and drops it, the same node is put back, so its listeners and canvases survive.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const root = document.createElement('div');
root.className = 'yga';
root.innerHTML = `<div class="intro">
    <div class="portrait"><img src="./framerusercontent.com/images/LRdf7KDK6LqRAmJIdZkwGmyJ7E.png" alt="Yuva Gharat"></div>
    <div class="copy">
      <p class="lead" style="margin:0">Hi again, I'm Yuva.</p>
      <p class="body">I care about design that outlives its context, and I take Sudoku far more seriously than any adult should.</p>
      <p class="body">I collect hobbies faster than I finish them. These are some of the <span class="nowrap">survivors.<svg class="squiggle" viewBox="140 110 620 530" width="128" height="109" aria-hidden="true">
  <defs>
    <linearGradient id="sq-fade" gradientUnits="userSpaceOnUse" x1="150" y1="0" x2="745" y2="0">
      <stop offset="0" stop-color="#0984e8" stop-opacity=".12"/>
      <stop offset=".45" stop-color="#0984e8" stop-opacity=".55"/>
      <stop offset="1" stop-color="#0984e8" stop-opacity=".8"/>
    </linearGradient>
    <filter id="sq-pencil" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="grain"/>
      <feDisplacementMap in="SourceGraphic" in2="grain" scale="7" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <g filter="url(#sq-pencil)">
    <path d="M155 133 C210 126 270 124 300 130 C360 150 430 210 440 280 C445 330 400 360 375 357 C335 355 320 320 335 285 C360 220 470 162 580 160 C660 160 735 230 738 330 C740 400 720 445 690 485 C650 540 620 580 578 617"/>
    <path class="head" d="M583 558 C580 580 578 600 576 618 C595 616 615 614 638 612"/>
  </g>
</svg></span></p>
    </div>
  </div>

  <div class="things">
    <button class="thing" type="button" data-kind="lens" aria-label="Clicking: photography"><span class="stage"></span><span class="label">Clicking<i>→</i></span></button>
    <button class="thing" type="button" data-kind="book" aria-label="Doodling: sketches"><span class="stage"></span><span class="label">Doodling<i>→</i></span></button>
    <button class="thing" type="button" data-kind="knot" aria-label="Tinkering: playground projects"><span class="stage"></span><span class="label">Tinkering<i>→</i></span></button>
    <button class="thing" type="button" data-kind="wave" aria-label="Grooving: I do Kathak, and recently started learning Hindustani classical music"><span class="stage"></span><span class="label">Grooving<i>→</i></span></button>
  </div>`;

function mount() {
  const host = document.getElementById('about');
  if (host && root.parentNode !== host) host.appendChild(root);
}
mount();
new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });

// ---- the 3D objects ----

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPIN = 0.2;                    // radians per second at rest (about 30 s a turn); the same for all objects
const IDLE = reduce ? 0.4 : 1;       // speed multiplier at rest
const FAST = reduce ? 2 : 11;        // speed multiplier while hovered (about the same hover speed as before)
const TILT = 0.32;                   // every object turns on the same tilted vertical axis
const FIT = 0.82;                    // every object is scaled to the same bounding-sphere radius

/* One material family for all three, tinted with the site's blue, so they read as a set. */
const surface = () => new THREE.MeshPhysicalMaterial({
  color: 0xa9c9f7, roughness: 0.32, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.25,
  sheen: 0.3, sheenColor: 0xdbe9ff, sheenRoughness: 0.6
});
const accent = () => new THREE.MeshPhysicalMaterial({
  color: 0x4a86e0, roughness: 0.35, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.3
});

/* Every object is one smooth tube of the same thickness traced along a curve, so all four share the
   same level of detail as the knot and read as one family. */
const TUBE = 0.15;
function tube(fn, segs = 400) {
  class C extends THREE.Curve { getPoint(t, out = new THREE.Vector3()) { return fn(t, out); } }
  return new THREE.TubeGeometry(new C(), segs, TUBE, 40, true);
}

// Clicking (photography): a six-petal ring, like a lens iris seen from the front.
function makeAperture() {
  const geo = tube((t, o) => {
    const a = t * Math.PI * 2, r = 0.62 + 0.16 * Math.cos(6 * a);
    return o.set(r * Math.cos(a), r * Math.sin(a), 0.12 * Math.sin(6 * a));
  });
  const m = new THREE.Mesh(geo, surface());
  m.rotation.y = -0.5;
  return { obj: m };
}

// Tinkering (playground): the trefoil torus knot.
function makeKnot() {
  return { obj: new THREE.Mesh(new THREE.TorusKnotGeometry(0.52, TUBE * 0.85, 400, 40, 2, 3), surface()), size: 0.86 };   // dense shape, so a touch smaller to match visually
}

// Grooving (dance & music): a coil that swells and narrows, like a sound wave doing a twirl.
function makeCoil() {
  const turns = 4.5;
  const C = class extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * Math.PI * 2 * turns, h = (t - 0.5) * 1.5, r = 0.18 + 0.4 * Math.sin(Math.PI * t); return o.set(r * Math.cos(a), h, r * Math.sin(a)); } };
  const curve = new C();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 500, TUBE * 0.85, 40, false), surface()));
  for (const t of [0, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(TUBE * 0.85, 32, 24), surface()); cap.position.copy(curve.getPoint(t)); g.add(cap); }
  return { obj: g };
}

// Doodling: one quick zig-zag pen scribble, traced from a hand-drawn sketch, with rounded pen ends.
function makeScribble() {
  const pts = [[40,135],[95,70],[122,112],[85,310],[300,40],[322,80],[225,520],[470,210],[492,250],[490,385],[680,330]]
    .map(([x, y], i) => new THREE.Vector3((x - 360) / 340, -(y - 290) / 340, 0.07 * Math.sin(i * 1.7)));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const r = TUBE * 1.05;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 600, r, 40, false), surface()));
  for (const t of [0, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), surface()); cap.position.copy(curve.getPoint(t)); g.add(cap); }
  return { obj: g };
}

const builders = { lens: makeAperture, knot: makeKnot, wave: makeCoil, book: makeScribble };

function fitToSphere(obj, size = 1) {
  const box = new THREE.Box3().setFromObject(obj), s = new THREE.Sphere();
  box.getBoundingSphere(s);
  const wrap = new THREE.Group();
  obj.position.sub(s.center);
  wrap.add(obj); wrap.scale.setScalar(FIT * size / s.radius);
  return wrap;
}

/* ---------- one small renderer per object, identical camera and light ---------- */
const items = [...root.querySelectorAll('.thing')].map(el => {
  const stage = el.querySelector('.stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(2, 3, 4); scene.add(key);
  const fill = new THREE.HemisphereLight(0xeaf3ff, 0x9ab8e8, 0.35); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 4.1);

  const built = builders[el.dataset.kind]();
  const tilt = new THREE.Group(); tilt.rotation.x = TILT;       // shared tilted axis
  const pivot = new THREE.Group(); tilt.add(pivot);             // spins on that axis
  pivot.add(fitToSphere(built.obj, built.size));
  scene.add(tilt);

  const rnd = () => Math.random() * Math.PI * 2;
  const it = { el, stage, renderer, scene, camera, tilt, pivot, tick: built.tick, speed: IDLE, target: IDLE, lift: 0, visible: true,
    phase: 0, wob: [rnd(), rnd(), 0.8 + Math.random() * 0.5, 0.6 + Math.random() * 0.5] };
  const on = () => { it.target = FAST; }, off = () => { it.target = IDLE; };
  el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
  el.addEventListener('focus', on); el.addEventListener('blur', off);
  return it;
});

function resize() {
  for (const it of items) {
    const w = it.stage.clientWidth, h = it.stage.clientHeight;
    it.renderer.setSize(w, h, false);
    it.camera.aspect = w / h; it.camera.updateProjectionMatrix();
  }
}
addEventListener('resize', resize); resize();
new ResizeObserver(resize).observe(root);   // also sizes the canvases once the section is mounted
window.__aboutThings = items;   // handy for poking at it in the console

const io = new IntersectionObserver(es => es.forEach(e => {
  const it = items.find(i => i.stage === e.target); if (it) it.visible = e.isIntersecting;
}), { rootMargin: '100px' });
items.forEach(it => io.observe(it.stage));

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1); last = now;
  const t = now / 1000;
  for (const it of items) {
    it.speed += (it.target - it.speed) * (1 - Math.exp(-dt * 4));      // ease into / out of the fast spin
    const boost = (it.speed - IDLE) / (FAST - IDLE);
    it.lift += ((it.target === FAST ? 1 : 0) - it.lift) * (1 - Math.exp(-dt * 6));
    it.phase += dt * SPIN * it.speed;                                   // one shared rate for everyone
    it.pivot.rotation.y = it.phase;
    // a little randomness: each object's axis wanders slowly on its own rhythm, scaled with the same speed
    it.pivot.rotation.x = 0.28 * Math.sin(it.phase * it.wob[2] + it.wob[0]);
    it.pivot.rotation.z = 0.22 * Math.sin(it.phase * it.wob[3] + it.wob[1]);
    if (!it.visible) continue;
    it.tilt.position.y = Math.sin(t * 0.9) * 0.04 + it.lift * 0.06;   // same gentle float for all
    it.tilt.scale.setScalar(1 + it.lift * 0.05);
    it.renderer.render(it.scene, it.camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- the four pieces; they look for their .thing buttons, so they load once the section exists ----
await import('./reel.js?v=1');
for (const f of ['sketchbook.js', 'pegboard.js', 'groove.js']) {
  await new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = new URL(f + (f === 'sketchbook.js' ? '?v=8' : '?v=1'), import.meta.url).href; s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  });
}
