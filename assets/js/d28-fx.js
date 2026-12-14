/* dragon28 header scene: a Chinese dragon chasing its flaming pearl over a golden-hour sea.
   Everything is drawn on one canvas, no image assets. */
(function () {
  var head = document.querySelector('#masthead, #masthead-no-image-header, #masthead-with-text, #masthead-with-pattern, #masthead-with-background-color');
  if (!head) return;
  head.classList.add('d28-head');
  /* full sea scene on the homepage and on photo-less mastheads; elsewhere the dragon flies over the page's own header photo */
  var full = /(^|\s)frontpage(\s|$)/.test(document.body.className) || head.id !== 'masthead';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var KEY = 'd28-fx-paused';
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  var paused = mq.matches ? saved() !== '0' : saved() === '1';

  /* typed slogan: types once, stops on the main slogan */
  var FINAL = 'Technology Research and Information';
  var phrases = ['Bio · Chemical · Computer · Nano · Mechatronic', FINAL];
  var box = document.createElement('p');
  box.className = 'd28-typed';
  box.setAttribute('aria-label', FINAL);
  var span = document.createElement('span');
  span.setAttribute('aria-hidden', 'true');
  box.appendChild(span);
  (head.querySelector('.small-12.columns') || head).appendChild(box);
  var pi = 0, ci = 0, del = false, done = false, timer = null;
  function finish() { done = true; span.textContent = FINAL; clearTimeout(timer); timer = null; measure(); setTimeout(function () { box.classList.add('done'); }, 2500); }
  function tick() {
    timer = null;
    if (paused || done) return;
    var p = phrases[pi];
    ci += del ? -1 : 1;
    span.textContent = p.slice(0, ci);
    var wait = del ? 30 : 70;
    if (!del && ci === p.length) {
      if (pi === phrases.length - 1) return finish();
      del = true; wait = 1600;
    } else if (del && ci === 0) { del = false; pi++; wait = 350; }
    timer = setTimeout(tick, wait);
  }

  /* ---------- scene ---------- */
  var c = document.createElement('canvas'), ctx = null;
  c.className = 'd28-canvas'; c.setAttribute('aria-hidden', 'true');
  try { ctx = c.getContext('2d'); } catch (e) {}
  var PI = Math.PI, TAU = PI * 2;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, hz = 0, sunX = 0, sunY = 0, sunR = 0, T = 0, last = 0, raf = 0, visible = true;
  var bg = null, glow = null, palms = [], clouds = [], gulls = [], waves = [], sandG = null;
  var mouse = { x: 0, y: 0, on: false };
  var seed = 28;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mk(w, h) { var k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w * dpr)); k.height = Math.max(1, Math.ceil(h * dpr)); var g = k.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { c: k, g: g, w: w, h: h }; }
  function sandY(x) { return H * (0.9 - 0.1 * Math.pow(clamp(x / W, 0, 1), 1.7)) + Math.sin(x / 90) * H * 0.004; }

  /* dragon state */
  var D = { x: 0, y: 0, a: 0, acc: 0, trail: [], face: 1, flip: 1, spf: 1 }, pearl = { x: 0, y: 0 };
  var bx = [], by = [], px = [], py = [], tx = [], ty = [], nx = [], ny = [], rr = [], sd = [];

  function buildStatic() {
    var i, g, gr, x;
    seed = 28;
    hz = Math.round(H * 0.6); sunR = H * 0.092; sunX = W * 0.76; sunY = hz - sunR * 0.5;
    bg = mk(W, H); g = bg.g;
    /* sky */
    gr = g.createLinearGradient(0, 0, 0, hz);
    gr.addColorStop(0, '#081a4a'); gr.addColorStop(0.35, '#16407e'); gr.addColorStop(0.63, '#3f7fae');
    gr.addColorStop(0.77, '#6fa0bd'); gr.addColorStop(0.91, '#e9c9a0'); gr.addColorStop(1, '#ffd58a');
    g.fillStyle = gr; g.fillRect(0, 0, W, hz + 1);
    /* darker away from the sun, so the logo and slogan stay readable */
    gr = g.createLinearGradient(0, 0, W * 0.6, 0);
    gr.addColorStop(0, 'rgba(6,16,52,.55)'); gr.addColorStop(1, 'rgba(6,16,52,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W * 0.6, hz + 1);
    /* sun glow + disc */
    g.globalCompositeOperation = 'lighter';
    gr = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, H * 1.05);
    gr.addColorStop(0, 'rgba(255,214,140,.8)'); gr.addColorStop(0.16, 'rgba(255,176,104,.38)');
    gr.addColorStop(0.45, 'rgba(250,140,110,.13)'); gr.addColorStop(1, 'rgba(250,140,110,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, hz + 1);
    g.globalCompositeOperation = 'source-over';
    gr = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
    gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.7, '#ffeeb0'); gr.addColorStop(1, '#ffd070');
    g.fillStyle = gr; g.beginPath(); g.arc(sunX, sunY, sunR, 0, TAU); g.fill();
    /* far headlands */
    function land(x0, x1, hh, col, ph) {
      g.fillStyle = col; g.beginPath(); g.moveTo(x0, hz + 1);
      for (x = x0; x <= x1; x += 4) {
        var u = (x - x0) / (x1 - x0), e = Math.pow(Math.sin(u * PI), 0.7);
        g.lineTo(x, hz - hh * e * (0.72 + 0.2 * Math.sin(u * 9 + ph) + 0.08 * Math.sin(u * 23 + ph * 2)));
      }
      g.lineTo(x1, hz + 1); g.closePath(); g.fill();
    }
    land(W * 0.1, W * 0.38, H * 0.035, '#5d86ad', 4.1);
    land(-W * 0.12, W * 0.24, H * 0.075, '#34588c', 1.3);
    land(W * 0.83, W * 1.2, H * 0.13, '#1b3567', 2.2);
    /* sea */
    gr = g.createLinearGradient(0, hz, 0, H);
    gr.addColorStop(0, '#96c2cd'); gr.addColorStop(0.08, '#4f9bbd'); gr.addColorStop(0.34, '#1c84a8');
    gr.addColorStop(0.7, '#12909c'); gr.addColorStop(1, '#35bfb4');
    g.fillStyle = gr; g.fillRect(0, hz, W, H - hz);
    g.globalCompositeOperation = 'lighter';
    gr = g.createRadialGradient(sunX, hz, 0, sunX, hz, H * 0.7);
    gr.addColorStop(0, 'rgba(255,200,130,.5)'); gr.addColorStop(0.5, 'rgba(255,170,120,.12)'); gr.addColorStop(1, 'rgba(255,170,120,0)');
    g.fillStyle = gr; g.fillRect(0, hz, W, H - hz);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(255,244,210,.5)'; g.fillRect(0, hz - 0.5, W, 1);

    /* pearl glow sprite */
    glow = mk(96, 96); g = glow.g;
    gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,244,200,.95)'); gr.addColorStop(0.25, 'rgba(255,196,96,.55)');
    gr.addColorStop(0.6, 'rgba(255,120,60,.16)'); gr.addColorStop(1, 'rgba(255,120,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96);

    /* clouds: soft flat-bottomed puffs, kept clear of the sprite edges */
    clouds = [];
    var nc = W < 640 ? 4 : 7;
    for (i = 0; i < nc; i++) {
      var cw = H * (0.5 + rnd() * 0.5), ch = cw * 0.24, k = mk(cw, ch), n = 5 + Math.floor(rnd() * 3), j, ey = ch * 0.66;
      g = k.g;
      try { g.filter = 'blur(' + Math.max(1, H * 0.006).toFixed(1) + 'px)'; } catch (e) {}
      gr = g.createLinearGradient(0, 0, 0, ch);
      gr.addColorStop(0, '#fff6e6'); gr.addColorStop(1, '#ffc7a6');
      g.fillStyle = gr; g.beginPath();
      for (j = 0; j < n; j++) {
        var u2 = (j + 0.5) / n, bump = Math.sin(u2 * PI);
        var ew = cw * (0.09 + 0.05 * bump), eh = ch * (0.16 + 0.34 * bump * (0.6 + rnd() * 0.4)), ex = cw * (0.17 + u2 * 0.66);
        g.moveTo(ex - ew, ey); g.ellipse(ex, ey, ew, eh, 0, PI, TAU); g.closePath();
      }
      g.moveTo(cw * 0.9, ey); g.ellipse(cw * 0.5, ey, cw * 0.4, ch * 0.07, 0, 0, TAU);
      g.fill();
      clouds.push({ s: k, x: rnd() * (W + cw) - cw, y: hz * (0.03 + (0.5 / nc) * i + rnd() * 0.04), v: H * (0.006 + rnd() * 0.012), a: 0.36 + rnd() * 0.24 });
    }

    /* gulls */
    gulls = [];
    for (i = 0; i < 3; i++) gulls.push({ x: rnd() * W, y: hz * (0.76 + rnd() * 0.14), v: H * (0.03 + rnd() * 0.02), s: H * (0.012 + rnd() * 0.008), p: rnd() * TAU });

    /* waves: y, amplitude, wavelength, speed, phase, colours, foam alpha */
    function wv(yf, af, len, sp, ph, c0, c1, foam) {
      var y0 = H * yf, gg = ctx.createLinearGradient(0, y0 - H * af, 0, y0 + H * 0.16);
      gg.addColorStop(0, c0); gg.addColorStop(1, c1);
      return { y: y0, a: H * af, l: len * Math.max(0.7, H / 440), s: sp, p: ph, g: gg, f: foam };
    }
    waves = [
      wv(0.632, 0.005, 70, 0.7, 0.0, 'rgba(98,162,194,.72)', 'rgba(30,130,166,0)', 0.25),
      wv(0.682, 0.008, 95, -0.55, 2.1, 'rgba(34,132,168,.88)', 'rgba(22,130,160,0)', 0.3),
      wv(0.775, 0.013, 130, 0.62, 4.0, '#168aa6', '#12909c', 0.5),
      wv(0.862, 0.016, 170, -0.5, 1.2, '#17a5ab', '#3cc8b8', 0.65)
    ];
    /* the sand fades into the page colour, so the beach carries on below the header */
    sandG = ctx.createLinearGradient(0, H * 0.79, 0, H);
    sandG.addColorStop(0, '#ecc88e'); sandG.addColorStop(0.55, '#f3dcb0'); sandG.addColorStop(1, '#fbf4e4');

    /* palm silhouettes */
    palms = [];
    function palm(baseX, hgt, lean, flen) {
      var pw = flen * 2.3 + Math.abs(lean) + 20, ph = hgt + flen * 0.8 + 12, k = mk(pw, ph); g = k.g;
      var ox = pw / 2 - lean / 2, oy = ph - 4, cx = ox + lean, cy = oy - hgt, n = 14, q;
      g.strokeStyle = '#0b1b38'; g.fillStyle = '#0b1b38'; g.lineCap = 'round';
      for (q = 0; q < n; q++) {
        var u0 = q / n, u1 = (q + 1) / n;
        var p0x = ox + lean * (u0 * u0), p0y = oy - hgt * u0, p1x = ox + lean * (u1 * u1), p1y = oy - hgt * u1;
        g.lineWidth = hgt * (0.055 - 0.028 * u0);
        g.beginPath(); g.moveTo(p0x, p0y); g.lineTo(p1x, p1y); g.stroke();
      }
      var angs = [-178, -152, -126, -100, -74, -50, -24, 4, 28, 160];
      for (q = 0; q < angs.length; q++) {
        var a = angs[q] * PI / 180 + (rnd() - 0.5) * 0.12, fl = flen * (0.8 + rnd() * 0.3);
        var txp = cx + Math.cos(a) * fl, typ = cy + Math.sin(a) * fl * 0.8 + fl * (0.32 + 0.22 * Math.abs(Math.cos(a)));
        var mx = cx + Math.cos(a) * fl * 0.55, my = cy + Math.sin(a) * fl * 0.62 - fl * 0.14;
        g.lineWidth = Math.max(1.2, flen * 0.03);
        g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my, txp, typ); g.stroke();
        g.lineWidth = Math.max(1, flen * 0.022); g.beginPath();
        for (var m = 1; m <= 16; m++) {
          var u = m / 17, iu = 1 - u;
          var rx = iu * iu * cx + 2 * iu * u * mx + u * u * txp, ry = iu * iu * cy + 2 * iu * u * my + u * u * typ;
          var dx = 2 * iu * (mx - cx) + 2 * u * (txp - mx), dy = 2 * iu * (my - cy) + 2 * u * (typ - my), dl = Math.sqrt(dx * dx + dy * dy) || 1;
          var ll = fl * 0.3 * Math.pow(Math.sin(u * PI), 0.55) + 2, sgn = dx >= 0 ? 1 : -1;
          g.moveTo(rx, ry); g.lineTo(rx - dx / dl * ll * 0.35 + (-dy / dl) * sgn * ll * 0.35, ry + ll * 0.95);
          g.moveTo(rx, ry); g.lineTo(rx + dx / dl * ll * 0.3 - (-dy / dl) * sgn * ll * 0.3, ry - ll * 0.28);
        }
        g.stroke();
      }
      g.beginPath(); g.arc(cx - flen * 0.05, cy + flen * 0.07, flen * 0.06, 0, TAU); g.arc(cx + flen * 0.06, cy + flen * 0.09, flen * 0.055, 0, TAU); g.fill();
      palms.push({ s: k, bx: baseX, by: sandY(baseX) + H * 0.075, ox: ox, oy: oy, p: rnd() * TAU });
    }
    var small = W < 640;
    palm(W * (small ? 0.93 : 0.945), H * (small ? 0.44 : 0.56), -H * (small ? 0.1 : 0.16), H * (small ? 0.17 : 0.22));
    palm(W * (small ? 0.99 : 0.978), H * (small ? 0.3 : 0.38), H * 0.05, H * (small ? 0.13 : 0.16));
  }

  /* ---------- dragon simulation ---------- */
  /* The dragon keeps to open sky and sea. TX is the title as laid out on the page (logo + slogan line), TB the same
     padded by the dragon's reach, Z the band the head may fly in, and Z.hx/hy the middle of the roomiest free area. */
  var TB = null, TX = null, Z = { x0: 0, x1: 0, y0: 0, y1: 0, px: 0, py: 0, hx: 0, hy: 0 };
  function inTB(x, y, k) { k = k || 0; return !!TB && x > TB.x0 + k && x < TB.x1 - k && y > TB.y0 + k && y < TB.y1 - k; }
  function blocked(x, y, k) { k = k || 0; return x < Z.x0 + k || x > Z.x1 - k || y < Z.y0 + k || y > Z.y1 - k || inTB(x, y, -k); }
  function noPearl(x, y) { var R = D.R; return x < R * 2 || x > Z.px || y < R * 2.5 || y > Z.py || inTB(x, y, R); }
  function bounds() {
    var wide = full && W >= 900;
    Z.x0 = W * 0.05; Z.x1 = W * (wide ? 0.77 : 0.95); Z.y0 = H * 0.2; Z.y1 = H * (full ? 0.76 : 0.93);
  }
  function textRect() {
    var hb = head.getBoundingClientRect(), els = head.querySelectorAll('#logo img, .masthead-title'), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i, r;
    function add(q, xs) {
      if (q.width < 2 || q.height < 2) return;
      if (xs) { x0 = Math.min(x0, q.left - hb.left); x1 = Math.max(x1, q.right - hb.left); }
      y0 = Math.min(y0, q.top - hb.top); y1 = Math.max(y1, q.bottom - hb.top);
    }
    for (i = 0; i < els.length; i++) add(els[i].getBoundingClientRect(), true);
    r = box.getBoundingClientRect(); add(r, false); add(span.getBoundingClientRect(), true);
    if (x1 < x0 && y1 > y0) { x0 = r.left - hb.left; x1 = r.right - hb.left; }
    TX = y1 > y0 ? { x0: x0, x1: x1, y0: y0, y1: y1 } : null;
  }
  function setLoop(q) {
    var i, n = q.length, dx, dy;
    Z.lp = q; Z.ll = []; Z.lt = 0;
    for (i = 0; i < n; i++) { dx = q[(i + 1) % n][0] - q[i][0]; dy = q[(i + 1) % n][1] - q[i][1]; Z.ll[i] = Math.sqrt(dx * dx + dy * dy); Z.lt += Z.ll[i]; }
  }
  function ring(x0, y0, x1, y1, m) {   /* leftwards along the bottom, back along the top */
    x0 += m; y0 += m; x1 -= m; y1 -= m;
    if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
    if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
    return [[x1, y1], [x0, y1], [x0, y0], [x1, y0]];
  }
  function measure() {
    if (!W || !D.R) return;
    var R = D.R, m = R * 3, mb = R * 5, big = 1e6, lm = D.pm + R * 0.1, need = 2 * D.rad + 2 * D.pm, i, d, bd = 0, best = -1, open, rg, wide = full && W >= 900;
    bounds(); textRect();
    Z.py = (full ? H * 0.78 : H - R) - R * 1.4;
    Z.hx = (Z.x0 + Z.x1) / 2; Z.hy = (Z.y0 + Z.y1) / 2;
    Z.px = full ? W * (wide ? 0.84 : 0.86) : W - R * 4;   /* the pearl stays out of the palms */
    TB = TX ? { x0: TX.x0 - m, x1: TX.x1 + m, y0: TX.y0 - m, y1: TX.y1 + mb } : null;
    if (TB) {
      /* a gap only counts as flyable if the dragon can turn round in it; otherwise it is part of the title */
      if (TB.x0 - Z.x0 < need + R * 3) TB.x0 = -big;
      if (TB.y0 - Z.y0 < need + R * 3) TB.y0 = -big;
      if (Z.x1 - TB.x1 < need + R * 3) TB.x1 = big;
      if (Z.y1 - TB.y1 < need - 1) TB.y1 = big;
      open = [TB.x1 < big / 2, TB.y1 < big / 2, TB.x0 > -big / 2, TB.y0 > -big / 2];   /* right of, under, left of, above the title */
      rg = [[Math.max(TB.x1, Z.x0), Z.y0, Z.x1, Z.y1], [Z.x0, Math.max(TB.y1, Z.y0), Z.x1, Z.y1], [Z.x0, Z.y0, Math.min(TB.x0, Z.x1), Z.y1], [Z.x0, Z.y0, Z.x1, Math.min(TB.y0, Z.y1)]];
      for (i = 0; i < 4; i++) { d = open[i] ? Math.min(rg[i][2] - rg[i][0], rg[i][3] - rg[i][1]) : 0; if (d > bd) { bd = d; best = i; } }
      if (best < 0) TB = null;   /* no room around the title: fly behind it */
    }
    var lx0 = Math.max(Z.x0, R * 10 - lm), lx1 = Math.min(Z.x1, Z.px - R * 6 + lm);
    if (lx1 - lx0 < need) { lx0 = Z.x0; lx1 = Z.x1; }
    if (!TB) { setLoop(ring(lx0, Z.y0, lx1, Z.y1, lm)); return; }
    Z.hx = (rg[best][0] + rg[best][2]) / 2; Z.hy = (rg[best][1] + rg[best][3]) / 2;
    if (open[0] && open[1]) {
      /* the circuit: left along the sea under the title, back along the title's underside, up into the sky beside it, and down again */
      var ux = Math.min(TB.x1 + lm * 3, Z.x1 - lm - 2 * D.rad);
      setLoop([[lx1 - lm, Z.y1 - lm], [lx0 + lm, Z.y1 - lm], [lx0 + lm, TB.y1 + lm], [ux, TB.y1 + lm], [ux, Z.y0 + lm], [lx1 - lm, Z.y0 + lm]]);
    } else setLoop(ring(Math.max(rg[best][0], lx0), rg[best][1], Math.min(rg[best][2], lx1), rg[best][3], lm));
  }
  /* move a point into the fly zone, and out of the title block by its nearest open side */
  function freePt(p) {
    var R = D.R * 2.2, d, e;
    p.x = clamp(p.x, Z.x0 + R, Z.x1 - R); p.y = clamp(p.y, Z.y0 + R, Z.y1 - R);
    if (inTB(p.x, p.y)) {
      d = 1e9;
      if (TB.y1 < Z.y1 - R) { d = TB.y1 - p.y; e = 0; }
      if (TB.x1 < Z.x1 - R && TB.x1 - p.x < d) { d = TB.x1 - p.x; e = 1; }
      if (TB.x0 > Z.x0 + R && p.x - TB.x0 < d) { d = p.x - TB.x0; e = 2; }
      if (TB.y0 > Z.y0 + R && p.y - TB.y0 < d) { d = p.y - TB.y0; e = 3; }
      var o = D.rad + D.pm + D.R;
      if (d < 1e9) {
        if (e === 0) p.y = Math.min((TB.y1 + Z.y1) / 2, TB.y1 + o); else if (e === 1) p.x = Math.min((TB.x1 + Z.x1) / 2, TB.x1 + o);
        else if (e === 2) p.x = Math.max((TB.x0 + Z.x0) / 2, TB.x0 - o); else p.y = Math.max((TB.y0 + Z.y0) / 2, TB.y0 - o);
      }
    }
    return p;
  }
  /* where the dragon is being led: the cursor while it is over the header, otherwise a point travelling round the
     circuit a little slower than the dragon can fly, so the dragon trails it without having to double back */
  function lure() {
    if (mouse.on) return freePt({ x: mouse.x, y: mouse.y });
    var q = Z.lp, n = q.length, s = (T * D.L * 0.16) % (Z.lt || 1), i = 0, f;
    while (i < n - 1 && s > Z.ll[i]) { s -= Z.ll[i]; i++; }
    f = Z.ll[i] ? s / Z.ll[i] : 0;
    return { x: q[i][0] + (q[(i + 1) % n][0] - q[i][0]) * f, y: q[i][1] + (q[(i + 1) % n][1] - q[i][1]) * f };
  }
  function wrap(a) { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; }
  /* fly the next stretch ahead of time: dir 0 steers at the goal, +1/-1 holds a full turn. Returns the free steps (max 16). */
  function probe(dir, gx, gy) {
    var a = D.a, x = D.x, y = D.y, st = D.R, mt = st / D.rad, n, dx, dy;
    for (n = 1; n <= 16; n++) {
      if (dir) a += dir * mt;
      else { dx = gx - x; dy = gy - y; if (dx * dx + dy * dy < st * st * 2.5) return 16; a += clamp(wrap(Math.atan2(dy, dx) - a), -mt, mt); }
      x += Math.cos(a) * st; y += Math.sin(a) * st;
      if (blocked(x, y, D.pm)) return n - 1;
    }
    return 16;
  }
  function step(dt) {
    T += dt;
    var tg = lure(), R = D.R, gx = tg.x, gy = tg.y, ex = gx - D.x, ey = gy - D.y, ca, sa;
    /* ease off when the lure is close */
    D.spf += (clamp(Math.sqrt(ex * ex + ey * ey) / (D.L * 0.3), 0.55, 1.1) - D.spf) * Math.min(1, dt * 2);
    var diff = wrap(Math.atan2(ey, ex) - D.a), mt = D.turn * D.spf * dt;
    if (blocked(D.x, D.y, D.pm)) {
      /* too near an edge: head back for open space; under the title that is the middle of the strip, straight ahead */
      var hx = Z.hx, hy = Z.hy;
      if (TB && TB.y1 < 1e5 && D.x < TB.x1 + R * 2 && D.y > TB.y1 - R * 3 && D.y < Z.y1 + R * 3) {
        hx = clamp(D.x + (Math.cos(D.a) >= 0 ? 1 : -1) * R * 8, Z.x0 + R * 5, Z.x1 - R * 5); hy = (TB.y1 + Z.y1) / 2;
      }
      diff = wrap(Math.atan2(hy - D.y, hx - D.x) - D.a); D.av = 0;
    }
    else {
      /* if the straight way to the lure would cross the title or leave the header, hold the turn that stays clear longest */
      D.avT -= dt;
      if (!(D.av && D.avT > 0 && probe(D.av) > 2)) {
        if (probe(0, gx, gy) >= 16) D.av = 0;
        else { var cl = probe(1), cr = probe(-1); D.av = cl === cr ? (D.av || (diff >= 0 ? 1 : -1)) : cl > cr ? 1 : -1; D.avT = 0.3; }
      }
    }
    D.a += (D.av ? D.av * mt : clamp(diff, -mt, mt)) + Math.sin(T * 3.1) * 0.9 * dt;
    var dist = D.sp * D.spf * dt; ca = Math.cos(D.a); sa = Math.sin(D.a);
    while (dist > 1e-6) {
      var s = Math.min(D.ds - D.acc, dist);
      D.x += ca * s; D.y += sa * s; D.acc += s; dist -= s;
      if (D.acc >= D.ds - 1e-6) { D.trail.unshift(D.x, D.y); D.acc = 0; }
    }
    if (D.trail.length > D.max * 2) D.trail.length = D.max * 2;
    if (Math.abs(ca) > 0.3) D.face = ca > 0 ? 1 : -1;
    D.flip += (D.face - D.flip) * Math.min(1, dt * 7);
    /* the pearl floats just out of reach ahead of the snout, leaning into the turn. Where a wall or the title is in the
       way it swings a little further round or comes a little closer, but it always stays in front of the dragon */
    D.as += wrap(D.a - D.as) * Math.min(1, dt * 4);
    var lean = D.av ? D.av * 0.8 : clamp(diff, -0.8, 0.8), sg = lean >= 0 ? 1 : -1;
    var gap = R * (10.8 + 0.5 * Math.sin(T * 2.1)), k = 1 - Math.exp(-dt * 9), qx = pearl.x, qy = pearl.y, g, n, pa, tx0, ty0, hit = false;
    /* candidates fan out from the preferred direction, first into the turn, always within a quarter turn of the snout */
    var base = D.a + clamp(wrap(D.as + lean - D.a), -1.5, 1.5);
    for (g = 0; g < 3 && !hit; g++) {
      for (n = 0; n < 17 && !hit; n++) {
        pa = base + (n <= 8 ? sg * n * 0.2 : -sg * (n - 8) * 0.2);
        if (Math.abs(wrap(pa - D.a)) > 1.52) continue;
        tx0 = D.x + Math.cos(pa) * gap * (1 - g * 0.14); ty0 = D.y + Math.sin(pa) * gap * (1 - g * 0.14);
        if (!noPearl(tx0, ty0)) { qx = tx0; qy = ty0 + Math.sin(T * 2.7) * R * 0.4; hit = true; }
      }
    }
    if (!hit) { qx = clamp(D.x + ca * gap * 0.72, R * 2, Z.px); qy = clamp(D.y + sa * gap * 0.72, R * 2.5, Math.max(Z.py, R * 3)); }
    /* the pearl keeps its own bearing and distance from the head and eases those toward the chosen spot, so it
       swings round the head, never through it, and never comes closer than the whiskers reach */
    var q0 = Math.atan2(qy - D.y, qx - D.x), qd = Math.sqrt((qx - D.x) * (qx - D.x) + (qy - D.y) * (qy - D.y));
    D.pa += wrap(q0 - D.pa) * k; D.pd = Math.max(R * 7.6, D.pd + (qd - D.pd) * k);
    pearl.x = clamp(D.x + Math.cos(D.pa) * D.pd, R * 2, Z.px); pearl.y = clamp(D.y + Math.sin(D.pa) * D.pd, R * 2.5, Math.max(Z.py, R * 3));
    var ox = pearl.x - D.x, oy = pearl.y - D.y, mn = R * 6.5;
    if (ox * ox + oy * oy < mn * mn) {
      var sx = Math.sqrt(Math.max(0, mn * mn - oy * oy)), dir = Math.abs(ca) > 0.2 ? (ca > 0 ? 1 : -1) : (ox >= 0 ? 1 : -1);
      pearl.x = clamp(D.x + dir * sx, R * 2, Z.px);
      if (Math.abs(pearl.x - D.x) < sx - 1) pearl.x = clamp(D.x - dir * sx, R * 2, Z.px);
    }
  }
  function samp(d, i) {
    var tr = D.trail, n = tr.length / 2;
    if (d <= D.acc) { var k = D.acc > 0 ? d / D.acc : 0; bx[i] = D.x + (tr[0] - D.x) * k; by[i] = D.y + (tr[1] - D.y) * k; return; }
    var u = (d - D.acc) / D.ds, j = Math.floor(u), f = u - j;
    if (j >= n - 1) { j = n - 2; f = 1; }
    bx[i] = tr[j * 2] + (tr[j * 2 + 2] - tr[j * 2]) * f; by[i] = tr[j * 2 + 1] + (tr[j * 2 + 3] - tr[j * 2 + 1]) * f;
  }
  function pose() {
    var N = D.N, i, f, dx, dy, l, R = D.R;
    for (i = 0; i < N; i++) samp(i * D.seg, i);
    for (i = 0; i < N; i++) {
      var a = i > 0 ? i - 1 : 0, b = i < N - 1 ? i + 1 : N - 1;
      dx = bx[a] - bx[b]; dy = by[a] - by[b]; l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l;
      f = i / (N - 1);
      var env = clamp(f / 0.16, 0, 1); env = env * env * (3 - 2 * env);
      var o = R * 2.3 * Math.sin(f * TAU * 2.1 - T * 2.6) * env;
      px[i] = bx[i] - dy * o; py[i] = by[i] + dx * o;
      rr[i] = R * (f < 0.12 ? 0.8 + 0.2 * (f / 0.12) : f < 0.5 ? 1 : 1 - 0.9 * Math.pow((f - 0.5) / 0.5, 1.2));
    }
    for (i = 0; i < N; i++) {
      var a2 = i > 0 ? i - 1 : 0, b2 = i < N - 1 ? i + 1 : N - 1;
      dx = px[a2] - px[b2]; dy = py[a2] - py[b2]; l = Math.sqrt(dx * dx + dy * dy) || 1;
      tx[i] = dx / l; ty[i] = dy / l; nx[i] = -ty[i]; ny[i] = tx[i];
      sd[i] = clamp(tx[i] * 3, -1, 1);
    }
    tx[0] = Math.cos(D.a); ty[0] = Math.sin(D.a); nx[0] = -ty[0]; ny[0] = tx[0];
  }
  function resetDragon() {
    var L = Math.min(W * 0.8, H * 1.5), i, j, ok, on = mouse.on;
    /* sized so the dragon can turn round in the strip between the title and the surf */
    bounds(); textRect();
    if (TX && Z.y1 - TX.y1 > 0) L = Math.min(L, (Z.y1 - TX.y1) / 0.3, (Z.y1 - TX.y1 - 57) / 0.135);
    L = Math.max(230, L);
    D.L = L; D.R = Math.max(7.5, L / 46); D.N = Math.round(L / 9); D.seg = L / (D.N - 1);
    D.ds = 3; D.max = Math.ceil(L / 3) + 8; D.sp = L * 0.26; D.turn = 4.2; D.rad = D.sp / D.turn; D.pm = D.R * 1.2; D.spf = 1; D.av = 0; D.avT = 0;
    D.LA = Math.round(D.N * 0.2); D.LB = Math.round(D.N * 0.5);
    measure();
    D.x = Z.lp[0][0]; D.y = Z.lp[0][1]; D.a = Math.atan2(Z.lp[1][1] - D.y, Z.lp[1][0] - D.x); D.acc = 0; D.face = Math.cos(D.a) >= 0 ? 1 : -1; D.flip = D.face; D.trail = [];
    for (i = 0; i < D.max; i++) D.trail.push(D.x - Math.cos(D.a) * (i + 1) * D.ds, D.y - Math.sin(D.a) * (i + 1) * D.ds);
    T = 0; mouse.on = false; D.as = D.a; D.pa = D.a; D.pd = D.R * 9; pearl = { x: D.x + Math.cos(D.a) * D.R * 9, y: D.y + Math.sin(D.a) * D.R * 9 };
    /* pre-run so the first (and the paused) frame is a composed pose: facing right, pearl ahead, clear of the title */
    for (i = 0; i < 6000; i++) {
      step(1 / 60);
      if (i > 500 && i % 12 === 0 && Math.cos(D.a) > 0.5 && !blocked(D.x, D.y) && pearl.x > D.x + D.R * 5 && !noPearl(pearl.x, pearl.y)) {
        pose(); ok = true;
        for (j = 0; j < D.N; j += 3) {
          if (px[j] < W * 0.03 || px[j] > Math.min(W * 0.92, Z.x1 + D.R * 4) || py[j] < H * 0.1 || py[j] > H * 0.8 || inTB(px[j], py[j], D.R * 2)) { ok = false; break; }
        }
        if (ok) break;
      }
    }
    mouse.on = on;
  }

  /* ---------- drawing ---------- */
  var RED = '#d3232f', RED_D = '#8f1622', INK = '#4a0810', GOLD = '#ffd166', GOLD_D = '#c8891c', FLAME = '#ff8a3d';
  function leaf(g, x, y, ang, len, wid, bend) {
    var c0 = Math.cos(ang), s0 = Math.sin(ang), qx = -s0, qy = c0;
    var ex = x + c0 * len + qx * bend, ey = y + s0 * len + qy * bend, mx = x + c0 * len * 0.5, my = y + s0 * len * 0.5;
    g.moveTo(x + qx * wid * 0.5, y + qy * wid * 0.5);
    g.quadraticCurveTo(mx + qx * (wid * 0.8 + bend * 0.3), my + qy * (wid * 0.8 + bend * 0.3), ex, ey);
    g.quadraticCurveTo(mx + qx * (-wid * 0.55 + bend * 0.6), my + qy * (-wid * 0.55 + bend * 0.6), x - qx * wid * 0.5, y - qy * wid * 0.5);
    g.closePath();
  }
  function wavePath(w, close) {
    var x, y; ctx.beginPath();
    if (close) ctx.moveTo(0, H);
    for (x = 0; x <= W + 8; x += 8) {
      y = w.y + Math.sin(x / w.l + T * w.s + w.p) * w.a + Math.sin(x / (w.l * 0.37) - T * w.s * 1.7 + w.p * 2) * w.a * 0.35;
      if (!close && x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    if (close) { ctx.lineTo(W, H); ctx.closePath(); }
  }
  function drawWave(w) {
    wavePath(w, true); ctx.fillStyle = w.g; ctx.fill();
    wavePath(w, false); ctx.strokeStyle = 'rgba(236,255,250,' + w.f + ')'; ctx.lineWidth = Math.max(1, H * 0.0035); ctx.stroke();
  }
  function shimmer(y0, y1, al) {
    var n = 9, k;
    for (k = 0; k < n; k++) {
      var u = (k + 0.5) / n, y = y0 + (y1 - y0) * u, d = (y - hz) / (H - hz);
      var hw = sunR * (0.45 + d * 2.6) * (0.55 + 0.45 * Math.sin(T * 2.2 + y * 0.31));
      var ox = Math.sin(T * 1.3 + y * 0.47) * sunR * 0.3;
      ctx.fillStyle = 'rgba(255,228,160,' + (al * (1 - d * 0.6)).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(sunX + ox, y, Math.max(2, hw), Math.max(1, H * 0.004), 0, 0, TAU); ctx.fill();
    }
  }
  function leg(i, far) {
    var R = D.R, sg = sd[i] >= 0 ? 1 : -1, Bx = nx[i] * sg, By = ny[i] * sg, Fx = tx[i], Fy = ty[i];
    var ph = T * 2.4 + i * 0.7 + (far ? PI : 0), a1 = 0.55 + 0.4 * Math.sin(ph), a2 = 0.5 + 0.35 * Math.sin(ph + 1.2);
    var ax = px[i] + Bx * rr[i] * (far ? 0.2 : 0.5) + Fx * (far ? R * 2.2 : 0), ay = py[i] + By * rr[i] * (far ? 0.2 : 0.5) + Fy * (far ? R * 2.2 : 0);
    var d1x = Bx * Math.cos(a1) - Fx * Math.sin(a1), d1y = By * Math.cos(a1) - Fy * Math.sin(a1);
    var d2x = Bx * Math.cos(a2) + Fx * Math.sin(a2), d2y = By * Math.cos(a2) + Fy * Math.sin(a2);
    var kx = ax + d1x * R * 2.3, ky = ay + d1y * R * 2.3, fx = kx + d2x * R * 1.9, fy = ky + d2y * R * 1.9, q;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); leaf(ctx, kx, ky, Math.atan2(-Fy, -Fx) + 0.3 * sg, R * 1.5, R * 0.5, R * 0.2 * Math.sin(ph));
    ctx.fillStyle = far ? GOLD_D : FLAME; ctx.fill();
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy);
    ctx.strokeStyle = INK; ctx.lineWidth = R * 1.05; ctx.stroke();
    ctx.strokeStyle = far ? RED_D : RED; ctx.lineWidth = R * 0.75; ctx.stroke();
    var fa = Math.atan2(d2y, d2x);
    ctx.beginPath();
    for (q = -1; q <= 1; q++) {
      var ca = fa + q * 0.62 + 0.25 * sg;
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + Math.cos(ca) * R * 0.7, fy + Math.sin(ca) * R * 0.7, fx + Math.cos(ca - 0.5 * sg) * R * 1.05, fy + Math.sin(ca - 0.5 * sg) * R * 1.05);
    }
    ctx.strokeStyle = far ? GOLD_D : GOLD; ctx.lineWidth = Math.max(1.2, R * 0.2); ctx.stroke();
  }
  function drawHead() {
    var R = D.R, hu = R * 1.75, fl = D.flip, jaw = 0.17 + 0.11 * Math.sin(T * 1.4), q, w;
    if (Math.abs(fl) < 0.25) fl = fl < 0 ? -0.25 : 0.25;
    ctx.save();
    ctx.translate(px[0], py[0]); ctx.rotate(D.a); ctx.scale(hu, hu * fl);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function antler(col, lw) {
      ctx.beginPath();
      ctx.moveTo(0.45, -0.95); ctx.quadraticCurveTo(0.15, -2.15, -1.95, -2.55);
      ctx.moveTo(-0.18, -1.92); ctx.quadraticCurveTo(-0.3, -2.6, 0.2, -3.05);
      ctx.moveTo(-0.95, -2.33); ctx.quadraticCurveTo(-1.5, -1.9, -2.35, -1.75);
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
    }
    /* far antler */
    ctx.save(); ctx.translate(0.32, 0.1); antler(INK, 0.34); antler(GOLD_D, 0.19); ctx.restore();
    /* mane, behind the skull */
    for (q = 0; q < 7; q++) {
      w = Math.sin(T * 3.1 + q * 1.3);
      ctx.beginPath();
      leaf(ctx, 0.35 - q * 0.17, -0.85 + q * 0.25, PI + 0.5 - q * 0.17 + w * 0.09, 2.5 - Math.abs(q - 3) * 0.22, 0.6, 0.35 * w);
      ctx.fillStyle = q % 2 ? GOLD : FLAME; ctx.fill();
    }
    /* mouth interior */
    var jc = Math.cos(jaw), js = Math.sin(jaw), jx = 0.9 + 2.15 * jc - 0.2 * js, jy = 0.15 + 2.15 * js + 0.2 * jc;
    ctx.beginPath(); ctx.moveTo(0.75, 0.1); ctx.lineTo(3.25, 0.0); ctx.lineTo(jx, jy); ctx.closePath();
    ctx.fillStyle = '#3a060c'; ctx.fill();
    /* lower jaw + beard */
    ctx.save(); ctx.translate(0.9, 0.15); ctx.rotate(jaw); ctx.translate(-0.9, -0.15);
    for (q = 0; q < 3; q++) {
      w = Math.sin(T * 2.6 + q * 1.7);
      ctx.beginPath(); leaf(ctx, 1.75 - q * 0.5, 0.62, PI * 0.72 + w * 0.12, 1.5 - q * 0.15, 0.4, 0.3 * w);
      ctx.fillStyle = q % 2 ? FLAME : GOLD; ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(0.5, 0.08); ctx.lineTo(3.0, 0.2); ctx.quadraticCurveTo(3.3, 0.4, 2.9, 0.56);
    ctx.quadraticCurveTo(1.8, 0.78, 0.9, 0.74); ctx.quadraticCurveTo(0.2, 0.72, -0.4, 0.5); ctx.closePath();
    ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.085; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2.82, 0.2); ctx.lineTo(2.7, -0.12); ctx.lineTo(2.56, 0.19);
    ctx.moveTo(2.2, 0.17); ctx.lineTo(2.1, -0.05); ctx.lineTo(1.98, 0.16);
    ctx.fillStyle = '#fff8e6'; ctx.fill();
    ctx.restore();
    /* skull + upper jaw */
    ctx.beginPath();
    ctx.moveTo(-0.75, -0.6);
    ctx.quadraticCurveTo(-0.2, -1.18, 0.75, -1.08);
    ctx.quadraticCurveTo(1.35, -0.98, 1.75, -0.62);
    ctx.quadraticCurveTo(2.4, -0.5, 2.85, -0.74);
    ctx.quadraticCurveTo(3.5, -0.92, 3.6, -0.42);
    ctx.quadraticCurveTo(3.66, -0.04, 3.25, 0.02);
    ctx.lineTo(0.95, 0.13);
    ctx.quadraticCurveTo(0.2, 0.52, -0.75, 0.6);
    ctx.closePath();
    ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.085; ctx.stroke();
    /* snout ridge highlight, gold upper lip, nostril */
    ctx.beginPath(); ctx.moveTo(1.8, -0.5); ctx.quadraticCurveTo(2.5, -0.38, 2.9, -0.6); ctx.quadraticCurveTo(3.25, -0.72, 3.4, -0.5);
    ctx.strokeStyle = 'rgba(255,150,130,.75)'; ctx.lineWidth = 0.1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3.3, 0.0); ctx.lineTo(1.0, 0.11); ctx.strokeStyle = GOLD; ctx.lineWidth = 0.1; ctx.stroke();
    ctx.beginPath(); ctx.arc(3.28, -0.5, 0.11, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    /* fangs */
    ctx.beginPath(); ctx.moveTo(3.08, 0.0); ctx.lineTo(2.96, 0.36); ctx.lineTo(2.8, 0.02);
    ctx.moveTo(2.5, 0.04); ctx.lineTo(2.4, 0.28); ctx.lineTo(2.26, 0.05);
    ctx.moveTo(1.9, 0.07); ctx.lineTo(1.82, 0.25); ctx.lineTo(1.7, 0.08);
    ctx.fillStyle = '#fff8e6'; ctx.fill();
    /* cheek fins */
    for (q = 0; q < 3; q++) {
      w = Math.sin(T * 2.9 + q * 2.1);
      ctx.beginPath(); leaf(ctx, 0.55 - q * 0.1, -0.1 + q * 0.2, PI - 0.25 - q * 0.3 + w * 0.08, 1.9 - q * 0.2, 0.5, 0.3 * w);
      ctx.fillStyle = q % 2 ? FLAME : GOLD; ctx.fill(); ctx.strokeStyle = 'rgba(74,8,16,.5)'; ctx.lineWidth = 0.05; ctx.stroke();
    }
    /* eye + brow */
    ctx.beginPath(); ctx.ellipse(1.45, -0.56, 0.27, 0.2, -0.15, 0, TAU); ctx.fillStyle = '#fff3c4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.06; ctx.stroke();
    ctx.beginPath(); ctx.arc(1.53, -0.55, 0.11, 0, TAU); ctx.fillStyle = '#14040a'; ctx.fill();
    ctx.beginPath(); leaf(ctx, 1.95, -0.62, PI + 0.3, 1.7, 0.36, -0.12); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05; ctx.stroke();
    /* near antler */
    antler(INK, 0.36); antler(GOLD, 0.2);
    /* whiskers */
    var w1 = Math.sin(T * 2.3), w2 = Math.sin(T * 2.3 + 1.4);
    ctx.beginPath();
    ctx.moveTo(3.4, -0.3); ctx.bezierCurveTo(4.7, -1.0, 4.2 + w1 * 0.3, -2.3, 2.4 + w1 * 0.6, -2.5 + w2 * 0.35);
    ctx.moveTo(3.35, -0.05); ctx.bezierCurveTo(4.6, 0.5, 3.9 + w2 * 0.3, 1.9, 2.1 + w2 * 0.6, 2.0 + w1 * 0.35);
    ctx.strokeStyle = INK; ctx.lineWidth = 0.2; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 0.11; ctx.stroke();
    ctx.restore();
  }
  function drawDragon() {
    var N = D.N, R = D.R, i, q, s;
    pose();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    leg(D.LA, true); leg(D.LB, true);
    /* tail tuft */
    var ta = Math.atan2(-ty[N - 1], -tx[N - 1]);
    for (q = 0; q < 5; q++) {
      var tw = Math.sin(T * 3.3 + q * 1.1);
      ctx.beginPath(); leaf(ctx, px[N - 2], py[N - 2], ta + (q - 2) * 0.3 + tw * 0.1, R * (3.6 - Math.abs(q - 2) * 0.55), R * 0.85, R * 0.5 * tw);
      ctx.fillStyle = q % 2 ? GOLD : FLAME; ctx.fill();
    }
    /* dorsal spines */
    ctx.beginPath();
    for (i = 2; i < N - 3; i += 2) {
      s = sd[i]; var m = Math.min(1, Math.abs(s) * 1.6); if (m < 0.15) continue;
      var bs = s >= 0 ? -1 : 1, h = R * 1.0 * m * clamp(rr[i] / R, 0.3, 1);
      ctx.moveTo(px[i - 1] + nx[i - 1] * bs * rr[i - 1] * 0.8, py[i - 1] + ny[i - 1] * bs * rr[i - 1] * 0.8);
      ctx.lineTo(px[i] + nx[i] * bs * (rr[i] + h) - tx[i] * h * 0.9, py[i] + ny[i] * bs * (rr[i] + h) - ty[i] * h * 0.9);
      ctx.lineTo(px[i + 1] + nx[i + 1] * bs * rr[i + 1] * 0.8, py[i + 1] + ny[i + 1] * bs * rr[i + 1] * 0.8);
      ctx.closePath();
    }
    ctx.fillStyle = '#ffab2e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    /* body */
    ctx.beginPath(); ctx.moveTo(px[0] + nx[0] * rr[0], py[0] + ny[0] * rr[0]);
    for (i = 1; i < N; i++) ctx.lineTo(px[i] + nx[i] * rr[i], py[i] + ny[i] * rr[i]);
    for (i = N - 1; i >= 0; i--) ctx.lineTo(px[i] - nx[i] * rr[i], py[i] - ny[i] * rr[i]);
    ctx.closePath();
    ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, R * 0.14); ctx.stroke();
    /* back highlight */
    ctx.beginPath();
    for (i = 1; i < N - 4; i++) { var hl = -sd[i] * 0.5 * rr[i]; if (i === 1) ctx.moveTo(px[i] + nx[i] * hl, py[i] + ny[i] * hl); else ctx.lineTo(px[i] + nx[i] * hl, py[i] + ny[i] * hl); }
    ctx.strokeStyle = 'rgba(255,128,110,.4)'; ctx.lineWidth = R * 0.42; ctx.stroke();
    /* belly band */
    ctx.beginPath();
    for (i = 1; i < N - 2; i++) { var la = clamp(sd[i] * 0.62 - 0.36, -0.93, 0.93) * rr[i]; if (i === 1) ctx.moveTo(px[i] + nx[i] * la, py[i] + ny[i] * la); else ctx.lineTo(px[i] + nx[i] * la, py[i] + ny[i] * la); }
    for (i = N - 3; i >= 1; i--) { var lb = clamp(sd[i] * 0.62 + 0.36, -0.93, 0.93) * rr[i]; ctx.lineTo(px[i] + nx[i] * lb, py[i] + ny[i] * lb); }
    ctx.closePath(); ctx.fillStyle = '#f8d277'; ctx.fill();
    ctx.beginPath();
    for (i = 2; i < N - 3; i += 2) {
      var l1 = clamp(sd[i] * 0.62 - 0.36, -0.93, 0.93) * rr[i], l2 = clamp(sd[i] * 0.62 + 0.36, -0.93, 0.93) * rr[i];
      ctx.moveTo(px[i] + nx[i] * l1, py[i] + ny[i] * l1); ctx.lineTo(px[i] + nx[i] * l2, py[i] + ny[i] * l2);
    }
    ctx.strokeStyle = 'rgba(176,112,20,.75)'; ctx.lineWidth = 1; ctx.stroke();
    /* scales */
    ctx.beginPath();
    for (i = 2; i < N - 5; i++) {
      s = sd[i];
      var lat = clamp(-s * 0.42 + (i % 2 ? 0.27 : -0.27), -0.72, 0.72), lo = s * 0.62 - 0.36, hi = s * 0.62 + 0.36;
      if (lat > lo - 0.1 && lat < hi + 0.1) continue;
      var cx = px[i] + nx[i] * lat * rr[i], cy = py[i] + ny[i] * lat * rr[i], th = Math.atan2(ty[i], tx[i]) + PI, ra = rr[i] * 0.44;
      ctx.moveTo(cx + Math.cos(th - 1.15) * ra, cy + Math.sin(th - 1.15) * ra); ctx.arc(cx, cy, ra, th - 1.15, th + 1.15);
    }
    ctx.strokeStyle = 'rgba(70,6,16,.55)'; ctx.lineWidth = Math.max(1.6, R * 0.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,206,112,.85)'; ctx.lineWidth = Math.max(1, R * 0.09); ctx.stroke();
    leg(D.LA, false); leg(D.LB, false);
    drawHead();
  }
  function drawPearl() {
    var R = D.R, r = R * 1.3, q, gs = R * (13 + Math.sin(T * 3) * 1.2), gr;
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(glow.c, pearl.x - gs / 2, pearl.y - gs / 2, gs, gs);
    ctx.globalCompositeOperation = 'source-over';
    /* a warm halo that still shows against the bright horizon */
    gr = ctx.createRadialGradient(pearl.x, pearl.y, r * 0.9, pearl.x, pearl.y, r * 2.3);
    gr.addColorStop(0, 'rgba(255,170,70,.55)'); gr.addColorStop(1, 'rgba(255,120,50,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(pearl.x, pearl.y, r * 2.3, 0, TAU); ctx.fill();
    /* flame tongues streaming up and away from the dragon */
    var back = Math.atan2(pearl.y - D.y, pearl.x - D.x), up = -PI / 2;
    var fa = Math.atan2(Math.sin(back) * 0.6 + Math.sin(up), Math.cos(back) * 0.6 + Math.cos(up));
    for (q = 0; q < 7; q++) {
      var a = fa + (q - 3) * 0.42 + Math.sin(T * 4 + q * 1.9) * 0.14, fl = r * (2.5 - Math.abs(q - 3) * 0.42);
      ctx.beginPath(); leaf(ctx, pearl.x + Math.cos(a) * r * 0.55, pearl.y + Math.sin(a) * r * 0.55, a - 0.18, fl, r * 0.68, r * 0.45 * Math.sin(T * 5 + q));
      ctx.fillStyle = q % 2 ? 'rgba(255,208,96,.95)' : 'rgba(255,112,48,.92)'; ctx.fill();
      ctx.strokeStyle = 'rgba(150,40,10,.45)'; ctx.lineWidth = 1; ctx.stroke();
    }
    gr = ctx.createRadialGradient(pearl.x - r * 0.34, pearl.y - r * 0.38, r * 0.05, pearl.x, pearl.y, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#fffbe8'); gr.addColorStop(0.68, '#ffe08e'); gr.addColorStop(1, '#e58a22');
    ctx.beginPath(); ctx.arc(pearl.x, pearl.y, r, 0, TAU); ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, R * 0.13); ctx.stroke();
    /* rim light below, specular spot above */
    ctx.beginPath(); ctx.arc(pearl.x, pearl.y, r * 0.78, 0.5, 1.9);
    ctx.strokeStyle = 'rgba(255,248,214,.55)'; ctx.lineWidth = Math.max(1, R * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(pearl.x - r * 0.36, pearl.y - r * 0.4, r * 0.24, r * 0.14, -0.6, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
  }
  function edge(xx, off) { return sandY(xx) + H * (0.006 + 0.04 * (0.5 + 0.5 * Math.sin(T * 0.8 - xx / W * 1.6 + off))) + Math.sin(xx / 46 + T * 1.2 + off) * H * 0.0045; }
  function draw() {
    var i, k, x;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (!full) { ctx.clearRect(0, 0, W, H); drawDragon(); drawPearl(); return; }
    ctx.drawImage(bg.c, 0, 0, W, H);
    for (i = 0; i < clouds.length; i++) {
      k = clouds[i]; var span = W + k.s.w, cxp = ((k.x + T * k.v) % span + span) % span - k.s.w;
      ctx.globalAlpha = k.a; ctx.drawImage(k.s.c, cxp, k.y, k.s.w, k.s.h);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(12,26,60,.8)'; ctx.lineWidth = Math.max(1.1, H * 0.004); ctx.lineCap = 'round'; ctx.beginPath();
    for (i = 0; i < gulls.length; i++) {
      k = gulls[i]; var gx = ((k.x + T * k.v) % (W + 80) + W + 80) % (W + 80) - 40, gy = k.y + Math.sin(T * 0.5 + k.p) * H * 0.02, fp = Math.sin(T * 5 + k.p) * k.s * 0.45;
      ctx.moveTo(gx - k.s, gy - fp); ctx.quadraticCurveTo(gx - k.s * 0.45, gy - k.s * 0.4 - fp * 0.4, gx, gy);
      ctx.quadraticCurveTo(gx + k.s * 0.45, gy - k.s * 0.4 - fp * 0.4, gx + k.s, gy - fp);
    }
    ctx.stroke();
    drawWave(waves[0]); drawWave(waves[1]);
    shimmer(hz + H * 0.012, waves[2].y - H * 0.012, 0.62);
    drawWave(waves[2]);
    shimmer(waves[2].y + H * 0.02, waves[3].y, 0.3);
    drawDragon();
    drawPearl();
    drawWave(waves[3]);
    /* sand, wet sand, surf lapping on it */
    ctx.beginPath(); ctx.moveTo(0, H);
    for (x = 0; x <= W + 8; x += 8) ctx.lineTo(x, sandY(x));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = sandG; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, sandY(0));
    for (x = 0; x <= W + 8; x += 8) ctx.lineTo(x, sandY(x));
    for (x = W + 8; x >= 0; x -= 8) ctx.lineTo(x, sandY(x) + H * 0.058);
    ctx.closePath(); ctx.fillStyle = 'rgba(122,84,70,.3)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, sandY(0) - H * 0.03);
    for (x = 0; x <= W + 8; x += 8) ctx.lineTo(x, sandY(x) - H * 0.03);
    for (x = W + 8; x >= 0; x -= 8) ctx.lineTo(x, edge(x, 0));
    ctx.closePath(); ctx.fillStyle = 'rgba(96,214,202,.6)'; ctx.fill();
    ctx.beginPath();
    for (x = 0; x <= W + 8; x += 8) { if (x === 0) ctx.moveTo(x, edge(x, 0)); else ctx.lineTo(x, edge(x, 0)); }
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = Math.max(1.6, H * 0.0075); ctx.stroke();
    ctx.beginPath();
    for (x = 0; x <= W + 8; x += 8) { var ey = edge(x, -0.9) - H * 0.012; if (x === 0) ctx.moveTo(x, ey); else ctx.lineTo(x, ey); }
    ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = Math.max(1, H * 0.004); ctx.stroke();
    /* palms */
    for (i = 0; i < palms.length; i++) {
      k = palms[i];
      ctx.save(); ctx.translate(k.bx, k.by); ctx.rotate(Math.sin(T * 0.7 + k.p) * 0.014);
      ctx.drawImage(k.s.c, -k.ox, -k.oy, k.s.w, k.s.h); ctx.restore();
    }
  }
  function resize() {
    var w = head.clientWidth, h = head.clientHeight;
    if (!w || !h || (w === W && h === H)) return false;
    W = w; H = h;
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStatic(); resetDragon();
    return true;
  }
  function frame(ts) {
    raf = 0;
    if (paused || !visible || document.hidden || !W) { last = 0; return; }
    var dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
    step(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function startLoop() { if (ctx && W && !raf && !paused && visible && !document.hidden && window.requestAnimationFrame) { last = 0; raf = requestAnimationFrame(frame); } }
  if (ctx) {
    head.insertBefore(c, head.firstChild);
    resize();
    if (W) draw();
    var onSize = function () { if (resize()) { draw(); startLoop(); } else measure(); };
    window.addEventListener('load', function () { measure(); if (paused && W) { resetDragon(); draw(); } });
    window.addEventListener('resize', onSize);
    /* the header can change size without a window resize (fonts, logo image, orientation) */
    if ('ResizeObserver' in window) new ResizeObserver(onSize).observe(head);
    var point = function (cx, cy) { var b = head.getBoundingClientRect(); mouse.x = cx - b.left; mouse.y = cy - b.top; mouse.on = true; };
    head.addEventListener('mousemove', function (e) { point(e.clientX, e.clientY); });
    head.addEventListener('mouseleave', function () { mouse.on = false; });
    head.addEventListener('touchmove', function (e) { if (e.touches[0]) point(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    head.addEventListener('touchend', function () { mouse.on = false; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; startLoop(); }).observe(head);
    document.addEventListener('visibilitychange', startLoop);
  }

  /* pause button */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'd28-pause';
  head.appendChild(btn);
  function apply() {
    root.classList.toggle('d28-paused', paused);
    btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    btn.textContent = paused ? '\u25B6 Resume animations' : '\u275A\u275A Pause animations';
    if (paused) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (!done) finish();
      if (ctx && W) draw();
    } else { startLoop(); }
  }
  btn.addEventListener('click', function () { paused = !paused; save(paused); apply(); });
  if (mq.addEventListener) mq.addEventListener('change', function (e) { if (e.matches && !paused) { paused = true; apply(); } });
  apply();
  if (!paused) timer = setTimeout(tick, 400);
})();
