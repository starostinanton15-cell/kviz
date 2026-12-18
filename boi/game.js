/* ПОЗОВ — екран гри: лобі з QR, вибір бійців, бій, результат */
const GAME = (() => {
  const C = Object.assign({ title: 'ПОЗОВ', subtitle: '', roundTime: 60, winsNeeded: 2, hp: 100 }, window.BOI_CONFIG || {});
  const W = ART.W, H = ART.H, GY = ART.GY;
  // бій показується крупніше: вікно 320×180 (×6 на 1080p) з камерою, що їде за бійцями; меню — 480×270 (×4)
  const FW = 320, FH = 180, CAMY = 84;
  // гра малюється в маленький буфер cv, а на екран (#scr) розтягується на ВЕСЬ екран:
  // спершу ціле збільшення без згладжування, потім м'яко до розміру екрана — пікселі рівні, без «каші»
  const disp = document.getElementById('scr'), dg = disp.getContext('2d');
  const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const mid = document.createElement('canvas'), mg = mid.getContext('2d');
  const q = new URLSearchParams(location.search);

  /* ---------- звуки: місця під звуки, ВИМКНЕНО ----------
     Щоб увімкнути: покласти mp3 у boi/zvuky/ і вписати назву файлу нижче (напр. hit: 'boi/zvuky/hit.mp3').
     Поки тут порожньо — гра повністю беззвучна. */
  const SND = {
    files: { hit: null, block: null, whoosh: null, super: null, ko: null, round: null, fight: null, win: null, select: null, confirm: null, music: null },
    buf: {}, ctx: null,
    init() {
      if (this.ctx || !Object.values(this.files).some(Boolean)) return;
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      for (const [k, f] of Object.entries(this.files)) if (f) fetch(f).then(r => r.arrayBuffer()).then(a => this.ctx.decodeAudioData(a)).then(b => this.buf[k] = b).catch(() => {});
    },
    play(name, vol = 1) {
      const b = this.buf[name]; if (!b || !this.ctx) return;
      const s = this.ctx.createBufferSource(), gn = this.ctx.createGain(); s.buffer = b; gn.gain.value = vol; s.connect(gn); gn.connect(this.ctx.destination); s.start();
    }
  };

  /* ---------- бійці ---------- */
  let roster = [];
  const LS_CUSTOM = 'boi_custom', LS_HIDDEN = 'boi_hidden';
  const custom = () => { try { return JSON.parse(localStorage.getItem(LS_CUSTOM) || '[]'); } catch (e) { return []; } };
  const hidden = () => { try { return JSON.parse(localStorage.getItem(LS_HIDDEN) || '[]'); } catch (e) { return []; } };
  async function prep(def) {
    def = Object.assign({ sup: 'papka', supName: 'СУПЕРУДАР', tag: '' }, def);
    def.look = Object.assign({ skin: '#e2a982', hair: '#2a1c14', hairStyle: 'short', suit: '#2d3446', shirt: '#ebe6da', tie: '#7a2a2a', pants: '#1f2330', shoes: '#16100d' }, def.look || {});
    def._photo = null;
    if (def.head) def._photo = await ART.headFromURL(def.head);
    else if (def.photo) { const im = await ART.loadImage(def.photo); if (im) def._photo = ART.headFromImage(im, def.crop); }
    def._real = def.real ? await ART.loadImage(def.real) : null;   // справжнє обличчя (фото без фону) для заставки суперудару
    def._ver = (def._ver || 0) + 1; ART.forget(def.id);
    return def;
  }
  async function loadRoster() {
    const hid = new Set(hidden());
    const all = [...(window.BOI_FIGHTERS || []), ...custom()];
    const out = [];
    for (const d of all) if (!hid.has(d.id)) out.push(await prep(d));
    roster = out.length ? out : [await prep((window.BOI_FIGHTERS || [])[0] || { id: 'x', name: 'БОЄЦЬ' })];
    S.sel.forEach(s => s.i = Math.min(s.i, roster.length - 1));
  }

  /* ---------- стан ---------- */
  const room = q.get('r') || localStorage.getItem('boi_room') || NET.rid(4).toUpperCase();
  localStorage.setItem('boi_room', room);
  const S = {
    ph: 'title', t: 0, frame: 0,
    conn: [null, null],      // {id, seen}
    bot: [false, q.get('bot') === '1'],
    sel: [{ i: 0, ok: false }, { i: 1, ok: false }],
    F: [], round: 1, wins: [0, 0], timer: 0, sub: 'intro', subT: 0,
    ann: null, hitstop: 0, shake: 0, slow: 0, proj: [], sparks: [], combos: [],
    superFx: null, parts: [], flash: 0, pop: null, result: null, last: [null, null], hits: [0, 0], editor: false, cam: 80
  };

  /* ---------- введення ---------- */
  const mkIn = () => ({ h: { l: 0, r: 0, u: 0, d: 0, b: 0 }, kb: { l: 0, r: 0, u: 0, d: 0, b: 0 }, q: [] });
  const IN = [mkIn(), mkIn()];
  const held = (s, k) => !!(IN[s].h[k] || IN[s].kb[k]);
  const KEYS = [
    { KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'b', KeyF: 'p', KeyG: 'k', KeyH: 's' },
    { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'b', KeyK: 'p', KeyL: 'k', Semicolon: 's', Numpad1: 'p', Numpad2: 'k', Numpad3: 's' }
  ];
  addEventListener('keydown', e => {
    if (S.editor) return;
    SND.init();
    if (e.code === 'Enter') { act('enter'); e.preventDefault(); return; }
    if (e.code === 'Escape') { act('esc'); return; }
    if (e.code === 'KeyB' && (S.ph === 'title' || S.ph === 'select')) { if (typeof EDITOR !== 'undefined') EDITOR.open(); return; }
    if (e.code === 'KeyC' && (S.ph === 'title' || S.ph === 'select')) { const s = e.shiftKey ? 0 : 1; S.bot[s] = !S.bot[s]; return; }
    if (e.code === 'KeyN' && S.ph === 'title') { localStorage.removeItem('boi_room'); location.search = ''; return; }
    for (let s = 0; s < 2; s++) {
      const k = KEYS[s][e.code]; if (!k) continue;
      e.preventDefault(); if (e.repeat) return;
      if ('lrub'.includes(k)) IN[s].kb[k] = 1;
      if (k === 'b') IN[s].kb.d = 1;
      IN[s].q.push(k === 'b' ? 'd' : k);
    }
  });
  addEventListener('keyup', e => {
    for (let s = 0; s < 2; s++) { const k = KEYS[s][e.code]; if (!k) continue; if ('lrub'.includes(k)) IN[s].kb[k] = 0; if (k === 'b') IN[s].kb.d = 0; }
  });
  disp.addEventListener('dblclick', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); });

  /* ---------- мережа ---------- */
  const T = NET.topic(room);
  let net = null, brokerIdx = +(localStorage.getItem('boi_broker') || 0), netState = 'connecting';
  function startNet() {
    net = NET.connect({
      idx: brokerIdx, subs: [T + '/p'],
      onStatus: s => netState = s,
      onConnect: i => { brokerIdx = i; localStorage.setItem('boi_broker', i); qrCache = [null, null]; },
      onMessage: (t, m) => onMsg(m)
    });
  }
  function onMsg(m) {
    const s = (m.p | 0) - 1; if (s !== 0 && s !== 1) return;
    const c = S.conn[s];
    if (m.t === 'j') { S.conn[s] = { id: m.id, seen: performance.now() }; S.bot[s] = false; IN[s].h = { l: 0, r: 0, u: 0, d: 0, b: 0 }; pushState(true); return; }
    if (!c || c.id !== m.id) { if (m.t === 'h' && !c) { S.conn[s] = { id: m.id, seen: performance.now() }; } else return; }
    S.conn[s].seen = performance.now();
    if (m.t === 'h') { const b = m.b | 0; IN[s].h = { l: b & 1, r: b >> 1 & 1, u: b >> 2 & 1, d: b >> 3 & 1, b: b >> 4 & 1 }; }
    else if (m.t === 'a' && typeof m.a === 'string' && m.a.length === 1) IN[s].q.push(m.a);
  }
  const connected = s => !!(S.conn[s] && performance.now() - S.conn[s].seen < 5000);
  let lastPush = 0;
  function pushState(force) {
    if (!net || !net.online) return;
    const now = performance.now(); if (!force && now - lastPush < 200) return; lastPush = now;
    const pl = [0, 1].map(s => {
      const f = S.F[s], d = (S.ph === 'select' || S.ph === 'title') ? roster[S.sel[s].i] : f && f.def;
      return { n: d ? d.name : '', hp: f ? Math.max(0, Math.round(f.hp)) : C.hp, m: f ? Math.floor(f.meter) : 0, h: S.hits[s], w: S.wins[s], ok: S.sel[s].ok, id: S.conn[s] && S.conn[s].id };
    });
    net.pub(T + '/s', { ph: S.ph, sub: S.sub, pl, need: C.winsNeeded, res: S.result ? S.result.w : -1, hpMax: C.hp }, true);
  }

  /* ---------- бій ---------- */
  const ATK = {
    punch: { s: 4, a: 3, r: 9, dmg: 6, box: [6, -56, 28, 16], kb: 2.4, stun: 14, m: 8 },
    kick: { s: 7, a: 4, r: 13, dmg: 9, box: [4, -40, 36, 18], kb: 3.4, stun: 18, m: 10 },
    apunch: { s: 3, a: 6, r: 6, dmg: 6, box: [8, -52, 20, 14], kb: 2.2, stun: 14, m: 7 },
    akick: { s: 4, a: 7, r: 8, dmg: 8, box: [4, -34, 28, 16], kb: 3, stun: 16, m: 9 },
    super: { s: 12, a: 0, r: 16 }
  };
  const SUPER = { dmg: 18, kb: 3.6, stun: 26, m: 0, sup: true };
  // кольори вибуху від суперудару — під предмет
  const SUPCOL = {
    portfel: ['#f2c94c', '#8e5434', '#ffffff', '#ffe9a0'],
    konst: ['#f1ead8', '#ffffff', '#24448a', '#f2c94c'], kodeks: ['#f1ead8', '#ffffff', '#a8282c', '#f2c94c'],
    snizh: ['#ffffff', '#9fd6ff', '#5aa8e8', '#e8f6ff'], godynnyk: ['#d8402f', '#f6f1e4', '#f2c94c', '#ffffff'],
    terezy: ['#f2c94c', '#ffe9a0', '#ffffff', '#b8892c'], bandura: ['#f2c94c', '#f6ecd0', '#d09050', '#ffffff'],
    gavel: ['#c88a52', '#f2c94c', '#ffffff', '#7a4424'], telefon: ['#7fc8e8', '#eaf8ff', '#7ee07a', '#ffffff'],
    ruchka: ['#2f5fd8', '#1d2b55', '#ffffff', '#f2c94c'], kava: ['#b07a48', '#f1ece2', '#cfd6dd', '#ffffff'],
    moneta: ['#f2c94c', '#ffe08a', '#c9a046', '#ffffff'], molotok: ['#c0392f', '#ffffff', '#f2c94c', '#a9adb3']
  };
  function mkF(s, def) {
    return { s, def, x: s ? 305 : 175, y: 0, vx: 0, vy: 0, face: s ? -1 : 1, hp: C.hp, lag: C.hp, meter: 0, st: 'idle', t: 0, hitDone: false, stun: 0, bst: 0, combo: 0, flash: 0, airAtk: false, projOut: false };
  }
  function startMatch() {
    S.F = [mkF(0, roster[S.sel[0].i]), mkF(1, roster[S.sel[1].i])];
    S.wins = [0, 0]; S.round = 1; S.result = null; startRound();
  }
  function startRound() {
    for (const f of S.F) { const m = f.meter; Object.assign(f, mkF(f.s, f.def)); f.meter = m; }
    S.cam = 80; S.timer = C.roundTime * 60; S.sub = 'intro'; S.subT = 0; S.proj = []; S.sparks = []; S.combos = []; S.slow = 0;
    const last = S.wins[0] === C.winsNeeded - 1 && S.wins[1] === C.winsNeeded - 1;
    announce(last ? 'ФІНАЛЬНЕ ЗАСІДАННЯ' : 'ЗАСІДАННЯ ' + S.round, 80, 4);
    SND.play('round');
  }
  function announce(text, dur = 70, size = 5, color) { S.ann = { text, t: 0, dur, size, color }; }
  const grounded = f => f.y >= 0;
  const freeSt = f => ['idle', 'walk', 'jump', 'fall', 'block'].includes(f.st);

  function stepF(f, o, s) {
    f.t++; if (f.flash > 0) f.flash--;
    const I = { l: held(s, 'l'), r: held(s, 'r'), b: held(s, 'b') || held(s, 'd') };
    const acts = (S.sub === 'play') ? IN[s].q.splice(0) : (IN[s].q.length = 0, []);
    const canAct = S.sub === 'play';
    const fwd = Math.sign(o.x - f.x) || f.face;

    if (f.st === 'hit') { if (--f.stun <= 0 && grounded(f)) setSt(f, 'idle'); }
    else if (f.st === 'down') { if (grounded(f) && f.t > 55) setSt(f, 'idle'); }
    else if (f.st === 'block') { if (f.bst > 0) f.bst--; else if (!I.b || !canAct) setSt(f, 'idle'); }
    else if (ATK[f.st]) {
      const A = ATK[f.st];
      if (f.st === 'super' && f.t === 10) spawnProj(f);
      if (f.t >= A.s + A.a + A.r) setSt(f, grounded(f) ? 'idle' : 'fall');
    }
    if (canAct && freeSt(f) && f.st !== 'block' || (canAct && f.st === 'block' && f.bst <= 0)) {
      for (const a of acts) {
        if (a === 'u' && grounded(f) && f.st !== 'block') { f.vy = -6.7; f.vx = (I.r - I.l) * 1.9; setSt(f, 'jump'); f.airAtk = false; }
        else if (a === 'p' || a === 'k') {
          if (grounded(f)) { setSt(f, a === 'p' ? 'punch' : 'kick'); f.vx = 0; }
          else if (!f.airAtk) { setSt(f, a === 'p' ? 'apunch' : 'akick'); f.airAtk = true; }
          SND.play('whoosh', .6);
          break;
        } else if (a === 's' && f.meter >= 100 && grounded(f) && !f.projOut) {
          setSt(f, 'super'); f.vx = 0; f.meter = 0; S.superFx = { s, t: 0 }; S.hitstop = 50; S.shake = 3; burst(f.x, -40, 18, [PCOL[s], '#fff1b8', '#ffffff'], 2.2); SND.play('super'); break;
        }
      }
    }
    if (canAct && grounded(f) && (f.st === 'idle' || f.st === 'walk' || f.st === 'block')) {
      if (I.b) { if (f.st !== 'block') setSt(f, 'block'); f.vx = 0; }
      else {
        const dx = (I.r ? 1 : 0) - (I.l ? 1 : 0);
        f.vx = dx * (dx === fwd ? 1.8 : 1.35);
        const ns = dx ? 'walk' : 'idle'; if (f.st !== ns) setSt(f, ns);
      }
    } else if (!canAct && grounded(f) && (f.st === 'walk' || f.st === 'block')) { setSt(f, 'idle'); f.vx = 0; }
    // фізика
    f.x += f.vx;
    if (!grounded(f) || f.vy < 0) {
      f.vy += .34; f.y += f.vy;
      if (f.y >= 0) { f.y = 0; f.vy = 0; if (['jump', 'fall', 'apunch', 'akick'].includes(f.st)) { setSt(f, 'idle'); f.vx = 0; } }
      else if (f.st === 'jump' && f.vy > 0) f.st = 'fall';
    } else if (f.st === 'hit' || f.st === 'ko' || f.st === 'down' || f.st === 'block') f.vx *= .82;
    f.x = Math.max(18, Math.min(W - 18, f.x));
    if (grounded(f) && ['idle', 'walk', 'block'].includes(f.st)) f.face = fwd;
    if (f.lag > f.hp) f.lag = Math.max(f.hp, f.lag - .35); else f.lag = f.hp;
  }
  function setSt(f, st) { f.st = st; f.t = 0; f.hitDone = false; }
  function spawnProj(f) {
    f.projOut = true;
    S.proj.push({ o: f.s, x: f.x + f.face * 18, y: -44, vx: f.face * 4.4, type: f.def.sup || 'papka', t: 0 });
  }
  const overlap = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  const hurt = f => [f.x - 11, f.y - 66, 22, (f.st === 'ko' || f.st === 'down') ? 0 : 66];
  function tryHit(a, d) {
    const A = ATK[a.st]; if (!A || !A.a || a.hitDone) return;
    if (a.t < A.s || a.t >= A.s + A.a) return;
    const bx = a.face > 0 ? a.x + A.box[0] : a.x - A.box[0] - A.box[2];
    if (overlap([bx, a.y + A.box[1], A.box[2], A.box[3]], hurt(d))) {
      a.hitDone = true;
      applyHit(a, d, A, a.face > 0 ? bx + A.box[2] - 4 : bx + 4, a.y + A.box[1] + A.box[3] / 2);
    }
  }
  function applyHit(a, d, A, hx, hy) {
    if (d.st === 'ko') return;
    const dir = a.x < d.x ? 1 : -1;
    const blocking = d.st === 'block' && d.face === -dir;
    if (blocking) {
      d.hp -= Math.max(1, Math.round(A.dmg * .12)); d.bst = 10; d.vx = dir * A.kb * .8;
      a.meter = Math.min(100, a.meter + 3); d.meter = Math.min(100, d.meter + 4);
      spark(hx, hy, 'block'); S.hitstop = A.sup ? 8 : 3; if (A.sup) burst(hx, hy, 20, ['#bfe6ff', '#ffffff'], 2.4); SND.play('block');
    } else {
      a.combo = d.st === 'hit' ? a.combo + 1 : 1;
      const dmg = Math.round(A.dmg * Math.max(.5, 1 - .12 * (a.combo - 1)));
      d.hp -= dmg; setSt(d, A.sup ? 'down' : 'hit'); d.stun = A.stun; d.vx = dir * A.kb; if (d.y < 0) d.vy = -2.4; d.flash = 3;
      if (A.sup) { d.vy = -4.6; d.y = Math.min(d.y, -1); d.flash = 8; S.flash = 5; S.pop = { text: a.def.supHit || 'ПОСТАНОВЛЕНО!', t: 0, s: a.s }; burst(hx, hy, 46, SUPCOL[a.def.sup] || ['#fff1b8', '#f2c94c', '#ffffff', PCOL[a.s]], 3.6); }
      a.meter = Math.min(100, a.meter + A.m); d.meter = Math.min(100, d.meter + A.m * .6);
      spark(hx, hy, dmg >= 9 ? 'big' : 'hit'); S.hitstop = A.sup ? 16 : dmg >= 9 ? 7 : 5; S.shake = A.sup ? 7 : dmg >= 9 ? 3 : 1.5;
      if (!A.sup) burst(hx, hy, dmg >= 9 ? 10 : 6, ['#fff6cf', '#f2a33a'], 1.6);
      S.hits[d.s]++;
      if (a.combo >= 2) S.combos.push({ s: a.s, n: a.combo, t: 0 });
      SND.play('hit');
    }
    if (d.hp <= 0) ko(a, d);
  }
  function spark(x, y, type) { S.sparks.push({ x, y: GY + y, type, t: 0 }); }
  // частинки: x, y — світові (y відносно підлоги)
  function burst(x, y, n, cols, sp = 2) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (.4 + Math.random()); S.parts.push({ x, y: GY + y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, c: cols[i % cols.length], t: 0, life: 30 + Math.random() * 30, w: Math.random() < .35 ? 3 : Math.random() < .5 ? 2 : 1 }); }
  }
  function ko(a, d) {
    d.hp = 0; setSt(d, 'ko'); d.vx = (a.x < d.x ? 1 : -1) * 2.8; d.vy = -3.6; d.y = Math.min(d.y, -1);
    S.sub = 'ko'; S.subT = 0; S.slow = 60; S.shake = 4;
    announce('СПРАВУ ЗАКРИТО!', 120, 5, ['#ffe9a6', '#f2c94c', '#d08a2e']);
    S.roundWinner = a.s; SND.play('ko');
  }

  function stepFight() {
    const [A, B] = S.F;
    if (S.hitstop > 0) { S.hitstop--; if (S.superFx) S.superFx.t++; return; }
    if (S.superFx && ++S.superFx.t > 40) S.superFx = null;
    if (S.slow > 0) { S.slow--; if (S.slow % 3) return; }
    S.subT++;
    if (S.sub === 'intro') {
      if (S.subT === 80) { announce('ПОЧАЛИ!', 45, 6, ['#ffffff', '#ffe9a6']); S.sub = 'play'; S.subT = 0; SND.play('fight'); }
    } else if (S.sub === 'play') {
      if (--S.timer <= 0) { S.timer = 0; timeOver(); }
    } else if (S.sub === 'ko' || S.sub === 'time') {
      if (S.subT === 110) {
        if (S.roundWinner >= 0) { S.wins[S.roundWinner]++; setSt(S.F[S.roundWinner], 'win'); announce('ПЕРЕМОГА: ' + S.F[S.roundWinner].def.name, 110, 3); SND.play('win'); }
        else announce('НІЧИЯ', 90, 5);
      }
      if (S.subT === 230) {
        const w = S.wins.findIndex(x => x >= C.winsNeeded);
        if (w >= 0) { S.ph = 'result'; S.t = 0; S.result = { w }; pushState(true); }
        else { S.round++; startRound(); }
      }
    }
    // боти
    for (let s = 0; s < 2; s++) if (S.bot[s] && !connected(s)) bot(S.F[s], S.F[1 - s], s);
    stepF(A, B, 0); stepF(B, A, 1);
    // розштовхування
    const dx = B.x - A.x;
    if (Math.abs(dx) < 20 && Math.abs(A.y - B.y) < 40 && A.st !== 'ko' && B.st !== 'ko') {
      // впритул: той, хто йде на суперника, просто зупиняється (не штовхає його назад)
      const sg = dx >= 0 ? 1 : -1, ov = 20 - Math.abs(dx);
      const aIn = A.vx * sg > 0.1, bIn = -B.vx * sg > 0.1;
      const pa = aIn && !bIn ? 1 : bIn && !aIn ? 0 : .5;
      A.x -= ov * pa * sg; B.x += ov * (1 - pa) * sg;
      if (A.x < 18) { B.x += 18 - A.x; A.x = 18; } if (B.x > W - 18) { A.x -= B.x - (W - 18); B.x = W - 18; }
      if (B.x < 18) { A.x += 18 - B.x; B.x = 18; } if (A.x > W - 18) { B.x -= A.x - (W - 18); A.x = W - 18; }
    }
    // камера: тримає обох у кадрі
    const mid = (A.x + B.x) / 2;
    S.cam = Math.max(0, Math.min(W - FW, Math.round(mid - FW / 2)));
    for (const f of S.F) f.x = Math.max(S.cam + 16, Math.min(S.cam + FW - 16, f.x));
    if (S.sub === 'play') { tryHit(A, B); tryHit(B, A); }
    // снаряди
    for (const p of S.proj) {
      p.t++; p.x += p.vx; if (p.t % 2 === 0) S.parts.push({ x: p.x - Math.sign(p.vx) * 10, y: GY + p.y + (Math.random() - .5) * 14, vx: -p.vx * .15, vy: (Math.random() - .5) * .6, c: Math.random() < .5 ? '#fff1b8' : PCOL[p.o], t: 0, life: 18, w: 1 });
      const tgt = S.F[1 - p.o];
      if (!p.dead && S.sub === 'play' && overlap([p.x - 12, p.y - 10, 24, 20], hurt(tgt))) { p.dead = true; applyHit(S.F[p.o], tgt, SUPER, p.x, p.y); }
      if (p.x < S.cam - 20 || p.x > S.cam + FW + 20) p.dead = true;
    }
    if (S.proj.length === 2 && !S.proj[0].dead && !S.proj[1].dead && Math.abs(S.proj[0].x - S.proj[1].x) < 12) { S.proj.forEach(p => p.dead = true); spark((S.proj[0].x + S.proj[1].x) / 2, -44, 'big'); }
    for (const p of S.proj) if (p.dead) S.F[p.o].projOut = false;
    S.proj = S.proj.filter(p => !p.dead);
  }
  function timeOver() {
    const [A, B] = S.F;
    S.sub = 'time'; S.subT = 0;
    S.roundWinner = A.hp > B.hp ? 0 : B.hp > A.hp ? 1 : -1;
    announce('ЧАС ВИЙШОВ', 100, 5);
  }

  /* ---------- комп'ютерний суперник ---------- */
  const AI = [{ cd: 30, blk: 0, mv: 0 }, { cd: 30, blk: 0, mv: 0 }];
  function bot(me, op, s) {
    const a = AI[s], d = op.x - me.x, ad = Math.abs(d), dirTo = d > 0 ? 'r' : 'l', away = d > 0 ? 'l' : 'r';
    const h = IN[s].kb; h.l = h.r = h.b = h.d = 0;
    if (S.sub !== 'play' || me.st === 'ko') return;
    a.cd--;
    if (a.blk > 0) { a.blk--; h.b = 1; return; }
    if (ATK[op.st] && op.t < 4 && ad < 50 && Math.random() < .35) { a.blk = 18; h.b = 1; return; }
    if (S.proj.some(p => p.o !== s && Math.abs(p.x - me.x) < 70) && Math.random() < .5) { a.blk = 25; return; }
    if (me.meter >= 100 && ad > 80 && Math.random() < .05) { IN[s].q.push('s'); return; }
    if (ad > 34) { h[dirTo] = 1; if (Math.random() < .006) IN[s].q.push('u'); }
    else if (a.cd <= 0) { IN[s].q.push(Math.random() < .55 ? 'p' : 'k'); a.cd = 22 + Math.random() * 40; }
    else if (Math.random() < .02) a.mv = 20;
    if (a.mv > 0) { a.mv--; h[away] = 1; h[dirTo] = 0; }
  }

  /* ---------- меню: лобі, вибір ---------- */
  const COLS = () => Math.min(6, roster.length);
  function menuInput(s, a) {
    if (S.ph === 'title') { if (a === 'p' || a === 'k' || a === 'enter') goSelect(); return; }
    if (S.ph === 'select') {
      const sel = S.sel[s], n = roster.length, cols = COLS();
      if (sel.ok) { if (a === 'd' || a === 'b') { sel.ok = false; SND.play('select'); } return; }
      if (a === 'l') sel.i = (sel.i - 1 + n) % n;
      else if (a === 'r') sel.i = (sel.i + 1) % n;
      else if (a === 'u') sel.i = (sel.i - cols + n * cols) % n;
      else if (a === 'd') sel.i = (sel.i + cols) % n;
      else if (a === 'p' || a === 'k') { sel.ok = true; SND.play('confirm'); }
      if ('lrud'.includes(a)) SND.play('select');
      return;
    }
    if (S.ph === 'result' && S.t > 60) {
      if (a === 'p') { S.ph = 'vs'; S.t = 0; }
      else if (a === 'k' || a === 'd' || a === 'enter') goSelect();
    }
  }
  function goSelect() { S.ph = 'select'; S.t = 0; S.sel.forEach(x => x.ok = false); if (S.sel[0].i === S.sel[1].i && roster.length > 1) S.sel[1].i = (S.sel[0].i + 1) % roster.length; pushState(true); }
  function act(a) {
    if (a === 'esc') { S.ph = 'title'; S.t = 0; pushState(true); return; }
    if (a === 'enter') {
      if (S.ph === 'select') { S.sel.forEach(x => x.ok = true); return; }
      if (S.ph === 'fight') return;
      menuInput(0, 'enter');
    }
  }

  function update() {
    S.t++; S.frame++;
    // з'єднання телефонів, що зникли
    if (S.ph !== 'fight') for (let s = 0; s < 2; s++) {
      const qq = IN[s].q.splice(0);
      for (const a of qq) menuInput(s, a);
      if (S.ph === 'select' && S.bot[s] && !connected(s) && !S.sel[s].ok && S.t > 50 + s * 25) { S.sel[s].i = Math.floor(Math.random() * roster.length); S.sel[s].ok = true; }
    }
    if (S.ph === 'select' && S.sel[0].ok && S.sel[1].ok) { if (!S.selDone) S.selDone = S.t; if (S.t - S.selDone > 40) { S.selDone = 0; S.ph = 'vs'; S.t = 0; pushState(true); } } else S.selDone = 0;
    if (S.ph === 'vs' && S.t > 150) { S.ph = 'fight'; S.t = 0; startMatch(); pushState(true); }
    if (S.ph === 'result' && S.t > 600 && !connected(0) && !connected(1)) goSelect();
    if (S.ph === 'fight') stepFight();
    if (S.ann) { S.ann.t++; if (S.ann.t > S.ann.dur) S.ann = null; }
    S.sparks.forEach(p => p.t++); S.sparks = S.sparks.filter(p => p.t < 14);
    for (const p of S.parts) { p.t++; p.x += p.vx; p.y += p.vy; p.vy += .12; p.vx *= .97; if (p.y > GY + 2) { p.y = GY + 2; p.vy *= -.35; p.vx *= .6; } }
    S.parts = S.parts.filter(p => p.t < p.life);
    if (S.flash > 0) S.flash--;
    if (S.pop && ++S.pop.t > 70) S.pop = null;
    S.combos.forEach(p => p.t++); S.combos = S.combos.filter(p => p.t < 60);
    if (S.shake > 0) S.shake = Math.max(0, S.shake - .2);
    pushState(false);
  }

  /* ---------- малювання ---------- */
  const GOLD = ['#ffeeb0', '#f0d07a', '#d7a84a', '#a77a2c'];
  const PCOL = ['#f2c14e', '#7fc8e8'], PDARK = ['#8a5f14', '#245a78'];
  function shadowAt(x, y) {
    const w = Math.max(8, 26 + y * .2) | 0;
    g.fillStyle = 'rgba(12,6,8,.45)';
    g.fillRect(Math.round(x - w / 2), GY - 1, w, 3); g.fillRect(Math.round(x - w / 2 + 3), GY - 2, w - 6, 5);
  }
  function drawFighter(f, opts = {}) {
    let pose = 'idle', fi = 0;
    const st = f.st, t = f.t;
    if (st === 'idle') { pose = 'idle'; fi = Math.floor(S.frame / 22) % 2; }
    else if (st === 'walk') { pose = 'walk'; fi = Math.floor(t / 7) % 4; }
    else if (st === 'jump') pose = 'jump';
    else if (st === 'fall') pose = 'fall';
    else if (st === 'punch' || st === 'kick') { pose = st; const A = ATK[st]; fi = t < A.s ? 0 : t < A.s + A.a ? 1 : 2; }
    else if (st === 'apunch' || st === 'akick') pose = st;
    else if (st === 'super') { pose = 'super'; fi = t < 10 ? 0 : 1; }
    else if (st === 'block') pose = 'block';
    else if (st === 'hit') pose = 'hit';
    else if (st === 'ko' || st === 'down') pose = 'ko';
    else if (st === 'win') { pose = 'win'; fi = Math.floor(S.frame / 18) % 2; }
    const spr = ART.sprite(f.def, pose, fi);
    const x = Math.round(f.x), y = Math.round(GY + f.y);
    if (!opts.noShadow) shadowAt(f.x, f.y);
    g.save(); g.translate(x, y);
    const lying = (st === 'ko' || st === 'down') && f.y >= 0 && f.t > 12 && !(st === 'down' && f.t > 46 && (f.t >> 2) % 2);
    g.scale(f.face, 1);
    if (lying) { g.rotate(-Math.PI / 2); g.translate(9, 0); }
    g.drawImage(f.flash > 0 ? ART.tinted(spr, '#ffffff') : spr, -ART.OX, -ART.OY);
    if (S.superFx && S.superFx.s === f.s && S.superFx.t < 26 && (S.superFx.t >> 1) % 2) g.drawImage(ART.tinted(spr, '#ffe39a'), -ART.OX, -ART.OY);
    g.restore();
  }
  function bar(x, y, w, h, frac, lag, right, col) {
    g.fillStyle = '#141015'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle = '#c9a046'; g.fillRect(x - 1, y - 1, w + 2, 1); g.fillStyle = '#6e4f1c'; g.fillRect(x - 1, y + h, w + 2, 1);
    g.fillStyle = '#3a1418'; g.fillRect(x, y, w, h);
    const lw = Math.round(w * Math.max(0, lag)), fw = Math.round(w * Math.max(0, frac));
    g.fillStyle = '#d0473c'; g.fillRect(right ? x + w - lw : x, y, lw, h);
    const bands = col || ['#fff1b8', '#f2cf6a', '#d9a640', '#a8782a'];
    for (let i = 0; i < h; i++) { g.fillStyle = bands[Math.min(bands.length - 1, Math.floor(i / h * bands.length))]; g.fillRect(right ? x + w - fw : x, y + i, fw, 1); }
    if (frac < .25 && frac > 0 && (S.frame >> 3) % 2) { g.fillStyle = 'rgba(255,90,70,.5)'; g.fillRect(right ? x + w - fw : x, y, fw, h); }
  }
  function hud() {
    const [A, B] = S.F;
    bar(8, 8, 124, 7, A.hp / C.hp, A.lag / C.hp, false);
    bar(188, 8, 124, 7, B.hp / C.hp, B.lag / C.hp, true);
    ART.txt(g, A.def.name, 8, 19, { color: PCOL[0] });
    ART.txt(g, B.def.name, 312, 19, { color: PCOL[1], align: 'right' });
    // перемоги в раундах — «печатки»
    for (let s = 0; s < 2; s++) for (let i = 0; i < C.winsNeeded; i++) {
      const x = s ? 182 + i * 9 : 132 - i * 9, y = 19, on = S.wins[s] > i;
      g.fillStyle = '#141015'; g.fillRect(x - 1, y - 1, 8, 8);
      g.fillStyle = on ? '#c0392f' : '#2a2226'; g.fillRect(x, y, 6, 6);
      if (on) { g.fillStyle = '#e8705f'; g.fillRect(x, y, 6, 1); g.fillStyle = '#f2d27a'; g.fillRect(x + 2, y + 2, 2, 2); }
    }
    // таймер
    g.fillStyle = '#141015'; g.fillRect(142, 2, 36, 22); g.fillStyle = '#2b2730'; g.fillRect(144, 4, 32, 18);
    g.fillStyle = '#c9a046'; g.fillRect(144, 4, 32, 1); g.fillStyle = '#6e4f1c'; g.fillRect(144, 21, 32, 1);
    const sec = Math.ceil(S.timer / 60);
    ART.txt(g, String(sec).padStart(2, '0'), 160, 7, { size: 2, align: 'center', bands: sec <= 10 ? ['#ff9a8a', '#e0483c'] : GOLD, outline: 1 });
    // супер-шкала
    for (let s = 0; s < 2; s++) {
      const f = S.F[s], full = f.meter >= 100, bw = 80, x = s ? FW - 8 - bw : 8, y = 172;
      g.fillStyle = '#141015'; g.fillRect(x - 2, y - 2, bw + 4, 8);
      g.fillStyle = '#1c2230'; g.fillRect(x, y, bw, 4);
      const w = Math.round(bw * f.meter / 100);
      g.fillStyle = full ? ((S.frame >> 2) % 2 ? '#fff1b8' : '#f2c94c') : PDARK[s]; g.fillRect(s ? x + bw - w : x, y, w, 4);
      g.fillStyle = full ? '#ffffff' : PCOL[s]; g.fillRect(s ? x + bw - w : x, y, w, 1);
      ART.txt(g, full ? 'СУПЕР ГОТОВИЙ' : 'СУПЕР', s ? FW - 8 : 8, 163, { color: full ? '#fff1b8' : '#9aa0aa', align: s ? 'right' : 'left' });
    }
  }
  // найбільший розмір тексту, що влазить у ширину
  function fitSize(text, want, maxW, o = {}) { let k = want; while (k > 1 && ART.txtW(text, Object.assign({}, o, { size: k })) > maxW) k--; return k; }
  function drawSparks() {
    for (const p of S.sparks) {
      const r = p.type === 'block' ? 2 + p.t * .5 : 3 + p.t * (p.type === 'big' ? 1.3 : .9), x = Math.round(p.x), y = Math.round(p.y);
      const c1 = p.type === 'block' ? '#bfe6ff' : '#fff6cf', c2 = p.type === 'block' ? '#5aa7d6' : '#f2a33a';
      g.fillStyle = c2;
      for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4 + (p.type === 'big' ? .2 : 0); const rr = a % 2 ? r * .6 : r; g.fillRect(Math.round(x + Math.cos(an) * rr) - 1, Math.round(y + Math.sin(an) * rr) - 1, 2, 2); }
      if (p.t < 6) { g.fillStyle = c1; g.fillRect(x - 2, y - 2, 5, 5); g.fillRect(x - 4, y, 9, 1); g.fillRect(x, y - 4, 1, 9); }
    }
  }
  function drawAnn() {
    const a = S.ann; if (!a) return;
    const cw = cv.width, base = fitSize(a.text, a.size, cw - 16, { outline: 2, shadow: 2 });
    const pop = a.t < 4 ? Math.min(base + 2, fitSize(a.text, base + 4 - a.t, cw - 8, { outline: 2, shadow: 2 })) : base;
    if (a.t > a.dur - 8 && (a.t % 2)) return;
    // напис — чітким шрифтом у повній роздільності, на темній смузі (щоб не зливався з гербом і фоном)
    const ty = Math.round(cv.height * .3) - pop * 3, bh = pop * 7 + 10, grow = Math.min(1, (a.t + 1) / 5);
    g.fillStyle = 'rgba(12,9,16,.62)'; g.fillRect(0, ty - 5, cw, Math.round(bh * grow));
    g.fillStyle = 'rgba(242,201,76,.55)'; g.fillRect(0, ty - 5, cw, 1); g.fillRect(0, ty - 5 + Math.round(bh * grow) - 1, cw, 1);
    ART.txt(g, a.text, cw / 2, ty, { size: pop, align: 'center', bands: a.color || GOLD, outline: 2, shadow: 2, scolor: '#141015', crisp: true, maxW: cw - 40 });
  }
  function dither(alpha = .6) {
    g.fillStyle = `rgba(14,10,16,${alpha})`; g.fillRect(0, 0, W, H);
  }

  // QR
  let qrCache = [null, null];
  function phoneURL(s) {
    const u = new URL('boi-pult.html', location.href);
    u.search = ''; u.searchParams.set('r', room); u.searchParams.set('p', s + 1); u.searchParams.set('b', brokerIdx);
    if (q.get('broker')) u.searchParams.set('broker', q.get('broker'));
    return u.toString();
  }
  function qrCanvas(s) {
    if (qrCache[s]) return qrCache[s];
    const qq = qrcode(0, 'L'); qq.addData(phoneURL(s)); qq.make();
    const n = qq.getModuleCount(), m = 2, pad = 3, c = document.createElement('canvas');
    c.width = c.height = n * m + pad * 2; const x = c.getContext('2d');
    x.fillStyle = '#f4efe4'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#141015';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qq.isDark(r, k)) x.fillRect(pad + k * m, pad + r * m, m, m);
    return (qrCache[s] = c);
  }
  function card(s, x, y) {
    const qc = qrCanvas(s), w = qc.width + 8, h = qc.height + 30;
    g.fillStyle = '#141015'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle = PDARK[s]; g.fillRect(x, y, w, h);
    g.fillStyle = PCOL[s]; g.fillRect(x, y, w, 2);
    ART.txt(g, 'ГРАВЕЦЬ ' + (s + 1), x + w / 2, y + 5, { align: 'center', color: '#fff' });
    g.drawImage(qc, x + 4, y + 15);
    const on = connected(s), st = on ? 'ТЕЛЕФОН ГОТОВИЙ' : S.bot[s] ? "КОМП'ЮТЕР" : 'СКАНУЙ QR';
    ART.txt(g, st, x + w / 2, y + h - 11, { align: 'center', color: on ? '#b8f0a0' : S.bot[s] ? '#e8e0c8' : PCOL[s] });
    return w;
  }
  let titleDemo = null;
  function drawTitle() {
    if (!titleDemo || S.t % 420 === 1) {
      const a = Math.floor(Math.random() * roster.length); let b = Math.floor(Math.random() * roster.length); if (roster.length > 1 && b === a) b = (a + 1) % roster.length;
      titleDemo = [Object.assign(mkF(0, roster[a]), { x: 206 }), Object.assign(mkF(1, roster[b]), { x: 274 })];
    }
    dither(.28);
    titleDemo.forEach(f => drawFighter(f));
    const bob = Math.round(Math.sin(S.t / 30) * 1);
    ART.txt(g, C.title, 240, 52 + bob, { size: 8, align: 'center', bands: GOLD, outline: 2, shadow: 3, scolor: '#3a2410' });
    if (C.subtitle) ART.txt(g, C.subtitle, 240, 116, { size: 2, align: 'center', color: '#e8e0c8', outline: 1 });
    card(0, 22, 72); const w2 = qrCanvas(1).width + 8; card(1, W - 22 - w2, 72);
    const ready = connected(0) || connected(1) || S.bot[1];
    if ((S.t >> 5) % 2 || !ready) ART.txt(g, ready ? 'НАТИСНІТЬ «УДАР», ЩОБ ПОЧАТИ' : 'ВІДСКАНУЙТЕ QR ТЕЛЕФОНОМ', 240, 247, { size: 1, align: 'center', color: '#fff1b8' });
    ART.txt(g, 'ENTER — ПОЧАТИ   C — ГРАВЕЦЬ 2 КОМП\'ЮТЕР   B — БІЙЦІ   ПОДВІЙНИЙ КЛІК — ВЕСЬ ЕКРАН', 240, 259, { size: 1, align: 'center', color: '#8d8a94', outline: 0 });
    ART.txt(g, 'КІМНАТА ' + room + (netState === 'online' ? '' : ' · ЗВ\'ЯЗОК…'), 240, 4, { align: 'center', color: netState === 'online' ? '#6d6a74' : '#e0483c', outline: 0 });
  }
  function portraitHead(def) {
    // голова = верхня частина спрайта «sel»
    return ART.sprite(def, 'sel', 0);
  }
  function drawSelect() {
    dither(.48);
    ART.txt(g, 'ОБЕРІТЬ БІЙЦЯ', 240, 8, { size: 3, align: 'center', bands: GOLD, outline: 2, shadow: 1 });
    const n = roster.length, cols = COLS(), rows = Math.ceil(n / cols), cw = 42, ch = 44, gap = 4;
    const gw = cols * cw + (cols - 1) * gap, x0 = Math.round(240 - gw / 2), y0 = Math.max(n > 6 ? 96 : 40, 150 - Math.round((rows * ch + (rows - 1) * gap) / 2) - 20);
    roster.forEach((d, i) => {
      const cx = x0 + (i % cols) * (cw + gap), cy = y0 + Math.floor(i / cols) * (ch + gap);
      g.fillStyle = '#141015'; g.fillRect(cx - 1, cy - 1, cw + 2, ch + 2);
      g.fillStyle = '#2b2730'; g.fillRect(cx, cy, cw, ch); g.fillStyle = '#3a3540'; g.fillRect(cx, cy, cw, 1);
      const spr = portraitHead(d);
      g.save(); g.beginPath(); g.rect(cx, cy, cw, ch - 9); g.clip();
      g.drawImage(spr, Math.round(cx + cw / 2 - ART.OX), Math.round(cy + 82 - ART.OY));
      g.restore();
      g.fillStyle = '#1b181e'; g.fillRect(cx, cy + ch - 9, cw, 9);
      const nm = d.name.length > 9 ? d.name.slice(0, 8) + '.' : d.name;
      ART.txt(g, d.name, cx + cw / 2, cy + ch - 8, { align: 'center', color: '#e8e0c8', outline: 0, maxW: cw - 3 });
      for (let s = 0; s < 2; s++) if (S.sel[s].i === i) {
        const blink = S.sel[s].ok || (S.frame >> 3) % 2;
        g.fillStyle = blink ? PCOL[s] : PDARK[s];
        const o = s ? 3 : 1;
        g.fillRect(cx - o - 1, cy - o - 1, cw + o * 2 + 2, 2); g.fillRect(cx - o - 1, cy + ch + o - 1, cw + o * 2 + 2, 2);
        g.fillRect(cx - o - 1, cy - o - 1, 2, ch + o * 2 + 2); g.fillRect(cx + cw + o - 1, cy - o - 1, 2, ch + o * 2 + 2);
        g.fillStyle = PCOL[s]; g.fillRect(s ? cx + cw - 12 : cx, cy - o - 8, 12, 7);
        ART.txt(g, (s + 1) + 'P', s ? cx + cw - 6 : cx + 6, cy - o - 7, { align: 'center', color: '#141015', outline: 0 });
      }
    });
    // великі бійці з боків
    for (let s = 0; s < 2; s++) {
      const d = roster[S.sel[s].i], f = Object.assign(mkF(s, d), { x: s ? 430 : 50, st: S.sel[s].ok ? 'win' : 'idle' });
      g.save(); g.translate(f.x, GY); g.scale(2, 2); g.translate(-f.x, -GY);
      drawFighter(f, { noShadow: false }); g.restore();
      const tx = s ? 470 : 10, al = s ? 'right' : 'left';
      ART.txt(g, d.name, tx, 44, { size: 2, align: al, color: PCOL[s], outline: 1 });
      if (d.tag) ART.txt(g, d.tag.toUpperCase(), tx, 60, { align: al, color: '#c9c3b4', outline: 1 });
      ART.txt(g, 'СУПЕР: ' + d.supName, tx, 70, { align: al, color: '#8d8a94', outline: 1 });
      const how = connected(s) ? (S.sel[s].ok ? 'ГОТОВИЙ!' : 'ОБИРАЄ…') : S.bot[s] ? "КОМП'ЮТЕР" : 'КЛАВІАТУРА';
      ART.txt(g, how, tx, 80, { align: al, color: S.sel[s].ok ? '#b8f0a0' : '#e8e0c8', outline: 1 });
    }
    ART.txt(g, '«УДАР» — ОБРАТИ   «БЛОК» — ПЕРЕДУМАТИ   B — ДОДАТИ БІЙЦЯ', 240, 259, { align: 'center', color: '#8d8a94', outline: 0 });
  }
  function drawVS() {
    const t = S.t, [a, b] = [roster[S.sel[0].i], roster[S.sel[1].i]];
    g.fillStyle = '#141015'; g.fillRect(0, 0, W, H);
    // дві половини
    const slide = Math.max(0, 40 - t) * 6;
    g.fillStyle = '#3b2a12'; g.beginPath(); g.moveTo(-slide, 0); g.lineTo(262 - slide, 0); g.lineTo(218 - slide, H); g.lineTo(-slide, H); g.fill();
    g.fillStyle = '#13283a'; g.beginPath(); g.moveTo(262 + slide, 0); g.lineTo(W + slide, 0); g.lineTo(W + slide, H); g.lineTo(218 + slide, H); g.fill();
    for (let y = 0; y < H; y += 4) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, W, 2); }
    for (let s = 0; s < 2; s++) {
      const d = s ? b : a, x = s ? 360 + slide : 120 - slide;
      const f = Object.assign(mkF(s, d), { x, face: s ? -1 : 1, st: 'idle' });
      g.save(); g.translate(x, 238); g.scale(3, 3); g.translate(-x, -GY); drawFighter(f, { noShadow: true }); g.restore();
      ART.txt(g, d.name, s ? 470 : 10, s ? 240 : 14, { size: 3, align: s ? 'right' : 'left', color: PCOL[s], outline: 2, shadow: 1 });
    }
    if (t > 36) ART.txt(g, 'VS', 240, 110, { size: t < 42 ? 9 : 7, align: 'center', bands: GOLD, outline: 2, shadow: 3, scolor: '#3a2410' });
  }
  function drawResult() {
    const w = S.result.w, f = S.F[w], l = S.F[1 - w];
    dither(.4);
    ART.txt(g, 'ВЕРДИКТ', 240, 18, { size: 4, align: 'center', bands: GOLD, outline: 2, shadow: 2, scolor: '#3a2410' });
    const wf = Object.assign({}, f, { x: 240, y: 0, st: 'win', face: 1 });
    g.save(); g.translate(240, GY); g.scale(2, 2); g.translate(-240, -GY); drawFighter(wf); g.restore();
    const lf = Object.assign({}, l, { x: 370, y: 0, st: 'ko', t: 99, face: -1 }); drawFighter(lf);
    ART.txt(g, 'ПЕРЕМОЖЕЦЬ: ' + f.def.name, 240, 52, { size: 2, align: 'center', color: PCOL[w], outline: 1 });
    ART.txt(g, 'РАХУНОК ' + S.wins[0] + ':' + S.wins[1], 240, 70, { align: 'center', color: '#e8e0c8', outline: 1 });
    if (S.t > 60 && (S.t >> 5) % 2) ART.txt(g, '«УДАР» — РЕВАНШ      «НОГА» — ІНШІ БІЙЦІ', 240, 252, { align: 'center', color: '#fff1b8', outline: 1 });
    // конфетті з пікселів
    for (let i = 0; i < 60; i++) {
      const x = (i * 97 + S.t * (1 + i % 3) * .3) % W, y = (i * 53 + S.t * (1 + i % 4) * .7) % H;
      g.fillStyle = ['#f2c94c', '#e0483c', '#7fc8e8', '#f4efe4'][i % 4]; g.fillRect(x | 0, y | 0, 2, i % 3 ? 1 : 2);
    }
  }
  // суперудар: спалах, затемнення і смуга з обличчям бійця та назвою прийому (як у класичних файтингах)
  // піксельна голова з фото — для кат-сцени (з темним контуром)
  function headCanvas(def) {
    const h = def._photo; if (!h) return null;
    if (h._cv) return h._cv;
    const W = h.width + 2, H = h.height + 2, c = document.createElement('canvas'); c.width = W; c.height = H;
    const cg = c.getContext('2d'), id = cg.createImageData(W, H), d = id.data;
    const at = (x, y) => x >= 0 && y >= 0 && x < h.width && y < h.height && h.px[y * h.width + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = at(x - 1, y - 1), i = (y * W + x) * 4;
      if (p) { d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; }
      else if (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y)) { d[i] = 20; d[i + 1] = 16; d[i + 2] = 21; d[i + 3] = 255; }
    }
    cg.putImageData(id, 0, 0); return (h._cv = c);
  }
  function drawCutIn() {
    const fx = S.superFx; if (!fx || fx.t >= 50) return;
    const f = S.F[fx.s], t = fx.t, s = fx.s;
    if (t < 3) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, FW, FH); return; }
    g.fillStyle = 'rgba(8,6,12,.62)'; g.fillRect(0, 0, FW, FH);
    const open = Math.min(1, (t - 3) / 5), close = t > 42 ? Math.max(0, (50 - t) / 8) : 1;
    const bh = Math.round(70 * Math.min(open, close)), y0 = 86 - (bh >> 1);
    if (bh <= 0) return;
    g.save(); g.beginPath(); g.rect(0, y0, FW, bh); g.clip();
    g.fillStyle = PDARK[s]; g.fillRect(0, y0, FW, bh);
    // діагональні смуги, що летять
    for (let i = -2; i < 22; i++) {
      const x = ((i * 22 + (s ? -1 : 1) * t * 9) % (FW + 60) + FW + 60) % (FW + 60) - 40;
      g.fillStyle = i % 3 ? 'rgba(255,255,255,.08)' : 'rgba(255,241,184,.22)';
      for (let y = y0; y < y0 + bh; y++) g.fillRect(Math.round(x + (y - y0) * .5), y, i % 3 ? 6 : 3, 1);
    }
    // обличчя, крупно
    const slide = Math.max(0, 12 - t) * 14, fxp = s ? FW - 70 + slide : 70 - slide;
    const hc = headCanvas(f.def);
    if (f.def._real && hc) { const m = g.getTransform(); REAL.push({ im: f.def._real, m: [m.a, m.b, m.c, m.d, m.e, m.f], x: fxp, y: 86 + 38, ang: 0, flip: !!s, w: 68, cut: true, clip: [y0, bh] }); }
    else if (hc) { g.save(); g.translate(fxp, 86); if (s) g.scale(-1, 1); g.scale(2, 2); g.drawImage(hc, -Math.floor(hc.width / 2), -Math.floor(hc.height / 2) + 1); g.restore(); }
    else { const spr = ART.sprite(f.def, 'sel', 0); g.save(); g.translate(fxp, 86); if (s) g.scale(-1, 1); g.scale(3, 3); g.drawImage(spr, -(ART.OX + 2), -(ART.OY - 60)); g.restore(); }
    g.restore();
    g.fillStyle = PCOL[s]; g.fillRect(0, y0, FW, 2); g.fillRect(0, y0 + bh - 2, FW, 2);
    // назва прийому
    const words = (f.def.supName + '!').split(' '), maxW = FW - 140;
    let lines = [words.join(' ')];
    if (words.length > 1 && fitSize(lines[0], 3, maxW, { outline: 2 }) < 3) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).join(' '), words.slice(h).join(' ')]; }
    const ts = Math.min(...lines.map(l => fitSize(l, 3, maxW, { outline: 2 }))), tslide = Math.max(0, 14 - t) * 20;
    const tx0 = s ? 14 - tslide : FW - 14 + tslide, lh = ts * 7 + 4, ty = 84 - Math.round(lines.length * lh / 2);
    if (bh > 30) {
      ART.txt(g, 'СУПЕРУДАР', tx0, ty - 10, { size: 1, align: s ? 'left' : 'right', color: '#fff1b8', outline: 1 });
      lines.forEach((l, i) => ART.txt(g, l, tx0, ty + i * lh + (t % 4 < 2 ? 0 : 1), { size: ts, align: s ? 'left' : 'right', bands: ['#ffffff', '#ffe39a', '#f2c94c'], outline: 2, shadow: 1 }));
    }
  }
  function drawFight(sh) {
    g.save(); g.translate(-S.cam + sh[0], -CAMY + sh[1]);
    g.drawImage(ART.stage(), 0, 0);
    ART.stageAnim(g, S.frame);
    if (S.superFx && S.superFx.t < 30) { g.fillStyle = 'rgba(10,6,12,.55)'; g.fillRect(0, 0, W, H); }
    const order = S.F.slice().sort((a, b) => (a.st === 'ko') - (b.st === 'ko') || (ATK[a.st] ? 1 : 0) - (ATK[b.st] ? 1 : 0));
    order.forEach(f => drawFighter(f));
    S.proj.forEach(p => {
      // «шлейф» з напівпрозорих копій
      g.globalAlpha = .25; ART.projectile(g, p.type, p.x - p.vx * 3, GY + p.y, Math.sign(p.vx), p.t - 3, 2);
      g.globalAlpha = .5; ART.projectile(g, p.type, p.x - p.vx * 1.5, GY + p.y, Math.sign(p.vx), p.t - 1, 2);
      g.globalAlpha = 1; ART.projectile(g, p.type, p.x, GY + p.y, Math.sign(p.vx), p.t, 2);
    });
    drawSparks();
    for (const p of S.parts) { g.globalAlpha = Math.min(1, (p.life - p.t) / 10); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.w === 3 ? 2 : p.w); }
    g.globalAlpha = 1;
    g.restore();
    if (S.flash > 0) { g.fillStyle = `rgba(255,250,230,${S.flash / 6})`; g.fillRect(0, 0, FW, FH); }
    hud();
    for (const c of S.combos) if (c === S.combos.filter(x => x.s === c.s).slice(-1)[0]) ART.txt(g, c.n + ' УДАРИ', c.s ? FW - 8 : 8, 32, { size: 2, align: c.s ? 'right' : 'left', bands: ['#ffffff', PCOL[c.s]], outline: 1 });
    drawCutIn();
    if (S.pop) {
      const p = S.pop, k = p.t < 3 ? 5 : p.t < 6 ? 4 : 3;
      if (!(p.t > 60 && p.t % 2)) ART.txt(g, p.text, FW / 2, 58 - k * 3 + (p.t < 6 ? 0 : Math.round(Math.sin(p.t * .5))), { size: fitSize(p.text, k, FW - 8, { outline: 2, shadow: 2 }), align: 'center', bands: ['#ffffff', '#fff1b8', '#f2c94c', '#d08a2e'], outline: 2, shadow: 2, scolor: '#3a2410', crisp: true, maxW: FW - 12 });
    }
    drawAnn();
  }
  function setRes(w, h) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; g.imageSmoothingEnabled = false; fit(); } }
  function draw() {
    REAL.length = 0;
    const fight = S.ph === 'fight';
    setRes(fight ? FW : W, fight ? FH : H);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sh = S.shake > 0 ? [Math.round((Math.random() - .5) * S.shake * 2), Math.round((Math.random() - .5) * S.shake)] : [0, 0];
    if (fight) { drawFight(sh); }
    else {
      g.translate(sh[0], sh[1]);
      g.drawImage(ART.stage(), 0, 0);
      ART.stageAnim(g, S.frame);
      if (S.ph === 'title') drawTitle();
      else if (S.ph === 'select') drawSelect();
      else if (S.ph === 'vs') drawVS();
      else if (S.ph === 'result') drawResult();
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    // індикатор зв'язку
    if (S.ph !== 'title') for (let s = 0; s < 2; s++) { g.fillStyle = connected(s) ? '#6fd36a' : S.bot[s] ? '#8d8a94' : '#3a3540'; g.fillRect(s ? cv.width - 4 : 2, cv.height - 4, 2, 2); }
  }

  /* ---------- масштаб і цикл ---------- */
  function fit() {
    const dpr = window.devicePixelRatio || 1, k = Math.min(innerWidth / W, innerHeight / H);
    const cw = Math.floor(W * k), ch = Math.floor(H * k);
    disp.style.width = cw + 'px'; disp.style.height = ch + 'px';
    const dw = Math.round(cw * dpr), dh = Math.round(ch * dpr);
    if (disp.width !== dw || disp.height !== dh) { disp.width = dw; disp.height = dh; }
  }
  const TXT = []; ART.setSink(TXT);
  function drawTexts() {
    const sc = disp.width / cv.width;
    dg.save(); dg.textBaseline = 'middle'; dg.lineJoin = 'round';
    for (const t of TXT) {
      const o = t.o, fs = Math.round(o.size * 7 * sc), lh = 7 * o.size;
      dg.font = `${fs}px "PS2P", "Tiny5", sans-serif`;
      const w = dg.measureText(t.str).width;
      // ширину підганяємо під місце, яке текст займав би пікселями (+15%), щоб нічого не наїжджало
      const maxW = (o.maxW || t.w * 1.25) * sc, k = w > maxW ? maxW / w : 1;
      let x = t.x * sc; if (o.align === 'center') x = t.x * sc - (t.w * sc) / 2 + (t.w * sc - w * k) / 2; else if (o.align === 'right') x = t.x * sc - w * k;
      const cy = (t.y + lh / 2 - o.size * .5) * sc;
      dg.globalAlpha = t.a;
      dg.save(); dg.translate(x, cy); dg.scale(k, 1);
      if (o.shadow) { dg.fillStyle = o.scolor || o.ocolor || '#141015'; dg.lineWidth = Math.max(2, (o.outline || 1) * sc * 1.1); dg.strokeStyle = dg.fillStyle; dg.strokeText(t.str, o.shadow * sc * .8, o.shadow * sc * .8); dg.fillText(t.str, o.shadow * sc * .8, o.shadow * sc * .8); }
      if (o.outline) { dg.lineWidth = Math.max(2.5, o.outline * sc * 1.25); dg.strokeStyle = o.ocolor || '#141015'; dg.strokeText(t.str, 0, 0); }
      if (o.bands && o.bands.length > 1) { const gr = dg.createLinearGradient(0, -fs * .4, 0, fs * .4); o.bands.forEach((c, i) => { gr.addColorStop(i / o.bands.length, c); gr.addColorStop((i + 1) / o.bands.length - .001, c); }); dg.fillStyle = gr; }
      else dg.fillStyle = (o.bands && o.bands[0]) || o.color || '#fff';
      dg.fillText(t.str, 0, 0);
      dg.restore();
    }
    dg.restore(); TXT.length = 0;
  }
  // справжні голови малюються вже в повній роздільності екрана
  const REAL = [];
  function drawReal() {
    const sc = disp.width / cv.width, cutOn = S.superFx && S.superFx.t < 50;
    for (const r of REAL) {
      if (!r.cut && cutOn && S.ph === 'fight') continue;
      const m = r.m; dg.save();
      dg.setTransform(sc * m[0], sc * m[1], sc * m[2], sc * m[3], sc * m[4], sc * m[5]);
      if (r.clip) { dg.beginPath(); dg.rect(-1e4, r.clip[0], 2e4, r.clip[1]); dg.clip(); }
      dg.translate(r.x, r.y); if (r.ang) dg.rotate(r.ang); if (r.flip) dg.scale(-1, 1);
      const w = r.w || 35, h = w * r.im.height / r.im.width;
      dg.imageSmoothingEnabled = true; dg.imageSmoothingQuality = 'high';
      // темна обвідка, як у пікселів
      dg.shadowColor = 'rgba(20,16,21,.95)'; dg.shadowBlur = 0;
      dg.shadowOffsetX = 0; dg.shadowOffsetY = 0; dg.shadowBlur = 1.5 * sc;
      if (r.flash) dg.filter = 'brightness(2.2)';
      dg.drawImage(r.im, -w / 2, -h + 1, w, h);
      dg.restore();
    }
  }
  function present() {
    presentPix(); drawReal(); drawTexts();
  }
  function presentPix() {
    const dw = disp.width, dh = disp.height, K = Math.max(1, Math.ceil(dw / cv.width));
    if (dw === cv.width * K && dh === cv.height * K) { dg.imageSmoothingEnabled = false; dg.drawImage(cv, 0, 0, dw, dh); return; }
    if (mid.width !== cv.width * K || mid.height !== cv.height * K) { mid.width = cv.width * K; mid.height = cv.height * K; }
    mg.imageSmoothingEnabled = false; mg.drawImage(cv, 0, 0, mid.width, mid.height);
    dg.imageSmoothingEnabled = true; dg.imageSmoothingQuality = 'high'; dg.drawImage(mid, 0, 0, dw, dh);
  }
  addEventListener('resize', fit);
  let acc = 0, lastT = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (!lastT) lastT = ts; acc += Math.min(100, ts - lastT); lastT = ts;
    let n = 0; while (acc >= 1000 / 60 && n < 5) { update(); acc -= 1000 / 60; n++; }
    if (n) { TXT.length = 0; draw(); present(); }
  }
  async function start() {
    fit();
    try { await Promise.all([document.fonts.load('8px "Tiny5"', 'АБВҐЄЇІ'), document.fonts.load('8px "Tiny5"', 'AB12'), document.fonts.load('20px "PS2P"', 'АБВҐЄЇІ'), document.fonts.load('20px "PS2P"', 'AB12')]); } catch (e) {}
    await ART.loadEmblem('boi/emblem.png');
    await loadRoster();
    if (S.sel[1].i === S.sel[0].i && roster.length > 1) S.sel[1].i = 1;
    startNet();
    requestAnimationFrame(loop);
    if (q.get('demo') === '1') { S.bot = [true, true]; goSelect(); }
  }
  // для тестів і редактора
  return { start, S, IN, reload: loadRoster, get roster() { return roster; }, prep, pause(v) { S.editor = v; }, act, phoneURL };
})();
