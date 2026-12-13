  // ======================= Tongue Chameleons tree =======================
  var M = {}, BURST = null, TOP = 104, KK = null;
  function mat(W3, key, col, o) { var T = W3.THREE; o = o || {}; if (M[key]) return M[key];
    if (!o.tr && !o.side && KK) return M[key] = KK.solid(col, { rim: o.rim == null ? 0.9 : o.rim, paint: 0.12, ao: 0 });
    var m = new T.MeshBasicMaterial({ color: col, side: o.side || T.FrontSide, transparent: !!o.tr, opacity: o.op == null ? 1 : o.op, depthWrite: !o.tr });
    if (o.add) m.blending = T.AdditiveBlending; return M[key] = m; }
  function mesh(W3, geo, key, col, o) { var m = new W3.THREE.Mesh(geo, mat(W3, key, col, o)); m.frustumCulled = false; return m; }
  function inkd(W3, g, geo, key, col, s) { var a = mesh(W3, geo, key, col); g.add(a);
    var b = mesh(W3, geo, 'ink', '#3a2414', { side: W3.THREE.BackSide }); b.scale.setScalar(s || 1.08); a.add(b); return a; }
  function haloMat(W3, col, a) { var T = W3.THREE, k = 'halo' + col + a; if (M[k]) return M[k];
    return M[k] = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: (W3.U && W3.U.uTime) || { value: 0 }, uC: { value: new T.Color(col) }, uA: { value: a } },
      vertexShader: 'varying vec2 vU; varying float vP; void main(){ vU = uv - 0.5; vP = modelMatrix[3].x * 1.7 + modelMatrix[3].y * 0.9; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uC; uniform float uA, uTime; varying vec2 vU; varying float vP; void main(){ float d = length(vU) * 2.0; float ring = exp(-pow((d - 0.62) * 6.0, 2.0)); float core = exp(-d * d * 4.0) * 0.5; float pu = 0.75 + 0.25 * sin(uTime * 2.4 + vP); gl_FragColor = vec4(uC, (ring * 0.9 + core) * uA * pu * smoothstep(1.0, 0.85, d)); }' }); }
  function S(W3, r, w, h) { return new W3.THREE.SphereGeometry(r, w || 16, h || 12); }
  function safe(f) { return function () { try { return f.apply(null, arguments); } catch (e) { if (!safe.w) { safe.w = 1; console.warn('WORLD', e); } } }; }
  function kk(W3) { if (!KK) { KK = kit(W3); for (var n in KK.mat) { var u = KK.mat[n].uniforms; if (u && u.uNear) { u.uNear.value = 42; u.uFar.value = 170; } } } return KK; }

  var build = safe(function (W3, CLAY, o) {
    var k = kk(W3), T = k.T, r = rnd(2024), g = new T.Group(); TOP = (o && o.top) || 104;
    var add = function (x) { g.add(x); return x; };
    // sky: warm golden haze low, open blue sky above the top, big warm sun
    var SH = TOP + 500, sg = new T.PlaneGeometry(900, SH, 1, 40), cc = [], p = sg.attributes.position;
    for (var i = 0; i < p.count; i++) { var y = p.getY(i) + SH / 2 - 150, kb = Math.max(0, Math.min(1, (y - TOP + 6) / 34));
      var col = new T.Color('#f3c98e').lerp(new T.Color('#ffe7b0'), Math.max(0, Math.min(1, y / TOP))).lerp(new T.Color(y > TOP + 40 ? '#4aa8ec' : '#8fd0f6'), kb); cc.push(col.r, col.g, col.b); }
    sg.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
    var sky = add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, depthWrite: false, fog: false }))); sky.position.set(0, SH / 2 - 150, -170); sky.renderOrder = -50; sky.frustumCulled = false;
    var sun = add(mesh(W3, new T.CircleGeometry(13, 48), 'sun', '#ffe27a', { tr: 1, op: 1 })); sun.position.set(34, TOP + 40, -160);
    var sgl = add(mesh(W3, new T.CircleGeometry(34, 48), 'sunglow', '#fff2c0', { tr: 1, op: 0.35, add: 1 })); sgl.position.set(34, TOP + 40, -161);
    // ground with ferns
    var bank = add(inst(T, k.geo.bank, k.mat.bank, [{ x: 0, y: -0.5, z: -30, sx: 300, sy: 1, sz: 140 }]));
    var trunks = [], cards = [], ferns = [], vines = [], shafts = [], limbs = [], roots = [];
    // main trunk (the climb), behind the play plane
    var tw = 4.8; trunks.push({ x: 0, y: -0.4, z: -tw - 2.5, sx: tw / 0.42 * 0.98, sy: TOP + 6, sz: tw / 0.42 * 0.98, col: new T.Color(PAL.trunk).multiplyScalar(0.74) });
    // side + far trees
    for (var s = -1; s <= 1; s += 2) for (i = 0; i < 9; i++) { var far = i > 3, x = s * (far ? 24 + r() * 40 : 15 + r() * 8), z = far ? -30 - r() * 50 : -8 - r() * 12, w = (far ? 2.5 : 2) + r() * 1.5;
      trunks.push({ x: x, y: -0.5, z: z, sx: w, sy: TOP + 12, sz: w, ry: r() * 6, col: new T.Color(far ? PAL.trunkFar : (r() < 0.5 ? PAL.trunk : PAL.trunk2)) });
      for (var c = 0; c < 6; c++) { var yy = 20 + c / 5 * (TOP - 10) + r() * 6; if (yy < 34 && r() < 0.6) continue;
        clump(T, r, cards, x - s * 2, yy, z + 1, 3.6, 2.2, 3, yy > 70 ? 18 : 9, 2.2, 3.4); } }
    // branch zone: mossy limbs reaching out from the trunk with leafy tips and hanging vines
    for (i = 0; i < 10; i++) { s = i % 2 ? 1 : -1; var ly = 34 + i * 3.6 + r() * 2, len = 10 + r() * 6, ang = s * (0.25 + r() * 0.2);
      limbs.push({ x: s * (tw * 0.6 + len / 2 * Math.cos(ang)), y: ly + len / 2 * Math.sin(Math.abs(ang)), z: -3.5, sx: 1, sy: len, sz: 1, rz: -s * (Math.PI / 2 - Math.abs(ang)), col: new T.Color(PAL.log) });
      var ex = s * (tw * 0.6 + len * Math.cos(ang)), ey = ly + len * Math.sin(Math.abs(ang));
      clump(T, r, cards, ex, ey + 0.5, -3.5, 2.6, 1.6, 2, 14, 1.6, 2.6);
      clump(T, r, cards, ex * 0.7, ey - 1, -3.2, 1.6, 1, 1.4, 6, 1.2, 1.8);
      vines.push({ x: ex * 0.8, y: ey, z: -3, sx: 1, sy: 5 + r() * 6, sz: 1, col: '#ffffff' }); }
    // bushes hugging the trunk low, denser canopy up top (behind and at the edges, never in the swing space)
    for (i = 0; i < 10; i++) { s = i % 2 ? 1 : -1; clump(T, r, cards, s * (tw - 1 + r() * 2), 4 + r() * 26, -2.5, 1.5, 1, 1.2, 7, 1.0, 1.6); }
    for (i = 0; i < 26; i++) { var cy = 70 + r() * (TOP - 66), cx = (r() - 0.5) * 34; if (Math.abs(cx) < 9) cx = (cx < 0 ? -1 : 1) * (9 + r() * 6);
      clump(T, r, cards, cx, cy, -2 - r() * 8, 3.5, 2.2, 2.8, 20, 2, 3.2); }
    for (i = 0; i < 12; i++) clump(T, r, cards, (r() - 0.5) * 26, TOP - 4 + r() * 6, -6 - r() * 6, 4, 2, 3, 18, 2.2, 3.4);   // canopy roof behind the top
    for (i = 0; i < 16; i++) { s = i % 2 ? 1 : -1; ferns.push({ x: s * (5 + r() * 18), y: 0.1, z: -2 - r() * 14, sx: 1.5 + r(), sy: 1.4 + r(), sz: 1.5 + r(), ry: r() * 6, col: new T.Color(PAL.fern).multiplyScalar(0.85 + r() * 0.3) }); }
    for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI - Math.PI; roots.push({ x: Math.cos(a) * 2, y: -0.3, z: -tw - 2.5 - Math.sin(a) * 2, sx: 4, sy: 1.4, sz: 4, ry: i * 0.8, col: new T.Color(PAL.trunk2) }); }
    for (i = 0; i < 9; i++) { s = i % 2 ? 1 : -1; shafts.push({ x: s * (4 + r() * 10), y: 20 + i * 10, z: -4 - r() * 6, sx: 3 + r() * 3, sy: 30, sz: 1, rx: -0.2, rz: s * (0.3 + r() * 0.2) }); }
    if (!k.geo.limb) { k.geo.limb = new T.CylinderGeometry(0.45, 0.75, 1, 10, 4, true); k.geo.mainTrunk = (function () { var gg = new T.CylinderGeometry(0.42, 0.46, 1, 64, 60, true).translate(0, 0.5, 0), q = gg.attributes.position;
        for (var j = 0; j < q.count; j++) { var x = q.getX(j), z = q.getZ(j), y = q.getY(j), a = Math.atan2(z, x);
          var rr = 1 + 0.045 * Math.pow(Math.abs(Math.sin(a * 11 + Math.sin(y * 9) * 0.6)), 0.6) + 0.02 * Math.sin(a * 23 + y * 40) + 0.03 * Math.sin(y * 13 + a * 3);
          q.setXYZ(j, x * rr, y, z * rr); } gg.computeVertexNormals(); return gg; })();
      k.mat.mainTrunk = k.solid('#ffffff', { bark: true, rim: 0.8, ao: 0.4, paint: 0.3 }); k.mat.mainTrunk.uniforms.uNear.value = 30; k.mat.mainTrunk.uniforms.uFar.value = 170; }
    var tMain = trunks.shift();
    add(inked(T, add(inst(T, k.geo.mainTrunk, k.mat.mainTrunk, [tMain])), k.mat.ink));
    // knots + stubby side branches poking toward the camera (from the trunk edges, outside the swing lane centre)
    var knots = [], stubs = [];
    for (i = 0; i < 18; i++) { var ka = (r() - 0.5) * 1.6, kyy = 3 + r() * (TOP - 6), R0 = tw * 1.0; knots.push({ x: Math.sin(ka) * R0, y: kyy, z: -tw - 2.5 + Math.cos(ka) * R0, sx: 0.5 + r() * 0.4, sy: 0.8 + r() * 0.5, sz: 0.3, ry: ka, col: new T.Color('#4a2818') }); }
    for (i = 0; i < 7; i++) { s = i % 2 ? 1 : -1; var sa = s * (0.85 + r() * 0.3), syy = 10 + i * 13 + r() * 5, sx0 = Math.sin(sa) * tw, sz0 = -tw - 2.5 + Math.cos(sa) * tw;
      stubs.push({ x: sx0 + s * 0.6, y: syy, z: sz0 + 0.9, sx: 0.8, sy: 2.6, sz: 0.8, rx: 1.2, rz: -s * 0.5, col: new T.Color(PAL.log) });
      clump(T, r, cards, sx0 + s * 1.3, syy + 0.6, sz0 + 2.0, 1.1, 0.7, 0.8, 7, 0.9, 1.4); }
    if (!k.geo.knot) k.geo.knot = new T.SphereGeometry(1, 12, 8);
    add(inst(T, k.geo.knot, k.mat.trunk, knots));
    add(inked(T, add(inst(T, k.geo.limb, k.mat.log, stubs)), k.mat.ink));
    add(inked(T, add(inst(T, k.geo.trunk, k.mat.trunk, trunks)), k.mat.ink));
    add(inst(T, k.geo.trunk, k.mat.mainTrunk || k.mat.trunk, [{ x: 0, y: -0.6, z: -tw - 2.5, sx: tw / 0.42 * 0.9, sy: 9, sz: tw / 0.42 * 0.9, col: new T.Color(PAL.trunk).multiplyScalar(0.74) }]));
    add(inked(T, add(inst(T, k.geo.limb, k.mat.log, limbs)), k.mat.ink));
    add(inst(T, k.geo.card, k.mat.card, cards));
    add(inst(T, k.geo.fern, k.mat.fern, ferns));
    add(inst(T, k.geo.vine, k.mat.vine, vines));
    add(inst(T, k.geo.shaft, k.mat.shaft, shafts)).renderOrder = 5;
    var N = 260, pos = new Float32Array(N * 3), sd = new Float32Array(N);
    for (i = 0; i < N; i++) { pos[i * 3] = (r() - 0.5) * 30; pos[i * 3 + 1] = r() * (TOP + 10); pos[i * 3 + 2] = -r() * 10 + 2; sd[i] = r(); }
    var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('aS', new T.BufferAttribute(sd, 1));
    var pp = add(new T.Points(pg, k.mat.pollen)); pp.frustumCulled = false; pp.renderOrder = 6;
    // breakout: leaves scattering + light flood as you burst into the sky
    BURST = add(new T.Group()); var bl = [];
    for (i = 0; i < 40; i++) bl.push({ x: 0, y: TOP, z: 0, sx: 1, sy: 1, sz: 1, col: new T.Color(TINT[i % 3]) });
    BURST.im = inst(T, k.geo.card, k.mat.card, bl); BURST.add(BURST.im); BURST.visible = false;
    var fl = add(mesh(W3, new T.PlaneGeometry(120, 70), 'flood', '#fff8e0', { tr: 1, op: 0, add: 1 })); fl.position.set(0, TOP + 6, 3); fl.renderOrder = 20; M.flood = fl;
    return g;
  });

  var anchor = safe(function (W3, CLAY) { kk(W3); var T = W3.THREE, g = new T.Group(), body = new T.Group(); g.add(body);
    var halo = new T.Mesh(M.hq || (M.hq = new T.PlaneGeometry(1.7, 1.7)), haloMat(W3, '#ffc86a', 0.8)); halo.position.z = -0.15; halo.frustumCulled = false; halo.renderOrder = 4; g.add(halo);
    if (!M.leafGeo) { var lg = S(W3, 0.32, 28, 18), p = lg.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (x > 0) { var f = 1 - 0.8 * Math.pow(x / 0.32, 2); y *= f; z *= f; x *= 1.3; } else x *= 1.05;
        z = z * 0.42 + 0.9 * y * y - 0.25 * x * x;                    // cupped toward the camera, curled tip
        z -= 0.03 * Math.exp(-y * y * 300);                          // midrib groove
        p.setXYZ(i, x, y, z); } lg.computeVertexNormals(); M.leafGeo = lg; }
    var lf = inkd(W3, body, M.leafGeo, 'anchor', '#86e04a', 1.09); lf.scale.set(1.1, 1.0, 1.0); body.scale.setScalar(1.35); body.rotation.z = 0.55;
    var gl = mesh(W3, S(W3, 0.08, 10, 8), 'gloss', '#ffffff', { tr: 1, op: 0.85 }); gl.position.set(-0.1, 0.12, 0.13); gl.scale.set(1.7, 0.55, 0.35); body.add(gl);
    var rib = mesh(W3, new T.BoxGeometry(0.6, 0.03, 0.02), 'rib', '#4f8f36', { tr: 1, op: 0.8 }); rib.position.set(0.04, 0, 0.06); body.add(rib);
    var st = inkd(W3, body, new T.CylinderGeometry(0.035, 0.05, 0.26, 6), 'stem', '#6a4a2a', 1.25); st.position.set(-0.45, 0, 0); st.rotation.z = Math.PI / 2; var kn = inkd(W3, body, S(W3, 0.07, 10, 8), 'knob', '#8a5a34', 1.2); kn.position.set(-0.58, 0, 0);
    g.userData.w = { body: body, halo: halo }; return g; });

  var bird = safe(function (W3, CLAY) { kk(W3); return hzBird(W3, CLAY); });

  var trap = safe(function (W3, CLAY) { kk(W3); var T = W3.THREE, g = new T.Group(), h = new T.Group(); g.add(h); h.scale.setScalar(1.3);
    var st = mesh(W3, new T.CylinderGeometry(0.08, 0.12, 1, 6), 'tstem', '#4f8f36'); st.position.y = -0.6; h.add(st);
    var ju = new T.Group(), jl = new T.Group(); h.add(ju); h.add(jl);
    var lob = S(W3, 0.5, 18, 10), tg = new T.ConeGeometry(0.05, 0.22, 5);
    var u = inkd(W3, ju, lob, 'jawG', '#6aa840', 1.06); u.scale.set(1, 0.3, 0.8); u.position.set(0, 0.08, 0.35);
    var ui = mesh(W3, lob, 'jawR', '#e8304a'); ui.scale.set(0.9, 0.22, 0.72); ui.position.set(0, 0.02, 0.36); ju.add(ui);
    var l = inkd(W3, jl, lob, 'jawG', '#6aa840', 1.06); l.scale.set(1, 0.3, 0.8); l.position.set(0, -0.08, 0.35);
    var li = mesh(W3, lob, 'jawR', '#e8304a'); li.scale.set(0.9, 0.22, 0.72); li.position.set(0, -0.02, 0.36); jl.add(li);
    for (var i = 0; i < 7; i++) { var a = -1.2 + i * 0.4, x = Math.sin(a) * 0.48, z = 0.35 + Math.cos(a) * 0.4;
      var t1 = mesh(W3, tg, 'tooth', '#fffaf0'); t1.position.set(x, -0.05, z); t1.rotation.x = Math.PI; ju.add(t1);
      var t2 = mesh(W3, tg, 'tooth', '#fffaf0'); t2.position.set(x, 0.05, z); jl.add(t2); }
    var dr = mesh(W3, S(W3, 0.07, 8, 6), 'drool', '#d8ffd0', { tr: 1, op: 0.85 }); dr.position.set(0.15, -0.2, 0.6); jl.add(dr);
    h.rotation.x = 0.35;
    g.userData.w = { h: h, ju: ju, jl: jl, dr: dr, k: 1 }; return g; });

  var bug = safe(function (W3, CLAY) { kk(W3); var T = W3.THREE, g = new T.Group(), b = new T.Group(); g.add(b);
    var halo = mesh(W3, new T.CircleGeometry(0.65, 24), 'bugHalo', '#ffe27a', { tr: 1, op: 0.55, add: 1 }); halo.position.z = -0.25; g.add(halo);
    inkd(W3, b, S(W3, 0.2), 'bugBody', '#e05a2a').position.y = 0.12;
    inkd(W3, b, S(W3, 0.22), 'bugBum', '#ffe66a').position.y = -0.14;
    var e1 = mesh(W3, S(W3, 0.06, 8, 6), 'bugEye', '#ffffff'); e1.position.set(0.08, 0.18, 0.16); b.add(e1);
    var e2 = mesh(W3, S(W3, 0.06, 8, 6), 'bugEye', '#ffffff'); e2.position.set(-0.08, 0.18, 0.16); b.add(e2);
    var wg = S(W3, 0.16, 8, 6), wl = mesh(W3, wg, 'bugWing', '#e6faff', { tr: 1, op: 0.7 }), wr = mesh(W3, wg, 'bugWing', '#e6faff', { tr: 1, op: 0.7 });
    wl.position.set(0.2, 0.22, -0.05); wr.position.set(-0.2, 0.22, -0.05); wl.scale.set(1.3, 0.6, 0.3); wr.scale.set(1.3, 0.6, 0.3); b.add(wl); b.add(wr);
    g.userData.w = { b: b, wl: wl, wr: wr, halo: halo }; return g; });

  var pose = safe(function (g, kind, o) { if (!g || !g.userData) return; o = o || {}; var t = +o.t || 0, ph = g.position.x * 0.7 + g.position.y * 0.3;
    if (kind === 'bird') { if (g.userData.hz) { poseBird(g, { t: t }); g.mesh.rotation.y = (+o.dir || 1) < 0 ? -1.1 : 1.1; } return; }
    var w = g.userData.w; if (!w) return;
    if (kind === 'anchor') { var q = o.grabbed ? 0.1 * Math.sin(t * 18) : 0; w.body.position.y = Math.sin(t * 2.2 + ph) * 0.05;
      var B = 1.35; w.body.scale.set(B * (o.grabbed ? 1.18 + q : 1), B * (o.grabbed ? 0.82 - q : 1), B); w.halo.scale.setScalar(o.grabbed ? 1.5 : 1 + 0.15 * Math.sin(t * 3 + ph)); }
    else if (kind === 'trap') { var open = o.open === undefined ? true : !!o.open; w.k += ((open ? 1 : 0) - w.k) * (open ? 0.06 : 0.5);
      var a = w.k * (0.8 + 0.07 * Math.sin(t * 3)); w.ju.rotation.x = -a; w.jl.rotation.x = a * 0.45; w.h.rotation.z = Math.sin(t * 1.3 + ph) * 0.08; w.dr.visible = w.k > 0.5; w.dr.position.y = -0.2 - ((t * 0.8) % 1) * 0.3; }
    else if (kind === 'bug') { var s = Math.abs(Math.sin(t * 40)); w.wl.scale.y = 0.3 + 0.5 * s; w.wr.scale.y = 0.3 + 0.5 * s; w.b.position.y = Math.sin(t * 3 + ph) * 0.1; w.halo.scale.setScalar(0.85 + 0.25 * Math.sin(t * 5 + ph)); }
  });

  var update = safe(function (t, camY) { camY = +camY || 0; var k = Math.max(0, Math.min(1, (camY - (TOP - 10)) / 14));
    if (BURST && BURST.im) { BURST.visible = k > 0.01 && k < 0.99; if (BURST.visible) { var T = KK.T, m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      for (var i = 0; i < 40; i++) { var a = i * 2.39996, sp = 0.5 + (i % 7) / 7, d = k * 20 * sp;
        v.set(Math.cos(a) * d, TOP + Math.sin(a) * d * 0.6 + k * 6, 1 + (i % 4)); var ss2 = 1.4 * (1 - k * 0.5);
        m.compose(v, q.setFromEuler(e.set(t * 2 + a, t * 1.5 + i, a + t)), sc.set(ss2, ss2, ss2)); BURST.im.setMatrixAt(i, m); }
      BURST.im.instanceMatrix.needsUpdate = true; } }
    if (M.flood) M.flood.material.opacity = Math.sin(k * Math.PI) * 0.65; });

  return { build: build, anchor: anchor, bird: bird, trap: trap, bug: bug, pose: pose, update: update, palette: PAL };
})();
