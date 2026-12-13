/* =========================================================
   KEY ART, case-study components
   Vanilla, no dependencies. Every component is opt-in through a
   data attribute and does nothing if its hook is absent:

     [data-annotated]       annotated media with hotspots
     [data-before-after]    before / after slider
     [data-demo]            live demo, iframe on click
     [data-secnav]          in-page section bar (mobile/tablet)

   Video components ([data-hero-video], [data-chaptered],
   [data-sync-compare]) live in components-video.js, which is only
   fetched when one of them is on the page.
   ========================================================= */
(function () {
  'use strict';

  var SCRIPT = document.currentScript;
  var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ---------- annotated media ----------
     The explanations are always visible next to the image. Pointing at a
     point (hover, focus or tap) lights up its marker, and pointing at a
     marker lights up its point, so the link between them is obvious. */
  function annotated(fig) {
    var marks = all('.cs-mark', fig);
    var items = all('.cs-callout', fig);
    if (!items.length) return;
    function set(i) {
      fig.classList.toggle('has-active', !!i);
      marks.forEach(function (m) { m.classList.toggle('is-on', m.getAttribute('data-i') === i); });
      items.forEach(function (n) { n.classList.toggle('is-on', n.getAttribute('data-i') === i); });
    }
    items.forEach(function (n) {
      var i = n.getAttribute('data-i');
      n.addEventListener('mouseenter', function () { set(i); });
      n.addEventListener('mouseleave', function () { set(null); });
      n.addEventListener('click', function () { set(n.classList.contains('is-on') ? null : i); });
    });
    marks.forEach(function (m) {
      var i = m.getAttribute('data-i');
      m.addEventListener('mouseenter', function () { set(i); });
      m.addEventListener('mouseleave', function () { set(null); });
      m.addEventListener('click', function () {
        set(i);
        var n = items[+i - 1];
        // On narrow screens the list sits under the image: bring the point into view.
        if (n && n.getBoundingClientRect().top > window.innerHeight) {
          n.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
        }
      });
    });
  }

  /* ---------- summary first, full case study on demand ---------- */
  function more(box) {
    var bar = document.querySelector('[data-more-bar]');
    var btn = bar && bar.querySelector('[data-more-toggle]');
    var back = box.querySelector('[data-more-collapse]');
    if (!btn) return;
    var label = btn.querySelector('.cs-more-label');
    var openText = label ? label.textContent : '';
    var secnav = document.querySelector('[data-secnav]');
    function setOpen(open, scroll) {
      box.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Hide the full case study' : openText;
      if (back) back.hidden = !open;
      document.documentElement.classList.toggle('cs-story-open', open);
      if (open) {
        // Lazy pieces inside (reveal, counters, videos) wake up on scroll/resize.
        window.dispatchEvent(new Event('resize'));
        window.dispatchEvent(new Event('scroll'));
        all('[data-reveal]', box).forEach(function (el) { el.classList.add('is-in'); });
        if (scroll) box.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
      }
    }
    bar.hidden = false;
    setOpen(false);
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      setOpen(open, open);
      if (!open) bar.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
    });
    if (back) back.addEventListener('click', function () {
      setOpen(false);
      bar.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      btn.focus({ preventScroll: true });
    });
    // A link to a section inside (the rail, the section bar, a shared URL) opens it first.
    function openFor(hash) {
      if (!hash || hash.length < 2) return false;
      var t = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (t && box.contains(t) && box.hidden) { setOpen(true); return t; }
      return false;
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var t = openFor(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); }
    }, true);
    var t0 = openFor(location.hash);
    if (t0) setTimeout(function () { t0.scrollIntoView(); }, 0);
    window.addEventListener('hashchange', function () { var t = openFor(location.hash); if (t) t.scrollIntoView(); });
  }

  /* ---------- before / after ---------- */
  function beforeAfter(el) {
    var range = el.querySelector('.cs-ba-range');
    if (!range) return;
    var before = el.querySelector('.is-before');
    var after = el.querySelector('.is-after');
    var bl = before ? before.textContent : 'Before';
    var al = after ? after.textContent : 'After';
    function sync() {
      var v = +range.value;
      el.style.setProperty('--pos', v + '%');
      range.setAttribute('aria-valuetext', v + '% ' + bl + ', ' + (100 - v) + '% ' + al);
    }
    range.addEventListener('input', sync);
    sync();
  }

  /* ---------- live demo ---------- */
  function demo(el) {
    var btn = el.querySelector('[data-demo-load]');
    var stage = el.querySelector('.cs-demo-stage');
    var failBox = el.querySelector('[data-demo-fail]');
    var status = el.querySelector('[data-demo-status]');
    if (!btn || !stage) return;
    var timeout = parseInt(el.getAttribute('data-timeout') || '12000', 10);

    btn.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      var settled = false;
      var timer;

      function failed() {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (frame.parentNode) frame.parentNode.removeChild(frame);
        el.classList.remove('is-loading');
        el.classList.add('is-failed');
        if (status) status.textContent = '';
        if (failBox) {
          failBox.hidden = false;
          var a = failBox.querySelector('a');
          if (a) a.focus();
        }
      }

      frame.title = el.getAttribute('data-title') || 'Live demo';
      frame.setAttribute('allow', 'fullscreen; clipboard-write');
      frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      frame.addEventListener('load', function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        el.classList.remove('is-loading');
        el.classList.add('is-live');
        if (status) status.textContent = '';
      });
      frame.addEventListener('error', failed);
      timer = setTimeout(failed, timeout);

      btn.disabled = true;
      el.classList.add('is-loading');
      if (status) status.textContent = 'Loading the live site…';
      frame.src = el.getAttribute('data-src');
      stage.appendChild(frame);
    });
  }

  /* ---------- section bar ---------- */
  function secnav(nav) {
    var links = all('a[href^="#"]', nav);
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var list = nav.querySelector('.cs-secnav-list');
    var current = -1;
    var ticking = false;

    function update() {
      ticking = false;
      var line = window.innerHeight * 0.35;
      var active = -1;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) active = i; });
      if (active === current) return;
      current = active;
      links.forEach(function (a, i) {
        if (i === active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      // Keep the active pill in view without moving the page.
      var a = links[active];
      if (a && list && list.scrollWidth > list.clientWidth) {
        var x = a.offsetLeft - list.clientWidth / 2 + a.offsetWidth / 2;
        list.scrollTo({ left: x, behavior: REDUCED ? 'auto' : 'smooth' });
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- lazy video layer ---------- */
  function loadVideoLayer() {
    if (!document.querySelector('[data-hero-video], [data-chaptered], [data-sync-compare]')) return;
    var s = document.createElement('script');
    s.src = BASE + 'components-video.js';
    s.async = true;
    document.body.appendChild(s);
  }

  function init() {
    all('[data-annotated]').forEach(annotated);
    all('[data-before-after]').forEach(beforeAfter);
    all('[data-demo]').forEach(demo);
    all('[data-more]').forEach(more);
    all('[data-secnav]').forEach(secnav);
    loadVideoLayer();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
