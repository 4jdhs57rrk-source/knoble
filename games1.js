// Grundlagen und die Spiele der Kategorien Wörter und Zahlen
const $ = id => document.getElementById(id);
const E = (tag, cls, text, click) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (click) e.onclick = click; if (tag === 'button') e.type = 'button'; return e; };
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const range = n => [...Array(n).keys()], sum = a => a.reduce((x, y) => x + y, 0), same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// Zufall mit festem Startwert: Gleicher Schlüssel, gleiches Rätsel auf jedem Gerät
function Rng(key) {
  let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const f = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = { f, int: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: a => a[Math.floor(f() * a.length)], mix: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  return R;
}
const cut = (s, n) => s.match(RegExp(`.{${n}}`, 'g'));
const LEX = {}, lex = n => LEX[n] ||= new Set(cut(WORDS[n], n));
const say3 = 'Leicht Mittel Schwer'.split(' ');

function board(el, cols, rows, cls = '') { const b = E('div', 'grid ' + cls); b.style.setProperty('--c', cols); b.style.setProperty('--r', rows); el.append(b); return b; }
function keyboard(pad, press, colour = () => '') {
  const k = E('div', 'keys'), all = [];
  for (const row of ['qwertzuiopü', 'asdfghjklöä', '>yxcvbnm<']) { const r = E('div'); for (const c of row) {
    const b = E('button', '', c === '<' ? '' : c === '>' ? 'OK' : c.toUpperCase(), () => press(c)); if (c === '<') { b.innerHTML = svg('<path d="M9 5h12v14H9l-7-7zM13 9.500l5 5M18 9.500l-5 5"/>'); b.setAttribute('aria-label', 'Löschen'); }
    if (/[<>]/.test(c)) b.classList.add('wide'); else all.push([b, c]); r.append(b); } k.append(r); }
  pad.append(k); return () => all.forEach(([b, c]) => b.dataset.s = colour(c));
}
const toKey = k => k === 'Enter' ? '>' : k === 'Backspace' ? '<' : /^[a-zäöü]$/i.test(k) ? k.toLowerCase() : '';

const GAMES = {};

/* ---------- Wörter ---------- */
const marks = (g, w) => { const r = [...g].map((c, i) => c === w[i] ? 2 : 0), left = [...w].filter((c, i) => g[i] !== c); [...g].forEach((c, i) => { if (!r[i] && left.includes(c)) { r[i] = 1; left.splice(left.indexOf(c), 1); } }); return r; };
GAMES.wort = {
  cat: 1, name: 'Wortraten', icon: '<rect x="3" y="8" width="8" height="8" rx="2"/><rect x="13" y="8" width="8" height="8" rx="2"/><path d="M5.500 20h3M15.500 20h3M5.500 4h3M15.500 4h3"/>',
  rule: 'Finde das geheime Wort. Grün heißt: Der Buchstabe sitzt richtig. Gelb: Er kommt vor, aber an anderer Stelle. Grau: Er kommt nicht (oder nicht noch einmal) vor.',
  lv: ['4 Buchstaben, 6 Versuche', '5 Buchstaben, 6 Versuche', '6 Buchstaben, 6 Versuche'], noUndo: 1,
  make: (l, R, n) => { const a = Rng('wort' + l).mix(ANSWERS[l + 4].split(' ')); return { w: a[n % a.length] }; },
  init: () => ({ g: [], cur: '', tip: [] }),
  view(el, pad, p, s, a) {
    const n = p.w.length, b = board(el, n, 6, 'wort'), cells = range(n * 6).map(() => b.appendChild(E('div', 'tile')));
    const paint = keyboard(pad, key, c => { let m = ''; s.g.forEach(g => marks(g, p.w).forEach((v, i) => { if (g[i] === c && (m === '' || v > m)) m = v; })); return m; });
    let fresh = -1;
    function key(c) {
      if (a.over()) return;
      if (c === '<') s.cur = s.cur.slice(0, -1);
      else if (c === '>') {
        if (s.cur.length < n) return a.no(`Das Wort braucht ${n} Buchstaben.`);
        if (!lex(n).has(s.cur)) return a.no('Dieses Wort kenne ich nicht.');
        s.g.push(s.cur); fresh = s.g.length - 1; s.cur = '';
        const last = s.g.at(-1);
        a.move(() => {}); if (last === p.w) a.win(['Im ersten Versuch!', 'Großartig!', 'Stark!', 'Sehr gut!', 'Geschafft!', 'Puh, gerade noch!'][s.g.length - 1]); else if (s.g.length === 6) a.lose(`Das Wort war ${p.w.toUpperCase()}.`);
        return;
      } else if (s.cur.length < n) s.cur += c;
      a.move(() => {});
    }
    return { key: k => { const c = toKey(k); if (c) key(c); }, draw() {
      cells.forEach((c, i) => { const r = i / n | 0, j = i % n, g = s.g[r], t = g ? g[j] : r === s.g.length && !a.over() ? s.cur[j] || '' : ''; c.textContent = t.toUpperCase(); c.dataset.s = g ? marks(g, p.w)[j] : ''; c.classList.toggle('on', !g && !!t); if (r === fresh) { c.style.animationDelay = j * .09 + 's'; c.classList.add('flip'); } });
      paint(); fresh = -1;
    }, hint() {
      const known = range(n).filter(i => s.tip.includes(i) || s.g.some(g => g[i] === p.w[i])), open = range(n).filter(i => !known.includes(i)); if (!open.length) return a.say('Du kennst schon alle Buchstaben.'), false;
      s.tip.push(open[0]); a.say(`Buchstabe ${open[0] + 1} ist ein ${p.w[open[0]].toUpperCase()}.`);
    } };
  }
};

// Lange Wörter bekommen eine feste Trennstelle
const HYPH = 'Taschen-rechner Fernbe-dienung Reißver-schluss Karten-spiel Notiz-block Schneewitt-chen Rumpel-stilzchen Aschen-puttel Gummi-bärchen Schoko-lade Regen-bogen Paprika-pulver Zahn-bürste Schmetter-ling Licht-maschine Pumper-nickel Strand-korb Weih-nachts Feuer-wehr Rehabi-litation Ver-sprechen Ver-brecher Ziffer-blatt Wahr-sagerin Tennis-schläger Baum-stamm Turn-schuh Kanin-chen Kunst-lauf Blei-stift Alu-minium Taek-wondo Finster-nis Finger-hut Croissant'.split(' '), parts = w => HYPH.find(h => h.includes('-') && h.replace('-', '') === w)?.split('-') || [w];
GAMES.gruppen = {
  cat: 1, name: 'Verbindungen', icon: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  rule: 'Immer vier Wörter gehören zusammen. Tippe sie an und prüfe. Manche Wörter passen scheinbar zu mehreren Gruppen. Du darfst dich dreimal irren, beim vierten Mal ist Schluss.',
  lv: ['Klare Oberbegriffe', 'Mit falschen Fährten', 'Um die Ecke gedacht'], noUndo: 1,
  make: (l, R, n) => { const p = GROUPS[l][n % GROUPS[l].length]; return { p, o: R.mix(p.flatMap(g => g.w)) }; },
  init: p => ({ o: p.o, sel: [], done: [], miss: 0, tried: [] }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'groups')), row = pad.appendChild(E('div', 'row3')), life = pad.appendChild(E('div', 'lives'));
    const mix = E('button', 'plain', 'Mischen', () => { s.o = Rng('' + Math.random()).mix(s.o); a.move(() => {}); }), clear = E('button', 'plain', 'Abwählen', () => { s.sel = []; a.move(() => {}); }), ok = E('button', 'big', 'Prüfen', check);
    row.append(mix, clear, ok);
    function check() {
      if (a.over() || s.sel.length < 4) return;
      const k = [...s.sel].sort().join(), i = p.p.findIndex(g => g.w.every(w => s.sel.includes(w)));
      if (i >= 0) { s.done.push(i); s.sel = []; a.move(() => {}); a.good(); if (s.done.length === 4) a.win(s.miss ? 'Alle Gruppen gefunden!' : 'Ohne einen Fehler!'); return; }
      if (s.tried.includes(k)) return a.no('Das hattest du schon.');
      s.tried.push(k); s.miss++; const near = p.p.some(g => g.w.filter(w => s.sel.includes(w)).length === 3); a.move(() => {});
      if (s.miss === 4) { const rest = range(4).filter(i => !s.done.includes(i)); s.done.push(...rest); s.sel = []; a.lose('So hätten die Gruppen gelautet.'); } else a.no(near ? 'Fast! Drei davon gehören zusammen.' : 'Das passt noch nicht.');
    }
    return { draw() {
      box.replaceChildren(...s.done.map((i, k) => { const d = E('div', 'bar g' + i); d.append(E('b', '', p.p[i].t), E('span', '', p.p[i].w.join(', '))); return d; }));
      const rest = s.o.filter(w => !s.done.some(i => p.p[i].w.includes(w)));
      if (rest.length) { const g = E('div', 'words'); rest.forEach(w => { const b = E('button', '', parts(w).join('\u00ad'), () => { if (a.over()) return; s.sel = s.sel.includes(w) ? s.sel.filter(x => x !== w) : s.sel.length < 4 ? [...s.sel, w] : s.sel; a.move(() => {}); }); b.setAttribute('aria-pressed', s.sel.includes(w)); b.style.setProperty('--len', Math.max(7, ...parts(w).map(x => x.length + (x !== w)))); g.append(b); }); box.append(g); }
      ok.disabled = s.sel.length < 4; clear.disabled = !s.sel.length; life.innerHTML = 'Fehler übrig ' + range(4).map(i => `<i class="${i < 4 - s.miss ? 'on' : ''}"></i>`).join('');
    }, hint() { const i = range(4).find(i => !s.done.includes(i)); s.sel = p.p[i].w.slice(0, 2); a.say('Diese zwei gehören zusammen.'); } };
  }
};

const near4 = (w, set) => { const r = []; for (let i = 0; i < w.length; i++) for (const c of 'abcdefghijklmnopqrstuvwxyzäöü') if (c !== w[i]) { const v = w.slice(0, i) + c + w.slice(i + 1); if (set.has(v)) r.push(v); } return r; };
function bfsWords(from, set, max = 99) { const d = new Map([[from, 0]]), prev = new Map(); let q = [from]; while (q.length) { const n = []; for (const w of q) if (d.get(w) < max) for (const v of near4(w, set)) if (!d.has(v)) { d.set(v, d.get(w) + 1); prev.set(v, w); n.push(v); } q = n; } return { d, prev }; }
let common4; const com = () => common4 ||= new Set(cut(COMMON4, 4));
GAMES.leiter = {
  cat: 1, name: 'Wortleiter', icon: '<path d="M7 3v18M17 3v18M7 7.500h10M7 12h10M7 16.500h10"/>',
  rule: 'Komm vom oberen zum unteren Wort. In jedem Schritt tauschst du genau einen Buchstaben, und es muss immer ein echtes Wort entstehen. Tippe erst auf den Buchstaben, dann auf den neuen.',
  lv: ['3 Schritte', '4 Schritte', '5 Schritte oder mehr'],
  make(l, R) {
    const names = R.mix(ANSWERS[4].split(' '));
    for (const w of names) { const { d } = bfsWords(w, com(), l + 4), t = names.filter(v => d.get(v) >= l + 3 && (l === 2 || d.get(v) === l + 3)); if (t.length) return { a: w, z: t[0], n: d.get(t[0]) }; }
  },
  init: p => ({ path: [p.a], i: 0 }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'ladder'));
    keyboard(pad, key);
    function key(c) {
      if (a.over() || c === '>') return; if (c === '<') return s.path.length > 1 && a.undo();
      const cur = s.path.at(-1), w = cur.slice(0, s.i) + c + cur.slice(s.i + 1); if (w === cur) return;
      if (!lex(4).has(w)) return a.no(`„${w.toUpperCase()}“ kenne ich nicht.`);
      a.move(() => s.path.push(w)); if (w === p.z) a.win(s.path.length - 1 <= p.n ? 'Kürzer geht es kaum!' : `Geschafft in ${s.path.length - 1} Schritten.`);
    }
    return { key: k => { if (k === 'ArrowLeft') s.i = (s.i + 3) % 4, a.draw(); else if (k === 'ArrowRight') s.i = (s.i + 1) % 4, a.draw(); else { const c = toKey(k); if (c) key(c); } }, draw() {
      const line = (w, cls, tap) => { const r = E('div', 'rung ' + cls); [...w].forEach((c, i) => { const t = E(tap ? 'button' : 'div', 'tile', c.toUpperCase(), tap && (() => { s.i = i; a.draw(); })); if (tap && i === s.i) t.classList.add('sel'); if (c === p.z[i] && cls !== 'goal') t.dataset.s = 2; r.append(t); }); return r; };
      const list = E('div', 'steps'); s.path.forEach((w, i) => list.append(line(w, i === s.path.length - 1 ? 'now' : '', i === s.path.length - 1 && !a.over())));
      box.replaceChildren(list); if (!a.over()) box.append(E('p', 'note', `Schritt ${s.path.length - 1}, möglich in ${p.n}`), line(p.z, 'goal')); list.scrollTop = 1e6;
    }, hint() {
      const cur = s.path.at(-1); let r = bfsWords(p.z, com()); if (!r.prev.has(cur)) r = bfsWords(p.z, lex(4)); const nx = r.prev.get(cur); if (!nx) return a.say('Von hier geht es nicht weiter. Nimm einen Schritt zurück.'), false;
      s.i = [...nx].findIndex((c, i) => c !== cur[i]); a.say(`Versuch es mit ${nx.toUpperCase()}.`);
    } };
  }
};

/* ---------- Zahlen ---------- */
const PEERS = range(81).map(i => range(81).filter(j => j !== i && ((i / 9 | 0) === (j / 9 | 0) || i % 9 === j % 9 || (i / 27 | 0) === (j / 27 | 0) && (i % 9 / 3 | 0) === (j % 9 / 3 | 0))));
function sudokuCount(g, max, R) {
  let n = 0, out = null; const v = [...g], row = Array(9).fill(0), col = Array(9).fill(0), box = Array(9).fill(0), bx = i => (i / 27 | 0) * 3 + (i % 9 / 3 | 0);
  v.forEach((d, i) => { if (d) { const b = 1 << d; row[i / 9 | 0] |= b; col[i % 9] |= b; box[bx(i)] |= b; } });
  (function go() {
    let bi = -1, bm = 0, bc = 10;
    for (let i = 0; i < 81; i++) if (!v[i]) { const m = 1022 & ~(row[i / 9 | 0] | col[i % 9] | box[bx(i)]); let c = 0; for (let x = m; x; x &= x - 1) c++; if (c < bc) { bc = c; bi = i; bm = m; if (c < 2) break; } }
    if (bi < 0) { out ||= [...v]; return ++n >= max; }
    let ds = range(10).filter(d => bm >> d & 1); if (R) ds = R.mix(ds);
    for (const d of ds) { const b = 1 << d; v[bi] = d; row[bi / 9 | 0] |= b; col[bi % 9] |= b; box[bx(bi)] |= b; if (go()) return true; row[bi / 9 | 0] ^= b; col[bi % 9] ^= b; box[bx(bi)] ^= b; } v[bi] = 0;
  })(); return { n, out };
}
GAMES.sudoku = {
  cat: 2, name: 'Sudoku', icon: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  rule: 'Fülle das Feld so, dass in jeder Zeile, jeder Spalte und jedem 3×3-Block die Ziffern 1 bis 9 genau einmal stehen. Mit dem Stift notierst du mögliche Ziffern. Doppelte Ziffern werden rot.',
  lv: ['Viele Ziffern vorgegeben', 'Etwa 32 Ziffern vorgegeben', 'Höchstens 27 Ziffern vorgegeben'],
  make(l, R) { const z = sudokuCount(Array(81).fill(0), 1, R).out, g = [...z], goal = [42, 32, 26][l]; let left = 81; for (const i of R.mix(range(81))) { if (left <= goal) break; const d = g[i]; g[i] = 0; if (sudokuCount(g, 2).n > 1) g[i] = d; else left--; } return { g: g.join(''), z: z.join('') }; },
  init: p => ({ v: [...p.g].map(Number), n: Array(81).fill(0), i: -1, note: 0 }),
  view(el, pad, p, s, a) {
    const b = board(el, 9, 9, 'sudoku'), cells = range(81).map(i => { const c = E('button', '', '', () => { s.i = i; a.draw(); }); if (i % 3 === 2 && i % 9 < 8) c.classList.add('r'); if ((i / 9 | 0) % 3 === 2 && i < 72) c.classList.add('b'); b.append(c); return c; });
    const lines = cells.map(c => c.className), keys = pad.appendChild(E('div', 'digits')), ds = range(9).map(d => { const k = E('button', '', d + 1, () => put(d + 1)); keys.append(k); return k; });
    const row = pad.appendChild(E('div', 'row2')), note = E('button', 'plain ic', '', () => { s.note ^= 1; a.draw(); }), del = E('button', 'plain ic', '', () => put(0));
    note.innerHTML = svg('<path d="M4 20l1-5L16 4l4 4L9 19z"/>') + 'Notizen'; del.innerHTML = svg('<path d="M9 5h12v14H9l-7-7z"/>') + 'Löschen'; row.append(note, del);
    function put(d) {
      if (a.over()) return; const i = s.i; if (i < 0) return a.say('Tippe zuerst auf ein leeres Feld.'); if (+p.g[i]) return;
      if (s.note && d) { if (!s.v[i]) a.move(() => s.n[i] ^= 1 << d); return; }
      a.move(() => { if (d && s.v[i] !== d) { s.v[i] = d; s.n[i] = 0; PEERS[i].forEach(j => s.n[j] &= ~(1 << d)); } else if (s.v[i]) s.v[i] = 0; else if (!d) s.n[i] = 0; });
      if (s.v.join('') === p.z) a.win();
    }
    return { key(k) { if (/^[1-9]$/.test(k)) put(+k); else if (k === 'Backspace' || k === 'Delete' || k === '0') put(0); else { const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[k]; if (m) { s.i = s.i < 0 ? 40 : (s.i + m + 81) % 81; a.draw(); } } }, draw() {
      const cur = s.v[s.i];
      cells.forEach((c, i) => { const v = s.v[i]; let k = lines[i] + (+p.g[i] ? ' fix' : ''); if (!a.over()) k += i === s.i ? ' sel' : cur && v === cur ? ' twin' : s.i >= 0 && PEERS[s.i].includes(i) ? ' peer' : ''; if (v && PEERS[i].some(j => s.v[j] === v)) k += ' bad'; if (c.className !== k) c.className = k;
        const t = v + '/' + s.n[i]; if (c.dataset.t === t) return; c.dataset.t = t; if (v || !s.n[i]) c.textContent = v || ''; else c.innerHTML = '<i>' + range(9).map(d => `<u>${s.n[i] >> d + 1 & 1 ? d + 1 : ''}</u>`).join('') + '</i>'; });
      ds.forEach((k, d) => k.classList.toggle('full', s.v.filter(v => v === d + 1).length >= 9)); note.setAttribute('aria-pressed', !!s.note);
    }, hint() {
      const bad = range(81).find(i => s.v[i] && s.v[i] !== +p.z[i]); let i = bad ?? (s.i >= 0 && !s.v[s.i] ? s.i : range(81).filter(i => !s.v[i]).sort((x, y) => new Set(PEERS[y].map(j => s.v[j])).size - new Set(PEERS[x].map(j => s.v[j])).size)[0]); if (i == null) return false;
      const d = +p.z[i]; s.i = i; a.move(() => { s.v[i] = d; s.n[i] = 0; PEERS[i].forEach(j => s.n[j] &= ~(1 << d)); }); a.say(bad != null ? `Hier war ein Fehler, richtig ist die ${d}.` : `Hier gehört die ${d} hin.`); if (s.v.join('') === p.z) a.win();
    } };
  }
};

const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b && a % b === 0 ? a / b : NaN };
function reach(n, z) { if (n.length === 1) return n[0] === z ? [] : null; for (let i = 0; i < n.length; i++) for (let j = 0; j < n.length; j++) if (i !== j) for (const o in OPS) { if ((o === '+' || o === '×') && i > j) continue; const v = OPS[o](n[i], n[j]); if (!(v > 0)) continue; const r = reach([...n.filter((_, k) => k !== i && k !== j), v], z); if (r) return [[n[i], o, n[j]], ...r]; } return null; }
GAMES.ziel = {
  cat: 2, name: 'Zielzahl', icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".6"/>',
  rule: 'Verrechne alle Zahlen, bis nur noch die Zielzahl übrig ist. Tippe auf eine Zahl, auf ein Rechenzeichen und auf die zweite Zahl. Aus beiden wird eine neue. Geteilt wird nur, wenn es glatt aufgeht.',
  lv: ['3 Zahlen', '4 Zahlen', '5 Zahlen'],
  make(l, R) { for (;;) { const n = range(l + 3).map(() => R.int(2, l ? 12 : 9)); let m = [...n], ops = new Set; while (m.length > 1) { m = R.mix(m); const [x, y, ...r] = m, o = R.pick([...'+−×÷×']), v = OPS[o](x, y); if (!(v > 0)) break; ops.add(o); m = [...r, v]; } if (m.length === 1 && m[0] >= 10 && m[0] <= [60, 150, 400][l] && ops.size >= Math.min(3, l + 2) && !n.includes(m[0]) && m[0] !== sum(n)) return { n, z: m[0] }; } },
  init: p => ({ n: [...p.n], x: -1, o: '' }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'aim')), goal = E('div', 'goalnum'), nums = E('div', 'nums'); goal.append(E('span', '', 'Ziel'), E('b', '', p.z)); box.append(goal, nums);
    const ops = pad.appendChild(E('div', 'ops')), ob = Object.keys(OPS).map(o => { const b = E('button', '', o, () => { if (a.over()) return; if (s.x < 0) return a.say('Tippe zuerst auf eine Zahl.'); s.o = s.o === o ? '' : o; a.draw(); }); ops.append(b); return b; });
    function tap(i) {
      if (a.over() || s.n[i] == null) return; if (s.x < 0 || !s.o) { s.x = s.x === i ? -1 : i; return a.draw(); } if (s.x === i) { s.o = ''; return a.draw(); }
      const v = OPS[s.o](s.n[s.x], s.n[i]); if (Number.isNaN(v)) return a.no('Das geht nicht glatt auf.'); if (v < 0) return a.no('Das Ergebnis wäre kleiner als null.');
      const x = s.x; a.move(() => { s.n[i] = v; s.n[x] = null; s.x = i; s.o = ''; }, { x: -1, o: '' });
      const left = s.n.filter(v => v != null); if (left.length === 1) { if (v === p.z) { s.x = -1; a.win('Genau getroffen!'); } else a.no(`${v} ist nicht ${p.z}. Nimm Züge zurück.`); }
    }
    return { draw() { nums.replaceChildren(...s.n.map((v, i) => { const b = E('button', v == null ? 'gone' : '', v ?? '', () => tap(i)); b.disabled = v == null; b.setAttribute('aria-pressed', s.x === i); return b; })); ob.forEach(b => b.setAttribute('aria-pressed', s.o === b.textContent)); },
      hint() { const r = reach(s.n.filter(v => v != null), p.z); if (!r?.length) return a.say('So geht es nicht mehr auf. Nimm einen Zug zurück.'), false; a.say(`Rechne ${r[0].join(' ')}.`); } };
  }
};

function series(l, R) {
  const a = R.int(1, 12), d = R.int(3, 12), k = R.int(2, 3), n = 6, run = (x, f, m = n) => { const r = [x]; for (let i = 1; i < m; i++) r.push(f(r.at(-1), i, r)); return r; };
  const t = [[
    () => [run(a, x => x + d), `Immer plus ${d}.`], () => [run(a + d * 6, x => x - d), `Immer minus ${d}.`], () => [run(R.int(1, 5), x => x * k), `Immer mal ${k}.`],
    () => [run(a, (x, i) => x + (i % 2 ? d : 1)), `Abwechselnd plus ${d} und plus 1.`], () => [run(a, (x, i) => x + i), 'Plus 1, plus 2, plus 3 und so weiter.']
  ], [
    () => [run(a, (x, i) => x + i * k), `Der Abstand wächst jedes Mal um ${k}.`], () => { const c = R.int(-1, 6); return [range(n).map(i => (i + 2) ** 2 + c), c ? `Quadratzahlen, jeweils ${c < 0 ? 'minus' : 'plus'} ${Math.abs(c)}.` : 'Quadratzahlen.']; },
    () => { const c = R.int(1, 4); return [run(R.int(1, 4), x => x * 2 + c), `Verdoppeln, dann plus ${c}.`]; }, () => { const m = R.int(1, d - 2); return [run(a + 10, (x, i) => i % 2 ? x + d : x - m), `Abwechselnd plus ${d} und minus ${m}.`]; },
    () => { const c = R.int(1, 5); return [run(R.int(1, 4), (x, i) => i % 2 ? x + c : x * 2), `Abwechselnd plus ${c} und mal 2.`]; }
  ], [
    () => { const y = R.int(2, 9); return [run(a, (x, i, r) => i === 1 ? y : r.at(-1) + r.at(-2), 7), 'Jede Zahl ist die Summe der beiden davor.']; },
    () => { const e = R.int(2, 7), b = R.int(20, 40); return [range(8).map(i => i % 2 ? b - (i >> 1) * e : a + (i >> 1) * d), `Zwei verflochtene Reihen: eine plus ${d}, eine minus ${e}.`]; },
    () => [run(a, (x, i) => x + 2 ** (i - 1) * k), 'Der Abstand verdoppelt sich jedes Mal.'], () => [run(R.int(1, 3), (x, i) => x * i, 6), 'Mal 1, mal 2, mal 3 und so weiter.'],
    () => { const c = R.int(-1, 4); return [range(6).map(i => (i + 1) ** 3 + c), `Kubikzahlen (1, 8, 27 …)${c ? `, jeweils ${c < 0 ? 'minus' : 'plus'} ${Math.abs(c)}` : ''}.`]; },
    () => { const c = R.int(0, 5); return [[2, 3, 5, 7, 11, 13, 17].map(x => x + c), c ? `Primzahlen, jeweils plus ${c}.` : 'Primzahlen.']; }, () => { const c = R.int(1, 3); return [run(R.int(2, 4), x => x * 3 - c), `Mal 3, dann minus ${c}.`]; }
  ]][l];
  return R.mix(t).slice(0, 5).map(f => f()).map(([q, why]) => ({ q: q.slice(0, -1), z: q.at(-1), why }));
}
GAMES.reihe = {
  cat: 2, name: 'Zahlenreihe', icon: '<path d="M3 19h4v-4h5v-5h5V5h4"/>',
  rule: 'Welche Zahl kommt als Nächstes? Finde die Regel hinter der Reihe. Eine Runde hat fünf Reihen, und du darfst dich insgesamt zweimal irren.',
  lv: ['Einfache Schritte', 'Wechselnde Schritte', 'Knifflige Muster'], noUndo: 1,
  make: (l, R) => ({ r: series(l, R) }), init: () => ({ i: 0, cur: '', miss: 0, show: 0 }),
  view(el, pad, p, s, a) {
    const box = el.appendChild(E('div', 'series')), keys = pad.appendChild(E('div', 'digits ten')), life = pad.appendChild(E('div', 'lives'));
    [...'1234567890'].forEach(d => keys.append(E('button', '', d, () => press(d)))); const del = E('button', 'del', '', () => press('<')); del.innerHTML = svg('<path d="M9 5h12v14H9l-7-7z"/>'); del.setAttribute('aria-label', 'Löschen'); const ok = E('button', 'ok', 'OK', () => press('>')); keys.append(del, ok);
    function press(c) {
      if (a.over()) return; if (s.show) { if (c === '>') a.move(() => { s.show = 0; s.i++; s.cur = ''; }); return; }
      if (c === '<') return a.move(() => s.cur = s.cur.slice(0, -1)); if (c !== '>') return s.cur.length < 5 && a.move(() => s.cur += c); if (!s.cur) return;
      if (+s.cur === p.r[s.i].z) { a.move(() => s.show = 1); a.good(); if (s.i === 4) a.win('Alle fünf Reihen geknackt!'); }
      else { s.miss++; const w = s.cur; s.cur = ''; a.move(() => {}); if (s.miss === 3) a.lose(`Richtig wäre ${p.r[s.i].z}. ${p.r[s.i].why}`); else a.no(`${w} ist es nicht.`); }
    }
    return { key: k => { if (/^\d$/.test(k)) press(k); else if (k === 'Enter') press('>'); else if (k === 'Backspace') press('<'); }, draw() {
      const r = p.r[s.i], q = E('div', 'chain'); r.q.forEach(v => q.append(E('span', '', v))); const x = E('span', 'x' + (s.show ? ' ok' : ''), s.cur || '?'); q.append(x);
      const dots = E('div', 'dots'); range(5).forEach(i => dots.append(E('i', i < s.i || s.show && i === s.i ? 'on' : i === s.i ? 'now' : '')));
      box.replaceChildren(dots, q, E('p', 'note', s.show ? r.why : 'Welche Zahl fehlt?')); ok.textContent = s.show ? 'Weiter' : 'OK'; life.innerHTML = 'Fehler übrig ' + range(3).map(i => `<i class="${i < 3 - s.miss ? 'on' : ''}"></i>`).join('');
    }, hint() { if (s.show) return false; a.say(p.r[s.i].why); } };
  }
};
