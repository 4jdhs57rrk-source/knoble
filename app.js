// Menü, Runden und Spielstand
{
const CATS = [['Heute', '#ffc933'], ['Wörter', '#239a5b'], ['Zahlen', '#1a86ba'], ['Logik', '#dd4436'], ['Denken', '#8257d0'], ['Züge', '#e8731c']];
const BY = CATS.map((_, c) => Object.keys(GAMES).filter(id => GAMES[id].cat === c));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), night = matchMedia('(prefers-color-scheme: dark)');
const isNight = () => save.cfg.th === 'dark' || save.cfg.th !== 'light' && (document.documentElement.dataset.theme === 'dark' || !document.documentElement.dataset.theme && night.matches);

/* ---- Spielstand ----
   lv: je Spiel und Stufe Zähler (n = beendete Rätsel), won, best (Sekunden)
   days: je Tag drei Felder, 1 = gelöst, -1 = verloren    run: angefangene Rätsel */
const num = v => Number.isFinite(+v) ? Math.max(0, +v) : 0, blank = () => ({ cfg: { th: 'auto', snd: 1 }, lv: {}, days: {}, run: {} });
let save = blank(), cloud = null, where = 'local', wait = 0;
function merge(o) {
  if (!o || typeof o !== 'object') return;
  if (/^(auto|light|dark)$/.test(o.cfg?.th)) save.cfg.th = o.cfg.th; if (o.cfg?.snd === 0) save.cfg.snd = 0;
  for (const [k, v] of Object.entries(o.lv || {})) if (/^[a-z]+[012]$/.test(k) && v) { const m = save.lv[k] ||= { n: 0, won: 0, best: 0 }; m.n = Math.max(m.n, num(v.n)); m.won = Math.max(m.won, num(v.won)); if (num(v.best) && (!m.best || v.best < m.best)) m.best = num(v.best); }
  for (const [k, v] of Object.entries(o.days || {})) if (/^\d+$/.test(k) && Array.isArray(v)) { const m = save.days[k] ||= [0, 0, 0]; for (let i = 0; i < 3; i++) if (Math.abs(v[i]) === 1 && m[i] !== 1) m[i] = v[i]; }
  for (const [k, v] of Object.entries(o.run || {})) if (/^[a-z]+[012]-d?\d+$/.test(k) && v?.s && num(v.at) > num(save.run[k]?.at)) save.run[k] = v;
  tidy();
}
// Nur behalten, was noch gespielt werden kann
function tidy() { for (const k in save.run) { const [g, n] = k.split('-'), i = daily().findIndex(d => k === d.key); if (n[0] === 'd' ? i < 0 || save.days[today()]?.[i] : +n !== num(save.lv[g]?.n)) delete save.run[k]; } }
function store(now) { try { localStorage.setItem('knoble1', JSON.stringify(save)); } catch {} if (!cloud) return; clearTimeout(wait); wait = setTimeout(() => { cloud.set(JSON.parse(JSON.stringify(save))).catch(() => { where = 'fail'; }); }, now ? 50 : 4000); }
async function link(tries = 0) {
  if (!window.claude?.use) return; where = 'wait';
  const again = () => { cloud = null; where = 'fail'; setTimeout(() => link(tries + 1), Math.min(60000, 4000 * (tries + 1))); };
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = db && user && await user.id(); if (!id) return again();
    const doc = db.doc(`data/users/${id}/progress`);
    doc.onSnapshot(s => { const m = s.metadata || {}; if (m.hasPendingWrites) return; if (s.exists) { const th = save.cfg.th; merge(JSON.parse(JSON.stringify(s.data()))); if (cloud) save.cfg.th = th; dress(); if (!$('home').hidden) home(); } if (m.fromCache || cloud) return; cloud = doc; where = 'cloud'; store(1); }, again);
  } catch { again(); }
}

/* ---- Tag ---- */
const today = () => { const d = new Date; return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
let dayMemo; function daily() { const t = today(); if (dayMemo?.t === t) return dayMemo.l; const R = Rng('tag' + t), l = R.mix([1, 2, 3, 4, 5]).slice(0, 3).map((c, i) => { const g = R.pick(BY[c]); return { g, l: i, day: i, n: t, key: `${g}${i}-d${t}` }; }); dayMemo = { t, l }; return l; }
const dayOk = t => save.days[t]?.includes(1);
function streak() { let t = today(), k = 0; if (!dayOk(t)) t--; while (dayOk(t)) { k++; t--; } return k; }
const free = (g, l) => ({ g, l, n: num(save.lv[g + l]?.n), key: `${g}${l}-${num(save.lv[g + l]?.n)}` });

/* ---- Menü ---- */
let face = 0, cube;
const vars = (e, c) => { e.style.setProperty('--k', CATS[c][1]); e.style.setProperty('--ki', c ? '#fff' : '#2b2000'); };
function icon(id) { return svg(GAMES[id].icon); }
CATS.forEach(([n], i) => $('cats').append(E('button', '', n, () => { cube.face(i); pick(i); tone('tap'); })));
const pill = E('i', 'pill'); $('cats').prepend(pill);
function pick(f) { face = f; tiles(); }
function tiles() {
  const bs = [...$('cats').querySelectorAll('button')]; bs.forEach((b, i) => b.setAttribute('aria-pressed', i === face)); const b = bs[face]; pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft}px)`; $('cats').scrollTo({ left: b.offsetLeft - ($('cats').clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); vars($('panel'), face);
  const list = face ? BY[face].map(g => ({ g })) : daily(), res = save.days[today()] || [];
  $('tiles').replaceChildren(...list.map(d => {
    const b = E('button', '', null, () => { tone('tap'); d.key ? play(d) : setup(d.g); }), dial = E('span', 'dial'), G = GAMES[d.g]; dial.innerHTML = icon(d.g); b.append(dial, E('b', '', G.name));
    if (d.key) { vars(b, G.cat); const r = res[d.day]; b.append(E('small', '', r === 1 ? 'Gelöst' : r === -1 ? 'Vorbei' : save.run[d.key] ? 'Angefangen' : say3[d.l])); if (r) b.classList.add('did'); }
    else { const dots = E('span', 'stufen'); range(3).forEach(l => dots.append(E('i', save.lv[d.g + l]?.won ? 'on' : ''))); b.append(dots); b.setAttribute('aria-label', `${G.name}, ${range(3).filter(l => save.lv[d.g + l]?.won).length} von 3 Stufen gelöst`); }
    return b;
  }));
}
// Bilder für die Würfelfelder
function paintCube() {
  const dark = isNight(), z = 132, mk = (c, on, put) => { const v = document.createElement('canvas'); v.width = v.height = z; const x = v.getContext('2d'), k = CATS[c][1]; x.beginPath(); x.roundRect(0, 0, z, z, z * .16); x.fillStyle = on && !c ? '#fff' : k; x.fill();
    x.save(); x.fillStyle = x.strokeStyle = c ? '#fff' : '#2b2000'; put(x); x.restore(); if (!on) return v;
    // Gelöst: goldener Haken in der Ecke
    x.fillStyle = c ? '#ffc933' : '#239a5b'; x.beginPath(); x.arc(z * .8, z * .2, z * .15, 0, 7); x.fill(); x.strokeStyle = c ? '#2b2000' : '#fff'; x.lineWidth = z * .035; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(z * .735, z * .205); x.lineTo(z * .785, z * .25); x.lineTo(z * .865, z * .155); x.stroke(); return v; };
  const glyph = id => x => { x.translate(z * .23, z * .23); x.scale(z * .54 / 24, z * .54 / 24); x.lineWidth = 2.3; x.lineCap = x.lineJoin = 'round'; const s = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${GAMES[id].icon}</svg>`, 'image/svg+xml'); for (const e of s.documentElement.children) { const p = new Path2D, a = n => +e.getAttribute(n); if (e.tagName === 'path') p.addPath(new Path2D(e.getAttribute('d'))); else if (e.tagName === 'circle') p.arc(a('cx'), a('cy'), a('r'), 0, 7); else p.roundRect(a('x'), a('y'), a('width'), a('height'), a('rx') || 0); x.stroke(p); } };
  const t = today(), date = d => x => { x.font = `900 ${z * .46}px Nunito, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(new Date(d * 864e5).getUTCDate(), z / 2, z * .53); };
  const won = CATS.map((_, c) => range(9).map(i => c ? !!save.lv[BY[c][i % 3] + (i / 3 | 0)]?.won : !!dayOk(t - 8 + i)));
  cube.paint(CATS.map((_, c) => i => mk(c, won[c][i], c ? glyph(BY[c][i % 3]) : date(t - 8 + i))), won.map((w, c) => w.map(Number).join('') + (c ? '' : t + (document.fonts?.check('900 20px Nunito') ? 'f' : ''))), dark ? '#0a0f12' : '#10222b');
}
function home() { $('fx')?.remove(); $('play').hidden = true; $('home').hidden = false; run = null; const s = streak(); $('streak').querySelector('b').textContent = s; $('streak').classList.toggle('on', !!dayOk(today())); $('streak').setAttribute('aria-label', `${s} Tage in Folge`); tiles(); paintCube(); cube.show(true); hot(); }

/* ---- Blatt ---- */
let shut = null;
function sheet(part, title, text) { for (const id of ['setup', 'rules', 'about']) $(id).hidden = id !== part; $('shTitle').textContent = title; $('shText').textContent = text; $('shText').hidden = !text; $('sheet').hidden = false; $('sheet').querySelector('section').scrollTop = 0; shut = document.activeElement; $('sheet').querySelector(`#${part} .big`).focus({ preventScroll: true }); }
function closeSheet() { $('sheet').hidden = true; shut?.focus?.({ preventScroll: true }); }
$('shade').onclick = $('rulesOk').onclick = $('close').onclick = closeSheet;
function seg(el, items, cur, pick) { el.replaceChildren(...items.map(([v, t]) => { const b = E('button', '', t, () => { pick(v); seg(el, items, v, pick); }); b.setAttribute('aria-pressed', v === cur); return b; })); }
function setup(g, l) {
  const G = GAMES[g]; l ??= [2, 1, 0].find(i => save.run[free(g, i).key]) ?? save.last?.[g] ?? 0; vars($('sheet'), G.cat); let lev;
  const show = v => { lev = v; const s = save.lv[g + v]; $('desc').textContent = G.lv[v] + (s?.won ? ` · ${s.won} gelöst, Bestzeit ${clock(s.best)}` : ''); $('start').textContent = save.run[free(g, v).key] ? 'Weiterspielen' : 'Los geht’s'; };
  sheet('setup', G.name, G.rule); seg($('levels'), say3.map((t, i) => [i, t]), l, show); show(l);
  $('start').onclick = () => { $('sheet').hidden = true; play(free(g, lev)); };
}
$('info').onclick = () => {
  vars($('sheet'), 0); const s = Object.values(save.lv), won = sum(s.map(x => x.won)) + sum(Object.values(save.days).map(d => d.filter(v => v === 1).length)); $('stats').replaceChildren(E('b', '', 'Bisher'), won === 1 ? '1 Rätsel gelöst.' : `${won} Rätsel gelöst.`);
  $('where').textContent = { local: 'Wird automatisch auf diesem Gerät gespeichert.', wait: 'Verbindung zu deinem Claude-Konto wird aufgebaut …', cloud: 'Wird automatisch in deinem Claude-Konto gespeichert.', fail: 'Das Speichern im Claude-Konto klappt gerade nicht. Der Stand bleibt auf diesem Gerät.' }[where];
  sheet('about', 'Einstellungen', ''); seg($('theme'), [['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']], save.cfg.th, v => { save.cfg.th = v; dress(); paintCube(); store(); }); seg($('sound'), [[1, 'An'], [0, 'Aus']], save.cfg.snd, v => { save.cfg.snd = v; store(); tone('good'); });
};
const dress = () => { document.documentElement.dataset.mode = save.cfg.th; };

/* ---- Runde ---- */
let run = null, sayT = 0; const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function say(t, bad) { const m = $('msg'); m.textContent = t; m.className = bad ? 'on bad' : 'on'; clearTimeout(sayT); sayT = setTimeout(() => m.className = m.className.replace('on', ''), 2600 + t.length * 45); }
function play(d) {
  const G = GAMES[d.g], old = save.run[d.key], day = d.day != null, p = G.make(d.l, Rng(d.key), d.n), res = day && save.days[today()]?.[d.day];
  if (res) { say(''); if (day) { setup(d.g, d.l); } return; }
  const r = run = { d, p, s: old ? JSON.parse(JSON.stringify(old.s)) : G.init(p), t: num(old?.t), tips: num(old?.tips), past: [], over: '' }; (save.last ||= {})[d.g] = d.l;
  $('home').hidden = true; $('play').hidden = false; cube.show(false); vars($('play'), G.cat); $('play').dataset.g = d.g; $('field').replaceChildren(); $('pad').replaceChildren(); $('pad').hidden = $('foot').hidden = false; $('result').hidden = true; $('undo').hidden = !!G.noUndo; $('msg').className = '';
  $('what').querySelector('b').textContent = day ? 'Tagesrätsel: ' + G.name : G.name; const el = E('div', 'box'); $('field').append(el);
  const live = f => (...a) => run === r ? f(...a) : undefined, snap = () => JSON.stringify(r.s), put = o => { for (const k in r.s) delete r.s[k]; Object.assign(r.s, o); };
  const a = {
    over: () => r.over, say, no: t => { say(t, 1); tone('no'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }, good: () => tone('good'),
    move(f, reset) { if (r.over) return a.draw(); if (!G.noUndo) { r.past.push(JSON.stringify({ ...r.s, ...reset })); if (r.past.length > 400) r.past.shift(); } f(); tone('tap'); a.keep(); a.draw(); },
    undo() { if (r.over || !r.past.length) return; put(JSON.parse(r.past.pop())); tone('tap'); a.keep(); a.draw(); },
    keep: live(() => { if (r.over) return; save.run[d.key] = { s: JSON.parse(snap()), t: Math.round(r.t), tips: r.tips, at: Date.now() }; store(); }),
    draw() { r.view.draw(); $('undo').disabled = !r.past.length; }, win: t => finish(r, 1, t || 'Geschafft!'), lose: t => finish(r, 0, t)
  };
  r.a = a; r.view = G.view(el, $('pad'), p, r.s, a); a.draw(); head(); hot();
  if (!save.seen?.[d.g]) { (save.seen ||= {})[d.g] = 1; if (day) rules(); } store();
}
const head = () => { if (run) $('what').querySelector('small').textContent = `${say3[run.d.l]} · ${clock(run.t)}`; };
setInterval(() => { if (run && !run.over && !document.hidden && $('sheet').hidden) { run.t++; head(); } }, 1000);
function finish(r, won, text) {
  if (r.over || run !== r) return; r.over = won ? 'win' : 'lose'; const { d } = r, k = d.g + d.l; delete save.run[d.key]; $('msg').className = '';
  let best = false; if (d.day != null) { (save.days[d.n] ||= [0, 0, 0])[d.day] = won ? 1 : -1; } else { const m = save.lv[k] ||= { n: 0, won: 0, best: 0 }; m.n = d.n + 1; if (won) { m.won++; if (!r.tips && (!m.best || r.t < m.best)) { best = m.won > 1; m.best = Math.max(1, r.t); } } }
  store(1); r.a.draw(); hot(); tone(won ? 'win' : 'lose');
  setTimeout(() => { if (run !== r) return; $('foot').hidden = $('pad').hidden = true; $('result').hidden = false; $('result').querySelector('h2').textContent = won ? text : 'Diesmal nicht'; $('result').querySelector('p').textContent = won ? `Zeit ${clock(r.t)}${r.tips ? `, mit ${r.tips} ${r.tips > 1 ? 'Tipps' : 'Tipp'}` : best ? ', neue Bestzeit' : ''}` : text;
    const more = d.day != null && daily().find(x => !save.days[d.n]?.[x.day]); $('next').textContent = d.day == null ? 'Nächstes Rätsel' : more ? `Weiter mit ${GAMES[more.g].name}` : 'Fertig für heute'; $('next').onclick = () => d.day == null ? play(free(d.g, d.l)) : more ? play(more) : (cube.face(0), pick(0), home()); $('next').focus({ preventScroll: true }); if (won) confetti(); }, won ? 650 : 900);
}
const leave = () => { if (run && !run.over && (run.past.length || save.run[run.d.key])) run.a.keep(); store(1); home(); };
$('quit').onclick = $('back').onclick = leave;
function rules() { const G = GAMES[run.d.g]; vars($('sheet'), G.cat); sheet('rules', G.name, G.rule); }
$('help').onclick = rules;
$('undo').onclick = () => run.a.undo();
$('tip').onclick = () => { if (run.over) return; const r = run; r.tips++; if (r.view.hint() === false) r.tips--; r.a.keep(); if (!r.over) r.a.draw(); };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('sheet').hidden) closeSheet(); else if (run) leave(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || !$('sheet').hidden) return;
  if (run && !run.over && run.view.key) { if (e.key === 'Enter' && document.activeElement?.tagName === 'BUTTON' && !$('pad').contains(document.activeElement)) return; if (/^(Enter|Backspace|Delete|Arrow.*|.)$/.test(e.key) && e.key !== ' ') { e.preventDefault(); run.view.key(e.key); } }
});

/* ---- Töne und Konfetti ---- */
let ac; function tone(k) {
  if (!save.cfg.snd) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {});
    const n = { tap: [[520, 0, .05, .035]], good: [[660, 0, .12, .07], [880, .08, .16, .07]], no: [[190, 0, .16, .08]], win: [[523, 0, .2, .08], [659, .1, .2, .08], [784, .2, .2, .08], [1047, .3, .45, .09]], lose: [[392, 0, .2, .07], [311, .16, .35, .07]] }[k];
    for (const [f, t, d, v] of n) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02); } } catch {}
}
function confetti() {
  if (calm.matches) return; const c = E('canvas'); c.id = 'fx'; document.body.append(c); const x = c.getContext('2d'), D = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; c.width = W * D; c.height = H * D; x.scale(D, D);
  const P = range(90).map(i => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .5, vx: (Math.random() - .5) * 760, vy: -260 - Math.random() * 620, r: Math.random() * 6, w: (Math.random() - .5) * 12, k: CATS[i % 6][1], s: 7 + Math.random() * 6 })); let t0 = performance.now(), T = 0;
  (function f(n) { const dt = Math.min(.04, Math.max(0, (n - t0) / 1000)); t0 = n; T += dt; x.clearRect(0, 0, W, H); for (const p of P) { p.vx *= 1 - 1.4 * dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; x.save(); x.globalAlpha = Math.min(1, Math.max(0, (2.4 - T) * 2)); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 1.7)); x.fillStyle = p.k; x.beginPath(); x.roundRect(-p.s / 2, -p.s / 2, p.s, p.s, p.s * .25); x.fill(); x.restore(); } if (T < 2.4) requestAnimationFrame(f); else c.remove(); })(t0);
}

/* ---- Start ---- */
// Kein Zoom: weder mit zwei Fingern noch durch doppeltes Tippen
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
function hot() { try { window.claude?.hot?.snapshot?.(() => run && !run.over ? { d: run.d } : { f: face }); } catch {} }
try { merge(JSON.parse(localStorage.getItem('knoble1'))); const o = JSON.parse(localStorage.getItem('knoble1')); if (o?.last) save.last = o.last; if (o?.seen) save.seen = o.seen; } catch {}
dress();
cube = Cube($('homeStage'), { still: () => calm.matches, onFace: pick, onPick: (f, c, l) => { tone('tap'); if (f) setup(BY[f][c], l); } });
home(); document.fonts?.ready.then(() => { if (!run) { paintCube(); tiles(); } });
night.addEventListener('change', paintCube); new MutationObserver(paintCube).observe(document.documentElement, { attributeFilter: ['data-theme'] });
addEventListener('visibilitychange', () => { if (document.hidden) store(1); else if (!run) home(); }); addEventListener('resize', () => { if (!run) tiles(); });
const boot = d => { if (d?.d && GAMES[d.d.g]) play(d.d); else if (d?.f) { cube.face(d.f); pick(d.f); } }; window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
link();
// Als eigene Web-App: offline spielbar, Spielstand möglichst dauerhaft
if (top === self && !window.claude?.use) {
  navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {});
  $('install').hidden = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
}
}
