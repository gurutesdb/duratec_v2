/* =============================================================================
   DURATEC CARBIDE: site behaviour, shared by every page (vanilla JS, no dependencies)
   Modules: 1 utils · 2 preloader · 3 header/mega/drawer · 4 anchors + catalog
            5 reveals/counters · 6 hero · 7 featured · 8 showroom · 9 materials
            10 global map · 11 industries · 12 form/widgets · 13 product images
   ============================================================================= */
(function () {
  'use strict';

  /* ---------- 1. UTILS ---------- */
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, x)); };
  var reducedMotion = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var canHover = function () { return window.matchMedia('(hover: hover) and (pointer: fine)').matches; };
  var isDesktop = function () { return window.matchMedia('(min-width: 1024px)').matches; };
  var rafThrottle = function (fn) { var p = false; return function () { var a = arguments; if (p) return; p = true; requestAnimationFrame(function () { p = false; fn.apply(null, a); }); }; };

  var readyCallbacks = [], isReady = false;
  function onReady(cb) { if (isReady) cb(); else readyCallbacks.push(cb); }
  function markReady() {
    if (isReady) return; isReady = true;
    root.classList.add('ready');
    readyCallbacks.splice(0).forEach(function (cb) { try { cb(); } catch (e) { console.error(e); } });
  }

  var toastEl = $('[data-toast]'), toastT;
  function toast(msg) {
    if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('is-show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2200);
  }

  /* ---------- 2. PRELOADER ---------- */
  (function preloader() {
    var pre = $('#preloader');
    if (!pre || !root.classList.contains('intro-active')) { requestAnimationFrame(function () { requestAnimationFrame(markReady); }); return; }

    try { if (/[?&]intro=1/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* ignore */ }

    var el = {
      grid: $('.pl__grid', pre), logo: $('.pl__logo', pre), mark: $('.pl__mark', pre), sub: $('.pl__sub', pre),
      letters: $$('.pl__word span', pre), frame: $('.pl__frame', pre), work: $('.pl__work', pre), table: $('.pl__table', pre),
      spindle: $('.pl__spindle', pre), flutes: $('.pl__flutes', pre), hole: $('.pl__hole', pre), glow: $('.pl__glow', pre),
      welcome: $('.pl__welcome', pre), w1: $('.pl__w1', pre), w2: $('.pl__w2', pre), progress: $('.pl__progress', pre),
      bar: $('.pl__bar i', pre), pct: $('.pl__pct', pre), canvas: $('.pl__fx', pre), scene: $('.pl__scene', pre), skip: $('.pl__skip', pre)
    };
    var easeOut = function (x) { return 1 - Math.pow(1 - x, 3); };
    var easeIO = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var seg = function (t, a, b) { return clamp((t - a) / (b - a)); };

    // Timeline in seconds (authored at normal speed; SPEED plays it faster: 3.5 s / 1.9 = about 1.8 s)
    var SPEED = 1.9;
    var TL = { grid: [0, .45], logo: [.1, .8], base: [.5, 1.05], frame: [.7, 1.3], descend: [1.2, 1.95], drill: [1.9, 2.95], welcome: [2.35, 3.05], progress: [.2, 3.2], exit: 3.5 };

    // Canvas particle system (sparks + metal chips)
    var ctx = el.canvas.getContext('2d'), parts = [], cw = 0, ch = 0, dpr = 1;
    function sizeCanvas() {
      var r = el.scene.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = r.width; ch = r.height; el.canvas.width = Math.round(cw * dpr); el.canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    var CONTACT = { x: 255 / 480, y: 258 / 330 };
    function emit(n) {
      var k = cw / 520, ox = CONTACT.x * cw, oy = CONTACT.y * ch;
      for (var i = 0; i < n; i++) {
        var chip = Math.random() < .28;
        var a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * (chip ? .8 : 1.05);
        var sp = (chip ? 90 + Math.random() * 180 : 140 + Math.random() * 360) * k;
        parts.push({ x: ox + (Math.random() - .5) * 6 * k, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: chip ? .9 + Math.random() * .4 : .3 + Math.random() * .5, chip: chip, s: (chip ? 1.8 + Math.random() * 2.2 : 1 + Math.random() * 1.2) * Math.max(k, .6), rot: Math.random() * 6, vr: (Math.random() - .5) * 18 });
      }
    }
    function drawParts(dt) {
      ctx.clearRect(0, 0, cw, ch); var g = 900 * (cw / 520);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.life += dt;
        if (p.life >= p.max) { parts.splice(i, 1); continue; }
        p.vy += g * (p.chip ? 1 : .8) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        var u = p.life / p.max, a = 1 - u;
        if (p.chip) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = 'rgba(205,214,226,' + (a * .9) + ')';
          ctx.fillRect(-p.s, -p.s * .35, p.s * 2, p.s * .7); ctx.restore();
        } else {
          var col = u < .3 ? '255,243,214' : (u < .65 ? '255,154,60' : '255,59,48');
          ctx.strokeStyle = 'rgba(' + col + ',' + a + ')'; ctx.lineWidth = p.s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .028, p.y - p.vy * .028); ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function render(t) {
      el.grid.style.opacity = seg(t, TL.grid[0], TL.grid[1]);

      var lp = seg(t, TL.logo[0], TL.logo[1]), le = easeOut(lp);
      el.logo.style.opacity = lp ? 1 : 0;
      el.mark.style.opacity = lp; el.mark.style.transform = 'scale(' + (.6 + .4 * le) + ') rotate(' + ((1 - le) * -120) + 'deg)';
      el.letters.forEach(function (s, i) { var p = easeOut(seg(t, TL.logo[0] + .12 + i * .055, TL.logo[0] + .5 + i * .055)); s.style.opacity = p; s.style.transform = 'translateY(' + ((1 - p) * 16) + 'px)'; });
      el.sub.style.opacity = seg(t, .6, 1);

      var bp = seg(t, TL.base[0], TL.base[1]); el.table.style.opacity = bp; el.work.style.opacity = bp;
      var fp = seg(t, TL.frame[0], TL.frame[1]), dx = (1 - easeOut(fp)) * 150;
      el.frame.style.opacity = fp; el.frame.style.transform = 'translateX(' + dx + 'px)';

      var d1 = easeIO(seg(t, TL.descend[0], TL.descend[1])), d2 = easeOut(seg(t, TL.drill[0], TL.drill[1]));
      var drilling = t > TL.drill[0] - .05 && t < TL.drill[1] + .15;
      var y = -112 * (1 - d1) + 13 * d2 + (drilling ? Math.sin(t * 95) * .7 : 0);
      el.spindle.style.opacity = fp; el.spindle.style.transform = 'translate(' + dx + 'px,' + y + 'px)';
      el.flutes.style.transform = 'translateY(' + ((t * 85) % 14) + 'px)';

      var hp = easeOut(seg(t, TL.drill[0] + .1, TL.drill[1]));
      el.hole.setAttribute('rx', Math.max(.01, 12 * hp)); el.hole.setAttribute('ry', Math.max(.01, 3.8 * hp));
      var gl = seg(t, TL.drill[0] - .05, TL.drill[0] + .25) * (1 - seg(t, TL.drill[1] + .1, TL.drill[1] + .6));
      el.glow.setAttribute('opacity', (gl * (.78 + .22 * Math.sin(t * 46))).toFixed(3));

      var wp = easeOut(seg(t, TL.welcome[0], TL.welcome[1]));
      el.welcome.style.opacity = wp; el.welcome.style.transform = 'translateY(' + ((1 - wp) * 14) + 'px)';
      el.welcome.style.letterSpacing = (.34 + (1 - wp) * .3) + 'em';

      var pp = easeIO(seg(t, TL.progress[0], TL.progress[1]));
      el.progress.style.opacity = seg(t, .2, .6);
      el.bar.style.width = (pp * 100).toFixed(1) + '%'; el.pct.textContent = Math.round(pp * 100) + '%';
    }

    var raf = 0, startTs = null, lastTs = 0, finished = false, failsafe;
    function leave() {
      if (finished) return; finished = true; cancelAnimationFrame(raf); clearTimeout(failsafe);
      try { sessionStorage.setItem('duratec-intro', '1'); } catch (e) { /* ignore */ }
      pre.classList.add('is-leaving'); markReady();
      setTimeout(function () { root.classList.remove('intro-active'); pre.remove(); }, reducedMotion() ? 50 : 500);
    }
    function frame(ts) {
      if (finished) return;
      if (startTs === null) { startTs = ts; lastTs = ts; }
      var t = (ts - startTs) / 1000 * SPEED, dt = Math.min((ts - lastTs) / 1000, .05); lastTs = ts;
      render(t);
      if (t > TL.drill[0] + .1 && t < TL.drill[1] + .45) emit(dt * 170);
      drawParts(dt);
      if (t >= TL.exit) { leave(); return; }
      raf = requestAnimationFrame(frame);
    }

    el.skip.addEventListener('click', leave);
    document.addEventListener('keydown', function (e) { if (!finished && (e.key === 'Escape' || e.key === 'Enter' && document.activeElement === document.body)) leave(); });
    failsafe = setTimeout(leave, 4000); // never trap a visitor behind the intro

    if (reducedMotion()) {
      // Reduced motion: a still logo + welcome line, brief, no movement
      pre.classList.add('is-reduced'); el.grid.style.opacity = 1; el.logo.style.opacity = 1; el.mark.style.opacity = 1;
      el.letters.forEach(function (s) { s.style.opacity = 1; }); el.sub.style.opacity = 1; el.welcome.style.opacity = 1;
      setTimeout(leave, 600);
    } else {
      sizeCanvas(); window.addEventListener('resize', sizeCanvas);
      render(0); raf = requestAnimationFrame(frame);
    }
    try { el.skip.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  })();

  /* ---------- 3. HEADER · MEGA MENU · DRAWER ---------- */
  var header = $('[data-header]');
  var onScrollHeader = function () { header.classList.toggle('is-solid', window.scrollY > 24); };
  window.addEventListener('scroll', rafThrottle(onScrollHeader), { passive: true }); onScrollHeader();

  var megaLi = $('[data-mega]'), trigger = megaLi && $('.nav-trigger', megaLi);
  var closeTimer;
  function megaOpen() { clearTimeout(closeTimer); megaLi.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); header.classList.add('has-open'); }
  function megaClose(returnFocus) {
    clearTimeout(closeTimer); megaLi.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); header.classList.remove('has-open');
    if (returnFocus) trigger.focus();
  }
  if (megaLi) {
    var ops = $$('.mega__op', megaLi), lists = $$('.mega__items', megaLi), pv = $('.mega__pv', megaLi);
    var pvImg = $('[data-pv-img]', megaLi), pvTitle = $('[data-pv-title]', megaLi), pvSub = $('[data-pv-sub]', megaLi), pvTimer;
    var setPreview = function (pvSrc, title, sub) {
      if (pvImg.getAttribute('src') === pvSrc && pvTitle.textContent === title) return;
      pv.classList.add('is-swap'); clearTimeout(pvTimer);
      pvTimer = setTimeout(function () { pvImg.setAttribute('src', pvSrc); pvTitle.textContent = title; pvSub.textContent = sub; pv.classList.remove('is-swap'); }, 130);
    };
    var setOp = function (id) {
      var btn = null;
      ops.forEach(function (b) { var on = b.dataset.op === id; b.classList.toggle('is-active', on); if (on) btn = b; });
      lists.forEach(function (l) { l.classList.toggle('is-active', l.dataset.items === id); });
      if (btn) setPreview(btn.dataset.img, btn.dataset.title, btn.dataset.sub);
    };
    var activeItems = function () { return $$('a', $('.mega__items.is-active', megaLi)); };

    ops.forEach(function (b, i) {
      b.addEventListener('mouseenter', function () { if (canHover()) setOp(b.dataset.op); });
      b.addEventListener('focus', function () { setOp(b.dataset.op); });
      b.addEventListener('click', function () { setOp(b.dataset.op); var f = activeItems()[0]; if (f && !canHover()) f.focus(); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown') n = ops[(i + 1) % ops.length];
        else if (e.key === 'ArrowUp') n = ops[(i - 1 + ops.length) % ops.length];
        else if (e.key === 'ArrowRight') { setOp(b.dataset.op); n = activeItems()[0]; }
        if (n) { e.preventDefault(); n.focus(); }
      });
    });
    $$('.mega__items a', megaLi).forEach(function (a) {
      var showItem = function () { if (a.dataset.img) setPreview(a.dataset.img, a.dataset.title, a.dataset.sub); };
      a.addEventListener('mouseenter', showItem); a.addEventListener('focus', showItem);
      a.addEventListener('keydown', function (e) {
        var links = activeItems(), i = links.indexOf(a), n = null;
        if (e.key === 'ArrowDown') n = links[(i + 1) % links.length];
        else if (e.key === 'ArrowUp') n = links[(i - 1 + links.length) % links.length];
        else if (e.key === 'ArrowLeft') n = $('.mega__op.is-active', megaLi);
        if (n) { e.preventDefault(); n.focus(); }
      });
    });

    megaLi.addEventListener('mouseenter', function () { if (canHover() && isDesktop()) megaOpen(); });
    megaLi.addEventListener('mouseleave', function () { if (canHover()) closeTimer = setTimeout(function () { megaClose(false); }, 200); });
    trigger.addEventListener('click', function () { if (megaLi.classList.contains('is-open')) megaClose(false); else megaOpen(); });
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); megaOpen(); var a = $('.mega__op.is-active', megaLi) || ops[0]; a.focus(); }
    });
    megaLi.addEventListener('keydown', function (e) { if (e.key === 'Escape' && megaLi.classList.contains('is-open')) { e.stopPropagation(); megaClose(true); } });
    megaLi.addEventListener('focusout', function (e) { if (e.relatedTarget && !megaLi.contains(e.relatedTarget)) megaClose(false); });
    document.addEventListener('pointerdown', function (e) { if (megaLi.classList.contains('is-open') && !megaLi.contains(e.target)) megaClose(false); });
  }

  // mobile drawer
  var drawer = $('#drawer'), scrim = $('.drawer-scrim'), burger = $('[data-drawer-open]'), lastFocus = null;
  function focusables() { return $$('a[href], button:not([disabled]), summary', drawer).filter(function (n) { return n.offsetParent !== null; }); }
  function drawerOpen() {
    lastFocus = document.activeElement; scrim.hidden = false; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
    setTimeout(function () { var f = focusables()[1] || focusables()[0]; if (f) f.focus(); }, 60);
  }
  function drawerClose(restore) {
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); scrim.hidden = true;
    burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
    if (restore !== false && lastFocus) lastFocus.focus();
  }
  burger.addEventListener('click', drawerOpen);
  $$('[data-drawer-close]').forEach(function (n) { n.addEventListener('click', function () { drawerClose(n.tagName === 'BUTTON'); }); });
  drawer.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { drawerClose(true); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(); if (!f.length) return; var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', rafThrottle(function () { if (isDesktop()) drawerClose(false); }));
  // accordion: only one operation open at a time
  $$('.acc--l2', drawer).forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) $$('.acc--l2', drawer).forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* ---------- 4. ANCHORS · CATALOG TABS ---------- */
  var tabs = $$('.ctab'), panels = $$('.cat-panel');
  function activateTab(id, focus) {
    tabs.forEach(function (t) { var on = t.dataset.tab === id; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panels.forEach(function (p) { var on = p.id === 'solutions-' + id; p.hidden = !on; p.classList.toggle('is-active', on); });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activateTab(t.dataset.tab); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0]; else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); activateTab(n.dataset.tab, true); }
    });
  });

  function scrollToEl(node, block) {
    node.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: block || 'start' });
  }
  function goTo(id, push) {
    var target = document.getElementById(id); if (!target) return false;
    var panel = target.classList.contains('cat-panel') ? target : target.closest('.cat-panel');
    if (panel) activateTab(panel.id.replace('solutions-', ''));
    if (target.classList.contains('cat-item')) {
      scrollToEl(target, 'center'); target.classList.remove('is-flash'); void target.offsetWidth; target.classList.add('is-flash');
    } else if (panel && $('.catalog__head')) {
      scrollToEl($('.catalog__head'), 'start');
    } else if (id === 'home' || id === 'top') {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    } else { scrollToEl(target, 'start'); }
    if (push) { try { history.pushState(null, '', '#' + id); } catch (e) { /* file:// may refuse; harmless */ } }
    if (megaLi) megaClose(false); drawerClose(false);
    return true;
  }
  var productSel = $('select[name="product"]'), materialSel = $('select[name="material"]');
  function setSelect(sel, text) {
    if (!sel || !text) return;
    var opt = $$('option', sel).filter(function (o) { return o.textContent.trim() === text || o.textContent.trim().indexOf(text) === 0; })[0];
    if (opt) sel.value = opt.value || opt.textContent;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var href = a.getAttribute('href'); if (href.length < 2) return;
    if (a.dataset.product) setSelect(productSel, a.dataset.product);
    if (goTo(href.slice(1), true)) e.preventDefault();
  });
  window.addEventListener('hashchange', function () { if (location.hash.length > 1) goTo(location.hash.slice(1), false); });
  onReady(function () { if (location.hash.length > 1) setTimeout(function () { goTo(location.hash.slice(1), false); }, 80); });

  // Contact page: "Enquire" links elsewhere pass ?product= / ?material= to pre-select the form.
  (function prefill() {
    if (!productSel && !materialSel) return;
    var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) { try { q[p[0]] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); } catch (e) { /* ignore */ } } });
    if (q.product) setSelect(productSel, q.product);
    if (q.material) setSelect(materialSel, q.material + ' ');
    var msg = $('textarea[name="message"]');
    if (q.ref && msg && !msg.value) msg.value = 'Grade / insert: ' + q.ref + '\n';
  })();

  /* ---------- 5. REVEALS · COUNTERS · TIMELINE ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('[data-reveal], .map').forEach(function (n) { if (io) io.observe(n); else n.classList.add('is-in'); });

  function countUp(node) {
    var end = parseFloat(node.dataset.count), dur = 1500, t0 = null;
    if (reducedMotion()) { node.textContent = end; return; }
    node.textContent = '0';
    (function step(ts) { if (t0 === null) t0 = ts; var p = clamp((ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); node.textContent = Math.round(end * e); if (p < 1) requestAnimationFrame(step); })(performance.now());
  }
  if (io) {
    var cio = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } }); }, { threshold: .6 });
    $$('[data-count]').forEach(function (n) { cio.observe(n); });
  }
  var steps = $('[data-steps]');
  if (steps) {
    var updateSteps = rafThrottle(function () {
      var r = steps.getBoundingClientRect(), vh = window.innerHeight;
      steps.style.setProperty('--prog', clamp((vh * .62 - r.top) / r.height).toFixed(3));
    });
    window.addEventListener('scroll', updateSteps, { passive: true }); window.addEventListener('resize', updateSteps); updateSteps();
  }

  /* ---------- 6. HERO CAROUSEL ---------- */
  (function hero() {
    var stage = $('[data-hero]'); if (!stage) return;
    var slides = $$('[data-slide]', stage), dots = $$('.dot', stage), nameEl = $('[data-hero-name]', stage), numEl = $('[data-hero-num]', stage), linkEl = $('[data-hero-link]', stage);
    var toggle = $('[data-hero-toggle]', stage), DUR = 5500, idx = 0, timer = null, userPaused = reducedMotion();
    stage.style.setProperty('--dur', DUR + 'ms');

    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { var on = n === idx; s.classList.toggle('is-active', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      dots.forEach(function (d, n) { d.classList.remove('is-active'); d.setAttribute('aria-selected', n === idx ? 'true' : 'false'); d.tabIndex = n === idx ? 0 : -1; });
      void stage.offsetWidth; dots[idx].classList.add('is-active');
      nameEl.textContent = slides[idx].dataset.name; numEl.textContent = ('0' + (idx + 1)).slice(-2); linkEl.setAttribute('href', slides[idx].dataset.href);
    }
    function schedule() { clearTimeout(timer); if (!userPaused && !stage.classList.contains('is-paused')) timer = setTimeout(function () { go(idx + 1); schedule(); }, DUR); }
    function hoverPause(on) { stage.classList.toggle('is-paused', on); if (!on) { go(idx); } schedule(); }
    function setUserPaused(p) {
      userPaused = p; toggle.setAttribute('aria-pressed', p ? 'true' : 'false'); toggle.setAttribute('aria-label', p ? 'Resume rotation' : 'Pause rotation');
      $('[data-toggle-use]', toggle).setAttribute('href', p ? '#i-play' : '#i-pause'); stage.classList.toggle('is-paused', p);
      if (!p) go(idx); schedule();
    }
    $('[data-hero-prev]', stage).addEventListener('click', function () { go(idx - 1); schedule(); });
    $('[data-hero-next]', stage).addEventListener('click', function () { go(idx + 1); schedule(); });
    dots.forEach(function (d, n) {
      d.addEventListener('click', function () { go(n); schedule(); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var t = (n + (e.key === 'ArrowRight' ? 1 : -1) + dots.length) % dots.length; go(t); dots[t].focus(); schedule(); }
      });
    });
    toggle.addEventListener('click', function () { setUserPaused(!userPaused); });
    // hovering the controls pauses the rotation (the hero fills the screen, so not the whole stage)
    var pauseZone = $('[data-hero-bar]', stage) || stage;
    pauseZone.addEventListener('mouseenter', function () { if (!userPaused && canHover()) hoverPause(true); });
    pauseZone.addEventListener('mouseleave', function () { if (!userPaused && canHover()) hoverPause(false); });
    stage.addEventListener('focusin', function () { if (!userPaused) { stage.classList.add('is-paused'); clearTimeout(timer); } });
    stage.addEventListener('focusout', function () { if (!userPaused) hoverPause(false); });

    // pointer parallax
    var hero = stage;
    if (canHover() && !reducedMotion()) {
      hero.addEventListener('pointermove', rafThrottle(function (e) {
        var r = hero.getBoundingClientRect();
        stage.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        stage.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      }));
    }
    if (userPaused) setUserPaused(true);
    go(0); schedule();
  })();

  /* ---------- 7. FEATURED SCROLL-STORY ---------- */
  (function featured() {
    var wrap = $('[data-featured]'); if (!wrap || !('IntersectionObserver' in window)) return;
    var steps = $$('[data-fstep]', wrap), slides = $$('[data-fslide]', wrap), num = $('[data-feat-num]', wrap);
    function setActive(i) {
      steps.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
      if (num) num.textContent = ('0' + (i + 1)).slice(-2);
    }
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(parseInt(en.target.dataset.index, 10)); });
    }, { rootMargin: '-42% 0px -42% 0px' });
    steps.forEach(function (s) { fio.observe(s); }); setActive(0);
  })();

  /* ---------- 8. SHOWROOM ---------- */
  (function showroom() {
    var wrap = $('[data-cases]'); if (!wrap) return;
    var cases = $$('.case', wrap), hoverT;
    function open(c) {
      cases.forEach(function (x) { var on = x === c; x.classList.toggle('is-active', on); $('.case__btn', x).setAttribute('aria-expanded', on ? 'true' : 'false'); });
    }
    cases.forEach(function (c) {
      $('.case__btn', c).addEventListener('click', function () { open(c); });
      c.addEventListener('mouseenter', function () { if (canHover() && isDesktop()) { clearTimeout(hoverT); hoverT = setTimeout(function () { open(c); }, 140); } });
      c.addEventListener('mouseleave', function () { clearTimeout(hoverT); });
      var stage = $('[data-tilt]', c), model = $('.case__model', c);
      if (stage && canHover() && !reducedMotion()) {
        stage.addEventListener('pointermove', function (e) {
          var r = stage.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
          model.style.setProperty('--ry', (px * 46).toFixed(1) + 'deg'); model.style.setProperty('--rx', (-py * 28).toFixed(1) + 'deg');
        });
        stage.addEventListener('pointerleave', function () { model.style.setProperty('--ry', '0deg'); model.style.setProperty('--rx', '0deg'); });
      }
    });
  })();

  /* ---------- 9. MATERIAL COMPATIBILITY (ISO 513 dial) ---------- */
  (function materials() {
    var wrap = $('[data-materials]'); if (!wrap) return;
    var ISO = [
      { k: 'P', name: 'Steel', short: 'Steel', c: '#2c6fd6', tc: '#fff', desc: 'Carbon steels, alloy steels and tool steels, the most common workpiece group in general machining.' },
      { k: 'M', name: 'Stainless Steel', short: 'Stainless', c: '#e6c229', tc: '#0b1220', desc: 'Austenitic, ferritic and martensitic stainless steels.' },
      { k: 'K', name: 'Cast Iron', short: 'Cast Iron', c: '#e03a3f', tc: '#fff', desc: 'Grey, nodular and malleable cast irons.' },
      { k: 'N', name: 'Non-Ferrous', short: 'Non-Ferrous', c: '#2fa863', tc: '#fff', desc: 'Aluminium, copper, brass and other non-ferrous metals.' },
      { k: 'S', name: 'Super Alloys', short: 'Alloys', c: '#f08a24', tc: '#0b1220', desc: 'Heat-resistant alloys based on nickel, cobalt or titanium.' },
      { k: 'H', name: 'Hardened Steel', short: 'Hardened', c: '#9aa6b8', tc: '#0b1220', desc: 'Hardened steels and chilled cast iron.' }
    ];
    var svg = $('[data-mat-svg]', wrap), panel = $('[data-mat-panel]', wrap), NS = 'http://www.w3.org/2000/svg';
    var R = 194, r = 108, gap = 2, segs = [];
    function polar(cx, cy, rad, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; }
    function arc(a0, a1) {
      var p0 = polar(200, 200, R, a0), p1 = polar(200, 200, R, a1), p2 = polar(200, 200, r, a1), p3 = polar(200, 200, r, a0);
      return 'M' + p0 + 'A' + R + ' ' + R + ' 0 0 1 ' + p1 + 'L' + p2 + 'A' + r + ' ' + r + ' 0 0 0 ' + p3 + 'Z';
    }
    ISO.forEach(function (m, i) {
      var mid = i * 60, g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'mat__seg'); g.setAttribute('role', 'tab'); g.setAttribute('aria-label', 'Group ' + m.k + ': ' + m.name);
      g.setAttribute('tabindex', i === 0 ? '0' : '-1'); g.setAttribute('aria-selected', 'false'); g.style.setProperty('--c', m.c); g.style.setProperty('--tc', m.tc);
      var p = document.createElementNS(NS, 'path'); p.setAttribute('d', arc(mid - 30 + gap, mid + 30 - gap)); g.appendChild(p);
      var lp = polar(200, 200, (R + r) / 2, mid), t1 = document.createElementNS(NS, 'text'), t2 = document.createElementNS(NS, 'text');
      t1.setAttribute('x', lp[0]); t1.setAttribute('y', lp[1] - 8); t1.textContent = m.k;
      t2.setAttribute('x', lp[0]); t2.setAttribute('y', lp[1] + 20); t2.setAttribute('class', 'mat__sub'); t2.textContent = m.short;
      g.appendChild(t1); g.appendChild(t2); svg.appendChild(g); segs.push(g);
      g.addEventListener('click', function () { select(i); });
      g.addEventListener('mouseenter', function () { if (canHover()) select(i); });
      g.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % ISO.length; else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + ISO.length) % ISO.length;
        else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = ISO.length - 1;
        if (n !== null) { e.preventDefault(); select(n); segs[n].focus(); }
      });
    });
    var cur = -1;
    function select(i) {
      if (i === cur) return; cur = i; var m = ISO[i];
      segs.forEach(function (s, n) { s.classList.toggle('is-active', n === i); s.setAttribute('aria-selected', n === i ? 'true' : 'false'); s.setAttribute('tabindex', n === i ? '0' : '-1'); });
      panel.style.setProperty('--iso', m.c);
      $('[data-mat-badge]', panel).textContent = m.k; $('[data-mat-kicker]', panel).textContent = 'Group ' + m.k;
      $('[data-mat-name]', panel).textContent = m.name; $('[data-mat-desc]', panel).textContent = m.desc;
      panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
      var c = $('[data-mat-cta]', panel); if (c && c.tagName === 'A') c.setAttribute('href', 'contact.html?material=' + m.k);
    }
    var cta = $('[data-mat-cta]', panel);
    cta.addEventListener('click', function () { if (materialSel) setSelect(materialSel, ISO[cur].k + ' '); });
    select(0);
  })();

  /* ---------- 10. GLOBAL PRESENCE MAP ---------- */
  (function globalMap() {
    var map = $('[data-map]'); if (!map) return;
    var section = $('#global');
    function setActive(key) {
      $$('.is-active', section).forEach(function (n) { if (n.hasAttribute('data-pin') || n.hasAttribute('data-pin-arc')) n.classList.remove('is-active'); });
      if (!key) return;
      $$('[data-pin="' + key + '"], [data-pin-arc="' + key + '"]', section).forEach(function (n) { n.classList.add('is-active'); });
    }
    $$('[data-pin]', section).forEach(function (n) {
      var key = n.getAttribute('data-pin');
      n.addEventListener('mouseenter', function () { setActive(key); });
      n.addEventListener('mouseleave', function () { setActive(null); });
      n.addEventListener('focus', function () { setActive(key); });
      n.addEventListener('blur', function () { setActive(null); });
      n.addEventListener('click', function () { setActive(key); });
    });
  })();

  /* ---------- 11. INDUSTRIES ---------- */
  (function industries() {
    var list = $('[data-ind-list]'), prev = $('[data-ind-preview]'); if (!list || !prev) return;
    var use = $('[data-ind-use]', prev), t;
    $$('.ind', list).forEach(function (li) {
      li.addEventListener('mouseenter', function () {
        var href = '#' + li.dataset.icon; if (use.getAttribute('href') === href) return;
        prev.classList.add('is-swap'); clearTimeout(t); t = setTimeout(function () { use.setAttribute('href', href); prev.classList.remove('is-swap'); }, 120);
      });
    });
  })();

  /* ---------- 12. FORM · WIDGETS · MISC ---------- */
  var form = $('[data-quote]');
  if (form) {
    var status = $('[data-quote-status]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, bad = [];
      ['name', 'email'].forEach(function (n) { f[n].closest('.field').classList.remove('is-invalid'); });
      if (!f.name.value.trim()) bad.push(f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
      if (bad.length) {
        bad.forEach(function (n) { n.closest('.field').classList.add('is-invalid'); });
        status.className = 'quote__status'; status.textContent = 'Please enter your name and a valid email address.'; bad[0].focus(); return;
      }
      var product = f.product.value, subject = 'Quote request' + (product ? ' – ' + product : '');
      var body = ['Name: ' + f.name.value.trim(), 'Company: ' + f.company.value.trim(), 'Email: ' + f.email.value.trim(), 'Country: ' + f.country.value.trim(),
        'Product of interest: ' + (product || '—'), 'Workpiece material: ' + (f.material.value || '—'), '', f.message.value.trim()].join('\n');
      status.className = 'quote__status is-ok'; status.textContent = 'Opening your email app with the enquiry…';
      window.location.href = 'mailto:export@durateccarbide.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.dataset.copy;
      var done = function () { toast('WeChat ID copied: ' + text); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('WeChat ID: ' + text); } ta.remove();
      }
    });
  });

  var wc = $('[data-wechat]');
  if (wc) {
    var wcBtn = $('.wechat__btn', wc), wcPop = $('.wechat__pop', wc);
    var wcSet = function (open) { wcPop.hidden = !open; wcBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    wcBtn.addEventListener('click', function () { wcSet(wcPop.hidden); });
    document.addEventListener('pointerdown', function (e) { if (!wcPop.hidden && !wc.contains(e.target) && !wc.classList.contains('is-auto')) wcSet(false); });
    wcBtn.addEventListener('click', function () { wc.classList.remove('is-auto'); });
    wc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wcPop.hidden) { wcSet(false); wcBtn.focus(); } });
    var wcClose = $('[data-wechat-close]', wc);
    var remember = function () { try { sessionStorage.setItem('duratec-card-closed', '1'); } catch (er) {} };
    if (wcClose) wcClose.addEventListener('click', function () { wcSet(false); remember(); wcBtn.focus(); });
    // homepage: the contact card slides into the corner once the visitor scrolls past the hero (desktop, once per session)
    var closedBefore = false; try { closedBefore = sessionStorage.getItem('duratec-card-closed') === '1'; } catch (er) {}
    if ($('.hx') && isDesktop() && !closedBefore) {
      var autoOpen = function () { if (wcPop.hidden) { wcSet(true); wc.classList.add('is-auto'); } };
      var onPast = rafThrottle(function () {
        if (window.scrollY > $('.hx').offsetHeight * .7) { window.removeEventListener('scroll', onPast); autoOpen(); }
      });
      window.addEventListener('scroll', onPast, { passive: true });
    }
  }

  var toTop = $('[data-to-top]');
  var onScrollTop = rafThrottle(function () { toTop.classList.toggle('is-visible', window.scrollY > 700); });
  window.addEventListener('scroll', onScrollTop, { passive: true }); onScrollTop();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); });

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- 13. PRODUCT IMAGE SLOTS ----------
     Items without a photo show a "Photo coming soon" tile. To add one, put the photo in assets/images/products/
     and map the item id here (or set it in tools/build-pages.js and rebuild).
     Example:  'turning-inserts': 'assets/images/products/turning-inserts.webp'                     */
  var PRODUCT_IMAGES = {
    // 'turning-inserts': 'assets/images/products/turning-inserts.webp',
  };
  $$('[data-slot]').forEach(function (slot) {
    var src = PRODUCT_IMAGES[slot.dataset.slot]; if (!src) return;
    var art = $('.cat-ph, img', slot), img = new Image(); img.alt = ''; img.loading = 'lazy';
    img.onload = function () { if (!art) return; img.className = art.tagName === 'IMG' ? (art.getAttribute('class') || '') : 'cat-item__art'; art.replaceWith(img); };
    img.src = src;
  });

  /* ---------- 14. 3D INSERT: tilts toward the pointer (mouse) or follows a finger drag (touch) ---------- */
  $$('[data-tilt3d]').forEach(function (box) {
    if (reducedMotion()) return;
    var drag = null, settle;
    function set(rx, ry) { box.style.setProperty('--rx', rx.toFixed(1)); box.style.setProperty('--ry', ry.toFixed(1)); }
    function release() { box.classList.remove('is-live'); set(0, 0); drag = null; }
    var stage = box.closest('.hx__stage') || box;
    stage.addEventListener('pointermove', rafThrottle(function (e) {
      if (e.pointerType === 'mouse') {
        var r = box.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        box.classList.add('is-live'); set(Math.max(-1, Math.min(1, y)) * -26, Math.max(-1, Math.min(1, x)) * 34);
        clearTimeout(settle); settle = setTimeout(release, 2200);
      } else if (drag) {
        set(Math.max(-30, Math.min(30, drag.rx - (e.clientY - drag.y) * .35)), Math.max(-40, Math.min(40, drag.ry + (e.clientX - drag.x) * .45)));
      }
    }));
    stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') release(); });
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      drag = { x: e.clientX, y: e.clientY, rx: 0, ry: 0 }; box.classList.add('is-live');
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { box.addEventListener(ev, function (e) { if (e.pointerType !== 'mouse') release(); }); });
  });

  /* ---------- 15. INSERT SHOWCASE: click a thumbnail to show that insert large ---------- */
  $$('[data-spot]').forEach(function (spot) {
    var thumbs = $$('.tspot__thumb', spot), big = $('[data-spot-img]', spot), refl = $('[data-spot-refl]', spot);
    var nameEl = $('[data-spot-name]', spot), seriesEl = $('[data-spot-series]', spot), cta = $('[data-spot-cta]', spot), swapT = null;
    function show(btn) {
      if (btn.classList.contains('is-active')) return;
      thumbs.forEach(function (t) { var on = t === btn; t.classList.toggle('is-active', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var d = btn.dataset, series = d.seriesName || '';
      var apply = function () {
        big.src = d.src; refl.src = d.src;
        $$('[data-spot-layer]', spot).forEach(function (l) { l.src = d.src; });
        var box3d = $('[data-tilt3d]', spot), word = $('[data-spot-word]', spot);
        if (box3d) box3d.style.setProperty('--spot-max', d.max + 'px'); else big.style.maxWidth = refl.style.maxWidth = d.max + 'px';
        if (word) word.textContent = d.name;
        big.alt = 'Duratec ' + d.name + ' turning insert, ' + series.toLowerCase() + ' series';
        nameEl.textContent = d.name; seriesEl.textContent = series + ' series';
        $$('[data-spot-grades]', spot).forEach(function (t) { t.hidden = t.dataset.spotGrades !== d.series; });
        cta.setAttribute('href', 'contact.html?product=' + encodeURIComponent('Turning — Inserts Range') + '&ref=' + encodeURIComponent(d.name));
        var done = function () { spot.classList.remove('is-swapping'); };
        if (big.complete) requestAnimationFrame(done); else { big.onload = done; big.onerror = done; }
      };
      clearTimeout(swapT);
      if (reducedMotion()) { apply(); return; }
      spot.classList.add('is-swapping'); swapT = setTimeout(apply, 260);
    }
    thumbs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
        e.preventDefault(); var n = thumbs[(i + k + thumbs.length) % thumbs.length]; n.focus(); show(n);
      });
    });
  });

  /* ---------- 16. HOMEPAGE HERO CAROUSEL: 7 slides that cross-fade; arrows, dots, swipe, autoplay ---------- */
  $$('[data-hcar]').forEach(function (car) {
    var slides = $$('[data-hs-slide]', car), dots = $$('.hs__dot', car), cur = 0, timer = null;
    var DELAY = 7000, hovering = false, focused = false, visible = true, stopped = false, root = document.documentElement;
    car.style.setProperty('--hs-delay', DELAY + 'ms');

    function go(n) {
      n = (n + slides.length) % slides.length;
      if (n !== cur) {
        var from = slides[cur], to = slides[n];
        from.classList.remove('is-active'); from.setAttribute('aria-hidden', 'true'); from.inert = true;
        to.classList.add('is-active'); to.removeAttribute('aria-hidden'); to.inert = false;
        dots.forEach(function (d, i) { d.classList.toggle('is-active', i === n); if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
        cur = n;
      }
      schedule();
    }
    // autoplay runs only while the hero is on screen, the intro has finished, and nobody is hovering, focused inside or using it
    function schedule() {
      clearTimeout(timer); car.classList.remove('is-timing');
      if (stopped || hovering || focused || !visible || reducedMotion() || root.classList.contains('intro-active')) return;
      void car.offsetWidth;   // restart the dot's progress animation
      car.classList.add('is-timing');
      timer = setTimeout(function () { go(cur + 1); }, DELAY);
    }

    $('[data-hs-prev]', car).addEventListener('click', function () { go(cur - 1); });
    $('[data-hs-next]', car).addEventListener('click', function () { go(cur + 1); });
    $$('[data-hs-go]', car).forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.hsGo); }); });

    var track = $('[data-hs-track]', car);
    track.addEventListener('mouseenter', function () { hovering = true; schedule(); });
    track.addEventListener('mouseleave', function () { hovering = false; schedule(); });
    car.addEventListener('focusin', function (e) { if (track.contains(e.target)) { focused = true; schedule(); } });
    car.addEventListener('focusout', function (e) { if (!car.contains(e.relatedTarget)) { focused = false; schedule(); } });
    // choosing an insert means the visitor is reading: stop changing slides
    $$('.hs__thumb', car).forEach(function (t) { t.addEventListener('click', function () { stopped = true; schedule(); }); });
    car.addEventListener('keydown', function (e) {
      if (e.target.closest('.hs__thumb')) return;   // the boxes use the arrow keys themselves
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    });

    // swipe on touch screens
    var sx = null, sy = 0;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
    track.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && !e.target.closest('[data-tilt3d]')) go(cur + (dx < 0 ? 1 : -1));
    });
    track.addEventListener('pointercancel', function () { sx = null; });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; schedule(); }, { threshold: .35 }).observe(car);
    }
    if (root.classList.contains('intro-active')) {
      var mo = new MutationObserver(function () { if (!root.classList.contains('intro-active')) { mo.disconnect(); schedule(); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    }
    schedule();
  });

  /* ---------- 17. HERO PRODUCT SLIDES: click an insert box to show it large, with its codes ---------- */
  $$('[data-hs]').forEach(function (sl) {
    var thumbs = $$('.hs__thumb', sl), img = $('[data-hs-img]', sl), refl = $('[data-hs-refl]', sl), word = $('[data-hs-word]', sl);
    var codes = $('[data-hs-codes]', sl), cta = $('[data-hs-cta]', sl), box = $('[data-hs-box]', sl), swapT = null;
    var family = (sl.getAttribute('aria-label') || '').replace(/^.*?:\s*/, '').toLowerCase();
    function show(btn) {
      if (btn.classList.contains('is-active')) return;
      thumbs.forEach(function (t) { var on = t === btn; t.classList.toggle('is-active', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var d = btn.dataset;
      var apply = function () {
        img.src = d.big; refl.src = d.big; img.alt = d.code + ' ' + family;
        word.textContent = d.word; codes.innerHTML = d.codes;
        box.classList.toggle('is-lead', d.lead === '1');
        cta.setAttribute('href', cta.getAttribute('href').replace(/ref=[^&]*/, 'ref=' + encodeURIComponent(d.code)));
        var done = function () { sl.classList.remove('is-swapping'); };
        if (img.complete) requestAnimationFrame(done); else { img.onload = done; img.onerror = done; }
      };
      clearTimeout(swapT);
      if (reducedMotion()) { apply(); return; }
      sl.classList.add('is-swapping'); swapT = setTimeout(apply, 260);
    }
    thumbs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
        e.preventDefault(); e.stopPropagation(); var n = thumbs[(i + k + thumbs.length) % thumbs.length]; n.focus(); show(n);
      });
    });
  });
})();
