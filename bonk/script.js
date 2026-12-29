/* BO!NK case study interactions. Plain JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (name, params) { if (window.trackEvent) window.trackEvent(name, Object.assign({ project_slug: 'bonk' }, params || {})); };

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.sec .wrap > *, .award, .bleed, .intro, .brief, .proc__t, .opener__in > *').forEach(function (n) { n.classList.add('rv'); io.observe(n); });
  } else {
    $$('.hmw').forEach(function (n) { n.classList.add('in'); });
  }

  /* ---------- nav + rail ---------- */
  var nav = $('.topnav'), rail = $('.rail'), lastY = window.scrollY;
  var hero = $('[data-hero]'), layers = hero ? $$('[data-depth]', hero) : [], ticking = false;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-hidden', y > 200 && y > lastY);
    rail.classList.toggle('is-hidden', y < window.innerHeight * .6);
    lastY = y;
    if (!reduce && !ticking && y < window.innerHeight * 1.2) {
      ticking = true;
      requestAnimationFrame(function () {
        layers.forEach(function (l) {
          l.style.transform = 'translate3d(0,' + (y * parseFloat(l.dataset.depth)).toFixed(1) + 'px,0)';
        });
        ticking = false;
      });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var railLinks = $$('.rail a');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var on = railLinks.findIndex(function (a) { return a.getAttribute('href') === '#' + en.target.id; });
        railLinks.forEach(function (a, i) { a.classList.toggle('is-on', i === on); a.classList.toggle('is-past', i < on); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    railLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secIO.observe(s); });
  }
  $$('.isl').forEach(function (a) { a.addEventListener('click', function () { track('bonk_process_island', { to: a.getAttribute('href').slice(1) }); }); });

  /* ---------- process map: a spark travels the lines, island to island ---------- */
  (function () {
    var g = $('.map__spark'); if (!g || reduce) return;
    var targets = $$('.map .isl').concat([$('.map__logo')]);
    var SPEED = .24, GAP = 260, REST = 1100, TAIL = 90, HEAD = 16, T = 0;
    var segs = $$('path', g).map(function (p) {
      var head = p.cloneNode(); head.classList.add('is-head'); p.classList.add('is-tail'); g.appendChild(head);
      var L = p.getTotalLength(), s = { els: [[p, TAIL], [head, HEAD]], L: L, to: targets[+p.dataset.to], start: T, dur: (L + TAIL) / SPEED, hit: false };
      s.els.forEach(function (e) { e[0].style.strokeDasharray = e[1] + ' ' + (L + TAIL * 2); e[0].style.strokeDashoffset = e[1]; });
      T += s.dur + GAP; return s;
    });
    T += REST;
    var t0 = 0, raf = 0;
    function frame(now) {
      if (!t0) t0 = now;
      var t = (now - t0) % T;
      segs.forEach(function (s) {
        var k = (t - s.start) / s.dur, f = k > 0 && k < 1 ? k * (s.L + TAIL) : 0;
        s.els.forEach(function (e) { e[0].style.strokeDashoffset = e[1] - f; });
        if (k < 0 || k >= 1) s.hit = false;
        if (!s.hit && f >= s.L) { s.hit = true; s.to.classList.add('is-hit'); setTimeout(function () { s.to.classList.remove('is-hit'); }, 650); }
      });
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && getComputedStyle(g.ownerSVGElement).display !== 'none') raf = requestAnimationFrame(frame); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe($('.map'));
    else start();
  })();

  /* ---------- replayability mind map: on narrow screens it scrolls sideways, so start centred ---------- */
  var mm = $('[data-mm]');
  if (mm && mm.scrollWidth > mm.clientWidth) mm.scrollLeft = (mm.scrollWidth - mm.clientWidth) / 2;

  /* ---------- mind map: chains of rock bits from the hub rock to each category ---------- */
  var mmIn = $('.mm__in'), mmG = $('.mm__links-g');
  if (mmIn && mmG) {
    var NAT = {}, RAD = {}; $$('.mm__links defs path').forEach(function (p) { NAT[p.id] = parseFloat(p.dataset.s); RAD[p.id] = parseFloat(p.dataset.r); });
    var HX = 1668, HY = 864, RA = 283, RB = 132; // hub rock centre and half-size, in the map's 3480 x 1720 units
    // Walk out from the hub along (ux, uy) until a rock of radius ~44 and both shadows (13.8 units) clear the hub rock's real outline.
    var hubPath = $('#mmhub'), HOX = 1081.6, HOY = 576.2, pt = $('.mm__links').createSVGPoint();
    var inHub = function (x, y) { pt.x = x - HOX; pt.y = y - HOY; return hubPath.isPointInFill(pt); };
    var clearOfHub = function (ux, uy, t) {
      for (; t < 900; t += 6) {
        var cx = HX + ux * t, cy = HY + uy * t, hit = false;
        for (var a = 0; a < 16 && !hit; a++) {
          var px = cx + Math.cos(a * Math.PI / 8) * 44, py = cy + Math.sin(a * Math.PI / 8) * 44;
          hit = inHub(px, py) || inHub(px - 13.8, py - 13.8) || inHub(px + 13.8, py + 13.8);
        }
        if (!hit) return t - 44 + 18;
      }
      return t;
    };
    var buildLinks = function () {
      var box = mmIn.getBoundingClientRect(); if (!box.width) return;
      var k = 3480 / box.width, html = '';
      $$('.mm__words li.c').forEach(function (li, ci) {
        var r = li.getBoundingClientRect();
        var x0 = (r.left - box.left) * k - 34, x1 = (r.right - box.left) * k + 34, y0 = (r.top - box.top) * k - 48, y1 = (r.bottom - box.top) * k + 48;
        var dx = (x0 + x1) / 2 - HX, dy = (y0 + y1) / 2 - HY, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
        var ts = 1 / Math.sqrt(Math.pow(ux / RA, 2) + Math.pow(uy / RB, 2)) + 26;
        var tx = ux > 0 ? (x0 - HX) / ux : ux < 0 ? (x1 - HX) / ux : -1e9;
        var ty = uy > 0 ? (y0 - HY) / uy : uy < 0 ? (y1 - HY) / uy : -1e9;
        var span = Math.max(tx, ty) - ts; if (span < 60) return;
        // Rocks are spaced by their real outline: each fits in a circle of radius RAD x size at any rotation.
        // The gap leaves room for the drop shadow (13.8 units), for two rocks floating out of step, and a little air.
        var GAP = 20 + 16 * Math.abs(uy) + 10, end = ts + span - 10, prev = null, t = clearOfHub(ux, uy, ts - 60), s0 = Math.max(40, Math.min(76, span / 4.2)), i = 0, out = [];
        while (true) {
          var h = Math.sin(ci * 12.9898 + i * 78.233) * 43758.5453, rnd = h - Math.floor(h); // stable pseudo-random 0..1
          var id = 'rb' + ((ci * 5 + i * 3) % 15 + 1), size = s0 - (s0 - 30) * .55 * Math.min(1, Math.max(0, (t - ts) / span)), rad = size * RAD[id];
          if (prev) t = prev.t + prev.rad + rad + GAP; else t += rad;
          if (t + rad > end) break;
          out.push({ t: t, rad: rad, size: size, rnd: rnd, id: id }); prev = out[out.length - 1]; i++;
        }
        out.forEach(function (b, n) {
          var f = out.length > 1 ? n / (out.length - 1) : 0, j = (n % 2 ? 1 : -1) * (6 + b.rnd * 12) * (n ? 1 : .4);
          var id = b.id, rot = (ci * 67 + n * 131) % 360;
          html += '<g class="mm__bit" style="--fd:' + (4.5 + b.rnd * 3).toFixed(2) + 's;--fo:-' + (b.rnd * 6).toFixed(2) + 's;--fy:' + (6 + b.rnd * 8).toFixed(0) + 'px"><use href="#' + id + '" transform="translate(' + (HX + ux * b.t - uy * j).toFixed(1) + ' ' + (HY + uy * b.t + ux * j).toFixed(1) + ') rotate(' + rot + ') scale(' + (b.size / NAT[id]).toFixed(3) + ')" style="--d:' + (.1 + f * .4).toFixed(2) + '"/></g>';
        });
      });
      mmG.innerHTML = html;
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(buildLinks);
    var resizeTimer; window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(buildLinks, 150); });
  }

  /* ---------- chapter opener: islands drift at different depths as it scrolls past ---------- */
  var opener = $('[data-opener]');
  if (opener && !reduce) {
    var parEls = $$('[data-par]', opener), parOn = false, parRaf = 0;
    var parTick = function () {
      parRaf = 0; var r = opener.getBoundingClientRect(), off = (r.top + r.height / 2) - window.innerHeight / 2;
      parEls.forEach(function (el) { el.style.translate = '0 ' + (off * parseFloat(el.dataset.par)).toFixed(1) + 'px'; });
    };
    new IntersectionObserver(function (es) { parOn = es[0].isIntersecting; if (parOn) parTick(); }).observe(opener);
    window.addEventListener('scroll', function () { if (parOn && !parRaf) parRaf = requestAnimationFrame(parTick); }, { passive: true });
  }

  /* ---------- moodboard collage: every few seconds a wave of 3-4 panels changes, the rest hold.
     Each panel gets an image whose shape is close to its own, so the cover crop stays light. ---------- */
  var collage = $('[data-collage]');
  if (collage && !reduce) {
    var AR = {}, pool = collage.dataset.pool.split(' ').map(function (e) { var p = e.split(':'); AR[p[0]] = +p[1]; return p[0]; });
    var cTiles = $$('.collage__t', collage), showing = {}, lastWave = [], cOn = false;
    cTiles.forEach(function (t) { showing[t.dataset.cur] = true; });
    var pickImg = function (t) {
      var r = t.getBoundingClientRect(), ar = r.width / Math.max(r.height, 1);
      var free = pool.filter(function (k) { return !showing[k]; })
        .sort(function (x, y) { return Math.abs(Math.log(AR[x] / ar)) - Math.abs(Math.log(AR[y] / ar)); });
      free = free.slice(0, 3); // a little variety among the closest fits
      return free[Math.floor(Math.random() * free.length)];
    };
    var swapTile = function (t) {
      var k = pickImg(t); if (!k) return;
      showing[k] = true; // reserve it so no other panel takes it while it loads
      var img = new Image(); img.alt = ''; img.src = 'assets/mood/' + k + '.webp';
      var show = function () {
        var olds = $$('img', t);
        t.appendChild(img); void img.offsetWidth; img.classList.add('is-on');
        olds.forEach(function (o) { o.classList.remove('is-on'); setTimeout(function () { o.remove(); }, 1700); });
        delete showing[t.dataset.cur]; t.dataset.cur = k;
      };
      if (img.decode) img.decode().then(show, show); else img.onload = show;
    };
    var wave = function () {
      if (cOn) {
        var cand = cTiles.filter(function (t) { return lastWave.indexOf(t) < 0; }).sort(function () { return Math.random() - .5; });
        var picks = cand.slice(0, 3 + Math.round(Math.random()));
        picks.forEach(function (t, i) { setTimeout(function () { swapTile(t); }, i * (180 + Math.random() * 260)); });
        lastWave = picks;
      }
      setTimeout(wave, 3600 + Math.random() * 1400);
    };
    new IntersectionObserver(function (es) { cOn = es[0].isIntersecting; }, { threshold: .2 }).observe(collage);
    setTimeout(wave, 2400);
  }

  /* ---------- greybox walkthrough: scroll position picks the step ---------- */
  var gf = $('[data-gf]');
  if (gf) {
    var gView = $('.gf__view', gf), gMap = $('.gf__map', gf), gSpot = $('.gf__spot', gf), gSets = $$('.gf__set', gf), gCur = -1;
    var IMG_A = 2498 / 2400, MAXZ = 3.2;
    // zoom and pan the flowchart so the lit part sits in the middle of the view
    var gFrame = function () {
      var sp = gSets[gCur].dataset.spot.split(' ').map(parseFloat), x = sp[0] / 100, y = sp[1] / 100, w = sp[2] / 100, h = sp[3] / 100;
      var r = gView.clientHeight / gView.clientWidth || 1;
      var z = Math.min(.82 / w, .82 * r / (IMG_A * h), MAXZ);
      gMap.style.width = (z * 100) + '%';
      gMap.style.left = ((.5 - z * (x + w / 2)) * 100) + '%';
      gMap.style.top = ((r / 2 - z * IMG_A * (y + h / 2)) / r * 100) + '%';
      gSpot.style.left = sp[0] + '%'; gSpot.style.top = sp[1] + '%'; gSpot.style.width = sp[2] + '%'; gSpot.style.height = sp[3] + '%';
    };
    var gGo = function (i) {
      if (i === gCur) return; gCur = i; gFrame();
      gSets.forEach(function (e, j) { e.classList.toggle('is-on', j === i); });
      if (i > 0) track('bonk_greybox_step', { step: i + 1 });
    };
    var gOn = false, gRaf = 0;
    var gScroll = function () {
      gRaf = 0;
      var rc = gf.getBoundingClientRect(), run = rc.height - window.innerHeight;
      var p = run > 0 ? Math.min(Math.max(-rc.top / run, 0), .999) : 0;
      gGo(Math.floor(p * gSets.length));
    };
    window.addEventListener('scroll', function () { if (!gRaf) gRaf = requestAnimationFrame(gScroll); }, { passive: true });
    window.addEventListener('resize', function () { if (gCur > -1) gFrame(); gScroll(); });
    gScroll();
  }

  /* ---------- game loop ---------- */
  var STEPS = [
    { t: 'Observe', d: 'Read the present state of the world.',
      li: [['', 'Which islands are neutral, yours, or the opponent\'s?'], ['', 'Where is the opponent, and what are they building?'], ['', 'Which minions look like theirs?']] },
    { t: 'Choose a target', d: 'Pick the island worth fighting for.',
      li: [['q', '<b>Are you on the target island?</b> Yes → assess it.'], ['q', '<b>Is the opponent on it?</b> Yes → choose a different island.'], ['', 'No → head there.']] },
    { t: 'Teleport', d: 'Jump across the void to your target.',
      li: [['', 'Each player stays inside their own 2.5 × 2.5 m area and teleports between islands.'], ['', 'Then assess the island state.']] },
    { t: 'Perform actions', d: 'Grab, place, throw, stack or punch.',
      li: [['a', '<b>Grab minions</b> only if your hands are free and free minions are present'], ['a', '<b>Place minions</b> only if minions are grabbed'], ['a', '<b>Throw minions out</b> only if free minions are present'], ['a', '<b>Build a minion tower</b> only if minions are grabbed'], ['a', '<b>Punch the opponent\'s tower</b> only if an opponent tower is present']] },
    { t: 'Claim', d: 'Towers decide who owns the island.',
      li: [['q', '<b>Tower at least 3 minions tall?</b> No → keep acting.'], ['q', '<b>Opponent minions present?</b> No → claim it.'], ['q', '<b>Already the opponent\'s island?</b> Yes → compare towers.'], ['q', '<b>Is your tower taller?</b> No → their minions re-form the tower.'], ['w', '<b>Island becomes yours.</b> Non-opponent minions join your side.']] },
    { t: 'Win check', d: 'First to three islands wins.',
      li: [['w', '<b>3 islands claimed by you?</b> You win!'], ['q', '<b>3 islands claimed by the opponent?</b> You lose.'], ['', 'Neither → back to observing. The loop repeats.']] }
  ];
  var ISL = ['isl_neutral', 'isl_blue', 'isl_purple', 'isl_green', 'isl_red', 'isl_yellow'];
  var ISL_K = [1.5, 1.1, 1.12, 1, 1.4, .86]; // evens out the empty space around each island image
  var loop = $('[data-loop]');
  if (loop) {
    var nodes = $('.loop__nodes', loop), trailG = $('.loop__trail g', loop), list = $('.loop__list', loop),
        lK = $('.loop__k', loop), cur = -1, timer = null;
    var btns = STEPS.map(function (s, i) {
      var a = (-90 + i * 360 / STEPS.length) * Math.PI / 180, b = document.createElement('button');
      b.type = 'button'; b.className = 'loop__node'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', (i + 1) + '. ' + s.t);
      b.style.setProperty('--cx', Math.cos(a).toFixed(3)); b.style.setProperty('--cy', Math.sin(a).toFixed(3));
      b.innerHTML = '<img src="assets/' + ISL[i] + '.webp" alt="" width="640" height="640" style="scale:' + ISL_K[i] + '"><span><i>' + (i + 1) + '</i>' + s.t + '</span>';
      b.addEventListener('click', function () { stop(); go(i); track('bonk_loop_step', { step: s.t }); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return; e.preventDefault(); stop(); var n = (i + d + STEPS.length) % STEPS.length; btns[n].focus(); go(n);
      });
      nodes.appendChild(b); return b;
    });
    // Rock trail: a few small rocks on each arc, drifting from island i to island i + 1 around the ring.
    var trail = [], PER = 3, R = 160, GAPDEG = 19, SIZE = 16;
    var rockSz = {}; $$('.mm__links defs path').forEach(function (p) { rockSz[p.id] = parseFloat(p.dataset.s); });
    STEPS.forEach(function (_, arc) {
      for (var k = 0; k < PER; k++) {
        var id = 'rb' + ((arc * 4 + k * 5) % 15 + 1), el = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        el.setAttribute('href', '#' + id); trailG.appendChild(el);
        trail.push({ el: el, arc: arc, k: k, sc: (SIZE * (.8 + ((arc + k) % 3) * .15) / (rockSz[id] || 50)).toFixed(3), rot: (arc * 73 + k * 119) % 360 });
      }
    });
    var placeTrail = function (t) {
      var span = 360 / STEPS.length - 2 * GAPDEG;
      trail.forEach(function (r) {
        var u = (r.k / PER + t) % 1, deg = -90 + r.arc * 360 / STEPS.length + GAPDEG + span * u, a = deg * Math.PI / 180;
        var wob = Math.sin((u + r.k) * Math.PI * 2) * 3; // a little off the line
        r.el.setAttribute('transform', 'translate(' + (200 + (R + wob) * Math.cos(a)).toFixed(1) + ' ' + (200 + (R + wob) * Math.sin(a)).toFixed(1) + ') rotate(' + (r.rot + u * 90).toFixed(0) + ') scale(' + r.sc + ')');
        r.el.style.opacity = Math.min(1, Math.sin(u * Math.PI) * 2.2).toFixed(2); // fade in leaving one island, out arriving at the next
      });
    };
    placeTrail(.17);
    if (!reduce) {
      var tRaf = 0, tStart = 0, tOn = false;
      var tick = function (now) { if (!tStart) tStart = now; placeTrail(((now - tStart) / 4200) % 1); tRaf = tOn ? requestAnimationFrame(tick) : 0; };
      new IntersectionObserver(function (es) {
        tOn = es[0].isIntersecting;
        if (tOn && !tRaf) tRaf = requestAnimationFrame(tick);
      }).observe(loop);
    }
    function go(i) {
      if (i === cur) return; cur = i; var s = STEPS[i];
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; b.classList.toggle('is-done', j < i); });
      trail.forEach(function (r) { r.el.classList.toggle('is-done', r.arc < i); });
      lK.textContent = s.t;
      list.innerHTML = s.li.map(function (l) { return '<li class="' + l[0] + '">' + l[1] + '</li>'; }).join('');
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    go(0);
    if (!reduce && 'IntersectionObserver' in window) {
      var lio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && !timer && cur === 0) timer = setInterval(function () { go((cur + 1) % STEPS.length); if (cur === STEPS.length - 1) stop(); }, 2600);
          if (!en.isIntersecting) stop();
        });
      }, { threshold: .5 });
      lio.observe(loop);
    }
  }


  /* ---------- lightbox ---------- */
  var lb = $('.lightbox'), lbImg = $('img', lb);
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (!z) return;
    lbImg.src = z.dataset.zoom; lbImg.alt = z.getAttribute('aria-label') || '';
    if (lb.showModal) lb.showModal(); else window.open(z.dataset.zoom);
    track('bonk_zoom', { src: z.dataset.zoom });
  });
  $('.lightbox__close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
})();
