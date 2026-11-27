/* ==========================================================================
   design-intro.js — the cinematic transitions into the design section and
   the code section (every [data-dintro] on the page).
   While the stage is pinned: paint strokes burst outward, "What I | design"
   splits apart, and a small framed design reel zooms to fill the screen.
   Everything is driven by scroll progress (scrubbed, reversible).
   ========================================================================== */
(function () {
  'use strict';

  var RD = window.RD;

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function num(el, prop) { return parseFloat(getComputedStyle(el).getPropertyValue(prop)) || 0; }

  RD.designIntro = {
    init: function () {
      RD.qsa('[data-dintro]').forEach(setup);
    }
  };

  function setup(el) {

      var frame = RD.qs('[data-dintro-frame]', el);
      var img = RD.qs('[data-dintro-img]', el);
      var veil = RD.qs('[data-dintro-veil]', el);
      var caption = RD.qs('[data-dintro-caption]', el);
      var left = RD.qs('[data-dintro-left]', el);
      var right = RD.qs('[data-dintro-right]', el);
      var hint = RD.qs('[data-dintro-hint]', el);
      var strokes = RD.qsa('.dintro__stroke', el).map(function (s) {
        return { el: s, x: num(s, '--x'), y: num(s, '--y'), r: num(s, '--r'), dx: num(s, '--dx'), dy: num(s, '--dy') };
      });

      // Strokes "paint" themselves in when the stage first appears
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { el.classList.add('is-inview'); io.disconnect(); }
        }, { threshold: 0.05 });
        io.observe(el);
      } else {
        el.classList.add('is-inview');
      }

      var last = -1, progress = null, target = 0, lastY = NaN, visible = true;
      var top = 0, range = 1, vw = 0, vh = 0, dirty = true;
      var stage = RD.qs('.dintro__stage', el);
      var mobile = !RD.finePointer;
      var lastStroke = -1;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          lastY = NaN; dirty = true; progress = null;
          el.classList.toggle('dintro--active', visible);
        }, { rootMargin: '150px 0px' }).observe(el);
      }
      if (mobile) el.classList.add('dintro--lightweight');
      function update(dt) {
        if (!visible) return;
        var y = window.scrollY;
        if (dirty) {
          var r = el.getBoundingClientRect();
          top = r.top + y; vh = stage.clientHeight; vw = window.innerWidth;
          range = Math.max(1, r.height - vh); dirty = false; lastY = NaN;
        }
        if (lastY !== y) { target = RD.clamp((y - top) / range, 0, 1); lastY = y; }
        if (progress === null || RD.reducedMotion || Math.abs(target - progress) > .25) progress = target;
        else progress += (target - progress) * RD.damp(.38, dt);
        if (Math.abs(target - progress) < .0005) progress = target;
        var p = progress;
        if (Math.abs(p - last) < 0.0004) return;
        last = p;

        var e = ease(RD.clamp((p - 0.06) / 0.62, 0, 1));
        var portrait = vw < vh;
        var insetY = (portrait ? 30 : 29) * (1 - e);
        var insetX = (portrait ? 12 : 33) * (1 - e);
        if (mobile) {
          frame.style.transform = 'scale(' + (0.48 + 0.52 * e).toFixed(4) + ')';
        } else {
          frame.style.clipPath = 'inset(' + insetY.toFixed(2) + '% ' + insetX.toFixed(2) + '% round ' + (28 * (1 - e)).toFixed(1) + 'px)';
        }
        img.style.transform = 'translate3d(0,' + (-p * 9).toFixed(2) + '%,0) scale(' + (1.32 - 0.32 * e).toFixed(3) + ')';

        left.style.transform = 'translate3d(' + (-e * 62).toFixed(2) + 'vw,0,0)';
        right.style.transform = 'translate3d(' + (e * 62).toFixed(2) + 'vw,0,0)';

        var s = ease(RD.clamp(p / 0.5, 0, 1));
        if (s !== lastStroke) for (var i = 0; i < strokes.length; i++) {
          var d = strokes[i];
          d.el.style.transform = 'translate(-50%,-50%) translate(' + (d.x + d.dx * s).toFixed(2) + 'vw,' + (d.y + d.dy * s).toFixed(2) + 'vh) rotate(' + (d.r * (1 + s * 2)).toFixed(2) + 'deg)';
          d.el.style.opacity = (1 - s).toFixed(3);
        }

        lastStroke = s;
        veil.style.opacity = RD.clamp((e - 0.55) / 0.45, 0, 1).toFixed(3);
        var c = RD.clamp((p - 0.7) / 0.16, 0, 1);
        caption.style.opacity = c.toFixed(3);
        caption.style.transform = 'translate3d(0,' + ((1 - c) * 30).toFixed(1) + 'px,0)';
        hint.style.opacity = (1 - RD.clamp(p / 0.12, 0, 1)).toFixed(3);
      }

      RD.ticker.add(update);
      function invalidate() { dirty = true; last = -1; lastY = NaN; }
      RD.onResize(invalidate);
      window.addEventListener('load', invalidate);
      if (document.fonts) document.fonts.ready.then(invalidate);
      if ('ResizeObserver' in window) new ResizeObserver(invalidate).observe(el);
      if ('IntersectionObserver' in window) {
        var prefetch = new IntersectionObserver(function(entries) {
          if (!entries[0].isIntersecting) return;
          img.loading = 'eager'; if (img.decode) img.decode().catch(function(){}); prefetch.disconnect();
        }, {rootMargin:'900px 0px'}); prefetch.observe(el);
      }
  }
})();
