/* =========================================================
   KEY ART, video components. Fetched by components.js only
   when the page has one of:

     [data-hero-video]    muted loop: plays in view, pauses off it,
                          poster only under reduced motion
     [data-chaptered]     player + clickable chapter list
     [data-sync-compare]  two videos, one play/pause
   ========================================================= */
(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  // Sources ship as data-src so nothing downloads before it is wanted.
  function arm(video) {
    var armed = false;
    all('source[data-src]', video).forEach(function (s) {
      s.src = s.getAttribute('data-src');
      s.removeAttribute('data-src');
      armed = true;
    });
    if (armed) video.load();
  }

  function play(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
    return p;
  }

  function clock(t) {
    t = Math.max(0, t || 0);
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ---------- hero loop ---------- */
  function heroVideo(v) {
    if (REDUCED) return; // poster only: the source is never attached
    var toggle = v.parentNode.querySelector('[data-video-toggle]');
    var label = toggle && toggle.querySelector('.cs-loop-txt');
    var userPaused = false;
    var visible = false;

    function render() {
      if (!toggle) return;
      toggle.hidden = false;
      toggle.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      if (label) label.textContent = userPaused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', userPaused ? 'Play background video' : 'Pause background video');
    }

    function apply() {
      if (visible && !userPaused && !document.hidden) { arm(v); play(v); }
      else v.pause();
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        userPaused = !userPaused;
        render();
        apply();
      });
    }
    document.addEventListener('visibilitychange', apply);

    if (!('IntersectionObserver' in window)) { visible = true; render(); apply(); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; });
      apply();
    }, { threshold: 0.25 }).observe(v);
    render();
  }

  /* ---------- chaptered ---------- */
  function chaptered(root) {
    var v = root.querySelector('video');
    var buttons = all('[data-t]', root);
    if (!v || !buttons.length) return;
    var times = buttons.map(function (b) { return parseFloat(b.getAttribute('data-t')) || 0; });
    var current = -1;

    function mark() {
      var t = v.currentTime, idx = 0;
      times.forEach(function (s, i) { if (s <= t + 0.05) idx = i; });
      if (idx === current) return;
      current = idx;
      buttons.forEach(function (b, i) {
        b.classList.toggle('is-active', i === idx);
        if (i === idx) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }

    function seek(t) {
      if (v.readyState >= 1) {
        v.currentTime = t;
        play(v);
        return;
      }
      // Nothing loaded yet (preload="none"): load, then jump.
      v.preload = 'metadata';
      v.addEventListener('loadedmetadata', function once() {
        v.removeEventListener('loadedmetadata', once);
        v.currentTime = t;
        play(v);
      });
      v.load();
    }

    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { seek(times[i]); current = -1; });
    });
    v.addEventListener('timeupdate', mark);
    v.addEventListener('seeked', mark);
    mark();
  }

  /* ---------- synced comparison ---------- */
  function syncCompare(root) {
    var vids = all('video', root);
    if (vids.length < 2) return;
    var lead = vids[0];
    var rest = vids.slice(1);
    var toggle = root.querySelector('[data-sync-toggle]');
    var label = root.querySelector('[data-sync-label]');
    var restart = root.querySelector('[data-sync-restart]');
    var time = root.querySelector('[data-sync-time]');
    var bar = root.querySelector('[data-sync-progress]');
    var playing = false;
    var armed = false;

    function render() {
      if (toggle) toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (label) label.textContent = playing ? 'Pause both' : 'Play both';
    }

    function start() {
      if (!armed) { vids.forEach(arm); armed = true; }
      rest.forEach(function (v) { if (Math.abs(v.currentTime - lead.currentTime) > 0.05) v.currentTime = lead.currentTime; });
      vids.forEach(play);
      playing = true;
      render();
    }

    function stop() {
      vids.forEach(function (v) { v.pause(); });
      playing = false;
      render();
    }

    if (toggle) toggle.addEventListener('click', function () { playing ? stop() : start(); });
    if (restart) restart.addEventListener('click', function () {
      vids.forEach(function (v) { if (v.readyState >= 1) v.currentTime = 0; });
      start();
    });

    lead.addEventListener('timeupdate', function () {
      // Nudge followers back when they drift more than a few frames.
      rest.forEach(function (v) {
        if (!v.seeking && v.readyState >= 2 && !v.ended && Math.abs(v.currentTime - lead.currentTime) > 0.12) {
          v.currentTime = Math.min(lead.currentTime, (v.duration || Infinity) - 0.05);
        }
      });
      if (time) time.textContent = clock(lead.currentTime);
      if (bar && lead.duration) bar.parentNode.style.setProperty('--p', (lead.currentTime / lead.duration).toFixed(4));
    });
    // If a follower stalls for data, the drift check above pulls it back
    // once it resumes; if it was paused by the browser, restart it.
    rest.forEach(function (v) {
      v.addEventListener('pause', function () {
        if (playing && !v.ended && !lead.paused) play(v);
      });
    });
    lead.addEventListener('ended', function () {
      if (!playing) return;
      vids.forEach(function (v) { v.currentTime = 0; });
      vids.forEach(play);
    });
    render();
  }

  all('[data-hero-video]').forEach(heroVideo);
  all('[data-chaptered]').forEach(chaptered);
  all('[data-sync-compare]').forEach(syncCompare);
})();
