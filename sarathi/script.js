/* Sarathi case study: the few interactions it needs. Plain JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (name, params) { if (window.trackEvent) window.trackEvent(name, Object.assign({ project_slug: 'sarathi' }, params || {})); };
  var sa = function (t) { return '<span lang="sa">' + t + '</span>'; };

  /* ---------- gentle reveal ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    $$('.sec .wrap > :not(.deco), .split > *, .ask, .info').forEach(function (n) { n.classList.add('rv'); io.observe(n); });
  }

  /* ---------- nav + rail ---------- */
  var nav = $('.topnav'), rail = $('.rail'), lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-hidden', y > 200 && y > lastY);
    rail.classList.toggle('is-hidden', y < window.innerHeight * .6);
    lastY = y;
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

  /* ---------- key flows ---------- */
  var FLOWS = [
    { key: 'find', sk: 'sk_find', n: 6,
      story: '<b>Surekha</b> meets ' + sa('क्रापयति') + ' in a story. Searching online gives conflicting answers, none explaining the form.',
      caps: ['Tap “search a word” on the home screen.', 'Type any form of the word. No need to know its root.', 'The word opens with its breakdown, ' + sa('क्री + णिच्') + ', and meanings in English and Hindi.', 'The word drops into the sentence below.', 'Expand the root for related forms and examples.', 'Forms across four tenses, side by side.'] },
    { key: 'use', sk: 'sk_use', n: 9,
      story: '<b>Lalit</b> wants to write “Did you buy the movie ticket?” but forgets the word for <i>buy</i>. Translators only confuse him.',
      caps: ['Start a sentence from the home screen.', 'Type what you know; a Hindi gloss appears under each word.', 'Search “buy” in English or Hindi.', sa('क्री') + ' opens with its forms.', 'Related forms and example sentences.', 'Tap a word to see its full table.', 'Add the word, drag to reorder, × to remove.', 'Verify the sentence.', 'New words are saved to your examples.'] },
    { key: 'verify', sk: 'sk_verify', n: 12,
      story: '<b>Aarya</b> writes five sentences a week. Nobody checks them, so her mistakes settle in.',
      caps: ['Start from “verify a sentence”.', 'An empty sentence.', 'Possible errors are underlined as she types.', 'Tap one for a suggestion: ' + sa('विद्यार्थी → विद्यार्थिनः') + '.', 'Word details, with gender tabs.', 'Picking ' + sa('शिष्याः') + ' swaps it in.', 'Feedback updates live.', 'Agreement errors show the linked word.', 'On to the next one.', 'Verb agreement, fixed.', 'No underlines left, so ✓ unlocks.', 'Verified and saved.'] },
    { key: 'doubt', sk: 'sk_doubt', n: 7,
      story: '<b>Surekha</b> has a doubt, but hesitates to ask in her class WhatsApp group.',
      caps: ['Open ' + sa('पृच्छा') + ', My doubts.', 'Or tap the doubt icon while writing.', 'The sentence comes along as context.', 'Ask in English, Hindi or Sanskrit.', 'It waits under active doubts.', 'Doubts appear anonymously; a dot marks a reply.', 'Star a helpful answer to save it.'] },
    { key: 'chal', sk: 'sk_chal', n: 3,
      story: '<b>Lalit</b> can\'t set aside long study sessions, so weeks pass without practice.',
      caps: ['Friends\' challenges wait on the home screen.', 'Answer with the same tools as verify.', 'Then see others\' anonymous attempts.'] }
  ];
  var fv = $('[data-flow-view]');
  if (fv) {
    var tabs = $$('[data-flowtabs] button'), fSketch = $('.flow__sketch', fv), fStory = $('.flow__story', fv),
        strip = $('.flow__strip', fv), fPrev = $('.flow__nav--prev', fv), fNext = $('.flow__nav--next', fv);
    var ARROW = '<span class="flow__arrow" aria-hidden="true"><svg viewBox="0 0 40 12"><path d="M1 6h36m-5-5 5 5-5 5"/></svg></span>';
    var navState = function () {
      var max = strip.scrollWidth - strip.clientWidth;
      fv.classList.toggle('is-scroll', max > 4);
      fPrev.disabled = strip.scrollLeft <= 4; fNext.disabled = strip.scrollLeft >= max - 4;
      fv.classList.toggle('can-l', !fPrev.disabled && max > 4); fv.classList.toggle('can-r', !fNext.disabled && max > 4);
    };
    var pick = function (i, user) {
      var f = FLOWS[i];
      tabs.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      fSketch.src = 'assets/' + f.sk + '.webp';
      fStory.innerHTML = f.story;
      strip.innerHTML = f.caps.map(function (c, k) {
        var s = 'assets/' + f.key + '_' + (k + 1) + '.webp?v=2', alt = 'Step ' + (k + 1) + ': ' + c.replace(/<[^>]+>/g, '');
        return (k ? ARROW : '') + '<figure class="flow__step"><button type="button" data-zoom="' + s + '" aria-label="Enlarge step ' + (k + 1) + '"><img src="' + s + '" alt="' + alt.replace(/"/g, '&quot;') + '" width="525" height="1144" loading="lazy"></button>' +
          '<figcaption><span>' + (k + 1) + '</span>' + c + '</figcaption></figure>';
      }).join('');
      strip.scrollLeft = 0;
      requestAnimationFrame(navState);
      if (user) track('sarathi_flow', { flow: f.key });
    };
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i, true); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        var n = (i + d + tabs.length) % tabs.length; tabs[n].focus(); pick(n, true);
      });
    });
    var step = function (d) { var st = $('.flow__step', strip); strip.scrollBy({ left: d * (st ? st.offsetWidth * 2 + 80 : 300), behavior: reduce ? 'auto' : 'smooth' }); };
    fPrev.addEventListener('click', function () { step(-1); });
    fNext.addEventListener('click', function () { step(1); });
    strip.addEventListener('scroll', navState, { passive: true });
    window.addEventListener('resize', navState);
    pick(0, false);
  }

  /* ---------- ideation carousel ---------- */
  $$('[data-car]').forEach(function (car) {
    var track = $('.car__track', car), slides = $$('.car__s', car), dots = $('.car__dots', car), at = 0, sx = null;
    slides.forEach(function (s, i) {
      var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Sketch ' + (i + 1));
      d.addEventListener('click', function () { go(i); }); dots.appendChild(d);
    });
    function go(i) {
      at = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('is-on', j === at); s.setAttribute('aria-hidden', j !== at); $('button', s).tabIndex = j === at ? 0 : -1; });
      $$('button', dots).forEach(function (d, j) { d.setAttribute('aria-current', j === at); });
    }
    $('.car__prev', car).addEventListener('click', function () { go(at - 1); });
    $('.car__next', car).addEventListener('click', function () { go(at + 1); });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(at - 1); if (e.key === 'ArrowRight') go(at + 1); });
    track.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { var b = $('button', slides[at]); b._swiped = true; go(at + (dx < 0 ? 1 : -1)); }
    });
    go(0);
  });

  /* ---------- before / after sliders ---------- */
  $$('.ba').forEach(function (ba) {
    var r = $('.ba__range', ba), set = function () { ba.style.setProperty('--p', r.value + '%'); };
    r.addEventListener('input', set); set();
  });

  /* ---------- lightbox ---------- */
  var lb = $('.lightbox'), lbImg = $('img', lb);
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (!z) return;
    if (z._swiped) { z._swiped = false; return; }
    lbImg.src = z.dataset.zoom; lbImg.alt = z.getAttribute('aria-label') || z.getAttribute('alt') || '';
    if (lb.showModal) lb.showModal(); else window.open(z.dataset.zoom);
    track('sarathi_zoom', { src: z.dataset.zoom });
  });
  $('.lightbox__close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
})();
