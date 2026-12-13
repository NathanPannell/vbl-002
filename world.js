// WORLD: jungle tree world for Tongue Chameleons. Plain script, defines window.WORLD.
// Golden-hour jungle (SWINGSHOT palette) in 2D glossy candy cartoon. Every call is wrapped so it never throws.
(function () {
  var PAL = {
    trunk: '#8a4f2e', trunkLo: '#5e3320', trunkHi: '#b8774a', leaf: '#4f8f36', leafHi: '#a6c94e', moss: '#8ab84a',
    fog: '#ffe0a8', sun: '#fff4c8', sunGlow: '#ffbf66', ink: '#3a2414'
  };
  function C() { return window.ctx || (document.querySelector('canvas') && document.querySelector('canvas').getContext('2d')); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function mix(a, b, k) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(lerp(x[0], y[0], k)) + ',' + Math.round(lerp(x[1], y[1], k)) + ',' + Math.round(lerp(x[2], y[2], k)) + ')'; }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
  function safe(fn) { return function () { var c = C(); if (!c) return; c.save(); try { return fn.apply(null, [c].concat([].slice.call(arguments))); } catch (e) { if (!safe.w) { safe.w = 1; console.warn('WORLD', e); } } finally { c.restore(); } }; }

  // ---------- cached layers (rebuilt on resize) ----------
  var cache = { w: 0, h: 0 };
  function build(W, H) {
    cache.w = W; cache.h = H;
    // FAR: hazy tree trunks + canopy blobs, tile height = H
    var far = mk(W, H), g = far.getContext('2d');
    for (var i = 0; i < 7; i++) {
      var x = (i + 0.3 * hash(i)) / 7 * W, w = W * (0.05 + 0.05 * hash(i + 9));
      g.fillStyle = 'rgba(110,80,55,0.5)'; g.fillRect(x - w / 2, 0, w, H);
      g.fillStyle = 'rgba(160,140,90,0.25)';
      for (var j = 0; j < 3; j++) { g.beginPath(); g.ellipse(x + (hash(i * 7 + j) - 0.5) * W * 0.2, (j + hash(i + j)) / 3 * H, W * 0.11, H * 0.05, 0, 0, 7); g.fill(); }
    }
    cache.far = far;
    // MID: leaf clumps on both sides (tileable vertically: draw wrapped)
    cache.mid = [clumps(W, H, 10, 0.55, 1), clumps(W, H, 22, 0.75, 2)];
    // BARK tile: full-trunk-width cylinder, height H
    var bw = Math.round(W * 0.5), bark = mk(bw, H), b = bark.getContext('2d');
    var gr = b.createLinearGradient(0, 0, bw, 0);
    gr.addColorStop(0, PAL.trunkLo); gr.addColorStop(0.25, PAL.trunk); gr.addColorStop(0.42, PAL.trunkHi); gr.addColorStop(0.7, PAL.trunk); gr.addColorStop(1, '#4a2818');
    b.fillStyle = gr; b.fillRect(0, 0, bw, H);
    // grooves
    b.strokeStyle = 'rgba(58,36,20,0.35)'; b.lineCap = 'round';
    for (i = 0; i < 9; i++) {
      var gx = (i + 0.5) / 9 * bw; b.lineWidth = 2 + 3 * hash(i + 40);
      for (var k = -1; k < 2; k++) { b.beginPath(); var y0 = k * H; b.moveTo(gx, y0);
        for (var s = 1; s <= 8; s++) b.lineTo(gx + Math.sin(s * 1.7 + i) * bw * 0.015, y0 + s / 8 * H); b.stroke(); }
    }
    b.strokeStyle = 'rgba(255,220,170,0.12)'; b.lineWidth = 2;
    for (i = 0; i < 9; i++) { gx = (i + 0.5) / 9 * bw + 4; b.beginPath(); b.moveTo(gx, 0); b.lineTo(gx, H); b.stroke(); }
    // knots and moss
    for (i = 0; i < 4; i++) {
      var kx = bw * (0.2 + 0.6 * hash(i + 70)), ky = H * hash(i + 80);
      b.fillStyle = 'rgba(58,36,20,0.4)'; b.beginPath(); b.ellipse(kx, ky, bw * 0.04, bw * 0.06, 0, 0, 7); b.fill();
      b.fillStyle = 'rgba(255,210,160,0.15)'; b.beginPath(); b.ellipse(kx - 2, ky - 3, bw * 0.02, bw * 0.03, 0, 0, 7); b.fill();
    }
    for (i = 0; i < 6; i++) {
      kx = bw * hash(i + 90); ky = H * hash(i + 100);
      b.fillStyle = 'rgba(138,184,74,0.55)'; b.beginPath(); b.ellipse(kx, ky, bw * 0.08, bw * 0.03, 0.3, 0, 7); b.fill();
    }
    // side shading for roundness (applied once)
    var sh = b.createLinearGradient(0, 0, bw, 0);
    sh.addColorStop(0, 'rgba(40,20,10,0.45)'); sh.addColorStop(0.12, 'rgba(40,20,10,0)'); sh.addColorStop(0.85, 'rgba(40,20,10,0)'); sh.addColorStop(1, 'rgba(40,20,10,0.5)');
    b.fillStyle = sh; b.fillRect(0, 0, bw, H);
    cache.bark = bark;
    // LIMBS: side branches reaching out from behind the trunk with leaf clusters (tile H)
    var lm = mk(W, H), lg = lm.getContext('2d');
    for (i = 0; i < 4; i++) {
      var sd = i % 2 ? 1 : -1, ly = H * (i + 0.5) / 4, ex = W / 2 + sd * W * (0.42 + 0.08 * hash(i + 200)), ey = ly - H * 0.06;
      for (var dd = -1; dd <= 1; dd++) {
        drawBranch(lg, W / 2, ly + dd * H, ex, ey + dd * H, W * 0.045);
        leafCluster(lg, ex, ey + dd * H, W * 0.13, 1, i + 300);
      }
    }
    lg.globalCompositeOperation = 'source-atop'; lg.fillStyle = 'rgba(255,224,168,0.22)'; lg.fillRect(0, 0, W, H);
    cache.limbs = lm;
    // vignette
    var v = mk(W, H), vg = v.getContext('2d'), rg = vg.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.75);
    rg.addColorStop(0, 'rgba(60,30,10,0)'); rg.addColorStop(1, 'rgba(60,30,10,0.35)');
    vg.fillStyle = rg; vg.fillRect(0, 0, W, H); cache.vig = v;
  }
  function clumps(W, H, n, a, seed) {
    var c = mk(W, H), g = c.getContext('2d');
    for (var i = 0; i < n; i++) {
      var side = i % 2 ? 1 : -1, x = W / 2 + side * W * (0.38 + 0.18 * hash(i * 3 + seed)), y = H * hash(i * 5 + seed * 11), r = W * (0.09 + 0.07 * hash(i + seed * 3));
      for (var dy = -1; dy <= 1; dy++) leafCluster(g, x, y + dy * H, r, a, i + seed);
    }
    return c;
  }
  function leafCluster(g, x, y, r, a, s) {
    for (var j = 0; j < 7; j++) {
      var an = j / 7 * 6.28 + hash(s + j), lx = x + Math.cos(an) * r * 0.55, ly = y + Math.sin(an) * r * 0.45;
      g.save(); g.translate(lx, ly); g.rotate(an + 1.57);
      g.globalAlpha = a; g.fillStyle = mix('#5f8a3c', '#a9bf63', hash(s * 3 + j));
      g.beginPath(); g.ellipse(0, 0, r * 0.28, r * 0.55, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(58,36,20,0.35)'; g.lineWidth = 1.5; g.stroke();
      g.strokeStyle = 'rgba(255,244,200,0.35)'; g.beginPath(); g.moveTo(0, -r * 0.45); g.lineTo(0, r * 0.45); g.stroke();
      g.restore();
    }
  }
  function tileV(c, img, x, off, w, H) {
    var h = img.height, o = ((off % h) + h) % h;
    c.drawImage(img, x, o - h, w, h); c.drawImage(img, x, o, w, h); if (o + h < H) c.drawImage(img, x, o + h, w, h);
  }

  // ---------- backdrop ----------
  var backdrop = safe(function (c, camY, zone, t) {
    var dpr = c.canvas.width / (window.innerWidth || c.canvas.width);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = c.canvas.width / dpr, H = c.canvas.height / dpr;
    if (cache.w !== W || cache.h !== H) build(W, H);
    var Uu = Math.min(W / 80, H / 100), zr = clamp(+zone || 0, 0, 3), z = Math.min(zr, 2), k = z / 2, s3 = clamp(zr - 2, 0, 1);
    camY = +camY || 0; t = +t || 0;
    var py = camY * Uu; // world scroll in px (camY assumed in U, up positive)
    // sky / atmosphere
    var sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, mix('#dcb07a', '#fff1c4', k));
    sky.addColorStop(0.55, mix('#b8875a', '#efd88a', k));
    sky.addColorStop(1, mix('#7a5236', '#a9bb6a', k));
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // sun glow at top
    var sg = c.createRadialGradient(W * 0.5, -H * 0.05, 0, W * 0.5, -H * 0.05, H * (0.45 + 0.3 * k));
    sg.addColorStop(0, 'rgba(255,244,200,' + (0.55 + 0.4 * k) + ')'); sg.addColorStop(1, 'rgba(255,191,102,0)');
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    // far trees
    c.globalAlpha = 0.9 - 0.3 * k; tileV(c, cache.far, 0, py * 0.2, W, H);
    // fog band
    c.globalAlpha = 0.22 + 0.1 * k; c.fillStyle = PAL.fog; c.fillRect(0, 0, W, H);
    // mid clumps, density rises with zone
    c.globalAlpha = clamp(0.5 + k, 0, 1); tileV(c, cache.mid[0], 0, py * 0.45, W, H);
    if (k > 0.3) { c.globalAlpha = clamp((k - 0.3) * 1.6, 0, 1); tileV(c, cache.mid[1], 0, py * 0.55, W, H); }
    c.globalAlpha = 1;
    // side limbs (branches zone), behind the trunk, scroll 1:1
    var la = clamp(1 - Math.abs(z - 1.1) / 1.1, 0, 1);
    if (la > 0.02) { c.globalAlpha = la; tileV(c, cache.limbs, 0, py, W, H); c.globalAlpha = 1; }
    // trunk: play plane, scrolls 1:1, narrows with zone
    var tw = W * lerp(0.38, 0.22, k);
    c.save(); c.globalAlpha = lerp(1, 0.75, k);
    // soft drop shadow either side
    c.fillStyle = 'rgba(58,36,20,0.18)'; c.fillRect(W / 2 - tw / 2 - 8, 0, tw + 16, H);
    tileV(c, cache.bark, W / 2 - tw / 2, py, tw, H);
    // dark warm rim lines
    c.fillStyle = 'rgba(58,36,20,0.6)'; c.fillRect(W / 2 - tw / 2 - 2, 0, 3, H); c.fillRect(W / 2 + tw / 2 - 1, 0, 3, H);
    c.restore();
    // sun shafts
    c.globalCompositeOperation = 'lighter';
    var sa = 0.05 + 0.08 * k;
    for (var i = 0; i < 4; i++) {
      var sx = W * (0.15 + i * 0.25) + Math.sin(t * 0.3 + i) * W * 0.03, sw = W * (0.06 + 0.04 * hash(i));
      var gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,220,150,' + sa + ')'); gr.addColorStop(1, 'rgba(255,220,150,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + sw, 0); c.lineTo(sx + sw + W * 0.25, H); c.lineTo(sx + W * 0.25, H); c.closePath(); c.fill();
    }
    // pollen
    c.fillStyle = 'rgba(255,244,200,0.7)';
    for (i = 0; i < 26; i++) {
      var px = (hash(i) * W + Math.sin(t * 0.5 + i) * 12 + t * 6 * (hash(i + 3) - 0.5)) % W, ph = H * 1.2;
      var pyy = (((hash(i + 50) * ph + py * 0.7 - t * 8) % ph) + ph) % ph - H * 0.1;
      var r = 1 + 2 * hash(i + 7);
      c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); c.beginPath(); c.arc(px < 0 ? px + W : px, pyy, r, 0, 7); c.fill();
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (s3 > 0) openSky(c, W, H, s3, t, py);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.drawImage(cache.vig, 0, 0, W, H);
  });
  // zone 2..3: burst out of the canopy into open blue sky (breath of fresh air)
  function openSky(c, W, H, s, t, py) {
    var e = s * s * (3 - 2 * s);
    c.globalAlpha = e;
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#4fb4f0'); g.addColorStop(0.6, '#9ed8fa'); g.addColorStop(1, '#e8f6ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // big warm sun with soft rays
    var sx = W * 0.72, sy = H * 0.2, R = Math.min(W, H) * 0.14;
    var sg = c.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 4);
    sg.addColorStop(0, 'rgba(255,240,180,0.9)'); sg.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    c.save(); c.translate(sx, sy); c.rotate(t * 0.08); c.fillStyle = 'rgba(255,244,200,0.25)';
    for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(R * 1.2, -R * 0.15); c.lineTo(R * 3.2, -R * 0.4); c.lineTo(R * 3.2, R * 0.4); c.lineTo(R * 1.2, R * 0.15); c.fill(); }
    c.restore();
    var sb = c.createRadialGradient(sx - R * 0.3, sy - R * 0.3, 0, sx, sy, R);
    sb.addColorStop(0, '#fffbe0'); sb.addColorStop(0.7, '#ffd75a'); sb.addColorStop(1, '#ffb83a');
    c.fillStyle = sb; c.beginPath(); c.arc(sx, sy, R, 0, 7); c.fill();
    c.strokeStyle = 'rgba(214,120,30,0.6)'; c.lineWidth = Math.max(2, R * 0.06); c.stroke();
    // puffy clouds drifting
    for (i = 0; i < 4; i++) {
      var cx = ((hash(i + 500) * W * 1.4 + t * (6 + 4 * i)) % (W * 1.4)) - W * 0.2, cy = H * (0.35 + 0.15 * i) + py * 0.05 % H * 0 ;
      cloud(c, cx, cy, W * (0.12 + 0.05 * hash(i + 510)));
    }
    // canopy rim falling away below: leafy edge sinks as s grows
    var ry = H * (0.55 + 0.6 * e);
    c.globalAlpha = 1 - e * 0.6;
    c.fillStyle = '#5f9a3a';
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, ry);
    for (i = 0; i <= 10; i++) { var x = W * i / 10; c.quadraticCurveTo(x - W * 0.05, ry - H * 0.06 * (0.6 + 0.4 * hash(i + 600)), x, ry); }
    c.lineTo(W, H); c.closePath(); c.fill();
    c.strokeStyle = PAL.ink; c.lineWidth = 2; c.stroke();
    // light flood + scattering leaves while breaking through
    var fl = Math.sin(clamp(s / 0.6, 0, 1) * Math.PI);
    if (fl > 0.01) {
      c.globalAlpha = fl * 0.55; c.fillStyle = '#fffbe8'; c.fillRect(0, 0, W, H);
      c.globalAlpha = fl;
      for (i = 0; i < 18; i++) {
        var a = hash(i + 700) * 6.28, sp = 0.4 + 0.8 * hash(i + 710), d = s * sp * Math.max(W, H) * 1.1;
        var lx = W / 2 + Math.cos(a) * d, ly = H * 0.6 + Math.sin(a) * d * 0.8 - s * H * 0.3, lr = W * 0.03 * (0.7 + 0.6 * hash(i + 720));
        c.save(); c.translate(lx, ly); c.rotate(a + t * 4 * (hash(i) - 0.5) + s * 8);
        c.fillStyle = hash(i + 730) > 0.5 ? '#8fd64a' : '#c6ea5c'; c.strokeStyle = PAL.ink; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(0, 0, lr, lr * 0.5, 0, 0, 7); c.fill(); c.stroke();
        c.restore();
      }
    }
    c.globalAlpha = 1;
  }
  function cloud(c, x, y, r) {
    c.fillStyle = 'rgba(120,170,210,0.35)'; c.beginPath(); c.ellipse(x, y + r * 0.35, r * 1.4, r * 0.3, 0, 0, 7); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x - r * 0.7, y, r * 0.5, 0, 7); c.arc(x, y - r * 0.25, r * 0.7, 0, 7); c.arc(x + r * 0.75, y, r * 0.5, 0, 7); c.fill();
    c.fillRect(x - r * 0.7, y - r * 0.1, r * 1.45, r * 0.5);
  }

  // ---------- leaf: the grab point, clearest thing in the world ----------
  var leaf = safe(function (c, sx, sy, size, o) {
    o = o || {}; var t = +o.t || 0, gb = !!o.grabbed, r = (+size || 20) * 0.62;
    var ph = sx * 0.13 + sy * 0.07, bob = Math.sin(t * 2.2 + ph) * r * 0.08, rot = Math.sin(t * 1.6 + ph) * 0.12 - 0.5;
    var sqx = 1, sqy = 1;
    if (gb) { var w = Math.sin(t * 18) * 0.06; sqx = 1.12 + w; sqy = 0.88 - w; }
    c.translate(sx, sy + bob);
    // grabbed glow
    if (gb) { var gl = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.9); gl.addColorStop(0, 'rgba(255,244,170,0.75)'); gl.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 1.9, 0, 7); c.fill(); }
    // cream rim halo so the grab point pops off any backdrop
    c.fillStyle = 'rgba(255,248,214,0.55)'; c.beginPath(); c.arc(0, 0, r * 1.12, 0, 7); c.fill();
    // contact shadow
    c.fillStyle = 'rgba(58,36,20,0.3)'; c.beginPath(); c.ellipse(r * 0.12, r * 0.22, r * 1.0, r * 0.8, rot, 0, 7); c.fill();
    c.rotate(rot); c.scale(sqx, sqy);
    // stem
    c.strokeStyle = PAL.ink; c.lineWidth = Math.max(2, r * 0.16); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-r * 0.85, r * 0.1); c.quadraticCurveTo(-r * 1.15, r * 0.05, -r * 1.25, -r * 0.2); c.stroke();
    c.strokeStyle = '#6a9a34'; c.lineWidth = Math.max(1, r * 0.08); c.stroke();
    // body (round-ish leaf, pointed tip)
    c.beginPath(); c.moveTo(-r * 0.9, 0);
    c.bezierCurveTo(-r * 0.85, -r * 1.15, r * 0.75, -r * 1.1, r * 1.05, 0);
    c.bezierCurveTo(r * 0.75, r * 1.1, -r * 0.85, r * 1.15, -r * 0.9, 0); c.closePath();
    var g = c.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, gb ? '#e6ff8a' : '#c6ea5c'); g.addColorStop(0.55, gb ? '#8fd64a' : '#6fbe3a'); g.addColorStop(1, '#3f8a2a');
    c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.6, r * 0.12); c.strokeStyle = PAL.ink; c.lineJoin = 'round'; c.stroke();
    // veins
    c.strokeStyle = 'rgba(255,250,200,0.75)'; c.lineWidth = Math.max(1, r * 0.07);
    c.beginPath(); c.moveTo(-r * 0.8, 0); c.quadraticCurveTo(0, -r * 0.08, r * 0.9, 0); c.stroke();
    c.lineWidth = Math.max(0.8, r * 0.05);
    for (var i = -1; i <= 1; i++) { var vx = i * r * 0.35; c.beginPath(); c.moveTo(vx, -r * 0.03); c.lineTo(vx + r * 0.25, -r * 0.48); c.moveTo(vx, r * 0.01); c.lineTo(vx + r * 0.25, r * 0.45); c.stroke(); }
    // gloss highlight
    c.fillStyle = 'rgba(255,255,235,0.6)'; c.beginPath(); c.ellipse(-r * 0.15, -r * 0.42, r * 0.38, r * 0.12, -0.15, 0, 7); c.fill();
  });

  // ---------- bird: cartoon toucan, patrols, danger ----------
  var bird = safe(function (c, sx, sy, size, o) {
    o = o || {}; var t = +o.t || 0, d = (+o.dir || 1) < 0 ? -1 : 1, r = (+size || 30) * 0.62;
    var flap = Math.sin(t * 14), bob = -flap * r * 0.08;
    c.translate(sx, sy + bob); c.scale(d, 1);
    c.fillStyle = 'rgba(58,36,20,0.2)'; c.beginPath(); c.ellipse(0, r * 0.9, r * 0.7, r * 0.15, 0, 0, 7); c.fill();
    var lw = Math.max(1.6, r * 0.09); c.lineJoin = 'round'; c.strokeStyle = PAL.ink;
    // back wing
    wing(c, r, -flap, '#2a2030', lw, -r * 0.1);
    // tail
    c.fillStyle = '#2b2233'; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.05); c.lineTo(-r * 1.15, r * 0.15); c.lineTo(-r * 1.05, r * 0.4); c.lineTo(-r * 0.5, r * 0.25); c.closePath(); c.fill(); c.lineWidth = lw; c.stroke();
    // body
    var g = c.createLinearGradient(0, -r * 0.7, 0, r * 0.6); g.addColorStop(0, '#4a3d55'); g.addColorStop(1, '#1d1622');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 0.7, r * 0.55, -0.1, 0, 7); c.fill(); c.stroke();
    // chest
    c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(r * 0.38, r * 0.02, r * 0.26, r * 0.32, 0, 0, 7); c.fill();
    // beak: huge orange, the danger read
    var bg = c.createLinearGradient(0, -r * 0.4, 0, r * 0.2); bg.addColorStop(0, '#ffd04a'); bg.addColorStop(0.6, '#ff8a1e'); bg.addColorStop(1, '#e2451c');
    c.fillStyle = bg; c.beginPath(); c.moveTo(r * 0.45, -r * 0.35); c.quadraticCurveTo(r * 1.35, -r * 0.45, r * 1.55, -r * 0.05);
    c.quadraticCurveTo(r * 1.1, r * 0.08, r * 0.5, r * 0.05); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c3261a'; c.beginPath(); c.arc(r * 1.45, -r * 0.1, r * 0.08, 0, 7); c.fill();
    c.strokeStyle = 'rgba(58,36,20,0.6)'; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(r * 0.55, -r * 0.12); c.quadraticCurveTo(r * 1.0, -r * 0.1, r * 1.45, -r * 0.05); c.stroke();
    c.fillStyle = 'rgba(255,255,230,0.6)'; c.beginPath(); c.ellipse(r * 0.9, -r * 0.3, r * 0.25, r * 0.06, -0.1, 0, 7); c.fill();
    // angry eye
    c.fillStyle = '#7fd4ff'; c.beginPath(); c.arc(r * 0.32, -r * 0.25, r * 0.15, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.33, -r * 0.24, r * 0.1, 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(r * 0.36, -r * 0.23, r * 0.055, 0, 7); c.fill();
    c.strokeStyle = PAL.ink; c.lineWidth = lw * 1.1; c.beginPath(); c.moveTo(r * 0.15, -r * 0.45); c.lineTo(r * 0.47, -r * 0.33); c.stroke();
    // front wing
    wing(c, r, flap, '#3d3248', lw, 0);
  });
  function wing(c, r, f, col, lw, dx) {
    c.save(); c.translate(-r * 0.05 + dx, -r * 0.15); c.rotate(-0.3 - f * 0.9);
    c.fillStyle = col; c.strokeStyle = PAL.ink; c.lineWidth = lw;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.5, -r * 0.9, -r * 1.0, -r * 0.6); c.quadraticCurveTo(-r * 0.6, -r * 0.2, 0, r * 0.15); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(-r * 0.2, -r * 0.1); c.lineTo(-r * 0.7, -r * 0.5); c.stroke();
    c.restore();
  }

  // ---------- trap: Venus flytrap ----------
  var trap = safe(function (c, sx, sy, size, o) {
    o = o || {}; var t = +o.t || 0, open = o.open === undefined ? true : !!o.open, r = (+size || 30) * 0.6;
    var lw = Math.max(1.6, r * 0.08), ang = open ? 0.75 + Math.sin(t * 3) * 0.08 : 0.06;
    c.translate(sx, sy); c.lineJoin = 'round'; c.lineCap = 'round';
    // stem and leaves below
    c.strokeStyle = PAL.ink; c.lineWidth = r * 0.26; c.beginPath(); c.moveTo(0, r * 0.3); c.quadraticCurveTo(r * 0.2, r * 0.9, 0, r * 1.4); c.stroke();
    c.strokeStyle = '#4f8f36'; c.lineWidth = r * 0.16; c.stroke();
    c.fillStyle = '#5f9a3a'; c.strokeStyle = PAL.ink; c.lineWidth = lw;
    for (var s = -1; s <= 1; s += 2) { c.beginPath(); c.ellipse(s * r * 0.4, r * 1.15, r * 0.4, r * 0.14, s * -0.5, 0, 7); c.fill(); c.stroke(); }
    // jaws (upper rotates up, lower rotates down)
    jaw(c, r, -ang, -1, lw, open);
    jaw(c, r, ang, 1, lw, open);
    if (open) {
      // throat
      c.fillStyle = '#7a1a2a'; c.beginPath(); c.ellipse(-r * 0.15, 0, r * 0.18, r * 0.12, 0, 0, 7); c.fill();
      // drool
      var dk = (t * 0.8) % 1;
      c.fillStyle = 'rgba(210,255,200,0.85)'; c.strokeStyle = 'rgba(58,36,20,0.5)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(r * 0.45, r * 0.35); c.quadraticCurveTo(r * 0.5, r * 0.35 + dk * r * 0.6, r * 0.45, r * 0.35 + dk * r * 0.7); c.lineTo(r * 0.43, r * 0.35); c.fill();
      c.beginPath(); c.arc(r * 0.45, r * 0.4 + dk * r * 0.75, r * 0.07, 0, 7); c.fill(); c.stroke();
    }
  });
  function jaw(c, r, a, s, lw, open) {
    c.save(); c.translate(-r * 0.4, 0); c.rotate(a);
    // jaw lobe
    var g = c.createLinearGradient(0, 0, 0, s * r * 0.6);
    g.addColorStop(0, '#ff6b7a'); g.addColorStop(0.4, '#d8335a'); g.addColorStop(1, '#5f9a3a');
    c.fillStyle = g; c.strokeStyle = PAL.ink; c.lineWidth = lw;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.5, s * r * 0.75, r * 1.25, s * r * 0.05); c.closePath(); c.fill();
    // teeth along rim
    c.fillStyle = '#fffbe8';
    for (var i = 0; i < 6; i++) {
      var k = 0.15 + i * 0.16, x = r * 1.25 * k, y = s * r * 0.05 * k;
      c.beginPath(); c.moveTo(x - r * 0.07, y); c.lineTo(x, y - s * r * 0.26); c.lineTo(x + r * 0.07, y); c.closePath(); c.fill(); c.lineWidth = lw * 0.6; c.stroke();
    }
    c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.5, s * r * 0.75, r * 1.25, s * r * 0.05); c.closePath(); c.stroke();
    // gloss
    c.fillStyle = 'rgba(255,255,230,0.4)'; c.beginPath(); c.ellipse(r * 0.5, s * r * 0.3, r * 0.22, r * 0.06, s * 0.3, 0, 7); c.fill();
    // spots
    c.fillStyle = 'rgba(122,26,42,0.5)'; c.beginPath(); c.arc(r * 0.45, s * r * 0.18, r * 0.05, 0, 7); c.arc(r * 0.75, s * r * 0.16, r * 0.04, 0, 7); c.fill();
    c.restore();
  }

  // ---------- bug: fat glowing firefly ----------
  var bug = safe(function (c, sx, sy, size, o) {
    o = o || {}; var t = +o.t || 0, r = (+size || 16) * 0.62, ph = sx * 0.1;
    c.translate(sx + Math.sin(t * 3 + ph) * r * 0.25, sy + Math.cos(t * 2.3 + ph) * r * 0.2);
    var pulse = 0.75 + 0.25 * Math.sin(t * 5 + ph);
    var gl = c.createRadialGradient(0, r * 0.3, 0, 0, r * 0.3, r * 2.2);
    gl.addColorStop(0, 'rgba(255,240,120,' + 0.8 * pulse + ')'); gl.addColorStop(1, 'rgba(255,200,60,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, r * 0.3, r * 2.2, 0, 7); c.fill();
    var lw = Math.max(1.4, r * 0.12); c.strokeStyle = PAL.ink; c.lineWidth = lw;
    // wings buzzing
    var wf = Math.abs(Math.sin(t * 40));
    c.fillStyle = 'rgba(230,250,255,0.7)';
    for (var s = -1; s <= 1; s += 2) { c.beginPath(); c.ellipse(s * r * 0.55, -r * 0.45, r * 0.5, r * 0.25 + wf * r * 0.15, s * -0.6, 0, 7); c.fill(); c.lineWidth = lw * 0.6; c.stroke(); }
    // glowing bum
    var bg = c.createRadialGradient(0, r * 0.45, 0, 0, r * 0.45, r * 0.6); bg.addColorStop(0, '#fffbd0'); bg.addColorStop(1, '#ffd23a');
    c.fillStyle = bg; c.lineWidth = lw; c.beginPath(); c.ellipse(0, r * 0.4, r * 0.55, r * 0.6, 0, 0, 7); c.fill(); c.stroke();
    // body / head
    var g = c.createLinearGradient(0, -r, 0, r * 0.2); g.addColorStop(0, '#ff8a5a'); g.addColorStop(1, '#c2451f');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, -r * 0.25, r * 0.5, r * 0.45, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * 0.18, -r * 0.35, r * 0.13, 0, 7); c.arc(r * 0.18, -r * 0.35, r * 0.13, 0, 7); c.fill();
    c.fillStyle = '#222'; c.beginPath(); c.arc(-r * 0.16, -r * 0.33, r * 0.07, 0, 7); c.arc(r * 0.2, -r * 0.33, r * 0.07, 0, 7); c.fill();
    c.strokeStyle = PAL.ink; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(-r * 0.15, -r * 0.65); c.quadraticCurveTo(-r * 0.3, -r * 1.0, -r * 0.45, -r * 0.95); c.moveTo(r * 0.15, -r * 0.65); c.quadraticCurveTo(r * 0.3, -r * 1.0, r * 0.45, -r * 0.95); c.stroke();
    c.fillStyle = 'rgba(255,255,240,0.65)'; c.beginPath(); c.ellipse(-r * 0.15, -r * 0.5, r * 0.18, r * 0.07, -0.3, 0, 7); c.fill();
  });

  // ---------- flower: huge celebratory finish ----------
  var flower = safe(function (c, sx, sy, size, o) {
    o = o || {}; var t = +o.t || 0, r = (+size || 80) * 0.85, lw = Math.max(2, r * 0.04);
    c.translate(sx, sy);
    // god-ray halo
    c.save(); c.rotate(t * 0.2); c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,220,120,0.12)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.25, -r * 2.2); c.lineTo(r * 0.25, -r * 2.2); c.closePath(); c.fill(); }
    c.restore();
    var gl = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.7); gl.addColorStop(0, 'rgba(255,244,200,0.7)'); gl.addColorStop(1, 'rgba(255,191,102,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 1.7, 0, 7); c.fill();
    var br = 1 + Math.sin(t * 2) * 0.03;
    c.scale(br, br); c.strokeStyle = PAL.ink; c.lineWidth = lw; c.lineJoin = 'round';
    // two petal rings
    for (var ring = 0; ring < 2; ring++) {
      var n = 8, pr = ring ? r * 0.72 : r, off = ring ? Math.PI / 8 : 0;
      for (i = 0; i < n; i++) {
        c.save(); c.rotate(off + i / n * Math.PI * 2 + Math.sin(t * 1.5 + i) * 0.03);
        var g = c.createLinearGradient(0, 0, 0, -pr);
        if (ring) { g.addColorStop(0, '#ffcf4a'); g.addColorStop(1, '#ff9a3d'); } else { g.addColorStop(0, '#e0306a'); g.addColorStop(0.6, '#ff5f8f'); g.addColorStop(1, '#ffb0c8'); }
        c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-pr * 0.45, -pr * 0.35, -pr * 0.35, -pr * 0.95, 0, -pr); c.bezierCurveTo(pr * 0.35, -pr * 0.95, pr * 0.45, -pr * 0.35, 0, 0); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,240,0.45)'; c.beginPath(); c.ellipse(-pr * 0.1, -pr * 0.7, pr * 0.07, pr * 0.18, 0, 0, 7); c.fill();
        c.restore();
      }
    }
    // center
    var cg = c.createRadialGradient(-r * 0.08, -r * 0.08, 0, 0, 0, r * 0.3); cg.addColorStop(0, '#fff6a8'); cg.addColorStop(1, '#e89a1c');
    c.fillStyle = cg; c.beginPath(); c.arc(0, 0, r * 0.3, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(140,70,20,0.6)';
    for (i = 0; i < 10; i++) { var a = i * 2.4, d = r * 0.18 * Math.sqrt((i + 1) / 10); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.025, 0, 7); c.fill(); }
    // sparkles
    c.fillStyle = '#fffbe0';
    for (i = 0; i < 6; i++) {
      var sa = i * 1.05 + t * 0.6, sd = r * (1.15 + 0.2 * Math.sin(t * 3 + i)), ss = r * 0.07 * (0.6 + 0.4 * Math.sin(t * 5 + i * 2));
      c.save(); c.translate(Math.cos(sa) * sd, Math.sin(sa) * sd); c.beginPath(); c.moveTo(0, -ss * 2); c.lineTo(ss * 0.5, 0); c.lineTo(0, ss * 2); c.lineTo(-ss * 0.5, 0); c.closePath(); c.moveTo(-ss * 2, 0); c.lineTo(0, ss * 0.5); c.lineTo(ss * 2, 0); c.lineTo(0, -ss * 0.5); c.fill(); c.restore();
    }
  });

  // ---------- branch: bark limb with moss on top ----------
  var branch = safe(function (c, x1, y1, x2, y2, w) { drawBranch(c, x1, y1, x2, y2, w); });
  function drawBranch(c, x1, y1, x2, y2, w) {
    c.save(); x1 = +x1 || 0; y1 = +y1 || 0; x2 = +x2 || 0; y2 = +y2 || 0; w = +w || 10;
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, a = Math.atan2(dy, dx);
    c.translate(x1, y1); c.rotate(a);
    c.fillStyle = 'rgba(58,36,20,0.22)'; c.beginPath(); c.ellipse(L / 2, w * 0.6, L / 2, w * 0.35, 0, 0, 7); c.fill();
    var g = c.createLinearGradient(0, -w / 2, 0, w / 2);
    g.addColorStop(0, PAL.trunkHi); g.addColorStop(0.4, PAL.trunk); g.addColorStop(1, PAL.trunkLo);
    c.fillStyle = g; c.strokeStyle = PAL.ink; c.lineWidth = Math.max(1.5, w * 0.12); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(L, -w * 0.3); c.quadraticCurveTo(L + w * 0.25, 0, L, w * 0.3); c.lineTo(0, w / 2); c.closePath(); c.fill(); c.stroke();
    // grain
    c.strokeStyle = 'rgba(58,36,20,0.35)'; c.lineWidth = Math.max(1, w * 0.06);
    c.beginPath(); c.moveTo(w * 0.3, w * 0.1); c.lineTo(L * 0.6, w * 0.05); c.moveTo(L * 0.4, w * 0.25); c.lineTo(L * 0.85, w * 0.15); c.stroke();
    // end cut ring
    c.fillStyle = '#d9a46a'; c.beginPath(); c.ellipse(L, 0, w * 0.12, w * 0.26, 0, 0, 7); c.fill();
    // moss cap
    c.fillStyle = PAL.moss; c.strokeStyle = 'rgba(58,36,20,0.5)'; c.lineWidth = Math.max(1, w * 0.07);
    c.beginPath(); c.moveTo(w * 0.2, -w * 0.48);
    var n = Math.max(3, Math.round(L / (w * 0.8)));
    for (var i = 0; i <= n; i++) { var x = w * 0.2 + (L * 0.85 - w * 0.2) * i / n, yy = -w / 2 + (w * 0.2) * (x / L); c.quadraticCurveTo(x - (L / n) * 0.5, yy - w * 0.32, x, yy); }
    c.lineTo(w * 0.2, -w * 0.4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,250,200,0.35)'; c.fillRect(w * 0.3, -w * 0.62, L * 0.5, w * 0.06);
    c.restore();
  }

  window.WORLD = { backdrop: backdrop, leaf: leaf, bird: bird, trap: trap, bug: bug, flower: flower, branch: branch, PAL: PAL };
})();
