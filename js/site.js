(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* Hero triangle field: drifts upward, scatters away from the pointer */
  (function () {
    var c = $('#fx'); if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), hero = c.parentElement;
    var W = 0, H = 0, tris = [], mouse = { x: -999, y: -999 }, raf = 0;
    var cols = ['61,139,255', '103,232,249', '94,234,212', '238,244,255'];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function init() {
      var n = Math.round(Math.min(64, Math.max(16, W * H / 24000)));
      tris = [];
      for (var i = 0; i < n; i++) {
        tris.push({ x: rnd(0, W), y: rnd(0, H), s: rnd(9, 36), r: rnd(0, 6.28), vr: rnd(-.008, .008),
          vx: rnd(-.2, .2), vy: rnd(-.45, -.08), c: cols[Math.floor(rnd(0, cols.length))], a: rnd(.14, .5), fill: Math.random() > .45 });
      }
    }
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init(); draw(true);
    }
    function draw(still) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < tris.length; i++) {
        var t = tris[i];
        if (!still) {
          var dx = t.x - mouse.x, dy = t.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 160 && d > 0) { var f = (160 - d) / 160; t.x += dx / d * f * 4; t.y += dy / d * f * 4; t.r += f * .06; }
          t.x += t.vx; t.y += t.vy; t.r += t.vr;
          if (t.y < -60) t.y = H + 60; if (t.y > H + 60) t.y = -60;
          if (t.x < -60) t.x = W + 60; if (t.x > W + 60) t.x = -60;
        }
        ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.r);
        ctx.beginPath(); ctx.moveTo(0, -t.s); ctx.lineTo(t.s * .87, t.s * .5); ctx.lineTo(-t.s * .87, t.s * .5); ctx.closePath();
        if (t.fill) { ctx.fillStyle = 'rgba(' + t.c + ',' + t.a + ')'; ctx.fill(); }
        else { ctx.strokeStyle = 'rgba(' + t.c + ',' + Math.min(1, t.a + .2) + ')'; ctx.lineWidth = 1.5; ctx.stroke(); }
        ctx.restore();
      }
    }
    function tick() { draw(false); raf = requestAnimationFrame(tick); }
    size();
    window.addEventListener('resize', size);
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        cancelAnimationFrame(raf); if (es[0].isIntersecting) tick();
      }).observe(hero);
    } else { tick(); }
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
  })();

  /* Rotating line under the headline */
  (function () {
    var el = $('#rot'); if (!el || reduce) return;
    var words = ['online stores', 'developer tools', 'database apps', 'REST APIs'], wi = 0, ci = words[0].length, del = true;
    function step() {
      if (del) {
        ci--; el.textContent = words[wi].slice(0, ci);
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; setTimeout(step, 260); return; }
        setTimeout(step, 32);
      } else {
        ci++; el.textContent = words[wi].slice(0, ci);
        if (ci >= words[wi].length) { del = true; setTimeout(step, 1800); return; }
        setTimeout(step, 70);
      }
    }
    setTimeout(step, 2600);
  })();

  /* Count-up numbers */
  (function () {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = $$('.facts b, .metrics dd, .stat b, .bar-top b').filter(function (e) { return /^\D*\d+(\.\d+)?\D*$/.test(e.textContent.trim()); });
    function run(el) {
      var m = el.textContent.trim().match(/^(\D*)(\d+(?:\.\d+)?)(\D*)$/);
      var pre = m[1], end = parseFloat(m[2]), suf = m[3], dec = (m[2].split('.')[1] || '').length, t0 = null;
      function f(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + (end * e).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(f);
      }
      requestAnimationFrame(f);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); run(en.target); } });
    }, { threshold: .6 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* Mark rows and bars when visible (fills the progress bars) */
  (function () {
    var rows = $$('.proj, .bar-row');
    if (!rows.length) return;
    if (!('IntersectionObserver' in window)) { rows.forEach(function (r) { r.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .35 });
    rows.forEach(function (r) { io.observe(r); });
  })();

  /* Scroll progress and word-by-word lit text */
  var big = $('#big'), words = [];
  if (big && !reduce) {
    var txt = big.textContent.trim().split(/\s+/);
    big.setAttribute('aria-label', big.textContent.trim());
    big.innerHTML = txt.map(function (w) { return '<span class="sw" aria-hidden="true">' + w + '</span>'; }).join(' ');
    big.classList.add('scrub');
    words = $$('.sw', big);
  }
  var prog = $('#prog'), ticking = false;
  function onScroll() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    var tb = $('.topbar'); if (tb) tb.classList.toggle('scrolled', window.scrollY > 24);
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    if (words.length) {
      var vh = window.innerHeight, top = big.getBoundingClientRect().top;
      var p = Math.max(0, Math.min(1, (vh * .9 - top) / (vh * .4)));
      var n = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Contact form */
  (function () {
    var form = $('#contactForm'); if (!form) return;
    var status = $('#formStatus'), done = $('#done'), btn = $('button[type="submit"]', form), msg = $('#message'), count = $('#count');
    function say(t, cls) { status.textContent = t; status.className = cls || ''; }
    function check(el) {
      var f = el.closest('.field'), err = $('.err', f), m = '', v = el.value.trim();
      if (!v) m = 'Please fill this in.';
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) m = 'Enter a valid email address.';
      else if (el.id === 'message' && v.length < 10) m = 'A little more detail, please (10+ characters).';
      f.classList.toggle('bad', !!m); f.classList.toggle('good', !m); err.textContent = m;
      return !m;
    }
    var fields = $$('input[required], textarea[required]', form);
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { check(el); });
      el.addEventListener('input', function () { if (el.closest('.field').classList.contains('bad')) check(el); });
    });
    msg.addEventListener('input', function () { count.textContent = msg.value.length + ' / 1000'; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      fields.forEach(function (el) { if (!check(el)) { ok = false; if (!first) first = el; } });
      if (!ok) { say('Please fix the highlighted fields.', 'fail'); first.focus(); return; }
      btn.disabled = true; btn.classList.add('busy'); $('.lbl', btn).textContent = 'Sending'; say('');
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) { form.reset(); count.textContent = '0 / 1000'; $$('.field', form).forEach(function (f) { f.classList.remove('good', 'bad'); }); done.hidden = false; }
          else { say('The message did not send. Please try again or email me directly.', 'fail'); }
        })
        .catch(function () { say('The message did not send. Please try again or email me directly.', 'fail'); })
        .then(function () { btn.disabled = false; btn.classList.remove('busy'); $('.lbl', btn).textContent = 'Send message'; });
    });
    $('#again').addEventListener('click', function () { done.hidden = true; $('#name').focus(); });
  })();

  if (reduce) return;

  /* Spotlight on project rows and cards */
  $$('.proj, .card').forEach(function (r) {
    r.addEventListener('pointermove', function (e) {
      var b = r.getBoundingClientRect();
      r.style.setProperty('--mx', (e.clientX - b.left) + 'px'); r.style.setProperty('--my', (e.clientY - b.top) + 'px');
    });
  });

  if (!fine) return;

  /* Tilt cards */
  $$('.card, .logo-tile').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, yy = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(700px) rotateX(' + (-yy * 10) + 'deg) rotateY(' + (x * 12) + 'deg) translateY(-5px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* Magnetic buttons */
  $$('.btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22) + 'px,' + ((e.clientY - r.top - r.height / 2) * .32) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* Cursor ring */
  var ring = $('#ring'); if (!ring) return;
  var rx = 0, ry = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) {
    tx = e.clientX; ty = e.clientY; ring.classList.add('on');
    ring.classList.toggle('big', !!(e.target.closest && e.target.closest('a, button')));
  });
  document.addEventListener('pointerleave', function () { ring.classList.remove('on'); });
  (function loop() {
    rx += (tx - rx) * .18; ry += (ty - ry) * .18;
    ring.style.transform = 'translate3d(' + (rx - 17) + 'px,' + (ry - 17) + 'px,0)';
    requestAnimationFrame(loop);
  })();
})();
