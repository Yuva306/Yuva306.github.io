/* UTS case study: interactions. Plain JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var el = function (tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  var SVG = 'http://www.w3.org/2000/svg';
  var sv = function (tag, attrs, text) { var n = document.createElementNS(SVG, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (name, params) { if (window.trackEvent) window.trackEvent(name, Object.assign({ project_slug: 'uts' }, params || {})); };

  /* ---------- tabs / segmented control ---------- */
  function tabs(root, sel, onSelect, start) {
    var btns = $$(sel, root);
    var thumb = $('.seg__thumb', root);
    if (thumb) root.style.setProperty('--n', btns.length);
    function pick(i, user) {
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      if (thumb) root.style.setProperty('--i', i);
      onSelect(i, user);
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i, true); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return; e.preventDefault();
        var n = (i + d + btns.length) % btns.length; btns[n].focus(); pick(n, true);
      });
    });
    pick(start || 0, false);
    return pick;
  }

  /* ---------- tooltip ---------- */
  var tip = $('.tip');
  function moveTip(e) { var p = e.touches ? e.touches[0] : e; tip.style.left = p.clientX + 'px'; tip.style.top = p.clientY + 'px'; }
  function bindTip(node, html) {
    node.addEventListener('mouseenter', function (e) { tip.innerHTML = html; tip.classList.add('is-on'); moveTip(e); });
    node.addEventListener('mousemove', moveTip);
    node.addEventListener('mouseleave', function () { tip.classList.remove('is-on'); });
  }

  /* ---------- toast ---------- */
  var toast = $('.toast'), toastT;
  function say(msg) { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 1800); }

  /* ---------- reveal + in-view ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); if (en.target._onIn) en.target._onIn(); } });
  }, { threshold: .2, rootMargin: '0px 0px -8% 0px' }) : null;
  function watch(n, fn) { if (fn) n._onIn = fn; if (io) io.observe(n); else { n.classList.add('in'); if (fn) fn(); } }
  $$('.h2, .lead, .why li, .finds li, .proto__c, .purpose__card, .ticket-head, .constraints').forEach(function (n) { n.classList.add('rv'); watch(n); });
  $$('[data-stub]').forEach(function (n) { watch(n); });

  /* ---------- nav + rail ---------- */
  var nav = $('.topnav'), rail = $('.rail'), lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    nav.classList.toggle('is-hidden', y > 200 && y > lastY);
    rail.classList.toggle('is-hidden', y < window.innerHeight * .6);
    lastY = y;
  }, { passive: true });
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

  /* ---------- count-up ---------- */
  $$('[data-count]').forEach(function (b) {
    var to = +b.dataset.count, dec = +(b.dataset.dec || 0);
    var fmt = function (v) { return v.toFixed(dec); };
    b.textContent = reduce ? fmt(to) : fmt(0);
    watch(b, function () {
      if (reduce) return;
      var t0 = performance.now(), dur = 1100;
      (function step(t) { var k = Math.min(1, (t - t0) / dur); b.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  });

  /* ---------- process gantt (21 days) ---------- */
  var PHASES = [
    { t: 'Understanding', s: 0, w: 7, d: 'Analysing the app through observation and user testing to find where it gets in the way.', m: ['HTA', 'SHERPA', 'Nielsen heuristics', 'Effectiveness', 'Efficiency', 'SUS', 'NASA-TLX', 'Eye tracking'], to: '#users' },
    { t: 'Data consolidation', s: 6, w: 3.5, d: 'Interpreting what we gathered to define the scope of the work.', m: ['Key findings', 'Design opportunities'], to: '#problems' },
    { t: 'Ideation', s: 8, w: 6.5, d: 'Optimising user flows, setting a visual language and prototyping at low fidelity.', m: ['Redesigned IA', 'Visual language', 'Wireframes'], to: '#structure' },
    { t: 'Prototype', s: 13, w: 4, d: 'A first high-fidelity prototype to test further.', m: ['Redesigned screens', 'User flows'], to: '#screens' },
    { t: 'Evaluation', s: 16.5, w: 2.5, d: 'Testing the redesign against the original to find flaws.', m: ['Eye tracking', 'SUS', 'NASA-TLX'], to: '#evaluation' },
    { t: 'Re-iteration', s: 18.6, w: 2.4, d: 'Fixing the errors evaluation surfaced, then finishing the screens.', m: ['Final screens'], to: '#flows' }
  ];
  var gantt = $('[data-gantt]');
  if (gantt) {
    var rows = $('.gantt__rows', gantt), det = $('.gantt__detail', gantt);
    PHASES.forEach(function (p, i) {
      var b = el('button', 'gbar', p.t); b.type = 'button'; b.setAttribute('role', 'tab');
      b.style.setProperty('--s', 'min(' + (p.s / 21 * 100).toFixed(2) + '%, calc(100% - 132px))');
      b.style.setProperty('--w', (p.w / 21 * 100).toFixed(2) + '%');
      rows.appendChild(b);
    });
    tabs(rows, '.gbar', function (i, user) {
      var p = PHASES[i];
      det.innerHTML = '<span class="gd__n">0' + (i + 1) + '</span><p class="gd__t">' + p.t + '</p><p class="gd__d">' + p.d + ' <a href="' + p.to + '">Jump there ↓</a></p><ul class="chips">' + p.m.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      if (user) track('uts_phase', { phase: p.t });
    });
  }

  /* ---------- participant dots ---------- */
  $$('[data-dots]').forEach(function (d) {
    var c = d.dataset.dots.split(',').map(Number), k = 0;
    for (var g = 0; g < 2; g++) {
      if (g) d.appendChild(el('i', 'gap'));
      for (var j = 0; j < c[g]; j++) { var dot = el('i', g ? 'e' : 'n'); dot.style.transitionDelay = (k++ * 35) + 'ms'; bindTip(dot, g ? 'Expert user' : 'Novice user'); d.appendChild(dot); }
    }
    watch(d);
  });

  /* ---------- SHERPA ---------- */
  var ERR = [{ k: 'Action', v: 13 }, { k: 'Check', v: 4 }, { k: 'Information', v: 15 }, { k: 'Retrieval', v: 6 }, { k: 'Selection', v: 2 }];
  var ERRCARDS = [
    { id: 'HTA 1 · 2.1', type: 'Action', mode: 'Operation incomplete', text: 'To “book and print”, users book on the phone, then print at the station’s ticket machine. They can’t find how or where to print.' },
    { id: 'HTA 1 · 8 → 12', type: 'Check', mode: 'Check omitted', text: 'R-Wallet is selected by default. Users tapped “Book ticket” without noticing, and money left the wallet with no check.' },
    { id: 'HTA 2 · 5', type: 'Action', mode: 'Check omitted', text: 'Picking a station is confusing: labels look like text fields, and the real field doesn’t.' },
    { id: 'HTA 3 · 1', type: 'Action', mode: 'Operation too much', text: 'Users have to open every window and tab to find the default settings.' },
    { id: 'HTA 4 · 1', type: 'Information', mode: 'Communication incomplete', text: '“Show ticket” is on the home screen, but with no hierarchy among so many options, it gets ignored.' },
    { id: 'HTA 5 · 4', type: 'Check', mode: 'Check omitted', text: 'No way to change the payment mode on the summary page during quick booking.' }
  ];
  var sherpa = $('[data-sherpa]');
  if (sherpa) {
    var hb = $('.hbars', sherpa), cards = $('.errcards', sherpa), filt = $('.sherpa__filter', sherpa);
    $('[data-total]', sherpa).textContent = ERR.reduce(function (a, e) { return a + e.v; }, 0);
    var all = el('button', 'hbar', '<span class="hbar__l">All types</span><span class="hbar__t"></span>'); all.type = 'button'; all.setAttribute('role', 'tab'); all.hidden = true;
    ERR.forEach(function (e) {
      var p = (e.v / 15 * 82).toFixed(1) + '%';
      var b = el('button', 'hbar', '<span class="hbar__l">' + e.k + '</span><span class="hbar__t" style="--p:' + p + '"><span class="hbar__f"></span><span class="hbar__v">' + e.v + '</span></span>');
      b.type = 'button'; b.setAttribute('role', 'tab'); hb.appendChild(b);
    });
    watch(hb);
    var cur = -1;
    function renderCards(type) {
      var list = ERRCARDS.filter(function (c) { return !type || c.type === type; });
      filt.textContent = type ? '· ' + type + ' errors' : '';
      cards.innerHTML = list.length ? list.map(function (c, i) {
        return '<article class="errcard" style="animation-delay:' + i * 50 + 'ms"><p class="errcard__h"><span>' + c.id + '</span><span class="errcard__type">' + c.type + '</span></p><p class="errcard__m">' + c.mode + '</p><p>' + c.text + '</p></article>';
      }).join('') : '<p class="errcards__empty">No recurring example of this type in our five tasks. These errors showed up once each.</p>';
    }
    var hbars = $$('.hbar', hb);
    hbars.forEach(function (b, i) {
      b.addEventListener('click', function () {
        cur = cur === i ? -1 : i;
        hbars.forEach(function (x, j) { x.setAttribute('aria-selected', String(j === cur)); });
        renderCards(cur < 0 ? null : ERR[cur].k);
        track('uts_sherpa_filter', { type: cur < 0 ? 'all' : ERR[cur].k });
      });
    });
    renderCards(null);
  }

  /* ---------- heuristics ---------- */
  var HEUR = [
    ['Visibility of system status', ['Selected tab isn’t distinct', 'No feedback on button press', 'Clickable and non-clickable look alike', 'Pop-ups go unnoticed']],
    ['Consistency', ['Too many levels of emphasis', 'Titles louder than action buttons', 'Taskbar changes from screen to screen', 'A few orphan pages']],
    ['Aesthetic and minimalist design', ['Cluttered home page with no grid', 'Icons unclear, over-detailed, mismatched', 'Over-detailed app logo']],
    ['Mental model accuracy', ['Complicated information hierarchy', 'Same colours, unrelated meanings', 'Jargon: “season” ticket, “superfast surcharge”']],
    ['User control', ['No back button on several screens', 'R-Wallet payment completes with no check']],
    ['Error prevention', ['No payment confirmation', 'No check before R-Wallet deduction']],
    ['Recognition rather than recall', ['Chosen ticket details not shown throughout', 'No progress shown during a transaction']],
    ['Help and documentation', ['No navigation help', 'Not searchable']],
    ['Skill level', ['Doesn’t anticipate user actions', 'Speed needs prior familiarity']]
  ];
  var heur = $('[data-heur]');
  if (heur) HEUR.forEach(function (h, i) {
    var c = el('article', 'hcard', '<div class="hcard__top"><h3>' + h[0] + '</h3><span class="hcard__n">' + h[1].length + '</span></div><div class="hcard__meter">' + h[1].map(function (_, j) { return '<i style="transition-delay:' + (200 + j * 90) + 'ms"></i>'; }).join('') + '</div><ul>' + h[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>');
    c.classList.add('rv'); c.style.transitionDelay = (i % 3) * 70 + 'ms';
    heur.appendChild(c); watch(c);
  });

  /* ---------- effectiveness / efficiency dot plot ---------- */
  var EE = [
    { n: [[0, 130], [0, 142], [0, 92], [0, 158], [1, 100]], e: [[1, 35], [1, 124], [1, 63], [1, 104], [0, 105]],
      note: 'The label “monthly pass” is hidden behind jargon, so only 1 novice in 5 finished. On rarely used tasks like this, experts had only a slight edge.' },
    { n: [[1, 26], [1, 21], [1, 28], [1, 30], [0, 40]], e: [[1, 43], [1, 26], [0, 32], [1, 60], [1, 42]],
      note: 'Most people finished, but times were all over the place. On rarely used tasks, speed varied almost randomly between novices and experts.' }
  ];
  var ee = $('[data-ee]');
  if (ee) {
    var narrow = ee.clientWidth < 600;
    var W = narrow ? 400 : 760, H = 230, L = narrow ? 56 : 86, R = narrow ? 12 : 190, X = function (s) { return L + s / 160 * (W - L - R); };
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Task completion and time for novice and expert users' });
    var ax = sv('g', { class: 'axis' });
    [0, 40, 80, 120, 160].forEach(function (t) { ax.appendChild(sv('line', { x1: X(t), x2: X(t), y1: 30, y2: 196 })); ax.appendChild(sv('text', { x: X(t), y: 216, 'text-anchor': 'middle' }, t + 's')); });
    svg.appendChild(ax);
    var ROWS = [{ k: 'n', y: 72, lbl: 'Novice', c: 'var(--nov)' }, { k: 'e', y: 154, lbl: 'Expert', c: 'var(--exp)' }];
    var stats = {};
    ROWS.forEach(function (r) {
      svg.appendChild(sv('text', { class: 'rowlbl', x: 0, y: r.y + 4 }, r.lbl));
      var st = narrow ? sv('text', { class: 'stat', x: 0, y: r.y + 22 }) : sv('text', { class: 'stat', x: W - R + 24, y: r.y + 4 }); svg.appendChild(st); stats[r.k] = st;
      r.pts = [];
      for (var i = 0; i < 5; i++) {
        var g = sv('g'), c = sv('circle', { class: 'pt', cx: X(0), cy: r.y, r: 9, 'stroke-width': 2.5 }), hit = sv('circle', { class: 'hit', cx: X(0), cy: r.y, r: 16 });
        g.appendChild(c); g.appendChild(hit); svg.appendChild(g); r.pts.push({ c: c, hit: hit });
      }
    });
    $('.ee__plot', ee).appendChild(svg);
    var drawEE = function (ti) {
      var d = EE[ti];
      ROWS.forEach(function (r) {
        var data = d[r.k], placed = [];
        var done = data.filter(function (x) { return x[0]; }), avg = data.reduce(function (a, x) { return a + x[1]; }, 0) / 5;
        stats[r.k].innerHTML = '';
        stats[r.k].appendChild(sv('tspan', { class: 'b' }, done.length + '/5'));
        if (narrow) { stats[r.k].appendChild(sv('tspan', {}, ' done')); stats[r.k].appendChild(sv('tspan', { x: 0, dy: 15 }, 'avg ' + Math.round(avg) + 's')); }
        else stats[r.k].appendChild(sv('tspan', {}, ' finished · avg ' + Math.round(avg) + 's'));
        data.forEach(function (x, i) {
          var cx = X(x[1]), cy = r.y;
          placed.forEach(function (p) { if (Math.abs(p.x - cx) < 18 && p.y === cy) cy = r.y + (placed.length % 2 ? -18 : 18); });
          placed.push({ x: cx, y: cy });
          var p = r.pts[i];
          p.c.setAttribute('cx', cx); p.c.setAttribute('cy', cy); p.hit.setAttribute('cx', cx); p.hit.setAttribute('cy', cy);
          p.c.setAttribute('fill', x[0] ? r.c : '#fff'); p.c.setAttribute('stroke', x[0] ? '#fff' : r.c);
          p.c.style.cx = cx; p.c.style.cy = cy;
          var uid = r.k === 'n' ? i + 1 : i + 6;
          p.hit.onmouseenter = function (e) { tip.innerHTML = '<b>User ' + uid + ' · ' + r.lbl + '</b>' + x[1] + 's · ' + (x[0] ? 'finished' : 'did not finish'); tip.classList.add('is-on'); moveTip(e); };
          p.hit.onmousemove = moveTip; p.hit.onmouseleave = function () { tip.classList.remove('is-on'); };
        });
      });
      $('.ee__insight', ee).textContent = d.note;
    };
    tabs($('.seg', ee), 'button', function (i, user) { drawEE(i); if (user) track('uts_task_toggle', { task: i }); });
  }

  /* ---------- SUS ---------- */
  var SUS = {
    before: { n: [20, 7.5, 27.5, 10, 30], e: [45, 35, 40, 55, 50] },
    after: { n: [65.5, 59, 70], e: [74, 78.5, 73] }
  };
  function buildSus(box) {
    box.innerHTML = '<div class="sus__head"><span class="k" style="margin:0">Score per user</span><span class="sus__avg"><span data-avg>0</span><small>average</small></span></div><div class="sus__plot"><div data-grps></div><i class="ref ref--bench" style="--x:.68"><span>68 benchmark</span></i><i class="ref ref--avg"><span>avg</span></i></div>';
    var grps = $('[data-grps]', box), refAvg = $('.ref--avg', box), avgEl = $('[data-avg]', box);
    var rowsN = [], rowsE = [];
    [['Novice', 'n', rowsN], ['Expert', 'e', rowsE]].forEach(function (g) {
      var wrap = el('div', 'sus__grp', '<p class="sus__glbl">' + g[0] + ' users</p>');
      for (var i = 0; i < 5; i++) {
        var row = el('div', 'sus__row', '<span class="sus__u"></span><span class="sus__t"><span class="sus__f ' + g[1] + '"></span><span class="sus__v"></span></span>');
        wrap.appendChild(row); g[2].push(row);
      }
      grps.appendChild(wrap);
    });
    return function (set) {
      var d = SUS[set], u = 1, all = d.n.concat(d.e), avg = all.reduce(function (a, b) { return a + b; }, 0) / all.length;
      [[rowsN, d.n], [rowsE, d.e]].forEach(function (pair) {
        pair[0].forEach(function (row, i) {
          var v = pair[1][i];
          row.hidden = v == null;
          if (v == null) return;
          $('.sus__u', row).textContent = 'User ' + (u++);
          $('.sus__t', row).style.setProperty('--p', v + '%');
          $('.sus__v', row).textContent = v;
        });
      });
      refAvg.style.setProperty('--x', avg / 100);
      $('span', refAvg).textContent = 'avg ' + Math.round(avg);
      avgEl.textContent = Math.round(avg);
    };
  }
  $$('[data-sus]').forEach(function (box) {
    var set = buildSus(box), mode = box.dataset.sus;
    var start = function () { set(mode === 'toggle' ? 'before' : 'before'); };
    // bars grow from zero when scrolled into view
    $$('.sus__t', box).forEach(function (t) { t.style.setProperty('--p', '0%'); });
    if (mode === 'toggle') {
      var tg = $('[data-sus-toggle]'), shown = 0;
      watch(box, function () { set(shown ? 'after' : 'before'); });
      tabs(tg, 'button', function (i, user) { shown = i; if (box.classList.contains('in') || user) set(i ? 'after' : 'before'); if (user) track('uts_sus_toggle', { set: i ? 'redesign' : 'existing' }); });
    } else watch(box, start);
  });

  /* ---------- NASA-TLX radar ---------- */
  var TLX = [['Mental demand', 65.83], ['Physical demand', 27.5], ['Temporal demand', 50], ['Performance', 44.17], ['Effort', 51.67], ['Frustration', 54.5]];
  var tlx = $('[data-tlx]');
  if (tlx) {
    var cx = 200, cy = 190, RR = 130, N = TLX.length;
    var pt = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    var s = sv('svg', { viewBox: '0 0 400 380', role: 'img', 'aria-label': 'NASA-TLX workload scores: ' + TLX.map(function (t) { return t[0] + ' ' + t[1]; }).join(', ') });
    [25, 50, 75, 100].forEach(function (v) {
      s.appendChild(sv('polygon', { class: 'grid', points: TLX.map(function (_, i) { return pt(i, RR * v / 100).join(','); }).join(' ') }));
      s.appendChild(sv('text', { class: 'ring', x: cx + 4, y: cy - RR * v / 100 + 10 }, v));
    });
    TLX.forEach(function (t, i) {
      var e = pt(i, RR); s.appendChild(sv('line', { class: 'spoke', x1: cx, y1: cy, x2: e[0], y2: e[1] }));
      var l = pt(i, RR + 28), anchor = Math.abs(l[0] - cx) < 5 ? 'middle' : l[0] > cx ? 'start' : 'end';
      s.appendChild(sv('text', { class: 'lbl', x: l[0], y: l[1] - 2, 'text-anchor': anchor }, t[0]));
      s.appendChild(sv('text', { class: 'val', x: l[0], y: l[1] + 13, 'text-anchor': anchor }, t[1]));
    });
    s.appendChild(sv('polygon', { class: 'shape', points: TLX.map(function (t, i) { return pt(i, RR * t[1] / 100).join(','); }).join(' ') }));
    TLX.forEach(function (t, i) {
      var p = pt(i, RR * t[1] / 100), g = sv('g');
      g.appendChild(sv('circle', { class: 'pt', cx: p[0], cy: p[1], r: 5.5 }));
      var hit = sv('circle', { cx: p[0], cy: p[1], r: 16, fill: 'transparent' }); g.appendChild(hit);
      bindTip(hit, '<b>' + t[0] + '</b>' + t[1] + ' / 100');
      s.appendChild(g);
    });
    tlx.appendChild(s); watch(tlx);
  }

  /* ---------- problems → opportunities ---------- */
  var PROBS = ['Low learnability: novices perform poorly', 'No checks at critical points, like final payment', 'Information organised in a complicated, hard-to-navigate way', 'Cluttered, unappealing visual language'];
  var OPPS = [
    ['Streamline experience', 'Serve novices and experts alike; include help and guidance', [0]],
    ['Reduce cognitive load', 'Fewer steps per task; summaries instead of memory', [0, 2]],
    ['Intuitive actions', 'Familiar gestures and simple, consistent names', [0]],
    ['Effective feedback', 'Immediate cues, like colour change and animation, for every action', [0, 1]],
    ['Error prevention', 'Confirmation prompts and deliberate interactions', [1]],
    ['Navigational structure', 'An organised structure with easy access to key features', [2]],
    ['Consistency', 'A design system so visuals and positions stay predictable', [2, 3]],
    ['Aesthetic improvement', 'A clean, appealing, recognisable visual language', [3]]
  ];
  var map = $('[data-map]');
  if (map) {
    var pl = $('.map__probs', map), ol = $('.map__opps', map), wires = $('.map__wires', map);
    PROBS.forEach(function (p) { var li = el('li'), b = el('button', 'prob', p); b.type = 'button'; li.appendChild(b); pl.appendChild(li); });
    OPPS.forEach(function (o) { ol.appendChild(el('li', 'opp', '<b>' + o[0] + '</b><span>' + o[1] + '</span>')); });
    var probEls = $$('.prob', map), oppEls = $$('.opp', map), paths = [];
    function drawWires() {
      if (getComputedStyle(wires).display === 'none') return;
      var box = wires.getBoundingClientRect();
      wires.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      wires.innerHTML = ''; paths = [];
      OPPS.forEach(function (o, oi) {
        o[2].forEach(function (pi) {
          var a = probEls[pi].getBoundingClientRect(), b = oppEls[oi].getBoundingClientRect();
          var y1 = a.top + a.height / 2 - box.top, y2 = b.top + b.height / 2 - box.top, w = box.width;
          var path = sv('path', { d: 'M0,' + y1 + ' C' + w * .55 + ',' + y1 + ' ' + w * .45 + ',' + y2 + ' ' + w + ',' + y2 });
          path._p = pi; wires.appendChild(path); paths.push(path);
        });
      });
    }
    function focus(pi) {
      map.classList.toggle('has-on', pi >= 0);
      probEls.forEach(function (p, i) { p.classList.toggle('is-on', i === pi); });
      oppEls.forEach(function (o, i) { o.classList.toggle('is-on', OPPS[i][2].indexOf(pi) >= 0); });
      paths.forEach(function (p) { p.classList.toggle('is-on', p._p === pi); });
    }
    probEls.forEach(function (p, i) {
      p.addEventListener('mouseenter', function () { focus(i); });
      p.addEventListener('focus', function () { focus(i); });
      p.addEventListener('click', function () { focus(p.classList.contains('is-on') && map._clicked === i ? -1 : i); map._clicked = i; });
    });
    map.addEventListener('mouseleave', function () { focus(-1); });
    drawWires();
    window.addEventListener('resize', drawWires);
    if (document.fonts) document.fonts.ready.then(drawWires);
  }

  /* ---------- flows (GIFs load on demand) ---------- */
  var FLOWS = [['rec_book_old', 'rec_book_new'], ['rec_view_old', 'rec_view_new']];
  var flowTg = $('[data-flow]'), flowBtns = $$('.flow__play');
  if (flowTg) {
    flowBtns.forEach(function (b, k) {
      b.addEventListener('click', function () {
        var img = $('img', b), name = b._name;
        if (b.classList.contains('is-playing')) { img.src = 'assets/' + name + '.jpg'; b.classList.remove('is-playing'); $('.flow__btn', b).textContent = '▶ Play'; return; }
        b.classList.add('is-loading'); $('.flow__btn', b).textContent = 'Loading…';
        var g = new Image(); g.onload = function () { img.src = g.src; b.classList.remove('is-loading'); b.classList.add('is-playing'); $('.flow__btn', b).textContent = '❚❚ Stop'; };
        g.src = 'assets/' + name + '.gif';
        track('uts_flow_play', { flow: name });
      });
    });
    tabs(flowTg, 'button', function (i) {
      flowBtns.forEach(function (b, k) {
        b._name = FLOWS[i][k]; b.classList.remove('is-playing', 'is-loading');
        var img = $('img', b); img.src = 'assets/' + b._name + '.jpg';
        img.alt = (k ? 'Redesigned' : 'Existing') + ' app, ' + (i ? 'viewing a ticket' : 'booking a ticket');
        $('.flow__btn', b).textContent = '▶ Play';
      });
    });
  }

  /* ---------- pan / zoom viewer ---------- */
  $$('[data-pz]').forEach(function (root) {
    var view = $('.pz__view', root), img = $('.pz__img', root);
    var s = 1, x = 0, y = 0, minS = 1, maxS = 6, pts = {}, last = null, pinch = null;
    function size() { return { vw: view.clientWidth, vh: view.clientHeight, iw: view.clientWidth, ih: view.clientWidth * img.naturalHeight / (img.naturalWidth || 1) }; }
    function fitScale() { var d = size(); return Math.min(1, d.vh / d.ih) || 1; }
    function clamp() {
      var d = size(), w = d.iw * s, h = d.ih * s;
      x = w <= d.vw ? (d.vw - w) / 2 : Math.min(0, Math.max(d.vw - w, x));
      y = h <= d.vh ? (d.vh - h) / 2 : Math.min(0, Math.max(d.vh - h, y));
    }
    function apply(anim) { clamp(); root.classList.toggle('is-anim', !!anim); img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
    function zoomAt(ns, cx, cy, anim) { ns = Math.max(minS, Math.min(maxS, ns)); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; apply(anim); }
    function reset(anim) { var d = size(); minS = fitScale(); s = d.vw < 640 ? Math.max(minS, d.vh / d.ih) : minS; x = 0; y = 0; apply(anim); }
    function centre() { return [view.clientWidth / 2, view.clientHeight / 2]; }
    if (img.complete && img.naturalWidth) reset(); else img.addEventListener('load', function () { reset(); });
    window.addEventListener('resize', function () { var was = s === minS; minS = fitScale(); if (was || s < minS) s = minS; apply(); });
    $('[data-pz-in]', root).addEventListener('click', function () { var c = centre(); zoomAt(s * 1.5, c[0], c[1], true); track('uts_ia_zoom', { dir: 'in' }); });
    $('[data-pz-out]', root).addEventListener('click', function () { var c = centre(); zoomAt(s / 1.5, c[0], c[1], true); });
    $('[data-pz-reset]', root).addEventListener('click', function () { reset(true); });
    view.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault(); var r = view.getBoundingClientRect();
      zoomAt(s * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    view.addEventListener('dblclick', function (e) { var r = view.getBoundingClientRect(); zoomAt(s * 2, e.clientX - r.left, e.clientY - r.top, true); });
    view.addEventListener('keydown', function (e) {
      var c = centre(), k = e.key, step = 60;
      if (k === '+' || k === '=') zoomAt(s * 1.5, c[0], c[1], true);
      else if (k === '-') zoomAt(s / 1.5, c[0], c[1], true);
      else if (k === '0') reset(true);
      else if (k === 'ArrowLeft') { x += step; apply(true); } else if (k === 'ArrowRight') { x -= step; apply(true); }
      else if (k === 'ArrowUp') { y += step; apply(true); } else if (k === 'ArrowDown') { y -= step; apply(true); }
      else return;
      e.preventDefault();
    });
    view.addEventListener('pointerdown', function (e) {
      view.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pts);
      if (ids.length === 1) { last = [e.clientX, e.clientY]; root.classList.add('is-dragging'); }
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: s }; }
    });
    view.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pts), r = view.getBoundingClientRect();
      if (ids.length >= 2 && pinch) {
        var a = pts[ids[0]], b = pts[ids[1]];
        zoomAt(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      } else if (last) { x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY]; apply(); }
    });
    function up(e) {
      var rest = {}; Object.keys(pts).forEach(function (k) { if (k !== String(e.pointerId)) rest[k] = pts[k]; }); pts = rest;
      var ids = Object.keys(pts);
      if (ids.length < 2) pinch = null;
      if (ids.length === 1) last = pts[ids[0]].slice(); else { last = null; root.classList.remove('is-dragging'); }
    }
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  });

  /* ---------- lightbox ---------- */
  var lb = $('.lightbox'), lbImg = $('img', lb);
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (!z) return;
    lbImg.src = z.dataset.zoom; lbImg.alt = z.getAttribute('aria-label') || '';
    if (lb.showModal) lb.showModal(); else window.open(z.dataset.zoom);
    track('uts_zoom', { src: z.dataset.zoom });
  });
  $('.lightbox__close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
})();
