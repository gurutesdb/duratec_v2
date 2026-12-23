/* =============================================================================
   DURATEC: 3D insert viewer for the homepage hero (WebGL, three.js r149, no other dependencies)
   Each insert is built procedurally from its ISO shape letter and coating, so it can be turned all
   the way round. Drag (mouse or touch) to rotate; it turns slowly by itself when left alone.
   The thumbnails in [data-spot] carry the model data: data-shape (W C T D V S), data-coat / data-side
   (colours of the faces / flanks), data-pos (1 = positive insert with clearance), data-irid (1 = PVD rainbow).
   If WebGL is unavailable the photo version underneath stays visible.
   ============================================================================= */
(function () {
  'use strict';
  var box = document.querySelector('[data-tilt3d]');
  var spot = box && box.closest('[data-spot]');
  if (!box || !spot || !window.THREE) return;
  var T = window.THREE, root = document.documentElement;

  // Start only after the intro preloader has gone, when the browser is idle: building the studio
  // lighting is heavy, and doing it during the intro would make the intro stutter on slower devices.
  function whenReady(fn) {
    var idle = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 60); })(fn, { timeout: 800 }); };
    if (!root.classList.contains('intro-active')) return idle();
    var mo = new MutationObserver(function () { if (!root.classList.contains('intro-active')) { mo.disconnect(); idle(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  whenReady(init);

  function init() {

  var canvas = document.createElement('canvas');
  canvas.className = 'h3d__gl';
  canvas.setAttribute('role', 'img');
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  box.appendChild(canvas);
  box.classList.add('is-gl');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.3, 6.5);
  camera.lookAt(0, 0, 0);

  /* ---- studio environment for reflections: a soft box with a few bright panels ---- */
  (function studio() {
    var env = new T.Scene();
    var room = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x4e575e, side: T.BackSide }));
    env.add(room);
    function panel(w, h, x, y, z, ry, rx, c) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c || 0xffffff, side: T.DoubleSide }));
      m.position.set(x, y, z); m.rotation.y = ry || 0; m.rotation.x = rx || 0; env.add(m);
    }
    panel(10, 2.2, 0, 5.8, 0, 0, Math.PI / 2, 0xffffff);      // overhead strip
    panel(3, 8, -9.8, 0, 0, Math.PI / 2, 0, 0xf2f4f6);       // left softbox
    panel(2, 8, 9.8, 1, -2, -Math.PI / 2, 0, 0xffffff);      // right strip
    panel(14, 3, 0, -1, -9.8, 0, 0, 0xd9dee2);               // back wall glow
    panel(6, 1.2, 0, -5.9, 3, 0, -Math.PI / 2, 0x5a646c);    // dark floor bounce
    var pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.035).texture;
    pm.dispose();
  })();
  var key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(3, 5, 6); scene.add(key);
  var rim = new T.DirectionalLight(0xffffff, 1.1); rim.position.set(-5, 3, -4); scene.add(rim);
  var rim2 = new T.DirectionalLight(0xdfe6ea, 0.7); rim2.position.set(5, -1, -3); scene.add(rim2);
  scene.add(new T.AmbientLight(0xffffff, 0.15));

  /* ---- soft contact shadow ---- */
  var shadowTex = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
    var r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(30,38,44,.55)'); r.addColorStop(1, 'rgba(30,38,44,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); var t = new T.CanvasTexture(c); return t;
  })();
  var shadow = new T.Mesh(new T.PlaneGeometry(3.6, 1.1), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.55; scene.add(shadow);

  /* ---- geometry: ISO shapes ---- */
  function polygon(shape) {
    var V = function (x, y) { return new T.Vector2(x, y); }, pts = [], i, a;
    var rhomb = function (deg) { var h = deg * Math.PI / 360; return [V(Math.cos(h), 0), V(0, Math.sin(h)), V(-Math.cos(h), 0), V(0, -Math.sin(h))]; };
    if (shape === 'S') pts = [V(1, 1), V(-1, 1), V(-1, -1), V(1, -1)];
    else if (shape === 'C') pts = rhomb(80);
    else if (shape === 'D') pts = rhomb(55);
    else if (shape === 'V') pts = rhomb(35);
    else {
      var tri = []; for (i = 0; i < 3; i++) { a = Math.PI / 2 + i * 2 * Math.PI / 3; tri.push(V(Math.cos(a), Math.sin(a))); }
      if (shape === 'T') pts = tri;
      else { // W: trigon, each side bent outward at its middle (80° corners)
        for (i = 0; i < 3; i++) {
          var p = tri[i], n = tri[(i + 1) % 3], m = p.clone().add(n).multiplyScalar(0.5);
          pts.push(p, m.clone().multiplyScalar(1 + 0.32));
        }
      }
    }
    // centre and scale to a 2.3-unit bounding box
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    pts.forEach(function (q) { minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); minY = Math.min(minY, q.y); maxY = Math.max(maxY, q.y); });
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, s = 2.3 / Math.max(maxX - minX, maxY - minY);
    if (shape === 'T' || shape === 'W') cy = 0; // keep the hole on the centroid for 3-sided shapes
    return pts.map(function (q) { return V((q.x - cx) * s, (q.y - cy) * s); });
  }
  function inradius(pts) {
    var r = 1e9;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], d = b.clone().sub(a), n = new T.Vector2(d.y, -d.x).normalize();
      r = Math.min(r, Math.abs(n.dot(a)));
    }
    return r;
  }
  function rounded(pts, scale, rad, path) {
    var P = pts.map(function (q) { return q.clone().multiplyScalar(scale); }), sh = path || new T.Shape();
    for (var i = 0; i < P.length; i++) {
      var v = P[i], p = P[(i - 1 + P.length) % P.length], n = P[(i + 1) % P.length];
      var r = Math.min(rad, v.distanceTo(p) * 0.45, v.distanceTo(n) * 0.45);
      var a = v.clone().add(p.clone().sub(v).normalize().multiplyScalar(r)), b = v.clone().add(n.clone().sub(v).normalize().multiplyScalar(r));
      if (i === 0) sh.moveTo(a.x, a.y); else sh.lineTo(a.x, a.y);
      sh.quadraticCurveTo(v.x, v.y, b.x, b.y);
    }
    sh.closePath(); return sh;
  }
  function circle(r, path) { var c = path || new T.Path(); c.absarc(0, 0, r, 0, Math.PI * 2, true); return c; }
  function ring(pts, outer, inner, rad, holeR) {
    var s = rounded(pts, outer, rad);
    if (inner) s.holes.push(rounded(pts, inner, rad, new T.Path())); // ExtrudeGeometry fixes hole winding itself
    if (holeR) s.holes.push(circle(holeR));
    return s;
  }

  function buildInsert(d) {
    var pts = polygon(d.shape), ir = inradius(pts), t = ir * 0.62, holeR = ir * 0.36, corner = 0.09;
    var group = new T.Group();
    var cap = makeMat(d.coat, d.irid), side = d.side && d.side !== d.coat ? makeMat(d.side, false) : cap;
    var groove = makeMat(shade(d.coat, 0.42), d.irid, 0.55);
    var body = new T.Shape(); rounded(pts, 1, corner, body); body.holes.push(circle(holeR));
    var geo = new T.ExtrudeGeometry(body, { depth: t, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3, curveSegments: 40 });
    if (d.pos) { // positive insert: flanks taper 7° toward the bottom
      var pa = geo.attributes.position, k = Math.tan(7 * Math.PI / 180);
      for (var i = 0; i < pa.count; i++) {
        var z = pa.getZ(i), f = 1 - k * (t - Math.min(t, Math.max(0, z))) / 1.15;
        pa.setX(i, pa.getX(i) * f); pa.setY(i, pa.getY(i) * f);
      }
      geo.computeVertexNormals();
    }
    geo.translate(0, 0, -t / 2);
    group.add(new T.Mesh(geo, [cap, side]));
    // chipbreaker: raised cutting rim, groove, raised centre boss around the hole
    function relief(z, dir) {
      var rimS = ring(pts, 0.965, 0.8, corner, 0);
      var rimG = new T.ExtrudeGeometry(rimS, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 32 });
      var bossS = ring(pts, 0.6, 0, corner * 0.8, holeR * 1.12);
      var bossG = new T.ExtrudeGeometry(bossS, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 3, curveSegments: 40 });
      // the groove between rim and boss: a darker, rougher band just above the face
      var grooveS = ring(pts, 0.8, 0.6, corner, 0);
      var grooveM = new T.Mesh(new T.ShapeGeometry(grooveS, 32), groove);
      grooveM.position.z = z + dir * 0.004; if (dir < 0) grooveM.rotation.y = Math.PI; group.add(grooveM);
      [rimG, bossG].forEach(function (g) { var m = new T.Mesh(g, cap); m.position.z = z; m.scale.z = dir; if (d.pos) m.scale.x = m.scale.y = 0.995; group.add(m); });
    }
    relief(t / 2 + 0.02, 1);
    if (!d.pos) relief(-t / 2 - 0.02, -1); // negative inserts are double-sided
    group.userData.size = Math.max(2.3, 2.3);
    return group;
  }
  var matCache = {};
  function shade(hex, f) { var c = new T.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); }
  function makeMat(hex, irid, rough) {
    var k = hex + (irid ? 'i' : '') + (rough || '');
    if (matCache[k]) return matCache[k];
    var m = new T.MeshPhysicalMaterial({ color: new T.Color(hex || '#666').convertSRGBToLinear(), metalness: 0.62, roughness: rough || (irid ? 0.24 : 0.3), clearcoat: 0.8, clearcoatRoughness: 0.18, envMapIntensity: 1.35 });
    if (irid) { m.iridescence = 0.6; m.iridescenceIOR = 1.45; m.iridescenceThicknessRange = [380, 820]; }
    return (matCache[k] = m);
  }

  /* ---- scene state ---- */
  var holder = new T.Group(); scene.add(holder);
  var model = null, yaw = -0.5, pitch = 0.32, vYaw = 0, vPitch = 0, idleAt = 0, drag = null, swap = null, label = '';
  function specFrom(btn) {
    var d = btn.dataset, key = (d.src || '').split('/').pop().replace(/\.[a-z]+$/, '');
    return { key: key, shape: d.shape || 'C', coat: d.coat || '#666', side: d.side || d.coat, pos: d.pos === '1', irid: d.irid === '1', name: d.name };
  }

  /* ---- the real product: the insert's own photo, extruded along its traced outline ---- */
  var PHOTO = window.DURATEC_INSERTS || {}, texCache = {};
  function photoTexture(key, cb) {
    if (texCache[key]) { if (texCache[key].ready) cb(texCache[key].tex); else texCache[key].wait.push(cb); return; }
    var entry = texCache[key] = { ready: false, wait: [cb] };
    entry.tex = new T.TextureLoader().load(PHOTO[key].img, function (t) {
      t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      entry.ready = true; entry.wait.forEach(function (f) { f(t); }); entry.wait = [];
    }, undefined, function () { entry.failed = true; entry.wait.forEach(function (f) { f(null); }); entry.wait = []; });
  }
  function buildPhotoInsert(d, tex) {
    var P = PHOTO[d.key], S = 2.5, Wd = P.aspect >= 1 ? S : S * P.aspect, Hd = P.aspect >= 1 ? S / P.aspect : S;
    var depth = 0.14, group = new T.Group();
    var t = tex.clone(); t.needsUpdate = true; t.repeat.set(1 / Wd, 1 / Hd); t.offset.set(0.5, 0.5);
    var face = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.7, roughness: 0.55, metalness: 0.1,
      envMapIntensity: 0.22, alphaTest: 0.5, toneMapped: false });
    var side = new T.MeshPhysicalMaterial({ color: new T.Color(P.side).convertSRGBToLinear(), metalness: 0.75, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    P.shapes.forEach(function (ring) {
      var sh = new T.Shape();
      ring.forEach(function (q, i) { var x = (q[0] - 0.5) * Wd, y = (0.5 - q[1]) * Hd; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); });
      sh.closePath();
      var g = new T.ExtrudeGeometry(sh, { depth: depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 2, curveSegments: 4 });
      g.translate(0, 0, -depth / 2);
      group.add(new T.Mesh(g, [face, side]));
    });
    group.userData.photo = true;
    return group;
  }

  function show(btn, instant) {
    var s = specFrom(btn);
    if (PHOTO[s.key] && !(texCache[s.key] && texCache[s.key].failed)) {
      current = btn;
      photoTexture(s.key, function (tex) { if (current !== btn) return; present(tex ? buildPhotoInsert(s, tex) : buildInsert(s), s, instant); });
      return;
    }
    current = btn; present(buildInsert(s), s, instant);
  }
  var current = null;
  function present(next, s, instant) {
    canvas.setAttribute('aria-label', '3D model of the Duratec ' + s.name + ' turning insert. Drag to rotate.');
    if (instant || !model || reduced) { if (model) holder.remove(model); model = next; holder.add(model); model.scale.setScalar(1); return; }
    swap = { t0: performance.now(), next: next };
  }

  function resize() {
    var w = canvas.clientWidth || box.clientWidth, h = canvas.clientHeight || w;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(box); resize();

  /* ---- interaction: drag to rotate with inertia ---- */
  canvas.addEventListener('pointerdown', function (e) {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; vYaw = vPitch = 0; box.classList.add('is-dragging');
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    vYaw = dx * 0.012; vPitch = dy * 0.008; yaw += vYaw; pitch = Math.max(-0.9, Math.min(0.9, pitch + vPitch)); idleAt = performance.now();
  });
  function end() { drag = null; box.classList.remove('is-dragging'); idleAt = performance.now(); }
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  /* ---- render loop (paused when the hero is off screen or the tab is hidden) ---- */
  var visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(box);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) loop(); });
  var running = false;
  function loop() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function frame() {
    if (!visible || document.hidden) { running = false; return; }
    var now = performance.now(); // one clock for frames and swaps (the rAF timestamp can lag behind it)
    var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (!drag) {
      yaw += vYaw; pitch += vPitch; vYaw *= 0.92; vPitch *= 0.88;
      if (now - idleAt > 1600) {
        // showcase turn: swing gently either side of the front face (drag still turns it all the way round)
        var home = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
        var target = home + (reduced ? -0.35 : Math.sin(now / 2400) * 0.7 - 0.2);
        yaw += (target - yaw) * Math.min(1, dt * 1.4); pitch += ((model && model.userData.photo ? 0.1 : 0.3) - pitch) * dt * 1.5;
      }
    }
    if (swap) {
      var p = Math.max(0, (now - swap.t0) / 520);
      if (p < 0.5) { var s1 = 1 - easeIn(p * 2); model.scale.setScalar(Math.max(0.001, s1)); yaw += dt * 6; }
      else {
        if (swap.next) { holder.remove(model); model = swap.next; swap.next = null; holder.add(model); }
        var s2 = easeOut((p - 0.5) * 2); model.scale.setScalar(Math.max(0.001, Math.min(1, s2)));
        if (p >= 1) { model.scale.setScalar(1); swap = null; }
      }
    }
    holder.rotation.set(pitch, yaw, 0);
    holder.position.y = reduced ? 0 : Math.sin(now / 1400) * 0.06;
    shadow.scale.setScalar(1 - holder.position.y * 0.8);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  function easeIn(x) { return x * x * x; }
  function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

  /* ---- follow the thumbnails ---- */
  var first = spot.querySelector('.tspot__thumb.is-active') || spot.querySelector('.tspot__thumb');
  Object.keys(PHOTO).forEach(function (k) { photoTexture(k, function () {}); });
  if (first) show(first, true);
  spot.addEventListener('click', function (e) { var b = e.target.closest('.tspot__thumb'); if (b && spot.contains(b)) show(b); });
  spot.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    setTimeout(function () { var a = spot.querySelector('.tspot__thumb.is-active'); if (a) show(a); }, 0);
  });
  loop();
  window.DuratecInsert3D = { renderer: renderer, scene: scene, get yaw() { return yaw; } };
  }
})();
