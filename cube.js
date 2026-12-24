// Der Würfel: sechs Seiten, eine je Kategorie. Drei Spalten für die Spiele, drei Reihen für die Stufen.
function Cube(stage, { art, onFace, onPick, still }) {
  const cv = stage.appendChild(document.createElement('canvas')), x = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true');
  // Jede Seite: rechts, unten, nach außen
  const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]]];
  const mul = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), T = m => [0, 1, 2].map(i => m.map(r => r[i])), app = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const rot = ([a, b, c], t) => { const s = Math.sin(t), k = Math.cos(t), o = 1 - k; return [[a * a * o + k, a * b * o - c * s, a * c * o + b * s], [a * b * o + c * s, b * b * o + k, b * c * o - a * s], [a * c * o - b * s, b * c * o + a * s, c * c * o + k]]; };
  const tilt = mul(rot([1, 0, 0], -.42), rot([0, 1, 0], -.5)), aim = f => mul(tilt, F[f]);
  let R = mul(rot([0, 1, 0], 1.4), aim(0)), goal = 0, W = 0, H = 0, D = 1, S = 1, raf = 0, last = 0, on = false, drag = null, spin = [0, 0], turn = null, idle = 0, pics = [], body = '#10222b', inner = '#22343d', shown = [];
  // Zwischen zwei Lagen drehen: Achse und Winkel des Unterschieds
  function toward(f, k) { const d = mul(aim(f), T(R)), a = Math.acos(Math.max(-1, Math.min(1, (d[0][0] + d[1][1] + d[2][2] - 1) / 2))); if (a < .002) { R = aim(f); return false; } let v = [d[2][1] - d[1][2], d[0][2] - d[2][0], d[1][0] - d[0][1]]; const l = Math.hypot(...v); v = l < 1e-4 ? [0, 1, 0] : v.map(q => q / l); R = mul(rot(v, a * k), R); return true; }
  const near = () => F.map((f, i) => { const d = mul(aim(i), T(R)); return [i, d[0][0] + d[1][1] + d[2][2], app(R, f[2])[2]]; }).sort((a, b) => b[2] - a[2])[0][0];
  function quad(c, u, v, h, col, r) { x.setTransform(u[0] * D, u[1] * D, v[0] * D, v[1] * D, (W / 2 + c[0]) * D, (H / 2 + c[1]) * D); x.fillStyle = col; x.beginPath(); x.roundRect(-h, -h, h * 2, h * 2, r); x.fill(); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); shown = [];
    // weicher Schatten am Boden
    x.setTransform(D, 0, 0, D * .16, W / 2 * D, (H / 2 + S * 2.62) * D); const g = x.createRadialGradient(0, 0, 0, 0, 0, S * 2.3); g.addColorStop(0, 'rgba(8,20,28,.2)'); g.addColorStop(1, 'rgba(8,20,28,0)'); x.fillStyle = g; x.fillRect(-S * 3, -S * 3, S * 6, S * 6);
    const tr = turn && rot(turn.ax, turn.a), list = [];
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const p = [i, j, k], lay = turn ? p[turn.i] : 0, moving = turn && lay === turn.l, M = moving ? mul(R, tr) : R, c = app(M, p); list.push({ p, M, c, o: turn ? lay * app(R, turn.ax.map(Math.abs))[2] : 0 }); }
    list.sort((a, b) => turn && a.p[turn.i] !== b.p[turn.i] ? a.o - b.o : a.c[2] - b.c[2]);
    for (const q of list) for (let f = 0; f < 6; f++) {
      const n = app(q.M, F[f][2]); if (n[2] <= .01) continue; const u = app(q.M, F[f][0]), v = app(q.M, F[f][1]), c = q.c.map((t, i) => (t + n[i] * .5) * S), out = q.p[0] * F[f][2][0] + q.p[1] * F[f][2][1] + q.p[2] * F[f][2][2] === 1;
      quad(c, u, v, S * .505, out ? body : inner, S * (out ? .1 : .02));
      if (out) { const col = 1 + q.p[0] * F[f][0][0] + q.p[1] * F[f][0][1] + q.p[2] * F[f][0][2], row = 1 + q.p[0] * F[f][1][0] + q.p[1] * F[f][1][1] + q.p[2] * F[f][1][2], im = pics[f]?.[row * 3 + col], h = S * .455; if (im) x.drawImage(im, -h, -h, h * 2, h * 2); const sh = (1 - n[2]) * .2 - .02 + Math.max(0, n[1]) * .16 - Math.max(0, -n[1]) * .06; if (sh > 0) quad(c, u, v, h, `rgba(6,16,24,${sh})`, h * .3); shown.push({ f, col, row, c, u, v }); }
    }
  }
  function tick(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let busy = true;
    if (!drag) {
      const sp = Math.hypot(...spin); if (sp > .8) { R = mul(rot([1, 0, 0], -spin[1] * dt), mul(rot([0, 1, 0], spin[0] * dt), R)); spin = spin.map(s => s * Math.exp(-3.2 * dt)); goal = -1; }
      else { if (goal < 0) { goal = near(); onFace(goal); } spin = [0, 0]; busy = toward(goal, 1 - Math.exp(-7 * dt)); }
    }
    if (turn) { turn.t += dt / 1.5; const e = turn.t < .5 ? 4 * turn.t ** 3 : 1 - (2 - 2 * turn.t) ** 3 / 2; turn.a = Math.PI * 2 * e * turn.d; if (turn.t >= 1) turn = null; busy = true; }
    else if (!drag && !busy && !still()) { idle += dt; if (idle > 2.600) { idle = 0; twist(); } busy = true; if (!turn) { if (on) raf = requestAnimationFrame(tick); return; } }
    draw(); if (on && (busy || drag)) raf = requestAnimationFrame(tick);
  }
  const run = () => { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function twist() { if (turn || still()) return; const i = Math.random() * 3 | 0, ax = [0, 0, 0]; ax[i] = 1; turn = { i, ax, l: [-1, 0, 1][Math.random() * 3 | 0], d: Math.random() < .5 ? 1 : -1, t: 0, a: 0 }; run(); }
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; W = w; H = h; D = Math.min(devicePixelRatio || 1, 3); cv.width = W * D; cv.height = H * D; S = Math.min(W / 5.1, H / 5.35, 74); draw(); }
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: 0 }; spin = [0, 0]; idle = 0; run(); };
  cv.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, t = performance.now(), dt = Math.max(8, t - drag.t) / 1000, k = .5 / S; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0)); R = mul(rot([1, 0, 0], -dy * k), mul(rot([0, 1, 0], dx * k), R)); spin = [dx * k / dt * .6 + spin[0] * .4, dy * k / dt * .6 + spin[1] * .4]; drag.x = e.clientX; drag.y = e.clientY; drag.t = t; };
  cv.onpointerup = cv.onpointercancel = e => { if (!drag) return; const d = drag; drag = null; if (d.far < 8) { spin = [0, 0]; const b = cv.getBoundingClientRect(), px = e.clientX - b.left - W / 2, py = e.clientY - b.top - H / 2; for (const s of [...shown].reverse()) { const det = s.u[0] * s.v[1] - s.u[1] * s.v[0], qx = px - s.c[0], qy = py - s.c[1], a = (qx * s.v[1] - qy * s.v[0]) / det, c = (qy * s.u[0] - qx * s.u[1]) / det; if (Math.abs(a) < S / 2 && Math.abs(c) < S / 2) { if (s.f === goal) onPick(s.f, s.col, s.row); else { goal = s.f; onFace(goal); } break; } } if (goal < 0) goal = near(); } else { if (performance.now() - d.t > 80) spin = [0, 0]; goal = -1; } run(); };
  new ResizeObserver(size).observe(stage);
  return { face(f) { goal = f; spin = [0, 0]; idle = 0; run(); }, paint(p, b, i) { pics = p; body = b; inner = i; size(); }, show(v) { on = v; if (v) { size(); run(); } }, twist };
}
