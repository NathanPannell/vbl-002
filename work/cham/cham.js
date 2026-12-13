// CHAM: hero chameleon + sticky tongue. Plain script, defines window.CHAM. Never throws.
(function () {
  var OL = '#2b1a12';
  var COLS = ['#5bd23a', '#9a5cff', '#ff5fae', '#2fb0ff', '#ffc928', '#1fd6b0'];
  var TONGUE = ['#ff6f96', '#ffb03a', '#ff6f96', '#ff6f96', '#ff6f96', '#ff6f96']; // P2 gets a tangerine tongue so crossed tongues read
  var ORANGE = [255, 150, 30], RED = [240, 50, 40];
  var mem = {}, curK = 0;

  function hex(h) { h = String(h || '#5bd23a').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function rgb(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')'; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  var WHITE = [255, 255, 255], INK = hex(OL);

  // body palette for colour index + speed
  function palette(k, speed) {
    var base = hex(COLS[((k | 0) % 6 + 6) % 6]);
    var c = speed < 0.5 ? mix(base, ORANGE, speed * 2 * 0.85) : mix(mix(base, ORANGE, 0.85), RED, (speed - 0.5) * 2);
    return {
      body: c,
      light: mix(c, WHITE, 0.45),
      dark: mix(c, INK, 0.35),
      belly: mix(mix(c, [255, 240, 190], 0.6), WHITE, 0.15),
      stripe: mix(base, INK, 0.3), // variant identity, does not shift with speed
      crest: mix(base, WHITE, 0.1)
    };
  }

  // ---------- pieces (all in local 30-unit space, facing +x, y down) ----------
  function tailPts(curl, t, wob) {
    var pts = [], x = -9, y = 1, a = Math.PI + 0.25, N = 18, turn = 0.5 + curl * 9.5;
    pts.push([x, y]);
    for (var i = 1; i <= N; i++) {
      var f = i / N;
      var L = 1.9 * (1 - 0.62 * f) * (1.15 - curl * 0.3);
      a -= turn * (2 * f) / N + Math.sin(t * 3 - i * 0.45) * wob * f;
      x += Math.cos(a) * L; y += Math.sin(a) * L;
      pts.push([x, y]);
    }
    return pts;
  }
  function strokeTaper(g, pts, w0, w1, col) {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col;
    for (var i = 1; i < pts.length; i++) {
      var f = i / (pts.length - 1);
      g.lineWidth = w0 + (w1 - w0) * f;
      g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
    }
  }
  function drawTail(g, P) {
    var pts = tailPts(P.curl, P.t, P.tailWob);
    strokeTaper(g, pts, 7.2, 2.4, OL);
    strokeTaper(g, pts, 5.2, 0.9, rgb(P.pal.body));
    if (P.k % 2 === 1) { // P2: bold banded rings across the tail
      g.strokeStyle = rgb(P.pal.stripe); g.lineCap = 'butt';
      for (var j = 2; j < pts.length - 1; j += 2) {
        var a = pts[j - 1], b = pts[j], f = j / pts.length, w = 5.2 + (0.9 - 5.2) * f;
        var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w * 0.5, ny = dx / l * w * 0.5;
        g.lineWidth = 1.3 * (1 - f) + 0.5; g.beginPath(); g.moveTo(b[0] - nx, b[1] - ny); g.lineTo(b[0] + nx, b[1] + ny); g.stroke();
      }
    } else { // P1: spots
      g.fillStyle = rgb(P.pal.stripe);
      for (var i = 3; i < pts.length - 2; i += 3) { var p = pts[i]; g.beginPath(); g.arc(p[0], p[1] - 0.5, 1.1 * (1 - i / pts.length) + 0.4, 0, 6.283); g.fill(); }
    }
  }
  function leg(g, P, hx, hy, fx, fy, front) {
    g.lineCap = 'round';
    g.strokeStyle = OL; g.lineWidth = 4.4; g.beginPath(); g.moveTo(hx, hy); g.lineTo(fx, fy); g.stroke();
    g.strokeStyle = rgb(front ? P.pal.body : P.pal.dark); g.lineWidth = 2.6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(fx, fy); g.stroke();
    // mitten foot: two toe blobs (chameleon grip)
    g.fillStyle = rgb(front ? P.pal.body : P.pal.dark); g.strokeStyle = OL; g.lineWidth = 1.1;
    var spread = P.grip ? 0.9 : 1.6;
    for (var s = -1; s <= 1; s += 2) { g.beginPath(); g.arc(fx + s * spread, fy + 0.3, 1.35, 0, 6.283); g.fill(); g.stroke(); }
  }
  function drawLegs(g, P, front) {
    var gx = P.grav[0], gy = P.grav[1], L = 6;
    var sw = P.legSwing;
    var hips = front ? [[6, 3.5, 0], [-5, 4, 1]] : [[8, 3, 2], [-3, 4.5, 3]];
    for (var i = 0; i < 2; i++) {
      var h = hips[i], ph = h[2];
      var fx, fy;
      if (P.pose === 'fly') { // splay: front reach forward-up, back kick back
        var r = ph % 2 === 0 ? 1 : -1;
        fx = h[0] + r * 4.5 + Math.sin(P.t * 18 + ph) * 0.6; fy = h[1] + 3.2;
      } else if (P.pose === 'dangle') {
        fx = h[0] + gx * L + Math.sin(P.t * 4 + ph * 1.7) * sw; fy = h[1] + gy * L * 0.9;
      } else if (P.pose === 'spread') {
        fx = h[0] + (h[0] > 0 ? 3.5 : -3.5); fy = h[1] + 1.2;
      } else { // stand
        fx = h[0] + (h[0] > 0 ? 1.2 : -1.2); fy = h[1] + 4.2;
      }
      leg(g, P, h[0], h[1], fx, fy, front);
    }
  }
  function drawBodyShape(g, P) {
    var pal = P.pal, br = P.breath;
    // dorsal crest bumps (variant colour)
    g.fillStyle = rgb(pal.crest); g.strokeStyle = OL; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-9, -3);
    if (P.k % 2 === 1) { for (var i = 0; i < 6; i++) { var x0 = -9 + i * 2.85; g.lineTo(x0 + 1.2, -11.5 - br - (i === 2 || i === 3 ? 1.2 : 0)); g.lineTo(x0 + 2.85, -5.8); } }
    else for (var i = 0; i < 5; i++) { var x0 = -9 + i * 3.4; g.quadraticCurveTo(x0 + 1.7, -10.2 - br, x0 + 3.4, -5.5 + (i === 4 ? 1 : 0)); }
    g.lineTo(8, -2); g.closePath(); g.fill(); g.stroke();
    // body
    var grd = g.createLinearGradient(0, -7, 0, 8);
    grd.addColorStop(0, rgb(pal.light)); grd.addColorStop(0.45, rgb(pal.body)); grd.addColorStop(1, rgb(pal.dark));
    g.fillStyle = grd; g.strokeStyle = OL; g.lineWidth = 1.7;
    g.beginPath(); g.ellipse(0, 0.5, 11, 7 + br, -0.05, 0, 6.283); g.fill(); g.stroke();
    // belly
    g.save(); g.beginPath(); g.ellipse(0, 0.5, 11 - 0.85, 7 + br - 0.85, -0.05, 0, 6.283); g.clip();
    g.fillStyle = rgb(pal.belly); g.beginPath(); g.ellipse(1, 7.5, 10, 4.2, 0, 0, 6.283); g.fill();
    // stripes
    g.strokeStyle = rgb(pal.stripe, 0.85); g.lineWidth = 1.9; g.lineCap = 'round';
    for (var s = 0; s < 3; s++) { var sx = -6 + s * 4.6; g.beginPath(); g.moveTo(sx, -6); g.quadraticCurveTo(sx + 1.6, -1.5, sx - 0.2, 2.5); g.stroke(); }
    g.restore();
    // top highlight
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(-2, -4, 5, 1.4, -0.12, 0, 6.283); g.fill();
  }
  function eye(g, P, cx, cy, R, look, blink, style, far) {
    var pal = P.pal;
    // turret: skin cone
    g.fillStyle = rgb(far ? pal.dark : pal.body); g.strokeStyle = OL; g.lineWidth = 1.5;
    g.beginPath(); g.arc(cx, cy, R * 1.18, 0, 6.283); g.fill(); g.stroke();
    // white
    var w = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    w.addColorStop(0, '#ffffff'); w.addColorStop(1, '#dfe6ee');
    g.fillStyle = w; g.lineWidth = 1.1;
    g.beginPath(); g.arc(cx, cy, R * 0.92, 0, 6.283); g.fill(); g.stroke();
    if (style === 'x') {
      g.strokeStyle = OL; g.lineWidth = 1.7; g.lineCap = 'round'; var q = R * 0.5;
      g.beginPath(); g.moveTo(cx - q, cy - q); g.lineTo(cx + q, cy + q); g.moveTo(cx + q, cy - q); g.lineTo(cx - q, cy + q); g.stroke();
      return;
    }
    if (style === 'spiral') {
      g.strokeStyle = OL; g.lineWidth = 1.1; g.beginPath();
      var sp = P.t * 9 * (far ? -1 : 1);
      for (var i = 0; i < 26; i++) { var f = i / 25, a = sp + f * 12, r = f * R * 0.75; var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
      g.stroke(); return;
    }
    if (style === 'happy') {
      g.strokeStyle = OL; g.lineWidth = 1.7; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy + R * 0.25, R * 0.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return;
    }
    var lx = clamp(look[0], -1, 1), ly = clamp(look[1], -1, 1), ll = Math.hypot(lx, ly); if (ll > 1) { lx /= ll; ly /= ll; }
    var px = cx + lx * R * 0.42, py = cy + ly * R * 0.42, pr = R * (P.pupil || 0.46);
    g.fillStyle = '#1c120c'; g.beginPath(); g.arc(px, py, pr, 0, 6.283); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px - pr * 0.35, py - pr * 0.4, pr * 0.38, 0, 6.283); g.fill();
    // eyelid (blink / droop), skin coloured from the top
    var lid = style === 'droop' ? Math.max(blink, 0.5) : blink;
    if (lid > 0.02) {
      g.save(); g.beginPath(); g.arc(cx, cy, R * 0.92, 0, 6.283); g.clip();
      g.fillStyle = rgb(far ? pal.dark : pal.body);
      var ly2 = cy - R + lid * R * 2.0;
      g.fillRect(cx - R, cy - R - 1, R * 2, ly2 - (cy - R) + 1);
      g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - R, ly2); g.lineTo(cx + R, ly2); g.stroke();
      g.restore();
    }
  }
  function drawHead(g, P, behind) {
    var pal = P.pal;
    if (behind) { // far eye peeks over the head
      eye(g, P, 14.2, -9.2, 3.9, P.lookB, P.blinkB, P.eyeStyle, true);
      return;
    }
    // casque
    g.fillStyle = rgb(pal.crest); g.strokeStyle = OL; g.lineWidth = 1.4;
    if (P.k % 2 === 1) {
      // P2: swept-back spiky casque + three nose horns (Jackson's chameleon)
      g.beginPath(); g.moveTo(5, -6); g.lineTo(1.5, -14.5); g.lineTo(7, -11.5); g.lineTo(8, -16); g.lineTo(11.5, -9); g.closePath(); g.fill(); g.stroke();
    } else {
      // P1: tall round helmet casque
      g.beginPath(); g.moveTo(5, -6); g.quadraticCurveTo(4, -15.5, 9.5, -15); g.quadraticCurveTo(12, -12, 12.5, -8); g.closePath(); g.fill(); g.stroke();
    }
    // head
    var grd = g.createLinearGradient(0, -10, 0, 5);
    grd.addColorStop(0, rgb(pal.light)); grd.addColorStop(0.5, rgb(pal.body)); grd.addColorStop(1, rgb(pal.dark));
    g.fillStyle = grd; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(5, -7); g.quadraticCurveTo(12, -11.5, 18.5, -2.5); g.quadraticCurveTo(19.5, 2.5, 14, 3.8); g.quadraticCurveTo(7, 5, 4.5, 2); g.closePath(); g.fill(); g.stroke();
    // cheek blush
    g.fillStyle = 'rgba(255,120,120,0.35)'; g.beginPath(); g.ellipse(14.5, 1, 2, 1.2, 0, 0, 6.283); g.fill();
    // mouth
    g.strokeStyle = OL; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath();
    if (P.mouth === 'frown') { g.moveTo(18.2, 1.2); g.quadraticCurveTo(14, -0.5, 10.5, 1.6); }
    else if (P.mouth === 'grin') { g.stroke(); g.fillStyle = '#7a2238'; g.beginPath(); g.moveTo(19, -0.6); g.quadraticCurveTo(15, 6.5, 9.5, 0.2); g.quadraticCurveTo(14.5, 1.8, 19, -0.6); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(17.8, -0.1); g.quadraticCurveTo(14.5, 1.6, 11, 0.6); g.lineTo(11.6, 1.5); g.quadraticCurveTo(14.5, 2.6, 17.4, 0.9); g.fill(); g.beginPath(); }
    else if (P.mouth === 'open') { g.moveTo(18.6, 0.2); g.quadraticCurveTo(14, 3.6, 10, 0.8); }
    else { g.moveTo(18.6, 0); g.quadraticCurveTo(14.5, 2.6, 10.5, 0.2); }
    g.stroke();
    if (P.k % 2 === 1) { // nose horns, drawn over the snout
      g.fillStyle = '#fff1c8'; g.strokeStyle = OL; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(16.5, -4.2); g.lineTo(22.5, -6.2); g.lineTo(17.6, -2.6); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(13.5, -9.2); g.lineTo(17.5, -13.2); g.lineTo(15.2, -8.4); g.closePath(); g.fill(); g.stroke();
    }
    // nostril
    g.fillStyle = OL; g.beginPath(); g.arc(17.4, -2.6, 0.45, 0, 6.283); g.fill();
    // near eye: big turret
    eye(g, P, 10.6, -6, 5.1, P.lookA, P.blinkA, P.eyeStyle, false);
  }

  // local <-> world
  function toWorld(P, lx, ly) {
    var x = lx * P.stx * P.S, y = ly * P.sty * P.S;
    var c = Math.cos(P.rot), s = Math.sin(P.rot);
    var rx = x * c - y * s, ry = x * s + y * c;
    return [P.x + rx * P.dir, P.y + ry];
  }
  function toLocalDir(P, wx, wy) { // world direction -> local direction (unit)
    var x = wx * P.dir, y = wy, c = Math.cos(-P.rot), s = Math.sin(-P.rot);
    var lx = x * c - y * s, ly = x * s + y * c, l = Math.hypot(lx, ly) || 1;
    return [lx / l, ly / l];
  }

  function tongue(g, x0, y0, x1, y1, S, age, t, col, flap) {
    col = col || TONGUE[((curK | 0) % 6 + 6) % 6];
    var dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); if (len < 0.5) return;
    var nx = -dy / len, ny = dx / len;
    var amp = flap ? flap * S : Math.min(len * 0.18, 9 * S) * Math.exp(-age * 5) + S * 0.4;
    if (flap) age = t * 0.7;
    var w = clamp(3.4 * S - len / 70, 1.3 * S * 0.6, 3.4 * S);
    var N = 14, pts = [];
    for (var i = 0; i <= N; i++) {
      var f = i / N, env = flap ? f : Math.sin(f * Math.PI);
      var o = Math.sin(f * 9 - age * 28) * amp * env;
      pts.push([x0 + dx * f + nx * o, y0 + dy * f + ny * o]);
    }
    function path() { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    path(); g.strokeStyle = OL; g.lineWidth = w + 1.6 * S * 0.6; g.stroke();
    path(); g.strokeStyle = col || '#ff6f96'; g.lineWidth = w; g.stroke();
    path(); g.strokeStyle = 'rgba(255,220,230,0.75)'; g.lineWidth = Math.max(0.6, w * 0.3); g.stroke();
    if (flap) { g.fillStyle = col || '#ff6f96'; g.beginPath(); g.arc(pts[N][0], pts[N][1], w * 0.75, 0, 6.283); g.fill(); return; }
    // sticky splat tip
    var r = 3.1 * S * (1 + 0.25 * Math.exp(-age * 10));
    g.fillStyle = '#ff4f86'; g.strokeStyle = OL; g.lineWidth = 1.1 * S * 0.7;
    g.beginPath();
    for (var j = 0; j <= 10; j++) { var a = j / 10 * 6.283, rr = r * (j % 2 ? 0.78 : 1.12); var px = x1 + Math.cos(a) * rr, py = y1 + Math.sin(a) * rr; if (j) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x1 - r * 0.3, y1 - r * 0.35, r * 0.3, 0, 6.283); g.fill();
  }

  function drawAll(g, P) {
    g.save();
    g.translate(P.x, P.y); g.scale(P.dir * P.S, P.S); g.rotate(P.rot); g.scale(P.stx, P.sty);
    drawTail(g, P);
    drawLegs(g, P, false);
    drawHead(g, P, true);
    drawBodyShape(g, P);
    drawLegs(g, P, true);
    drawHead(g, P, false);
    g.restore();
  }

  function lookDarts(t, seed) {
    var i = Math.floor(t * 1.1 + seed), f = t * 1.1 + seed - i;
    var a0 = hash(i + seed * 7) * 6.283, a1 = hash(i + 1 + seed * 7) * 6.283;
    var m = clamp((f - 0.85) / 0.15, 0, 1), a = a0 + (a1 - a0) * m;
    return [Math.cos(a) * 0.9, Math.sin(a) * 0.9];
  }
  function blinkAt(t, seed) {
    var per = 2.6 + hash(seed) * 1.6, ph = (t + seed * 1.3) % per;
    return ph < 0.14 ? Math.sin(ph / 0.14 * Math.PI) : 0;
  }

  function getCtx() { try { return typeof ctx !== 'undefined' ? ctx : null; } catch (e) { return null; } }

  function draw(sx, sy, size, o) {
    var g = getCtx(); if (!g) return;
    try { drawInner(g, sx, sy, size, o || {}); } catch (e) { try { g.restore(); } catch (e2) {} }
  }

  function drawInner(g, sx, sy, size, o) {
    sx = num(sx, 0); sy = num(sy, 0); size = num(size, 30);
    var k = num(o.k, 0) | 0; curK = k; var dir = o.dir < 0 ? -1 : 1, ang = num(o.ang, 0), state = o.state || 'idle';
    var t = num(o.t, now()), rt = now();
    var ghost = g.globalAlpha < 0.99;
    var key = (o.id != null ? o.id : '') + ':' + k + (ghost ? 'g' : 'm');
    var m = mem[key] || (mem[key] = { state: state, vstate: state, since: rt, last: rt, curl: 1, tongueOn: false, tongueSince: rt, spin: 0 });
    var dt = clamp(rt - m.last, 0, 0.1); m.last = rt;
    
    var tt = o.tongueTo && o.tongueTo.length >= 2 && isFinite(o.tongueTo[0]) && isFinite(o.tongueTo[1]) ? o.tongueTo : null;
    if (!!tt !== m.tongueOn) { m.tongueOn = !!tt; m.tongueSince = rt; }
    // the game sends 'fly' while perched on the ground: a near-zero speed held for a moment reads as idle
    if (state === 'fly' && typeof o.speed === 'number' && o.speed < 0.03 && !tt) { m.still = (m.still || 0) + dt; if (m.still > 0.18) state = 'idle'; } else m.still = 0;
    if (m.vstate !== state) { m.vstate = state; m.since = rt; }
    var age = rt - m.since, tAge = rt - m.tongueSince;
    var speed = typeof o.speed === 'number' ? clamp(o.speed, 0, 1) : state === 'fly' ? 0.75 : state === 'swing' ? clamp(Math.abs(ang) / 1.1, 0, 1) * 0.7 : 0;
    var S = size / 30;
    var P = { k: k, x: sx, y: sy, S: S, dir: dir, rot: 0, stx: 1, sty: 1, t: t, pal: palette(k, speed), curl: m.curl, tailWob: 0.05,
      lookA: [1, 0], lookB: [0, 0], blinkA: 0, blinkB: 0, eyeStyle: 'normal', mouth: 'smile', pose: 'stand', grip: true,
      grav: [0, 1], legSwing: 0.5, breath: 0 };

    var curlTarget = 1;
    if (state === 'idle') {
      P.breath = Math.sin(t * 3) * 0.45; P.rot = Math.sin(t * 1.3) * 0.03; curlTarget = 1;
      P.sty = 1 + Math.sin(t * 3) * 0.025; P.stx = 1 - Math.sin(t * 3) * 0.015;
    } else if (state === 'swing') {
      P.pose = 'dangle'; curlTarget = 0.85; P.tailWob = 0.12;
      if (tt) { var ax = (tt[0] - sx) * dir, ay = tt[1] - sy; P.rot = Math.atan2(ay, ax) * 0.55; }
      else P.rot = -0.5 + ang * 0.3 * dir;
      // tongue snap squash, wobbly recoil
      var sq = Math.exp(-age * 7) * Math.cos(age * 26) * 0.32;
      P.stx = 1 - sq; P.sty = 1 + sq;
    } else if (state === 'fly') {
      P.pose = 'fly'; curlTarget = 0.12; P.grip = false; P.tailWob = 0.2; P.mouth = 'open';
      P.rot = -0.65 + Math.sin(t * 7) * 0.06;
      var st = 0.55 * Math.exp(-age * 3.2) + 0.18 * clamp(speed, 0, 1);
      P.stx = 1 + st; P.sty = 1 / (1 + st * 0.9);
      if (o.glow && age < 0.55) P.rot += -age / 0.55 * 6.283; // show-off flip on chain
    } else if (state === 'dead') {
      var cause = o.cause || 'fall';
      P.pose = 'spread'; P.grip = false; curlTarget = 0.4; P.tailWob = 0.3; P.mouth = 'open';
      P.eyeStyle = cause === 'trap' ? 'x' : 'spiral';
      P.rot = t * 7 * (cause === 'bird' ? 0.5 : 1);
    }
    m.curl += (curlTarget - m.curl) * clamp(dt * (curlTarget < m.curl ? 10 : 4), 0, 1);
    P.curl = m.curl;
    P.grav = toLocalDir(P, 0, 1);

    // eyes: A tracks target / travel, B wanders
    if (tt) { P.lookA = toLocalDir(P, tt[0] - sx, tt[1] - sy); }
    else if (state === 'fly') P.lookA = toLocalDir(P, 0, -1);
    else P.lookA = [0.8 + Math.sin(t * 0.7) * 0.2, Math.sin(t * 0.9) * 0.3];
    P.lookB = lookDarts(t, k * 3.7 + (ghost ? 11 : 0));
    P.blinkA = blinkAt(t, k + 1); P.blinkB = blinkAt(t + 0.05, k + 1);
    if (state === 'fly') { P.lookB = P.lookA.slice(); P.pupil = 0.36; } // both eyes lock up when flung, wide-eyed

    // glow aura
    if (o.glow) {
      var pr = size * (1.05 + Math.sin(t * 10) * 0.08);
      var gg = g.createRadialGradient(sx, sy, size * 0.15, sx, sy, pr);
      gg.addColorStop(0, 'rgba(255,190,60,0.55)'); gg.addColorStop(0.6, 'rgba(255,130,20,0.25)'); gg.addColorStop(1, 'rgba(255,110,0,0)');
      g.save(); g.fillStyle = gg; g.beginPath(); g.arc(sx, sy, pr, 0, 6.283); g.fill(); g.restore();
    }
    // speed streaks
    if (state === 'fly' && speed > 0.4) {
      g.save(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineCap = 'round'; g.lineWidth = Math.max(1, S * 1.4);
      for (var i = 0; i < 3; i++) { var ox = (i - 1) * size * 0.28, l = size * (0.4 + 0.3 * hash(i + Math.floor(t * 12))); g.beginPath(); g.moveTo(sx + ox, sy + size * 0.35); g.lineTo(sx + ox, sy + size * 0.35 + l); g.stroke(); }
      g.restore();
    }
    // contact shadow when perched
    if (state === 'idle') {
      g.save(); g.fillStyle = 'rgba(40,20,10,0.25)'; g.beginPath(); g.ellipse(sx, sy + 8.6 * S, 12 * S, 2.6 * S, 0, 0, 6.283); g.fill(); g.restore();
    }

    g.save();
    // tongue behind the head
    var mouth = toWorld(P, 18, 0.5);
    if (tt) { // thwip: tip shoots out with a little overshoot, then sticks
      var sh = clamp(tAge / 0.09, 0, 1), ov = sh < 1 ? sh * (1 + 0.15 * Math.sin(sh * Math.PI)) : 1;
      tongue(g, mouth[0], mouth[1], mouth[0] + (tt[0] - mouth[0]) * ov, mouth[1] + (tt[1] - mouth[1]) * ov, S, tAge, t);
    }
    else if (state === 'idle') {
      // occasional lazy flick
      var fl = (t + k * 0.9) % 4.2; if (fl < 0.35) { var e = Math.sin(fl / 0.35 * Math.PI); var tip = toWorld(P, 18 + e * 9, 0.5 + e * 1.5); tongue(g, mouth[0], mouth[1], tip[0], tip[1], S * 0.7, 1, t); }
    } else if (state === 'dead') {
      var tip2 = toWorld(P, 22, 4); tip2[1] += size * 0.25; tongue(g, mouth[0], mouth[1], tip2[0], tip2[1], S * 0.7, 0.5, t);
    }
    drawAll(g, P);
    g.restore();
  }

  // ---------- portrait: big close-up on any 2D context ----------
  function portrait(c2d, x, y, size, o) {
    if (!c2d) return;
    try { portraitInner(c2d, num(x, 0), num(y, 0), num(size, 120), o || {}); } catch (e) { try { c2d.restore(); } catch (e2) {} }
  }
  function sparkle(g, x, y, r, t) {
    g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = '#fff6c2'; g.strokeStyle = OL; g.lineWidth = r * 0.12;
    g.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.283, rr = i % 2 ? r * 0.35 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  function portraitInner(g, x, y, size, o) {
    var k = num(o.k, 0) | 0; curK = k; var mood = o.mood || 'home', t = num(o.t, now());
    var S = size / 40;
    var P = { k: k, x: x, y: y, S: S, dir: 1, rot: 0, stx: 1, sty: 1, t: t, pal: palette(k, 0), curl: 1, tailWob: 0.06,
      lookA: [0.3, 0.2], lookB: lookDarts(t, k * 3.7), blinkA: blinkAt(t, k + 1), blinkB: blinkAt(t, k + 1), eyeStyle: 'normal', mouth: 'smile',
      pose: 'stand', grip: true, grav: [0, 1], legSwing: 0.4, breath: Math.sin(t * 3) * 0.45 };
    g.save();
    if (mood === 'home') {
      P.rot = Math.sin(t * 1.4) * 0.05; P.lookA = [Math.sin(t * 0.8) * 0.5, 0.1];
      P.sty = 1 + Math.sin(t * 3) * 0.03;
      var fl = t % 3.5; if (fl < 0.4) { var e = Math.sin(fl / 0.4 * Math.PI); var m0 = toWorld(P, 18, 0.5), m1 = toWorld(P, 18 + e * 14, 0.5 + e * 2); tongue(g, m0[0], m0[1], m1[0], m1[1], S * 0.8, 1, t); }
      drawAll(g, P);
    } else if (mood === 'win') {
      // soaring through open sky: arms out, tail streaming, tongue flapping in the wind, big grin
      P.rot = -0.42 + Math.sin(t * 2.2) * 0.06; P.mouth = 'grin'; P.pose = 'spread'; P.grip = false; P.curl = 0.12 + Math.sin(t * 3) * 0.05; P.tailWob = 0.35;
      P.lookA = [1, -0.4]; P.lookB = [0.9, -0.2]; P.pupil = 0.4; P.stx = 1.08; P.sty = 0.95;
      P.y = y + Math.sin(t * 2.2) * size * 0.04;
      // wind streaks
      g.save(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineCap = 'round'; g.lineWidth = size * 0.022;
      for (var w = 0; w < 5; w++) { var ph = (t * 1.6 + w * 0.37) % 1, wy = y + (hash(w) - 0.5) * size * 0.8, wx = x + size * (0.6 - ph * 1.4);
        g.globalAlpha *= 1; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx - size * 0.28, wy + size * 0.12); g.stroke(); }
      g.restore();
      var a0 = toWorld(P, 15.5, 1.8), a1 = toWorld(P, -6, 4);
      tongue(g, a0[0], a0[1], a1[0] - size * 0.15, a1[1] + size * 0.02, S * 0.75, 0, t * 9, null, 3.2);
      drawAll(g, P);
      for (var i = 0; i < 4; i++) { var a = t * 1.5 + i * 1.57; sparkle(g, x + Math.cos(a) * size * 0.62, y + Math.sin(a) * size * 0.45 - size * 0.1, size * (0.05 + 0.025 * Math.sin(t * 6 + i)), t * 2 + i); }
    } else if (mood === 'lose') {
      P.rot = 0.22; P.eyeStyle = 'droop'; P.mouth = 'frown'; P.lookA = [0.2, 0.9]; P.lookB = [-0.2, 0.9]; P.curl = 0.6;
      P.blinkA = 0.55; P.blinkB = 0.55; P.sty = 0.94; P.breath = Math.sin(t * 1.5) * 0.3;
      drawAll(g, P);
      // sweat drop
      g.fillStyle = '#9fe0ff'; g.strokeStyle = OL; g.lineWidth = S; var dx = x + size * 0.15, dy = y - size * 0.42 + (t * 12 % 8) * S;
      g.beginPath(); g.moveTo(dx, dy - 3 * S); g.quadraticCurveTo(dx + 2.4 * S, dy + 1.5 * S, dx, dy + 2 * S); g.quadraticCurveTo(dx - 2.4 * S, dy + 1.5 * S, dx, dy - 3 * S); g.fill(); g.stroke();
    } else if (mood === 'fall') {
      P.stx = 1.45; P.sty = 0.42; P.eyeStyle = 'spiral'; P.pose = 'spread'; P.mouth = 'open'; P.curl = 0.3; P.y = y + size * 0.12;
      var b = toWorld(P, 18, 0.5); tongue(g, b[0], b[1], b[0] + size * 0.25, b[1] + size * 0.06, S * 0.8, 1, t);
      drawAll(g, P);
      for (var j = 0; j < 3; j++) { var a2 = t * 3 + j * 2.09; sparkle(g, x + Math.cos(a2) * size * 0.3, y - size * 0.25 + Math.sin(a2) * size * 0.07, size * 0.06, t * 4); }
    } else if (mood === 'trap') {
      // only tail + back legs (rest is inside the flytrap)
      g.translate(x, y); g.scale(S, S); g.rotate(-1.2 + Math.sin(t * 9) * 0.15);
      P.curl = 0.75 + Math.sin(t * 6) * 0.2; P.t = t; P.tailWob = 0.35; P.pose = 'fly'; P.grip = false;
      g.translate(9, 0);
      drawTail(g, P);
      leg(g, P, -5, 2, -9 + Math.sin(t * 16) * 2, 7, true);
      leg(g, P, -3, 3, 1 + Math.sin(t * 16 + 2) * 2, 8, false);
      g.fillStyle = rgb(P.pal.body); g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.ellipse(-3, 1, 7, 5.5, 0, Math.PI * 0.5, Math.PI * 1.5); g.fill(); g.stroke();
    } else if (mood === 'bird') {
      // dangling upside down by the tail, eyes spinning
      var sw = Math.sin(t * 2.5) * 0.25;
      g.translate(x, y - size * 0.2); g.rotate(sw); g.translate(-x, -(y - size * 0.2));
      P.rot = -Math.PI / 2 - 0.1; P.eyeStyle = 'spiral'; P.mouth = 'open'; P.pose = 'dangle'; P.grip = false; P.curl = 0.25; P.y = y + size * 0.15;
      P.grav = toLocalDir(P, 0, 1);
      var c0 = toWorld(P, 18, 0.5); tongue(g, c0[0], c0[1], c0[0] + Math.sin(t * 3) * size * 0.05, c0[1] + size * 0.22, S * 0.7, 0.4, t);
      drawAll(g, P);
    } else drawAll(g, P);
    g.restore();
  }

  window.CHAM = { cols: COLS.slice(), draw: draw, portrait: portrait };
})();

// ---------- 3D (CLAY) chameleon: build(W3, CLAY, k) -> Group, pose(g, s). Crude lock version, never throws. ----------
(function () {
  if (!window.CHAM) return;
  var COLS = window.CHAM.cols;
  function build(W3, CLAY, k) {
    try {
      var T = W3.THREE, col = COLS[((k | 0) % 6 + 6) % 6], K = CLAY.kit({ look: 'vinyl', detail: 0.7 });
      var mix = CLAY.mix, ss = CLAY.ss, INK = '#2b1a12', alt = (k | 0) % 2 === 1;
      K.bone('body', null, [0, 0, 0]).bone('head', 'body', [0.25, 0.05, 0]).bone('eyA', 'head', [0.5, 0.2, 0.1]).bone('eyB', 'head', [0.58, 0.24, -0.08])
       .bone('jaw', 'head', [0.4, -0.04, 0]).bone('lgF', 'body', [0.2, -0.15, 0]).bone('lgB', 'body', [-0.22, -0.15, 0]);
      var tb = []; for (var i = 0; i < 6; i++) { var n = 't' + i; K.bone(n, i ? 't' + (i - 1) : 'body', [-0.38 - i * 0.12, -0.02, 0]); tb.push(n); }
      K.ell('body', [0.44, 0.29, 0.24], { col: function (x, y, z) { return mix(mix(col, '#ffffff', ss(0.1, 0.28, y) * 0.35), '#fff0c0', ss(-0.12, -0.26, y) * 0.6); } });
      for (var s = 0; s < 3; s++) K.ell('body', [0.045, 0.262, 0.222], { at: [-0.2 + s * 0.2, 0.01, 0], col: mix(col, INK, 0.3) });
      K.ell('head', [0.24, 0.19, 0.18], { at: [0.5, 0.06, 0], col: function (x, y) { return mix(col, '#ffffff', ss(0.05, 0.24, y) * 0.3); } });
      K.ell('jaw', [0.18, 0.06, 0.15], { at: [0.55, -0.07, 0], col: mix(col, '#fff0c0', 0.5) });
      if (alt) { K.cone('head', 0.035, 0.18, { at: [0.78, 0.1, 0], rot: [0, 0, -1.3], col: '#fff1c8' }); for (var c = 0; c < 5; c++) K.cone('body', 0.04, 0.12, { at: [-0.25 + c * 0.12, 0.3, 0], col: mix(col, '#ffffff', 0.15) }); }
      else { K.ell('head', [0.13, 0.14, 0.07], { at: [0.38, 0.24, 0], rot: [0, 0, 0.4], col: mix(col, '#ffffff', 0.15) }); for (var c2 = 0; c2 < 5; c2++) K.sph('body', 0.05, { at: [-0.25 + c2 * 0.12, 0.28, 0], col: mix(col, '#ffffff', 0.15) }); }
      [['eyA', 0.5, 0.2, 0.1], ['eyB', 0.58, 0.24, -0.08]].forEach(function (e) {
        K.sph(e[0], 0.14, { at: [e[1], e[2], e[3]], col: col });
        K.sph(e[0], 0.125, { at: [e[1] + 0.01, e[2] + 0.01, e[3] + 0.04], col: '#ffffff', gloss: 1 });
        K.sph(e[0], 0.06, { at: [e[1] + 0.05, e[2] + 0.02, e[3] + 0.13], col: '#1c120c', gloss: 1 });
        K.sph(e[0], 0.02, { at: [e[1] + 0.04, e[2] + 0.05, e[3] + 0.18], col: '#ffffff', gloss: 1 });
      });
      [['lgF', 0.2], ['lgB', -0.22]].forEach(function (l) { [0.14, -0.14].forEach(function (z) {
        K.cap(l[0], 0.045, 0.14, { at: [l[1], -0.25, z], col: col }); K.sph(l[0], 0.05, { at: [l[1] + 0.03, -0.36, z], col: col }); K.sph(l[0], 0.05, { at: [l[1] - 0.03, -0.36, z], col: col }); }); });
      tb.forEach(function (n, i) { var r = 0.09 - i * 0.012, x0 = -0.38 - i * 0.12;
        K.tube(n, [[x0 + 0.02, -0.02, 0], [x0 - 0.07, -0.02, 0], [x0 - 0.14, -0.02, 0]], r, r - 0.012, { steps: 4, seg: [10], col: col });
        if (alt) K.torus(n, r, 0.012, { at: [x0 - 0.06, -0.02, 0], rot: [0, Math.PI / 2, 0], seg: [12, 4], col: mix(col, INK, 0.3) });
        else K.sph(n, r * 0.45, { at: [x0 - 0.07, r * 0.5, r * 0.6], col: mix(col, INK, 0.3) }); });
      var ch = K.build({ size: 1 }); var g = new T.Group(); g.add(ch); g.userData.ch = ch; g.userData.tris = K.tris; g.userData.st = { fly: 9, prev: 'idle', lt: 0 };
      return g;
    } catch (e) { try { return new W3.THREE.Group(); } catch (e2) { return null; } }
  }
  function pose(g, s) {
    try {
      var ch = g && g.userData && g.userData.ch, CL = window.CLAY; if (!ch || !CL || !s) return false;
      var P = function (n, o) { CL.pose(ch, n, o); }, t = s.t || 0, st = s.state || 'idle', S = g.userData.st, sp = s.speed == null ? (st === 'fly' ? 0.7 : 0) : s.speed;
      var dt = Math.max(0, Math.min(0.05, t - S.lt)) || 1 / 60; S.lt = t;
      if (st !== S.prev) { S.prev = st; S.since = t; } var age = t - (S.since || 0);
      var curl = st === 'fly' ? 0.15 : st === 'dead' ? 0.4 : 1;
      if (st === 'fly') { var e = 0.5 * Math.exp(-age * 3) + 0.15 * sp; P('body', { rot: [0, 0, 0.8 + (s.glow && age < 0.5 ? age / 0.5 * 6.283 : 0)], scl: [1 + e, 1 / (1 + e * 0.8), 1 / (1 + e * 0.8)], k: 300, z: 0.4 });
        P('lgF', { rot: [0, 0, 1.1] }); P('lgB', { rot: [0, 0, -1.1] }); P('jaw', { rot: [0, 0, -0.35], k: 200 }); }
      else if (st === 'swing') { var tg = s.tongue, a = tg ? Math.atan2(tg.y, Math.abs(tg.x) < 1e-4 ? 1e-4 : tg.x) * 0.55 : 0.5; var q = Math.exp(-age * 7) * Math.cos(age * 26) * 0.3;
        P('body', { rot: [0, 0, a], scl: [1 - q, 1 + q, 1 + q], k: 200, z: 0.4 }); P('lgF', { rot: [0, 0, 0.3 * Math.sin(t * 4)], k: 60, z: 0.2 }); P('lgB', { rot: [0, 0, -0.3 * Math.sin(t * 4 + 1)], k: 60, z: 0.2 }); P('jaw', { rot: [0, 0, 0] }); }
      else if (st === 'dead') { P('body', { rot: [0, 0, t * 7], scl: [1.1, 0.9, 1.1], k: 400, z: 0.5 }); P('jaw', { rot: [0, 0, -0.6] }); P('lgF', { rot: [0, 0, 1.4] }); P('lgB', { rot: [0, 0, -1.4] }); }
      else { var br = Math.sin(t * 3); P('body', { rot: [0, 0, 0.03 * Math.sin(t * 1.3)], scl: [1 - 0.015 * br, 1 + 0.03 * br, 1], k: 120, z: 0.6 }); P('lgF', { rot: [0, 0, 0] }); P('lgB', { rot: [0, 0, 0] }); P('jaw', { rot: [0, 0, 0] }); }
      for (var i = 0; i < 6; i++) P('t' + i, { rot: [0, 0, curl * (0.35 + 0.16 * i) + 0.08 * Math.sin(t * 3 - i * 0.6)], k: 140, z: 0.35 });
      // eyes: A tracks travel/tongue, B wanders; blink by squashing; dead = squint
      var bl = ((t + (g.id || 0) * 0.37) % 3.1) < 0.1 ? 0.12 : 1;
      var la = st === 'fly' ? 0.6 : s.tongue ? 0.5 : 0.2 * Math.sin(t * 0.7), wb = Math.floor(t * 1.1), wa = Math.sin(wb * 12.9898) * 1.2;
      P('eyA', { rot: [-la * 0.8, 0.3, 0], scl: [1, st === 'dead' ? 0.15 : bl, 1], k: 600, z: 0.6 });
      P('eyB', { rot: [-Math.sin(wa) * 0.7, Math.cos(wa) * 0.7, 0], scl: [1, st === 'dead' ? 0.15 : bl, 1], k: 400, z: 0.5 });
      P('head', { rot: [0, 0, st === 'swing' ? 0.2 : 0], k: 160, z: 0.4 });
      return false; // the game draws the tongue
    } catch (e) { return false; }
  }
  window.CHAM.build = build; window.CHAM.pose = pose;
})();
