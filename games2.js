// Logik, Denken und Züge
/* ---------- Logik ---------- */
const crown = svg('<path fill="currentColor" d="M3 8l4.500 3.500L12 5l4.500 6.500L21 8l-2 11H5z"/>'), cross = svg('<path d="M8 8l8 8M16 8l-8 8"/>');
const sides = (i, n) => { const r = i / n | 0, c = i % n, o = []; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
function queens(a, n, max = 2) { const out = [], pos = []; (function go(r, cols, regs) { if (r === n) { out.push([...pos]); return out.length >= max; } for (let c = 0; c < n; c++) { const g = a[r * n + c]; if (cols >> c & 1 || regs >> g & 1 || r && Math.abs(pos[r - 1] - c) < 2) continue; pos[r] = c; if (go(r + 1, cols | 1 << c, regs | 1 << g)) return true; } })(0, 0, 0); return out; }
function joined(a, n, g, without) { const cells = range(n * n).filter(i => a[i] === g && i !== without); if (!cells.length) return false; const seen = new Set([cells[0]]), q = [cells[0]]; while (q.length) for (const j of sides(q.pop(), n)) if (a[j] === g && j !== without && !seen.has(j)) { seen.add(j); q.push(j); } return seen.size === cells.length; }
GAMES.damen = {
  cat: 3, name: 'Damen', icon: '<path d="M3 8l4.500 3.500L12 5l4.500 6.500L21 8l-2 11H5z"/>',
  rule: 'Setze in jede Zeile, jede Spalte und jede Farbfläche genau eine Dame. Zwei Damen dürfen sich nie berühren, auch nicht über Eck. Einmal tippen setzt ein Kreuz, zweimal eine Dame.',
  lv: ['6 × 6 Felder', '7 × 7 Felder', '8 × 8 Felder'],
  make(l, R) {
    const n = l + 6;
    for (;;) {
      const z = []; if (!(function go(r) { if (r === n) return true; for (const c of R.mix(range(n))) if (!z.includes(c) && (!r || Math.abs(z[r - 1] - c) > 1)) { z[r] = c; if (go(r + 1)) return true; z.length = r; } return false; })(0)) continue;
      const a = Array(n * n).fill(-1); z.forEach((c, r) => a[r * n + c] = r); let left = n * n - n;
      while (left) { const i = R.int(0, n * n - 1); if (a[i] < 0) continue; const o = sides(i, n).filter(j => a[j] < 0); if (o.length) { a[R.pick(o)] = a[i]; left--; } }
      for (let t = 0; t < 150; t++) {
        const s = queens(a, n); if (s.length === 1 && same(s[0], z)) return { n, a, z };
        const other = s.find(x => !same(x, z)); let ok = false;
        for (const r of R.mix(range(n).filter(r => other[r] !== z[r]))) { const i = r * n + other[r], g = R.mix(sides(i, n)).find(j => a[j] !== a[i]); if (g != null && joined(a, n, a[i], i)) { a[i] = a[g]; ok = true; break; } } if (!ok) break;
      }
    }
  },
  init: p => ({ v: Array(p.n * p.n).fill(0) }),
  view(el, pad, p, s, a) {
    const n = p.n, b = board(el, n, n, 'queens'), cells = p.a.map((g, i) => { const c = E('button', 'z' + g, '', () => { if (a.over()) return; a.move(() => s.v[i] = (s.v[i] + 1) % 3); done(); }); const r = i / n | 0, k = i % n; if (k < n - 1 && p.a[i + 1] !== g) c.classList.add('r'); if (r < n - 1 && p.a[i + n] !== g) c.classList.add('b'); c.setAttribute('aria-label', `Zeile ${r + 1}, Spalte ${k + 1}`); b.append(c); return c; });
    pad.append(E('p', 'note', 'Tippen: Kreuz, dann Dame, dann leer'));
    const q = () => range(n * n).filter(i => s.v[i] === 2), clash = (i, j) => i !== j && ((i / n | 0) === (j / n | 0) || i % n === j % n || p.a[i] === p.a[j] || Math.abs((i / n | 0) - (j / n | 0)) < 2 && Math.abs(i % n - j % n) < 2), done = () => { const l = q(); if (l.length === n && !l.some(i => l.some(j => clash(i, j)))) a.win(); };
    return { draw() { const l = q(); cells.forEach((c, i) => { if (c.dataset.v !== '' + s.v[i]) { c.dataset.v = s.v[i]; c.innerHTML = ['', cross, crown][s.v[i]]; } c.classList.toggle('bad', s.v[i] === 2 && l.some(j => clash(i, j))); }); },
      hint() { const bad = q().find(i => p.z[i / n | 0] !== i % n); if (bad != null) { a.move(() => s.v[bad] = 1); a.say('Diese Dame stand falsch, ich habe sie entfernt.'); return; } const r = range(n).filter(r => s.v[r * n + p.z[r]] !== 2).sort((x, y) => p.a.filter(g => g === x).length - p.a.filter(g => g === y).length)[0]; a.move(() => s.v[r * n + p.z[r]] = 2); a.say('Hier steht eine Dame.'); done(); } };
  }
};

const rowsFor = {}; const goodRows = n => rowsFor[n] ||= range(2 ** n).map(x => range(n).map(i => x >> i & 1)).filter(r => sum(r) === n / 2 && !r.some((v, i) => i > 1 && r[i - 1] === v && r[i - 2] === v));
function sunCount(v, n, max, R) {
  const opts = range(n).map(r => goodRows(n).filter(o => o.every((x, c) => v[r * n + c] < 0 || v[r * n + c] === x))), out = [], g = [];
  (function go(r) { if (r === n) { out.push(g.flat()); return out.length >= max; } for (const o of R ? R.mix(opts[r]) : opts[r]) { let ok = true; for (let c = 0; c < n && ok; c++) { const x = o[c]; if (r > 1 && g[r - 1][c] === x && g[r - 2][c] === x) ok = false; let k = 1; for (let i = 0; i < r; i++) k += g[i][c] === x; if (k > n / 2) ok = false; } if (!ok) continue; g[r] = o; if (go(r + 1)) return true; g.length = r; } })(0); return out;
}
const SUN = '<svg viewBox="0 0 24 24" class="sun"><circle cx="12" cy="12" r="8.500"/></svg>', MOON = '<svg viewBox="0 0 24 24" class="moon"><path d="M20 14.500A8.700 8.700 0 1 1 10 3.700a7 7 0 0 0 10 10.800z"/></svg>';
GAMES.mond = {
  cat: 3, name: 'Sonne & Mond', icon: '<path d="M20 14.500A8.700 8.700 0 1 1 10 3.700a7 7 0 0 0 10 10.800z"/>',
  rule: 'Jede Zeile und jede Spalte bekommt gleich viele Sonnen und Monde. Es dürfen nie drei gleiche nebeneinander oder untereinander stehen. Tippen wechselt zwischen Sonne, Mond und leer.',
  lv: ['6 × 6 Felder', '8 × 8 Felder', '8 × 8 Felder, wenig vorgegeben'],
  make(l, R) { const n = l ? 8 : 6, z = sunCount(Array(n * n).fill(-1), n, 1, R)[0], g = [...z], goal = [12, 24, 0][l]; let left = n * n; for (const i of R.mix(range(n * n))) { if (left <= goal) break; g[i] = -1; if (sunCount(g, n, 2).length > 1) g[i] = z[i]; else left--; } return { n, g, z }; },
  init: p => ({ v: [...p.g] }),
  view(el, pad, p, s, a) {
    const n = p.n, b = board(el, n, n, 'suns'), cells = p.g.map((g, i) => { const c = E('button', g >= 0 ? 'fix' : '', '', () => { if (a.over() || g >= 0) return; a.move(() => s.v[i] = s.v[i] === -1 ? 1 : s.v[i] === 1 ? 0 : -1); done(); }); c.setAttribute('aria-label', `Zeile ${(i / n | 0) + 1}, Spalte ${i % n + 1}`); b.append(c); return c; });
    pad.append(E('p', 'note', `Je Zeile und Spalte ${n / 2} Sonnen und ${n / 2} Monde`));
    const bad = () => { const o = new Set; for (let k = 0; k < n; k++) for (const line of [range(n).map(i => k * n + i), range(n).map(i => i * n + k)]) { for (const x of [0, 1]) { const w = line.filter(i => s.v[i] === x); if (w.length > n / 2) w.forEach(i => o.add(i)); } line.forEach((i, j) => { if (j > 1 && s.v[i] >= 0 && s.v[i] === s.v[line[j - 1]] && s.v[i] === s.v[line[j - 2]]) [i, line[j - 1], line[j - 2]].forEach(x => o.add(x)); }); } return o; }, done = () => { if (same(s.v, p.z)) a.win(); };
    return { draw() { const o = bad(); cells.forEach((c, i) => { if (c.dataset.v !== '' + s.v[i]) { c.dataset.v = s.v[i]; c.innerHTML = s.v[i] < 0 ? '' : s.v[i] ? SUN : MOON; } c.classList.toggle('bad', o.has(i)); }); },
      hint() { const w = range(n * n).find(i => s.v[i] >= 0 && s.v[i] !== p.z[i]), i = w ?? Rng(s.v.join()).pick(range(n * n).filter(i => s.v[i] < 0)); if (i == null) return false; a.move(() => s.v[i] = p.z[i]); a.say(w != null ? 'Dieses Feld war falsch, ich habe es gedreht.' : `Hier kommt ${p.z[i] ? 'eine Sonne' : 'ein Mond'} hin.`); done(); } };
  }
};

const runs = l => { const r = []; let k = 0; for (const v of [...l, 0]) if (v === 1) k++; else if (k) { r.push(k); k = 0; } return r.length ? r : [0]; };
const lineMemo = {}; const linesOf = n => lineMemo[n] ||= range(2 ** n).reduce((m, x) => { const l = range(n).map(i => x >> i & 1); (m[runs(l)] ||= []).push(l); return m; }, {});
function pixelSolve(R, C) { const n = R.length, g = Array(n * n).fill(-1); let go = true; while (go) { go = false; for (let k = 0; k < 2 * n; k++) { const id = range(n).map(i => k < n ? k * n + i : i * n + k - n), o = (linesOf(n)[(k < n ? R[k] : C[k - n])] || []).filter(l => l.every((v, i) => g[id[i]] < 0 || g[id[i]] === v)); if (!o.length) return null; id.forEach((c, i) => { if (g[c] < 0 && o.every(l => l[i] === o[0][i])) { g[c] = o[0][i]; go = true; } }); } } return g.includes(-1) ? null : g; }
GAMES.pixel = {
  cat: 3, name: 'Pixelwesen', icon: '<path d="M8 3h2v3h4V3h2v3h3v5h2v5h-2v4h-4v-3H9v3H5v-4H3v-5h2V6h3z"/><path d="M9 11h.01M15 11h.01"/>',
  rule: 'Die Zahlen am Rand sagen, wie viele Kästchen hintereinander gefüllt sind. „2 1“ heißt: erst zwei, dann mindestens eine Lücke, dann eins. In jedem Rätsel versteckt sich ein kleines Wesen. Du kannst auch über mehrere Felder wischen.',
  lv: ['6 × 6 Felder', '8 × 8 Felder', '10 × 10 Felder'],
  make(l, R) {
    const n = 6 + l * 2, h = n / 2;
    for (;;) {
      const g = Array(n * n).fill(0), set = (r, c, v) => { g[r * n + c] = g[r * n + n - 1 - c] = v; }, er = R.int(l ? 2 : 1, h - 1), ec = l ? R.int(1, h - 2) : 1;
      for (let r = 0; r < n; r++) for (let c = 0; c < h; c++) set(r, c, R.f() < (r === 0 || r === n - 1 ? .42 : .38 + .42 * c / (h - 1) + (r > 0 && r < n - 2 ? .12 : 0)) ? 1 : 0);
      for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (ec + x < h && (y === 0 || x === 0)) set(er + y, ec + x, 1); set(er, ec, 0);
      const fill = sum(g), seen = new Set, first = g.findIndex(v => v), q = [first]; seen.add(first); while (q.length) for (const j of sides(q.pop(), n)) if (g[j] && !seen.has(j)) { seen.add(j); q.push(j); }
      if (seen.size !== fill || fill > n * n * .72 || range(n).some(r => !g.slice(r * n, r * n + n).includes(1)) || range(n).some(c => !range(n).some(r => g[r * n + c]))) continue;
      const Z = range(n).map(r => runs(g.slice(r * n, r * n + n))), S = range(n).map(c => runs(range(n).map(r => g[r * n + c]))); if (pixelSolve(Z, S)) return { n, z: g, Z, S, eye: [er * n + ec, er * n + n - 1 - ec] };
    }
  },
  init: p => ({ v: Array(p.n * p.n).fill(0), m: 1 }),
  view(el, pad, p, s, a) {
    const n = p.n, edge = Math.max(...p.Z.map(k => k.length), ...p.S.map(k => k.length)) * .64 + .5, b = board(el, n + edge, n + edge, 'pix'); b.style.setProperty('--e', edge); b.style.setProperty('--n', n); const top = [], side = [], cells = []; b.append(E('div'));
    p.S.forEach(k => { const d = E('div', 'hu'); k.forEach(x => d.append(E('span', '', x))); top.push(d); b.append(d); });
    p.Z.forEach((k, r) => { const d = E('div', 'hl'); k.forEach(x => d.append(E('span', '', x))); side.push(d); b.append(d); for (let c = 0; c < n; c++) { const i = r * n + c, e = E('div', 'px'); e.dataset.i = i; if (c && c % 5 === 0 && n > 8) e.classList.add('l'); if (r && r % 5 === 0 && n > 8) e.classList.add('t'); cells[i] = e; b.append(e); } });
    const row = pad.appendChild(E('div', 'seg')), mb = [['Füllen', 1], ['Kreuz', 2]].map(([t, m]) => { const x = E('button', '', t, () => { s.m = m; a.draw(); }); row.append(x); return [x, m]; });
    let to = null, base;
    const at = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.px'); return t && b.contains(t) ? +t.dataset.i : null; };
    b.onpointerdown = e => { const i = at(e); if (i == null || a.over()) return; e.preventDefault(); b.setPointerCapture(e.pointerId); base = s.v[i]; to = base === s.m ? 0 : s.m; a.move(() => s.v[i] = to); };
    b.onpointermove = e => { if (to == null) return; const i = at(e); if (i != null && s.v[i] !== to && (s.v[i] === base || to === 0)) { s.v[i] = to; a.draw(); } };
    b.onpointerup = b.onpointercancel = () => { if (to == null) return; to = null; a.keep(); done(); };
    const done = () => { if (s.v.every((v, i) => (v === 1) === !!p.z[i])) a.win('Ein neues Pixelwesen!'); };
    return { draw() {
      cells.forEach((c, i) => { if (c.dataset.v !== '' + s.v[i]) { c.dataset.v = s.v[i]; c.innerHTML = s.v[i] === 2 ? cross : ''; } c.classList.toggle('eye', a.over() && p.eye.includes(i)); }); b.classList.toggle('won', a.over());
      p.Z.forEach((k, r) => side[r].classList.toggle('done', same(runs(s.v.slice(r * n, r * n + n)), k))); p.S.forEach((k, c) => top[c].classList.toggle('done', same(runs(range(n).map(r => s.v[r * n + c])), k))); mb.forEach(([x, m]) => x.setAttribute('aria-pressed', s.m === m));
    }, hint() { const bad = range(n * n).filter(i => s.v[i] && (s.v[i] === 1) !== !!p.z[i]), i = bad[0] ?? Rng(s.v.join()).pick(range(n * n).filter(i => p.z[i] && s.v[i] !== 1)); if (i == null) return false; a.move(() => s.v[i] = p.z[i] ? 1 : 2); a.say(bad.length ? 'Dieses Feld war falsch, ich habe es verbessert.' : 'Dieses Feld ist gefüllt.'); done(); } };
  }
};

/* ---------- Denken ---------- */
const TRAITS = [
  { n: 'Tier', v: ['hat', 'den Hund|die Katze|den Hasen|das Pferd'], s: 'Hund|Katze|Hase|Pferd' },
  { n: 'Getränk', v: ['trinkt', 'den Tee|den Kaffee|den Saft|den Kakao'], s: 'Tee|Kaffee|Saft|Kakao' },
  { n: 'Hut', v: ['trägt', 'den roten Hut|den blauen Hut|den grünen Hut|den gelben Hut'], s: 'Rot|Blau|Grün|Gelb' },
  { n: 'Musik', v: ['spielt', 'die Geige|die Flöte|die Trommel|die Harfe'], s: 'Geige|Flöte|Trommel|Harfe' }];
const FOLK = 'Anna Ben Clara David Emma Finn Greta Hugo Ida Jonas Klara Leo Mia Noah Paula Tom'.split(' ');
const perms = n => n === 1 ? [[0]] : perms(n - 1).flatMap(p => range(n).map(i => [...p.slice(0, i), n - 1, ...p.slice(i)]));
GAMES.detektiv = {
  cat: 4, name: 'Detektiv', icon: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  rule: 'Einige Leute stehen in einer Reihe. Finde mit den Hinweisen heraus, wer wo steht und was zu wem gehört. Tippe auf ein Feld und wähle dann die Antwort. Erledigte Hinweise kannst du durch Antippen abhaken. Links und rechts gelten so, wie du die Tabelle siehst.',
  lv: ['3 Personen', '4 Personen', '4 Personen und mehr Merkmale'],
  make(l, R) {
    const n = l ? 4 : 3, names = R.mix(FOLK).slice(0, n), T = R.mix(TRAITS).slice(0, l === 2 ? 3 : 2), cats = [{ n: 'Name', o: names }, ...T.map(t => { const pick = R.mix(range(4)).slice(0, n); return { n: t.n, verb: t.v[0], ob: pick.map(i => t.v[1].split('|')[i]), o: pick.map(i => t.s.split('|')[i]) }; })];
    const K = cats.length, P = perms(n), z = cats.map(() => R.pick(P)); // z[k][w] = Platz von Wert w
    const who = (k, w) => k ? `wer ${cats[k].ob[w]} ${cats[k].verb}` : names[w], dat = (k, w) => k ? `der Person, die ${cats[k].ob[w]} ${cats[k].verb}` : names[w], up = s => s[0].toUpperCase() + s.slice(1), subj = (k, w) => up(who(k, w)) + (k ? ',' : ''), all = [];
    const add = (t, f, hard = 0) => { if (f(z)) all.push({ t, f, hard }); };
    for (let k = 0; k < K; k++) for (let w = 0; w < n; w++) {
      for (let i = 0; i < n; i++) add(`${subj(k, w)} steht auf Platz ${i + 1}.`, a => a[k][w] === i, 2);
      add(`${subj(k, w)} steht nicht am Rand.`, a => a[k][w] > 0 && a[k][w] < n - 1); add(`${subj(k, w)} steht ganz außen.`, a => a[k][w] === 0 || a[k][w] === n - 1);
      for (let m = 0; m < K; m++) if (m !== k) for (let x = 0; x < n; x++) {
        if (m > k) { add(`${subj(k, w)} ${cats[m].verb} ${cats[m].ob[x]}.`, a => a[k][w] === a[m][x], 1); add(`${subj(k, w)} ${cats[m].verb} nicht ${cats[m].ob[x]}.`, a => a[k][w] !== a[m][x]); add(`${subj(k, w)} steht direkt neben ${dat(m, x)}.`, a => Math.abs(a[k][w] - a[m][x]) === 1); }
        add(`${subj(k, w)} steht irgendwo links von ${dat(m, x)}.`, a => a[k][w] < a[m][x]); add(`${subj(k, w)} steht direkt rechts neben ${dat(m, x)}.`, a => a[k][w] === a[m][x] + 1);
      }
    }
    let world = [[]]; for (let k = 0; k < K; k++) world = world.flatMap(a => P.map(p => [...a, p]));
    let left = world, use = []; const spare = { 2: 1, 1: [2, 2, 2][l] };
    for (const c of R.mix(all)) { if (c.hard && spare[c.hard] <= 0) continue; const m = left.filter(c.f); if (m.length < left.length * .8) { left = m; use.push(c); if (c.hard) spare[c.hard]--; if (left.length === 1) break; } }
    if (left.length > 1) for (const c of R.mix(all)) { const m = left.filter(c.f); if (m.length < left.length) { left = m; use.push(c); if (m.length === 1) break; } }
    for (const c of [...use]) { const rest = use.filter(x => x !== c); let k = 0; for (const w of world) if (rest.every(x => x.f(w)) && ++k > 1) break; if (k === 1) use = rest; }
    return { n, cats: cats.map(c => ({ n: c.n, o: c.o })), z: z.map(q => range(n).map(i => q.indexOf(i))), clues: R.mix(use).map(c => c.t.replace(/,\.$/, '.')) };
  },
  init: p => ({ v: p.cats.map(() => Array(p.n).fill(-1)), k: 0, i: 0, off: [] }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'case')), list = E('ol', 'clues'), t = E('div', 'table'); t.style.setProperty('--c', p.n); box.append(list, t); const pick = pad.appendChild(E('div', 'chips'));
    p.clues.forEach((c, i) => { const li = E('li'), b = E('button', '', c, () => { s.off = s.off.includes(i) ? s.off.filter(x => x !== i) : [...s.off, i]; a.draw(); a.keep(); }); li.append(b); list.append(li); });
    t.append(E('span')); range(p.n).forEach(i => t.append(E('b', '', 'Platz ' + (i + 1))));
    const cells = p.cats.map((c, k) => { t.append(E('b', 'nm', c.n)); return range(p.n).map(i => { const b = E('button', '', '', () => { if (a.over()) return; s.k = k; s.i = i; a.draw(); }); t.append(b); return b; }); });
    const full = () => s.v.every(r => !r.includes(-1)), done = () => { if (!full()) return; if (s.v.every((r, k) => same(r, p.z[k]))) a.win('Fall gelöst!'); else a.no('Noch passt nicht alles zu den Hinweisen.'); };
    return { draw() {
      cells.forEach((r, k) => r.forEach((b, i) => { const v = s.v[k][i]; b.textContent = v < 0 ? '' : p.cats[k].o[v]; b.classList.toggle('sel', !a.over() && s.k === k && s.i === i); })); [...list.children].forEach((li, i) => li.classList.toggle('off', s.off.includes(i)));
      pick.replaceChildren(...p.cats[s.k].o.map((o, w) => { const b = E('button', '', o, () => { if (a.over()) return; a.move(() => { const r = s.v[s.k]; if (r[s.i] === w) r[s.i] = -1; else { const j = r.indexOf(w); if (j >= 0) r[j] = -1; r[s.i] = w; if (r.includes(-1)) s.i = r.indexOf(-1); else { const k = s.v.findIndex(r => r.includes(-1)); if (k >= 0) { s.k = k; s.i = s.v[k].indexOf(-1); } } } }); done(); }); b.classList.toggle('used', s.v[s.k].includes(w)); return b; }));
    }, hint() { const all = p.z.flatMap((r, k) => r.map((w, i) => [k, i, w])), h = all.find(([k, i, w]) => s.v[k][i] >= 0 && s.v[k][i] !== w) || all.find(([k, i]) => s.v[k][i] < 0); if (!h) return false; const [k, i, w] = h; a.move(() => { const j = s.v[k].indexOf(w); if (j >= 0) s.v[k][j] = -1; s.v[k][i] = w; s.k = k; s.i = i; }); a.say(`${p.cats[k].o[w]} gehört zu Platz ${i + 1}.`); done(); } };
  }
};

GAMES.luegner = {
  cat: 4, name: 'Lügner', icon: '<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M9.500 8.500l5 4M14.500 8.500l-5 4"/>',
  rule: 'Jede Person sagt entweder immer die Wahrheit oder lügt immer. Wer lügt, dessen Aussage ist falsch. Tippe auf die Personen, um sie einzuordnen, und prüfe dann. Du hast zwei Versuche.',
  lv: ['3 Personen', '4 Personen', '5 Personen'],
  make(l, R) {
    const n = l + 3, names = R.mix(FOLK).slice(0, n).sort(), zahl = ['keiner', 'eine Person', 'zwei', 'drei', 'vier'];
    const kinds = [ // Text und Prüfung, t[i] = sagt die Wahrheit
      (x, y) => [`${names[x]} lügt.`, t => !t[x]], (x, y) => [`${names[x]} sagt die Wahrheit.`, t => t[x]], (x, y) => [`${names[x]} und ${names[y]} lügen beide.`, t => !t[x] && !t[y]],
      (x, y) => [`Von ${names[x]} und ${names[y]} lügt genau eine Person.`, t => t[x] !== t[y]], (x, y) => [`Wenigstens eine Person von ${names[x]} und ${names[y]} ist ehrlich.`, t => t[x] || t[y]],
      () => { const k = R.int(1, n - 1); return [`Genau ${zahl[k]} von uns ${k === 1 ? 'lügt' : 'lügen'}.`, t => t.filter(v => !v).length === k]; }, () => { const k = R.int(2, n - 1); return [`Mindestens ${zahl[k]} von uns lügen.`, t => t.filter(v => !v).length >= k]; }];
    for (;;) {
      const say = range(n).map(i => { const o = R.mix(range(n).filter(j => j !== i)); return R.pick(kinds)(o[0], o[1]); }); if (new Set(say.map(s => s[0])).size < n) continue;
      const fit = range(2 ** n).map(x => range(n).map(i => !!(x >> i & 1))).filter(t => say.every(([, f], i) => !!f(t) === t[i])); if (fit.length === 1 && fit[0].includes(true) && fit[0].includes(false)) return { names, say: say.map(s => s[0]), z: fit[0].map(v => v ? 1 : 2) };
    }
  },
  init: p => ({ v: p.names.map(() => 0), miss: 0 }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'folk')), rows = p.names.map((nm, i) => { const b = E('button', '', null, () => { if (!a.over()) a.move(() => s.v[i] = (s.v[i] + 1) % 3); }), f = E('i', 'face', nm[0]), d = E('div'); d.append(E('b', '', nm), E('p', '', `„${p.say[i].replace(/\.$/, '')}.“`)); const tag = E('span', 'tag'); b.append(f, d, tag); box.append(b); return [b, tag]; });
    const ok = pad.appendChild(E('button', 'big', 'Prüfen', () => { if (a.over()) return; if (same(s.v, p.z)) return a.win('Durchschaut!'); s.miss++; if (s.miss < 2) { a.keep(); return a.no('Das passt nicht zusammen. Noch ein Versuch.'); } s.v = [...p.z]; a.move(() => {}); a.lose('So wäre es richtig gewesen.'); }));
    return { draw() { rows.forEach(([b, t], i) => { b.dataset.v = s.v[i]; t.textContent = ['?', 'ehrlich', 'lügt'][s.v[i]]; }); ok.disabled = s.v.includes(0); },
      hint() { const i = range(p.z.length).find(i => s.v[i] !== p.z[i]); if (i == null) return a.say('Alles richtig, du kannst prüfen.'), false; a.move(() => s.v[i] = p.z[i]); a.say(`${p.names[i]} ${p.z[i] === 1 ? 'sagt die Wahrheit' : 'lügt'}.`); } };
  }
};

const SHAPES = ['<circle cx="12" cy="12" r="5"/>', '<path d="M12 6l6 11H6z"/>', '<rect x="7.500" y="7.500" width="9" height="9"/>', '<path d="M12 5.500l5 6.500-5 6.500L7 12z"/>', '<path d="M10 6h4v4h4v4h-4v4h-4v-4H6v-4h4z"/>', '<path d="M12 5l2 5h5l-4 3.500 1.500 5.500-4.500-3.200L7.500 19 9 13.500 5 10h5z"/>', '<path d="M5 14a7 7 0 0 1 14 0z"/>'];
const peg = c => `<svg viewBox="0 0 24 24" class="peg p${c}"><circle cx="12" cy="12" r="11"/><g>${SHAPES[c]}</g></svg>`;
GAMES.code = {
  cat: 4, name: 'Farbcode', icon: '<circle cx="7" cy="7" r="3.500"/><circle cx="17" cy="7" r="3.500"/><circle cx="7" cy="17" r="3.500"/><circle cx="17" cy="17" r="3.500"/>',
  rule: 'Knacke den geheimen Farbcode. Nach jedem Versuch siehst du: Ein voller Punkt heißt, eine Farbe sitzt richtig. Ein Ring heißt, eine Farbe kommt vor, aber an anderer Stelle. Welche gemeint ist, verraten die Punkte nicht.',
  lv: ['4 Plätze, 5 Farben, keine doppelt', '4 Plätze, 6 Farben, auch doppelt', '5 Plätze, 7 Farben, auch doppelt'], noUndo: 1,
  make(l, R) { const n = l === 2 ? 5 : 4, c = l + 5; return { n, c, z: l ? range(n).map(() => R.int(0, c - 1)) : R.mix(range(c)).slice(0, n) }; }, init: () => ({ g: [], cur: [], tip: 0 }),
  view(el, pad, p, s, a) {
    const max = 8, box = el.appendChild(E('div', 'code')), keys = pad.appendChild(E('div', 'pegs')), row = pad.appendChild(E('div', 'row2'));
    range(p.c).forEach(c => { const b = E('button', '', '', () => { if (!a.over() && s.cur.length < p.n) a.move(() => s.cur.push(c)); }); b.innerHTML = peg(c); b.setAttribute('aria-label', 'Farbe ' + (c + 1)); keys.append(b); });
    const back = E('button', 'plain', 'Zurück', () => { if (!a.over()) a.move(() => s.cur.pop()); }), ok = E('button', 'big', 'Prüfen', () => { if (a.over() || s.cur.length < p.n) return; const g = s.cur; s.cur = []; s.g.push(g); a.move(() => {}); if (same(g, p.z)) a.win('Code geknackt!'); else if (s.g.length === max) a.lose('Das war der Code:'); }); row.append(back, ok);
    const rate = g => { const m = marks(g, p.z); return [m.filter(x => x === 2).length, m.filter(x => x === 1).length]; };
    return { draw() {
      box.replaceChildren(...range(max).map(r => { const d = E('div', 'line' + (r === s.g.length && !a.over() ? ' now' : '')), g = s.g[r] || (r === s.g.length ? s.cur : []); d.innerHTML = `<div class="slots">${range(p.n).map(i => g[i] == null ? '<i class="hole"></i>' : peg(g[i])).join('')}</div><div class="fb">${s.g[r] ? (([x, y]) => range(p.n).map(i => `<i class="${i < x ? 'hit' : i < x + y ? 'near' : ''}"></i>`).join(''))(rate(g)) : ''}</div>`; return d; }));
      if (a.over() === 'lose') { const d = E('div', 'line now'); d.innerHTML = `<div class="slots">${p.z.map(peg).join('')}</div><div class="fb"></div>`; box.lastChild.replaceWith(d); } ok.disabled = s.cur.length < p.n; back.disabled = !s.cur.length;
    }, hint() { if (s.tip >= p.n - 1) return a.say('Mehr verrate ich nicht.'), false; a.say(`Platz ${s.tip + 1} hat ${['Rot', 'Gelb', 'Grün', 'Blau', 'Lila', 'Orange', 'Türkis'][p.z[s.tip]]}.`); s.tip++; } };
  }
};

/* ---------- Züge ---------- */
GAMES.licht = {
  cat: 5, name: 'Lichter aus', icon: '<path d="M9 18h6M10 21h4M8.500 14.500A6 6 0 1 1 15.500 14.500c-.6.600-1 1.500-1 2.500h-5c0-1-.4-1.900-1-2.500z"/>',
  rule: 'Schalte alle Lichter aus. Tippst du auf ein Feld, wechselt es zusammen mit den Feldern darüber, darunter, links und rechts.',
  lv: ['3 × 3 Felder', '4 × 4 Felder', '5 × 5 Felder'],
  make(l, R) { const n = l + 3, k = [3, 5, 8][l]; for (;;) { const z = R.mix(range(n * n)).slice(0, k), v = Array(n * n).fill(0); z.forEach(i => [i, ...sides(i, n)].forEach(j => v[j] ^= 1)); if (sum(v) > n) return { n, v, z: z.sort((a, b) => a - b) }; } },
  init: p => ({ v: [...p.v], z: [...p.z], k: 0 }),
  view(el, pad, p, s, a) {
    const n = p.n, b = board(el, n, n, 'lamps'), cells = p.v.map((_, i) => { const c = E('button', '', '', () => press(i)); c.setAttribute('aria-label', `Zeile ${(i / n | 0) + 1}, Spalte ${i % n + 1}`); b.append(c); return c; }), note = pad.appendChild(E('p', 'note'));
    let tip = -1; function press(i) { if (a.over()) return; tip = -1; a.move(() => { [i, ...sides(i, n)].forEach(j => s.v[j] ^= 1); s.z = s.z.includes(i) ? s.z.filter(x => x !== i) : [...s.z, i]; s.k++; }); if (!sum(s.v)) a.win(`Alles dunkel nach ${s.k} Zügen.`); }
    return { draw() { cells.forEach((c, i) => { c.classList.toggle('on', !!s.v[i]); c.classList.toggle('tip', i === tip); c.setAttribute('aria-pressed', !!s.v[i]); }); note.textContent = `${s.k} ${s.k === 1 ? 'Zug' : 'Züge'}, möglich in ${p.z.length}`; }, hint() { tip = s.z[0]; a.draw(); a.say('Tippe auf das umrandete Feld.'); } };
  }
};

function sortSolve(t0) {
  const key = t => t.map(x => x.join('')).sort().join('|'), seen = new Set; let steps = 0;
  return (function go(t, path) {
    if (t.every(x => !x.length || x.length === 4 && x.every(c => c === x[0]))) return path; const k = key(t); if (seen.has(k) || ++steps > 20000) return null; seen.add(k);
    for (let i = 0; i < t.length; i++) { const x = t[i]; if (!x.length || x.length === 4 && x.every(c => c === x[0])) continue; const c = x.at(-1), mono = x.every(v => v === c); let usedEmpty = false;
      for (let j = 0; j < t.length; j++) { const y = t[j]; if (i === j || y.length > 3 || y.length && y.at(-1) !== c) continue; if (!y.length) { if (mono || usedEmpty) continue; usedEmpty = true; }
        const u = t.map(v => [...v]); pour(u, i, j); const r = go(u, [...path, [i, j]]); if (r) return r; } }
    return null;
  })(t0, []);
}
function pour(t, i, j) { const c = t[i].at(-1); let k = 0; while (t[i].at(-1) === c && t[i].length && t[j].length < 4) { t[j].push(t[i].pop()); k++; } return k; }
GAMES.sortieren = {
  cat: 5, name: 'Farben sortieren', icon: '<path d="M5 3v14a3 3 0 0 0 6 0V3M13 3v14a3 3 0 0 0 6 0V3M5 11h6M13 14h6"/>',
  rule: 'Sortiere die Farben, bis jedes Glas nur noch eine Farbe enthält. Tippe auf ein Glas und dann auf das Ziel. Umfüllen geht nur in ein leeres Glas oder auf die gleiche Farbe, und höchstens vier Schichten passen hinein.',
  lv: ['4 Farben', '5 Farben', '7 Farben'],
  make(l, R) { const n = [4, 5, 7][l]; for (;;) { const m = R.mix(range(n * 4).map(i => i >> 2)), t = [...range(n).map(i => m.slice(i * 4, i * 4 + 4)), [], []]; if (t.some(x => x.length && x.every(c => c === x[0]))) continue; if (sortSolve(t)) return { t }; } },
  init: p => ({ t: p.t.map(x => [...x]), x: -1, k: 0 }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'tubes n' + p.t.length)), note = pad.appendChild(E('p', 'note')), full = x => x.length === 4 && x.every(c => c === x[0]);
    const tubes = p.t.map((_, i) => { const b = E('button', '', '', () => tap(i)); b.setAttribute('aria-label', 'Glas ' + (i + 1)); box.append(b); return b; });
    function tap(i) { if (a.over()) return; const t = s.t; if (s.x < 0) { if (t[i].length && !full(t[i])) { s.x = i; a.draw(); } return; } if (s.x === i) { s.x = -1; return a.draw(); }
      if (t[i].length > 3 || t[i].length && t[i].at(-1) !== t[s.x].at(-1)) { s.x = t[i].length && !full(t[i]) ? i : -1; return a.draw(); }
      const x = s.x; a.move(() => { pour(t, x, i); s.x = -1; s.k++; }, { x: -1 }); if (full(t[i])) a.good(); if (t.every(x => !x.length || full(x))) a.win(`Sortiert in ${s.k} Zügen.`); }
    return { draw() { tubes.forEach((b, i) => { b.className = (i === s.x ? 'up ' : '') + (full(s.t[i]) ? 'full' : ''); const h = s.t[i].map((c, k) => `<i class="l${c}"></i>`).join(''); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = `<span>${h}</span>`; } }); note.textContent = `${s.k} ${s.k === 1 ? 'Zug' : 'Züge'}`; },
      hint() { const r = sortSolve(s.t); if (!r?.length) return a.say('So geht es nicht mehr auf. Nimm Züge zurück.'), false; s.x = r[0][0]; a.draw(); a.say(`Fülle Glas ${r[0][0] + 1} in Glas ${r[0][1] + 1}${s.t[r[0][1]].length ? '' : ' (leer)'}.`); } };
  }
};

// Ausparken: 36 Zeichen je Rätsel, A ist das rote Auto, das rechts aus Zeile 3 hinaus muss
const carsOf = t => [...new Set(t)].filter(c => c !== '.').sort().map(c => { const i = t.indexOf(c), n = [...t].filter(x => x === c).length, h = t[i + 1] === c && i % 6 < 5; return { r: i / 6 | 0, c: i % 6, n, h }; });
function carMoves(cars, pos) { const g = Array(36).fill(0), out = []; cars.forEach((k, i) => { for (let j = 0; j < k.n; j++) g[k.h ? k.r * 6 + pos[i] + j : (pos[i] + j) * 6 + k.c] = 1; }); cars.forEach((k, i) => { const at = q => k.h ? g[k.r * 6 + q] : g[q * 6 + k.c]; for (let q = pos[i] - 1; q >= 0 && !at(q); q--) out.push([i, q]); for (let q = pos[i] + 1; q + k.n <= 6 && !at(q + k.n - 1); q++) out.push([i, q]); }); return out; }
function parkSolve(cars, pos) { const seen = new Map([[pos.join(''), null]]); let q = [pos]; while (q.length) { const nx = []; for (const p of q) { if (p[0] === 4) { const path = []; let k = p.join(''); while (seen.get(k)) { const [m, prev] = seen.get(k); path.unshift(m); k = prev; } return path; } const pk = p.join(''); for (const m of carMoves(cars, p)) { const u = [...p]; u[m[0]] = m[1]; const k = u.join(''); if (!seen.has(k)) { seen.set(k, [m, pk]); nx.push(u); } } } q = nx; } return null; }
GAMES.parken = {
  cat: 5, name: 'Ausparken', icon: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16M6.500 16v2.500M17.500 16v2.500"/>',
  rule: 'Bring das rote Auto durch die Ausfahrt rechts. Zieh die anderen Autos aus dem Weg. Jedes fährt nur vor und zurück, nie seitwärts.',
  lv: ['Bis 9 Züge', '10 bis 14 Züge', 'Ab 15 Züge'],
  make: (l, R, n) => { const [t, k] = PARK[l][n % PARK[l].length]; return { cars: carsOf(t), n: k }; }, init: p => ({ q: p.cars.map(c => c.h ? c.c : c.r), k: 0 }),
  view(el, pad, p, s, a) {
    const b = el.appendChild(E('div', 'lot')), note = pad.appendChild(E('p', 'note')); b.append(E('i', 'exit'));
    const cars = p.cars.map((k, i) => { const e = E('div', `car ${k.h ? 'h' : 'v'} ${i ? 'k' + i % 6 : 'me'}`); e.style.width = (k.h ? k.n : 1) / .06 + '%'; e.style.height = (k.h ? 1 : k.n) / .06 + '%'; e.append(E('i')); b.append(e);
      let d = null; e.onpointerdown = ev => { if (a.over()) return; e.setPointerCapture(ev.pointerId); const m = carMoves(p.cars, s.q).filter(x => x[0] === i).map(x => x[1]); d = { x: k.h ? ev.clientX : ev.clientY, lo: Math.min(s.q[i], ...m), hi: Math.max(s.q[i], ...m), at: s.q[i], u: b.clientWidth / 6 }; e.classList.add('drag'); };
      e.onpointermove = ev => { if (d) { d.at = Math.max(d.lo, Math.min(d.hi, s.q[i] + ((k.h ? ev.clientX : ev.clientY) - d.x) / d.u)); place(e, k, d.at); } };
      e.onpointerup = e.onpointercancel = () => { if (!d) return; const q = Math.round(d.at); d = null; e.classList.remove('drag'); if (q !== s.q[i]) go(i, q); else a.draw(); }; return e; });
    const place = (e, k, q) => { e.style.left = (k.h ? q : k.c) / .06 + '%'; e.style.top = (k.h ? k.r : q) / .06 + '%'; };
    function go(i, q) { a.move(() => { s.q[i] = q; s.k++; }); if (s.q[0] === 4) a.win(s.k <= p.n ? `Perfekt, ${s.k} Züge!` : `Geschafft in ${s.k} Zügen.`); }
    let tip = -1;
    return { draw() { cars.forEach((e, i) => { place(e, p.cars[i], s.q[i]); e.classList.toggle('out', !i && a.over() === 'win'); e.classList.toggle('tip', i === tip); }); tip = -1; note.textContent = `${s.k} ${s.k === 1 ? 'Zug' : 'Züge'}, möglich in ${p.n}`; },
      hint() { const m = parkSolve(p.cars, s.q)[0]; const d = m[1] - s.q[m[0]]; tip = m[0]; go(...m); a.say(`Dieses Auto fährt ${Math.abs(d)} ${Math.abs(d) > 1 ? 'Felder' : 'Feld'} nach ${p.cars[m[0]].h ? d > 0 ? 'rechts' : 'links' : d > 0 ? 'unten' : 'oben'}.`); } };
  }
};
