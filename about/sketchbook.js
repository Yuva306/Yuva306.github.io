// "Doodling": a portrait sketchbook. Drag a page to turn it (or click / tap a page, or use the arrow keys).
// Click outside the book, or press Esc, to put it away.
(function () {
  // Add scanned sketches here, in page order, e.g. 'sketches/01.jpg'. Until then the pages are blank.
  // one entry per page; an array puts several sketches on the same page (stacked)
  // the cover's inside is the first page, so pages pair up as spreads (1, 2), (3, 4), ... and the last
  // page's back is the back cover. Keep an even number of pages; add new sketches as new pairs.
  // entries: 'kNN' = one sketch; 'kNN~' = full page height, its paper blended into the page; ['kA', 'kB'] = stacked on one page; 'kNN*' = fills the whole page edge to edge;
  // 'PIN' = half of the line-drawing composition; 'SP:kNN' (on both pages of a spread) = one photo laid across the spine; 'BG:#hex' = a blank page washed in that colour
  // spreads: (1, 2) the two pencil portraits · (3, 4) line drawings · then one painting per spread
  const SKETCHES = ['k08*', 'k07*', 'PIN', 'PIN',
    // the rest: one painting per spread, the facing page washed in the painting's own background colour
    'BG:#2a201e', 'k05*', 'BG:#bf8b33', 'k06*', 'BG:#b39b6e', 'k09*', 'BG:#6fb5a6', 'k10*',
    'BG:#2f2470', 'k11*', 'SP:k14', 'SP:k14', 'SP:k12', 'SP:k12', 'SP:k15', 'SP:k15', 'BG:#c8202e', 'k13~', 'SP:k16', 'SP:k16']
    .map(e => e === 'PIN' || e.startsWith('BG:') || e.startsWith('SP:') ? e : Array.isArray(e) ? e.map(n => `about/sketches/${n}.jpg`)
      : e.endsWith('~') ? { src: `about/sketches/${e.slice(0, -1)}.jpg`, tall: true }   // full page height, drawn straight on the paper
      : e.endsWith('*') ? { src: `about/sketches/${e.slice(0, -1)}.jpg`, bleed: true } : `about/sketches/${e}.jpg`);
  // faces in reading order: cover, page 1, page 2, ..., back cover (no end-papers, no blank pages)
  const faces = [{ kind: 'cover' }, ...SKETCHES.map((src, i) => ({ kind: 'page', src, n: i + 1 })), { kind: 'backcover' }];
  const N = faces.length / 2;                            // sheets; sheet i carries faces 2i (front) and 2i+1 (back)

  const sb = document.createElement('div');
  sb.className = 'sb'; sb.setAttribute('data-lenis-prevent', ''); sb.setAttribute('role', 'dialog'); sb.setAttribute('aria-modal', 'true');
  sb.setAttribute('aria-label', 'Doodling: a sketchbook. Drag a page or use the arrow keys to turn pages, Escape to close.');
  sb.tabIndex = -1;
  // a little seeded randomness so the mess is the same every visit
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const MESS = ['', '', '', '', 'smudge', '', '', '', '', '', '', 'smudge', '', ''];   // just the odd graphite smudge
  const faceHTML = (f, side) => {
    const cls = `sb__face sb__face--${side}` + (f.kind === 'cover' || f.kind === 'backcover' ? ' sb__face--cover' : f.kind === 'inside' ? ' sb__face--inside' : '');
    if (f.kind === 'cover') return `<div class="${cls}"><div class="sb__label"><div class="sb__cover-title">Doodling</div><div class="sb__cover-sub">Sketches inside, mostly faces.</div></div></div>`;
    if (f.kind === 'backcover') return `<div class="${cls}"></div>`;
    if (f.kind === 'inside') return `<div class="${cls}"><i class="sb__burn"></i><i class="sb__grain"></i></div>`;
    // the four line drawings as one composition laid across the spine (Figma 1030:476); each page shows its half
    const PIN = [['k04', 0, 0, 498, 361], ['k02', 498, 0, 360, 483], ['k01', 137, 360, 360, 483], ['k03', 497, 482, 498, 361]];
    if (typeof f.src === 'string' && f.src.startsWith('BG:')) {
      const hex = f.src.slice(3), v = parseInt(hex.slice(1), 16), lum = (0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255)) / 255;
      return `<div class="${cls} sb__face--wash${lum < 0.45 ? ' is-dark' : ''}" style="--wash:${hex}"><i class="sb__burn"></i><i class="sb__grain"></i></div>`;
    }
    // a two-page picture laid across the spine; each page shows (and clips) its half.
    // fill: covers both pages edge to edge · ar + w: as wide as w page-widths, centred · wash: pages painted that colour · file: other format
    const SPREAD = { k14: { fill: 1 }, k12: { fill: 1 }, k15: { ar: 1800 / 628, w: 2, wash: '#3d7fbf' }, k16: { ar: 1693 / 482, w: 1.86, file: 'k16.webp', cut: 1 } };
    let extra = '', faceStyle = '';
    if (typeof f.src === 'string' && f.src.startsWith('SP:')) {
      const n = f.src.slice(3), o = SPREAD[n], w = o.fill ? 2 : o.w, h = o.fill ? 1.42 : w / o.ar;
      if (o.wash) { extra = ' sb__face--wash'; faceStyle = `--wash:${o.wash};`; }
      f = { ...f, src: 'SPREAD', html: `<div class="sb__spread sb__spread--${side === 'back' ? 'l' : 'r'}${o.cut ? ' sb__spread--cut' : ''}" style="width:${(w * 100).toFixed(1)}%;height:${(h / 1.42 * 100).toFixed(1)}%">` +
        `<img class="sb__img" alt="Sketch across two pages" data-src="about/sketches/${o.file || n + '.jpg'}"></div>` };
    }
    const body = f.src === 'SPREAD' ? f.html : f.src === 'PIN'
      ? `<div class="sb__pin sb__pin--${side === 'back' ? 'l' : 'r'}">${PIN.map(([n, x, y, w, h]) =>
          `<img class="sb__img" alt="Line drawing" data-src="about/sketches/${n}.jpg" style="left:${x / 9.95}%;top:${y / 8.43}%;width:${w / 9.95}%;height:${h / 8.43}%">`).join('')}</div>`
      : Array.isArray(f.src)
      ? `<div class="sb__multi sb__multi--${side === 'back' ? 'l' : 'r'}">${f.src.map((src, k) => `<img class="sb__img" alt="Sketch ${f.n}${'abcd'[k]}" data-src="${src}">`).join('')}</div>`
      : f.src && f.src.tall ? `<img class="sb__img sb__img--tall" alt="Sketch ${f.n}" data-src="${f.src.src}">`
      : f.src && f.src.bleed ? `<img class="sb__img sb__img--bleed" alt="Sketch ${f.n}" data-src="${f.src.src}">`
      : f.src ? `<img class="sb__img" alt="Sketch ${f.n}" data-src="${f.src}">` : `<div class="sb__blank">sketch ${String(f.n).padStart(2, '0')} · coming soon</div>`;
    // each page ages a little differently, and a few carry a coffee ring, a graphite smudge or a folded corner
    const tone = `--paper:${(0.96 + rnd() * 0.05).toFixed(3)}`, m = MESS[f.n % MESS.length];
    const mess = m === 'coffee' ? `<i class="sb__coffee" style="left:${20 + rnd() * 50}%;top:${55 + rnd() * 25}%;transform:rotate(${rnd() * 360}deg)"></i>`
      : m === 'smudge' ? `<i class="sb__smudge" style="left:${15 + rnd() * 55}%;top:${10 + rnd() * 70}%;transform:rotate(${rnd() * 60 - 30}deg)"></i>`
      : m === 'fold' ? `<i class="sb__fold"></i>` : '';
    const fox = Array.from({ length: 2 + Math.floor(rnd() * 5) }, () => {
      const edge = rnd() < 0.7, x = edge ? (rnd() < 0.5 ? rnd() * 12 : 88 + rnd() * 12) : rnd() * 100, y = rnd() * 100, r = 3 + rnd() * 9;
      return `<i class="sb__fox" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${r.toFixed(1)}px;height:${(r * (0.7 + rnd() * 0.6)).toFixed(1)}px;opacity:${(0.25 + rnd() * 0.5).toFixed(2)}"></i>`;
    }).join('');
    return `<div class="${cls}${extra}" style="${faceStyle}${tone}">${body}${mess}${fox}<i class="sb__burn"></i><i class="sb__grain"></i></div>`;
  };
  // degrees (tilt), px (vertical slip), px (how far the sheet's edge sticks out past the one above it)
  const wobble = Array.from({ length: 64 }, () => [(rnd() - 0.5) * 2, (rnd() - 0.5) * 8, rnd() * 5]);
  let sheets = '';
  // paper pages are cut into K hinged strips, each hanging off the one before it, so a page can curl as it turns;
  // each strip shows its slice of the page front and (mirrored) back. The covers are stiff boards: one piece.
  const K = 6;
  const strips = (front, back) => {
    let html = '';
    for (let j = K - 1; j >= 0; j--)
      html = `<div class="sb__seg"><div class="sb__slice" style="--o:${j}">${front}</div><div class="sb__slice sb__slice--b" style="--o:${K - 1 - j}">${back}</div>${html}</div>`;
    return html;
  };
  for (let i = 0; i < N; i++) {
    const f = faceHTML(faces[2 * i], 'front'), b = faceHTML(faces[2 * i + 1], 'back');
    sheets += i === 0 || i === N - 1 ? `<div class="sb__sheet" data-i="${i}">${f}${b}</div>` : `<div class="sb__sheet sb__sheet--paper" data-i="${i}">${strips(f, b)}</div>`;
  }
  sb.innerHTML = `<div class="sb__book"><i class="sb__mark"></i><i class="sb__tab sb__tab--t"></i><i class="sb__tab sb__tab--r1"></i><i class="sb__tab sb__tab--r2"></i><div class="sb__case"></div><div class="sb__edge sb__edge--l"></div><div class="sb__edge sb__edge--r"></div>${sheets}</div><div class="sb__hint">Drag a page to turn it</div>`;
  document.body.appendChild(sb);
  const book = sb.querySelector('.sb__book'), hint = sb.querySelector('.sb__hint');
  const els = [...sb.querySelectorAll('.sb__sheet')];
  const segs = els.map(el => [...el.querySelectorAll('.sb__seg')]);
  const last = new Array(N).fill(0), lead = new Array(N).fill(-1);   // which way each sheet last moved (-1 = towards the left)

  /* ---- state: angle per sheet (0 = lying on the right, -180 = turned to the left) ---- */
  const ang = new Array(N).fill(0);
  let turned = 0;                                        // how many sheets are on the left
  let pw = 0, ph = 0, single = false;
  function size() {
    const W = innerWidth, H = innerHeight, phone = W < 700;
    // phones show one big page at a time (the turned pages swing off to the left); wider screens show a spread
    // portrait pages (height = 1.42 x width), as big as the screen allows
    pw = Math.round(phone ? Math.min(W * 0.84, (H * 0.72) / 1.42) : Math.min((W * 0.9) / 2, (H * 0.84) / 1.42));
    single = phone;
    ph = Math.round(pw * 1.42);
    Object.assign(book.style, { width: pw * 2 + 'px', height: ph + 'px' });
    book.style.setProperty('--pw', pw + 'px'); book.style.setProperty('--ph', ph + 'px');
    book.style.setProperty('--sw', Math.ceil(pw / K) + 'px');   // whole pixels, so the strips meet without seams
    book.style.setProperty('--sx', (Math.ceil(pw / K) * K - pw) + 'px');   // how far the strips overrun the page (lines up the mirrored back)
    book.style.setProperty('--pad', Math.max(6, Math.round(pw * 0.018)) + 'px');
  }
  function edges() {             // page-block thickness on each side follows how many pages are there
    const per = Math.max(0.8, pw * 0.003), l = Math.max(0, turned - 1), r = Math.max(0, N - 1 - turned);
    sb.querySelector('.sb__edge--l').style.width = (turned > 0 && turned < N ? 4 + l * per : 0) + 'px';
    sb.querySelector('.sb__edge--r').style.width = (turned > 0 && turned < N ? 4 + r * per : 0) + 'px';
  }
  function state() {
    edges();
    sb.dataset.state = turned === 0 ? 'closed' : turned === N ? 'end' : 'open';
    // a closed book sits centred on its own page; an open one centres on the spine
    book.style.setProperty('--shift', single ? (turned === N ? pw / 2 : -pw / 2) + 'px' : turned === 0 ? -pw / 2 + 'px' : turned === N ? pw / 2 + 'px' : '0px');
  }
  function draw() {
    for (let i = 0; i < N; i++) {
      const a = ang[i], el = els[i];
      // covers stay true; inner pages sit a bit askew, and the deeper a sheet is in its pile the further its
      // edge pokes out, so the earlier pages show as a ragged, used stack (local +x is outward on both piles)
      const [wz, wy, wx] = i === 0 || i === N - 1 ? [0, 0, 0] : wobble[i];
      const depth = a <= -90 ? turned - 1 - i : i - turned;
      const dx = i === 0 || i === N - 1 || (a > -180 && a < 0) ? 0 : Math.min(Math.max(depth, 0), 6) * 2.2 + wx;
      el.style.transform = `rotateY(${a}deg) translateX(${dx.toFixed(1)}px) translateY(${wy}px) rotateZ(${wz}deg)`;
      // stacking: right-hand pile has the next sheet on top, left-hand pile has the last turned sheet on top;
      // a sheet in motion floats above both
      const moving = a > -180 && a < 0;
      el.style.zIndex = moving ? 500 : a <= -90 ? 100 + i : 100 + (N - i);
      el.style.setProperty('--shade', (Math.sin(-a * Math.PI / 180) * 0.9).toFixed(3));
      // the curl: a turning page bows, its free edge running ahead of the spine (up to ~55deg mid-turn),
      // more so early in the lift; flat again once it lands on either pile
      const sg = segs[i]; if (!sg.length) continue;
      if (Math.abs(a - last[i]) > 0.01) lead[i] = a < last[i] ? -1 : 1; last[i] = a;
      const p = -a / 180, c = moving ? Math.pow(Math.sin(Math.PI * p), 0.8) * (lead[i] < 0 ? 1 - 0.35 * p : 0.65 + 0.35 * p) : 0;
      let acc = a;
      for (let j = 0; j < sg.length; j++) {
        const r = lead[i] * c * 55 * (j / ((K - 1) * K / 2));   // relative bend grows towards the edge
        acc += r;
        sg[j].style.transform = j && r ? `rotateY(${r.toFixed(2)}deg)` : '';
        sg[j].style.setProperty('--shade', (Math.abs(Math.sin(acc * Math.PI / 180)) * 0.9).toFixed(3));
      }
    }
  }
  function loadNear() {          // fetch sketches for the pages around the current spread
    for (let i = Math.max(0, turned - 2); i < Math.min(N, turned + 3); i++)
      els[i].querySelectorAll('img[data-src]').forEach(img => { img.onload = () => img.classList.add('is-loaded'); img.src = img.dataset.src; img.removeAttribute('data-src'); });
  }

  /* ---- animation of one sheet to a target angle ---- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anims = new Map();
  function animate(i, to, done) {
    cancelAnimationFrame(anims.get(i));
    const from = ang[i], t0 = performance.now(), dur = reduce ? 1 : 260 + Math.abs(to - from) * 2.4;
    const ease = k => 1 - Math.pow(1 - k, 3);
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      ang[i] = from + (to - from) * ease(k); draw();
      if (k < 1) anims.set(i, requestAnimationFrame(step));
      else { anims.delete(i); done && done(); if (i === N - 1 && to === -180) leave(); }   // the back cover just shut
    };
    anims.set(i, requestAnimationFrame(step));
  }
  let leaving = false;
  function next() { if (turned >= N || leaving) return; const i = turned++; state(); loadNear(); animate(i, -180); hint.classList.add('is-gone'); }
  function prev() { if (turned <= 0) return; const i = --turned; state(); animate(i, 0); }

  /* ---- drag a page ---- */
  let drag = null;
  sb.addEventListener('pointerdown', e => {
    if (leaving) return;
    try { sb.setPointerCapture(e.pointerId); } catch (_) {}
    const r = book.getBoundingClientRect(), onBook = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const spine = single ? Math.max(0, (innerWidth - pw) / 2) + pw * 0.3 : r.left + r.width / 2;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, onBook, side: e.clientX >= spine ? 'right' : 'left', moved: 0, sheet: -1, lastX: e.clientX, lastT: performance.now(), v: 0 };
  });
  sb.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(e.clientY - drag.y0));
    const now = performance.now(); drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT); drag.lastX = e.clientX; drag.lastT = now;
    if (drag.moved < 5 || !drag.onBook) return;
    if (drag.sheet < 0) {                                // decide which sheet this drag is turning
      if (drag.side === 'right' && dx < 0 && turned < N) { drag.sheet = turned; drag.dir = 1; }
      else if (drag.side === 'left' && dx > 0 && turned > 0) { drag.sheet = turned - 1; drag.dir = -1; }
      else return;
      cancelAnimationFrame(anims.get(drag.sheet)); sb.classList.add('is-grabbing'); hint.classList.add('is-gone');
      if (drag.dir === 1) loadNear();
    }
    const p = Math.max(0, Math.min(1, (drag.dir === 1 ? -dx : dx) / (pw * 1.6)));
    ang[drag.sheet] = drag.dir === 1 ? -180 * p : -180 + 180 * p; draw();
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; sb.classList.remove('is-grabbing');
    if (d.sheet >= 0) {
      const i = d.sheet, a = ang[i], flick = Math.abs(d.v) > 0.5;
      const goLeft = d.dir === 1 ? (a < -70 || (flick && d.v < 0)) : !(a > -110 || (flick && d.v > 0));
      if (d.dir === 1 && goLeft) { turned = i + 1; state(); animate(i, -180); }
      else if (d.dir === 1) animate(i, 0);
      else if (!goLeft) { turned = i; state(); animate(i, 0); }
      else animate(i, -180);
      return;
    }
    if (d.moved < 5) {                                  // a click: turn the page you clicked, or close if outside
      if (!d.onBook) close(); else if (d.side === 'right') next(); else prev();
    }
  };
  sb.addEventListener('pointerup', up); sb.addEventListener('pointercancel', up);
  // scrolling turns pages too: the page follows the scroll like a slow drag, finishes once it's past
  // halfway, and settles (forward or back) a moment after the scrolling stops
  let scrub = null, settleT = 0;
  sb.addEventListener('wheel', e => {
    e.preventDefault();
    const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 32 : 1);
    if (!d || drag || leaving) return;
    hint.classList.add('is-gone');
    if (!scrub) {
      if (d > 0 && turned < N) scrub = { i: turned, dir: 1, p: 0 };
      else if (d < 0 && turned > 0) scrub = { i: turned - 1, dir: -1, p: 0 };
      else return;
      cancelAnimationFrame(anims.get(scrub.i)); if (scrub.dir === 1) loadNear();
    }
    scrub.p = Math.max(0, Math.min(1, scrub.p + (scrub.dir === 1 ? d : -d) / (pw * 1.1)));
    ang[scrub.i] = scrub.dir === 1 ? -180 * scrub.p : -180 + 180 * scrub.p; draw();
    clearTimeout(settleT);
    const settle = () => {
      const sc = scrub; scrub = null; if (!sc) return;
      const done = sc.p > 0.5;
      if (sc.dir === 1) { if (done) { turned = sc.i + 1; state(); } animate(sc.i, done ? -180 : 0); }
      else { if (done) { turned = sc.i; state(); } animate(sc.i, done ? 0 : -180); }
    };
    if (scrub.p >= 1) settle(); else settleT = setTimeout(settle, 160);
  }, { passive: false });

  addEventListener('keydown', e => {
    if (!sb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) next();
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) prev();
    else if (e.key === 'Tab') {}
    else return;
    e.preventDefault();
  });
  addEventListener('resize', () => { if (sb.classList.contains('is-open')) { size(); state(); } });

  let opener = null;
  function open(from) {
    // open straight onto the first page: the cover is already turned back
    book.style.transition = 'none'; book.classList.remove('is-leaving'); void book.offsetWidth; book.style.transition = '';
    opener = from; size(); ang.fill(0); turned = 0; leaving = false; draw(); state(); loadNear();
    sb.classList.add('is-open'); document.body.classList.add('sb-open'); hint.classList.remove('is-gone');
    sb.focus({ preventScroll: true });
  }
  // past the last spread the book shuts and slides off the bottom of the screen, towards the left
  function leave() {
    if (leaving || !sb.classList.contains('is-open')) return;
    leaving = true; hint.classList.add('is-gone');
    setTimeout(() => { book.classList.add('is-leaving'); setTimeout(() => { leaving = false; close(); }, reduce ? 0 : 850); }, reduce ? 0 : 180);
  }
  function close() {
    sb.classList.remove('is-open'); document.body.classList.remove('sb-open');
    if (opener) opener.focus({ preventScroll: true });
  }
  document.querySelector('.thing[data-kind="book"]').addEventListener('click', e => open(e.currentTarget));
  window.__sb = { next, prev, get turned() { return turned; }, N };
})();
