/* Smart Seva case study — interactions. Everything renders a sensible default without motion. */
(function () {
  'use strict';
  var A = 'assets/';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function h(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function browser(src, alt, dark) {
    return '<div class="browser' + (dark ? ' browser--dark' : '') + '"><span class="browser__bar"><i></i><i></i><i></i></span><img class="zoom" src="' + A + src + '.webp" alt="' + (alt || '') + '" loading="lazy" width="2000" height="1422"></div>';
  }
  function phone(src, alt) {
    return '<figure class="phone"><img class="zoom" src="' + A + src + '.webp" alt="' + (alt || '') + '" loading="lazy" width="780" height="1688"></figure>';
  }

  /* Accessible tab group helper: buttons with role=tab; arrow keys move; onSelect(i) */
  function tabs(buttons, onSelect, start) {
    var cur = start || 0;
    function sel(i, focus) {
      cur = i;
      buttons.forEach(function (b, j) { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
      if (focus) buttons[i].focus();
      onSelect(i);
    }
    buttons.forEach(function (b, i) {
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { sel(i); });
      b.addEventListener('keydown', function (e) {
        var n = null, N = buttons.length;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (cur + 1) % N;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (cur + N - 1) % N;
        else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = N - 1;
        if (n !== null) { e.preventDefault(); sel(n, true); }
      });
    });
    sel(cur);
    return sel;
  }

  /* ================= DATA ================= */
  var ROLES = [
    { id: 'co', name: 'Chief Officer', short: 'Chief Officer', img: 'role_co', share: 10, count: '1 in Palghar',
      desc: 'Runs the Nagarpalika as a whole: administration, finances and coordination with the State.',
      duties: 'Monitors all departments, reviews KPIs, tracks escalations and generates executive reports. Oversight, not hands-on resolution.',
      pain: 'Wants assurance that work is on track, but with no central record the only option is checking in verbally with Managers: slow, inconsistent and reliant on memory.',
      p: [['See overview of all departments', 'Spot tickets needing attention', 'Compare department performance'], ['Monitor employee workload', 'Search and find a ticket', 'View tickets on the map', 'Open an employee’s profile'], ['Generate report', 'Request an update', 'Flag a ticket', 'Raise a new complaint']],
      sk: [['sk_co1', 'Overview of progress for monitoring'], ['sk_co2', 'Personnel-level monitoring'], ['sk_co3', 'Tracking and finding raised tickets'], ['sk_co4', 'Spatial tracking']], ia: 'ia_co' },
    { id: 'dh', name: 'Department Head', short: 'Dept Head', img: 'role_dh', share: 20, count: '~10 in Palghar',
      desc: 'Plans, budgets and delivers their department’s works and services.',
      duties: 'Monitors department performance, approves escalations, allocates resources and reviews compliance. Closer to the ground, but still managing through others.',
      pain: 'Same as the Chief Officer: no direct way to verify progress, so assurance depends on what Managers remember and report upward.',
      p: [['See department overview', 'Monitor manager workload', 'Spot overdue tickets'], ['Search and filter department tickets', 'View tickets on the map', 'Open an employee’s profile'], ['Generate report', 'Request an update', 'Flag a ticket', 'Raise a new complaint']],
      sk: [['sk_dh1', 'Department-level progress overview'], ['sk_dh2', 'Manager-level workload monitoring']], ia: 'ia_dh' },
    { id: 'mgr', name: 'Manager', short: 'Manager', img: 'role_mgr', share: 35, count: '~10 in Palghar',
      desc: 'Turns department plans into daily work across a zone. This is where complaints become task assignments.',
      duties: 'Assigns work to Supervisors, reviews daily progress and monitors pending complaints.',
      pain: 'Supervisors sometimes slack off and there’s no way to verify the work was done. Complaints arrive from different sources in different formats, so logging them consistently is hard.',
      p: [['Assign supervisor', 'Set ETR', 'Review before/after photos', 'Close ticket or mark redo'], ['Reassign a ticket', 'View supervisor workload'], ['Search and filter tickets', 'View tickets on the map', 'Monitor daily tasks', 'Request an update', 'Flag a ticket']],
      sk: [['sk_mgr1', 'Assigning and closing tickets'], ['sk_mgr2', 'Supervisor-level workload monitoring']], ia: 'ia_mgr' },
    { id: 'sup', name: 'Supervisor', short: 'Supervisor', img: 'role_sup', share: 80, count: '~25 in Palghar',
      desc: 'Leads labour teams on the ground and records the work done. Every other role’s process funnels down to them.',
      duties: 'Assigns field staff, verifies completed work and ensures compliance. Grievance handling practically is the job.',
      pain: 'Assignments come verbally or informally, with no record of what’s pending versus resolved, so it’s easy to lose track of several complaints at once.',
      p: [['Accept or decline assignment', 'View active tickets', 'Upload before/after photos', 'Request ticket closure'], ['Check new alerts', 'Find tickets on the map'], ['View profile', 'Flag a ticket']],
      sk: [['sk_sup1', 'Spatial tracking of assigned work'], ['sk_sup2', 'Uploading proof-of-work photos'], ['sk_sup3', 'Viewing assigned complaints']], ia: 'ia_sup' },
    { id: 'sh', name: 'Service Hub Operator', short: 'Service Hub', img: 'role_sh', share: 30, count: 'New role',
      desc: 'Created specifically for Smart Seva: the first checkpoint between an unstructured citizen complaint and the formal workflow.',
      duties: 'Reviews and verifies incoming complaints, assigns the department and raises them as tickets.',
      pain: 'Of all their day-to-day duties, the first version supported only department assignment. Approving, declining, prioritising and monitoring weren’t catered to.',
      p: [['Review incoming complaint', 'Check for duplicate', 'Raise ticket', 'Set priority', 'Confirm department and manager', 'Link to existing ticket', 'Decline invalid complaint'], ['View all raised tickets'], ['View profile', 'Flag a ticket']],
      sk: [['sk_sh1', 'Triaging and assigning incoming complaints'], ['sk_sh2', 'Reviewing all raised tickets']], ia: 'ia_sh' }
  ];

  /* ================= LIGHTBOX ================= */
  var lb = $('.lightbox'), lbImg = lb && $('img', lb);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('img.zoom');
    if (t && lb && lb.showModal) { lbImg.src = t.currentSrc || t.src; lbImg.alt = t.alt; lb.showModal(); }
  });
  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }
  function openImage(src, alt) { if (lb && lb.showModal) { lbImg.src = src; lbImg.alt = alt || ''; lb.showModal(); } }

  /* ================= REVEAL / IN-VIEW ================= */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.2 }) : null;
  function watch(el) { if (!el) return; if (io && !reduce) io.observe(el); else el.classList.add('in'); }

  /* ================= HERO KPI COUNT-UP ================= */
  (function () {
    var kp = $('.kpis'); if (!kp) return;
    var els = $$('[data-count]', kp);
    function run() {
      els.forEach(function (el) {
        var to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, t0 = null, D = 1200;
        function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / D, 1), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }
    if (reduce || !io) return;
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: .5 });
    o.observe(kp);
  })();

  watch($('.hbar'));

  /* Research stat cards: animate visuals + count the bar values up when they come into view */
  (function () {
    var box = $('[data-stats]'); if (!box) return;
    var nums = $$('[data-count]', box);
    function fmt(n) { // Indian digit grouping, e.g. 2,11,701
      var s = String(Math.round(n)), last = s.slice(-3), rest = s.slice(0, -3);
      return rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last : last;
    }
    function count() {
      nums.forEach(function (el) {
        var to = +el.dataset.count, t0 = null, D = 1400;
        function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / D, 1); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
        setTimeout(function () { el.textContent = fmt(to); }, D + 150);   // always land on the real value, even if frames were paused
      });
    }
    if (reduce || !('IntersectionObserver' in window)) { box.classList.add('in'); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { box.classList.add('in'); count(); o.disconnect(); } }, { threshold: 0.35 });
    o.observe(box);
  })();

  /* ================= INFORMATION FLOW: diagram builds up in 9 steps while pinned (order from the Figma slides) ================= */
  (function () {
    var story = $('[data-flowstory]'); if (!story) return;
    var els = $$('[data-s]', story), STEPS = 9, ticking = false;
    function update() {
      ticking = false;
      var r = story.getBoundingClientRect(), vh = window.innerHeight, span = r.height - vh, step;
      if (span <= 10) step = r.top < vh * 0.8 ? STEPS : 0;           // not pinned (phones / short screens): show it complete
      else {
        var p = Math.min(Math.max(-r.top / span, 0), 1);
        step = Math.min(STEPS, Math.floor(p / 0.85 * STEPS) + 1);       // step 1 shows as soon as it pins; the last ~15% holds the full diagram
      }
      els.forEach(function (el) { el.classList.toggle('is-in', +el.getAttribute('data-s') <= step); });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  })();

  /* ================= GAPS → OPPORTUNITIES: gaps always shown; opportunities appear one by one while pinned ================= */
  (function () {
    var box = $('[data-gaps]'); if (!box) return;
    var rows = $$('.gap', box), N = rows.length, ticking = false;
    function update() {
      ticking = false;
      var r = box.getBoundingClientRect(), vh = window.innerHeight, span = r.height - vh, shown;
      if (span <= 10) {                                   // not pinned (phones / short screens): reveal each row as it scrolls up
        shown = 0; rows.forEach(function (row, i) { if (row.getBoundingClientRect().top < vh * 0.7) shown = i + 1; });
      } else {
        var p = Math.min(Math.max(-r.top / span, 0), 1);   // first stretch of the pin: just the gaps; then one opportunity per step
        shown = Math.max(0, Math.min(N, Math.floor((p - 0.1) / 0.75 * N) + 1));
        if (p < 0.1) shown = 0;
      }
      rows.forEach(function (row, i) { row.classList.toggle('is-in', i < shown); });
      box.classList.toggle('has-opps', shown > 0);   // the column label appears with the first opportunity
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  })();

  /* ================= CONTEXT STORY: frames reveal one by one while pinned ================= */
  (function () {
    var story = $('[data-story]'); if (!story) return;
    var items = $$('.comic li', story), N = items.length, ticking = false;
    function update() {
      ticking = false;
      var r = story.getBoundingClientRect(), vh = window.innerHeight, span = r.height - vh, p;
      if (span <= 10) p = r.top < vh * 0.6 ? 1 : 0;           // not pinned (short screens): show the end state once in view
      else p = Math.min(Math.max(-r.top / span, 0), 1);
      // frames appear across the first ~70% of the pinned scroll, then the title + captions resolve
      var shown = Math.min(N, Math.floor(p / 0.7 * N + 0.35));
      items.forEach(function (li, i) { li.classList.toggle('is-in', i < shown); });
      story.classList.toggle('is-done', shown >= N && p >= 0.8);
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  })();

  /* ================= ROLES EXPLORER ================= */
  (function () {
    var root = $('[data-roles]'); if (!root) return;
    var tree = $('.rtree', root), svgL = $('.rtree__lines', root), panel = $('.role', root);
    // Reporting hierarchy: CO → Dept Head → Manager → Supervisor; the Service Operator reports straight to the CO.
    var LEVEL = [0, 1, 2, 3, 1], PARENT = [-1, 0, 1, 2, 0], INIT = ['CO', 'DH', 'MA', 'SU', 'SH'];
    var btns = ROLES.map(function (r, i) {
      var b = h('button', { class: 'rnode', 'aria-controls': 'role-panel', type: 'button', style: '--lvl:' + LEVEL[i] },
        '<span class="rnode__av" aria-hidden="true">' + INIT[i] + '</span><span class="rnode__txt"><b>' + r.name + '</b></span>');
      tree.appendChild(b); return b;
    });
    function drawTree() {
      var t = tree.getBoundingClientRect(), d = '';
      svgL.setAttribute('viewBox', '0 0 ' + t.width + ' ' + t.height);
      btns.forEach(function (b, i) {
        if (PARENT[i] < 0) return;
        var pa = btns[PARENT[i]].querySelector('.rnode__av').getBoundingClientRect(),
            ch = b.querySelector('.rnode__av').getBoundingClientRect(),
            x = pa.left + pa.width / 2 - t.left, y0 = pa.bottom - t.top + 4,
            y1 = ch.top + ch.height / 2 - t.top, x1 = ch.left - t.left - 3, r = 8;
        d += 'M' + x + ' ' + y0 + ' V' + (y1 - r) + ' Q' + x + ' ' + y1 + ' ' + (x + r) + ' ' + y1 + ' H' + x1 + ' ';
      });
      svgL.innerHTML = '<path d="' + d + '"/>';
    }
    window.addEventListener('resize', drawTree);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawTree);
    requestAnimationFrame(drawTree);
    var sel = tabs(btns, function (i) {
      var r = ROLES[i];
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
      $('.role__img', panel).src = A + r.img + '.webp';
      $('.role__count', panel).textContent = r.count;
      $('.role__name', panel).textContent = r.name;
      $('.role__duties', panel).textContent = r.duties;
      $('.role__pain', panel).textContent = r.pain;
      $('.rd__v', panel).textContent = '~' + r.share + '%';
      $('.role__donut', panel).setAttribute('aria-label', 'About ' + r.share + '% of their duties are grievance work');
      $('.rd__arc', panel).style.setProperty('--p', r.share);
      panel.setAttribute('aria-labelledby', '');
    }, 3);
  })();

  /* ================= HEURISTIC CHART ================= */
  (function () {
    var root = $('.heur'); if (!root) return;
    var H = [
      ['Visibility of system status', [['CO, DH, SH · Map › Legend', 'Legend colours overlap; a pin’s status can’t be read at a glance.']]],
      ['Match with the real world', [['CO, DH, Mgr · Activity Monitor', 'The wording implies complaint counts; it actually measures staff work completion.'], ['CO, DH · Reports › Daily Activity', 'Grouped by role, but users think in departments.']]],
      ['User control & freedom', []],
      ['Consistency & standards', [['CO, DH, Mgr · Reports, filters', 'Date pickers differ across the platform for the same task.'], ['CO, DH, SH · Map vs. cards vs. rows', 'Complaint details differ by view: rows show Manager and Staff, details don’t.'], ['CO, DH, SH · Map › View', 'A Labels checkbox exists only in Satellite view.'], ['CO, DH, SH · Map › Kebab menu', 'A kebab icon opens a legend; it signals “more actions”.'], ['Dashboards, reports, Supervisor', 'Overview counts look like filter chips but do nothing when clicked.'], ['CO, DH, SH · Map › View', '“Map” / “Satellite” titles confuse; maps conventionally use “Default”.']]],
      ['Error prevention', [['All five · Titlebar › Logout', 'Logout sits too upfront, easy to misclick, with no confirmation or undo.']]],
      ['Recognition over recall', [['Supervisor · My Activities', 'Activity cards give no location; users must remember which job it is.'], ['Mgr, Sup · Complaint card › Address', 'Address opens Google Maps; no overview map for assigning.'], ['Service Hub · Map', 'Map isn’t in the navigation; reachable only via a complaint’s location.']]],
      ['Flexibility & efficiency', [['CO, DH, Mgr · Ticket row', 'Columns can’t be sorted; no quick way to reorder.'], ['Supervisor (root)', 'Not built for phones, though field users work on one.'], ['Chief Officer (root)', 'Works per department but gets only an all-department view.'], ['CO, SH · Complaints', 'No “New complaint” option for these roles.']]],
      ['Aesthetic & minimalist design', [['All five · Titlebar', 'A permanent separate layer that wastes space and splits the hierarchy.'], ['All five · Complaints overview', 'Repeats the dashboard’s counts.'], ['CO, DH · Dashboard donut', 'Duplicates the complaints overview.'], ['All five · Complaint card › Sector', 'Sector duplicates the address.'], ['CO, DH, Mgr · Ticket row', 'Twelve fields compete for attention.'], ['CO, DH, SH · Map › Legend', 'Too many statuses to decode.'], ['All lists', 'Every complaint ever, unprioritised; urgent items are buried.']]],
      ['Help users recover from errors', []],
      ['Help & documentation', []]
    ];
    var max = 7, wrap = $('.heur__bars', root), head = $('.heur__head', root), list = $('.heur__list ul', root);
    var btns = H.map(function (x, i) {
      var n = x[1].length;
      var b = h('button', { class: 'hb', type: 'button', 'aria-label': (i + 1) + '. ' + x[0] + ': ' + n + ' findings' },
        '<span>' + (i + 1) + '. ' + x[0] + '</span><span class="hb__track" style="--w:' + (n / max * 100) + '%"><span class="hb__fill"></span></span><span class="hb__v">' + n + '</span>');
      if (!n) b.disabled = true;
      wrap.appendChild(b); return b;
    });
    watch(wrap);
    var live = btns.filter(function (b) { return !b.disabled; });
    tabs(live, function (k) {
      var i = btns.indexOf(live[k]), x = H[i];
      head.textContent = x[0] + ' · ' + x[1].length + (x[1].length === 1 ? ' finding' : ' findings');
      list.innerHTML = x[1].map(function (f) { return '<li><b>' + f[0] + '</b>' + f[1] + '</li>'; }).join('');
    }, live.indexOf(btns[7]));
  })();

  /* ================= KEY ISSUES MATRIX ================= */
  (function () {
    var root = $('.issues'); if (!root) return;
    var I = [
      ['Service Hub’s duties barely supported', [1, 0, 0], 'old_sh', 'Only department assignment was supported. Approving or declining tickets, setting priority and monitoring complaint flow weren’t catered to at all.'],
      ['Redundant, low-discoverability navigation', [1, 1, 1], 'old_nav', 'Navbar and titlebar repeat on every screen; tab labels appear only on hover and several icons look nearly identical.'],
      ['Content chunking breaks across tabs', [1, 1, 1], 'audit2', 'Similar information is split across tabs while unrelated information is lumped together.'],
      ['UI inconsistency across screens', [1, 1, 0], 'audit4', 'The same components (raised tickets, date pickers) look different on different screens, hurting learnability.'],
      ['No task prioritisation', [0, 1, 0], 'audit5', 'Nothing can be sorted or filtered by priority; users judge urgency themselves, so time-critical work is easy to miss.'],
      ['No search for tickets', [1, 1, 0], 'audit1', 'Tickets appear only as flat lists or card grids with no search; users scan every ticket manually.'],
      ['Dashboards don’t support monitoring', [1, 0, 1], 'old_dash', 'Only resolved vs. unresolved counts, a status breakdown and a leaderboard. No trends, comparison or drill-down.']
    ];
    var m = $('.matrix', root), img = $('.issues__shot img', root), cap = $('.issues__shot figcaption', root);
    var btns = I.map(function (x, i) {
      var b = h('button', { class: 'mx', type: 'button' }, '<span><span class="mx__n">' + (i + 1) + '</span>' + x[0] + '</span>' +
        x[1].map(function (v, j) { return '<i class="' + (v ? 'y' : '') + '" aria-label="' + ['UX audit', 'Heuristic evaluation', 'IA audit'][j] + (v ? ': found' : ': not found') + '"></i>'; }).join(''));
      m.appendChild(b); return b;
    });
    tabs(btns, function (i) {
      img.src = A + I[i][2] + '.webp'; img.alt = 'First version: ' + I[i][0];
      cap.innerHTML = '<b>' + (i + 1) + '. ' + I[i][0] + '</b>' + I[i][3];
    });
  })();

  /* ================= FLOW: OLD vs NEW flowcharts (geometry from the FigJam "Maps" board) ================= */
  (function () {
    var root = $('[data-flow]'); if (!root) return;
    // n: [id, x, y, w, h, text, kind]   kind: c = citizen, m = municipal
    // h: role headers [text, cx, cy, kind]   t: monitor notes [x, y, w, h, text]
    // e: connectors [points, label, labelX, labelY]   z: zones   d: lane dividers [x, y1, y2]
    var CH = {
      old: { box: [130, 80, 2211, 1216],
        z: [[150, 120, 440, 1136, 'c'], [614, 100, 1707, 1176, 'm']],
        d: [[1009, 380, 1236], [1445, 380, 1236], [1876, 380, 1236]],
        h: [['Citizen', 396, 452, 'c'], ['Service Hub', 793, 452], ['Department Head', 1226.5, 452], ['Manager', 1660, 452], ['Supervisor', 2115.75, 452], ['Chief Officer', 1226.5, 196]],
        t: [[1374.5, 168, 300, 56, 'Has access to all actions']],
        n: [['c1', 268, 560, 256, 140, 'Reports a grievance through WhatsApp chatbot', 'c'],
            ['c2', 268, 800, 256, 140, 'Gets a response with the raised ticket to track progress', 'c'],
            ['c3', 268, 1076, 256, 96, 'Gets grievance resolution update', 'c'],
            ['s1', 676, 602, 234, 56, 'Raises ticket', 'm'],
            ['s2', 676, 800, 234, 96, 'Allocates ticket to department head', 'm'],
            ['d1', 1059, 820, 336, 56, 'Allocates ticket to manager', 'm'],
            ['m1', 1540, 800, 240, 96, 'Allocates ticket to supervisor', 'm'],
            ['m2', 1580, 1096, 160, 56, 'Closes ticket', 'm'],
            ['u1', 1988, 820, 256, 56, 'Assigns field workers', 'm'],
            ['u2', 1972, 928, 288, 104, 'Uploads before / during / after photos on site', 'm'],
            ['u3', 1972, 1076, 288, 96, 'Requests ticket closure', 'm']],
        e: [[[[524, 630], [676, 630]]], [[[793, 658], [793, 740], [396, 740], [396, 800]]], [[[793, 658], [793, 800]]],
            [[[910, 848], [1059, 848]]], [[[1395, 848], [1540, 848]]], [[[1780, 848], [1988, 848]]],
            [[[2116, 876], [2116, 928]]], [[[2116, 1032], [2116, 1076]]], [[[1972, 1124], [1740, 1124]]], [[[1580, 1124], [524, 1124]]]],
        hd: [[[1226.5, 228], [1226.5, 412]], [[1226.5, 320], [793, 320], [793, 412]], [[1360, 452], [1580, 452]], [[1740, 452], [2030, 452]]]
      },
      new: { box: [20, 40, 2212, 1500],
        z: [[30, 360, 324, 1130, 'c'], [426, 48, 1777, 1471, 'm']],
        d: [[1112, 383, 1490], [1773.5, 383, 1490]],
        h: [['Citizen', 192, 421, 'c'], ['Service Hub', 790, 421], ['Manager', 1449, 421], ['Supervisor', 1968, 421], ['Chief Officer', 1449, 138], ['Department Head', 1449, 285]],
        t: [[1657, 108, 260, 60, 'Monitors to keep everything on track'], [1657, 255, 260, 60, 'Monitors to keep the department on track']],
        n: [['c1', 48, 495, 288, 140, 'Reports a grievance through WhatsApp chatbot', 'c'],
            ['c2', 48, 676, 288, 152, 'Gets a response with the already raised ticket number', 'c'],
            ['c3', 48, 872, 288, 140, 'Gets a response with the raised ticket to track progress', 'c'],
            ['c4', 48, 1110, 288, 96, 'Gets grievance resolution update', 'c'],
            ['c5', 48, 1279, 288, 56, 'Requests redo', 'c'],
            ['c6', 48, 1363, 288, 96, 'Gets a response with reasoning', 'c'],
            ['s1', 518, 537, 555, 56, 'Checks for duplicate complaint', 'm'],
            ['s2', 518, 704, 251, 96, 'Assigns already raised ticket number', 'm'],
            ['s3', 849, 704, 224, 56, 'Raises ticket', 'm'],
            ['s4', 849, 838, 224, 95, 'Checks department and category', 'm'],
            ['s5', 518, 1279, 256, 56, 'Checks for credibility', 'm'],
            ['s6', 828, 1383, 234, 56, 'Reopens ticket', 'm'],
            ['m1', 1483, 837, 240, 96, 'Allocates ticket to supervisor', 'm'],
            ['m2', 1483, 1106, 240, 104, 'Reviews uploaded site photos', 'm'],
            ['m3', 1153, 1130, 160, 56, 'Closes ticket', 'm'],
            ['m4', 1483, 1279, 240, 56, 'Assigns redo', 'm'],
            ['u1', 1824, 857, 288, 56, 'Assigns field workers', 'm'],
            ['u2', 1824, 962, 288, 104, 'Uploads before / during / after photos on site', 'm'],
            ['u3', 1824, 1110, 288, 96, 'Requests ticket closure', 'm']],
        e: [[[[336, 565], [518, 565]]],
            [[[795, 593], [795, 630], [643, 630], [643, 704]], 'If duplicate', 643, 664],
            [[[795, 630], [961, 630], [961, 704]], 'If new', 961, 664],
            [[[518, 752], [336, 752]]],
            [[[849, 732], [805, 732], [805, 942], [336, 942]]],
            [[[961, 760], [961, 838]]],
            [[[1073, 885], [1483, 885]]], [[[1723, 885], [1824, 885]]],
            [[[1968, 913], [1968, 962]]], [[[1968, 1066], [1968, 1110]]],
            [[[1824, 1158], [1723, 1158]]],
            [[[1483, 1158], [1313, 1158]], 'If resolved', 1398, 1158],
            [[[1153, 1158], [336, 1158]]],
            [[[1603, 1210], [1603, 1279]], 'If unresolved', 1603, 1244],
            [[[1723, 1307], [2160, 1307], [2160, 885], [2112, 885]]],
            [[[192, 1206], [192, 1279]], 'If unsatisfied', 192, 1242],
            [[[336, 1307], [518, 1307]]],
            [[[646, 1335], [646, 1411], [828, 1411]], 'If credible', 737, 1411],
            [[[646, 1411], [336, 1411]], 'If not credible', 491, 1411],
            [[[1062, 1411], [2160, 1411], [2160, 1307]]]],
        hd: [[[1449, 184], [1449, 262]], [[1449, 215], [790, 215], [790, 386]], [[1449, 313], [1449, 386]], [[1560, 421], [1840, 421]]]
      }
    };
    function rp(pts, r) {
      r = r || 16; var d = 'M' + pts[0][0] + ' ' + pts[0][1];
      for (var i = 1; i < pts.length - 1; i++) {
        var p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
        var a = [p0[0] - p1[0], p0[1] - p1[1]], b = [p2[0] - p1[0], p2[1] - p1[1]];
        var la = Math.hypot(a[0], a[1]) || 1, lb = Math.hypot(b[0], b[1]) || 1, ra = Math.min(r, la / 2), rb = Math.min(r, lb / 2);
        d += ' L' + (p1[0] + a[0] / la * ra) + ' ' + (p1[1] + a[1] / la * ra) + ' Q' + p1[0] + ' ' + p1[1] + ' ' + (p1[0] + b[0] / lb * rb) + ' ' + (p1[1] + b[1] / lb * rb);
      }
      return d + ' L' + pts[pts.length - 1][0] + ' ' + pts[pts.length - 1][1];
    }
    function pos(x, y, w, h) { return '--x:' + x + ';--y:' + y + (w != null ? ';--w:' + w + ';--h:' + h : ''); }
    function build(el, c) {
      var B = c.box, html = '';
      el.style.cssText = '--ox:' + B[0] + ';--oy:' + B[1] + ';--W:' + B[2] + ';--H:' + B[3];
      c.z.forEach(function (z) { html += '<span class="fc-zone fc-zone--' + z[4] + '" style="' + pos(z[0], z[1], z[2], z[3]) + '"></span>'; });
      c.d.forEach(function (d) { html += '<span class="fc-div" style="' + pos(d[0], d[1], 0, d[2] - d[1]) + '"></span>'; });
      var svg = '<svg class="fc-lines" viewBox="' + B.join(' ') + '" preserveAspectRatio="none" aria-hidden="true"><defs>' +
        '<marker id="fca-' + el.dataset.v + '" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1.5 L9.5 5 L1 8.5 Z" fill="#9b83f0"/></marker>' +
        '<marker id="fcb-' + el.dataset.v + '" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1.5 L9.5 5 L1 8.5 Z" fill="#cdbff8"/></marker></defs>';
      c.hd.forEach(function (p) { svg += '<path class="fc-hd" marker-end="url(#fcb-' + el.dataset.v + ')" d="' + rp(p) + '"/>'; });
      c.e.forEach(function (e) { svg += '<path marker-end="url(#fca-' + el.dataset.v + ')" d="' + rp(e[0]) + '"/>'; });
      html += svg + '</svg>';
      c.h.forEach(function (h) { html += '<span class="fc-head' + (h[3] === 'c' ? ' fc-head--c' : '') + '" style="' + pos(h[1], h[2]) + '">' + h[0] + '</span>'; });
      c.t.forEach(function (t) { html += '<span class="fc-note" style="' + pos(t[0], t[1], t[2], t[3]) + '">' + t[4] + '</span>'; });
      c.n.forEach(function (n) { html += '<span class="fc-node fc-node--' + n[6] + '" style="' + pos(n[1], n[2], n[3], n[4]) + '">' + n[5] + '</span>'; });
      c.e.forEach(function (e) { if (e[1]) html += '<span class="fc-dec" style="' + pos(e[2], e[3]) + '">' + e[1] + '</span>'; });
      el.innerHTML = html;
    }
    $$('.fc', root).forEach(function (el) { build(el, CH[el.dataset.v]); });
    tabs($$('.seg button', root), function (i) {
      var v = ['new', 'old'][i];
      $$('.fc', root).forEach(function (el) { el.classList.toggle('is-on', el.dataset.v === v); });
    });
  })();

  /* ================= PRIORITISATION ================= */
  (function () {
    var root = $('[data-prio]'); if (!root) return;
    var pills = $('.pills', root), cols = $('.prio__cols', root), sk = $('.sketches', root), iaImg = $('.prio__ia img', root), cur = 0;
    var btns = ROLES.map(function (r) { var b = h('button', { class: 'pill', type: 'button' }, r.name); pills.appendChild(b); return b; });
    var D = ['Core: the job they log in for', 'Frequent: supports the core job', 'Occasional: needed now and then'];
    tabs(btns, function (i) {
      cur = i; var r = ROLES[i];
      cols.innerHTML = r.p.map(function (list, k) {
        return '<div class="pcol pcol--' + k + '"><p class="pcol__k">P' + k + '</p><p class="pcol__d">' + D[k] + '</p><ul>' + list.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
      }).join('');
      sk.className = 'sketches';
      sk.innerHTML = r.sk.map(function (s) { return '<figure class="sketch"><img class="zoom" src="' + A + s[0] + '.webp" alt="Sketch: ' + s[1] + '" loading="lazy" width="1100" height="825"><figcaption>' + s[1] + '</figcaption></figure>'; }).join('');
      iaImg.src = A + r.ia + '.webp'; iaImg.alt = 'Information architecture, ' + r.name;
    });
    var more = $('.prio__more', root), extra = $('#prio-extra');
    more.addEventListener('click', function () {
      var open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', open); extra.hidden = !open;
      more.querySelector('span').textContent = open ? 'Hide Sketches and Information Architecture' : 'View Sketches and Information Architecture';
    });
  })();

  /* ================= INITIAL DESIGN GALLERY ================= */
  (function () {
    var root = $('[data-gallery="initial"]'); if (!root) return;
    var G = [
      ['Dashboard', 'Chief Officer · Dashboard', 'Lands on “Requiring your attention” cards that surface exceptions needing a decision (repeat ETR breaches, tickets reopened twice), each with an action attached. KPI tiles, daily volume by status and an overdue-by-department donut sit below.', 'in_dash', 'b'],
      ['Assign supervisors', 'Manager · Assign supervisors', 'Unassigned tickets arrive with a suggested Supervisor (ward match or workload) and an expected ETR. One click assigns it, or all at once; tickets can also be dragged onto a Supervisor’s card.', 'in_assign', 'b'],
      ['Closure review', 'Manager · Review closure requests', 'Closures listed oldest first and flagged as met, at deadline or breached. Opening one shows the ETR timeline, the Supervisor’s note and before/after photos side by side: close, or send back as a redo.', 'in_closure', 'b'],
      ['Supervisor app', 'Supervisor · Tickets & Alerts (mobile)', 'Built for the field. Tickets split into Active, Closure requested and New; Alerts carry new assignments (with ETR and distance) or redo requests, each accepted or declined from the card.', ['in_sup1', 'in_sup2'], 'p'],
      ['Service Hub', 'Service Hub · Backlog review', 'A review queue with pending count, possible duplicates and the oldest waiting item. Each complaint shows a duplicate check, then routing: confirm the proposed department and Manager, set priority, create or decline.', 'in_sh', 'b'],
      ['Shared screens', 'Map, Complaints, Alerts, Ticket detail', 'One searchable map, one filterable table with a sidecar instead of a new page, one alerts sidecar and one ticket-detail panel: reused across roles, each scoped to what that role can see and do.', ['in_map', 'in_complaints'], 'b2']
    ];
    var pills = $('.pills', root), stage = $('.gallery__img', root), cap = $('figcaption', root);
    var btns = G.map(function (g) { var b = h('button', { class: 'pill', type: 'button' }, g[0]); pills.appendChild(b); return b; });
    tabs(btns, function (i) {
      var g = G[i];
      if (g[4] === 'p') stage.innerHTML = g[3].map(function (s) { return phone(s, g[1]); }).join('');
      else if (g[4] === 'b2') stage.innerHTML = '<div style="display:grid;gap:12px;width:100%">' + g[3].map(function (s) { return browser(s, g[1], true); }).join('') + '</div>';
      else stage.innerHTML = browser(g[3], g[1], true);
      cap.innerHTML = '<b>' + g[1] + '</b>' + g[2];
    });
  })();

  /* ================= BEFORE / AFTER ================= */
  function compare(b, a, phoneMode) {
    if (!b) return '<div class="single"><img class="zoom" src="' + A + a + '.webp" alt="New screen" loading="lazy" width="2000" height="1422"><span class="cmp__lbl">New</span></div>';
    /* phones use the same drag slider, just in a phone-shaped frame */
    return '<div class="cmp' + (phoneMode ? ' cmp--ph' : '') + '"><img src="' + A + b + '.webp" alt="Before" loading="lazy"><img class="cmp__after" src="' + A + a + '.webp" alt="After" loading="lazy">' +
      '<span class="cmp__line"></span><span class="cmp__knob">‹›</span><span class="cmp__lbl cmp__lbl--b">Before</span><span class="cmp__lbl cmp__lbl--a">After</span>' +
      '<input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after"></div>';
  }
  function bindCompare(scope) {
    $$('.cmp input', scope).forEach(function (inp) {
      var c = inp.parentNode;
      inp.addEventListener('input', function () { c.style.setProperty('--pos', inp.value + '%'); });
    });
  }
  function baSection(sel, DATA) {
    var root = $(sel); if (!root) return;
    var pills = $('.pills', root), stage = $('.ba__stage', root), txt = $('.ba__text', root);
    var btns = DATA.map(function (d) { var b = h('button', { class: 'pill', type: 'button' }, d.tab); pills.appendChild(b); return b; });
    tabs(btns, function (i) {
      var d = DATA[i];
      txt.innerHTML = d.sum
        ? '<p class="ba__tag">' + d.tag + '</p><div class="ba__row"><h4>' + d.title + '</h4><p class="ba__sum">' + d.sum + '</p></div>'
        : '<p class="ba__tag">' + d.tag + '</p><h4>' + d.title + '</h4><p class="ba__k">' + (d.k1 || 'The issue') + '</p><p class="ba__issue">' + d.issue + '</p><p class="ba__k">The change</p><p class="ba__change">' + d.change + '</p>';
      stage.innerHTML = compare(d.b, d.a, d.phone);
      bindCompare(stage);
    });
  }
  baSection('[data-ba="prelim"]', [
    { tab: 'Dashboard', tag: 'Visibility of system status', title: 'Show where the backlog is concentrated', sum: 'Counts alone didn’t show where the backlog sat. Department tabs now filter the whole panel, and a ranked category breakdown replaces the daily trend.', b: 'pe1_b', a: 'pe1_a',
      issue: 'KPI tiles and a daily trend chart gave counts, but not which categories drove the backlog. Oversight cared about concentration, not history.',
      change: 'Department tabs sit beside the KPI tiles and filter the whole panel; a ranked category breakdown replaced the stacked daily bars.' },
    { tab: 'Complaints', tag: 'Flexibility & efficiency', title: 'Filters on demand, not up front', sum: 'Up-front filters made browsing feel like filling in a form. They now open on demand in a sidecar, leaving the table clear.', b: 'pe2_b', a: 'pe2_a',
      issue: 'Filters sat in the main view, so browsing felt like filling in a form before seeing anything. Hunting for one complaint isn’t the common case.',
      change: 'Filters moved behind a single control that opens a sidecar. The finding also confirmed a dedicated Service Hub role to triage every complaint first.' },
    { tab: 'Assign supervisors', tag: 'Discoverability & affordance', title: 'Make the interaction visible', sum: 'Nobody discovered drag-and-drop unaided. Every ticket now carries a suggested Supervisor and ETR, with “Assign all” and cards that read as draggable.', b: 'pe3_b', a: 'pe3_a',
      issue: 'Drag-and-drop had no visible affordance; nobody discovered it unaided. A failure of recognition over recall.',
      change: 'Each ticket carries a suggested Supervisor and ETR with “Assign all” to preview the outcome; cards read as draggable Kanban tiles.' },
    { tab: 'Reports', tag: 'Match with real-world needs', title: 'Something to hold on to', sum: 'Oversight roles needed records to refer back to, not just a live view. A new Reports tab generates department, manager and supervisor performance on demand.', b: null, a: 'pe4_a',
      issue: 'Chief Officers and Department Heads need records of department performance they can refer back to, not only a live view.',
      change: 'A new Reports tab generates department-, manager- and supervisor-wise performance on demand.' },
    { tab: 'User profile', tag: 'Visibility of system status', title: 'See workload before assigning', sum: 'Managers couldn’t see how stretched a Supervisor was before assigning. Profiles now show a Gantt-style view of each active ticket up to its ETR.', b: null, a: 'pe5_a',
      issue: 'Profiles showed basic details but no workload, so a Manager couldn’t tell if a Supervisor was already stretched.',
      change: 'A Gantt-style workload panel shows each active ticket from assignment to ETR, with overdue days highlighted.' }
  ]);
  baSection('[data-ba="post"]', [
    { tab: 'Supervisor tickets', tag: 'Supervisor · mobile', title: 'Surfacing new assignments', b: 'ut1_b', a: 'ut1_a', phone: true, k1: 'Evidence',
      issue: 'Heatmap clicks scattered across the Tickets screen; several participants couldn’t find new assignments at all.',
      change: 'Tabs reordered to New → Active → Closures, tracing a ticket’s real progression, with a live count badge on New.' },
    { tab: 'Closure review', tag: 'Manager', title: 'Evidence-first review', b: 'ut2_b', a: 'ut2_a', k1: 'Evidence',
      issue: 'Cursor time sat at the top (details, photos) while clicks landed on Close at the far bottom-right: a long Fitts’s-law reach.',
      change: 'Ask Redo and Close moved beside the title; before/after photos enlarged and promoted above metadata; list thumbnails show the real photo.' },
    { tab: 'Assign supervisors', tag: 'Manager', title: 'Bulk assignment & ward visibility', b: 'ut3_b', a: 'f_mgr_assign', k1: 'Evidence',
      issue: 'Most participants clicked the suggested Assign rather than dragging. Those who dragged skipped checking the ward entirely.',
      change: 'A prominent “Assign all suggested” action; each suggestion shown as one inline chip; ward numbers placed on every Supervisor card.' },
    { tab: 'Tickets table', tag: 'Chief Officer & Department Head', title: 'Ask “what’s at risk?”, not “what step?”', b: 'ut4_b', a: 'f_sh_tickets', k1: 'Evidence',
      issue: 'Oversight roles watch tickets rather than act on them. Workflow stages (New, Assigned, Reopened) didn’t answer their question.',
      change: 'Category and Ward split into separate sortable columns; Stage replaced by Status: Overdue, Near ETR or On track.' },
    { tab: 'Dashboard', tag: 'Chief Officer', title: 'Compare departments at first glance', b: 'ut5_b', a: 'f_co_dash', k1: 'Evidence',
      issue: '“Request an update” was the hardest task, with the most scattered clicks. A permanent sidebar took a sixth of the width for an occasional choice.',
      change: 'A row of department chips, each showing its own on-track % (e.g. Health 92%, Civil 78%); stat tiles reworded to plain “Currently overdue / near ETR / on track”.' },
    { tab: 'Task monitor', tag: 'Chief Officer & Department Head', title: 'A risk-based summary', b: 'ut6_b', a: 'f_co_task', k1: 'Evidence',
      issue: '“Partially done” lumped a comfortably on-schedule employee with one about to miss their ETR.',
      change: 'Four generic buckets became six specific ones (all done, on track, near ETR, overdue, not started), reusing the same risk vocabulary as Tickets and Dashboard.' }
  ]);

  /* ================= SWATCH COPY ================= */
  $$('.sw').forEach(function (b) {
    b.setAttribute('aria-label', 'Copy ' + b.dataset.hex);
    b.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.hex).catch(function () {});
      b.classList.add('copied'); setTimeout(function () { b.classList.remove('copied'); }, 1200);
    });
  });

  /* ================= FINAL DESIGN ================= */
  (function () {
    var root = $('[data-final]'); if (!root) return;
    var F = {
      co: [
        ['Dashboard', 'f_co_dash', ['Insight cards surface what needs attention first (overdue, unassigned or flagged) so the day starts on the most urgent item.', 'Department chips break every ticket down by team, each showing its on-track percentage.', 'A line chart plots the selected metric against the total; a ranked bar chart shows the category-wise breakdown.']],
        ['Task monitor', 'f_co_task', ['Counts people, not tickets: a dense, employee-wise view grouped by department.', 'Status chips range from Ahead to On leave, a quick read on who is keeping pace.', 'KPI tiles double as filters to track employees by their status of work.']],
        ['Report', 'f_co_report', ['Generates documentation on demand, a basic need the first version missed.', 'Category breakdown plus department-, manager- and supervisor-wise performance.']],
        ['Tickets', 'f_co_tickets', ['Replaces one-ticket-per-page with a searchable, filterable table.', 'Opening a ticket shows it in a sidecar, keeping the table in view behind it.']],
        ['Map', 'f_co_map', ['Plots every open ticket by location for a geographic read on where complaints concentrate.', 'The same filters as the Tickets screen carry over, so the map narrows the same way.']]
      ],
      dh: [
        ['Dashboard', 'f_dh_dash', ['The Chief Officer’s dashboard, scoped down to a single department.', 'Insight cards, KPI tiles and charts report on the Department Head’s own teams.']],
        ['Task monitor', 'f_dh_task', ['Monitor-only, identical in behaviour to the Chief Officer’s.', 'Shows every employee hierarchically under that Department Head.']],
        ['Report', 'f_dh_report', ['A Report tab of their own, for the same documentation need.', 'Department-level records generated directly, not assembled from ticket tables.']]
      ],
      mgr: [
        ['Closure requests', 'f_mgr_closure', ['Mirrors the Service Hub’s Actions layout: closure requests listed on the left.', 'Large before/after photos sized so the Manager never needs to zoom to judge the work.', 'Ask Redo and Close Ticket sit right beside the title, next to the evidence.']],
        ['Assign supervisors', 'f_mgr_assign', ['Every unassigned ticket already carries a suggested Supervisor and ETR.', '“Assign all suggested” moves each ticket to its card at once, ETR prefilled but editable.', 'Each card keeps its own Cancel and Assign, so any one can be adjusted individually.']],
        ['User profile', 'f_mgr_profile', ['Opens an employee’s profile from within the Manager’s screens.', 'Workload over the month, so nobody is assigned blind.']]
      ],
      sup: [
        ['Tickets', ['f_sup1', 'f_sup2'], ['Built for a phone, not a desktop: a single list of tickets, new assignments first.', 'Opening a ticket shows its details and the next action to do, one action at a time.', 'Before and after photos become the proof of work the Manager reviews.']],
        ['Accept & close', ['f_sup0', 'f_sup3'], ['New assignments are accepted or declined straight from the card.', 'Once both photos are in, a single call-to-action sends the closure request.']]
      ],
      sh: [
        ['Actions', 'f_sh_actions', ['A progress bar tracks the backlog of complaints still waiting.', 'Complaints awaiting review on the left; the detail panel runs the duplicate check and routing: department, Manager, priority.', 'From there: generate a ticket, link to an existing one, or decline.']],
        ['Tickets', 'f_sh_tickets', ['Reuses the same table the Chief Officer’s Tickets screen is built on.', 'A full list of everything raised, not only what this operator reviewed.']]
      ]
    };
    var rt = $('.roletabs', root), stage = $('.final__stage', root), notes = $('.final__notes', root), role = 'co', cur = 0;
    var rbtns = ROLES.map(function (r) { var b = h('button', { class: 'roletab', type: 'button' }, '<img src="' + A + r.img + '.webp" alt="">' + r.short); rt.appendChild(b); return b; });
    var CHEV = function (d) { return '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="' + (d < 0 ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5') + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
    /* prev / next chevrons that live on the browser bar (or above the phones) */
    function nav(i, n) {
      return '<span class="bnav"><button class="bnav__b" type="button" data-d="-1" aria-label="Previous screen">' + CHEV(-1) + '</button>' +
        '<span class="bnav__c" aria-live="polite">' + (i + 1) + ' / ' + n + '</span>' +
        '<button class="bnav__b" type="button" data-d="1" aria-label="Next screen">' + CHEV(1) + '</button></span>';
    }
    function showScreen(i, focusDir) {
      var list = F[role], n = list.length;
      cur = (i + n) % n;
      var s = list[cur], r = ROLES.filter(function (x) { return x.id === role; })[0];
      if (Array.isArray(s[1])) {
        stage.classList.add('final__stage--phones');
        stage.innerHTML = '<div class="final__pnav">' + nav(cur, n) + '</div><div class="final__phones">' + s[1].map(function (p) { return phone(p, r.name + ': ' + s[0]); }).join('') + '</div>';
      } else {
        stage.classList.remove('final__stage--phones');
        stage.innerHTML = browser(s[1], r.name + ': ' + s[0]);
        $('.browser__bar', stage).insertAdjacentHTML('beforeend', nav(cur, n));
      }
      $('h3', notes).textContent = r.name + ' · ' + s[0];
      $('ol', notes).innerHTML = s[2].map(function (t) { return '<li>' + t + '</li>'; }).join('');
      if (focusDir) { var fb = $('.bnav__b[data-d="' + focusDir + '"]', stage); if (fb) fb.focus(); }
    }
    stage.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.bnav__b'); if (!b) return;
      e.stopPropagation();
      var d = +b.getAttribute('data-d'); showScreen(cur + d, d);
    });
    tabs(rbtns, function (i) { role = ROLES[i].id; showScreen(0); });
  })();

  /* ================= TICKET JOURNEY (five journeys at once, flat grid layers) ================= */
  (function () {
    var root = $('[data-journey]'); if (!root) return;
    var NS = 'http://www.w3.org/2000/svg';
    var svg = $('.tj__svg', root);
    function s(tag, attrs, parent, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text != null) e.textContent = text;
      if (parent) parent.appendChild(e);
      return e;
    }
    /* tall rhombi; N grid divisions put intersections on the vertical diagonal every 2·HH/N */
    var CX = [150, 450, 750, 1050], CY = 262, HW = 138, HH = 222, N = 6;
    /* ticket = Figma "year-panel" (189 x 76 + 19px stem), drawn at K scale with its marker on the grid point */
    var K = 0.72, FW = 189, FH = 70, CW = FW * K;
    var ROLE = [['Citizen', 'On WhatsApp'], ['Service Hub', 'Triages complaints'], ['Manager', 'Assigns & closes'], ['Supervisor', 'Fieldwork & proof']];
    /* one grid point per journey on the vertical diagonal, spaced so no ticket hides another's marker */
    var STEP = 2 * HH / N, SLOT = [-2, -1, 0, 1, 2].map(function (k) { return [0, k * STEP]; });
    /* bg / stem = Figma ticket colours, c = a deeper tint of the same hue for the dotted paths; o = position on the diagonal (top to bottom) */
    var JN = [
      { name: 'Happy path', bg: '#e3fb92', stem: '#c6f135', c: '#b4e318', o: 0 },
      { name: 'Complaint declined', bg: '#d7d7d7', stem: '#d7d7d7', c: '#b3b3b3', o: 4 },
      { name: 'Duplicate complaint', bg: '#ded4ff', stem: '#ded4ff', c: '#b7a5fb', o: 1 },
      { name: 'Rework needed', bg: '#ffe890', stem: '#ffe890', c: '#f2cf45', o: 2 },
      { name: 'Citizen dissatisfied', bg: '#f7bcbc', stem: '#f7bcbc', c: '#ee9191', o: 3 }
    ];
    function slotOf(j) { return SLOT[JN[j].o]; }

    /* ---------- static scene: flat grids, junction nodes, labels ---------- */
    var defs = s('defs', {}, svg);
    var f = s('filter', { id: 'tj-sh', x: '-30%', y: '-40%', width: '160%', height: '200%' }, defs);
    s('feDropShadow', { dx: 0, dy: 2, stdDeviation: 4, 'flood-color': '#000', 'flood-opacity': 0.12 }, f);
    var gPlanes = s('g', {}, svg), gTrails = s('g', {}, svg), gCards = s('g', {}, svg), gTop = s('g', {}, svg);
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function pts(a) { return a.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
    CX.forEach(function (cx, i) {
      var g = s('g', { class: 'tj-pl' + (i === 0 ? ' tj-pl--cit' : '') }, gPlanes);
      var L = [cx - HW, CY], T = [cx, CY - HH], R = [cx + HW, CY], B = [cx, CY + HH];
      var grid = s('g', { class: 'tj-grid' }, g);
      for (var k = 1; k < N; k++) {
        var t = k / N, a = lerp(L, B, t), b = lerp(T, R, t), c = lerp(L, T, t), d = lerp(B, R, t);
        s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, grid);
        s('line', { x1: c[0], y1: c[1], x2: d[0], y2: d[1] }, grid);
      }
      s('polygon', { class: 'tj-edge', points: pts([L, T, R, B]) }, g);
      var dots = s('g', { class: 'tj-dots' }, g);
      for (var u = 1; u < N; u++) for (var v = 1; v < N; v++) {
        var p = [L[0] + (u / N) * HW + (v / N) * HW, L[1] + (u / N) * HH - (v / N) * HH];
        s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 1.8 }, dots);
      }
      s('text', { class: 'tj-role', x: cx, y: CY + HH + 34 }, gPlanes, ROLE[i][0]);
      s('text', { class: 'tj-sub', x: cx, y: CY + HH + 54 }, gPlanes, ROLE[i][1]);
    });
    var oy = CY + HH + 78, org = s('g', { class: 'tj-org' }, gPlanes);
    s('line', { x1: CX[1] - HW, y1: oy, x2: CX[3] + HW, y2: oy }, org);
    s('line', { x1: CX[1] - HW, y1: oy - 6, x2: CX[1] - HW, y2: oy }, org);
    s('line', { x1: CX[3] + HW, y1: oy - 6, x2: CX[3] + HW, y2: oy }, org);
    s('text', { x: CX[2], y: oy + 21 }, org, 'Palghar Municipal Council');

    /* ---------- timing (pauses off-screen, cancellable) ---------- */
    var token = 0, visible = false, CANCEL = {};
    function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
    function tween(ms, fn) {
      var t0 = token;
      return new Promise(function (res, rej) {
        if (reduce || ms <= 0) { fn(1); return res(); }
        var el = 0, last = null;
        function fr(now) {
          if (t0 !== token) return rej(CANCEL);
          if (last !== null && visible) el += Math.min(now - last, 64);
          last = now;
          var p = Math.min(1, el / ms); fn(ease(p));
          if (p < 1) requestAnimationFrame(fr); else res();
        }
        requestAnimationFrame(fr);
      });
    }
    function wait(ms) {
      if (!reduce) return tween(ms, function () {});
      var t0 = token;
      return new Promise(function (res, rej) { setTimeout(function () { t0 === token ? res() : rej(CANCEL); }, ms * 1.3); });
    }
    function quiet(p) { return p.catch(function () {}); }

    /* ---------- tickets: path name + status; card floats above its grid point ---------- */
    function floorAt(plane, slot) { return [CX[plane] + slot[0], CY + slot[1]]; }
    function fit(t, size) {
      t.style.fontSize = size + 'px';
      try { var w = t.getComputedTextLength(), max = FW - 32; if (w > max) t.style.fontSize = (size * max / w).toFixed(2) + 'px'; } catch (e) {}
    }
    /* Figma layout in its own units; the group is scaled so the stem's marker lands on (0,0) */
    function panel(parent, j, title, status, msg) {
      var g = s('g', { transform: 'scale(' + K + ') translate(-95,-88)' }, parent);
      s('path', { transform: 'translate(89.67,70)', fill: JN[j].stem, d: 'M5.33333 0L4.33333 0L4.33333 18H5.33333H6.33333L6.33333 0L5.33333 0ZM5.33333 12.6667C2.38781 12.6667 0 15.0545 0 18C0 20.9455 2.38781 23.3333 5.33333 23.3333C8.27885 23.3333 10.6667 20.9455 10.6667 18C10.6667 15.0545 8.27885 12.6667 5.33333 12.6667Z' }, g);
      s('rect', msg ? { class: 'tj-card__box', width: FW, height: FH, rx: 4, fill: '#fff', stroke: JN[j].stem, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', filter: 'url(#tj-sh)' }
        : { class: 'tj-card__box', width: FW, height: FH, rx: 4, fill: JN[j].bg, filter: 'url(#tj-sh)' }, g);
      s('rect', { x: 2, y: 34, width: FW - 4, height: 34, rx: 4, fill: msg ? JN[j].bg : '#fff' }, g);
      var ti = s('text', { class: 'tj-card__title' + (msg ? ' tj-card__title--msg' : ''), x: FW / 2, y: 22 }, g, title);
      var st = s('text', { class: 'tj-card__status', x: FW / 2, y: 56 }, g, status);
      fit(ti, msg ? 12 : 14); fit(st, 14);
      return [ti, st];
    }
    function card(j, plane, status, behind) {
      var p = floorAt(plane, slotOf(j));
      var g = s('g', { class: 'tj-card', 'data-j': j, opacity: 0 }, gCards);
      if (behind) { g.parentNode.insertBefore(g, g.parentNode.firstChild); }
      var inner = s('g', behind ? { transform: 'translate(8,-5)' } : {}, g);
      var tx = panel(inner, j, JN[j].name, status);
      var c = { j: j, g: g, ti: tx[0], st: tx[1], plane: plane, x: p[0], y: p[1] };
      place(c);
      return c;
    }
    function place(c, lift) {
      c.g.setAttribute('transform', 'translate(' + c.x.toFixed(1) + ',' + (c.y - (lift || 0)).toFixed(1) + ')');
    }
    function set(c, status) {
      c.st.textContent = status; fit(c.st, 14);
      return quiet(tween(300, function (e) { c.g.setAttribute('opacity', 0.55 + 0.45 * e); }));
    }
    function show(c) {
      return tween(450, function (e) { c.g.setAttribute('opacity', e); place(c, (1 - e) * -10); });
    }

    /* ---------- connectors: one straight line from a ticket's point on one grid to its point on the next ---------- */
    /* quadratic arc between two grid points; bends up unless told to bend down */
    function arc(x0, y0, x1, y1, down) {
      var dist = Math.abs(x1 - x0) / 300, mx = (x0 + x1) / 2;
      var my = (y0 + y1) / 2 + (down ? 1 : -1) * (36 + 14 * dist);
      return {
        d: 'M' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + x1.toFixed(1) + ',' + y1.toFixed(1),
        at: function (t) { var u = 1 - t; return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]; }
      };
    }
    /* dotted connector, revealed through a solid mask; holds 500ms once fully drawn, then fades out over 1.5s */
    var mid = 0;
    function connector(j, A) {
      var id = 'tj-m' + (++mid);
      var mask = s('mask', { id: id, maskUnits: 'userSpaceOnUse', x: 0, y: -100, width: 1200, height: 800 }, defs);
      var mp = s('path', { d: A.d, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round' }, mask);
      var p = s('path', { class: 'tj-trail', 'data-j': j, d: A.d, stroke: JN[j].c, mask: 'url(#' + id + ')' }, gTrails);
      var len = mp.getTotalLength ? mp.getTotalLength() : 400;
      mp.style.strokeDasharray = len; mp.style.strokeDashoffset = len;
      return {
        draw: function (e) { mp.style.strokeDashoffset = len * (1 - e); },
        done: function () {
          quiet(wait(500).then(function () { return tween(1500, function (e) { p.setAttribute('opacity', 1 - e); }); })
            .then(function () { p.remove(); mask.remove(); }));
        }
      };
    }
    function move(c, to, status, down) {
      var p1 = floorAt(to, slotOf(c.j)), A = arc(c.x, c.y, p1[0], p1[1], down), k = connector(c.j, A);
      return tween(1000 + 260 * Math.abs(to - c.plane), function (e) {
        var q = A.at(e); c.x = q[0]; c.y = q[1]; place(c, Math.sin(e * Math.PI) * 6);
        k.draw(e);
      }).then(function () { k.done(); c.x = p1[0]; c.y = p1[1]; c.plane = to; place(c); if (status) return set(c, status); });
    }
    /* WhatsApp update: a ping arcs back to this journey's point on the Citizen grid */
    function notify(c, msg, down) {
      var p1 = floorAt(0, slotOf(c.j)), A = arc(c.x, c.y, p1[0], p1[1], down), k = connector(c.j, A);
      var dot = s('circle', { r: 4, fill: JN[c.j].c, 'data-j': c.j }, gTop);
      return tween(900 + 200 * c.plane, function (e) {
        var q = A.at(e); dot.setAttribute('cx', q[0]); dot.setAttribute('cy', q[1]); k.draw(e);
      }).then(function () {
        dot.remove(); k.done();
        var g = s('g', { class: 'tj-msg', 'data-j': c.j, transform: 'translate(' + p1[0] + ',' + p1[1] + ')', opacity: 0 }, gTop);
        panel(g, c.j, 'WhatsApp update', msg, true);
        quiet(tween(300, function (e) { g.setAttribute('opacity', e); })
          .then(function () { return wait(1800); })
          .then(function () { return tween(400, function (e) { g.setAttribute('opacity', 1 - e); }); })
          .then(function () { g.remove(); }));
      });
    }

    /* ---------- the five journeys, one beat per step so shared steps move together ---------- */
    var T = {};
    function seq(c, list) {
      return list.reduce(function (pr, st) { return pr.then(function () { return set(c, st); }).then(function () { return wait(520); }); }, Promise.resolve());
    }
    function C(j) { return function () { T[j] = card(j, 0, 'New complaint'); return show(T[j]); }; }
    function G(j, down) {
      return function () {
        return move(T[j], 1, 'Ticket generated', down).then(function () { return notify(T[j], 'Ticket generated'); });
      };
    }
    function M(j) {
      return function () {
        return move(T[j], 2).then(function () { return wait(300); })
          .then(function () { return set(T[j], 'Assigned supervisor'); }).then(function () { return wait(350); })
          .then(function () { return move(T[j], 3); });
      };
    }
    function W(j, redo) {
      return function () {
        return seq(T[j], (redo ? [] : ['Accepted assignment']).concat(['Fieldwork', 'Proof uploaded', 'Closure requested']))
          .then(function () { return move(T[j], 2); });
      };
    }
    function X(j) { return function () { return wait(250).then(function () { return set(T[j], 'Closed'); }); }; }
    function R(j) { return function () { return move(T[j], 0); }; }
    var STEPS = [
      [C(0), G(0), M(0), W(0), X(0), R(0)],
      [C(1),
        function () { return move(T[1], 1, 'Declined ticket'); },
        function () { return move(T[1], 0, null, true); }],
      [function () {
        T.dup = card(2, 0, 'New complaint', true);
        T[2] = card(2, 0, 'New complaint');
        return Promise.all([show(T[2]), wait(150).then(function () { return show(T.dup); })]);
      },
      function () {
        var a = T[2], b = T.dup;
        return Promise.all([move(a, 1), wait(120).then(function () { return move(b, 1); })])
          .then(function () { return tween(350, function (e) { b.g.setAttribute('opacity', 1 - e); }); })
          .then(function () { b.g.remove(); delete T.dup; return set(a, 'Linked ticket'); });
      },
      M(2), W(2), X(2), R(2)],
      [C(3), G(3), M(3), W(3),
        function () {
          return wait(250).then(function () { return set(T[3], 'Redo requested'); })
            .then(function () { return wait(400); }).then(function () { return move(T[3], 3, null, true); });
        },
        W(3, true), X(3), R(3)],
      [C(4), G(4), M(4), W(4), X(4), R(4),
        function () { return wait(300).then(function () { return set(T[4], 'Reopen requested'); }); },
        G(4, true), M(4), W(4), X(4), R(4)]
    ];
    var BEATS = Math.max.apply(null, STEPS.map(function (x) { return x.length; }));

    function reset() { gTrails.innerHTML = ''; gCards.innerHTML = ''; gTop.innerHTML = ''; T = {}; }
    function run() {
      var my = ++token; reset();
      var k = 0;
      (function beat() {
        if (my !== token) return;
        if (k >= BEATS) {
          /* finished journeys wait at their end until the longest one is done; hold, fade, loop */
          return quiet(wait(3200).then(function () {
            return tween(500, function (e) { gCards.style.opacity = gTrails.style.opacity = 1 - e; });
          }).then(function () { gCards.style.opacity = gTrails.style.opacity = ''; run(); }));
        }
        var live = STEPS.map(function (st) { return st[k] ? st[k]() : null; });
        Promise.all(live).then(function () { return wait(700); })
          .then(function () { k++; beat(); }, function (e) { if (e !== CANCEL) throw e; });
      })();
    }

    /* ---------- click a ticket to follow its journey; click anywhere else to see all ---------- */
    document.head.appendChild(h('style', null, JN.map(function (_, j) {
      return '.tj[data-focus="' + j + '"] .tj__svg [data-j]:not([data-j="' + j + '"]){opacity:.1}';
    }).join('')));
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.tj-card');
      if (c && root.contains(c)) root.setAttribute('data-focus', c.getAttribute('data-j'));
      else root.removeAttribute('data-focus');
    });

    var started = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !started) { started = true; run(); }
      }, { threshold: 0.25 }).observe(svg);
    } else { visible = true; started = true; run(); }
  })();

  /* ================= LIFECYCLE ================= */
  (function () {
    var root = $('[data-life]'); if (!root) return;
    var L = [
      ['Service Hub Operator', 'Generating the ticket', 'Reviews the citizen’s complaint, verifies it for duplicates and validity, and raises a ticket. The citizen gets a WhatsApp message with tracking details.', 'A repeat complaint is linked to the existing ticket instead of creating a new one.', 'f_sh_actions'],
      ['Manager', 'Assigning a Supervisor', 'The ticket lands on the Manager’s portal, who assigns a Supervisor based on the ward they work in and their current workload, with an ETR.', '', 'f_mgr_assign'],
      ['Supervisor', 'Fieldwork', 'Accepts the ticket, uploads a before photo, gets the work done by field staff, uploads an after photo and requests closure.', '', ['f_sup0', 'f_sup2', 'f_sup3']],
      ['Manager', 'Closing the ticket', 'Reviews the before/after evidence and closes the ticket. The citizen is notified on the same WhatsApp channel they used.', 'Work not up to the mark goes back to the same Supervisor as a redo; a dissatisfied citizen can request a reopen.', 'f_mgr_closure']
    ];
    var ol = $('.life__steps', root), stage = $('.life__stage', root), txt = $('.life__text', root), bar = $('.life__progress span', root);
    var DUR = 6500, timer = null, visible = false, paused = false, cur = 0;
    var btns = L.map(function (l, i) { var li = h('li'); var b = h('button', { class: 'lstep', type: 'button', 'aria-label': 'Step ' + (i + 1) + ': ' + l[1] }, '<span class="lstep__n">' + (i + 1) + '</span><span class="lstep__t">' + l[1] + '</span>'); li.appendChild(b); if (i < L.length - 1) li.appendChild(h('i', { class: 'lline', 'aria-hidden': 'true' }, '<i></i>')); ol.appendChild(li); return b; });
    function fillOf(i) { return $('.lline i', btns[i].parentNode); }
    function play() {
      clearTimeout(timer); bar.classList.remove('run');
      $$('.lline i', ol).forEach(function (f) { f.classList.remove('run'); }); void bar.offsetWidth;
      if (reduce || !visible || paused) return;
      /* the connector after the current step fills up while it plays */
      var f = fillOf(cur) || bar;
      f.style.setProperty('--dur', DUR + 'ms'); f.style.animationPlayState = ''; f.classList.add('run');
      runEl = f; remain = DUR; t0 = performance.now(); held = false;
      timer = setTimeout(next, DUR);
    }
    function next() { sel((cur + 1) % L.length); }
    /* press and hold anywhere on the stepper to freeze it; let go to carry on from the same point */
    var runEl = null, remain = DUR, t0 = 0, held = false;
    function hold() {
      if (held || !runEl || !runEl.classList.contains('run')) return;
      held = true; clearTimeout(timer);
      remain = Math.max(0, remain - (performance.now() - t0));
      runEl.style.animationPlayState = 'paused';
    }
    function release() {
      if (!held) return;
      held = false; t0 = performance.now();
      runEl.style.animationPlayState = '';
      timer = setTimeout(next, remain);
    }
    root.addEventListener('pointerdown', hold);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { root.addEventListener(ev, release); });
    window.addEventListener('blur', release);
    var sel = tabs(btns, function (i) {
      cur = i; var l = L[i];
      btns.forEach(function (b, j) { b.parentNode.classList.toggle('done', j < i); b.parentNode.classList.toggle('on', j === i); });
      txt.innerHTML = '<p class="life__who">' + l[0] + '</p><h3>' + l[1] + '</h3><p class="life__desc">' + l[2] + '</p><p class="life__alt">' + l[3] + '</p>';
      stage.innerHTML = Array.isArray(l[4]) ? l[4].map(function (p) { return phone(p, l[1]); }).join('') : browser(l[4], l[1]);
      play();
    });
    /* autoplay keeps running on hover; picking a step restarts the timer from there (sel already calls play) */
    if (io) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; play(); }, { threshold: .4 }).observe(root);
  })();

  /* ================= CHARTS: grouped bars ================= */
  (function () {
    var el = $('[data-gbar]'); if (!el) return;
    var D = [['Overall', 97, 88], ['CO &amp; DH', 100, 96], ['Manager', 100, 83], ['Supervisor', 97, 86], ['Service Hub', 93, 86]];
    var html = '<div class="gbar__axis">' + [0, 20, 40, 60, 80, 100].map(function (v) { return '<span style="bottom:' + v + '%">' + v + '</span>'; }).join('') + '</div>';
    html += '<div class="gbar__plot">' + [20, 40, 60, 100].map(function (v) { return '<i class="gbar__grid" style="bottom:' + v + '%"></i>'; }).join('') + '<i class="gbar__grid gbar__grid--base" style="bottom:0"></i><i class="gbar__thr" style="bottom:80%"></i></div>';
    D.forEach(function (d, i) {
      html += '<div class="ggrp' + (i === 0 ? ' ggrp--all' : '') + '">' +
        '<span class="gb" style="--c:var(--violet);--h:' + d[1] + '%" data-t="<b>' + d[0] + '</b><br>Effectiveness: ' + d[1] + '%"><span class="gb__v">' + d[1] + '</span></span>' +
        '<span class="gb" style="--c:var(--conf);--h:' + d[2] + '%" data-t="<b>' + d[0] + '</b><br>Confidence: ' + d[2] + '%"><span class="gb__v">' + d[2] + '</span></span>' +
        '<span class="ggrp__lbl">' + d[0] + '</span></div>';
    });
    el.innerHTML = html;
    var tip = h('div', { class: 'tip', role: 'presentation' }); el.parentNode.appendChild(tip);
    $$('.gb', el).forEach(function (b) {
      b.addEventListener('mouseenter', function () {
        var r = b.getBoundingClientRect(), p = el.parentNode.getBoundingClientRect();
        tip.innerHTML = b.dataset.t; tip.style.left = (r.left - p.left + r.width / 2) + 'px'; tip.style.top = (r.top - p.top - 18) + 'px'; tip.classList.add('on');
      });
      b.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
    });
    watch(el);
  })();

  /* ================= CHARTS: SUS bands ================= */
  (function () {
    var el = $('[data-sus]'); if (!el) return;
    var D = [['Overall', 80.1, 1], ['CO &amp; DH', 71.2], ['Manager', 72.3], ['Supervisor', 87.2], ['Service Hub', 87.1]];
    var bands = '<span class="b-poor" style="width:50%"></span><span class="b-marg" style="width:18%"></span><span class="b-good" style="width:12%"></span><span class="b-exc" style="width:20%"></span>';
    var html = '<div class="sus__bands"><span></span><div><span style="width:50%">Poor</span><span style="width:18%">Marginal</span><span style="width:12%">Good</span><span style="width:20%">Excellent</span></div></div><div class="sus__rows">';
    D.forEach(function (d) {
      html += '<div class="sus__row' + (d[2] ? ' is-all' : '') + '"><span>' + d[0] + '</span><div class="sus__track">' + bands + '<i class="sus__bench"></i><i class="sus__dot" style="--x:' + d[1] + '%"></i><b class="sus__val" style="--x:' + d[1] + '%">' + d[1] + '</b></div></div>';
    });
    html += '</div><div class="sus__scale"><span></span><div>' + [0, 50, 68, 80, 100].map(function (v) { return '<span style="left:' + v + '%">' + v + '</span>'; }).join('') + '</div></div>';
    html += '<p class="sus__note">Dashed line = 68 benchmark. The modified wording makes the comparison indicative rather than exact.</p>';
    el.innerHTML = html;
    watch(el);
  })();

  /* ================= TESTING: headline stats + role matrix (bars grow in on reveal) ================= */
  watch($('[data-tstats]'));

  /* ================= HEATMAPS ================= */
  (function () {
    var root = $('[data-hm]'); if (!root) return;
    var M = [
      ['Review and close ticket', 'Manager', 'fix', 'Cursor activity sat in the top half (details, ETR timeline, photos) while clicks clustered on Close Ticket at the bottom-right. By Fitts’s law, that’s the furthest point from where attention already is.', 'hm1'],
      ['Assign supervisors', 'Manager', 'ok', 'Most clicked the suggested Assign button rather than dragging, validating the suggestion. The few who dragged never checked the ward number, so it needs to be on the card.', 'hm2'],
      ['Accept new assignment', 'Supervisor', 'fix', 'Clicks scattered across the Tickets screen: participants weren’t sure where a new assignment would appear.', 'hm3', 1],
      ['Before / after photo & closure', 'Supervisor', 'ok', 'One call-to-action at a time pays off: clicks concentrate tightly on that single action, with almost nothing elsewhere.', 'hm4', 1],
      ['Generate ticket', 'Service Hub', 'ok', 'A smooth top-left to bottom-right cursor path (details → duplicate check → routing → Generate) with no doubling back.', 'hm5'],
      ['Link duplicate complaint', 'Service Hub', 'ok', 'Clicks land almost entirely on the duplicate-match card and “Link to existing ticket”: exactly the entry points the task needs.', 'hm6'],
      ['Request update on overdue ticket', 'Chief Officer & Dept Head', 'fix', 'The most scattered clicks and the hardest task. Competing colour from status chips, bar charts and KPI deltas added cognitive load.', 'hm7']
    ];
    var list = $('.hm__list', root), img = $('.hm__img', root);
    var btns = M.map(function (m) {
      var b = h('button', { class: 'hmt', type: 'button' }, '<span class="hmt__top"><span><span class="hmt__t">' + m[0] + '</span><br><span class="hmt__role">' + m[1] + '</span></span><span class="hmt__v hmt__v--' + m[2] + '">' + (m[2] === 'ok' ? 'Validated' : 'Needs a fix') + '</span></span><p class="hmt__d">' + m[3] + '</p>');
      list.appendChild(b); return b;
    });
    tabs(btns, function (i) {
      var m = M[i];
      img.innerHTML = '<img class="zoom" src="' + A + m[4] + '.webp" alt="Click heatmap: ' + m[0] + '" loading="lazy">';
    });
  })();

  /* ================= CHAPTER RAIL ================= */
  (function () {
    var rail = $('.rail'); if (!rail || !io) return;
    var links = $$('a', rail), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var secs = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var darkSecs = $$('.sec--dark');
    function update() {
      var mid = window.innerHeight * 0.45, on = null;
      secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= mid) on = s; });
      links.forEach(function (a) { a.classList.toggle('is-on', on && a.getAttribute('href') === '#' + on.id); });
      var y = window.innerHeight / 2, dark = darkSecs.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      rail.classList.toggle('on-dark', dark);
      var hero = $('.cover').getBoundingClientRect();
      rail.classList.toggle('is-hidden', hero.bottom > y);
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  /* ================= RAIL: compact and faded until the cursor nears the right edge ================= */
  (function () {
    var rail = $('.rail'); if (!rail) return;
    var near = false;
    function setNear(v) { if (v !== near) { near = v; rail.classList.toggle('is-near', v); } }
    document.addEventListener('mousemove', function (e) {
      var r = rail.getBoundingClientRect();
      setNear(e.clientX > window.innerWidth - 150 || (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom));
    }, { passive: true });
    document.addEventListener('mouseleave', function () { setNear(false); });
  })();

  /* ================= TOP NAVBAR (same behaviour as other case studies) ================= */
  (function () {
    var nav = $('.topnav'); if (!nav) return;
    var VH = window.innerHeight, IDLE = 1500;
    var last = window.scrollY || 0, hidden = false, suppress = false, hideT = null, supT = null, hh = nav.getBoundingClientRect().height;
    function clearHide() { if (hideT !== null) { clearTimeout(hideT); hideT = null; } }
    function clearSup() { if (supT !== null) { clearTimeout(supT); supT = null; } }
    function show() { hidden = false; nav.style.setProperty('--ny', '0px'); nav.classList.remove('is-hidden'); }
    function hide() { hidden = true; nav.style.setProperty('--ny', -(hh + 8) + 'px'); nav.classList.add('is-hidden'); }
    function scheduleHide() { clearHide(); if (window.scrollY <= VH) return; hideT = setTimeout(function () { hideT = null; if (window.scrollY > VH && !suppress) hide(); }, IDLE); }
    function holdOpen() { clearHide(); clearSup(); suppress = true; show(); supT = setTimeout(function () { supT = null; suppress = false; scheduleHide(); }, IDLE); }
    function onScroll() {
      var y = window.scrollY || 0, d = y - last;
      if (y <= VH) { suppress = false; clearSup(); clearHide(); show(); }
      else if (suppress) { show(); }
      else if (Math.abs(d) >= 8) { if (d > 0) { clearHide(); if (!hidden) hide(); } if (d < 0) { show(); scheduleHide(); } }
      last = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { hh = nav.getBoundingClientRect().height; });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href]')) holdOpen(); });
    nav.addEventListener('focusin', holdOpen);
    if (window.scrollY > VH) scheduleHide();
  })();
})();
