/* Profile card: vanilla port of the ProfileCard React component. Styles live in css/profile-card.css. */
(function () {
  var THEME = {
    '--pc-frame': 'rgba(38, 35, 46, 0.66)',
    '--pc-frame-edge': 'rgba(255, 255, 255, 0.08)',
    '--pc-frame-highlight': 'rgba(255, 255, 255, 0.07)',
    '--pc-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
    '--pc-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
    '--pc-tile-edge': 'rgba(255, 255, 255, 0.07)',
    '--pc-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--pc-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
    '--pc-ink': '#f4f4f5',
    '--pc-muted': 'rgba(244, 244, 245, 0.6)',
    '--pc-hover': 'brightness(1.12)',
    '--pc-press': 'brightness(0.8)',
    '--pc-shade': 'rgba(0, 0, 0, 0.4)',
    '--pc-blend': 'color-dodge',
    '--pc-holo-filter': 'hue-rotate(0deg)',
    '--pc-sheen': 'rgba(255, 255, 255, 0.16)'
  };
  var GRAIN = 'url("data:image/svg+xml,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
  ) + '")';
  var MAIL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 7 7.6 5.1a2.4 2.4 0 0 0 2.8 0L21 7"/></svg>';

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function init(root) {
    var d = root.dataset;
    var o = {
      name: d.name || '', title: d.title || '', handle: d.handle || '', status: d.status || '', statusColor: d.statusColor || '#22c55e',
      contactText: d.contactText || 'Contact', contactHref: d.contactHref || '', avatar: d.avatar || '', mini: d.miniAvatar || '',
      radius: 16, holo: 0.8, glare: 0.5, tilt: 12, parallax: 8, intro: true
    };
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.classList.add('profile-card');
    Object.keys(THEME).forEach(function (k) { root.style.setProperty(k, THEME[k]); });
    root.style.setProperty('--pc-radius', o.radius + 'px');
    root.style.setProperty('--pc-backdrop', 'var(--pc-tile)');
    root.style.setProperty('--pc-holo', clamp(o.holo, 0, 1));
    root.style.setProperty('--pc-glare', clamp(o.glare, 0, 1));
    root.style.setProperty('--pc-parallax', o.parallax + 'px');
    root.style.setProperty('--pc-status', o.statusColor);
    root.style.setProperty('--pc-grain', GRAIN);
    root.style.setProperty('--pc-pattern', 'linear-gradient(#000, #000)');
    root.style.setProperty('--pc-pattern-size', '100% 100%');
    root.style.setProperty('--pc-holo-gain', 0.75);
    root.style.setProperty('--pc-holo-detail', 0);

    root.innerHTML =
      '<div class="profile-card__body">' +
        '<div class="profile-card__tile">' +
          '<span class="profile-card__sheen"></span>' +
          '<span class="profile-card__holo"><span class="profile-card__holo-glow"></span><span class="profile-card__holo-shift"></span></span>' +
          (o.avatar ? '<img class="profile-card__photo" src="' + esc(o.avatar) + '" alt="' + esc(o.name) + '" loading="lazy" draggable="false">' : '') +
          '<span class="profile-card__scrim"></span>' +
          '<div class="profile-card__info"><h3 class="profile-card__name">' + esc(o.name) + '</h3><p class="profile-card__title">' + esc(o.title) + '</p></div>' +
          '<span class="profile-card__tile-rim"></span>' +
        '</div>' +
        '<div class="profile-card__footer">' +
          (o.mini ? '<span class="profile-card__avatar"><img src="' + esc(o.mini) + '" alt="" loading="lazy" draggable="false"></span>' : '') +
          '<div class="profile-card__meta"><span class="profile-card__handle">@' + esc(o.handle) + '</span><span class="profile-card__status">' + esc(o.status) + '</span></div>' +
          '<button type="button" class="profile-card__contact" aria-label="' + esc(o.contactText + ' ' + o.name) + '">' + MAIL + esc(o.contactText) + '</button>' +
        '</div>' +
        '<span class="profile-card__glare"></span><span class="profile-card__shade"></span><span class="profile-card__rim"></span>' +
      '</div>';

    var btn = root.querySelector('.profile-card__contact');
    if (o.contactHref) btn.addEventListener('click', function () { window.location.href = o.contactHref; });

    var size = { width: root.offsetWidth, height: root.offsetHeight };
    var x = { p: 0, v: 0, target: 0 }, y = { p: 0, v: 0, target: 0 }, light = { p: 0, target: 0 };
    var raf = 0, last = 0, slowUntil = 0, touchId = null;

    function write() {
      var angle = reduced ? 0 : o.tilt;
      var tilt = Math.min(1, Math.hypot(x.p, y.p));
      var s = root.style;
      s.setProperty('--pc-light-x', ((x.p + 1) * 0.5 * size.width).toFixed(1) + 'px');
      s.setProperty('--pc-light-y', ((y.p + 1) * 0.5 * size.height).toFixed(1) + 'px');
      s.setProperty('--pc-pointer-x', ((x.p + 1) * 50).toFixed(2) + '%');
      s.setProperty('--pc-pointer-y', ((y.p + 1) * 50).toFixed(2) + '%');
      s.setProperty('--pc-band-x', (50 + x.p * 15).toFixed(2) + '%');
      s.setProperty('--pc-band-y', (50 + y.p * 15).toFixed(2) + '%');
      s.setProperty('--pc-rotate-x', (y.p * angle).toFixed(3) + 'deg');
      s.setProperty('--pc-rotate-y', (-x.p * angle).toFixed(3) + 'deg');
      s.setProperty('--pc-shift-x', (x.p * (reduced ? 0 : o.parallax)).toFixed(2) + 'px');
      s.setProperty('--pc-shift-y', (y.p * (reduced ? 0 : o.parallax)).toFixed(2) + 'px');
      s.setProperty('--pc-reach', tilt.toFixed(4));
      s.setProperty('--pc-tilt', (tilt * light.p).toFixed(4));
      s.setProperty('--pc-active', light.p.toFixed(4));
    }
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      var slow = now < slowUntil, stiffness = slow ? 24 : 120, damping = slow ? 9 : 16;
      var steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
      for (var i = 0; i < steps; i++) {
        [x, y].forEach(function (axis) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        });
      }
      var tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      var moving = Math.abs(x.target - x.p) > 0.0005 || Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 || Math.abs(y.v) > 0.0005 || Math.abs(light.target - light.p) > 0.002;
      if (moving) { raf = requestAnimationFrame(frame); }
      else { x.p = x.target; y.p = y.target; light.p = light.target; write(); raf = 0; }
    }
    function wake() { if (raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
    function aim(nx, ny, on) {
      x.target = clamp(nx, -1, 1); y.target = clamp(ny, -1, 1);
      light.target = on === false ? 0 : 1; slowUntil = 0; wake();
    }
    function aimAt(e) {
      var r = root.getBoundingClientRect(); if (!r.width || !r.height) return;
      aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    }
    function release() { aim(0, 0, false); }

    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') aimAt(e); });
    root.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerId === touchId) aimAt(e); });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') release(); });
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; touchId = e.pointerId; aimAt(e); });
    function up(e) { if (e.pointerId !== touchId) return; touchId = null; release(); }
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { size.width = root.offsetWidth; size.height = root.offsetHeight; write(); }).observe(root);
    }
    if (o.intro && !reduced) {
      x.p = 0.62; y.p = -0.55; light.p = 1; slowUntil = performance.now() + 1400; write(); wake();
    } else { write(); }
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-profile-card]'), init);
})();
