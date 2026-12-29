// "Clicking": a roll of film. Scrolling or dragging pulls the strip out of a 3D canister (which turns
// as the film unwinds); the strip runs off the right edge and the photos slide along it.
// Click anywhere outside the reel, or press Esc, to put it away.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const PHOTOS = [["p01",1100,1100], ["p02",1100,1100], ["p03",1100,737], ["p04",1100,737], ["p05",1100,795], ["p06",1100,825], ["p07",1100,756], ["p08",1100,737], ["p09",1100,769], ["p10",1100,674], ["p11",1100,698], ["p12",1100,758], ["p13",1100,759], ["p14",1100,737], ["p15",1100,832], ["p16",1100,789], ["p17",1100,737], ["p18",1100,481], ["p19",763,1100], ["p20",1100,1100], ["p21",1100,796], ["p22",1100,737], ["p23",737,1100], ["p24",1100,759], ["p26",1100,737], ["p27",1100,1100], ["p28",1100,1097], ["p29",1100,685], ["p31",1100,737], ["p32",1100,741], ["p34",734,1100], ["p35",1100,737], ["p36",1100,640], ["p37",1100,1100], ["p39",804,1100], ["p40",1100,737], ["p41",1100,577], ["p43",1100,722], ["p44",1100,736], ["p45",857,1100], ["p46",1100,556]];

/* ---------- DOM ---------- */
const reel = document.createElement('div');
reel.className = 'reel'; reel.setAttribute('data-lenis-prevent', ''); reel.setAttribute('role', 'dialog'); reel.setAttribute('aria-modal', 'true');
reel.setAttribute('aria-label', 'Clicking: a roll of photos. Scroll or use the arrow keys to wind through it, Escape to close.');
reel.tabIndex = -1;
reel.innerHTML = `
  <div class="reel__shadow"><div class="reel__strip"><div class="reel__holes"></div><div class="reel__film"></div><div class="reel__progress"><i></i></div><div class="reel__hint">Scroll or drag to wind the film</div></div></div>
  <div class="reel__can" aria-hidden="true"></div>`;
document.body.appendChild(reel);
const $ = s => reel.querySelector(s);
const holes = $('.reel__holes'); const shadow = $('.reel__shadow'), strip = $('.reel__strip'), film = $('.reel__film'), canBox = $('.reel__can'),
      hint = $('.reel__hint'), prog = $('.reel__progress'), bar = $('.reel__progress i');

/* ---------- a tiny seeded random so the "organic" layout is the same every visit ---------- */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- 3D canister in the same blue-tinted finish as the About objects ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
canBox.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(-3, 3, 4); scene.add(key);
const rim = new THREE.DirectionalLight(0xcfe0ff, 0.6); rim.position.set(4, 1, -2); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xeaf3ff, 0x9ab8e8, 0.35));
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50); camera.position.set(0, 0.35, 10); camera.lookAt(0, 0, 0);

function labelTexture() {   // white paper wrap with a blue panel and level (0°) black type, like a classic film can
  // canvas proportions match the label's real width (circumference) and height, so type isn't stretched
  const W = 2048, H = 1660;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#f8fafd'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(40,70,120,${Math.random() * 0.03})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }   // paper grain
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const x0 of [0, 1024]) {
    const px = x0 + 420, pw = 520, tx = px + 44;                               // text sits on a left margin inside the panel
    g.fillStyle = '#b4cdf3'; g.fillRect(px, 0, pw, H);                         // blue panel, no rules
    g.fillStyle = '#11141a'; g.font = '600 92px "Space Grotesk", system-ui, sans-serif';
    g.fillText(LABEL[0], tx, H * 0.79);   // near the bottom, clear of the cap
    g.fillStyle = 'rgba(17,20,26,.78)'; g.font = '400 27px "Space Grotesk", system-ui, sans-serif';
    g.fillText(LABEL[1], tx, H * 0.79 + 60); g.fillText(LABEL[2], tx, H * 0.79 + 96);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const LABEL = ['Clicking', 'Strangers, strange little creatures', '& friends in making'];
const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: labelTexture(), roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35 });
document.fonts && document.fonts.ready.then(() => { bodyMat.map = labelTexture(); bodyMat.needsUpdate = true; });   // redraw once the brand font is in
const metal = new THREE.MeshPhysicalMaterial({ color: 0x1f232b, metalness: 0.15, roughness: 0.78, side: THREE.DoubleSide });   // matte black end caps
const darkMetal = new THREE.MeshPhysicalMaterial({ color: 0x181b21, metalness: 0.1, roughness: 0.8 });
function ridged(r, h, n) {   // knurled edge so the turn is easy to see
  const geo = new THREE.CylinderGeometry(r, r, h, n * 2, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    if (d < r * 0.98) continue;
    // pick the ridge by which segment the vertex sits on, so the two copies of the seam vertex always
    // agree (an angle test could put them on different sides and open a crack)
    const S = n * 2, j = Math.round(((Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2 / S)) % S;
    const k = j % 2 ? 0.97 : 1.03;
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  geo.computeVertexNormals(); return geo;
}
function capGeo(r) {         // a pressed metal end cap: flat face, rounded lip, a step down onto the body
  const pr = [[0, 0.11], [r * 0.9, 0.11], [r * 1.0, 0.09], [r * 1.06, 0.05], [r * 1.07, 0.0], [r * 1.06, -0.04], [r * 1.02, -0.08], [r * 1.015, -0.14], [r * 0.9, -0.14]];   // skirt overlaps the body so no seam shows
  return new THREE.LatheGeometry(pr.map(([x, y]) => new THREE.Vector2(x, y)), 96);
}
const canister = new THREE.Group();
const BODY_H = 2.0, R = 0.42;
const spin = new THREE.Group(); canister.add(spin);              // label + spool turn; the shell and slot stay put
spin.add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, BODY_H + 0.14, 128, 1, false), bodyMat));
const capT = new THREE.Mesh(capGeo(R), metal); capT.position.y = BODY_H / 2 + 0.06; canister.add(capT);
const capB = new THREE.Mesh(capGeo(R), metal); capB.rotation.x = Math.PI; capB.position.y = -BODY_H / 2 - 0.06; canister.add(capB);
const knob = new THREE.Mesh(ridged(R * 0.34, 0.2, 22), darkMetal); knob.position.y = BODY_H / 2 + 0.27; spin.add(knob);
const knobTop = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.24, 0.05, 32), metal); knobTop.position.y = BODY_H / 2 + 0.39; spin.add(knobTop);
scene.add(canister);
const UNIT_H = BODY_H + 0.12 + 0.44;
const START_TURN = 1.55;  // radians: the blue panel and its text face you before any scrolling

/* ---------- layout ---------- */
const frames = PHOTOS.map(([f, w, h]) => ({ f, ar: w / h }));
let G = {}, F = 0, target = 0;

function geometry() {
  const W = innerWidth, Hh = innerHeight, phone = W < 600;
  const margin = phone ? 12 : Math.max(24, W * 0.035);
  const H = Math.round(Math.min(Hh * (phone ? 0.56 : 0.76), phone ? W * 1.15 : 820));
  const canPxH = Math.round(H * 1.12), unit = canPxH / UNIT_H, canPxW = Math.round(R * 2 * 1.24 * unit + 16);   // room for the caps' lip on both sides
  const canX = Math.round(margin), canY = Math.round((Hh - canPxH) / 2);
  const stripY = Math.round((Hh - H) / 2 + unit * 0.1), stripX = Math.round(canX + canPxW / 2);
  const canRight = canX + canPxW;
  // the film starts as a short leader next to the canister; pulling it moves the end (cut-out and all)
  // right and off the screen, and the photos follow it out. The strip is never stopped at the edge.
  const rMin = canRight + Math.round(H * 1.0), rMax = W + Math.round(H * 1.2);

  // organic two-row layout: landscapes go top / bottom in two loose lanes with their own rhythm;
  // portraits stand tall across both lanes. Sizes, gaps and vertical nudges vary a little.
  seed = 7;
  const P = Math.round(H * 0.115), C = H - P * 2, gapBase = H * 0.06;   // leave room for the sprocket holes
  const lane = [0, 0];                      // cursor for each lane, measured leftwards from the film's front
  let next = 0;
  for (const fr of frames) {
    if (fr.ar < 0.9) {                        // portrait: spans both lanes
      fr.h = Math.round(C * (0.8 + rnd() * 0.12)); fr.w = Math.round(fr.h * fr.ar);
      const x = Math.max(lane[0], lane[1]) + gapBase * (0.3 + rnd() * 0.6);
      fr.x = Math.round(x); fr.y = Math.round(P + (C - fr.h) * (0.25 + rnd() * 0.5));
      lane[0] = lane[1] = x + fr.w + gapBase * (0.9 + rnd() * 0.8);
    } else {
      const l = lane[0] <= lane[1] ? 0 : 1;   // fill whichever lane is shorter, so both rows keep pace
      fr.h = Math.round(C * (0.36 + rnd() * 0.1)); fr.w = Math.round(fr.h * fr.ar);
      fr.x = Math.round(lane[l] + gapBase * rnd() * 0.5);
      const slack = C / 2 - fr.h;
      fr.y = Math.round(l === 0 ? P + Math.max(0, slack) * rnd() * 0.8 : H - P - fr.h - Math.max(0, slack) * rnd() * 0.8);
      lane[l] = fr.x + fr.w + gapBase * (0.9 + rnd() * 1.1);
    }
  }
  const total = Math.max(lane[0], lane[1]);
  const lead = Math.round(H * 1.15);         // blank leader before the first photo, so the start looks like a fresh roll
  const unroll = rMax - rMin;
  const fMax = unroll + Math.max(0, total + lead - (rMax - canRight - H * 0.08));   // until the last photo is out of the canister
  G = { W, Hh, H, unit, canPxW, canPxH, canX, canY, stripX, stripY, canRight, rMin, rMax, lead, total, unroll, fMax, phone };

  Object.assign(canBox.style, { left: canX + 'px', top: canY + 'px', width: canPxW + 'px', height: canPxH + 'px' });
  renderer.setSize(canPxW, canPxH, false);
  const hw = canPxW / unit / 2, hh = canPxH / unit / 2;
  Object.assign(camera, { left: -hw, right: hw, top: hh, bottom: -hh }); camera.updateProjectionMatrix();
  canister.position.y = -0.1; canister.rotation.y = -0.35;
  Object.assign(shadow.style, { left: stripX + 'px', top: stripY + 'px' });
  strip.style.height = H + 'px';
  prog.style.left = (canRight - stripX + 18) + 'px';
  for (const fr of frames) if (fr.el) place(fr);
  // inside the film, in its bottom-right corner, just above the lower row of sprocket holes
  Object.assign(hint.style, { left: 'auto', top: 'auto', right: Math.round(H * 0.06) + 'px', bottom: Math.round(H * 0.035 + H * 0.05 + H * 0.03) + 'px' });
  F = target = Math.min(F, fMax); G.dirty = true; holesTile();
}
function place(fr) { Object.assign(fr.el.style, { left: -(fr.x + fr.w) + 'px', top: fr.y + 'px', width: fr.w + 'px', height: fr.h + 'px' }); }

function holesTile() {
  const H = G.H, hh = Math.round(H * 0.05), hw = Math.round(hh * 0.72), pitch = Math.round(hh * 1.45), m = Math.round(H * 0.035);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${pitch}' height='${hh}'><rect x='${(pitch - hw) / 2}' y='0' width='${hw}' height='${hh}' rx='${hw * 0.28}' fill='%23dfe7f3'/><rect x='${(pitch - hw) / 2}' y='0' width='${hw}' height='${hh * 0.25}' rx='${hw * 0.28}' fill='%23cfd9e8'/></svg>`;
  const url = `url("data:image/svg+xml;utf8,${svg}")`;
  Object.assign(holes.style, { backgroundImage: `${url}, ${url}`, backgroundRepeat: 'repeat-x, repeat-x',
    backgroundSize: `${pitch}px ${hh}px, ${pitch}px ${hh}px`, backgroundPositionY: `${m}px, ${H - m - hh}px` });
}
// the leader: full height for a short stretch, an S-curve down to a lower top edge, rounded end
function leaderPath(len) {
  const H = G.H, L = Math.round(H * 0.95), r = Math.min(16, H * 0.04), d = Math.round(H * 0.34);
  const a = len - L, b = a + L * 0.32;
  return `M0 0 H${a} Q${a + L * 0.1} 0 ${a + L * 0.14} ${d * 0.45} Q${a + L * 0.19} ${d} ${b} ${d} H${len - r} Q${len} ${d} ${len} ${d + r} V${H - r} Q${len} ${H} ${len - r} ${H} H0 Z`;
}
let lastLen = -1;
function render() {
  const { stripX, rMin, rMax, lead, W, unit } = G; if (G.dirty) { lastLen = -1; G.dirty = false; }
  const right = Math.min(rMax, rMin + F);
  const len = Math.round(right - stripX);
  if (len !== lastLen) { strip.style.width = len + 'px'; strip.style.clipPath = `path('${leaderPath(len)}')`; prog.style.width = Math.max(0, Math.min(len, W - stripX) - (G.canRight - stripX) - 36) + 'px'; lastLen = len; }
  const pull = F - (right - rMin);
  const origin = len - lead + pull;                  // the film's front, in strip coordinates
  film.style.transform = `translate3d(${origin}px,0,0)`;
  holes.style.backgroundPositionX = `${origin}px, ${origin}px`;   // the perforations travel with the film
  for (const fr of frames) {
    const sx = stripX + origin - fr.x - fr.w;
    if (!fr.el && sx < W + 500 && sx + fr.w > -500) {
      const img = new Image(); img.className = 'reel__frame'; img.alt = ''; img.decoding = 'async'; img.draggable = false;
      img.src = 'about/photos/' + fr.f + '.jpg'; fr.el = img; place(fr); film.appendChild(img);
    }
  }
  bar.style.transform = `scaleX(${G.fMax ? F / G.fMax : 0})`;
  spin.rotation.y = START_TURN - (F + rollX) / (R * unit);   // turns with the film coming off, and as it rolls away             // the canister turns exactly as much film as has come off it
  renderer.render(scene, camera);
}

/* ---------- motion: input moves a target, the film eases after it ---------- */
let raf = 0, open = false;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Putting the reel away: the canister rolls off the right edge of the screen while the film winds back
// into it, in one smooth motion, then the overlay goes. Scrolling past the end,
// clicking outside, and Esc all do this.
let phase = 'idle', t0 = 0, F0 = 0, rollX = 0, overscroll = 0, overT = 0;
const OVERSCROLL = 160;            // px of extra scroll past the end that triggers it
const easeInOut = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const easeIn = k => k * k;          // gentle start, picks up speed as it rolls away
function putAway() {
  if (phase !== 'idle') return;
  if (reduce) { close(); return; }
  phase = 'leave'; t0 = performance.now(); F0 = F; target = F;
  shadow.style.transition = 'none';                       // the strip must move in lock-step with the canister
  hint.classList.add('is-gone');
}
function tick(now = performance.now()) {
  if (phase === 'leave') {
    // one motion: the film winds in while the canister rolls off the right edge, both easing together
    const dur = Math.min(1800, Math.max(1100, 800 + F0 * 0.08));
    const k = Math.min(1, (now - t0) / dur), dist = G.W - G.canX + 60;
    F = target = F0 * (1 - easeInOut(k));
    rollX = dist * easeIn(k);
    canBox.style.transform = shadow.style.transform = `translateX(${rollX}px)`;
    reel.style.backgroundColor = `rgba(250,252,255,${0.38 * (1 - k)})`;
    if (k >= 1) { F = target = 0; render(); close(); return; }
  } else {
    const d = target - F;
    F = Math.abs(d) < 0.3 || reduce ? target : F + d * 0.14;
  }
  render();
  raf = open ? requestAnimationFrame(tick) : 0;
}
function push(dx) {
  if (phase !== 'idle') return;
  hint.classList.add('is-gone');
  const atEnd = target >= G.fMax - 0.5 && F >= G.fMax - 8;
  if (atEnd && dx > 0) {
    const now = performance.now();
    if (now - overT > 600) overscroll = 0;                // only a continuous push past the end counts
    overT = now; overscroll += dx;
    if (overscroll > OVERSCROLL) { overscroll = 0; putAway(); }
    return;
  }
  overscroll = 0;
  target = Math.max(0, Math.min(G.fMax, target + dx));
}

reel.addEventListener('wheel', e => {
  e.preventDefault();
  push((Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 32 : 1));
}, { passive: false });

// drag anywhere to pull the film; a click (no drag) outside the reel puts it away
const onReel = el => el.closest('.reel__shadow, .reel__can');
let down = null, lx = 0, ly = 0, vel = 0, lt = 0, moved = 0;
reel.addEventListener('pointerdown', e => {
  try { reel.setPointerCapture(e.pointerId); } catch (_) {}
  down = { id: e.pointerId, target: e.target };
  lx = e.clientX; ly = e.clientY; vel = 0; lt = performance.now(); moved = 0;
});
reel.addEventListener('pointermove', e => {
  if (!down || e.pointerId !== down.id) return;
  const dx = e.clientX - lx, dy = e.clientY - ly, now = performance.now();
  moved += Math.abs(dx) + Math.abs(dy);
  if (moved < 4) return;
  reel.classList.add('is-grabbing');
  const d = Math.abs(dx) >= Math.abs(dy) ? dx : -dy;
  push(d); F = target;
  vel = d / Math.max(1, now - lt); lx = e.clientX; ly = e.clientY; lt = now;
});
const up = e => {
  if (!down || e.pointerId !== down.id) return;
  const wasClick = moved < 4, startedOnReel = onReel(down.target);
  down = null; reel.classList.remove('is-grabbing');
  if (wasClick) { if (!startedOnReel) putAway(); return; }
  if (performance.now() - lt < 80) push(Math.max(-2.5, Math.min(2.5, vel)) * 220);    // a flick keeps it rolling
};
reel.addEventListener('pointerup', up); reel.addEventListener('pointercancel', up);

addEventListener('keydown', e => {
  if (!open) return;
  const step = G.H * 0.5;
  if (e.key === 'Escape') putAway();
  else if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) push(step);
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) push(-step);
  else if (e.key === 'Home') push(-1e9); else if (e.key === 'End') push(1e9);
  else if (e.key === 'Tab') { /* nothing else to focus */ }
  else return;
  e.preventDefault();
});
addEventListener('resize', () => { if (open) { geometry(); render(); } });

let opener = null;
function openReel(from) {
  opener = from; open = true; phase = 'idle'; rollX = 0; overscroll = 0; geometry(); F = target = 0;
  canBox.style.transform = shadow.style.transform = shadow.style.transition = ''; reel.style.backgroundColor = '';
  reel.classList.add('is-open'); document.body.classList.add('reel-open'); hint.classList.remove('is-gone');
  reel.focus({ preventScroll: true });
  setTimeout(() => { if (open && target === 0) target = Math.min(G.fMax, G.H * 0.12); }, 450);   // a little tug on open
  cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function close() {
  open = false; phase = 'idle'; reel.classList.remove('is-open'); document.body.classList.remove('reel-open');
  if (opener) opener.focus({ preventScroll: true });
}
document.querySelector('.thing[data-kind="lens"]').addEventListener('click', e => openReel(e.currentTarget));
window.__reel = { get F() { return F; }, get G() { return G; }, push };
