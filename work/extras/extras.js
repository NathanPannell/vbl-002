// EXTRAS (Tongue Twister): WORLD.fruit (juicy pickup: mango, berry cluster, banana) + WORLD.water (muddy rising flood).
// Plain script, loaded after world.js. Patches WORLD.fruit / WORLD.water / WORLD.pose. Never throws.
(function () {
  try {
    if (!window.WORLD) return;
    var C = {}, warned = 0;
    function warn(e) { if (!warned) { warned = 1; try { console.warn('EXTRAS', e); } catch (_) {} } }
    function U(W3) { return (W3 && W3.U && W3.U.uTime) || C.uTime || (C.uTime = { value: 0 }); }
    function toy(W3, key, col) { if (C[key]) return C[key]; var m;
      try { m = W3.mat && W3.mat.toy ? W3.mat.toy(col) : null; } catch (e) { m = null; }
      if (!m) m = new W3.THREE.MeshLambertMaterial({ color: col });
      return C[key] = m; }
    function basic(W3, key, col, o) { if (C[key]) return C[key]; var T = W3.THREE; o = o || {};
      var m = new T.MeshBasicMaterial({ color: col, transparent: !!o.op, opacity: o.op || 1, depthWrite: !o.op, side: o.side || T.FrontSide });
      if (o.add) m.blending = T.AdditiveBlending; return C[key] = m; }
    // soft warm pulsing glow disc behind the fruit (additive, no depth write)
    function haloMat(W3) { if (C.halo) return C.halo; var T = W3.THREE;
      return C.halo = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { uTime: U(W3), uC: { value: new T.Color('#ffc24a') } },
        vertexShader: 'varying vec2 vU; varying float vP; void main(){ vU = uv - 0.5; vP = modelMatrix[3].x * 1.7 + modelMatrix[3].y * 0.9; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 uC; uniform float uTime; varying vec2 vU; varying float vP; void main(){ float d = length(vU) * 2.0; float core = exp(-d * d * 3.2); float ring = exp(-pow((d - 0.7) * 7.0, 2.0)) * 0.35; float pu = 0.8 + 0.2 * sin(uTime * 3.0 + vP); gl_FragColor = vec4(uC, (core * 0.75 + ring) * pu * smoothstep(1.0, 0.8, d)); }' }); }

    // ---------------- FRUIT ----------------
    function sph(W3, r) { var k = 'sph' + r; return C[k] || (C[k] = new W3.THREE.SphereGeometry(r, 18, 14)); }
    function glint(W3, parent, x, y, z, s) { var h = new W3.THREE.Mesh(sph(W3, 0.05), basic(W3, 'glint', '#ffffff'));
      h.position.set(x, y, z); h.scale.set(s, s * 0.6, s * 0.4); parent.add(h); return h; }
    function leaf(W3, parent, x, y, z, rz, s) { var T = W3.THREE, l = new T.Mesh(sph(W3, 0.1), toy(W3, 'leaf', '#3fae3a'));
      l.scale.set(2.4 * s, 0.35 * s, 1.0 * s); l.position.set(x, y, z); l.rotation.set(0.4, 0, rz); parent.add(l); return l; }
    function mango(W3, b) { var T = W3.THREE;
      var m = new T.Mesh(sph(W3, 0.4), toy(W3, 'mango', '#ff8a1f')); m.scale.set(0.85, 1.0, 0.8); m.rotation.z = -0.25; b.add(m);
      var bl = new T.Mesh(sph(W3, 0.4), toy(W3, 'blush', '#ff3d3d')); bl.scale.set(0.62, 0.7, 0.62); bl.position.set(0.1, 0.13, 0.08); b.add(bl);
      var st = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.14, 6), toy(W3, 'stem', '#5a3a1a')); st.position.set(0.05, 0.42, 0); b.add(st);
      leaf(W3, b, 0.2, 0.46, 0, 0.5, 1); glint(W3, b, -0.14, 0.18, 0.3, 1.4); }
    function berries(W3, b) { var T = W3.THREE, cols = ['#d6215b', '#b0174a', '#e8336a', '#9c1a5a', '#ff4f6e'];
      var P = [[0, 0.12, 0.08], [-0.2, -0.04, 0.1], [0.2, -0.04, 0.1], [0, -0.2, 0.14], [-0.1, 0.0, -0.12], [0.12, 0.02, -0.12]];
      for (var i = 0; i < P.length; i++) { var s = new T.Mesh(sph(W3, 0.17), toy(W3, 'berry' + i, cols[i % cols.length])); s.position.set(P[i][0], P[i][1], P[i][2]); b.add(s);
        if (P[i][2] > 0) glint(W3, b, P[i][0] - 0.06, P[i][1] + 0.07, P[i][2] + 0.15, 0.7); }
      var st = new T.Mesh(new T.CylinderGeometry(0.02, 0.025, 0.22, 6), toy(W3, 'stem2', '#4f7a22')); st.position.set(0, 0.32, 0); b.add(st);
      leaf(W3, b, -0.14, 0.38, 0, -0.5, 0.9); leaf(W3, b, 0.14, 0.38, 0, 0.5, 0.9); }
    function banana(W3, b) { var T = W3.THREE, pts = [], cv;
      for (var i = 0; i <= 8; i++) { var a = -1.05 + i / 8 * 2.1; pts.push(new T.Vector3(Math.sin(a) * 0.5, 0.3 - Math.cos(a) * 0.5, 0)); }
      var tg = C.banG; if (!tg) { tg = C.banG = new T.TubeGeometry(cv = new T.CatmullRomCurve3(pts), 24, 0.15, 10, false), pa = tg.attributes.position, n = 25, rs = 11;
      // taper the ends
      for (var k = 0; k < pa.count; k++) { var seg = Math.floor(k / rs), u = seg / (n - 1) , f = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * Math.min(1, u)), 0.5);
        var p = cv.getPoint(Math.min(1, u)); pa.setXYZ(k, p.x + (pa.getX(k) - p.x) * f, p.y + (pa.getY(k) - p.y) * f, p.z + (pa.getZ(k) - p.z) * f); }
      tg.computeVertexNormals(); }
      var m = new T.Mesh(tg, toy(W3, 'banana', '#ffd83a')); m.position.y = -0.05; b.add(m);
      var tip = new T.Mesh(sph(W3, 0.05), toy(W3, 'btip', '#4a2a14')); tip.position.set(pts[0].x, pts[0].y - 0.05, 0); b.add(tip);
      var st = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 0.14, 6), toy(W3, 'bstem', '#7fae2a')); st.position.set(pts[8].x + 0.03, pts[8].y + 0.0, 0); st.rotation.z = -0.9; b.add(st);
      glint(W3, b, -0.1, -0.12, 0.16, 1.2); }
    var KINDS = [mango, berries, banana];
    function fruit(W3, CLAY, kind) {
      try { var T = W3.THREE, g = new T.Group(), b = new T.Group(); g.add(b);
        var k = kind == null ? Math.floor(Math.random() * KINDS.length) : ((kind | 0) % KINDS.length + KINDS.length) % KINDS.length;
        var halo = new T.Mesh(C.haloG || (C.haloG = new T.PlaneGeometry(2.2, 2.2)), haloMat(W3)); halo.position.z = -0.35; halo.renderOrder = 2; g.add(halo);
        KINDS[k](W3, b); b.scale.setScalar(1.25);
        g.userData = { kind: 'fruit', fk: k, b: b, halo: halo, ph: Math.random() * 6.28 }; return g;
      } catch (e) { warn(e); return null; }
    }
    function poseFruit(g, o) { var w = g.userData, t = (o && +o.t) || 0, b = w.b; if (!b) return;
      var bo = Math.sin(t * 2.6 + w.ph);
      b.rotation.y = Math.sin(t * 1.2 + w.ph) * 0.6; b.rotation.z = Math.sin(t * 1.7 + w.ph) * 0.15;
      var sq = 0.06 * Math.max(0, -bo); b.scale.set(1.25 * (1 + sq), 1.25 * (1 - sq + 0.04 * Math.max(0, bo)), 1.25 * (1 + sq));
      w.halo.scale.setScalar(1 + 0.08 * Math.sin(t * 3 + w.ph));
      g.scale.setScalar(1);  // the game enlarges the aimed fruit after pose; reset so it doesn't stick
    }

    // ---------------- WATER ----------------
    var WCOL = { mud: '#6b5a33', deep: '#3b3420', lite: '#a8955a', foam: '#efe4c4', olive: '#5d6431' };
    var TRUNK = { x: 0, z: -7.3, r: 5.0 };
    function water(W3, CLAY) {
      try { var T = W3.THREE, g = new T.Group(), ut = U(W3), col = function (h) { return new T.Color(h); };
        var uni = { uTime: ut, uMud: { value: col(WCOL.mud) }, uDeep: { value: col(WCOL.deep) }, uLite: { value: col(WCOL.lite) }, uFoam: { value: col(WCOL.foam) }, uOl: { value: col(WCOL.olive) },
          uTr: { value: new T.Vector3(TRUNK.x, TRUNK.z, TRUNK.r) } };
        var top = new T.Mesh(new T.PlaneGeometry(90, 70, 60, 46).rotateX(-Math.PI / 2).translate(0, 0, -25), new T.ShaderMaterial({
          transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: uni,
          vertexShader: 'uniform float uTime; varying vec3 vW; varying float vH;\n' +
            'void main(){ vec3 p = position; float t = uTime;\n' +
            ' float h = sin(p.x*0.55 + t*1.7)*0.12 + sin(p.z*0.7 - t*1.3 + p.x*0.2)*0.1 + sin((p.x+p.z)*1.3 + t*2.6)*0.05;\n' +
            ' p.y += h; vH = h; vec4 w = modelMatrix * vec4(p,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
          fragmentShader: 'uniform float uTime; uniform vec3 uMud, uDeep, uLite, uFoam, uOl, uTr; varying vec3 vW; varying float vH;\n' +
            'float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }\n' +
            'float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x), mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x), f.y); }\n' +
            'void main(){ float t = uTime; vec2 q = vW.xz;\n' +
            ' float n = vn(q*0.35 + vec2(t*0.25, t*0.1)) * 0.6 + vn(q*1.1 - vec2(t*0.4, -t*0.2)) * 0.4;\n' +
            ' vec3 c = mix(uDeep, uMud, smoothstep(0.2, 0.8, n)); c = mix(c, uOl, smoothstep(0.55, 0.9, vn(q*0.18 + t*0.05)) * 0.5);\n' +
            ' c += uLite * smoothstep(0.08, 0.2, vH) * 0.35;\n' +
            ' float rip = sin(length(q - vec2(-6.0, 4.0))*2.2 - t*3.0) * sin(length(q - vec2(7.0, -2.0))*1.8 - t*2.4);\n' +
            ' c += uLite * smoothstep(0.75, 0.95, rip) * 0.25;\n' +
            ' float d = length(vec2(q.x - uTr.x, q.y - uTr.y)) - uTr.z;\n' +
            ' float fo = smoothstep(1.4, 0.0, d + vn(q*2.5 + t)*0.8) * step(-0.4, d);\n' +
            ' float fo2 = smoothstep(0.8, 1.0, vn(q*1.6 + vec2(t*0.6, 0.0))) * 0.6;\n' +
            ' c = mix(c, uFoam, clamp(fo + fo2*0.5, 0.0, 1.0));\n' +
            ' gl_FragColor = vec4(c, 0.86 + fo*0.14); }' }));
        top.frustumCulled = false; top.renderOrder = 3; g.add(top);
        // the muddy body below the surface: you see this wall when the flood is above the camera
        var bm = new T.MeshBasicMaterial({ color: WCOL.deep, transparent: true, opacity: 0.82, depthWrite: false, side: T.DoubleSide });
        var body = new T.Mesh(new T.BoxGeometry(90, 60, 60).translate(0, -30.05, -21), bm); body.frustumCulled = false; body.renderOrder = 2; g.add(body);
        // debris: a leaf and a twig bobbing on the surface
        var deb = [];
        var lf = new T.Mesh(new T.SphereGeometry(0.4, 10, 6), toy(W3, 'dleaf', '#4f8a2a')); lf.scale.set(1.6, 0.18, 0.8); g.add(lf); deb.push({ m: lf, x: -5, z: -2, s: 0.4, p: 0 });
        var tw = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 2.6, 6), toy(W3, 'dtwig', '#5b3a1e')); tw.rotation.z = Math.PI / 2; var tg = new T.Group(); tg.add(tw); g.add(tg); deb.push({ m: tg, x: 6, z: -4, s: -0.3, p: 2 });
        var lf2 = new T.Mesh(new T.SphereGeometry(0.3, 10, 6), toy(W3, 'dleaf2', '#8a9a2a')); lf2.scale.set(1.5, 0.18, 0.8); g.add(lf2); deb.push({ m: lf2, x: 2, z: 1.5, s: 0.25, p: 4 });
        g.userData = { kind: 'water', deb: deb, top: top };
        return g;
      } catch (e) { warn(e); return null; }
    }
    function wave(x, z, t) { return Math.sin(x * 0.55 + t * 1.7) * 0.12 + Math.sin(z * 0.7 - t * 1.3 + x * 0.2) * 0.1; }
    function poseWater(g, o) { var w = g.userData, t = (o && +o.t) || 0; if (!w.deb) return;
      if (C.uTime && !(window.W3 && W3.U && W3.U.uTime)) C.uTime.value = t;
      for (var i = 0; i < w.deb.length; i++) { var d = w.deb[i], x = ((d.x + t * d.s + 12) % 24 + 24) % 24 - 12;
        d.m.position.set(x, wave(x, d.z, t) + 0.05, d.z); d.m.rotation.y = t * 0.3 + d.p; d.m.rotation.x = Math.sin(t * 2 + d.p) * 0.12; d.m.rotation.z = Math.cos(t * 1.7 + d.p) * 0.1; } }

    WORLD.fruit = fruit;
    WORLD.water = water;
    var base = WORLD.pose;
    WORLD.pose = function (g, kind, s) {
      try {
        var k = g && g.userData && g.userData.kind;
        if (k === 'fruit') { poseFruit(g, s); return; }
        if (kind === 'water' || k === 'water') { if (k === 'water') poseWater(g, s); return; }
      } catch (e) { warn(e); return; }
      return base && base.apply(this, arguments);
    };
  } catch (e) { try { console.warn('EXTRAS init', e); } catch (_) {} }
})();
