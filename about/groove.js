// "Grooving": no overlay. Hovering the object (or tapping it on a touch screen) drops a polaroid of a Kathak
// performance, with the caption written on it; a ghungroo (with its two loose ties) lands across it and jingles,
// and a mic (for the singing) lands on its top corner.
(function () {
  const btn = document.querySelector('.thing[data-kind="wave"]');
  if (!btn) return;

  // three staggered rows of small bells across a leather pad (pad runs x 40..260)
  const COLS = 15, X0 = 54, X1 = 246;
  let bells = '';
  [[25, 0], [34, 0.5], [43, 0]].forEach(([y, off], r) => {
    for (let c = 0; c < COLS - (off ? 1 : 0); c++) {
      const x = X0 + (c + off) * (X1 - X0) / (COLS - 1);
      bells += `<g transform="translate(${x.toFixed(1)} ${y})"><use href="#gbBell" class="gb" style="--d:${((c * 37 + r * 53) % 160)}ms"/></g>`;
    }
  });

  // a loose cotton tie: a soft curve with a frayed end
  const tie = d => `<path d="${d}" fill="none" stroke="#7d92ba" stroke-width="3" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-dasharray="1.2 2.6" stroke-linecap="round"/>`;

  const el = document.createElement('span');
  el.className = 'groove';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <span class="groove__photo">
      <img src="about/groove/kathak.jpg" alt="" draggable="false">
      <span class="groove__cap">I do <b>Kathak</b>, and recently started learning <b>Hindustani classical</b> music.</span>
    </span>
    <!-- a handheld mic, same metal and navy as the ghungroo, with its cable loose -->
    <svg class="groove__mic" viewBox="0 0 170 64">
      <defs>
        <radialGradient id="gmHead" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#f3f7ff"/><stop offset=".45" stop-color="#a9bfe4"/><stop offset="1" stop-color="#5c78ab"/></radialGradient>
        <linearGradient id="gmBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a73a6"/><stop offset=".35" stop-color="#3b5386"/><stop offset="1" stop-color="#22345a"/></linearGradient>
        <linearGradient id="gmRing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8f8"/><stop offset=".5" stop-color="#8ea6d0"/><stop offset="1" stop-color="#4f6a9c"/></linearGradient>
        <pattern id="gmMesh" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H3.2M0 0V3.2" stroke="rgba(30,50,90,.38)" stroke-width=".7"/></pattern>
        <clipPath id="gmClip"><circle cx="24" cy="30" r="17"/></clipPath>
      </defs>
      <!-- cable, loose off the end -->
      <g class="groove__cable">${tie('M140 30 C152 30 156 38 154 46 C152 55 160 60 168 57')}</g>
      <!-- tapered body with a highlight and a little switch -->
      <path d="M40 19 L138 24.5 Q142 25 142 30 Q142 35 138 35.5 L40 41 Z" fill="url(#gmBody)"/>
      <path d="M44 22 L136 26.5" stroke="rgba(255,255,255,.35)" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="84" y="25" width="12" height="4.6" rx="2.2" fill="#8ea6d0" stroke="rgba(20,35,70,.4)" stroke-width=".5"/>
      <!-- collar between head and body -->
      <rect x="36" y="17" width="9" height="26" rx="2.5" fill="url(#gmRing)"/>
      <!-- the grille: metal ball with a fine mesh and a band round its middle -->
      <circle cx="24" cy="30" r="17" fill="url(#gmHead)"/>
      <rect x="6" y="12" width="36" height="36" fill="url(#gmMesh)" clip-path="url(#gmClip)"/>
      <path d="M24 13 Q30 30 24 47" fill="none" stroke="url(#gmRing)" stroke-width="3" clip-path="url(#gmClip)"/>
      <circle cx="24" cy="30" r="17" fill="none" stroke="rgba(30,50,90,.45)" stroke-width=".8"/>
      <ellipse cx="17" cy="22" rx="5" ry="3" fill="rgba(255,255,255,.6)" transform="rotate(-30 17 22)"/>
    </svg>
    <svg class="groove__strap" viewBox="0 0 300 68">
      <defs>
        <radialGradient id="gbMetal" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#f3f7ff"/><stop offset=".4" stop-color="#a9bfe4"/><stop offset="1" stop-color="#5c78ab"/></radialGradient>
        <linearGradient id="gbPad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b5386"/><stop offset="1" stop-color="#26395f"/></linearGradient>
        <g id="gbBell">
          <circle r="5.3" fill="url(#gbMetal)" stroke="rgba(30,50,90,.45)" stroke-width=".6"/>
          <path d="M-3 1.6 Q0 3.4 3 1.6" fill="none" stroke="#22345a" stroke-width="1.3" stroke-linecap="round"/>
          <ellipse cx="-1.8" cy="-2" rx="1.6" ry="1" fill="rgba(255,255,255,.85)"/>
        </g>
      </defs>
      <!-- the two ties, loose, one off each end -->
      <g class="groove__tie groove__tie--l">${tie('M44 30 C28 28 20 36 22 46 C24 56 14 62 4 58')}</g>
      <g class="groove__tie groove__tie--r">${tie('M256 38 C274 40 282 30 280 20 C278 10 288 6 297 10')}</g>
      <!-- the leather pad, with stitching -->
      <rect x="40" y="18" width="220" height="32" rx="9" fill="url(#gbPad)"/>
      <rect x="44" y="22" width="212" height="24" rx="6" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".8" stroke-dasharray="3 2.4"/>
      <g>${bells}</g>
    </svg>`;
  btn.appendChild(el);

  // touch screens have no hover: a tap shows it, a tap anywhere else (or Esc) hides it
  const set = on => btn.classList.toggle('is-open', on);
  btn.addEventListener('click', e => { e.stopPropagation(); set(!btn.classList.contains('is-open')); });
  btn.addEventListener('mouseleave', () => set(false));
  document.addEventListener('click', () => set(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();
