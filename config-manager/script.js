// Frame-by-frame "GIF" for the hierarchy stack: steps 1→6, then loops.
// Without JS (or with reduced motion) the final frame (step 6) stays visible.
(function () {
  var stage = document.querySelector('.hier__stage');
  if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var FRAMES = 6, FRAME_MS = 1000, HOLD_LAST_MS = 2000;
  var step = 1, timer = null;

  function show(n) { stage.setAttribute('data-step', n); }
  function tick() {
    var wait = step === FRAMES ? HOLD_LAST_MS : FRAME_MS;
    timer = setTimeout(function () {
      step = step === FRAMES ? 1 : step + 1;
      show(step);
      tick();
    }, wait);
  }
  function start() { if (!timer) { show(step); tick(); } }
  function stop() { clearTimeout(timer); timer = null; }

  // Only animate while the section is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.2 }).observe(stage);
  } else {
    start();
  }
})();

// Pain points: auto-advances every few seconds; clicking (or arrow keys on) an item jumps to its frame.
(function () {
  var sec = document.querySelector('.pain');
  if (!sec) return;
  var tabs = [].slice.call(sec.querySelectorAll('.pain__item'));
  var N = tabs.length, STEP_MS = 2500, step = 1, timer = null, visible = false;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(n, focus) {
    step = n;
    sec.setAttribute('data-step', n);
    tabs.forEach(function (t, i) {
      var on = i + 1 === n;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    document.getElementById('pain-panel').setAttribute('aria-labelledby', 'pain-t' + n);
  }
  function stop() { clearInterval(timer); timer = null; }
  function play() {
    stop();
    if (reduce || !visible) return;
    timer = setInterval(function () { show(step % N + 1); }, STEP_MS);
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i + 1); play(); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = step % N + 1;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') n = (step + N - 2) % N + 1;
      else if (k === 'Home') n = 1;
      else if (k === 'End') n = N;
      if (n) { e.preventDefault(); show(n, true); play(); }
    });
  });
  // Hold still while the visitor is hovering the list or using the keyboard in it.
  sec.querySelector('.pain__list').addEventListener('mouseenter', stop);
  sec.querySelector('.pain__list').addEventListener('mouseleave', play);
  sec.addEventListener('focusin', stop);
  sec.addEventListener('focusout', play);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? play() : stop(); }, { threshold: 0.3 }).observe(sec);
  } else { visible = true; play(); }
  show(1);
})();

// Memories collage: steps through the 9 Figma frames; each photo tile lists the frames it appears in.
(function () {
  var box = document.querySelector('.mem__canvas');
  if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var tiles = [].slice.call(box.querySelectorAll('.mem__tile')).map(function (t) {
    return { el: t, frames: t.getAttribute('data-f').split(' ').map(Number) };
  });
  var FRAMES = 9, FRAME_MS = 1800, frame = 1, timer = null;
  function show(n) {
    tiles.forEach(function (t) { t.el.classList.toggle('is-on', t.frames.indexOf(n) > -1); });
  }
  function start() { if (!timer) timer = setInterval(function () { frame = frame % FRAMES + 1; show(frame); }, FRAME_MS); }
  function stop() { clearInterval(timer); timer = null; }
  if ('IntersectionObserver' in window) {
    // Fetch every frame's photos a little before the collage scrolls into view, so swaps never show a blank tile.
    new IntersectionObserver(function (es, obs) {
      if (es[0].isIntersecting) { tiles.forEach(function (t) { t.el.querySelector('img').loading = 'eager'; }); obs.disconnect(); }
    }, { rootMargin: '800px 0px' }).observe(box);
    new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: 0.25 }).observe(box);
  } else { start(); }
})();
