// The picture. Everything is drawn on one canvas, many times a second, from plain shapes.
//
// Units: `u` is one hundredth of the picture's height, and x is measured from the middle, so a scene that fits
// a phone also fits a wide screen; the wide screen just sees more at the sides.
// Colour: T('#hex') takes a colour from the paintbox and puts it in the light of the hour. Things that shine
// (lamps, candles, the sun) use their colour as it is.

const Art = (() => {
  let cv, g, W = 0, H = 0, u = 1, cx = 0, t = 0, now = {}, was = null, fade = 1, hour = 5.2, hourTo = 5.2, storm = 0, still = false, hint = -1, lampOn = 0, pal, running = false, last = 0;
  const TAU = Math.PI * 2, mixN = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ── Colour ──
  const rgbOf = {}; const rgb = (h) => (rgbOf[h] ||= [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const css = (c, a = 1) => (a >= 1 ? `rgb(${c.map(Math.round).join()})` : `rgba(${c.map(Math.round).join()},${a})`);
  const mix = (a, b, k) => a.map((v, i) => mixN(v, b[i], k));
  // The sky through one long day: top, middle, low, sea far, sea near, light on things, how strong that light is, stars
  const DAY = [
    [4.6, '#0B1130', '#18204A', '#343B66', '#1B2446', '#0D1430', '#1A2350', 0.62, 1],
    [5.6, '#1D2B5E', '#6C4F7E', '#E08E78', '#4B4872', '#1C2850', '#4A3F72', 0.42, 0.35],
    [6.8, '#3E7DB5', '#A9C3CF', '#FBD9A6', '#7FA9B8', '#2F6484', '#F2B98A', 0.16, 0],
    [9.5, '#2F86C6', '#86C3DF', '#E6F0E2', '#6FB2C8', '#256E93', '#FFFFFF', 0.02, 0],
    [13, '#2B7FBF', '#7FBEDC', '#E3EEDD', '#6BAFC6', '#22698F', '#FFFFFF', 0.02, 0],
    [15.6, '#3B83B4', '#A5C5C6', '#F8E2AE', '#7FB0B4', '#2B6683', '#FFE0A8', 0.10, 0],
    [17.6, '#41608F', '#D28F68', '#FFC46B', '#B98A6C', '#3C4F6E', '#FF9F5A', 0.24, 0],
    [19.2, '#2E2F66', '#A34D69', '#FF8E55', '#8A4A62', '#2A2A52', '#B8527A', 0.27, 0.1],
    [20.4, '#151A42', '#3A3264', '#875270', '#3A3258', '#171B3C', '#4B3E7A', 0.42, 0.6],
    [21.4, '#070C22', '#101B40', '#26315E', '#141D40', '#090E24', '#26326A', 0.5, 1],
    [24, '#060A1C', '#0D1636', '#1E2850', '#101838', '#070B1E', '#222E64', 0.52, 1],
  ];
  const STORM = ['#1A2130', '#2B3546', '#4C5868', '#33404F', '#171F2C', '#33435C', 0.4, 0];
  function light(h, s, night) {
    let i = 0; while (i < DAY.length - 2 && h > DAY[i + 1][0]) i++;
    const a = DAY[i], b = DAY[i + 1], k = clamp((h - a[0]) / (b[0] - a[0])), c = (n) => mix(rgb(a[n]), rgb(b[n]), k), dim = night ? 0.55 : 1;
    const day = [1, 2, 3, 4, 5, 6].map(c), st = STORM.slice(0, 6).map((x) => rgb(x).map((v) => v * dim)), out = day.map((v, n) => mix(v, st[n], s * 0.86));
    return { top: out[0], mid: out[1], low: out[2], far: out[3], near: out[4], amb: out[5], k: mixN(mixN(a[7], b[7], k), STORM[6], s), stars: mixN(a[8], b[8], k) * (1 - s), h };
  }
  let tints = {};
  const T = (h, a = 1) => { const key = h + a; return (tints[key] ||= css(mix(rgb(h), pal.amb, pal.k), a)); };
  const GLOW = '#FFD98A';

  // ── Shapes ──
  const X = (x) => cx + x * u, Y = (y) => y * u;
  function poly(pts, fill) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); }
  function rect(x, y, w, h, fill, r = 0) { g.fillStyle = fill; if (!r) { g.fillRect(x, y, w, h); return; } g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function disc(x, y, r, fill) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = fill; g.fill(); }
  function oval(x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fillStyle = fill; g.fill(); }
  function line(pts, stroke, w, cap = 'round') { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(); }
  function curve(x0, y0, x1, y1, x2, y2, stroke, w) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
  function glow(x, y, r, col = GLOW, a = 0.5) { const s = g.createRadialGradient(x, y, 0, x, y, r), c = rgb(col); s.addColorStop(0, css(c, a)); s.addColorStop(0.35, css(c, a * 0.38)); s.addColorStop(1, css(c, 0)); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  const gloom = () => clamp(0.25 + pal.k * 2, 0.25, 1);
  const flick = (i = 0) => (still ? 1 : 0.9 + 0.07 * Math.sin(t * 9 + i) + 0.05 * Math.sin(t * 23 + i * 3));
  const wob = (sp, i = 0) => (still ? 0 : Math.sin(t * sp + i));

  // ── Sky, sea and weather ──
  let hz0 = 57; const horizon = () => Y(hz0);
  function sky(x0, y0, w, h, hz) {
    const s = g.createLinearGradient(0, y0, 0, hz); s.addColorStop(0, css(pal.top)); s.addColorStop(0.55, css(pal.mid)); s.addColorStop(1, css(pal.low)); g.fillStyle = s; g.fillRect(x0, y0, w, h);
    if (pal.stars > 0.02) for (let i = 0; i < 90; i++) { const a = pal.stars * (0.35 + 0.6 * rnd(i + 9)) * (still ? 1 : 0.75 + 0.25 * Math.sin(t * (0.6 + rnd(i)) + i)); g.fillStyle = `rgba(255,248,230,${a})`; const r = (0.12 + rnd(i + 40) * 0.24) * u; g.fillRect(x0 + rnd(i) * w, y0 + rnd(i + 200) * (hz - y0) * 0.9, r, r); }
    // the sun crosses once in a life
    const p = (pal.h - 5.9) / (20.1 - 5.9);
    if (p > -0.06 && p < 1.06 && storm < 0.9) {
      const sx = x0 + w * (0.08 + 0.84 * p), sy = hz - Math.sin(clamp(p, -0.05, 1.05) * Math.PI) * (hz - y0) * 0.74, warm = 1 - Math.sin(clamp(p) * Math.PI), a = 1 - storm, c = warm > 0.55 ? '#FFB05C' : '#FFF1C4';
      g.save(); g.beginPath(); g.rect(x0, y0, w, hz - y0); g.clip(); glow(sx, sy, h * (0.42 + 0.3 * warm), c, (0.2 + 0.28 * warm) * a); disc(sx, sy, Math.min(w, h * 1.4) * 0.042, css(rgb(warm > 0.55 ? '#FFD9A0' : '#FFFBEA'), a)); g.restore();
      return { sx, a, c };
    }
    return null;
  }
  function clouds(y, n, a, sp, seed) {
    for (let i = 0; i < n; i++) {
      const w = (16 + rnd(i + seed) * 22) * u, span = W + w * 2, x = ((rnd(i + seed + 5) * span + (still ? 0 : t * sp * u * (0.6 + rnd(i)))) % span) - w, yy = y + rnd(i + seed + 9) * 16 * u, c = css(mix(pal.low, [255, 255, 255], storm > 0.5 ? 0 : 0.35), a);
      const s = storm > 0.5 ? css(mix(pal.top, [0, 0, 0], 0.15), 0.75) : c; g.beginPath(); [[0, 0, 0.5, 0.13], [-0.2, -0.05, 0.22, 0.14], [0.1, -0.09, 0.24, 0.19], [0.3, -0.02, 0.2, 0.11]].forEach(([dx, dy, rx, ry]) => { g.moveTo(x + (dx + rx) * w, yy + dy * w); g.ellipse(x + dx * w, yy + dy * w, rx * w, ry * w, 0, 0, TAU); }); g.fillStyle = s; g.fill();
    }
  }
  function sea(y0, y1, sun, rough = storm) {
    const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, css(pal.far)); s.addColorStop(1, css(pal.near)); g.fillStyle = s; g.fillRect(0, y0, W, y1 - y0);
    if (sun) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const k = i / 26, yy = y0 + k * k * (y1 - y0), w = (2 + k * 13) * u * (0.5 + 0.5 * rnd(i + Math.floor(still ? 0 : t * 3))); g.fillStyle = css(rgb(sun.c), 0.2 * sun.a * (1 - k * 0.55)); g.fillRect(sun.sx - w / 2 + wob(1.3, i) * u * k * 2, yy, w, (0.25 + k * 0.5) * u); } g.restore(); }
    for (let r = 0; r < 7; r++) {
      const k = (r + 0.6) / 7, yy = y0 + k * k * (y1 - y0), amp = (0.15 + k * (0.5 + rough * 2.4)) * u, len = (7 + k * 16) * u, sh = still ? r * 7 : t * (0.6 + k * 1.6 + rough * 1.6) + r * 7;
      g.beginPath(); for (let x = -10; x <= W + 10; x += 9) { const v = yy + Math.sin(x / len + sh) * amp + Math.sin(x / (len * 0.43) - sh * 1.3) * amp * 0.45; x < 0 ? g.moveTo(x, v) : g.lineTo(x, v); }
      g.strokeStyle = css(mix(pal.near, [235, 245, 250], 0.32 + rough * 0.12), 0.18 + k * 0.22); g.lineWidth = (0.18 + k * 0.32) * u; g.stroke();
    }
  }
  function swell(y, amp, len, sp, col) { g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 8) g.lineTo(x, y + Math.sin(x / (len * u) + (still ? 0 : t * sp)) * amp * u + Math.sin(x / (len * 0.37 * u) - (still ? 0 : t * sp * 1.4)) * amp * 0.3 * u); g.lineTo(W + 10, H + 10); g.closePath(); g.fillStyle = col; g.fill(); }
  function rain(k, x0 = 0, y0 = 0, w = W, h = H) {
    if (k < 0.02) return; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.strokeStyle = `rgba(205,220,240,${0.3 * k})`; g.lineWidth = Math.max(1, 0.16 * u); g.beginPath();
    const n = Math.round(((w * h) / (u * u)) / 62 * k); for (let i = 0; i < n; i++) { const sp = 90 + rnd(i) * 60, yy = y0 + ((rnd(i + 3) * h * 1.2 + (still ? 0 : t * sp * u)) % (h * 1.2)) - h * 0.1, xx = x0 + ((rnd(i + 7) * w * 1.3 - (still ? 0 : t * sp * 0.42 * u)) % (w * 1.3) + w * 1.3) % (w * 1.3) - w * 0.1; g.moveTo(xx, yy); g.lineTo(xx - 1.5 * u, yy + 3.6 * u); } g.stroke(); g.restore();
  }
  function gulls(n, y) { for (let i = 0; i < n; i++) { const x = ((rnd(i + 70) * W + (still ? 0 : t * (3 + i) * u)) % (W + 20 * u)) - 10 * u, yy = Y(y) + rnd(i + 80) * 12 * u + wob(0.7, i) * 1.5 * u, f = wob(5, i * 2) * 0.9 * u, s = (1.3 + rnd(i) * 0.9) * u; g.beginPath(); g.moveTo(x - s * 1.4, yy - f); g.quadraticCurveTo(x - s * 0.5, yy - s * 0.7, x, yy); g.quadraticCurveTo(x + s * 0.5, yy - s * 0.7, x + s * 1.4, yy - f); g.strokeStyle = T('#F7F3EA'); g.lineWidth = 0.38 * u; g.lineCap = 'round'; g.stroke(); } }

  // ── Merrow ──
  function beam(x, y, k = 1, long = 190) { // the light going round
    if (k <= 0.01) return; const a = still ? 0.5 : t * 0.75, dir = Math.cos(a), wide = Math.abs(dir), L = long * u * (0.25 + 0.75 * wide), s = Math.sign(dir) || 1, face = Math.pow(Math.max(0, Math.sin(a)), 14);
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y, x + s * L, y); gr.addColorStop(0, `rgba(255,232,170,${0.62 * k})`); gr.addColorStop(1, 'rgba(255,232,170,0)'); poly([[x, y - 0.7 * u], [x + s * L, y - (4 + 13 * wide) * u], [x + s * L, y + (2 + 11 * wide) * u], [x, y + 0.7 * u]], gr); g.restore();
    glow(x, y, (15 + 34 * face) * u, GLOW, (0.62 + 0.38 * face) * k); disc(x, y, 1.15 * u, css(rgb('#FFF6D8'), k));
  }
  function lighthouse(x, y, s, on) { // foot at x, y
    const w = 5.2 * s * u, h = 34 * s * u, top = 3.2 * s * u, W1 = T('#F4EFE4'), RD = T('#B8433F'), DK = T('#2B3040');
    const at = (k) => mixN(w, top, k); poly([[x - w, y], [x - top, y - h], [x + top, y - h], [x + w, y]], W1);
    [[0.16, 0.36], [0.58, 0.78]].forEach(([a, b]) => poly([[x - at(a), y - h * a], [x - at(b), y - h * b], [x + at(b), y - h * b], [x + at(a), y - h * a]], RD));
    poly([[x + w * 0.35, y], [x + top * 0.35, y - h], [x + top, y - h], [x + w, y]], 'rgba(10,16,40,.16)');
    rect(x - 1.5 * s * u, y - 5.4 * s * u, 3 * s * u, 5.4 * s * u, DK, 1.4 * s * u); [0.46, 0.86].forEach((k) => rect(x - 0.7 * s * u, y - h * k, 1.4 * s * u, 2 * s * u, DK, 0.6 * s * u));
    rect(x - 4.5 * s * u, y - h - 1 * s * u, 9 * s * u, 1.3 * s * u, DK, 0.4 * u); rect(x - 2.7 * s * u, y - h - 6 * s * u, 5.4 * s * u, 5 * s * u, on ? css(rgb('#FFE7A8')) : T('#6E8494')); [-1, 0, 1].forEach((i) => rect(x + i * 1.7 * s * u - 0.18 * s * u, y - h - 6 * s * u, 0.36 * s * u, 5 * s * u, DK));
    poly([[x - 3.5 * s * u, y - h - 6 * s * u], [x, y - h - 9.6 * s * u], [x + 3.5 * s * u, y - h - 6 * s * u]], RD); disc(x, y - h - 9.8 * s * u, 0.6 * s * u, DK);
    return [x, y - h - 3.5 * s * u];
  }
  const pointX = () => cx + Math.min(W / 2 - 13 * u, 66 * u);
  function headland(on, k = 1) {
    const x = pointX(), hz = horizon(); g.beginPath(); g.moveTo(x - 27 * u, hz + 2 * u); g.bezierCurveTo(x - 15 * u, hz - 1 * u, x - 10 * u, hz - 13 * u, x + 1 * u, hz - 13.5 * u); g.bezierCurveTo(x + 16 * u, hz - 14 * u, x + 40 * u, hz - 9 * u, W + 40 * u, hz - 12 * u); g.lineTo(W + 40 * u, hz + 9 * u); g.lineTo(x - 20 * u, hz + 6 * u); g.closePath(); g.fillStyle = T('#5E8A5C'); g.fill();
    g.beginPath(); g.moveTo(x - 27 * u, hz + 2 * u); g.bezierCurveTo(x - 14 * u, hz + 1 * u, x - 9 * u, hz - 5 * u, x + 4 * u, hz - 4 * u); g.lineTo(W + 40 * u, hz - 2 * u); g.lineTo(W + 40 * u, hz + 9 * u); g.lineTo(x - 22 * u, hz + 7 * u); g.closePath(); g.fillStyle = T('#7A6A5C'); g.fill();
    const l = lighthouse(x + 1 * u, hz - 12.6 * u, 0.62 * k, on); return l;
  }
  const PAINT = ['#E9C9A0', '#C96F5B', '#7FA7A6', '#E6DCC6', '#D99A5B', '#9FB38A', '#B7A0B8', '#E3B98C'];
  function terrace(x, y, n, lit, s = 1) { // a row of houses going left from x
    for (let i = 0; i < n; i++) {
      const w = (11.5 + rnd(i + 3) * 3) * s * u, h = (17 + rnd(i + 11) * 7) * s * u, c = PAINT[i % PAINT.length]; x -= w;
      rect(x, y - h, w + 0.5, h + 2 * u, T(c)); poly([[x - 0.6 * u, y - h], [x + w / 2, y - h - 6.5 * s * u], [x + w + 0.6 * u, y - h]], T('#4B4A5C')); rect(x + w * 0.66, y - h - 7 * s * u, 1.8 * s * u, 5 * s * u, T('#5B4A48'));
      if (now.smoke !== false && i % 3 === 1 && !still) for (let k = 0; k < 4; k++) { const a = (t * 0.25 + k / 4) % 1; oval(x + w * 0.7 + (a * 5 + wob(1, k)) * u, y - h - (7 + a * 11) * s * u, (0.7 + a * 1.8) * u, (0.6 + a * 1.4) * u, `rgba(235,235,240,${0.22 * (1 - a)})`); }
      for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { const on = lit > rnd(i * 7 + r * 3 + q + 1), wx = x + w * (0.18 + q * 0.42), wy = y - h + (3.2 + r * 7) * s * u; if (r === 1 && q === 0) { rect(wx - 0.4 * u, y - 7.2 * s * u, 3.4 * s * u, 7.2 * s * u, T(PAINT[(i + 3) % 8]), 0.5 * u); continue; } rect(wx, wy, 3 * s * u, 3.8 * s * u, on ? css(rgb('#FFD27A')) : T('#3E5266'), 0.3 * u); if (on) glow(wx + 1.5 * s * u, wy + 2 * s * u, 6 * s * u, GLOW, 0.28 * flick(i)); }
    }
  }
  function dinghy(x, y, s, c, tilt = 0, inside) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s * u, s * u); inside && inside(); g.beginPath(); g.moveTo(-15, -4.6); g.quadraticCurveTo(-13, 4.4, -6, 4.6); g.lineTo(8, 4.6); g.quadraticCurveTo(14, 4, 16.4, -6); g.quadraticCurveTo(2, -2.2, -15, -4.6); g.closePath(); g.fillStyle = T(c); g.fill(); g.beginPath(); g.moveTo(-15, -4.6); g.quadraticCurveTo(2, -2.2, 16.4, -6); g.lineTo(16.2, -4.4); g.quadraticCurveTo(2, -0.6, -14.6, -3.2); g.closePath(); g.fillStyle = T('#F2E3C4'); g.fill(); g.restore();
  }
  function sail(x, y, s, c) { const b = wob(0.8, x) * 0.05; g.save(); g.translate(x, y + wob(1.1, x) * 0.5 * u); g.rotate(b); g.scale(s * u, s * u); line([[0, 0], [0, -11]], T('#5B4634'), 0.5); poly([[0.6, -10.6], [6, -1.4], [0.6, -1.4]], T('#F6EEDC')); poly([[-0.6, -8.6], [-4.4, -1.4], [-0.6, -1.4]], T(c)); poly([[-6, 0], [6.6, 0], [4.4, 2.4], [-4.4, 2.4]], T('#5B4634')); g.restore(); }
  const quayTop = () => Y(83);
  function quayside() {
    const y = quayTop(); rect(0, y, W, H - y + 2, T('#6D6A74')); rect(0, y, W, 1.6 * u, T('#9A958F')); for (let i = 0; i < Math.ceil(W / (12 * u)) + 1; i++) { rect(i * 12 * u - 0.15 * u, y + 1.6 * u, 0.3 * u, 5 * u, 'rgba(10,14,34,.2)'); }
    ground(y + 6 * u); for (let i = -4; i <= 4; i++) { const x = X(i * 34 + 17); rect(x - 1 * u, y - 2.6 * u, 2 * u, 3 * u, T('#3B3D4C'), 0.6 * u); rect(x - 1.5 * u, y - 3.2 * u, 3 * u, 1.1 * u, T('#3B3D4C'), 0.5 * u); }
  }
  // Every scene ends in the same dark ground, and the words are written on it
  function ground(y) { const s = g.createLinearGradient(0, y, 0, H); s.addColorStop(0, css(rgb(groundColour()), 0)); s.addColorStop(0.75, groundColour()); g.fillStyle = s; g.fillRect(0, y, W, H - y + 2); }
  const groundColour = () => '#0E1530';

  // ── People ──
  const SKIN = ['#F3CDB0', '#E0AC82', '#B97D55', '#8A5A3C', '#5F3D2B'], HAIR = ['#7A4A2A', '#3A2A22', '#D9A24E', '#1F1A1C', '#A6432E'];
  const PEOPLE = {
    you: { coat: '#F5B52E', kin: true }, mum: { coat: '#8E4A6B', kin: true, bun: true, age: 45 }, 'mum-old': { coat: '#8E4A6B', kin: true, bun: true, age: 72 }, grandad: { coat: '#33506E', kin: true, cap: '#1F2A44', beard: true, age: 78 },
    theo: { coat: '#4E9A6B', kin: true, age: 7 }, 'theo-teen': { coat: '#4E9A6B', kin: true, age: 15, tall: 1.06 }, 'theo-adult': { coat: '#4E9A6B', kin: true, age: 26, tall: 1.04 }, 'theo-old': { coat: '#4E9A6B', kin: true, age: 58, tall: 1.02 },
    ines: { coat: '#CF4A52', skin: 3, hair: '#241B1D', puffs: true, age: 9 }, 'ines-teen': { coat: '#CF4A52', skin: 3, hair: '#241B1D', puffs: true, age: 19 }, 'ines-adult': { coat: '#CF4A52', skin: 3, hair: '#241B1D', puffs: true, age: 31 }, 'ines-old': { coat: '#CF4A52', skin: 3, hair: '#241B1D', puffs: true, age: 74 },
    robin: { coat: '#2C8C9E', skin: 0, hair: '#B4532A', scarf: '#F0E2C2', age: 18 }, 'robin-adult': { coat: '#2C8C9E', skin: 0, hair: '#B4532A', scarf: '#F0E2C2', age: 36 }, 'robin-old': { coat: '#2C8C9E', skin: 0, hair: '#B4532A', scarf: '#F0E2C2', age: 76 },
    'juno-small': { coat: '#E2703A', skin: 2, hair: '#33231C', plaits: true, age: 9 }, 'juno-grown': { coat: '#E2703A', skin: 2, hair: '#33231C', plaits: true, age: 28 }, 'juno-old': { coat: '#E2703A', skin: 2, hair: '#33231C', plaits: true, age: 45 },
    harbourmaster: { coat: '#26344F', skin: 0, hair: '#8C8C92', cap: '#16203A', beard: true, socks: true, age: 60 }, jacket: { coat: '#F7F7F4', skin: 1, hair: '#3B3130', age: 40, tie: true },
  };
  const tallAt = (a) => (a < 4 ? 0.4 : a < 18 ? 0.4 + (a - 4) * 0.043 : a > 70 ? 0.95 : 1);
  function person(who, x, y, o = {}) {
    const p = PEOPLE[who] || PEOPLE.you, age = who === 'you' ? now.age ?? 30 : p.age, look = now.look || 0, sk = T(SKIN[p.kin ? look : p.skin ?? 0]), grey = clamp((age - 48) / 24), hc = css(mix(mix(rgb(p.kin ? HAIR[look] : p.hair), rgb('#ECEAE6'), grey), pal.amb, pal.k)), coat = T(p.coat), dark = T('#262B40'), child = age < 13;
    const h = 27 * u * (o.s || 1) * tallAt(age) * (p.tall || 1), f = o.face || 1, i = o.i || 0, br = wob(1.7, i) * 0.008, walk = o.walk ? wob(7, i) : 0, head = h * (child ? 0.165 : 0.115), hy = y - h + head, bw = h * (child ? 0.2 : 0.155), sway = (now.wind ? wob(2.4, i) * 0.02 : 0) * h;
    if (!o.noShadow) oval(x, y + 0.2 * u, bw * 1.5, 0.8 * u, 'rgba(6,10,28,.28)');
    if (!o.sit) [-1, 1].forEach((s) => { const lx = x + s * bw * 0.42; line([[lx, y - h * 0.32], [lx + s * walk * h * 0.05, y - h * 0.03]], p.socks ? T('#C9C2B4') : dark, h * 0.075); if (!p.socks) oval(lx + s * walk * h * 0.05 + f * h * 0.022, y - h * 0.012, h * 0.055, h * 0.028, T('#1B1F33')); });
    const top = hy + head * 0.82, hem = o.sit ? y - h * 0.06 : y - h * 0.27; // coat
    g.beginPath(); g.moveTo(x - bw * 0.62, top + h * 0.02); g.quadraticCurveTo(x, top - h * 0.03, x + bw * 0.62, top + h * 0.02); g.quadraticCurveTo(x + bw * (0.95 + br * 4), mixN(top, hem, 0.5), x + bw * 1.12 + sway, hem); g.quadraticCurveTo(x + sway * 0.6, hem + h * 0.03, x - bw * 1.12 + sway, hem); g.quadraticCurveTo(x - bw * (0.95 + br * 4), mixN(top, hem, 0.5), x - bw * 0.62, top + h * 0.02); g.closePath(); g.fillStyle = coat; g.fill();
    g.save(); g.clip(); poly([[x - f * bw * 0.25, top - h * 0.05], [x - f * bw * 2, top - h * 0.05], [x - f * bw * 2, hem + h * 0.05], [x - f * bw * 0.55, hem + h * 0.05]], 'rgba(10,14,40,.14)'); g.restore();
    if (p.tie) poly([[x + f * bw * 0.1 - h * 0.012, top], [x + f * bw * 0.1 + h * 0.012, top], [x + f * bw * 0.16, top + h * 0.17]], T('#B8433F')); else line([[x + f * bw * 0.12, top + h * 0.04], [x + f * bw * 0.2, hem - h * 0.02]], 'rgba(20,20,50,.16)', h * 0.01);
    const ay = top + h * 0.07; // arms
    const arm = (s, tx, ty) => { const sx = x + s * bw * 0.66; line([[sx, ay], [mixN(sx, tx, 0.5) + s * h * 0.03, mixN(ay, ty, 0.55)], [tx, ty]], coat, h * 0.07); disc(tx, ty, h * 0.032, sk); };
    const rest = (s) => arm(s, x + s * bw * 1.12, top + h * 0.34 + br * h);
    if (o.reach) { rest(-f); arm(f, x + f * h * 0.36, top + h * (0.12 + wob(1.5, i) * 0.01)); } else if (o.up) { rest(-f); arm(f, x + f * h * 0.2, hy - h * (0.12 + wob(4, i) * 0.02)); } else if (o.row) { const r = wob(1.4) * 0.09 * h; arm(-1, x + f * (h * 0.24 + r), top + h * 0.2); arm(1, x + f * (h * 0.27 + r), top + h * 0.21); } else { rest(-1); rest(1); }
    if (p.scarf) { line([[x - bw * 0.5, top + h * 0.012], [x + bw * 0.5, top + h * 0.012]], T(p.scarf), h * 0.045); line([[x - f * bw * 0.4, top + h * 0.02], [x - f * (bw * 0.7 + (now.wind ? h * 0.1 : 0)) + sway, top + h * 0.17 + wob(2, i) * h * 0.01]], T(p.scarf), h * 0.035); }
    // head
    if (p.puffs) [-1, 1].forEach((s) => disc(x + s * head * 0.92, hy - head * 0.55, head * 0.58, hc)); if (p.plaits) [-1, 1].forEach((s) => line([[x + s * head * 0.85, hy + head * 0.1], [x + s * head * 1.15 + sway * 0.6, hy + head * 1.35]], hc, head * 0.34)); if (p.bun) disc(x - f * head * 0.35, hy - head * 1.08, head * 0.46, hc);
    disc(x, hy, head, sk); g.save(); g.beginPath(); g.arc(x, hy, head * 1.06, 0, TAU); g.clip(); const hair = p.beard && !p.kin ? 0.2 : 0.34; g.beginPath(); g.ellipse(x - f * head * 0.22, hy - head * (0.34 + hair), head * 1.25, head * 0.92, f * 0.22, 0, TAU); g.fillStyle = hc; g.fill(); if (p.beard) { g.beginPath(); g.ellipse(x + f * head * 0.12, hy + head * 0.92, head * 0.95, head * 0.62, 0, 0, TAU); g.fillStyle = T('#E9E6E0'); g.fill(); } g.restore();
    if (p.cap) { g.beginPath(); g.ellipse(x - f * head * 0.05, hy - head * 0.52, head * 1.12, head * 0.62, 0, Math.PI, 0); g.fillStyle = T(p.cap); g.fill(); rect(x + (f > 0 ? head * 0.2 : -head * 1.45), hy - head * 0.6, head * 1.25, head * 0.2, T(p.cap), head * 0.1); }
    const blink = still || Math.sin(t * 0.9 + i * 2.1) < 0.985 ? 1 : 0.12, ex = x + f * head * 0.3; [-0.3, 0.34].forEach((d) => oval(ex + d * head, hy + head * 0.12, head * 0.085, head * 0.12 * blink, '#1B1826')); if (o.sad !== true) curve(ex - head * 0.14, hy + head * 0.46, ex + head * 0.04, hy + head * 0.58, ex + head * 0.24, hy + head * 0.44, 'rgba(40,20,30,.55)', head * 0.07); else line([[ex - head * 0.1, hy + head * 0.52], [ex + head * 0.2, hy + head * 0.52]], 'rgba(40,20,30,.55)', head * 0.07);
    if (child) [-0.42, 0.52].forEach((d) => oval(ex + d * head, hy + head * 0.36, head * 0.15, head * 0.1, 'rgba(226,96,84,.28)'));
    if (age > 74 && !o.sit && !o.reach) line([[x + f * bw * 1.35, top + h * 0.36], [x + f * bw * 1.5, y]], T('#6A4A30'), h * 0.022);
    return { x, hy, head, h };
  }
  function bundle(x, y, s) { oval(x, y, 5.2 * s * u, 3.3 * s * u, T('#F5B52E'), -0.15); disc(x + 3.1 * s * u, y - 1.5 * s * u, 2.05 * s * u, T(SKIN[now.look || 0])); curve(x + 2 * s * u, y - 3.4 * s * u, x + 3.3 * s * u, y - 4.4 * s * u, x + 4.1 * s * u, y - 3.1 * s * u, T(HAIR[now.look || 0]), 0.8 * s * u); const cry = Math.abs(wob(6)) * 0.5 + 0.35; oval(x + 3.6 * s * u, y - 0.9 * s * u, 0.55 * s * u, 0.62 * s * u * cry, '#7A2A34'); [[2.7, -1.9], [4.3, -1.7]].forEach(([a, b]) => line([[x + (a - 0.35) * s * u, y + b * s * u], [x + (a + 0.35) * s * u, y + b * s * u]], '#2A1D28', 0.26 * s * u)); line([[x - 1 * s * u, y - 2.6 * s * u], [x - 0.4 * s * u, y - (5 + wob(5) * 0.7) * s * u]], T('#F5B52E'), 1.5 * s * u); disc(x - 0.4 * s * u, y - (5.2 + wob(5) * 0.7) * s * u, 0.8 * s * u, T(SKIN[now.look || 0])); }
  // Stand people in a row, facing each other, spaced to fit the screen
  function company(y, { list = now.cast || [], x = 0, gap = 17, s = 1, reach, row, sit, face } = {}) {
    const L = list.filter((c) => !['baby', 'crowd', 'kids', 'mum-bed', 'you-bed'].includes(c)), n = L.length; if (list.includes('crowd')) crowd(y - 1.2 * u); if (list.includes('kids')) kids(y);
    L.forEach((c, i) => person(c, X(x + (i - (n - 1) / 2) * gap), y, { i, s, face: n === 1 ? (face || 1) : i < n / 2 ? 1 : -1, reach: reach === c, row, sit, up: now.cheer && c !== 'you', sad: now.weather === 'storm' }));
  }
  function crowd(y) { for (let i = 0; i < 16; i++) { const x = X(-62 + i * 8.4 + rnd(i) * 4); if (Math.abs(x - cx) < 13 * u) continue; const h = (17 + rnd(i + 3) * 6) * u, c = T(['#4A5674', '#6C5570', '#4F6B66', '#7A6152'][i % 4]); rect(x - h * 0.14, y - h * 0.74, h * 0.28, h * 0.74, c, h * 0.12); disc(x, y - h * 0.84 + wob(1.2, i) * 0.12 * u, h * 0.13, T(SKIN[(i * 3) % 5])); if (now.candles) { const fx = x + h * 0.18; rect(fx - 0.3 * u, y - h * 0.5, 0.6 * u, 1.6 * u, '#F6EEDC'); flame(fx, y - h * 0.5, 0.7); } } }
  function kids(y) { [-34, -27, 26, 33, 40].forEach((k, i) => { const h = (13 + rnd(i) * 3) * u, x = X(k), j = Math.max(0, wob(3 + i * 0.3, i)) * 1.6 * u; rect(x - h * 0.17, y - h * 0.7 - j, h * 0.34, h * 0.55, T(['#5DA0C8', '#D9668B', '#7DB46C', '#B08BD0', '#E0C050'][i]), h * 0.12); disc(x, y - h * 0.84 - j, h * 0.17, T(SKIN[(i * 2) % 5])); oval(x, y - h * 0.94 - j, h * 0.18, h * 0.1, T(HAIR[(i * 3) % 5])); [-1, 1].forEach((s) => line([[x + s * h * 0.08, y - h * 0.18 - j], [x + s * h * 0.09, y - j * 0.4]], T('#262B40'), h * 0.07)); }); }
  function flame(x, y, s = 1) { const f = flick(x); glow(x, y - 1.2 * s * u, 15 * s * u, '#FFB84D', 0.42 * f); g.beginPath(); g.moveTo(x - 0.7 * s * u, y); g.quadraticCurveTo(x - 0.8 * s * u, y - 1.4 * s * u, x + wob(7) * 0.25 * s * u, y - 3 * s * u * f); g.quadraticCurveTo(x + 0.85 * s * u, y - 1.3 * s * u, x + 0.7 * s * u, y); g.closePath(); g.fillStyle = '#FFE9A8'; g.fill(); }

  // ── Places ──
  // Indoors: a wall with a window, and the day outside it
  function inside(wall, view, o = {}) {
    const wx = X(o.wx ?? -21), wy = Y(9), ww = (o.ww ?? 42) * u, wh = 43 * u; rect(0, 0, W, H, T(wall));
    for (let i = 0; i < W / (6 * u) + 1; i++) rect(i * 6 * u, 0, 0.35 * u, Y(76), 'rgba(255,255,255,.035)');
    g.save(); g.beginPath(); g.roundRect(wx, wy, ww, wh, 1.4 * u); g.clip(); view(wx, wy, ww, wh); rain(now.weather === 'storm' ? 1 : now.weather === 'rain' ? 0.6 : 0, wx, wy, ww, wh); g.restore();
    const F = T('#EFE6D2'); g.strokeStyle = F; g.lineWidth = 1.7 * u; g.beginPath(); g.roundRect(wx, wy, ww, wh, 1.4 * u); g.stroke(); rect(wx + ww / 2 - 0.5 * u, wy, u, wh, F); rect(wx, wy + wh * 0.42, ww, u, F); rect(wx - 2.4 * u, wy + wh, ww + 4.8 * u, 2 * u, F, 0.5 * u);
    rect(0, Y(76), W, 1.6 * u, 'rgba(0,0,0,.18)'); rect(0, Y(77), W, H, T(o.floor || '#5A4238')); ground(Y(83)); return { wx, wy, ww, wh };
  }
  function merrowView(wx, wy, ww, wh) { const hz = wy + wh * 0.72, s = sky(wx, wy, ww, wh, hz); g.fillStyle = css(pal.near); g.fillRect(wx, hz, ww, wh); if (s) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = css(rgb(s.c), 0.22 * s.a); g.fillRect(s.sx - 1.5 * u, hz, 3 * u, wh); g.restore(); } const x = wx + ww * 0.79; g.beginPath(); g.moveTo(x - 9 * u, hz + 0.6 * u); g.quadraticCurveTo(x - 2 * u, hz - 6 * u, x + 13 * u, hz - 4.6 * u); g.lineTo(x + 13 * u, hz + 2 * u); g.closePath(); g.fillStyle = T('#4F7350'); g.fill(); const on = now.beam ? 1 : 0, l = lighthouse(x + 1 * u, hz - 4 * u, 0.32, on); if (on) beam(l[0], l[1], 0.9, 70); if (now.weather === 'storm') [0, 1, 2].forEach((i) => { const bx = wx + ww * (0.14 + i * 0.16) + wob(0.5, i) * u, by = hz + (1.6 + i * 1.7) * u; poly([[bx - 1.6 * u, by], [bx + 1.8 * u, by], [bx + 1.1 * u, by + 0.9 * u], [bx - 1.1 * u, by + 0.9 * u]], T('#2A2E44')); disc(bx, by - 1.3 * u, 0.34 * u, '#FFD27A'); glow(bx, by - 1.3 * u, 3.4 * u, GLOW, 0.4); }); }
  function curtains(w, c) { [-1, 1].forEach((s) => { const x = s < 0 ? w.wx - 5.5 * u : w.wx + w.ww - 1.5 * u, b = wob(0.7, s) * 0.5 * u; g.beginPath(); g.moveTo(x, w.wy - 3 * u); g.lineTo(x + 7 * u, w.wy - 3 * u); g.quadraticCurveTo(x + 5.5 * u + b, w.wy + w.wh * 0.6, x + (s < 0 ? 3.4 : 7) * u + b, w.wy + w.wh + 6 * u); g.lineTo(x + (s < 0 ? 0 : 3.6) * u + b, w.wy + w.wh + 6 * u); g.closePath(); g.fillStyle = T(c); g.fill(); }); rect(w.wx - 7 * u, w.wy - 4 * u, w.ww + 14 * u, 1.2 * u, T('#6A4A30'), 0.6 * u); }

  function clock(x, y, r) { // tells the real hour of this life
    disc(x, y, r, T('#6A4A30')); disc(x, y, r * 0.84, T('#F4EFE4')); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; disc(x + Math.sin(a) * r * 0.68, y - Math.cos(a) * r * 0.68, r * (i % 3 ? 0.035 : 0.065), T('#2B3040')); }
    const h = ((pal.h % 12) / 12) * TAU, m = (pal.h % 1) * TAU; line([[x, y], [x + Math.sin(h) * r * 0.4, y - Math.cos(h) * r * 0.4]], T('#2B3040'), r * 0.1); line([[x, y], [x + Math.sin(m) * r * 0.62, y - Math.cos(m) * r * 0.62]], T('#2B3040'), r * 0.06);
  }
  function framed(x, y, w, h, i) { rect(x, y, w, h, T('#8A6A3C'), 0.4 * u); const a = x + 0.9 * u, b = y + 0.9 * u, W1 = w - 1.8 * u, H1 = h - 1.8 * u; rect(a, b, W1, H1, T(['#A9C3CF', '#E8D9B8', '#C9D6C0'][i % 3])); g.save(); g.beginPath(); g.rect(a, b, W1, H1); g.clip(); if (i % 3 === 0) { rect(a, b + H1 * 0.6, W1, H1, T('#4E7F99')); poly([[a + W1 * 0.3, b + H1 * 0.62], [a + W1 * 0.3, b + H1 * 0.2], [a + W1 * 0.62, b + H1 * 0.62]], T('#F4EFE4')); } else if (i % 3 === 1) { disc(a + W1 * 0.35, b + H1 * 0.5, W1 * 0.13, T('#B97D55')); disc(a + W1 * 0.66, b + H1 * 0.46, W1 * 0.14, T('#E0AC82')); rect(a + W1 * 0.16, b + H1 * 0.7, W1 * 0.38, H1, T('#33506E'), u); rect(a + W1 * 0.48, b + H1 * 0.68, W1 * 0.38, H1, T('#8E4A6B'), u); } else { oval(a + W1 * 0.3, b + H1, W1 * 0.5, H1 * 0.5, T('#5E8A5C')); oval(a + W1 * 0.8, b + H1, W1 * 0.5, H1 * 0.36, T('#76A06C')); } g.restore(); }
  function shelves(x, y, w, rows, seed) { const h = rows * 13 * u; rect(x, y - h, w, h, T('#6A4A30'), 0.6 * u); for (let r = 0; r < rows; r++) { const yy = y - h + (r + 1) * 13 * u - 1.2 * u; rect(x + u, yy - 11 * u, w - 2 * u, 11 * u, T('#3F2E28')); let q = x + 1.6 * u, i = 0; while (q < x + w - 3.6 * u) { const bw = (1.3 + rnd(seed + r * 9 + i) * 1.3) * u, bh = (6 + rnd(seed + 40 + r * 7 + i) * 3.6) * u; if (rnd(seed + i * 3 + r) > 0.16) rect(q, yy - bh, bw, bh, T(['#B8433F', '#33506E', '#D9A24E', '#5E8A5C', '#E8DCC4', '#7A5A78'][Math.floor(rnd(seed + i + r * 5) * 6)]), 0.2 * u); q += bw + 0.25 * u; i++; } } }
  const PLACES = {
    title() { const tall = W / H < 0.75; hz0 = tall ? 67 : 57; outside(); const l = headland(true, tall ? 0.94 : 1.25); [0, 1, 2].forEach((i) => sail(X(-34 + i * 15 + (W / H < 0.75 ? 19 : 0)) * 1 + wob(0.13, i) * 2 * u, horizon() + (3 + i * (W / H < 0.75 ? 3.4 : 6)) * u, (0.42 + i * 0.16) * (W / H < 0.75 ? 0.6 : 1), ['#C96F5B', '#7FA7A6', '#D99A5B'][i])); swell(Y(84), 0.8, 14, 0.9, css(mix(pal.near, rgb(groundColour()), 0.45))); swell(Y(90), 1, 19, 0.7, css(mix(pal.near, rgb(groundColour()), 0.75))); beam(l[0], l[1]); ground(Y(86)); },

    room() {
      const c = now.cast || [], w = inside('#5B5070', merrowView, { floor: '#59443C' }); curtains(w, '#A8505A'); clock(X(37), Y(25), 4.8 * u); framed(X(-47), Y(18), 11 * u, 14 * u, 1); if (now.age > 60) framed(X(-45), Y(36), 9 * u, 7 * u, 0); shelves(X(54), Y(79), 26 * u, 4, 3); framed(X(-74), Y(20), 18 * u, 13 * u, 2); rect(X(-82), Y(60), 24 * u, 20 * u, T('#7E5B49'), u); [66, 72].forEach((q) => { rect(X(-80), Y(q - 4), 20 * u, 5 * u, T('#8E6A55'), 0.5 * u); disc(X(-70), Y(q - 1.6), 0.6 * u, T('#E0B040')); }); const bed = c.includes('mum-bed') || c.includes('you-bed'), fl = Y(86);
      if (now.biglamp) { const lx = X(-14); rect(lx - 9 * u, Y(50), 18 * u, 3 * u, T('#8A6A3C'), u); lens(lx, Y(34), 0.62, now.lampLit ? 1 : lampOn); rect(lx - 7 * u, Y(53), 14 * u, 25 * u, T('#6A4A30'), u); }
      if (bed) { const bx = X(-44); rect(bx - 4 * u, Y(48), 4 * u, 38 * u, T('#6A4A30'), 1.4 * u); rect(bx, Y(66), 40 * u, 16 * u, T('#D9D2C6'), 3 * u); rect(bx - 1 * u, Y(56), 12 * u, 11 * u, T('#F4EFE4'), 3 * u); const who = c.includes('mum-bed') ? 'mum' : 'you', p = person(who, bx + 11 * u, Y(80), { sit: true, noShadow: true, s: who === 'you' ? 0.95 : 1, i: 1 }); g.beginPath(); g.moveTo(bx + 3 * u, Y(69)); g.quadraticCurveTo(bx + 22 * u, Y(61) + wob(1.7) * 0.3 * u, bx + 41 * u, Y(70)); g.lineTo(bx + 41 * u, Y(84)); g.lineTo(bx + 2 * u, Y(84)); g.closePath(); g.fillStyle = T('#5E7FA0'); g.fill(); for (let i = 0; i < 5; i++) line([[bx + (8 + i * 7) * u, Y(66.4 - (i === 2 ? 1 : 0))], [bx + (7 + i * 7.4) * u, Y(83)]], 'rgba(255,255,255,.12)', 0.9 * u); if (c.includes('baby')) bundle(bx + 18 * u, Y(63), 1); void p; }
      const rest = c.filter((x) => !['mum-bed', 'you-bed', 'baby'].includes(x)); company(fl, { list: rest, x: bed ? 16 : now.chairs ? 0 : now.biglamp ? 16 : 6, reach: now.cast?.includes('baby') ? 'grandad' : null, face: bed ? -1 : now.candle || now.biglamp ? -1 : 1 });
      if (now.chairs) [-21, 21].forEach((x) => { rect(X(x) - 5 * u, Y(60), 10 * u, 22 * u, T('#7E5B49'), 2.4 * u); rect(X(x) - 6 * u, Y(73), 12 * u, 9 * u, T('#8E6A55'), 2 * u); }), oval(X(24), Y(72), 3.6 * u, 1.8 * u, T('#3A3034')), disc(X(27), Y(70.6), 1.5 * u, T('#3A3034')), poly([[X(26), Y(69.8)], [X(26.3), Y(68)], [X(27), Y(69.4)]], T('#3A3034')), poly([[X(27.4), Y(69.4)], [X(28.1), Y(68)], [X(28.2), Y(69.9)]], T('#3A3034'));
      if (now.candle) { const x = X(bed ? 5 : -9), y = Y(52); rect(x - 0.9 * u, y - 4 * u, 1.8 * u, 4 * u, '#F0E4CC', 0.4 * u); flame(x, y - 4 * u, 1.15); glow(x, y, 70 * u, '#FF9F45', 0.2 * flick()); }
      if (now.carried) shade(0.1);
    },

    shed() {
      const w = inside('#6B4F3C', merrowView, { wx: Math.max(-56, -W / u / 2 + 5), ww: 26, floor: '#4E3B2F' }); for (let i = 0; i < 14; i++) rect(0, i * 5.6 * u, W, 0.3 * u, 'rgba(0,0,0,.16)'); redraw(w);
      g.save(); g.globalCompositeOperation = 'lighter'; poly([[w.wx, w.wy], [w.wx + w.ww, w.wy], [X(26), Y(86)], [X(-22), Y(86)]], css(pal.low, 0.09 * (1 - storm))); if (!still) for (let i = 0; i < 26; i++) { const k = (rnd(i) + t * 0.015 * (1 + rnd(i + 5))) % 1; disc(X(-40 + 56 * rnd(i + 20)) + wob(0.4, i) * 2 * u, Y(14 + 66 * k), 0.22 * u, 'rgba(255,240,200,.3)'); } g.restore();
      const bx = X(20), by = Y(60); [[-11, 0], [11, 0]].forEach(([x]) => { line([[bx + (x - 3) * u, Y(80)], [bx + x * u, by + 4 * u]], T('#3F2E24'), 1.2 * u); line([[bx + (x + 3) * u, Y(80)], [bx + x * u, by + 4 * u]], T('#3F2E24'), 1.2 * u); }); dinghy(bx, by, 1.35, now.age > 15 ? '#4E9A6B' : '#B58A5C'); if (now.age <= 15) for (let i = 0; i < 4; i++) curve(bx - 17 * u, by + (-3 + i * 2) * u, bx, by + (0.6 + i * 1.8) * u, bx + 19 * u, by + (-5 + i * 2.4) * u, 'rgba(60,36,20,.28)', 0.28 * u);
      [-22, -14, -6, 2, 10].forEach((x, i) => { const tx = X(x), l = (7 + rnd(i) * 4) * u; line([[tx, Y(12)], [tx, Y(12) + l]], T('#3A2A22'), 0.9 * u); i % 2 ? disc(tx, Y(12) + l + 1.4 * u, 1.7 * u, T('#8E99A6')) : rect(tx - 1.8 * u, Y(12) + l, 3.6 * u, 3 * u, T('#8E99A6'), 0.5 * u); });
      const sx = X(Math.max(48, 0)); rect(sx - 6 * u, Y(58), 12 * u, 22 * u, T('#2B2C38'), 1.4 * u); rect(sx - 1.4 * u, 0, 2.8 * u, Y(58), T('#2B2C38')); rect(sx - 3.6 * u, Y(65), 7.2 * u, 7 * u, '#FF9A3D', u); glow(sx, Y(68), 26 * u, '#FF8A33', 0.42 * flick());
      if (now.sign) { const n = (now.name || 'You').toUpperCase().slice(0, 12); rect(X(-20), Y(30), 40 * u, 9 * u, T('#F4EFE4'), u); g.fillStyle = T('#2B3040'); g.font = `800 ${4.4 * u}px Literata, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const a = 'INE', wA = g.measureText(a).width, wS = g.measureText('S').width, r = ' & ' + n, wR = g.measureText(r).width, k = Math.min(1, (37 * u) / (wA + wS + wR)); g.save(); g.translate(X(0), Y(34.7)); g.scale(k, k); let x = -(wA + wS + wR) / 2; g.textAlign = 'left'; g.fillText(a, x, 0); x += wA; g.save(); g.translate(x + wS, 0); g.scale(-1, 1); g.fillText('S', 0, 0); g.restore(); g.fillText(r, x + wS, 0); g.restore(); }
      if (now.bench) { const y = Y(79); company(Y(84), { x: 0, gap: 52 }); rect(X(-19), y, 38 * u, 2.6 * u, T('#A47C52'), 0.6 * u); [-16, 15].forEach((x) => rect(X(x), y + 2 * u, 1.8 * u, 9 * u, T('#7E5B3A'))); const lift = (i) => (hint === i ? 2.4 * u + wob(5) * 0.4 * u : 0); let o = [X(-11), y - 1.8 * u - lift(0)]; if (hint === 0) glow(...o, 9 * u, GLOW, 0.4); rect(o[0] - 4.2 * u, o[1] - 1.2 * u, 8.4 * u, 2.6 * u, T('#C9CED6'), 0.9 * u); for (let i = 0; i < 7; i++) rect(o[0] + (-3.4 + i) * u, o[1] - 0.4 * u, 0.55 * u, u, T('#4A5468')); o = [X(0), y - 1.6 * u - lift(1)]; if (hint === 1) glow(...o, 9 * u, GLOW, 0.4); line([[o[0] - 4 * u, o[1] + 0.8 * u], [o[0] - 1 * u, o[1] - 3.4 * u], [o[0] + 1.4 * u, o[1] + 0.6 * u], [o[0] + 4.2 * u, o[1] - 2.8 * u]], T('#E0B040'), 1.1 * u); o = [X(11), y - 1.8 * u - lift(2)]; if (hint === 2) glow(...o, 9 * u, GLOW, 0.4); poly([[o[0] - 4 * u, o[1] + 1.4 * u], [o[0] - 3.4 * u, o[1] - 2.2 * u], [o[0], o[1] - 1.3 * u], [o[0] + 3.6 * u, o[1] - 2.4 * u], [o[0] + 4 * u, o[1] + 1.2 * u], [o[0], o[1] + 1.8 * u]], T('#F0E4C4')); curve(o[0] - 2.4 * u, o[1], o[0], o[1] - 1.4 * u, o[0] + 2.4 * u, o[1] + 0.4 * u, T('#5E8FA8'), 0.4 * u); disc(o[0] + 1.6 * u, o[1] - 0.5 * u, 0.42 * u, T('#B8433F')); } else company(Y(86), { x: -6 });
    },

    point() {
      outside(); terrace(X(-26) - Math.max(0, W / 2 - 60 * u) * 0.2, horizon() + 5 * u, 9, pal.k > 0.4 ? 0.5 : 0, 0.42); const hill = Y(76), x = X(Math.min(W / u / 2 - 15, 34)); g.beginPath(); g.moveTo(-10, Y(90)); g.bezierCurveTo(X(-30), Y(84), X(-4), hill - 2 * u, x + 4 * u, hill - 3 * u); g.lineTo(W + 10, hill - 1 * u); g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath(); g.fillStyle = T('#5E8A5C'); g.fill(); const l = lighthouse(x, hill - 1.6 * u, 1.34, now.beam || lampOn > 0.5); if (now.beam) beam(...l);
      for (let i = 0; i < 70; i++) { const gx = rnd(i) * W, k = gx / W, gy = mixN(Y(91), Y(79), clamp(k * 1.15)) + rnd(i + 4) * 13 * u, b = (now.wind ? 1.6 : 0.5) * (1 + wob(2.2, i) * 0.6) * u; curve(gx, gy, gx + b * 0.3, gy - 1.6 * u, gx + b, gy - 2.8 * u, T(i % 3 ? '#79A56C' : '#4D7650'), 0.42 * u); }
      if (now.cast?.includes('jacket')) { const s = X(-32); rect(s - 0.7 * u, Y(66), 1.4 * u, 20 * u, T('#6A4A30')); rect(s - 9 * u, Y(56), 18 * u, 11 * u, T('#F7F3EA'), 0.8 * u); g.fillStyle = T('#B8433F'); g.font = `800 ${3 * u}px Literata, serif`; g.textAlign = 'center'; g.fillText('FOR SALE', s, Y(62.8)); }
      gulls(5, 14); company(Y(87.5), { x: now.cast?.includes('jacket') ? 2 : -14, gap: 14 }); ground(Y(90));
    },

    quay() {
      outside(); const l = headland(now.beam, 1);
      if (now.train) { const y = horizon() - 1 * u, x = X(-70) + ((still ? 20 : t * 7) % 60) * u; g.save(); g.beginPath(); g.rect(0, 0, X(-20), H); g.clip(); for (let i = 0; i < 5; i++) rect(x - i * 6.5 * u, y - 3 * u, 6 * u, 3 * u, T(i ? '#8E4A6B' : '#2B3040'), 0.6 * u); g.restore(); }
      if (now.ship) { const x = X(8), y = horizon() + 7 * u, b = wob(0.8) * 0.4 * u; poly([[x - 17 * u, y - 5 * u + b], [x + 19 * u, y - 6.5 * u + b], [x + 14 * u, y + 2 * u + b], [x - 14 * u, y + 2 * u + b]], T('#26344F')); rect(x - 9 * u, y - 10 * u + b, 13 * u, 5 * u, T('#F4EFE4'), 0.6 * u); rect(x - 5 * u, y - 16 * u + b, 4 * u, 6.4 * u, T('#B8433F')); for (let k = 0; k < 5; k++) { const a = still ? k / 5 : (t * 0.2 + k / 5) % 1; oval(x - 3 * u - a * 9 * u, y - (17 + a * 10) * u, (1.2 + a * 3) * u, (1 + a * 2) * u, `rgba(230,232,240,${0.35 * (1 - a)})`); } }
      const lit = now.candles ? 1 : now.dark ? 0 : pal.k > 0.4 ? 0.7 : 0; if (now.smashed) { terrace(X(-44), quayTop() + 1 * u, 10, lit); office(); } else terrace(X(-28), quayTop() + 1 * u, 12, lit);
      [[12, '#C96F5B'], [30, '#7FA7A6'], [52, '#D99A5B'], [78, '#9FB38A'], [104, '#C96F5B']].forEach(([x, c], i) => dinghy(X(x), Y(80) + wob(1.2 + storm, i) * (0.5 + storm * 1.4) * u, 0.62, c, wob(1.1, i) * (0.03 + storm * 0.1)));
      if (now.beam) beam(l[0], l[1]); quayside(); if (now.bunting) bunting(); if (now.carousel) carousel(X(Math.min(W / u / 2 - 14, 36)), quayTop() + 1 * u, 0.86); if (now.van) van(X(Math.max(-W / u / 2 + 13, -36)), Y(86), !now.carousel);
      if (now.path === 'harbour' || now.path === 'home') void 0; gulls(storm > 0.5 ? 0 : 4, 12); company(Y(88), { x: now.van || now.smashed ? 8 : 0 }); rain(rainy()); if (now.weather === 'storm') flash();
    },

    boat() {
      const s = outside(); const l = headland(now.beam, 1); beamIf(l); const y = Y(74), r = storm; swell(Y(68), 0.8 + r * 3.4, 17, 0.8 + r, css(mix(pal.far, pal.near, 0.55))); void s;
      const b = wob(1 + r * 0.6) * (0.6 + r * 3) * u, tilt = wob(0.9 + r * 0.5, 1) * (0.025 + r * 0.15), c = now.cast || [], n = c.length; g.save(); g.translate(X(-4), y + b); g.rotate(tilt); g.translate(-X(-4), -(y + b));
      const seats = n === 1 ? [-3] : n === 2 ? [-10, 9] : [-13, 0, 12]; c.forEach((p, i) => person(p, X(-4 + seats[i]), y + b + 5 * u, { sit: true, noShadow: true, s: 1.02, face: i < n / 2 ? 1 : -1, row: n === 1 || i === 1, i, sad: r > 0.5 })); if (n > 0) { const a = wob(1.4) * 0.35, ox = X(-4 + (seats[1] ?? seats[0])); line([[ox - 2 * u, y + b - 6 * u], [ox - 2 * u + Math.cos(2.2 + a) * 24 * u, y + b - 6 * u + Math.sin(2.2 + a) * 17 * u]], T('#C9A26E'), 0.9 * u); }
      dinghy(X(-4), y + b, 1.7, '#4E9A6B', 0); g.restore(); swell(Y(82), 1 + r * 3.6, 15, 1 + r * 1.2, css(mix(pal.near, rgb(groundColour()), 0.25))); swell(Y(90), 1 + r * 2.4, 21, 0.8 + r, css(mix(pal.near, rgb(groundColour()), 0.62))); ground(Y(90)); rain(rainy()); gulls(r > 0.5 ? 0 : 3, 14); if (r > 0.5) flash();
    },

    fair() {
      outside(); terrace(X(-30), Y(74), 9, 0, 0.7); rect(0, Y(80), W, H, T('#3C3552')); const P1 = '#CF4A52', P2 = '#F2E3C4', w = Math.max(9, W / u / 14); for (let i = 0; i < 16; i++) poly([[X(-w * 8 + i * w), 0], [X(-w * 7 + i * w), 0], [X(-w * 7 + i * w), Y(13)], [X(-w * 7.5 + i * w), Y(17.5)], [X(-w * 8 + i * w), Y(13)]], T(i % 2 ? P1 : P2)); rect(0, Y(17), W, Y(63), 'rgba(24,16,52,.42)');
      for (let i = 0; i < 30; i++) { const x = X(-72 + i * 5), on = still || Math.sin(t * 3 + i * 1.3) > -0.3; disc(x, Y(20) + Math.sin(i * 0.8) * 1.6 * u, 0.8 * u, on ? ['#FFD27A', '#FF8E9A', '#8FE0E6'][i % 3] : '#6A5A70'); if (on) glow(x, Y(20) + Math.sin(i * 0.8) * 1.6 * u, 6 * u, ['#FFD27A', '#FF8E9A', '#8FE0E6'][i % 3], 0.32); }
      [[-15, '#D9668B', 'robin', 1], [15, '#3E8FC4', 'you', -1]].forEach(([x, c, who, f], i) => { const bx = X(x) + wob(0.6, i * 3) * 2.2 * u, by = Y(84); line([[bx - f * 9 * u, by - 8 * u], [bx - f * 10 * u, Y(22)]], T('#8E99A6'), 0.7 * u); if (still || rnd(Math.floor(t * 5) + i * 9) > 0.55) { const sx = bx - f * 10 * u, sy = Y(22); glow(sx, sy, 11 * u, '#BFE9FF', 0.8); for (let k = 0; k < 5; k++) line([[sx, sy], [sx + (rnd(k + Math.floor(t * 9)) - 0.5) * 9 * u, sy + rnd(k + 5 + Math.floor(t * 9)) * 6 * u]], '#E6F7FF', 0.3 * u); } person(who, bx, by - 1 * u, { sit: true, noShadow: true, s: 1.04, face: f, i }); g.beginPath(); g.moveTo(bx - 11 * u, by - 9 * u); g.quadraticCurveTo(bx, by - 5 * u, bx + 11 * u, by - 9 * u); g.lineTo(bx + 12.5 * u, by + 2 * u); g.lineTo(bx - 12.5 * u, by + 2 * u); g.closePath(); g.fillStyle = T(c); g.fill(); rect(bx - 13.5 * u, by + 0.4 * u, 27 * u, 3.6 * u, T('#262B40'), 1.8 * u); disc(bx + f * 12 * u, by - 3 * u, 1.3 * u, '#FFE9A8'); }); ground(Y(88));
    },

    station() {
      outside(false); for (let i = 0; i < 3; i++) { const y = Y(52 + i * 5); g.beginPath(); g.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 14) g.lineTo(x, y + Math.sin(x / (30 * u) + i * 2) * 4 * u); g.lineTo(W + 10, H); g.closePath(); g.fillStyle = T(['#7E9C86', '#64876B', '#4F7050'][i]); g.fill(); }
      const go = now.leaving && !still ? Math.pow(Math.min(sceneT(), 9), 2) * 1.7 : 0, y = Y(80); for (let i = 0; i < 6; i++) { const x = X(-150 + i * 47) + go * u; if (x > W + 60 * u) continue; rect(x, y - 32 * u, 45 * u, 28 * u, T('#8E3B46'), 2.6 * u); rect(x, y - 13 * u, 45 * u, 2 * u, T('#F0E2C2')); for (let k = 0; k < 4; k++) rect(x + (3.4 + k * 10) * u, y - 27 * u, 7.4 * u, 10 * u, css(rgb('#FFE2A0'), 0.85), 1.2 * u); [8, 36].forEach((q) => disc(x + q * u, y - 3 * u, 3 * u, T('#22263A'))); }
      rect(0, y, W, 2 * u, T('#C9C2B4')); rect(0, y + 2 * u, W, H, T('#6B6470')); for (let i = -3; i <= 3; i++) { const x = X(i * 46 + 23); rect(x - 0.9 * u, Y(16), 1.8 * u, 66 * u, T('#33506E')); } for (let i = 0; i < W / (7 * u) + 2; i++) poly([[i * 7 * u, Y(9)], [(i + 1) * 7 * u, Y(9)], [(i + 0.5) * 7 * u, Y(18)]], T('#33506E')); rect(0, 0, W, Y(10), T('#3E5F80'));
      company(Y(89), { x: 0 }); const s = X(24); rect(s, Y(80), 9 * u, 8 * u, T('#8A5A34'), u); rect(s + 3 * u, Y(78.6), 3 * u, 1.6 * u, T('#5B3A20'), 0.5 * u); ground(Y(90));
    },

    flat() {
      const w = inside('#6A5A52', cityView, { wx: -30, ww: 60, floor: '#5B463C' }); void w; clock(X(37.5), Y(20), 4 * u); framed(X(-48), Y(20), 11 * u, 9 * u, 2); framed(X(-46), Y(33), 8 * u, 10 * u, 0); shelves(X(56), Y(79), 24 * u, 5, 11); rect(X(-92), Y(26), 20 * u, 52 * u, T('#7E5B49'), 0.6 * u); disc(X(-75), Y(53), u, T('#E0B040')); const gift = now.gift, tx = X(22), ty = Y(70); rect(X(-50), Y(66), 28 * u, 15 * u, T('#5B7F78'), 3 * u); rect(X(-52), Y(70), 6 * u, 13 * u, T('#4C6E68'), 2.4 * u); rect(X(-25), Y(70), 6 * u, 13 * u, T('#4C6E68'), 2.4 * u);
      rect(tx - 15 * u, ty, 32 * u, 2.4 * u, T('#A47C52'), 0.6 * u); [-13, 14].forEach((x) => rect(tx + x * u, ty + 2 * u, 1.7 * u, 13 * u, T('#7E5B3A'))); const lx = tx + 11 * u; line([[lx, ty], [lx - 1 * u, ty - 9 * u], [lx - 5 * u, ty - 12 * u]], T('#2B3040'), 0.9 * u); poly([[lx - 8.4 * u, ty - 9 * u], [lx - 4 * u, ty - 14 * u], [lx - 2.4 * u, ty - 11 * u]], T('#4E9A6B')); glow(lx - 6 * u, ty - 8 * u, 20 * u, GLOW, 0.36 * gloom());
      if (gift === 'harmonica') { rect(tx - 12 * u, ty - 12 * u, 15 * u, 12 * u, T('#3B2A24'), 0.8 * u); for (let i = 0; i < 11; i++) rect(tx - 11.4 * u + i * 1.28 * u, ty - 5 * u, 1.05 * u, 3 * u, T('#F4EFE4')); } else if (gift === 'rule') { poly([[tx - 13 * u, ty - 1 * u], [tx + 3 * u, ty - 1 * u], [tx + 1 * u, ty - 13 * u], [tx - 11 * u, ty - 13 * u]], T('#F4EFE4')); g.beginPath(); g.arc(tx - 5 * u, ty - 7 * u, 3.4 * u, 0, TAU); g.strokeStyle = T('#3E6E94'); g.lineWidth = 0.4 * u; g.stroke(); rect(tx - 10 * u, ty - 4 * u, 10 * u, 0.4 * u, T('#3E6E94')); } else { rect(tx - 11 * u, ty - 6 * u, 13 * u, 6 * u, T('#2F6B62'), 1.2 * u); rect(tx - 9 * u, ty - 13 * u, 9 * u, 8 * u, T('#F7F3EA')); for (let i = 0; i < 4; i++) rect(tx - 8 * u, ty - (11.6 - i * 1.5) * u, (6 - (i % 2) * 2) * u, 0.4 * u, T('#7A7F92')); }
      company(Y(88), { x: -4 });
    },

    hall() {
      const open = now.curtain === 'open'; rect(0, 0, W, H, T('#2A2036'));
      if (open) { const sx = X(0); poly([[sx - 5 * u, 0], [sx + 5 * u, 0], [sx + 25 * u, Y(82)], [sx - 25 * u, Y(82)]], 'rgba(255,236,190,.17)'); oval(sx, Y(82), 27 * u, 5 * u, 'rgba(255,236,190,.34)'); drape(-1, 0.7); drape(1, 0.7); rect(0, Y(82), W, H, T('#4A3340')); oval(sx, Y(84), 25 * u, 3 * u, 'rgba(255,236,190,.3)'); company(Y(85), {}); for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const x = X(-92 + i * 7.4 + r * 3.6), y = Y(95 + r * 5) + wob(1, i + r) * 0.2 * u; disc(x, y - 4 * u, 2.3 * u, '#120E24'); rect(x - 3 * u, y - 2 * u, 6 * u, 12 * u, '#120E24', 2 * u); } ground(Y(94)); } else { rect(X(6), 0, W, Y(80), T('#5A4A5E')); drape(-1, 1.5); rect(0, Y(80), W, H, T('#4A3340')); const px = X(27); rect(px - 4 * u, Y(36), 8 * u, 13 * u, T('#22263A'), u); disc(px, Y(43), 2.4 * u, T('#C9CED6')); line([[px + 5 * u, Y(38)], [px + 6 * u, Y(47)]], T('#22263A'), 1.8 * u); curve(px + 5 * u, Y(48), px + 14 * u, Y(62), px + 2 * u, Y(50), T('#22263A'), 0.5 * u); glow(px, Y(28), 30 * u, GLOW, 0.34); company(Y(88), { x: 14, reach: 'you' }); poly([[X(-9), 0], [X(-5), 0], [X(10), H], [X(-14), H]], 'rgba(255,232,180,.12)'); ground(Y(90)); }
    },

    ship() {
      const r = wob(0.7) * (0.012 + storm * 0.05); const s = outside(); void s; swell(Y(66), 1.6, 20, 0.9, css(mix(pal.far, pal.near, 0.6))); if (now.leaving) { const k = still ? 0.5 : clamp(1 - sceneT() / 12, 0.25, 1); g.save(); g.translate(X(-40), horizon() + 1 * u); g.scale(k, k); g.translate(-X(-40), -horizon()); terrace(X(-30), horizon(), 6, 0, 0.5); g.restore(); const l = lighthouse(X(-20), horizon() + 1 * u, 0.34 * k, false); void l; }
      g.save(); g.translate(cx, H); g.rotate(r); g.translate(-cx, -H); rect(-W * 0.2, Y(80), W * 1.4, H, T('#7E5B3A')); for (let i = -14; i < 15; i++) line([[X(i * 8), Y(80)], [X(i * 13), H]], 'rgba(40,24,12,.3)', 0.3 * u); for (let i = -9; i <= 9; i++) rect(X(i * 11) - 0.5 * u, Y(66), u, 15 * u, T('#F4EFE4')); [66, 72].forEach((y) => rect(-W * 0.2, Y(y), W * 1.4, 1.1 * u, T('#F4EFE4'), 0.5 * u));
      const fx = X(40); rect(fx - 8 * u, Y(14), 16 * u, 68 * u, T('#B8433F'), u); rect(fx - 8 * u, Y(22), 16 * u, 6 * u, T('#26344F')); line([[X(-40), Y(82)], [X(-40), -4 * u]], T('#5B4634'), 2 * u); curve(X(-40), Y(6), X(-4), Y(20), fx, Y(16), T('#5B4634'), 0.3 * u); const rb = X(-24); g.beginPath(); g.arc(rb, Y(74), 4 * u, 0, TAU); g.strokeStyle = T('#F2E3C4'); g.lineWidth = 2 * u; g.stroke(); g.beginPath(); g.arc(rb, Y(74), 4 * u, 0.3, 1.1); g.strokeStyle = T('#CF4A52'); g.stroke(); g.beginPath(); g.arc(rb, Y(74), 4 * u, 3.4, 4.2); g.stroke();
      if (now.lamps) [[-40, 20], [-20, 16], [0, 18.6], [20, 18.6]].forEach(([x, y], i) => { disc(X(x), Y(y), 1.4 * u, '#FFE9A8'); glow(X(x), Y(y), 17 * u, GLOW, 0.5 * flick(i) * gloom()); }); if (now.tarp) { const x = X(-13), pk = wob(1.3) * 0.5 * u; g.beginPath(); g.moveTo(x - 15 * u, Y(87)); g.quadraticCurveTo(x - 12 * u, Y(70) + pk, x - 1 * u, Y(71)); g.quadraticCurveTo(x + 9 * u, Y(70), x + 11 * u, Y(87)); g.closePath(); g.fillStyle = T('#5E7466'); g.fill(); for (let i = 0; i < 4; i++) { const lx = x + (12 + i * 2.6) * u; disc(lx, Y(86.4), 1.25 * u, T('#9CCB3F')); } }
      company(Y(88), { x: now.tarp ? 4 : 0 }); g.restore(); ground(Y(90)); gulls(storm > 0.5 ? 0 : 3, 12); rain(rainy());
    },

    port() {
      outside(); for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-10, horizon() + 3 * u); for (let x = -10; x <= W + 10; x += 14) g.lineTo(x, horizon() - (6 - i * 3) * u - Math.abs(Math.sin(x / (34 * u) + i * 1.7)) * (13 - i * 5) * u); g.lineTo(W + 10, horizon() + 3 * u); g.closePath(); g.fillStyle = T(['#6FA287', '#4C8268'][i]); g.fill(); }
      [[-30, '#CF4A52'], [-8, '#E9C9A0'], [44, '#7FA7A6']].forEach(([x, c], i) => sail(X(x), Y(68) + i * u, 0.8, c)); rect(0, Y(80), W, H, T('#C9A97A')); rect(0, Y(80), W, 1.4 * u, T('#E3CBA0'));
      const bx = now.bar ? X(-26) : X(-34); rect(bx - 26 * u, Y(34), 36 * u, 47 * u, T('#F4E9D4')); poly([[bx - 29 * u, Y(34)], [bx + 13 * u, Y(34)], [bx + 8 * u, Y(25)], [bx - 24 * u, Y(25)]], T('#C4704E')); const S = now.bar ? '#2F7FB8' : '#7A8C6A'; [-20, -6].forEach((x) => { rect(bx + x * u, Y(41), 7 * u, 10 * u, T('#3A4458')); rect(bx + (x - 3.4) * u, Y(41), 3.2 * u, 10 * u, T(S)); rect(bx + (x + 7.2) * u, Y(41), 3.2 * u, 10 * u, T(S)); }); rect(bx - 20 * u, Y(60), 9 * u, 21 * u, T(S), 0.6 * u); poly([[bx - 9 * u, Y(58)], [bx + 14 * u, Y(58)], [bx + 18 * u, Y(65)], [bx - 9 * u, Y(65)]], T('#E2703A')); for (let i = 0; i < 4; i++) poly([[bx + (-7 + i * 6) * u, Y(58)], [bx + (-4 + i * 6) * u, Y(58)], [bx + (-3 + i * 6.6) * u, Y(65)], [bx + (-6.6 + i * 6.6) * u, Y(65)]], T('#F2E3C4'));
      if (now.bar) { const lx = bx + 12 * u, on = now.barlamp || pal.k > 0.3; line([[bx + 9 * u, Y(48)], [lx, Y(48)], [lx, Y(51)]], T('#2B3040'), 0.7 * u); rect(lx - 1.4 * u, Y(51), 2.8 * u, 4 * u, on ? '#FFE09A' : T('#8E99A6'), 0.6 * u); if (on) glow(lx, Y(53), 30 * u, GLOW, 0.6 * flick() * gloom()); }
      [[34, 1], [58, 1.25], [-74, 1.1], [92, 1]].forEach(([x, s], i) => palm(X(x), Y(84), s, i)); company(Y(88), { x: 10 }); ground(Y(90)); gulls(3, 10); rain(rainy());
    },

    field() {
      outside(false); for (let i = 0; i < 3; i++) { const y = Y(58 + i * 8); g.beginPath(); g.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 14) g.lineTo(x, y + Math.sin(x / ((34 + i * 9) * u) + i * 2.4) * (4 - i) * u); g.lineTo(W + 10, H); g.closePath(); g.fillStyle = T(['#8FA868', '#769757', '#5D8049'][i]); g.fill(); if (i < 2) for (let k = 0; k < 24; k++) disc(X(-110 + k * 10), y + Math.sin(X(-110 + k * 10) / ((34 + i * 9) * u) + i * 2.4) * (4 - i) * u, (1.4 + rnd(k + i * 7) * 1.5) * u, T('#4A6B40')); }
      if (now.carousel) carousel(X(Math.min(W / u / 2 - 14, 34)), Y(84), 0.9); if (now.van) van(X(Math.max(-W / u / 2 + 13, -34)), Y(86), !now.carousel); if (now.car) { const a = still ? 0 : t * 0.6, x = X(0) + Math.cos(a) * 15 * u, y = Y(80) + Math.sin(a) * 2.4 * u, f = Math.sin(a) > 0 ? -1 : 1; g.beginPath(); g.ellipse(cx, Y(83), 21 * u, 5 * u, 0, 0, TAU); g.strokeStyle = T('#C9B45C', 0.7); g.lineWidth = 4 * u; g.stroke(); g.save(); g.translate(x, y); g.scale(f, 1); [-1, 1].forEach((s, i) => { disc(s * 3.2 * u, -13 * u, 2.3 * u, T(i ? SKIN[now.look || 0] : SKIN[0])); disc(s * 3.2 * u, -14.2 * u, 2 * u, T('#E8E6E2')); }); rect(-15 * u, -10 * u, 31 * u, 9.6 * u, T('#D9A24E'), 3 * u); g.beginPath(); g.moveTo(-9 * u, -10 * u); g.lineTo(-6 * u, -18 * u); g.lineTo(7 * u, -18 * u); g.lineTo(11 * u, -10 * u); g.closePath(); g.strokeStyle = T('#D9A24E'); g.lineWidth = 1.5 * u; g.stroke(); [-8, 9].forEach((q) => disc(q * u, -0.6 * u, 3 * u, T('#22263A'))); g.restore(); for (let i = 0; i < 6; i++) if (still || rnd(i + Math.floor(t * 6)) > 0.6) glow(x + (rnd(i + 3) - 0.5) * 26 * u, y - (16 + rnd(i) * 7) * u, 4 * u, '#BFE9FF', 0.7); } else company(Y(88), {});
      ground(Y(90)); rain(rainy());
    },

    lamp() {
      sky(0, 0, W, H, Y(60)); g.fillStyle = css(pal.near); g.fillRect(0, Y(58), W, H); for (let r = 0; r < 6; r++) { const y = Y(60 + r * r * 0.9); g.fillStyle = css(mix(pal.near, [230, 240, 255], 0.14), 0.5); for (let i = 0; i < 9; i++) g.fillRect(((rnd(i + r * 9) * W + (still ? 0 : t * 2 * u)) % W), y, (4 + r * 2) * u, 0.3 * u); }
      const on = now.lit ? 1 : lampOn; for (let i = 0; i < 26; i++) { const x = X(-64 + i * 2.1), y = Y(64.5 + rnd(i) * 3.4), lit = now.lit && !now.dark2 ? rnd(i) < 0.5 : now.age < 20; rect(x, y, 1.6 * u, 2.2 * u, T('#2A2E44')); if (lit) disc(x + 0.8 * u, y + 1 * u, 0.36 * u, '#FFD27A'); }
      [0, 1, 2].forEach((i) => { const p = on ? clamp((still ? 9 : sceneT()) / 14) : 0, x = X(mixN(20 + i * 17, -22 + i * 6, p)) + wob(0.6, i) * u, y = Y(67 + i * 3 - p * 1.5); if (now.age < 20) return; poly([[x - 1.7 * u, y], [x + 1.9 * u, y], [x + 1.2 * u, y + u], [x - 1.1 * u, y + u]], T('#22263A')); disc(x, y - 1.3 * u, 0.4 * u, '#FFD27A'); glow(x, y - 1.3 * u, 4 * u, GLOW, 0.5); }); rain(rainy());
      g.save(); if (on > 0.02) { const a = still ? 0.4 : t * 0.6; g.globalCompositeOperation = 'lighter'; [0, Math.PI].forEach((o) => { const d = Math.cos(a + o), w = Math.abs(d); poly([[cx, Y(42)], [cx + d * W * 1.1, Y(42 - 34 * w)], [cx + d * W * 1.1, Y(42 + 26 * w)]], `rgba(255,232,170,${0.2 * on * w})`); }); } g.restore();
      const M = T('#26314C'); for (let i = -4; i <= 4; i++) { const x = X(i * 21 + (i > 0 ? 6 : i < 0 ? -6 : 0)); if (i) line([[x, 0], [x + i * 0.8 * u, Y(80)]], M, 1.7 * u); } rect(0, Y(4), W, 2.4 * u, M); rect(0, Y(40), W, 0.9 * u, M); rect(0, Y(78), W, H, T('#4B4560')); rect(0, Y(78), W, 2 * u, T('#6E6684')); lens(cx, Y(43), 1.15, on); rect(X(-7), Y(62), 14 * u, 20 * u, T('#8A6A3C'), u); rect(X(-10), Y(80), 20 * u, 3 * u, T('#6A4A30'), 0.8 * u);
      const kx = X(Math.min(W / u / 2 - 11, 33)); rect(kx - 5 * u, Y(74), 11 * u, 2 * u, T('#7E5B3A'), 0.5 * u); rect(kx - 0.8 * u, Y(76), 1.8 * u, 11 * u, T('#7E5B3A')); oval(kx, Y(71), 3.4 * u, 2.8 * u, T('#B8433F')); line([[kx + 3 * u, Y(71)], [kx + 5 * u, Y(69.4)]], T('#B8433F'), 0.9 * u); g.beginPath(); g.arc(kx, Y(69), 2.6 * u, Math.PI, 0); g.strokeStyle = T('#2B3040'); g.lineWidth = 0.6 * u; g.stroke(); if (now.lit || now.age < 20) for (let i = 0; i < 4; i++) { const a = still ? i / 4 : (t * 0.3 + i / 4) % 1; oval(kx + 5 * u + wob(1.4, i) * u, Y(69 - a * 12), (0.6 + a) * u, (0.8 + a * 1.4) * u, `rgba(240,240,250,${0.2 * (1 - a)})`); }
      if (now.book || now.bookOpen) { const bx = X(Math.max(-W / u / 2 + 13, -31)); rect(bx - 9 * u, Y(74), 18 * u, 2 * u, T('#7E5B3A'), 0.5 * u); rect(bx - 0.9 * u, Y(76), 1.8 * u, 11 * u, T('#7E5B3A')); [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(bx, Y(73.6)); g.quadraticCurveTo(bx + s * 4 * u, Y(70.6), bx + s * 7.6 * u, Y(72.6)); g.lineTo(bx + s * 7.6 * u, Y(74)); g.lineTo(bx, Y(74.4)); g.closePath(); g.fillStyle = T('#F7F0DC'); g.fill(); }); glow(bx, Y(72), 13 * u, GLOW, 0.22); }
      company(Y(89), { x: now.cast?.length === 1 ? 17 : 0, gap: 36 }); if (on > 0.02) glow(cx, Y(43), 62 * u, GLOW, 0.3 * on); ground(Y(90)); if (now.weather === 'storm') flash();
    },

    portrait() { outside(false); swell(Y(66), 0.7, 18, 0.6, css(mix(pal.far, pal.near, 0.5))); const l = headland(true, 0.9); beam(l[0], l[1], 0.7); person(now.speaker || 'theo-old', X(-3), Y(103), { s: 2.25, noShadow: true, i: 2 }); ground(Y(88)); },
  };
  let mark = 0; const sceneT = () => t - mark, rainy = () => (now.weather === 'storm' ? 1 : now.weather === 'rain' ? 0.6 : 0);
  function outside(withSea = true) { const s = sky(0, 0, W, H, horizon()); clouds(Y(8), storm > 0.5 ? 13 : Math.max(2, Math.round(W / u / 26)), storm > 0.5 ? 0.7 : 0.42 * (1 - pal.stars * 0.8), storm > 0.5 ? 2.6 : 0.7, 3); if (withSea) sea(horizon(), H, s); return s; }
  const beamIf = (l) => now.beam && beam(l[0], l[1]);
  function redraw() {}
  function shade(a) { rect(0, 0, W, H, `rgba(6,8,24,${a})`); }
  function flash() { if (still) return; const k = (t * 0.09) % 1, a = k < 0.05 ? 0.2 * Math.sin((k / 0.05) * Math.PI) : 0; if (a) rect(0, 0, W, H, `rgba(220,230,255,${a})`); }
  function lens(x, y, s, on) { // the lamp, big as a wardrobe
    const B = T('#B98A3C'); if (on > 0.02) glow(x, y, 46 * s * u, GLOW, 0.8 * on); for (let i = 0; i < 9; i++) { const k = (i - 4) / 4.4, w = 13 * Math.sqrt(1 - k * k * 0.72) * s * u; g.beginPath(); g.ellipse(x, y + k * 17 * s * u, w, 2.1 * s * u, 0, 0, TAU); g.fillStyle = css(mix(mix(rgb('#9FC4CF'), pal.amb, pal.k), rgb('#FFF0C0'), on), 0.62); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.3 * u; g.stroke(); } disc(x, y, 3.6 * s * u, css(mix(mix(rgb('#6E8494'), pal.amb, pal.k), rgb('#FFFDF0'), on))); [-1, 1].forEach((q) => rect(x + q * 12 * s * u - 0.7 * s * u, y - 17 * s * u, 1.4 * s * u, 34 * s * u, B)); [-18, 16.4].forEach((q) => rect(x - 13 * s * u, y + q * s * u, 26 * s * u, 2 * s * u, B, 0.6 * u));
  }
  function office() { const x = X(-42), y = quayTop() + 1 * u; rect(x, y - 27 * u, 27 * u, 28 * u, T('#E6DCC6')); poly([[x - 1.5 * u, y - 27 * u], [x + 13.5 * u, y - 36 * u], [x + 28.5 * u, y - 27 * u]], T('#4B4A5C')); rect(x + 2.6 * u, y - 14 * u, 6 * u, 15 * u, T('#33506E'), 0.6 * u); const wx = x + 11.6 * u, wy = y - 19 * u; rect(wx, wy, 13 * u, 11 * u, T('#26304A')); const J = [[0, 0], [5, 0], [3.4, 3.2], [6, 4.6], [4, 7.4], [5.2, 11], [0, 11]].map(([a, b]) => [wx + a * u, wy + b * u]), K = [[13, 0], [7.6, 0], [8.6, 3], [7.4, 5.6], [9.4, 7], [8.2, 11], [13, 11]].map(([a, b]) => [wx + a * u, wy + b * u]); poly(J, T('#A9CBD6')); poly(K, T('#A9CBD6')); g.strokeStyle = T('#F7F3EA'); g.lineWidth = u; g.strokeRect(wx, wy, 13 * u, 11 * u); disc(X(-20), Y(86.6), 1 * u, T('#B8433F')); }
  function bunting() { for (let k = 0; k < 2; k++) { const at = (i) => [X(-80 + i * 4), Y(20 + k * 9) + Math.sin(((i % 20) / 20) * Math.PI) * 7 * u]; line(Array.from({ length: 41 }, (_, i) => at(i)), T('#F4EFE4'), 0.3 * u); for (let i = 1; i < 41; i += 2) { const [x, y] = at(i); poly([[x - 1.5 * u, y], [x + 1.5 * u, y], [x + wob(2, i) * 0.4 * u, y + 3.6 * u]], T(['#CF4A52', '#F5B52E', '#2C8C9E', '#F4EFE4'][(i >> 1) % 4])); } } }
  function carousel(x, y, s) { const R = 15 * s * u, a = still ? 0.3 : t * 0.55, lit = pal.k > 0.2; rect(x - R, y - 3 * s * u, R * 2, 3 * s * u, T('#8E4A6B'), u); const horses = [0, 1, 2, 3, 4, 5].map((i) => ({ i, a: a + (i * TAU) / 6 })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a)); const horse = (h) => { const hx = x + Math.cos(h.a) * R * 0.78, d = Math.sin(h.a), hy = y - (10 + wob(1.8, h.i * 2) * 1.5) * s * u, k = (0.82 + 0.18 * d) * s, f = d > 0 ? -1 : 1; line([[hx, y - 27 * s * u], [hx, y - 3 * s * u]], T('#E0B040'), 0.45 * u); const c = T(['#9AA0AC', '#F7F3EA', '#D9668B', '#7FC4C8', '#E9C9A0', '#F7F3EA'][h.i]); oval(hx, hy, 3.5 * k * u, 1.8 * k * u, c); line([[hx + f * 2.6 * k * u, hy - 0.4 * k * u], [hx + f * 4.2 * k * u, hy - 3 * k * u]], c, 1.6 * k * u); oval(hx + f * 4.9 * k * u, hy - 3.2 * k * u, 1.5 * k * u, 0.85 * k * u, c, f * 0.4); [-2, 2].forEach((q) => line([[hx + q * k * u, hy + 1 * k * u], [hx + (q + f * 0.8) * k * u, hy + 3.6 * k * u]], c, 0.7 * k * u)); }; horses.slice(0, 3).forEach(horse); rect(x - 2 * s * u, y - 28 * s * u, 4 * s * u, 26 * s * u, T('#F2E3C4')); horses.slice(3).forEach(horse); for (let i = 0; i < 8; i++) poly([[x - R * 1.1 + (i * R * 2.2) / 8, y - 27 * s * u], [x - R * 1.1 + ((i + 1) * R * 2.2) / 8, y - 27 * s * u], [x, y - 38 * s * u]], T(i % 2 ? '#CF4A52' : '#F2E3C4')); rect(x - R * 1.1, y - 28 * s * u, R * 2.2, 2.4 * s * u, T('#E0B040'), 0.8 * u); for (let i = 0; i < 9; i++) { const lx = x - R + (i * R * 2) / 8; disc(lx, y - 26.8 * s * u, 0.5 * u, '#FFF0C0'); if (lit) glow(lx, y - 26.8 * s * u, 4.6 * u, GLOW, 0.4); } }
  function van(x, y, load) { rect(x - 13 * u, y - 17 * u, 19 * u, 14 * u, T('#2C8C9E'), 1.6 * u); g.beginPath(); g.moveTo(x + 5 * u, y - 14 * u); g.lineTo(x + 11 * u, y - 14 * u); g.lineTo(x + 14 * u, y - 8.6 * u); g.lineTo(x + 14 * u, y - 3 * u); g.lineTo(x + 5 * u, y - 3 * u); g.closePath(); g.fillStyle = T('#26788A'); g.fill(); poly([[x + 7 * u, y - 12.6 * u], [x + 10.4 * u, y - 12.6 * u], [x + 12.6 * u, y - 8.6 * u], [x + 7 * u, y - 8.6 * u]], T('#BFE0E6')); [-7.5, 8.5].forEach((q) => { disc(x + q * u, y - 2.6 * u, 3 * u, T('#1B1F33')); disc(x + q * u, y - 2.6 * u, 1.2 * u, T('#9AA0AC')); }); g.fillStyle = T('#F2E3C4'); g.font = `800 ${3 * u}px Literata, serif`; g.textAlign = 'center'; g.fillText('CARUSEL', x - 3.6 * u, y - 9 * u); if (load) for (let i = 0; i < 4; i++) poly([[x + (-12 + i * 4.4) * u, y - 17 * u], [x + (-7.6 + i * 4.4) * u, y - 17 * u], [x - 3.2 * u, y - 25 * u]], T(i % 2 ? '#CF4A52' : '#F2E3C4')); }
  function palm(x, y, s, i) { const b = wob(0.8, i) * 1.4 * u; curve(x, y, x + 3 * s * u, y - 18 * s * u, x + 1 * s * u + b, y - 34 * s * u, T('#7E5B3A'), 1.9 * s * u); for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.02 + k * 0.16), l = 13 * s * u; curve(x + s * u + b, y - 34 * s * u, x + b + Math.cos(a) * l * 0.6, y - 34 * s * u + Math.sin(a) * l * 0.7, x + b + Math.cos(a) * l, y - 34 * s * u + Math.sin(a) * l * 0.35 + 4 * s * u, T('#3F7F4F'), 2 * s * u); } }
  function drape(side, wide) { const w = 42 * wide * u, x0 = side < 0 ? X(-6) - w + (wide > 1 ? 0 : -14 * u) : X(6) + (wide > 1 ? 0 : 14 * u); const from = side < 0 ? -10 : x0, to = side < 0 ? x0 + w : W + 10, n = Math.ceil((to - from) / (6 * u)); for (let i = 0; i < n; i++) { const x = side < 0 ? to - (i + 1) * 6 * u : from + i * 6 * u; rect(x, 0, 6.2 * u, Y(82) + wob(0.6, i) * 0.3 * u, T(i % 2 ? '#9C2F3C' : '#B83C48')); } }
  function cityView(wx, wy, ww, wh) { sky(wx, wy, ww, wh, wy + wh); const lit = clamp(0.25 + pal.k * 1.4, 0.2, 0.75); [[0.5, '#7C86A6', 0.7], [0.72, '#5D678C', 0.85], [1, '#434B70', 1]].forEach(([k, c, s], L) => { let x = wx - 4 * u, i = 0; while (x < wx + ww) { const w = (5 + rnd(i + L * 20) * 6) * s * u, h = (13 + rnd(i + L * 31) * 23) * u * (1.15 - k * 0.42), y = wy + wh - h; rect(x, y, w + 0.5, h, T(c)); if (rnd(i + L * 9) > 0.72) rect(x + w * 0.42, y - 3 * u, 0.5 * u, 3 * u, T(c)); for (let r = 0; r < h / (3 * u) - 1; r++) for (let q = 0; q < w / (2.4 * u) - 1; q++) if (rnd(i * 13 + r * 7 + q * 3 + L) < lit * (0.35 + k * 0.45)) { g.fillStyle = `rgba(255,214,130,${0.35 + 0.5 * k})`; g.fillRect(x + (1 + q * 2.4) * u, y + (1.4 + r * 3) * u, 1.1 * u, 1.4 * u); } x += w; i++; } }); }

  // ── Running ──
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; u = H / 100; cx = W / 2; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); if (was) was = null; draw(); }
  function draw() {
    if (!W || !H) return; tints = {}; hz0 = 57; pal = light(hour, storm, now.dark); g.globalAlpha = 1; (PLACES[now.place] || PLACES.title)();
    if (was && fade < 1) { g.globalAlpha = 1 - fade; g.drawImage(was, 0, 0, W, H); g.globalAlpha = 1; }
  }
  function frame(ms) {
    if (!running) return; const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; t += dt; fade = Math.min(1, fade + dt / 1.1); if (fade >= 1) was = null; hour += (hourTo - hour) * Math.min(1, dt * 1.5); const st = now.weather === 'storm' ? 1 : now.weather === 'rain' ? 0.45 : 0; storm += (st - storm) * Math.min(1, dt * 2); draw(); requestAnimationFrame(frame);
  }
  const start = () => { if (running || still) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  return {
    init(canvas) { cv = canvas; g = cv.getContext('2d'); still = matchMedia('(prefers-reduced-motion: reduce)').matches; now = { place: 'title', age: 0 }; storm = 0; size(); new ResizeObserver(size).observe(cv); document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else start(); }); document.fonts?.ready.then(draw); start(); },
    // Move to a new picture. `soft` keeps the clock of the scene going, for small changes.
    show(scene, h, soft) { if (!still && W) { was = document.createElement('canvas'); was.width = cv.width; was.height = cv.height; was.getContext('2d').drawImage(cv, 0, 0); fade = 0; } if (!soft) mark = t; now = scene; lampOn = scene.lampLit ? 1 : lampOn; if (!scene.keepLamp) lampOn = scene.lampLit ? 1 : 0; hint = -1; if (h !== undefined) hourTo = h; if (still) { hour = hourTo; storm = now.weather === 'storm' ? 1 : now.weather === 'rain' ? 0.45 : 0; draw(); } },
    jump(h) { hour = hourTo = h; }, hint(i) { hint = i; if (still) draw(); }, lamp(k) { lampOn = k; if (still) draw(); }, get still() { return still; },
    // for the picture you can keep: one drawing at a given size, hour and scene
    snapshot(w, h, scene, hr, paint) { const keep = [cv, g, W, H, u, cx, now, hour, storm, was, fade, lampOn, mark], c = document.createElement('canvas'); c.width = w; c.height = h; cv = c; g = c.getContext('2d'); W = w; H = h; u = H / 100; cx = W / 2; now = scene; hour = hr; storm = 0; was = null; mark = t - 20; draw(); paint && paint(g, w, h); [cv, g, W, H, u, cx, now, hour, storm, was, fade, lampOn, mark] = keep; tints = {}; pal = light(hour, storm, now.dark); return c; },
    skyAt: (h) => { const p = light(h, 0, false); return [p.top, p.mid, p.low].map((c) => css(c)); }, ground: groundColour, SKIN, HAIR,
  };
})();
