// WORLD 3D (Tongue Chameleons): jungle tree, anchors, bird, flytrap, bug. Plain script, never throws.
var WORLD = (function () {
  var M = {}, T = null, BURST = null, SKY = null, TOP = 104;
  function mat(W3, k, col, o) { T = W3.THREE; if (M[k]) return M[k]; o = o || {};
    var m = new T.MeshBasicMaterial({ color: col, side: o.side || T.FrontSide, transparent: !!o.tr, opacity: o.op == null ? 1 : o.op, depthWrite: !o.tr });
    if (o.add) m.blending = T.AdditiveBlending; return M[k] = m; }
  function mesh(W3, geo, k, col, o) { var m = new W3.THREE.Mesh(geo, mat(W3, k, col, o)); m.frustumCulled = false; return m; }
  function inked(W3, g, geo, k, col, s) { var a = mesh(W3, geo, k, col); g.add(a);
    var b = mesh(W3, geo, 'ink', '#3a2414', { side: W3.THREE.BackSide }); b.scale.setScalar(s || 1.08); a.add(b); return a; }
  function S(W3, r, w, h) { return new W3.THREE.SphereGeometry(r, w || 16, h || 12); }
  function safe(f) { return function () { try { return f.apply(null, arguments); } catch (e) { if (!safe.w) { safe.w = 1; console.warn('WORLD', e); } } }; }

  var build = safe(function (W3, CLAY, o) {
    T = W3.THREE; TOP = (o && o.top) || 104; var g = new T.Group();
    // sky backdrop: warm haze low, blue sky + sun above the top
    var sg = new T.PlaneGeometry(900, TOP + 500); var c = []; var p = sg.attributes.position;
    for (var i = 0; i < p.count; i++) { var y = p.getY(i) + (TOP + 500) / 2 - 150, k = Math.max(0, Math.min(1, (y - TOP + 10) / 30));
      var col = new T.Color('#f6d79c').lerp(new T.Color('#6cbcf0'), k); c.push(col.r, col.g, col.b); }
    sg.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    SKY = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, depthWrite: false })); SKY.position.set(0, (TOP + 500) / 2 - 150, -160); SKY.renderOrder = -50; SKY.frustumCulled = false; g.add(SKY);
    var sun = mesh(W3, new T.CircleGeometry(14, 40), 'sun', '#ffd75a'); sun.position.set(40, TOP + 45, -150); g.add(sun);
    var glow = mesh(W3, new T.CircleGeometry(30, 40), 'sunglow', '#fff0b0', { tr: 1, op: 0.35 }); glow.position.set(40, TOP + 45, -151); g.add(glow);
    // ground
    var gr = mesh(W3, new T.BoxGeometry(400, 1, 200), 'grass', '#7fae45'); gr.position.set(0, -0.5, -40); g.add(gr);
    // main trunk behind the play plane
    var tr = inked(W3, g, new T.CylinderGeometry(7.5, 9, TOP + 4, 28, 1, true), 'trunk', '#8a4f2e', 1.01); tr.position.set(0, (TOP + 4) / 2, -9.5);
    var stripe = new T.BoxGeometry(0.5, TOP, 0.3);
    for (i = 0; i < 9; i++) { var a = -0.9 + i * 0.22, s = mesh(W3, stripe, 'groove', '#6a3a22'); s.position.set(Math.sin(a) * 7.6, TOP / 2, -9.5 + Math.cos(a) * 7.6); s.rotation.y = a; g.add(s); }
    // side and far trees + leaf clumps (more in the canopy)
    var tg = new T.CylinderGeometry(1, 1.2, TOP + 10, 10, 1, true), lg = S(W3, 1, 10, 8);
    for (i = 0; i < 16; i++) { var sd = i % 2 ? 1 : -1, x = sd * (14 + (i * 7.3) % 30), z = -15 - (i * 13.7) % 50, w = 1.5 + (i % 3);
      var t2 = mesh(W3, tg, i % 3 ? 'trunk2' : 'trunkfar', i % 3 ? '#74422a' : '#9a6a4a'); t2.scale.set(w, 1, w); t2.position.set(x, (TOP + 10) / 2 - 2, z); g.add(t2); }
    for (i = 0; i < 140; i++) { var y = (i * 37.13) % (TOP + 8), dens = y > 70 ? 1 : y > 34 ? 0.5 : 0.2; if (((i * 0.618) % 1) > dens) continue;
      var sd2 = i % 2 ? 1 : -1, xx = (y > 70 && i % 5 === 0) ? ((i * 3.7) % 20 - 10) : sd2 * (9 + (i * 5.3) % 18), zz = -3 - (i * 7.7) % 16;
      var L = mesh(W3, lg, i % 3 ? 'leafA' : (i % 3 === 1 ? 'leafB' : 'leafC'), i % 3 ? '#5f9a3a' : '#9cc25a'); var r = 1.6 + (i % 4) * 0.7; L.scale.set(r * 1.3, r * 0.8, r); L.position.set(xx, y, zz); g.add(L); }
    // limbs in the branch zone
    var bg = new T.CylinderGeometry(0.5, 0.8, 14, 8, 1);
    for (i = 0; i < 8; i++) { var sd3 = i % 2 ? 1 : -1, yy = 36 + i * 4.5, b = inked(W3, g, bg, 'limb', '#8f5a34', 1.06); b.position.set(sd3 * 9, yy, -4); b.rotation.z = sd3 * -1.2;
      var tip = mesh(W3, lg, 'leafA', '#5f9a3a'); tip.scale.set(3, 2, 2.4); tip.position.set(sd3 * 15, yy + 3, -4); g.add(tip); }
    // burst leaves (hidden until the top)
    BURST = new T.Group(); var bl = S(W3, 0.35, 8, 6);
    for (i = 0; i < 30; i++) { var q = mesh(W3, bl, i % 2 ? 'burstA' : 'burstB', i % 2 ? '#8fd64a' : '#c6ea5c'); q.scale.set(1, 0.5, 0.3); q.userData.a = i * 2.4; q.userData.s = 0.5 + (i % 5) * 0.2; BURST.add(q); }
    BURST.visible = false; g.add(BURST);
    var fl = mesh(W3, new T.PlaneGeometry(80, 50), 'flood', '#fffbe8', { tr: 1, op: 0, add: 1 }); fl.position.set(0, TOP + 4, 2); fl.renderOrder = 20; g.add(fl); M.floodMesh = fl;
    return g;
  });

  var anchor = safe(function (W3, CLAY) { T = W3.THREE; var g = new T.Group(), body = new T.Group(); g.add(body);
    var halo = mesh(W3, new T.CircleGeometry(0.75, 24), 'halo', '#fff2a0', { tr: 1, op: 0.45, add: 1 }); halo.position.z = -0.25; g.add(halo);
    var lf = inked(W3, body, S(W3, 0.3, 20, 14), 'anchor', '#86d44a', 1.12); lf.scale.set(1.2, 0.85, 0.45); lf.rotation.z = 0.5;
    var gl = mesh(W3, S(W3, 0.09, 10, 8), 'gloss', '#ffffff'); gl.position.set(-0.1, 0.12, 0.13); gl.scale.set(1.4, 0.7, 0.5); body.add(gl);
    var rib = mesh(W3, new T.BoxGeometry(0.55, 0.03, 0.02), 'rib', '#e8f7a0'); rib.rotation.z = 0.5; rib.position.z = 0.14; body.add(rib);
    g.userData.w = { body: body, halo: halo }; return g; });

  var bird = safe(function (W3, CLAY) { T = W3.THREE; var g = new T.Group(), b = new T.Group(); g.add(b);
    inked(W3, b, S(W3, 0.45), 'bird', '#2a2430').scale.set(1, 0.95, 0.9);
    var bib = mesh(W3, S(W3, 0.25), 'bib', '#fff4cc'); bib.position.set(0, 0.05, 0.3); b.add(bib);
    var bk = inked(W3, b, new T.ConeGeometry(0.2, 0.9, 12), 'beak', '#ff9024'); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.15, 0.75);
    var e = mesh(W3, S(W3, 0.09), 'eye', '#3fb0ff'); e.position.set(0.2, 0.25, 0.32); b.add(e);
    var wl = new T.Group(), wr = new T.Group(); var wg = S(W3, 0.4, 10, 8);
    var a = mesh(W3, wg, 'wing', '#3a3440'); a.scale.set(1.2, 0.3, 0.6); a.position.x = 0.45; wl.add(a);
    var c = mesh(W3, wg, 'wing', '#3a3440'); c.scale.set(1.2, 0.3, 0.6); c.position.x = -0.45; wr.add(c);
    wl.position.set(0.3, 0.1, 0); wr.position.set(-0.3, 0.1, 0); b.add(wl); b.add(wr);
    g.userData.w = { b: b, wl: wl, wr: wr }; return g; });

  var trap = safe(function (W3, CLAY) { T = W3.THREE; var g = new T.Group(), h = new T.Group(); g.add(h);
    var st = mesh(W3, new T.CylinderGeometry(0.08, 0.12, 1, 6), 'stem', '#4f8f36'); st.position.y = -0.6; g.add(st);
    var ju = new T.Group(), jl = new T.Group(); h.add(ju); h.add(jl);
    var lob = S(W3, 0.5, 18, 10, 0), tg = new T.ConeGeometry(0.05, 0.22, 5);
    var u = inked(W3, ju, lob, 'jawG', '#5f9a3a', 1.06); u.scale.set(1, 0.3, 0.8); u.position.set(0, 0.08, 0.35);
    var ui = mesh(W3, lob, 'jawR', '#e8304a'); ui.scale.set(0.9, 0.22, 0.72); ui.position.set(0, 0.02, 0.36); ju.add(ui);
    var l = inked(W3, jl, lob, 'jawG', '#5f9a3a', 1.06); l.scale.set(1, 0.3, 0.8); l.position.set(0, -0.08, 0.35);
    var li = mesh(W3, lob, 'jawR', '#e8304a'); li.scale.set(0.9, 0.22, 0.72); li.position.set(0, -0.02, 0.36); jl.add(li);
    for (var i = 0; i < 7; i++) { var a = -1.2 + i * 0.4, x = Math.sin(a) * 0.48, z = 0.35 + Math.cos(a) * 0.4;
      var t1 = mesh(W3, tg, 'tooth', '#fffaf0'); t1.position.set(x, -0.05, z); t1.rotation.x = Math.PI; ju.add(t1);
      var t2 = mesh(W3, tg, 'tooth', '#fffaf0'); t2.position.set(x, 0.05, z); jl.add(t2); }
    var dr = mesh(W3, S(W3, 0.07, 8, 6), 'drool', '#d8ffd0'); dr.position.set(0.15, -0.2, 0.6); jl.add(dr);
    g.userData.w = { h: h, ju: ju, jl: jl, dr: dr, k: 0 }; return g; });

  var bug = safe(function (W3, CLAY) { T = W3.THREE; var g = new T.Group(), b = new T.Group(); g.add(b);
    var halo = mesh(W3, new T.CircleGeometry(0.6, 20), 'bugHalo', '#ffe27a', { tr: 1, op: 0.5, add: 1 }); halo.position.z = -0.2; g.add(halo);
    inked(W3, b, S(W3, 0.2), 'bugBody', '#e05a2a').position.y = 0.12;
    inked(W3, b, S(W3, 0.22), 'bugBum', '#ffe66a').position.y = -0.14;
    var wg = S(W3, 0.16, 8, 6), wl = mesh(W3, wg, 'bugWing', '#e6faff', { tr: 1, op: 0.7 }), wr = mesh(W3, wg, 'bugWing', '#e6faff', { tr: 1, op: 0.7 });
    wl.position.set(0.2, 0.22, -0.05); wr.position.set(-0.2, 0.22, -0.05); wl.scale.set(1.3, 0.6, 0.3); wr.scale.set(1.3, 0.6, 0.3); b.add(wl); b.add(wr);
    g.userData.w = { b: b, wl: wl, wr: wr, halo: halo }; return g; });

  var pose = safe(function (g, kind, o) { if (!g || !g.userData || !g.userData.w) return; o = o || {}; var w = g.userData.w, t = +o.t || 0, ph = g.position.x * 0.7 + g.position.y * 0.3;
    if (kind === 'anchor') { var q = o.grabbed ? 0.12 * Math.sin(t * 18) : 0; w.body.position.y = Math.sin(t * 2.2 + ph) * 0.05;
      w.body.scale.set(o.grabbed ? 1.15 + q : 1, o.grabbed ? 0.85 - q : 1, 1); var hp = 1 + 0.12 * Math.sin(t * 3 + ph); w.halo.scale.setScalar(o.grabbed ? 1.4 : hp); }
    else if (kind === 'bird') { var f = Math.sin(t * 12); w.wl.rotation.z = 0.2 + 0.8 * f; w.wr.rotation.z = -0.2 - 0.8 * f; w.b.position.y = -0.05 * f; w.b.rotation.y = (+o.dir || 1) < 0 ? -1.1 : 1.1; }
    else if (kind === 'trap') { var open = o.open === undefined ? true : !!o.open; w.k += ((open ? 1 : 0) - w.k) * (open ? 0.08 : 0.5);
      var a = w.k * (0.75 + 0.06 * Math.sin(t * 3)); w.ju.rotation.x = -a; w.jl.rotation.x = a * 0.5; w.h.rotation.z = Math.sin(t * 1.3 + ph) * 0.08; w.dr.visible = w.k > 0.5; w.dr.position.y = -0.2 - ((t * 0.8) % 1) * 0.3; }
    else if (kind === 'bug') { var s = Math.abs(Math.sin(t * 40)); w.wl.scale.y = 0.3 + 0.5 * s; w.wr.scale.y = 0.3 + 0.5 * s; w.b.position.y = Math.sin(t * 3 + ph) * 0.1; w.halo.scale.setScalar(0.85 + 0.25 * Math.sin(t * 5 + ph)); }
  });

  var update = safe(function (t, camY) { camY = +camY || 0; var k = Math.max(0, Math.min(1, (camY - (TOP - 8)) / 12));
    if (BURST) { BURST.visible = k > 0 && k < 1; if (BURST.visible) for (var i = 0; i < BURST.children.length; i++) { var c = BURST.children[i], a = c.userData.a, d = k * 18 * c.userData.s;
      c.position.set(Math.cos(a) * d, TOP + Math.sin(a) * d * 0.7 + k * 4, 1 + (i % 3)); c.rotation.set(t * 3 + a, t * 2, a); } }
    if (M.floodMesh) M.floodMesh.material.opacity = Math.sin(k * Math.PI) * 0.6; });

  return { build: build, anchor: anchor, bird: bird, trap: trap, bug: bug, pose: pose, update: update };
})();
