// Der Würfel: sechs Seiten, eine je Kategorie. Drei Spalten für die Spiele, drei Reihen für die Stufen.
// Jede Seite ist ein fertiges Bild, das nur per CSS gedreht wird. Ohne Berührung steht er still und kostet nichts.
function Cube(stage, { onFace, onPick, still }) {
  // Jede Seite: rechts, unten, nach außen
  const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]]];
  const mul = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), T = m => [0, 1, 2].map(i => m.map(r => r[i])), app = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const rot = ([a, b, c], t) => { const s = Math.sin(t), k = Math.cos(t), o = 1 - k; return [[a * a * o + k, a * b * o - c * s, a * c * o + b * s], [a * b * o + c * s, b * b * o + k, b * c * o - a * s], [a * c * o - b * s, b * c * o + a * s, c * c * o + k]]; };
  const X = [1, 0, 0], Y = [0, 1, 0], tilt = mul(rot(X, -.42), rot(Y, -.5)), aim = f => mul(tilt, F[f]);
  const ground = stage.appendChild(document.createElement('i')); ground.className = 'ground';
  const faces = F.map(() => { const e = stage.appendChild(document.createElement('div')), cv = e.appendChild(document.createElement('canvas')), sh = e.appendChild(document.createElement('i')); e.className = 'face3'; return { e, cv, sh, sig: '' }; });
  let R = aim(0), goal = 0, S = 0, raf = 0, last = 0, on = false, drag = null, pics = [], body = '', sig = [];
  function toward(f, k) { const d = mul(aim(f), T(R)), a = Math.acos(Math.max(-1, Math.min(1, (d[0][0] + d[1][1] + d[2][2] - 1) / 2))); if (a < .006) { R = aim(f); return false; } let v = [d[2][1] - d[1][2], d[0][2] - d[2][0], d[1][0] - d[0][1]]; const l = Math.hypot(...v); v = l < 1e-4 ? Y : v.map(q => q / l); R = mul(rot(v, a * k), R); return true; }
  // Die Seite, die der Vorderseite am nächsten ist. dx, dy: Wischrichtung, in die weitergedacht wird
  const near = (dx = 0, dy = 0) => { const M = mul(rot(X, -dy), mul(rot(Y, dx), R)), z = app(tilt, [0, 0, 1]); return F.map((f, i) => { const n = app(M, f[2]); return [i, n[0] * z[0] + n[1] * z[1] + n[2] * z[2]]; }).sort((a, b) => b[1] - a[1])[0][0]; };
  const turn = (dx, dy) => { R = mul(rot(X, -dy), mul(rot(Y, dx), R)); };
  function place() {
    faces.forEach((q, f) => {
      const n = app(R, F[f][2]), seen = n[2] > .003; if (q.seen !== seen) { q.seen = seen; q.e.style.visibility = seen ? 'visible' : 'hidden'; } if (!seen) return;
      const u = app(R, F[f][0]), v = app(R, F[f][1]), h = S * 1.5; q.e.style.transform = `matrix3d(${[...u, 0, ...v, 0, ...n, 0, n[0] * h, n[1] * h, 0, 1].map(x => x.toFixed(5)).join()})`;
      q.sh.style.opacity = Math.max(0, (1 - n[2]) * .2 - .02 + Math.max(0, n[1]) * .16 - Math.max(0, -n[1]) * .06).toFixed(3);
    });
  }
  function tick(now) {
    raf = 0; if (!on) return; const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
    const busy = !drag && toward(goal, 1 - Math.exp(-6 * dt)); place(); if (busy) raf = requestAnimationFrame(tick);
  }
  const run = () => { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  // Eine Seite nur neu malen, wenn sich an ihr etwas geändert hat
  function paintFaces() {
    if (!S || !pics.length) return; const z = Math.round(S * Math.min(devicePixelRatio || 1, 3));
    faces.forEach((q, f) => { const key = z + body + sig[f]; if (q.sig === key) return; q.sig = key; const N = z * 3; q.cv.width = q.cv.height = N; const x = q.cv.getContext('2d'); x.fillStyle = body; x.beginPath(); x.roundRect(0, 0, N, N, z * .02); x.fill(); const m = z * .045; for (let i = 0; i < 9; i++) x.drawImage(pics[f](i), (i % 3) * z + m, (i / 3 | 0) * z + m, z - 2 * m, z - 2 * m); });
  }
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = Math.round(Math.min(w / 5.1, h / 5.35, 74)); if (s !== S) { S = s; stage.style.setProperty('--s', S + 'px'); } paintFaces(); place(); }
  stage.onpointerdown = e => { stage.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: 0 }; };
  stage.onpointermove = e => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = .42 / S; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
    turn(dx * k, dy * k); drag.x = e.clientX; drag.y = e.clientY; run();
  };
  stage.onpointerup = stage.onpointercancel = e => {
    if (!drag) return; const d = drag; drag = null;
    if (d.far < 8) {
      const b = stage.getBoundingClientRect(), px = e.clientX - b.left - b.width / 2, py = e.clientY - b.top - b.height / 2;
      for (let f = 0; f < 6 && e.type === 'pointerup'; f++) { const n = app(R, F[f][2]); if (n[2] <= .05) continue; const u = app(R, F[f][0]), v = app(R, F[f][1]), h = S * 1.5, qx = px - n[0] * h, qy = py - n[1] * h, det = u[0] * v[1] - u[1] * v[0], a = (qx * v[1] - qy * v[0]) / det / S + 1.5, c = (qy * u[0] - qx * u[1]) / det / S + 1.5; if (a <= 0 || a >= 3 || c <= 0 || c >= 3) continue; if (f === goal) onPick(f, a | 0, c | 0); else { goal = f; onFace(f); } break; }
    } else { const dx = e.clientX - d.x0, dy = e.clientY - d.y0, l = Math.hypot(dx, dy) || 1, far = l > 36 ? .62 : 0; goal = near(dx / l * far, dy / l * far); onFace(goal); if (still()) R = aim(goal); }
    run();
  };
  new ResizeObserver(size).observe(stage);
  return { face(f) { goal = f; if (still()) R = aim(f); run(); }, paint(p, keys, b) { pics = p; sig = keys; body = b; size(); }, show(v) { on = v; if (v) run(); } };
}
