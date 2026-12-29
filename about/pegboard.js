// "Tinkering": a pale blue pegboard. Each project is a print clipped to a hook, with a small tag on a string.
// Hover a print to set it swinging; click it to open the project (Behance, or the film itself) in a new tab.
// Click outside the board, or press Esc, to put it away.
(function () {
  // img = preview image, ar = its height / width (so the print keeps the image's real shape), link = where it opens (Behance URL, or a video file);
  // via = what to call that destination for screen readers.
  // year '' = leave it off the tag. Order follows the slots in LAYOUT below.
  const PROJECTS = [
    { name: 'Maakhanchor', type: 'Board game', year: '', img: 'about/tinker/maakhanchor.jpg', ar: 0.635, link: 'https://www.behance.net/gallery/207928765/Maakhanchor-Board-Game', via: 'Behance' },
    { name: 'Typoday 2023', type: 'Winning poster', year: '2023', img: 'about/tinker/typoday.jpg', ar: 1.429, link: 'https://www.behance.net/gallery/200759961/Typoday-2023-Poster-Competition-Winning-Entry', via: 'Behance' },
    { name: 'Mood Indigo 2023', type: 'Brand identity', year: '2023', img: 'about/tinker/mood-indigo.jpg', ar: 0.535, link: 'https://www.behance.net/gallery/192576473/Mood-Indigo-2023-Brand-Identity', via: 'Behance' },
    { name: 'Jungle Safari', type: 'Nature guide for kids', year: '', img: 'about/tinker/jungle-safari.jpg', ar: 0.574, link: 'https://www.behance.net/gallery/199019101/Jungle-Safari-Nature-Tour-Guide-for-Kids', via: 'Behance' },
    { name: 'A Sailing Ship', type: 'Postmodern picturebook', year: '', img: 'about/tinker/sailing-ship.jpg?v=2', ar: 0.782, link: 'https://www.behance.net/gallery/199676485/A-Sailing-Ship-A-Postmodern-Picturebook', via: 'Behance' },
    { name: 'Chicken Wings', type: 'Animated short', year: '', img: 'about/tinker/chicken-wings.jpg', ar: 0.752, link: 'https://youtu.be/HWkcT2agaSU', via: 'YouTube' },
  ];

  // hook positions as fractions of the board, w = print width as a fraction of the board width
  // (wide: three up top with the poster in the middle, three below, label in the top-right corner;
  //  tall: two columns of three)
  const LAYOUT = {
    wide: { ratio: 1.6, items: [[0.15, 0.07, 0.22], [0.40, 0.10, 0.13], [0.64, 0.06, 0.24], [0.17, 0.56, 0.21], [0.47, 0.55, 0.20], [0.77, 0.53, 0.20]], label: [0.885, 0.07] },
    tall: { ratio: 2.15, items: [[0.27, 0.02, 0.42], [0.75, 0.03, 0.28], [0.27, 0.29, 0.42], [0.73, 0.37, 0.42], [0.27, 0.555, 0.42], [0.73, 0.725, 0.42]], label: [0.27, 0.81] },
  };

  // a thumb pin through the top of each print; the print swings around it
  const CLIP = `<svg class="pb__clip" viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="pbPin" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#cfe0fb"/><stop offset=".35" stop-color="#7f9fd6"/><stop offset="1" stop-color="#4c6cab"/></radialGradient></defs><circle cx="20" cy="20" r="13" fill="url(#pbPin)"/><circle cx="20" cy="20" r="13" fill="none" stroke="rgba(30,50,90,.35)" stroke-width="1"/><ellipse cx="15.5" cy="14.5" rx="4" ry="2.6" fill="rgba(255,255,255,.75)" transform="rotate(-30 15.5 14.5)"/></svg>`;
  const art = (p, i) => p.img
    ? `<img class="pb__art" src="${p.img}" alt="" draggable="false" style="--ar:${(1 / p.ar).toFixed(3)}">`
    : `<span class="pb__art pb__ph" style="--ar:${(1 / p.ar).toFixed(3)}"><b>${String(i + 1).padStart(2, '0')}</b><span>${p.type}<br>preview image</span></span>`;

  const pb = document.createElement('div');
  pb.className = 'pb'; pb.setAttribute('data-lenis-prevent', ''); pb.setAttribute('role', 'dialog'); pb.setAttribute('aria-modal', 'true'); pb.tabIndex = -1;
  pb.setAttribute('aria-label', 'Tinkering: projects hanging on a pegboard. Each opens in a new tab. Escape to close.');
  pb.innerHTML = `<div class="pb__board"><div class="pb__panel">
      ${PROJECTS.map((p, i) => {
        // with a link it's a real link out; until then it only swings
        const attrs = p.link ? `href="${p.link}" target="_blank" rel="noopener"` : `role="link" aria-disabled="true" tabindex="0"`;
        return `        <a class="pb__item" data-i="${i}" ${attrs} aria-label="${p.name}, ${p.type}${p.year ? ', ' + p.year : ''}${p.link ? ', opens ' + p.via + ' in a new tab' : ', link coming soon'}">
          ${CLIP}<span class="pb__print">${art(p, i)}</span>
          <span class="pb__tagwrap"><i class="pb__string"></i><span class="pb__tag"><b>${p.name}</b><small>${p.type}${p.year && !p.name.includes(p.year) ? ' · ' + p.year : ''}</small></span></span>
        </a>`; }).join('')}
      <span class="pb__label" aria-hidden="true">${CLIP}<b>Tinkering</b>work beyond interaction design</span>
    </div></div>`;
  document.body.appendChild(pb);
  const board = pb.querySelector('.pb__board'), items = [...pb.querySelectorAll('.pb__item')], label = pb.querySelector('.pb__label');

  /* ---- swinging: each print is a damped pendulum; its tag swings on its own string below it ---- */
  const swing = [...items, label].map(el => ({ el, tag: el.querySelector('.pb__tagwrap'), a: 0, v: 0, ta: 0, tv: 0 }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, last = 0;
  function tick(now) {
    const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
    for (const s of swing) {
      const acc = -22 * s.a - 1.7 * s.v; s.v += acc * dt; s.a += s.v * dt;
      const ta = -40 * s.ta - 2.4 * s.tv - acc * 0.9; s.tv += ta * dt; s.ta += s.tv * dt;
      s.el.style.transform = `rotate(${(s.a + (s.el === label ? -2.5 : 0)).toFixed(2)}deg)`; if (s.tag) s.tag.style.transform = `rotate(${s.ta.toFixed(2)}deg)`;
    }
    raf = requestAnimationFrame(tick);
  }
  const nudge = (s, v) => { if (!reduce) s.v += v; };
  let px = 0, pvx = 0, pt = 0;              // pointer speed, so a fast swipe swings harder
  pb.addEventListener('pointermove', e => { const now = performance.now(); pvx = (e.clientX - px) / Math.max(8, now - pt) * 1000; px = e.clientX; pt = now; });
  swing.forEach(s => s.el.addEventListener('pointerenter', () => {
    const push = Math.max(-90, Math.min(90, pvx * 0.06));
    nudge(s, Math.abs(push) < 14 ? (push < 0 ? -14 : 14) : push);
  }));

  /* ---- layout: snap every hook to a real hole ---- */
  let mode = 'wide';
  function size() {
    const W = innerWidth, H = innerHeight; mode = W < 700 ? 'tall' : 'wide';
    const L = LAYOUT[mode];
    const B = Math.round(mode === 'tall' ? Math.min(W * 0.94, (H * 0.92) / L.ratio) : Math.min(1100, W * 0.9, H * 0.82 * L.ratio));
    const BH = Math.round(mode === 'tall' ? B * L.ratio : B / L.ratio);
    const P = mode === 'tall' ? B / 11 : B / 22, frame = Math.round(P * 0.4);
    Object.assign(board.style, { width: B + 'px', height: BH + 'px' });
    // holes are finer than the pin/tag scale: HP = hole pitch
    const HP = mode === 'tall' ? B / 28 : B / 56;
    board.style.setProperty('--p', P + 'px'); board.style.setProperty('--hp', HP + 'px'); board.style.setProperty('--frame', frame + 'px');
    const iw = B - frame * 2, ih = BH - frame * 2;
    const hole = (fx, fy) => [(Math.round(fx * iw / HP - 0.5) + 0.5) * HP, (Math.round(fy * ih / HP - 0.5) + 0.5) * HP];
    L.items.forEach(([fx, fy, fw], i) => {
      const [hx, hy] = hole(fx, fy), w = fw * B;
      Object.assign(items[i].style, { left: hx - w / 2 + 'px', top: hy + 'px', width: w + 'px' });
    });
    const [lx, ly] = hole(...L.label); Object.assign(label.style, { left: lx + 'px', top: ly + 'px' });   // the note is pinned to a hole too
  }

  /* ---- input: a print with a link opens it (the browser does that); one without just swings ---- */
  items.forEach((it, i) => {
    it.addEventListener('click', e => { e.stopPropagation(); if (!PROJECTS[i].link) { e.preventDefault(); nudge(swing[i], 30); } });
    it.addEventListener('keydown', e => { if (!PROJECTS[i].link && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); nudge(swing[i], 30); } });
  });
  board.addEventListener('click', e => e.stopPropagation());
  pb.addEventListener('click', () => close());
  addEventListener('keydown', e => { if (pb.classList.contains('is-open') && e.key === 'Escape') { e.preventDefault(); close(); } });
  addEventListener('resize', () => { if (pb.classList.contains('is-open')) size(); });

  let opener = null;
  function open(from) {
    opener = from; size(); pb.classList.add('is-open'); document.body.classList.add('pb-open');
    last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    // as if the board had just been bumped: everything sways a little, out of step
    swing.forEach((s, k) => { s.a = s.v = s.ta = s.tv = 0; setTimeout(() => nudge(s, (k % 2 ? -1 : 1) * (8 + Math.random() * 8)), 120 + k * 60); });
    pb.focus({ preventScroll: true });
  }
  function close() {
    pb.classList.remove('is-open'); document.body.classList.remove('pb-open');
    setTimeout(() => cancelAnimationFrame(raf), 400);
    if (opener) opener.focus({ preventScroll: true });
  }
  document.querySelector('.thing[data-kind="knot"]').addEventListener('click', e => open(e.currentTarget));
  window.__pb = { open: () => open(document.querySelector('.thing[data-kind="knot"]')), close };
})();
