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

  /* ---------- annotated media ---------- */
  function annotated(fig) {
    var stage = fig.querySelector('.cs-annot-stage');
    var pins = all('.cs-pin', fig);
    if (!stage || !pins.length) return;
    var notes = pins.map(function (p) { return document.getElementById(p.getAttribute('aria-controls')); });
    var compactMq = window.matchMedia('(max-width: 719px)');
    var open = -1;
    var roving = 0;

    fig.classList.add('is-enhanced');
    pins.forEach(function (p, i) { p.style.setProperty('--i', i); });

    function setRoving(i) {
      roving = i;
      pins.forEach(function (p, k) { p.setAttribute('tabindex', k === i ? '0' : '-1'); });
    }

    function place(i) {
      var note = notes[i];
      if (!note) return;
      var s = stage.getBoundingClientRect();
      var r = pins[i].getBoundingClientRect();
      var w = Math.min(320, s.width - 24);
      var px = r.left + r.width / 2 - s.left;
      var py = r.top + r.height / 2 - s.top;
      var x = px + 26;
      if (x + w > s.width - 8) x = px - 26 - w;
      x = Math.max(8, Math.min(x, s.width - w - 8));
      note.style.setProperty('--nw', w + 'px');
      note.style.setProperty('--nx', x + 'px');
      note.style.setProperty('--ny', '0px');
      // Measure once visible, then keep it inside the stage vertically.
      var h = note.offsetHeight || 120;
      var y = Math.max(8, Math.min(py - 28, s.height - h - 8));
      note.style.setProperty('--ny', y + 'px');
    }

    function close(returnFocus) {
      if (open < 0) return;
      var i = open;
      open = -1;
      pins[i].setAttribute('aria-expanded', 'false');
      if (notes[i]) notes[i].classList.remove('is-open');
      if (returnFocus) pins[i].focus();
    }

    function show(i) {
      if (open === i) return;
      close(false);
      open = i;
      pins[i].setAttribute('aria-expanded', 'true');
      if (notes[i]) {
        notes[i].classList.add('is-open');
        place(i);
      }
    }

    function compact() { return compactMq.matches; }

    function layout() {
      var c = compact();
      fig.classList.toggle('is-compact', c);
      pins.forEach(function (p) {
        if (c) {
          p.setAttribute('tabindex', '-1');
          p.setAttribute('aria-hidden', 'true');
        } else {
          p.removeAttribute('aria-hidden');
        }
      });
      if (c) {
        close(false);
        notes.forEach(function (n) { if (n) n.removeAttribute('hidden'); });
      } else {
        setRoving(roving);
        if (open >= 0) place(open);
      }
    }

    pins.forEach(function (p, i) {
      p.addEventListener('click', function (e) {
        e.stopPropagation();
        setRoving(i);
        if (open === i) close(false); else show(i);
      });
      p.addEventListener('keydown', function (e) {
        var k = e.key, to = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') to = (i + 1) % pins.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') to = (i - 1 + pins.length) % pins.length;
        else if (k === 'Home') to = 0;
        else if (k === 'End') to = pins.length - 1;
        else if (k === 'Escape' && open >= 0) { e.preventDefault(); close(true); return; }
        if (to === null) return;
        e.preventDefault();
        setRoving(to);
        pins[to].focus();
        // Follow focus: if a note was open, the neighbour's opens instead.
        if (open >= 0) show(to);
      });
    });

    notes.forEach(function (n, i) {
      if (!n) return;
      var x = n.querySelector('.cs-note-close');
      if (x) x.addEventListener('click', function () { close(true); });
      n.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); close(true); }
      });
      n.addEventListener('click', function (e) { e.stopPropagation(); });
    });

    document.addEventListener('click', function () { if (!compact()) close(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open >= 0 && fig.contains(document.activeElement)) close(true);
    });
    if (compactMq.addEventListener) compactMq.addEventListener('change', layout);
    else compactMq.addListener(layout);
    window.addEventListener('resize', function () { if (open >= 0 && !compact()) place(open); });

    layout();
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
    all('[data-secnav]').forEach(secnav);
    loadVideoLayer();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
