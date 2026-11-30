/* Milan case study — interactions. Plain JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var el = function (tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (name, params) { if (window.trackEvent) window.trackEvent(name, Object.assign({ project_slug: 'milan' }, params || {})); };

  /* ---------- tabs helper ---------- */
  function tabs(root, sel, attr, onSelect, start) {
    var btns = $$(sel, root);
    function pick(i, user) {
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      onSelect(i, user);
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i, true); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        var n = (i + d + btns.length) % btns.length; btns[n].focus(); pick(n, true);
      });
    });
    pick(start || 0, false);
    return pick;
  }

  /* ---------- tooltip ---------- */
  var tip = $('.tip');
  function showTip(e, html) { tip.innerHTML = html; tip.classList.add('is-on'); moveTip(e); }
  function moveTip(e) { var p = e.touches ? e.touches[0] : e; tip.style.left = p.clientX + 'px'; tip.style.top = p.clientY + 'px'; }
  function hideTip() { tip.classList.remove('is-on'); }
  function bindTip(node, html) {
    node.addEventListener('mouseenter', function (e) { showTip(e, html); });
    node.addEventListener('mousemove', moveTip);
    node.addEventListener('mouseleave', hideTip);
  }

  /* ---------- reveal + in-view ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); if (en.target._onIn) en.target._onIn(); } });
  }, { threshold: .2, rootMargin: '0px 0px -8% 0px' }) : null;
  function watch(n, fn) { if (fn) n._onIn = fn; if (io) io.observe(n); else { n.classList.add('in'); if (fn) fn(); } }
  $$('.h2, .lead, .card, .opps li, .notes li, .tasks li, .focus__list li, .process__track li').forEach(function (n) { n.classList.add('rv'); watch(n); });

  /* ---------- top nav hides on scroll down ---------- */
  var nav = $('.topnav'), rail = $('.rail'), lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('is-hidden', y > 200 && y > lastY);
    if (rail) rail.classList.toggle('is-hidden', y < window.innerHeight * .6);
    lastY = y;
  }, { passive: true });

  /* ---------- rail ---------- */
  var railLinks = $$('.rail a');
  if (railLinks.length && 'IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        railLinks.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    railLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* ---------- count-up ---------- */
  $$('[data-count]').forEach(function (b) {
    var to = +b.dataset.count; b.textContent = reduce ? to : '0';
    watch(b, function () {
      if (reduce) return;
      var t0 = performance.now(), dur = 900;
      (function step(t) { var k = Math.min(1, (t - t0) / dur); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  });

  /* ---------- brief ---------- */
  (function () {
    var root = $('[data-brief]'); if (!root) return;
    var V = [
      { t: 'Design a hardware gadget that will serve as a calendar tool for shared use in a typical middle-class Indian household.', adds: [] },
      { t: 'Design a hardware calendar gadget that helps Indian middle-class families stay organised effortlessly by <mark>coordinating daily schedules, chores and vacations across devices</mark>, <mark>preparing custom lists</mark> of everything the family needs to remember, do or buy, <mark>prioritising personal and family goals</mark> and tracking progress, <mark>staying connected to their culture</mark> through the regional calendars of their native place, and <mark>managing personal and household finances</mark>.',
        adds: ['Across devices', 'Custom lists', 'Goals & progress', 'Regional calendars', 'Finances'] }
    ];
    var text = $('.brief__text', root), adds = $('.brief__adds', root);
    tabs(root, '.brief__toggle button', 'v', function (i, user) {
      root.dataset.v = i;
      text.innerHTML = '<span class="fade">' + V[i].t + '</span>';
      adds.innerHTML = '';
      if (!V[i].adds.length) adds.innerHTML = '<li class="plain">Switch to Week 2 to see what the research added.</li>';
      V[i].adds.forEach(function (a, k) { var li = el('li', null, a); li.style.animationDelay = (k * 70) + 'ms'; adds.appendChild(li); });
      if (user) track('brief_toggle', { version: i ? 'revised' : 'initial' });
    }, 1);
  })();

  /* ---------- research charts ---------- */
  (function () {
    var place = $('[data-chart="place"] .chart__body');
    if (place) {
      var P = [['Mumbai', 17], ['Ganpatipule', 8], ['Malgund', 3]], tot = 28;
      var hb = el('div', 'hb');
      P.forEach(function (d) {
        var pct = Math.round(d[1] / tot * 100);
        var row = el('div', 'hb__row', '<div class="hb__lab"><span>' + d[0] + '</span><b>' + d[1] + '</b></div><div class="hb__track"><div class="hb__bar" style="--w:' + (d[1] / P[0][1] * 100) + '%"></div></div>');
        bindTip(row, '<b>' + d[0] + '</b>' + d[1] + ' of 28 people (' + pct + '%)');
        hb.appendChild(row);
      });
      place.appendChild(hb);
      place.appendChild(el('p', 'hb__total', '28 people in total. Mumbai is a metro; Ganpatipule and Malgund are coastal villages in Ratnagiri.'));
      watch(place.parentNode);
    }
    var age = $('[data-chart="age"] .chart__body');
    if (age) {
      var A = [['11–30', 2], ['31–40', 12], ['41–50', 9], ['51–60', 4], ['61–70', 0], ['71–80', 1]], max = 12;
      var col = el('div', 'col'), xs = el('div', 'col__x');
      A.forEach(function (d) {
        var c = el('div', 'col__c' + (d[1] ? '' : ' is-zero'), '<span class="col__v">' + d[1] + '</span><span class="col__b" style="--h:' + (d[1] / max * 100) + '%"></span>');
        bindTip(c, '<b>' + d[0] + ' years</b>' + d[1] + (d[1] === 1 ? ' person' : ' people') + ' (' + Math.round(d[1] / 28 * 100) + '%)');
        col.appendChild(c); xs.appendChild(el('span', null, d[0]));
      });
      age.appendChild(col); age.appendChild(xs);
      age.appendChild(el('p', 'hb__total', 'Three in four were 31 to 50: the parents who run a household.'));
      watch(age.parentNode);
    }
  })();



  /* ---------- cultural models ---------- */
  (function () {
    var root = $('.cmodels'); if (!root) return;
    var M = [
      { src: 'assets/cm_u10.webp', alt: 'Cultural model for a 35-year-old neuroscience researcher', items: [
        ['x', '<b>Husband:</b> the family shared a Google calendar, but he forgot to update it, so it became useless.'],
        ['x', '<b>To-do apps:</b> she has tried many. None stuck.'],
        ['o', '<b>Bengali heritage:</b> her parents followed the Panjika calendar. She dropped the “Bong Calendar” app and now googles festival dates.'],
        ['o', '<b>WhatsApp:</b> her daughter’s school group tells her about holidays, and her own chat holds the grocery list.'],
        ['o', '<b>Physical calendars</b> are kept only for decoration.']
      ] },
      { src: 'assets/cm_u5.webp', alt: 'Cultural model for a 44-year-old life insurance consultant', items: [
        ['x', '<b>Family vacations:</b> coordinating everyone’s different schedules is hard.'],
        ['x', '<b>Personal notebook:</b> she can’t carry it everywhere, so she photographs its pages.'],
        ['o', '<b>Kitchen calendar:</b> records gas, milkman and housemaid payments.'],
        ['o', '<b>Daughter’s education:</b> every exam and result went on the living-room calendar.'],
        ['o', '<b>Nostalgia:</b> she still buys a Kalnirnay calendar like her parents did, though not for religious use.']
      ] }
    ];
    var img = $('.cmodels__fig img', root), list = $('.cmodels__read', root);
    tabs(root, '.tabs button', 'cm', function (i) {
      img.src = M[i].src; img.alt = M[i].alt;
      list.innerHTML = '';
      M[i].items.forEach(function (it, k) { var li = el('li', it[0] === 'o' ? 'ok' : null, it[1]); li.style.animationDelay = (k * 60) + 'ms'; list.appendChild(li); });
    });
  })();

  /* ---------- competitor heatmap ---------- */
  (function () {
    var root = $('[data-heat]'); if (!root) return;
    var C = ['Features', 'Accessibility', 'User flow', 'Navigation', 'Brand identity', 'Tone', 'Descriptiveness'];
    var L = ['', 'Poor', 'Okay', 'Good', 'Outstanding'];
    var P = [
      { n: 'Notion Calendar', s: 'Work calendar', v: [4, 3, 2, 1, 2, 3, 3] },
      { n: 'Google Calendar', s: 'Work calendar', v: [4, 2, 2, 3, 4, 3, 4] },
      { n: 'Kalnirnay 2024', s: 'Religious calendar', v: [3, 1, 1, 2, 1, 1, 3] },
      { n: 'Jain Panchang', s: 'Religious calendar', v: [3, 2, 1, 2, 1, 2, 3] },
      { n: 'Amazon Echo Show 15', s: 'Smart display', v: [4, 3, 3, 3, 1, 2, 3] }
    ];
    var thead = $('thead', root), tbody = $('tbody', root);
    thead.innerHTML = '<tr><th scope="col">Product</th>' + C.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr>';
    P.forEach(function (p, i) {
      var tr = el('tr');
      var th = el('th'); th.scope = 'row';
      th.innerHTML = '<span class="heat__name">' + p.n + '<small>' + p.s + '</small></span>';
      tr.appendChild(th);
      p.v.forEach(function (v, j) {
        var td = el('td', null, L[v]); td.dataset.v = v;
        bindTip(td, '<b>' + p.n + '</b>' + C[j] + ': ' + L[v]);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  })();

  /* ---------- personas ---------- */
  (function () {
    var root = $('[data-fam]'); if (!root) return;
    var F = [
      { n: 'Usha Mukherjee, 68', r: 'Grandmother · retired school teacher', img: 'assets/p_usha.webp?v=2',
        s: 'Usha is religious and proud to tell the family about festivals like Durga Puja. But Bengali religious calendars are hard to find in Mumbai. She brings them back from her hometown, Kharagpur, or waits for her sister to pass the dates on.',
        pain: 'Finding her regional calendar so far from home. She knows it’s online, but technology feels hard, so she has given up.',
        gain: 'Browse and download regional calendars, pinned as a widget. Festive themes build excitement for the whole family.' },
      { n: 'Shweta Mukherjee, 39', r: 'Mother · homemaker', img: 'assets/p_shweta.webp?v=2',
        s: 'Shweta runs the house and her son’s studies. She logs every expense, from ironing to groceries to the maid’s salary, but in a hurry it all lands on the same page. Apps haven’t stuck. Her favourite part of the day is dinner with the whole family, which is getting rare.',
        pain: 'An expense log that’s a headache to review, and too little time with everyone together.',
        gain: 'Finances that sort each entry into its category and total it every month. Compare schedules to find family time.' },
      { n: 'Aarav Mukherjee, 12', r: 'Son · 7th-grade student', img: 'assets/p_aarav.webp?v=2',
        s: 'Aarav plays football on weekends and has tuition four days a week, with timings that keep changing. He has no phone, so the updates go to his mother’s WhatsApp, and he often hears last-minute. He counts down to the end of exams by crossing out dates on the family calendar.',
        pain: 'Learning about class changes at the last moment. The family calendar is the only one he sees every day.',
        gain: 'His classes and countdowns on the shared screen he already checks daily, with no phone needed.' },
      { n: 'Vishal Mukherjee, 42', r: 'Father · sales manager', img: 'assets/p_vishal.webp?v=2',
        s: 'Vishal travels for work two or three times a month. Juggling work and family duties is hard, and confusion about which days he’s home has caused real upset. He wishes he could just tell everyone his travel dates.',
        pain: 'Keeping the family up to date on when he is away, and planning around family events.',
        gain: 'The companion app: add travel dates from anywhere and check what the family has planned.' }
    ];
    var card = $('.fam__card', root);
    function show(i, user) {
      var p = F[i];
      var face = $('.fam__face', card); face.src = p.img; face.alt = p.n.split(',')[0];
      $('.fam__name', card).textContent = p.n;
      $('.fam__role', card).textContent = p.r;
      $('.fam__story', card).textContent = p.s;
      $('.fam__pain', card).textContent = p.pain;
      $('.fam__gain', card).textContent = p.gain;
      $$('.fam__top, .fam__story, .fam__grid', card).forEach(function (n) { n.classList.remove('anim'); void n.offsetWidth; n.classList.add('anim'); });
      if (user) track('persona_select', { value: p.n });
    }
    tabs(root, '.fam__tabs button', 'p', show);
  })();

  /* ---------- usability goals ---------- */
  (function () {
    var root = $('[data-ug]'); if (!root) return;
    var G = [
      ['Learnability', [['Options, data and information are visible and easy to find', 3], ['Takes little time to learn', 3], ['People can learn it on their own', 4], ['Internally consistent', 2], ['Consistent with other products, older methods and past habits', 5], ['New version consistent with the earlier one', 4], ['People remember critical but infrequent tasks', 2]]],
      ['Speed of use', [['Primary and most frequent tasks are quick and easy, at all times', 5], ['Navigation is quick and easy', 4], ['Doesn’t load the user’s memory', 1], ['Flexibility: user controls the sequence of tasks', 0], ['Frequent or critical tasks take few steps and little effort', 5], ['Personalised for the user automatically', 3], ['Localised for specific market segments', 3], ['Users can customise it themselves', 2]]],
      ['Ease of use', [['Clearly communicates its conceptual model', 4], ['Intuitive: users can predict the next step', 4], ['No entry barrier for critical first tasks', 3], ['No unnecessary tasks', 4], ['Automates routine tasks', 5], ['Always on, always accessible', 2]]],
      ['Ease of communication', [['Information is well aggregated, categorised and presented', 3], ['Text and visuals are clear and easy to understand', 3]]],
      ['Error-free use', [['Gives good feedback and shows its current status', 4], ['Doesn’t induce errors', 4], ['Tolerates and prevents errors', 4], ['Helps users recover from errors', 3]]],
      ['Subjective satisfaction', [['Users feel in control (behavioural appeal)', 5], ['Emotionally engaging and fun (reflective appeal)', 4], ['Aesthetically appealing (visceral appeal)', 4]]]
    ];
    var chart = $('.ug__chart', root);
    G.forEach(function (g) {
      var avg = g[1].reduce(function (s, r) { return s + r[1]; }, 0) / g[1].length;
      var grp = el('div', 'ug__grp', '<h4>' + g[0] + '<span>avg ' + avg.toFixed(1) + '</span></h4>');
      g[1].forEach(function (r) {
        var row = el('div', 'ug__row' + (r[1] === 5 ? ' is-top' : ''), '<p>' + r[0] + '</p><div class="ug__bar"><div class="ug__track"><i class="ug__fill" style="--w:' + (r[1] / 5 * 100) + '%"></i></div><span class="ug__v">' + r[1] + '</span></div>');
        grp.appendChild(row);
      });
      chart.appendChild(grp);
    });
    watch(root);
    $$('.ug__filters button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.ug__filters button', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        root.classList.toggle('only-top', b.dataset.f === 'top');
      });
    });
  })();

  /* ---------- IA explorer ---------- */
  (function () {
    var root = $('[data-ia]'); if (!root) return;
    var entry = function () { return { n: 'New event entry', t: 'click', c: [{ n: 'Add category, reminder time, profile and tags', t: 'click' }] }; };
    var TREE = [
      { n: 'Hardware buttons', t: 'hw', c: [{ n: 'Home', t: 'idle' }, { n: 'Search', t: 'idle', c: [{ n: 'Search bar', t: 'home' }, { n: 'Voice input', t: 'home' }, { n: 'Search suggestions', t: 'home' }] }] },
      { n: 'Screensaver', t: 'idle', c: [{ n: 'Urgent event (if any)', t: 'idle' }, { n: 'Today’s date', t: 'idle' }, { n: 'Time', t: 'idle' }, { n: 'Photo carousel', t: 'idle' }] },
      { n: 'Homepage', t: 'home', home: true, c: [
        { n: 'Profile', t: 'home', c: [{ n: 'Family profile (default)', t: 'click' }, { n: 'Other profiles', t: 'click' }, { n: 'Add a profile', t: 'click', c: [{ n: 'Add image / avatar', t: 'click' }, { n: 'Name', t: 'click' }, { n: 'Preferred language', t: 'click' }] }] },
        { n: 'My calendars', t: 'home', c: [{ n: 'National holidays', t: 'click' }, { n: 'Indian holidays', t: 'click' }, { n: 'Birthdays', t: 'click' }, { n: 'Other downloaded calendars', t: 'click' }] },
        { n: 'Add a calendar', t: 'home', c: [{ n: 'Browse for calendars', t: 'click', c: [{ n: 'Frequently downloaded', t: 'click' }, { n: 'Search for calendars', t: 'click' }] }, { n: 'Import a calendar', t: 'click' }] },
        { n: 'Reminders', t: 'home' },
        { n: 'Compare schedules', t: 'home', c: [{ n: 'Each profile’s schedule', t: 'click' }, { n: 'Add new profile / calendar', t: 'click' }] },
        { n: 'Finances', t: 'home', c: [{ n: 'Categories of expenses', t: 'click' }] },
        { n: 'Settings', t: 'home', c: [{ n: 'Select language', t: 'click' }, { n: 'Network / Wi-Fi', t: 'click' }, { n: 'Profile manager', t: 'click', c: [{ n: 'Add / delete', t: 'click' }, { n: 'Set ringtones', t: 'click' }] }, { n: 'Pair a device', t: 'click' }] },
        { n: 'Day view', t: 'home', c: [{ n: 'Upcoming events', t: 'home' }, { n: 'To-do list', t: 'home' }, { n: 'Notepad', t: 'home' }, { n: 'Other widgets', t: 'home' }, { n: 'Next 6 days', t: 'home' }, { n: 'Today', t: 'home', c: [{ n: 'Hourly schedule', t: 'home' }, entry()] }] },
        { n: 'Week view', t: 'home', c: [{ n: 'Current week', t: 'home', c: [{ n: 'Hourly schedules', t: 'home' }] }, entry()] },
        { n: 'Month view', t: 'home', c: [{ n: 'Upcoming events', t: 'home' }, { n: 'To-do list', t: 'home' }, { n: 'Notepad', t: 'home' }, { n: 'Other widgets', t: 'home' }, { n: 'Holidays, high-priority events', t: 'home' }, entry()] },
        { n: 'Year view', t: 'home', c: [{ n: 'Holidays (colour coded)', t: 'home' }, { n: 'Month view', t: 'click' }] }
      ] }
    ];

    // breadth by depth below the homepage
    var levels = [];
    (function count(nodes, d) { nodes.forEach(function (n) { levels[d] = (levels[d] || 0) + 1; if (n.c) count(n.c, d + 1); }); })(TREE[2].c, 0);
    var mx = Math.max.apply(null, levels);
    var bars = $('.ia__bars', root);
    levels.forEach(function (v, d) {
      var r = el('div', 'ia__bar', '<span>Level ' + (d + 1) + '</span><i style="--w:' + (v / mx * 100) + '%"></i><b>' + v + '</b>');
      bindTip(r, '<b>Level ' + (d + 1) + ' below the homepage</b>' + v + ' elements');
      bars.appendChild(r);
    });
    watch(root);

  })();


  /* ---------- swatches ---------- */
  var toast = $('.toast'), toastT;
  function say(msg) { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 1600); }
  $$('.sw button').forEach(function (b) {
    b.addEventListener('click', function () {
      var hex = b.dataset.hex;
      if (navigator.clipboard) navigator.clipboard.writeText(hex).then(function () { say(hex + ' copied'); }, function () { say(hex); });
      else say(hex);
    });
  });

  /* ---------- ideation steps ---------- */
  (function () {
    var root = $('[data-steps]'); if (!root) return;
    var CAP = [
      '<b>Initial concepts.</b> Tablets that lean, fold, hang and stand: we sketched widely before choosing a direction.',
      '<b>Evolution.</b> Narrowing down to one frame and working out the stand, the hinge and where the stylus lives.',
      '<b>Final concept.</b> One wooden handle that hangs the screen on a wall mount, folds back into a tabletop stand, and docks on a wireless charger.'
    ];
    var imgs = $$('.ideate__stage img', root), cap = $('.ideate__cap', root), btns = $$('.steps button', root);
    tabs(root, '.steps button', 's', function (i) {
      imgs.forEach(function (im, j) { im.classList.toggle('is-on', i === j); });
      btns.forEach(function (b, j) { b.classList.toggle('done', j < i); });
      cap.innerHTML = CAP[i];
    });
  })();

  /* ---------- modes ---------- */
  (function () {
    var root = $('[data-modes]'); if (!root) return;
    var M = [
      { x: '42%', y: '33%', d: '42%', c: 'The handle hooks onto a slim wall mount, so it hangs where the paper calendar used to.' },
      { x: '74%', y: '58%', d: '36%', c: 'Swing the handle back and it becomes a stand for a table or counter.' },
      { x: '32%', y: '75%', d: '44%', c: 'Fold the handle down and it lies at a gentle angle, comfortable for writing with the stylus.' }
    ];
    var ring = $('.modes__ring', root), cap = $('.modes__cap', root);
    tabs(root, '.modes__btns button', 'm', function (i) {
      ring.style.setProperty('--x', M[i].x); ring.style.setProperty('--y', M[i].y); ring.style.setProperty('--d', M[i].d);
      cap.textContent = M[i].c;
    });
  })();

  /* ---------- key screens ---------- */
  (function () {
    var root = $('[data-screens]'); if (!root) return;
    var S = [
      { t: 'Homepage', img: 'assets/s_home.webp', alt: 'Milan homepage in Day view', d: 'Everything the family needs to see at a glance. Day view is the default.',
        h: [[10, 5, 'Tabs switch between Day, Week, Month and Year.'], [16, 52, 'Today’s timeline shows how the day will go.'], [55, 18, 'The next six days, with each member’s events as coloured dots.'], [42, 62, 'This week’s upcoming events, each with a countdown.'], [62, 50, 'To-do progress beside the date: 4 of 5 done.'], [87, 50, 'A notepad for handwritten notes.'], [3, 55, 'Taskbar: calendars, reminders, compare schedules, finances, settings.']],
        why: '<b>Why:</b> the office diary had two levels of time, a detailed day and an overview month. Day view opens first; the tabs give the overview.' },
      { t: 'Finances', img: 'assets/s_finance.webp', alt: 'Finances screen with categories and a month calendar', d: 'Add and track expenses, income, and money lent or borrowed, with a monthly total for each.',
        h: [[13, 32, 'Each category, like milk, gets a mini calendar of the days it was logged, plus the amount due.'], [66, 45, 'Each date lists that day’s transactions, colour coded by category.'], [12, 12, 'Switch months to look back.']],
        why: '<b>Why:</b> Shweta’s single-page expense log, and the gas and milk payments we found written on kitchen calendars.' },
      { t: 'Compare schedules', img: 'assets/s_compare.webp', alt: 'Compare schedules screen with three colour-coded profiles', d: 'Put several schedules and calendars side by side to find overlaps and days when everyone is free.',
        h: [[9, 50, 'Colour-coded profiles, so nobody has to read names.'], [56, 52, 'Everyone’s commitments lined up by date.'], [9, 88, 'Add another profile, or a downloaded calendar, to the comparison.']],
        why: '<b>Why:</b> Vishal’s travel and Aarav’s changing tuition, and the family vacations our participants found so hard to coordinate.' },
      { t: 'Screensaver', img: 'assets/s_saver.webp', alt: 'Screensaver with date, today’s events and time over a family photo', d: 'When Milan is idle it shows the day, date and time over a photo the family chooses, with today’s events as a constant reminder.',
        h: [[12, 16, 'Day and date, readable from across the room.'], [20, 48, 'Today’s upcoming events.'], [12, 87, 'The time.']],
        why: '<b>Why:</b> three insights at once: information that finds you, calendars as keepers of memories, and a calendar’s place in the room.' },
      { t: 'Festive themes', img: 'assets/s_festive1.webp', alt: 'Homepage in an Independence Day theme', d: 'Themes that change with the festivals, building excitement and bringing the family together before the celebrations.',
        h: [[55, 18, 'Festivals appear on the date tiles too.']],
        why: '<b>Why:</b> Usha’s pride in passing on festival dates, and families who stay connected to their culture through regional calendars.', themes: ['assets/s_festive1.webp', 'assets/s_festive2.webp'] }
    ];
    var img = $('.device__screen img', root), list = $('.screens__list', root);
    var themeBox = $('.screens__theme', root), cur = 0;
    // hovering a legend item zooms the screen into that part of the UI; leaving resets it
    function hl(j) {
      var h = j == null ? null : S[cur].h[j];
      $$('li', list).forEach(function (li, k) { li.classList.toggle('is-on', k === j); });
      if (!h) { img.style.transform = ''; return; }
      img.style.transformOrigin = h[0] + '% ' + h[1] + '%';
      img.style.transform = 'scale(2.2)';
    }
    list.addEventListener('mouseleave', function () { hl(null); });
    function swap(src, alt) {
      img.classList.add('is-swap');
      var pre = new Image(); pre.onload = pre.onerror = function () { img.src = src; img.alt = alt; img.classList.remove('is-swap'); }; pre.src = src;
    }
    tabs(root, '.tabs button', 'k', function (i, user) {
      cur = i; var s = S[i];
      swap(s.img, s.alt);
      $('.screens__t', root).textContent = s.t;
      $('.screens__d', root).textContent = s.d;
      $('.screens__why', root).innerHTML = s.why;
      list.innerHTML = ''; hl(null);
      s.h.forEach(function (h, j) {
        var li = el('li', null, h[2]); li.tabIndex = 0;
        li.addEventListener('mouseenter', function () { hl(j); });
        li.addEventListener('focus', function () { hl(j); });
        li.addEventListener('blur', function () { hl(null); });
        li.addEventListener('click', function () { hl(li.classList.contains('is-on') ? null : j); });
        list.appendChild(li);
      });
      themeBox.hidden = !s.themes;
      if (s.themes) $$('button', themeBox).forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === 0)); });
      if (user) track('screen_tab', { value: s.t });
    });
    $$('button', themeBox).forEach(function (b, k) {
      b.addEventListener('click', function () {
        $$('button', themeBox).forEach(function (x, j) { x.setAttribute('aria-pressed', String(j === k)); });
        swap(S[cur].themes[k], k ? 'Homepage in a Rakshabandhan theme' : 'Homepage in an Independence Day theme');
      });
    });
  })();

  /* ---------- flows (carousel with side chevrons) ---------- */
  (function () {
    var root = $('[data-flows]'); if (!root) return;
    var FL = [
      { t: 'Using Milan to maintain household finances', face: 'assets/af_shweta.webp', who: 'Shweta',
        img: 'assets/fg_fin.gif?v=2', w: 1318, h: 919, map: 'assets/fl_fin.webp?v=2', mw: 1400, mh: 1328,
        s: 'Shweta no longer has to maintain finances in a single notebook. She can now make entries for regular expenses on the family calendar gadget. The entries are automatically sorted into their categories, and their monthly totals are calculated.' },
      { t: 'Using Milan to download and access regional calendars', face: 'assets/af_usha.webp', who: 'Usha',
        img: 'assets/fg_reg.gif?v=2', w: 1319, h: 921, map: 'assets/fl_reg.webp?v=2', mw: 1400, mh: 1315,
        s: 'Usha does not have to rely on her sister anymore for festival information. She can simply browse and download religious calendars, which the gadget fetches from the internet. The panchang she downloads is added as a widget she can view any time.' },
      { t: 'Using Milan’s companion app to access schedules remotely', face: 'assets/af_vishal.webp', who: 'Vishal',
        img: 'assets/fg_app.gif?v=2', w: 461, h: 962, map: 'assets/fl_app.webp?v=2', mw: 1400, mh: 1052,
        s: 'While travelling, Vishal can now reach his family calendar with ease. He opens the phone app connected to the home gadget and enters the date he will be back. He also checks the important events his family has marked, and plans his work and travel around them.' }
    ];
    var cur = 0, dots = $$('.flows__dots button', root), quote = $('.flows__quote', root);
    var img = $('.flows__screen img', root), map = $('.flows__map img', root), face = $('.flows__face img', root);
    function swap(old, src, w, h, alt) { var n = old.cloneNode(); n.src = src; n.width = w; n.height = h; n.alt = alt; old.replaceWith(n); return n; }
    function show(i, user) {
      cur = (i + FL.length) % FL.length; var f = FL[cur];
      $('.flows__t', root).textContent = f.t;
      $('.flows__s', root).textContent = f.s;
      face.src = f.face; face.alt = f.who;
      quote.style.animation = 'none'; void quote.offsetWidth; quote.style.animation = '';
      dots.forEach(function (d, j) { d.setAttribute('aria-selected', String(j === cur)); });
      map = swap(map, f.map, f.mw, f.mh, 'User flow: ' + f.t);
      img = swap(img, f.img, f.w, f.h, f.t);
      if (user) track('flow_select', { value: f.t });
    }
    $('.flows__nav--prev', root).addEventListener('click', function () { show(cur - 1, true); });
    $('.flows__nav--next', root).addEventListener('click', function () { show(cur + 1, true); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { show(j, true); }); });
    show(0, false);
  })();

  /* ---------- before / after ---------- */
  (function () {
    var root = $('[data-ba]'); if (!root) return;
    var B = [
      { n: 'Hidden actions', b: 'assets/old_home.webp', a: 'assets/new_home.webp',
        p: 'Many actions were hidden inside “Filters”. People didn’t know everything “Calendars” could do, and went looking for “import calendar” in Settings.',
        s: '“Filters” became <b>Reminders</b>, <b>Compare schedules</b> and <b>Finances</b>. “Calendars” became <b>My calendars</b> and <b>Add a calendar</b>.' },
      { n: 'Carousel dots', b: 'assets/old_home.webp', a: 'assets/new_home.webp',
        p: 'The dots on the to-do widget were meant to show a carousel of widgets. People didn’t understand them.',
        s: 'The carousel was replaced with <b>scrollable widgets</b>.' },
      { n: 'Finance dates', b: 'assets/old_fin.webp', a: 'assets/new_fin.webp',
        p: 'Dates written as a comma-separated list made it hard to tell which days an expense was recorded.',
        s: 'Each category got a <b>mini calendar</b> highlighting the days with entries, so gaps are visible at a glance.' },
      { n: 'New entries', b: 'assets/old_entry.webp', a: 'assets/new_entry.webp',
        p: 'People were confused that to-dos could only be added from their personal profile, and didn’t understand the “frequently used” buttons.',
        s: 'An entry can now be <b>added to any profile</b>. The frequently used tags moved into the text field as <b>suggestions</b>.' },
      { n: 'Month grid', b: 'assets/old_mobile.webp', a: 'assets/new_mobile.webp', phone: true,
        p: 'A separate box for every date created a lot of visual clutter on the small screen.',
        s: 'The boxes were simplified into a <b>single grid</b> that suits the phone.' }
    ];
    var pills = $('.pills', root), stage = $('.ba__stage', root);
    B.forEach(function (b, i) { var x = el('button', null, '<i>' + String(i + 1).padStart(2, '0') + '</i>' + b.n); x.type = 'button'; x.setAttribute('role', 'tab'); pills.appendChild(x); });
    function build(b) {
      var c = el('div', 'cmp' + (b.phone ? ' cmp--phone' : ''));
      c.innerHTML = '<img src="' + b.b + '" alt="Before: ' + b.n + '"><div class="cmp__after"><img src="' + b.a + '" alt="After: ' + b.n + '"></div><span class="cmp__line"></span><span class="cmp__knob" aria-hidden="true">⇆</span><span class="cmp__tag cmp__tag--b">Before</span><span class="cmp__tag cmp__tag--a">After</span>';
      var range = el('input'); range.type = 'range'; range.min = 0; range.max = 100; range.value = 50; range.className = 'sr-only'; range.setAttribute('aria-label', 'Compare before and after');
      c.appendChild(range);
      function set(p) { p = Math.max(0, Math.min(100, p)); c.style.setProperty('--p', p + '%'); range.value = p; }
      function fromEvt(e) { var r = c.getBoundingClientRect(); var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; set(x / r.width * 100); }
      var drag = false;
      c.addEventListener('pointerdown', function (e) { drag = true; c.setPointerCapture(e.pointerId); fromEvt(e); });
      c.addEventListener('pointermove', function (e) { if (drag) fromEvt(e); });
      c.addEventListener('pointerup', function () { drag = false; });
      c.addEventListener('pointercancel', function () { drag = false; });
      range.addEventListener('input', function () { set(+range.value); });
      c.tabIndex = 0;
      c.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(+range.value + (e.key === 'ArrowLeft' ? -5 : 5)); } });
      // a small nudge so people notice it can be dragged
      if (!reduce) { set(62); setTimeout(function () { c.style.transition = ''; set(50); }, 450); }
      return c;
    }
    tabs(root, '.pills button', 'b', function (i, user) {
      var b = B[i];
      $('.ba__issue', root).textContent = b.p;
      $('.ba__change', root).innerHTML = b.s;
      $$('.ba__issue, .ba__change', root).forEach(function (n) { n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; });
      stage.innerHTML = ''; stage.appendChild(build(b));
      if (user) track('design_change', { value: b.n });
    });
  })();

  /* ---------- full-bleed intro image: fades out as it scrolls away ---------- */
  (function () {
    var box = $('.intro'); if (!box || reduce) return;
    var ticking = false;
    function update() {
      ticking = false;
      var r = box.getBoundingClientRect(), vh = window.innerHeight;
      var mid = r.top + r.height / 2;                       // distance of image centre from viewport centre
      // only fade out: fully visible until its centre passes the viewport centre, then fades as it leaves upward
      var d = Math.max(0, vh / 2 - mid) / (vh / 2 + r.height / 2); // 0 = centred or below, 1 = just off the top
      var o = Math.max(0, Math.min(1, (1 - d) * 1.2));
      box.style.setProperty('--fade', o.toFixed(3));
      box.style.setProperty('--zoom', (1 + d * 0.06).toFixed(4));
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  })();

  /* ---------- lightbox ---------- */
  (function () {
    var lb = $('.lightbox'), lbImg = lb && $('img', lb);
    if (!lb || !lb.showModal) return;
    document.addEventListener('click', function (e) {
      var z = e.target.closest('.zoom'); if (!z) return;
      lbImg.src = z.currentSrc || z.src; lbImg.alt = z.alt; lb.showModal();
      track('image_zoom', { value: z.getAttribute('src') });
    });
    $('.lightbox__close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  })();
})();
