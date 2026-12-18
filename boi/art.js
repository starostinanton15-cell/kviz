/* ПОЗОВ — уся піксельна графіка малюється кодом: бійці, голови з фото, сцена «Зала засідань», текст */
const ART = (() => {
  const W = 480, H = 270, GY = 236; // GY — рівень підлоги

  /* ---------- кольори ---------- */
  const hex = c => { c = String(c || '#000').replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const cl = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
  const mul = (c, k) => [cl(c[0] * k), cl(c[1] * k), cl(c[2] * k)];
  // тінь холодніша, світло тепліше — класичний прийом піксель-арту
  const shadow = c => [cl(c[0] * .66 + 6), cl(c[1] * .66 + 2), cl(c[2] * .7 + 18)];
  const light = c => [cl(c[0] * .86 + 42), cl(c[1] * .86 + 36), cl(c[2] * .86 + 22)];
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const INK = hex('#141015');

  /* ---------- спрайт бійця ---------- */
  const SW = 76, SH = 98, OX = 36, OY = 94; // ступні в (OX, OY)
  const NOSHADE = 12; // частини з номером >= 12 не затінюються (фото-голова, дрібні деталі)

  // кути в градусах: 0 = вниз, 90 = вперед, 180 = вгору, -90 = назад
  const P = (o) => Object.assign({ lean: 4, sF: 30, fF: 150, sB: 15, fB: 135, hF: 16, kF: -4, hB: -16, kB: -10, hy: 0, air: 0, face: 'n' }, o);
  const POSES = {
    idle: [P({}), P({ lean: 5, sF: 33, fF: 145, sB: 18, fB: 130, hF: 20, kF: -8, hB: -19, kB: -14 })],
    walk: [P({ lean: 7, hF: 28, kF: 8, hB: -24, kB: -22 }), P({ lean: 7, hF: 8, kF: -14, hB: -6, kB: -8 }), P({ lean: 7, hF: -20, kF: -20, hB: 26, kB: 8 }), P({ lean: 7, hF: -4, kF: -10, hB: 6, kB: -16 })],
    jump: [P({ lean: 4, sF: 50, fF: 160, sB: 30, fB: 150, hF: 72, kF: -12, hB: 34, kB: -40, air: 1 })],
    fall: [P({ lean: 2, sF: 40, fF: 140, sB: 20, fB: 120, hF: 30, kF: 2, hB: -10, kB: -22, air: 1 })],
    punch: [P({ lean: -2, sF: -14, fF: 100, sB: 25, fB: 150, hF: 18, kF: -4, hB: -20, kB: -12 }), P({ lean: 14, sF: 88, fF: 90, sB: 8, fB: 120, hF: 26, kF: 4, hB: -26, kB: -14 }), P({ lean: 8, sF: 58, fF: 122, sB: 15, fB: 135, hF: 20, kF: -2, hB: -20, kB: -12 })],
    kick: [P({ lean: -6, sF: 20, fF: 140, sB: -10, fB: 120, hF: 76, kF: -24, hB: -4, kB: -6 }), P({ lean: -18, sF: -25, fF: 10, sB: 40, fB: 150, hF: 92, kF: 94, hB: -6, kB: -6 }), P({ lean: -8, sF: 15, fF: 140, sB: 0, fB: 120, hF: 55, kF: -10, hB: -6, kB: -8 })],
    apunch: [P({ lean: 10, sF: 88, fF: 90, sB: 10, fB: 120, hF: 60, kF: -10, hB: 20, kB: -30, air: 1 })],
    akick: [P({ lean: -10, sF: 30, fF: 150, sB: -20, fB: 100, hF: 82, kF: 84, hB: 22, kB: -30, air: 1 })],
    block: [P({ lean: -4, sF: 62, fF: 172, sB: 52, fB: 168, hF: 20, kF: -8, hB: -22, kB: -16 })],
    hit: [P({ lean: -20, sF: -35, fF: 10, sB: -50, fB: -10, hF: 14, kF: -4, hB: -26, kB: -18, face: 'hit' })],
    ko: [P({ lean: -34, sF: -60, fF: -30, sB: -80, fB: -60, hF: 30, kF: 20, hB: -10, kB: -10, face: 'ko' })],
    win: [P({ lean: -2, sF: 112, fF: 172, sB: 20, fB: 60, hF: 10, kF: 0, hB: -10, kB: 0, face: 'win' }), P({ lean: -1, sF: 106, fF: 166, sB: 22, fB: 66, hF: 14, kF: -4, hB: -13, kB: -4, face: 'win' })],
    super: [P({ lean: -10, sF: -40, fF: -80, sB: 20, fB: 120, hF: 20, kF: -2, hB: -24, kB: -12 }), P({ lean: 16, sF: 95, fF: 95, sB: -20, fB: 30, hF: 30, kF: 6, hB: -28, kB: -16 })],
    sel: [P({ lean: 2, sF: 20, fF: 40, sB: 10, fB: 20, hF: 8, kF: 0, hB: -8, kB: 0 })]
  };
  const rad = d => d * Math.PI / 180;
  const limb = (x, y, a, len) => [x + Math.sin(rad(a)) * len, y + Math.cos(rad(a)) * len];

  function newBuf() { return { c: new Uint32Array(SW * SH), p: new Uint8Array(SW * SH), rgb: new Array(SW * SH) }; }
  function put(b, x, y, c, part) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= SW || y >= SH) return;
    const i = y * SW + x; b.rgb[i] = c; b.p[i] = part;
  }
  function capsule(b, ax, ay, bx, by, r, c, part) {
    ax += OX; bx += OX; ay += OY; by += OY;
    const x0 = Math.floor(Math.min(ax, bx) - r - 1), x1 = Math.ceil(Math.max(ax, bx) + r + 1);
    const y0 = Math.floor(Math.min(ay, by) - r - 1), y1 = Math.ceil(Math.max(ay, by) + r + 1);
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-6;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + .5, py = y + .5;
      let t = ((px - ax) * dx + (py - ay) * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
      if (ex * ex + ey * ey <= r * r) put(b, x, y, c, part);
    }
  }
  function ellipse(b, cx, cy, rx, ry, test) {
    cx += OX; cy += OY;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry;
      if (u * u + v * v <= 1) test(x, y, x + .5 - cx, y + .5 - cy);
    }
  }

  function finish(b) {
    const out = document.createElement('canvas'); out.width = SW; out.height = SH;
    const g = out.getContext('2d'), id = g.createImageData(SW, SH), d32 = new Uint32Array(id.data.buffer);
    const P_ = b.p, at = (x, y) => (x < 0 || y < 0 || x >= SW || y >= SH) ? 0 : P_[y * SW + x];
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const i = y * SW + x, k = P_[i];
      if (k) {
        let c = b.rgb[i];
        if (k < NOSHADE) {
          if (!at(x - 1, y) || !at(x, y - 1)) c = light(c);
          else if (at(x + 1, y) !== k || at(x, y + 1) !== k) c = shadow(c);
        }
        d32[i] = pack(c[0], c[1], c[2]);
      } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) {
        d32[i] = pack(INK[0], INK[1], INK[2]);
      }
    }
    g.putImageData(id, 0, 0);
    return out;
  }

  // частини
  const PT = { armB: 1, legB: 2, hairB: 3, torso: 4, legF: 5, skirt: 6, neck: 7, face: 8, hair: 9, armF: 10, hand: 11, photo: 12, det: 13 };

  function drawHead(b, L, hx, hy, face, photo, lean = 4) {
    if (photo) {
      // голова з фото: сидить на шиї (підборіддя трохи на комірі) і нахиляється разом з тілом
      const w = photo.width, h = photo.height, data = photo.px;
      // дрібний нахил піксельної голови дає «розлам» по рядках — тому малі кути не крутимо, а лише зсуваємо
      const deg = (lean - 4) * .85, a = Math.abs(deg) < 12 ? 0 : rad(deg), ca = Math.cos(a), sa = Math.sin(a);
      // центр голови — над серединою плечей; низ — трохи вище плечей, щоб було видно шию
      const px0 = OX + hx - 1 + (a ? 0 : Math.round(deg / 6)), py0 = OY + hy + 11;          // точка обертання — низ голови (шия)
      const R = Math.ceil(Math.hypot(w, h)) + 1;
      for (let dy = -R; dy <= 2; dy++) for (let dx = -R; dx <= R; dx++) {
        // зворотне обертання: де цей піксель був у вихідній голові
        const sx = ca * dx + sa * dy, sy = -sa * dx + ca * dy;
        const ix = Math.floor(sx + w / 2), iy = Math.floor(sy + h);
        if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue;
        const c = data[iy * w + ix]; if (c) put(b, Math.round(px0 + dx), Math.round(py0 + dy), c, PT.photo);
      }
      return;
    }
    const skin = hex(L.skin), hair = hex(L.hair), st = L.hairStyle || 'short';
    const X = v => Math.floor(OX + hx + v), Y = v => Math.floor(OY + hy + v);
    // вухо і обличчя
    ellipse(b, hx, hy, 8, 9.5, (x, y) => put(b, x, y, skin, PT.face));
    // волосся
    const hairAt = (x, y, u, v) => {
      if (st === 'bald') return u < -4 && v > -3 && v < 3;
      if (st === 'bob' || st === 'long') return v < -4 + Math.max(0, u) * .15 || (u < 1 && v < 6) || (u < -3 && v < 9);
      if (st === 'slick') return v < -5 + u * .1 || (u < -3 && v < 1) || (u < -5 && v < 4);
      return v < -4 + u * .12 || (u < -3 && v < 1) || (u < -5 && v < 3);
    };
    if (st !== 'bald') ellipse(b, hx - .4, hy - .6, 8.9, 10.4, (x, y, u, v) => { if (hairAt(x, y, u, v)) put(b, x, y, hair, PT.hair); });
    else ellipse(b, hx, hy, 8, 9.5, (x, y, u, v) => { if (hairAt(x, y, u, v)) put(b, x, y, hair, PT.hair); });
    if (st === 'curly') for (let a = 200; a <= 345; a += 24) { const r = 9.2; capsule(b, hx + Math.cos(rad(a)) * r, hy - 1 + Math.sin(rad(a)) * r, hx + Math.cos(rad(a)) * r, hy - 1 + Math.sin(rad(a)) * r, 3, hair, PT.hair); }
    if (st === 'bun') capsule(b, hx - 6, hy - 10, hx - 6, hy - 10, 3.8, hair, PT.hair);
    // вухо
    const ear = mul(skin, .88);
    if (st !== 'bob' && st !== 'long') { put(b, X(-2), Y(0), ear, PT.det); put(b, X(-2), Y(1), ear, PT.det); put(b, X(-1), Y(1), mul(skin, .75), PT.det); }
    // борода
    if (L.beard) ellipse(b, hx, hy, 8, 9.5, (x, y, u, v) => { if (v > 3 && u > -5 && !(v > 4.5 && v < 6 && u > 3 && u < 7)) put(b, x, y, hex(L.beard), PT.hair); });
    // ніс
    put(b, X(8), Y(1), skin, PT.face); put(b, X(8), Y(2), mul(skin, .8), PT.det);
    // очі, брови, рот
    const eye = hex('#1b1412'), brow = mul(hair, .8), lip = hex('#7a3b33');
    if (face === 'hit') { put(b, X(2), Y(0), eye, PT.det); put(b, X(3), Y(0), eye, PT.det); put(b, X(5), Y(0), eye, PT.det); put(b, X(6), Y(0), eye, PT.det); put(b, X(4), Y(5), eye, PT.det); put(b, X(5), Y(5), eye, PT.det); put(b, X(4), Y(6), eye, PT.det); put(b, X(5), Y(6), eye, PT.det); }
    else if (face === 'ko') { [[2, -1], [4, -1], [3, 0], [2, 1], [4, 1], [5, -1], [7, -1], [6, 0], [5, 1], [7, 1]].forEach(([u, v]) => put(b, X(u), Y(v), eye, PT.det)); put(b, X(4), Y(5), lip, PT.det); put(b, X(5), Y(5), lip, PT.det); }
    else {
      put(b, X(3), Y(0), eye, PT.det); put(b, X(3), Y(1), eye, PT.det); put(b, X(6), Y(0), eye, PT.det); put(b, X(6), Y(1), eye, PT.det);
      put(b, X(2), Y(-2), brow, PT.det); put(b, X(3), Y(-2), brow, PT.det); put(b, X(6), Y(-2), brow, PT.det); put(b, X(7), Y(-2), brow, PT.det);
      if (face === 'win') { put(b, X(3), Y(4), lip, PT.det); [4, 5, 6].forEach(u => put(b, X(u), Y(5), lip, PT.det)); put(b, X(7), Y(4), lip, PT.det); }
      else { put(b, X(4), Y(5), lip, PT.det); put(b, X(5), Y(5), lip, PT.det); }
    }
    if (L.glasses) {
      const fr = hex('#3a2a22'), lens = hex('#cfdbe2');
      [[2, -1], [3, -1], [4, -1], [5, -1], [6, -1], [7, -1], [1, -1], [0, -1]].forEach(([u, v]) => put(b, X(u), Y(v), fr, PT.det));
      [[2, 0], [4, 0], [5, 0], [7, 0], [2, 1], [4, 1], [5, 1], [7, 1]].forEach(([u, v]) => put(b, X(u), Y(v), lens, PT.det));
      [[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2]].forEach(([u, v]) => put(b, X(u), Y(v), fr, PT.det));
    }
  }

  function render(def, P_) {
    const L = def.look || {}, b = newBuf();
    const skin = hex(L.skin), suit = L.suit ? hex(L.suit) : null, shirt = hex(L.shirt || '#e8e4da'), pants = hex(L.pants || '#222'), shoes = hex(L.shoes || '#111');
    const tie = L.tie ? hex(L.tie) : null, skirt = L.skirt ? hex(L.skirt) : null, sleeve = suit || shirt;
    const back = c => mul(c, .72);
    const FEM = L.body === 'f';   // жіноче тіло: вужчі плечі, талія, стегна, тонші руки й ноги
    // стегно → коліно → щиколотка
    const legExt = (h, k) => 12 * Math.cos(rad(h)) + 11 * Math.cos(rad(k)) + 2.5;
    const hipY = P_.air ? -27 : -Math.max(legExt(P_.hF, P_.kF), legExt(P_.hB, P_.kB)) + P_.hy;
    const hip = [0, hipY], ax = [Math.sin(rad(P_.lean)), -Math.cos(rad(P_.lean))], nx = [Math.cos(rad(P_.lean)), Math.sin(rad(P_.lean))];
    const sh = [hip[0] + ax[0] * 19, hip[1] + ax[1] * 19];
    const neckTop = [sh[0] + ax[0] * 3, sh[1] + ax[1] * 3];
    const head = [neckTop[0] + 1 + ax[0] * 2, neckTop[1] - 10];

    const leg = (hx, a1, a2, cP, cS, part) => {
      const k = limb(hx, hip[1], a1, 12), an = limb(k[0], k[1], a2, 11);
      capsule(b, hx, hip[1], k[0], k[1], FEM ? 2.9 : 3.2, cP, part);
      capsule(b, k[0], k[1], an[0], an[1], FEM ? 2.4 : 2.9, cP, part);
      const dir = Math.abs(a2) > 60 ? [Math.sin(rad(a2)) * 0 + 1, 0] : [1, 0];
      if (FEM) { capsule(b, an[0], an[1] + .5, an[0] + 3.5 * dir[0], an[1] + .5, 1.5, cS, PT.det - 1); capsule(b, an[0] - .5, an[1] + 1, an[0] - .5, an[1] + 2.5, .9, cS, PT.det - 1); }
      else capsule(b, an[0], an[1] + .5, an[0] + 4 * dir[0], an[1] + .5, 1.9, cS, PT.det - 1);
    };
    const arm = (sx, sy, a1, a2, c, part) => {
      const e = limb(sx, sy, a1, 10), w = limb(e[0], e[1], a2, 9);
      capsule(b, sx, sy, e[0], e[1], FEM ? 2.3 : 2.7, c, part);
      capsule(b, e[0], e[1], w[0], w[1], FEM ? 2.1 : 2.5, c, part);
      capsule(b, w[0], w[1], w[0], w[1], FEM ? 2 : 2.3, part === PT.armB ? back(skin) : skin, PT.hand);
    };

    // волосся позаду (довге)
    if ((L.hairStyle === 'long') && !def._photo) capsule(b, head[0] - 4, head[1] + 2, head[0] - 4 + ax[0] * -2, head[1] + 15, 5, hex(L.hair), PT.hairB);
    // задні рука й нога
    const legCol = skirt ? hex(L.tights || '#2a2226') : pants;
    leg(-2, P_.hB, P_.kB, back(legCol), back(shoes), PT.legB);
    arm(sh[0] - 3, sh[1] + 2, P_.sB, P_.fB, back(sleeve), PT.armB);
    // тулуб
    {
      const L_ = 19, x0 = Math.floor(OX + Math.min(hip[0], sh[0]) - 12), x1 = Math.ceil(OX + Math.max(hip[0], sh[0]) + 12);
      const y0 = Math.floor(OY + sh[1] - 3), y1 = Math.ceil(OY + hip[1] + 3);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x + .5 - OX - hip[0], dy = y + .5 - OY - hip[1];
        const v = dx * ax[0] + dy * ax[1], u = dx * nx[0] + dy * nx[1];
        if (v < -1.5 || v > L_ + .5) continue;
        const hw = FEM ? (v < 5 ? 7.4 - v * .46 : v < 11 ? 5.1 : 5.1 + (v - 11) * .11) : 7 + (Math.max(0, v) / L_) * 1.8;
        if (Math.abs(u) > hw) continue;
        if (FEM && v > 9 && v < 13 && u > hw - 2.2 && !(suit && Math.abs(u - 3.2) < 4.6 - (L_ - v) * .42)) { put(b, x, y, mul(suit || shirt, .82), PT.torso); continue; }
        const vt = L_ - v; let c = suit || shirt;
        if (v < 1.5) c = hex(L.belt || '#1a1512');
        else {
          if (suit && vt < 11 && Math.abs(u - 3.2) < 4.6 - vt * .42) c = shirt;
          if (tie && vt > .5 && vt < 14 && Math.abs(u - 3.2) <= (vt > 10 ? 1.6 : 1.05)) c = tie;
        }
        put(b, x, y, c, PT.torso);
      }
    }
    // передня нога
    leg(2, P_.hF, P_.kF, legCol, shoes, PT.legF);
    // спідниця
    if (skirt) {
      for (let y = Math.floor(OY + hip[1] - 1); y <= OY + hip[1] + 13; y++) for (let x = OX - 14; x <= OX + 14; x++) {
        const dy = y + .5 - OY - hip[1], dx = x + .5 - OX - hip[0];
        if (dy < 0 || dy > 12) continue;
        if (Math.abs(dx) <= 7.2 + dy * .28) put(b, x, y, skirt, PT.skirt);
      }
    }
    // шия, голова
    capsule(b, sh[0] + .5, sh[1], neckTop[0] + .5, neckTop[1] - 2, FEM ? 1.8 : 2.4, mul(skin, .9), PT.neck);
    drawHead(b, L, head[0], head[1], P_.face, def._photo, P_.lean);
    // передня рука
    arm(sh[0] + 2, sh[1] + 2, P_.sF, P_.fF, sleeve, PT.armF);
    const out = finish(b);
    out._head = { x: OX + head[0] + 1, y: OY + head[1] + 11, ang: rad(P_.lean || 0) };  // низ голови — для справжнього фото поверх
    return out;
  }

  const cache = new Map();
  function sprite(def, pose, fi = 0) {
    const fr = POSES[pose] || POSES.idle, f = fr[fi % fr.length];
    const key = def.id + (def._ver || '') + '|' + pose + '|' + (fi % fr.length);
    let c = cache.get(key);
    if (!c) { c = render(def, f); cache.set(key, c); }
    return c;
  }
  function frames(pose) { return (POSES[pose] || POSES.idle).length; }
  function forget(id) { for (const k of [...cache.keys()]) if (k.startsWith(id)) cache.delete(k); }

  // біла / кольорова «вспишка» силуету
  const tintCache = new Map();
  function tinted(spr, col) {
    let m = tintCache.get(spr); if (!m) { m = {}; tintCache.set(spr, m); }
    if (m[col]) return m[col];
    const c = document.createElement('canvas'); c.width = spr.width; c.height = spr.height;
    const g = c.getContext('2d'); g.drawImage(spr, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    return (m[col] = c);
  }

  /* ---------- голова з фото ---------- */
  // img — Image/Canvas, crop — {x,y,s} у частках, повертає {width,height,px:[rgb|null]}
  function headFromImage(img, crop, opts = {}) {
    const HW = opts.w || 24, HH = opts.h || 27;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const c0 = crop || { x: .5 - .3 * ih / iw, y: .02, s: .6 * ih / iw };
    let sx = c0.x * iw, sy = c0.y * ih, ss = c0.s * iw;
    // крок 1: зменшити поступово (чистіші пікселі)
    let src = img, w = ss, h = ss * HH / HW;
    const tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
    let cur = { c: img, x: sx, y: sy, w, h };
    while (cur.w > HW * 4) {
      const nw = Math.max(HW * 4, Math.round(cur.w / 2)), nh = Math.round(nw * HH / HW);
      const c = document.createElement('canvas'); c.width = nw; c.height = nh;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur.c, cur.x, cur.y, cur.w, cur.h, 0, 0, nw, nh);
      cur = { c, x: 0, y: 0, w: nw, h: nh };
    }
    tmp.width = HW; tmp.height = HH; tg.imageSmoothingQuality = 'high'; tg.drawImage(cur.c, cur.x, cur.y, cur.w, cur.h, 0, 0, HW, HH);
    const d = tg.getImageData(0, 0, HW, HH).data;
    // чи є прозорість (PNG без фону)
    let hasAlpha = false; for (let i = 3; i < d.length; i += 4) if (d[i] < 200) { hasAlpha = true; break; }
    const px = new Array(HW * HH).fill(null), pts = [];
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
      const i = (y * HW + x) * 4;
      let inside;
      if (hasAlpha) inside = d[i + 3] > 110;
      else { const u = (x + .5 - HW / 2) / (HW / 2), v = (y + .5 - HH * .5) / (HH * .5); inside = u * u + v * v * (v > 0 ? 1.05 : .92) <= 1; }
      if (!inside) continue;
      // трохи контрасту й насиченості
      let r = d[i], g = d[i + 1], bb = d[i + 2];
      const l = (r + g + bb) / 3, k = 1.18, s = 1.15;
      r = (r - l) * s + l; g = (g - l) * s + l; bb = (bb - l) * s + l;
      r = (r - 128) * k + 128 + 6; g = (g - 128) * k + 128 + 2; bb = (bb - 128) * k + 128 - 4;
      const c = [cl(r), cl(g), cl(bb)]; px[y * HW + x] = c; pts.push(c);
    }
    // однотонний фон навколо обличчя (якщо фото не вирізане) — прибираємо заливкою від краю
    if (!hasAlpha && opts.bg !== false) {
      const inside = i => !!px[i], edge = [];
      for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
        const i = y * HW + x; if (!inside(i)) continue;
        if (x === 0 || y === 0 || x === HW - 1 || !inside(i - 1) || !inside(i + 1) || !inside(i - HW) || (y < HH - 1 && !inside(i + HW))) if (y < HH * .8) edge.push(i);
      }
      if (edge.length) {
        const avg = [0, 1, 2].map(k => edge.reduce((a, i) => a + px[i][k], 0) / edge.length);
        const dist = c => Math.sqrt((c[0] - avg[0]) ** 2 + (c[1] - avg[1]) ** 2 + (c[2] - avg[2]) ** 2);
        const T = 48, similar = edge.filter(i => dist(px[i]) < T);
        if (similar.length > edge.length * .45) {
          const stack = similar.slice(), seen = new Uint8Array(HW * HH);
          while (stack.length) {
            const i = stack.pop(); if (seen[i] || !px[i] || dist(px[i]) >= T) continue; seen[i] = 1; px[i] = null;
            const x = i % HW, y = (i / HW) | 0;
            if (x > 0) stack.push(i - 1); if (x < HW - 1) stack.push(i + 1); if (y > 0) stack.push(i - HW); if (y < HH - 1) stack.push(i + HW);
          }
          pts.length = 0; px.forEach(p => p && pts.push(p));
        }
      }
    }
    // квантування до N кольорів (k-means), щоб вийшов чесний піксель-арт
    const N = opts.colors || 12;
    if (pts.length > N) {
      let cents = []; for (let i = 0; i < N; i++) cents.push(pts[Math.floor((i + .5) * pts.length / N)].slice());
      // сортуємо точки по яскравості для кращого старту
      const sorted = pts.slice().sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
      cents = cents.map((_, i) => sorted[Math.floor((i + .5) * sorted.length / N)].slice());
      for (let it = 0; it < 8; it++) {
        const acc = cents.map(() => [0, 0, 0, 0]);
        for (const p of pts) { let bi = 0, bd = 1e9; cents.forEach((c, j) => { const dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; bi = j; } }); const a = acc[bi]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; }
        cents = cents.map((c, j) => acc[j][3] ? [acc[j][0] / acc[j][3], acc[j][1] / acc[j][3], acc[j][2] / acc[j][3]] : c);
      }
      for (let i = 0; i < px.length; i++) { const p = px[i]; if (!p) continue; let bi = 0, bd = 1e9; cents.forEach((c, j) => { const dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; bi = j; } }); px[i] = cents[bi].map(v => v | 0); }
    }
    return { width: HW, height: HH, px };
  }
  function headToURL(h) {
    const c = document.createElement('canvas'); c.width = h.width; c.height = h.height;
    const g = c.getContext('2d'), id = g.createImageData(h.width, h.height);
    h.px.forEach((p, i) => { if (p) { id.data[i * 4] = p[0]; id.data[i * 4 + 1] = p[1]; id.data[i * 4 + 2] = p[2]; id.data[i * 4 + 3] = 255; } });
    g.putImageData(id, 0, 0); return c.toDataURL('image/png');
  }
  function headFromURL(url) {
    return new Promise(res => {
      const im = new Image(); im.onload = () => {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, im.width, im.height).data, px = [];
        for (let i = 0; i < im.width * im.height; i++) px.push(d[i * 4 + 3] > 100 ? [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]] : null);
        res({ width: im.width, height: im.height, px });
      }; im.onerror = () => res(null); im.src = url;
    });
  }
  function loadImage(url) { return new Promise((res) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = url; }); }

  /* ---------- піксельний текст (шрифт рендериться й «різко» обрізається по альфі) ---------- */
  const tcache = new Map();
  // базовий растр літер: Tiny5 8px, далі тільки цілочисельне збільшення — літери завжди чіткі
  function glyphs(str) {
    const font = '8px "Tiny5"';
    const m = document.createElement('canvas').getContext('2d'); m.font = font;
    const tw = Math.ceil(m.measureText(str).width) + 2, th = 12;
    const raw = document.createElement('canvas'); raw.width = tw; raw.height = th;
    const rg = raw.getContext('2d'); rg.font = font; rg.fillStyle = '#fff'; rg.textBaseline = 'alphabetic';
    rg.fillText(str, 1, 9);
    const rd = rg.getImageData(0, 0, tw, th).data, on = new Uint8Array(tw * th);
    for (let i = 0; i < on.length; i++) on[i] = rd[i * 4 + 3] > 110 ? 1 : 0;
    let top = th, bot = 0, right = 0; for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (on[y * tw + x]) { if (y < top) top = y; if (y > bot) bot = y; if (x > right) right = x; }
    if (top > bot) { top = 2; bot = 8; }
    top = Math.min(top, 2); bot = Math.max(bot, 8); // однакова висота рядка для всіх написів
    return { on, tw, top, bot, w: right + 1 };
  }
  function textCanvas(str, o) {
    const key = str + '|' + JSON.stringify(o);
    let c = tcache.get(key); if (c) return c;
    const G = glyphs(str), k = Math.max(1, o.size | 0);
    const ow = o.outline || 0, sd = o.shadow || 0, pad = ow + sd + 1;
    const gw = G.w * k, gh = (G.bot - G.top + 1) * k;
    c = document.createElement('canvas'); c.width = gw + pad * 2; c.height = gh + pad * 2;
    const g = c.getContext('2d'), id = g.createImageData(c.width, c.height), d32 = new Uint32Array(id.data.buffer);
    const isOn = (x, y) => { x -= pad; y -= pad; if (x < 0 || y < 0 || x >= gw || y >= gh) return false; const sx = (x / k) | 0, sy = ((y / k) | 0) + G.top; return !!G.on[sy * G.tw + sx]; };
    const bands = (o.bands || [o.color || '#fff']).map(hex), oc = hex(o.ocolor || '#141015'), scl = hex(o.scolor || o.ocolor || '#141015');
    const near = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (isOn(x + dx, y + dy)) return true; return false; };
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = y * c.width + x;
      if (isOn(x, y)) { const t = (y - pad) / Math.max(1, gh); const col = bands[Math.min(bands.length - 1, Math.floor(t * bands.length))]; d32[i] = pack(col[0], col[1], col[2]); continue; }
      if (ow && near(x, y, ow)) { d32[i] = pack(oc[0], oc[1], oc[2]); continue; }
      if (sd) { for (let s = 1; s <= sd; s++) if (isOn(x - s, y - s) || (ow && near(x - s, y - s, ow))) { d32[i] = pack(scl[0], scl[1], scl[2]); break; } }
    }
    g.putImageData(id, 0, 0);
    c._pad = pad; tcache.set(key, c);
    if (tcache.size > 600) tcache.delete(tcache.keys().next().value);
    return c;
  }
  // опції: size (ціле збільшення 1..8), color|bands, outline, ocolor, shadow, scolor, align ('left'|'center'|'right')
  // y — верх рядка; висота рядка = 7*size
  // дрібний текст (size ≤ 3) може йти не в пікселі, а в «стік» — гра домальовує його чітким шрифтом у повній роздільності екрана
  let sink = null;
  function setSink(s) { sink = s; }
  function txt(g, str, x, y, o = {}) {
    o = Object.assign({ size: 1, outline: 1, align: 'left' }, o);
    if (sink && (o.size <= 3 || o.crisp)) {
      const w = txtW(str, o), m = g.getTransform();
      sink.push({ str: String(str), x: x + m.e, y: y + m.f, w, o, a: g.globalAlpha });
      return w;
    }
    const c = textCanvas(String(str), o), w = c.width - c._pad * 2;
    let dx = Math.round(x);
    if (o.align === 'center') dx = Math.round(x - w / 2);
    else if (o.align === 'right') dx = Math.round(x - w);
    g.drawImage(c, dx - c._pad, Math.round(y) - c._pad);
    return w;
  }
  function txtW(str, o = {}) { o = Object.assign({ size: 1, outline: 1 }, o); const c = textCanvas(String(str), o); return c.width - c._pad * 2; }

  /* ---------- малі спрайти: суперудари ---------- */
  const MAPS = {
    // адвокатський портфель
    portfel: { pal: { k: '#141015', B: '#6a3a22', b: '#4a2614', h: '#8e5434', G: '#f2c94c', g: '#b8892c' }, rows: [
      '....kkkkk.....', '...kk...kk....', 'kkkkkkkkkkkkkk', 'khhhhhhhhhhhhk', 'kBBBBBBBBBBBBk', 'kBBBBBGGBBBBBk', 'kbbbbbGgbbbbbk', 'kBBBBBBBBBBBBk', 'kBBBBBBBBBBBBk', 'kbbbbbbbbbbbbk', 'kkkkkkkkkkkkkk'] },
    konst: { pal: { k: '#141015', B: '#24448a', b: '#16295a', h: '#3a63b8', G: '#f2c94c', g: '#b8892c', W: '#f1ead8' }, rows: [
      'kkkkkkkkkkkkkk.', 'khhhhhhhhhhhhkW', 'kBBBBBBGBBBBBkW', 'kBBBBBGGGBBBBkW', 'kBBGBBBGBBBGBkW', 'kBBGBBBGBBBGBkW', 'kBBGGBBGBBGGBkW', 'kBBBGGGGGGGBBkW', 'kBBBBBBGBBBBBkW', 'kBBBBBGgGBBBBkW', 'kBGGGGGGGGGGBkW', 'kbbbbbbbbbbbbkW', 'kkkkkkkkkkkkkkk'] },
    papka: { pal: { k: '#141015', Y: '#f2d892', y: '#d8ad5e', d: '#a47838', r: '#b8322c' }, rows: [
      '...kkkk.......', '..kYYYYk......', '.kYYYYYYkkkkkk', 'kYYYYYYYYYYYYk', 'kyyyyyyyyyyyyk', 'kyyyyyrryyyyyk', 'krrrrrrrrrrrrk', 'kyyyyyrryyyyyk', 'kyyyyyyyyyyyyk', 'kddddddddddddk', '.kkkkkkkkkkkk.'] },
    kava: { pal: { k: '#141015', s: '#cfd6dd', L: '#3b2a22', W: '#f1ece2', b: '#8a5a34', B: '#b07a48' }, rows: [
      '..s..s....', '.s..s.....', '..s..s....', 'kkkkkkkkk.', 'kLLLLLLLk.', '.kWWWWWk..', '.kbBBBbk..', '.kbBBBbk..', '..kWWWk...', '..kkkkk...'] },
    molotok: { pal: { k: '#141015', H: '#c08a52', h: '#8a5a30', W: '#a9adb3', R: '#c0392f', r: '#8e241e' }, rows: [
      '....kkk.....', '...kHHHk....', '...kHhHk....', '....kHk.....', '....kHk.....', '..kkkkkkk...', '.kWWWWWWWk..', '.kRRRRRRRk..', '.krrrrrrrk..', '..kkkkkkk...'] },
    kalk: { pal: { k: '#141015', B: '#3a3f48', L: '#b6cfa4', l: '#7d9a70', w: '#e1ddd4', o: '#e07a3a' }, rows: [
      'kkkkkkkkkk', 'kBBBBBBBBk', 'kBLLLLLLBk', 'kBLlllLLBk', 'kBBBBBBBBk', 'kBwBwBwBBk', 'kBBBBBBBBk', 'kBwBwBwBok', 'kBBBBBBBBk', 'kBwBwBwBok', 'kBBBBBBBBk', 'kkkkkkkkkk'] },
    zvit: { pal: { k: '#141015', W: '#f4efe4', w: '#d9d2c3', l: '#8a8478', s: '#b8322c' }, rows: [
      'kkkkkkkkk..', 'kWWWWWWWkk.', 'kWllllWWWwk', 'kWWWWWWWWwk', 'kWlllllWWwk', 'kWWWWWWWWwk', 'kWllllWWWwk', 'kWWWWWWWWwk', 'kWWWWWsWWwk', 'kkkkkkkkkkk'] },
    // будильник «ДЕДЛАЙН»
    godynnyk: { pal: { k: '#141015', R: '#d8402f', r: '#8e241e', W: '#f6f1e4', w: '#cfc6b2', G: '#f2c94c' }, rows: [
      '.kk.......kk.', 'kRRk.....kRRk', 'kRRkkkkkkkRRk', '.kkRRRRRRRkk.', '.kRWWWGWWWRk.', 'kRWWWWkWWWWRk', 'kRWWWWkWWWWRk', 'kRGWWWkkkWGRk', 'kRWWWWWWWWWRk', 'kRWwWWWWWwWRk', '.kRWWWGWWWRk.', '.kkRRRRRRRkk.', '.kr.kkkkk.rk.', 'kk.........kk'] },
    // сніжинка «МОРОЗНА ПОСТАНОВА»
    snizh: { pal: { k: '#1a3560', W: '#ffffff', b: '#9fd6ff', B: '#5aa8e8' }, rows: [
      '......k......', '...k.kWk.k...', '..kWkkWkkWk..', '.k.kWkWkWk.k.', 'kWk.kWbWk.kWk', '.kWWkbBbkWWk.', 'kWWWbBWBbWWWk', '.kWWkbBbkWWk.', 'kWk.kWbWk.kWk', '.k.kWkWkWk.k.', '..kWkkWkkWk..', '...k.kWk.k...', '......k......'] },
    // терези Феміди
    terezy: { pal: { k: '#141015', G: '#f2c94c', g: '#b8892c', c: '#8a6420', L: '#ffe9a0' }, rows: [
      '.......k.......', '......kGk......', '.kkkkkkGkkkkkk.', 'kGGGGGGGGGGGGGk', '.kckkkkGkkkkck.', '.c.c..kGk..c.c.', 'c...c.kGk.c...c', 'c...c.kGk.c...c', 'kLGGk.kGk.kLGGk', 'kGGgk.kGk.kGGgk', '.kgk..kGk..kgk.', '.....kGGGk.....', '....kGGgggk....', '...kkkkkkkkk...'] },
    // бандура
    bandura: { pal: { k: '#141015', H: '#8a5a30', h: '#5a3418', B: '#d09050', b: '#a4683a', W: '#f6ecd0', G: '#f2c94c' }, rows: [
      '...kkk......', '..kHHHk.....', '..kHhHk.....', '..kHhHk.....', '..kHhHkk....', '.kkBBBBBkk..', 'kBBWBWBWBBk.', 'kBWBWBWBWBBk', 'kBBWBWBWBWBk', 'kBWBWBWBWBBk', 'kBBWBWBWBWBk', 'kbBBBGGBBBbk', '.kbbbbbbbbk.', '..kkkkkkkk..'] },
    // Цивільний кодекс (червоний, золотий параграф)
    kodeks: { pal: { k: '#141015', R: '#a8282c', r: '#6e1519', h: '#d0534a', G: '#f2c94c', W: '#f1ead8' }, rows: [
      'kkkkkkkkkkkkkk.', 'khhhhhhhhhhhhkW', 'kRRRRRGGGRRRRkW', 'kRRRRGRRRRRRRkW', 'kRRRRRGGRRRRRkW', 'kRRRRGRRGRRRRkW', 'kRRRRRGGRRRRRkW', 'kRRRRRRRGRRRRkW', 'kRRRRGGGRRRRRkW', 'kRRRRRRRRRRRRkW', 'kRGGGGGGGGGGRkW', 'krrrrrrrrrrrrkW', 'kkkkkkkkkkkkkkk'] },
    // суддівський молоток
    gavel: { pal: { k: '#141015', H: '#7a4424', h: '#a8683a', G: '#f2c94c', s: '#c88a52' }, rows: [
      '.kkkkkk........', 'khhhhhHk.......', 'kGGGGGGk.......', 'khhhhhHkkkkkkkk', 'khhhhhHssssssHk', 'khhhhhHkkkkkkkk', 'kGGGGGGk.......', 'kHHHHHHk.......', '.kkkkkk........'] },
    // смартфон, що дзвонить
    telefon: { pal: { k: '#141015', D: '#2a2c33', L: '#7fc8e8', l: '#4f9ac0', W: '#eaf8ff', G: '#7ee07a' }, rows: [
      '.kkkkkkkk.', 'kDDDkkDDDk', 'kDLLLLLLDk', 'kDLWWWWLDk', 'kDLLLLLLDk', 'kDLlWWlLDk', 'kDLLLLLLDk', 'kDLGGGGLDk', 'kDLGWWGLDk', 'kDLGGGGLDk', 'kDLLLLLLDk', 'kDDDkkDDDk', '.kkkkkkkk.'] },
    // перо для підпису
    ruchka: { pal: { k: '#141015', B: '#1d2b55', b: '#2f4688', h: '#4f6cc0', G: '#f2c94c', S: '#d7dbe2', s: '#9aa1ad', I: '#2f5fd8' }, rows: [
      '.kkkkkkkkkkk......', 'kbhhhhhhhGGkkk....', 'kbBBBBBBBGGkSSkk..', 'kbBBBBBBBGGkSsSkkk', 'kBBBBBBBBGGkSSkkI.', '.kkkkkkkkkkkkk....'] }
  };
  const mcache = {};
  function mapSprite(name) {
    if (mcache[name]) return mcache[name];
    const m = MAPS[name]; const w = m.rows[0].length, h = m.rows.length;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    m.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (m.pal[ch]) { g.fillStyle = m.pal[ch]; g.fillRect(x, y, 1, 1); } }));
    return (mcache[name] = c);
  }
  // монета (крутиться): кадр 0..3
  function coin(g, x, y, f) {
    const ws = [5, 4, 2, 4][f % 4], k = '#141015';
    g.fillStyle = k; g.fillRect(x - ws - 1, y - 4, ws * 2 + 2, 9); g.fillRect(x - ws, y - 5, ws * 2, 11);
    g.fillStyle = '#c9a046'; g.fillRect(x - ws, y - 4, ws * 2, 9);
    g.fillStyle = '#f0d27e'; g.fillRect(x - ws, y - 4, Math.max(1, ws * 2 - 2), 2); g.fillRect(x - ws, y - 4, 1, 7);
    g.fillStyle = '#8a6420'; g.fillRect(x - ws + 1, y + 3, ws * 2 - 1, 1);
    if (ws >= 4) { g.fillStyle = '#8a6420'; g.fillRect(x - 1, y - 2, 2, 5); g.fillRect(x - 2, y - 1, 4, 1); g.fillRect(x - 2, y + 1, 4, 1); }
  }
  function projectile(g, type, x, y, dir, t, sc = 1) {
    if (type === 'moneta') { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc); coin(g, 0, 0, Math.floor(t / 3)); coin(g, -dir * 10, 5, Math.floor(t / 3) + 2); coin(g, -dir * 18, -4, Math.floor(t / 3) + 1); g.restore(); return; }
    const s = mapSprite(MAPS[type] ? type : 'papka');
    const bob = Math.round(Math.sin(t * .4) * 1);
    // лінії швидкості
    for (let i = 0; i < 5; i++) { const ly = Math.round(y - 6 * sc / 2 + i * 3 * sc / 2), lx = Math.round(x - dir * (s.width * sc / 2 + 3 + ((t * 2 + i * 5) % 14))); g.fillStyle = i % 2 ? 'rgba(255,241,184,.85)' : 'rgba(242,201,76,.7)'; g.fillRect(dir > 0 ? lx - 10 : lx, ly, 10, 1); }
    // свій характер польоту в кожного предмета
    let ox = 0, ang = 0, by = bob;
    if (type === 'godynnyk' || type === 'telefon') ox = (Math.floor(t / 2) % 2 ? 1 : -1);
    if (type === 'snizh') ang = Math.floor(t / 3) * Math.PI / 8;
    if (type === 'gavel') ang = Math.floor(t / 2) * Math.PI / 4;
    if (type === 'terezy') ang = Math.sin(t * .25) * .35;
    if (type === 'ruchka') by = 0;
    // сліди за предметом
    if (type === 'bandura') for (let i = 0; i < 3; i++) { const k = (t + i * 7) % 21, nx = Math.round(x - dir * (10 + k * 1.6) * sc / 2), ny = Math.round(y - 4 * sc - k * .7 + (i - 1) * 6); note(g, nx, ny, i % 2 ? '#f6ecd0' : '#f2c94c'); }
    if (type === 'ruchka') for (let i = 0; i < 4; i++) { const k = (t + i * 5) % 20; g.fillStyle = i % 2 ? '#2f5fd8' : '#1d2b55'; g.fillRect(Math.round(x - dir * (12 + k * 1.8) * sc / 2), Math.round(y + 2 + k * .5), 2, 2); }
    if ((type === 'godynnyk' || type === 'telefon') && Math.floor(t / 4) % 2) {
      g.fillStyle = type === 'telefon' ? '#7fc8e8' : '#fff1b8'; const r = s.width * sc / 2 + 3;
      for (const sx of [-1, 1]) { g.fillRect(Math.round(x + sx * r), Math.round(y - 5), 1, 4); g.fillRect(Math.round(x + sx * (r + 3)), Math.round(y - 7), 1, 7); }
    }
    if (type === 'snizh') for (let i = 0; i < 5; i++) { const k = (t * 1.3 + i * 9) % 30; g.fillStyle = i % 2 ? '#ffffff' : '#9fd6ff'; g.fillRect(Math.round(x - dir * (8 + k * 1.5) * sc / 2), Math.round(y + Math.sin(i * 2 + t * .2) * 8), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    g.save(); g.translate(Math.round(x + ox), Math.round(y + by)); if (dir < 0) g.scale(-1, 1); g.scale(sc, sc); if (ang) g.rotate(ang);
    // легке «перекидання» предмета
    const tilt = ang ? 0 : [0, 0, 1, 0][Math.floor(t / 4) % 4];
    g.drawImage(s, -Math.floor(s.width / 2), -Math.floor(s.height / 2) - tilt); g.restore();
  }
  function note(g, x, y, c) {
    g.fillStyle = '#141015'; g.fillRect(x - 1, y + 2, 5, 4); g.fillRect(x + 2, y - 4, 3, 8);
    g.fillStyle = c; g.fillRect(x, y + 3, 3, 2); g.fillRect(x + 3, y - 3, 1, 7); g.fillRect(x + 4, y - 3, 2, 1);
  }

  /* ---------- сцена «Зала засідань» ---------- */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
  let stageCanvas = null, emblem = null;
  function stage() {
    if (stageCanvas) return stageCanvas;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), id = g.createImageData(W, H), d = new Uint32Array(id.data.buffer);
    const C = {}; const col = (n, h) => C[n] = hex(h);
    col('ink', '#141015'); col('w0', '#2c2f3a'); col('w1', '#363a48'); col('w2', '#424859'); col('w3', '#535a6e');
    col('wd0', '#3a2013'); col('wd1', '#58321d'); col('wd2', '#764526'); col('wd3', '#965c35'); col('wd4', '#b87a48');
    col('g0', '#8a6420'); col('g1', '#bf9238'); col('g2', '#e6bb52'); col('g3', '#ffe08a');
    col('sk0', '#13234a'); col('sk1', '#1f3a70'); col('sk2', '#30559a'); col('bl0', '#141c36'); col('bl1', '#1f2b4e');
    col('lit', '#ffd978'); col('lit2', '#e8a34e'); col('fl0', '#3c2314'); col('fl1', '#58321d'); col('fl2', '#784628'); col('fl3', '#935a34');
    col('tr0', '#12301f'); col('tr1', '#1f5034'); col('tr2', '#2f7445'); col('tr3', '#4a9e5c');
    col('lea', '#7a2228'); col('lea2', '#a3322f'); col('lamp', '#2f6a4c'); col('lamp2', '#4f9a6c'); col('glow', '#f5e2a0');
    const set = (x, y, k) => { if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = pack(k[0], k[1], k[2]); };
    const rect = (x, y, w, h, k) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, k); };
    const dg = (x, y, w, h, a, b, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, fn(i, j) > bay(i, j) ? b : a); };

    // стіна: вертикальний градієнт з дизерингом
    dg(0, 0, W, 190, C.w1, C.w2, (x, y) => .2 + y / 260);
    dg(0, 0, W, 40, C.w0, C.w1, (x, y) => y / 40);
    // пілястри
    for (const px of [20, 128, 352, 460]) { rect(px - 6, 12, 12, 110, C.w3); rect(px - 6, 12, 1, 110, C.w2); rect(px + 5, 12, 1, 110, C.w1); rect(px - 8, 12, 16, 3, C.w3); rect(px - 8, 118, 16, 4, C.w3); }
    // карниз
    rect(0, 0, W, 9, C.wd1); rect(0, 9, W, 1, C.g1); rect(0, 10, W, 1, C.g0); rect(0, 11, W, 2, C.wd0);
    for (let x = 0; x < W; x += 6) rect(x, 3, 3, 3, C.wd2);
    // вікна
    const win = (x0, y0, w, h) => {
      rect(x0 - 4, y0 - 4, w + 8, h + 8, C.wd1); rect(x0 - 3, y0 - 3, w + 6, 1, C.wd3); rect(x0 - 3, y0 + h + 2, w + 6, 2, C.wd0);
      dg(x0, y0, w, h, C.sk0, C.sk1, (x, y) => (y - y0) / h * 1.2);
      dg(x0, y0 + h * .55 | 0, w, h * .45 | 0, C.sk1, C.sk2, (x, y) => (y - y0 - h * .55) / (h * .45) * .9);
      // силуети будинків з вогниками
      let bx = x0; let seed = x0 * 7 + 3;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      while (bx < x0 + w) {
        const bw = 7 + (rnd() * 9 | 0), bh = 18 + (rnd() * 40 | 0);
        rect(bx, y0 + h - bh, Math.min(bw, x0 + w - bx), bh, rnd() < .5 ? C.bl0 : C.bl1);
        for (let wy = y0 + h - bh + 3; wy < y0 + h - 2; wy += 4) for (let wx = bx + 2; wx < Math.min(bx + bw - 1, x0 + w - 1); wx += 3) if (rnd() < .28) set(wx, wy, rnd() < .7 ? C.lit : C.lit2);
        bx += bw;
      }
      // рами
      rect(x0 + (w >> 1) - 1, y0, 3, h, C.wd1); rect(x0, y0 + (h * .4 | 0), w, 3, C.wd1);
      rect(x0 + (w >> 1) - 1, y0, 1, h, C.wd3); rect(x0, y0 + (h * .4 | 0), w, 1, C.wd3);
      // підвіконня зі снігом
      rect(x0 - 6, y0 + h + 4, w + 12, 4, C.wd2); rect(x0 - 6, y0 + h + 4, w + 12, 1, C.wd4);
    };
    win(38, 30, 66, 92); win(376, 30, 66, 92);
    // дерев'яні панелі нижньої частини стіни
    rect(0, 126, W, 64, C.wd1); rect(0, 126, W, 2, C.wd3); rect(0, 128, W, 1, C.g1);
    for (let x = 4; x < W; x += 40) { rect(x, 134, 34, 48, C.wd2); rect(x, 134, 34, 1, C.wd0); rect(x, 134, 1, 48, C.wd0); rect(x + 33, 134, 1, 48, C.wd3); rect(x, 181, 34, 1, C.wd3); dg(x + 1, 135, 32, 46, C.wd2, C.wd1, (i, j) => (j - 135) / 70); }
    // стілець судді й стіл
    rect(212, 70, 56, 64, C.ink); rect(214, 72, 52, 62, C.lea); dg(214, 72, 52, 62, C.lea, C.lea2, (x, y) => .55 - Math.abs(x - 240) / 40 - (y - 72) / 200);
    for (let x = 218; x < 264; x += 6) for (let y = 76; y < 128; y += 7) set(x + ((y / 7 | 0) % 2) * 3, y, C.g1);
    rect(150, 120, 180, 66, C.ink); rect(152, 122, 176, 64, C.wd2); rect(152, 122, 176, 5, C.wd4); rect(152, 127, 176, 1, C.g2); rect(152, 128, 176, 1, C.g0);
    for (let x = 160; x < 324; x += 42) { rect(x, 134, 34, 44, C.wd1); dg(x, 134, 34, 44, C.wd1, C.wd3, (i, j) => .35 - (j - 134) / 90 + (i - x) / 120); rect(x, 134, 34, 1, C.wd0); rect(x + 33, 134, 1, 44, C.wd4); }
    // лампа і молоток на столі
    rect(170, 110, 2, 10, C.g1); rect(163, 105, 16, 6, C.lamp); rect(163, 105, 16, 1, C.lamp2); rect(162, 111, 18, 1, C.ink); rect(166, 119, 10, 2, C.g1);
    rect(296, 116, 14, 4, C.wd3); rect(296, 116, 14, 1, C.wd4); rect(300, 112, 6, 4, C.wd1); rect(305, 113, 12, 2, C.wd3);
    // табличка
    rect(222, 114, 36, 7, C.ink); rect(223, 115, 34, 5, C.g2); rect(223, 115, 34, 1, C.g3);
    // книжкова шафа праворуч
    rect(334, 78, 34, 106, C.ink); rect(336, 80, 30, 104, C.wd1);
    const bookC = [hex('#6b2328'), hex('#2a3d5c'), hex('#2f4a39'), hex('#7a5a2a'), hex('#4a2a40'), hex('#3a3328')];
    for (let sy = 84; sy < 178; sy += 24) { rect(336, sy + 20, 30, 3, C.wd3); let bx = 338; let k = sy; while (bx < 364) { const bw = 2 + (k % 3), bh = 14 + (k % 5); const cc = bookC[k % bookC.length]; rect(bx, sy + 20 - bh, bw, bh, cc); rect(bx, sy + 20 - bh, bw, 1, light(cc)); set(bx, sy + 14 - (k % 4), C.g2); bx += bw + 1; k = (k * 7 + 3) % 97; } }
    // ялинка ліворуч
    const tx = 112, ty = 74;
    for (let j = 0; j < 104; j++) {
      const layer = j % 26, hw = Math.min(32, 3 + j * .27 + layer * .5);
      for (let i = -hw | 0; i <= hw; i++) {
        const t = .5 + i / (hw * 2) * .8 - (layer / 26) * .25;
        set(tx + i, ty + j, t > bay(tx + i, ty + j) + .25 ? C.tr3 : t > bay(tx + i, ty + j) ? C.tr2 : C.tr1);
        if (Math.abs(i) > hw - 1) set(tx + i, ty + j, C.tr0);
      }
    }
    rect(tx - 4, ty + 104, 9, 8, C.wd0); rect(tx - 9, ty + 110, 19, 8, C.lea); rect(tx - 9, ty + 110, 19, 1, C.lea2);
    rect(tx - 2, ty - 6, 5, 5, C.g2); set(tx, ty - 8, C.g3); set(tx, ty - 7, C.g3); set(tx - 3, ty - 4, C.g3); set(tx + 3, ty - 4, C.g3);
    // підлога: паркет з перспективою
    const FY = 186;
    rect(0, FY - 2, W, 2, C.ink);
    for (let y = FY; y < H; y++) {
      const z = (y - FY) / (H - FY);
      for (let x = 0; x < W; x++) {
        const px = (x - 240) / (0.35 + z * 1.1) + 240; // «ширина» дощок росте до глядача
        const plank = Math.floor(px / 22), off = (plank % 2) * 17;
        const row = Math.floor((z * 40 + off / 22) * 1.0);
        let k = ((plank + row) % 3 === 0) ? C.fl2 : ((plank + row) % 3 === 1) ? C.fl3 : C.fl2;
        if (Math.abs(px - plank * 22) < 0.8 / (0.35 + z)) k = C.fl0;
        const dark = .55 - z * .9; if (dark > bay(x, y)) k = C.fl1;
        set(x, y, k);
      }
    }
    // килим-доріжка по центру (червоний з золотою облямівкою)
    for (let y = FY + 4; y < H; y++) {
      const z = (y - FY) / (H - FY), hw = 70 + z * 120;
      for (let x = Math.floor(240 - hw); x <= 240 + hw; x++) {
        const e = Math.min(x - (240 - hw), 240 + hw - x);
        let k = e < 2 ? C.g1 : e < 3 ? C.g0 : (.45 - z * .6 > bay(x, y) ? C.lea : C.lea2);
        if (e >= 3 && e < 5) k = C.lea;
        set(x, y, k);
      }
    }
    // віньєтка
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x - 240) / 240, v = (y - 135) / 160, r = u * u * .8 + v * v;
      if (r - .8 > bay(x, y) * 1.6) { const i = y * W + x; const p = d[i]; d[i] = pack(cl((p & 255) * .78), cl((p >> 8 & 255) * .78), cl((p >> 16 & 255) * .82)); }
    }
    g.putImageData(id, 0, 0);
    if (emblem && emblem.complete && emblem.naturalWidth) {
      // герб на фасаді суддівського столу
      const ex = 240 - (emblem.width >> 1), ey = 131;
      g.fillStyle = '#141015'; g.fillRect(ex - 8, ey - 3, emblem.width + 16, emblem.height + 6);
      g.fillStyle = '#3e2418'; g.fillRect(ex - 7, ey - 2, emblem.width + 14, emblem.height + 4);
      g.fillStyle = '#9c7530'; g.fillRect(ex - 7, ey - 2, emblem.width + 14, 1); g.fillRect(ex - 7, ey + emblem.height + 1, emblem.width + 14, 1);
      g.fillRect(ex - 7, ey - 2, 1, emblem.height + 4); g.fillRect(ex + emblem.width + 6, ey - 2, 1, emblem.height + 4);
      g.drawImage(emblem, ex, ey);
    }
    stageCanvas = c; return c;
  }
  function loadEmblem(src) { return new Promise(res => { emblem = new Image(); emblem.onload = () => { stageCanvas = null; res(); }; emblem.onerror = res; emblem.src = src; }); }

  // анімовані шари сцени: сніг у вікнах, гірлянда, вогники ялинки
  let _sd = 7; const _r = () => (_sd = (_sd * 16807) % 2147483647) / 2147483647;
  const snow = Array.from({ length: 46 }, () => ({ x: _r() * 66, y: _r() * 92, s: .12 + _r() * .3, w: _r() < .3 ? 1 : 0, p: _r() * 100 }));
  function stageAnim(g, t) {
    // сніг
    g.fillStyle = '#e8eef5';
    for (const wx of [38, 376]) for (const f of snow) {
      const y = (f.y + t * f.s) % 92, x = (f.x + Math.sin((t + f.p * 9) * .03) * 2 + 66) % 66;
      if (((x | 0) === 32 || (x | 0) === 33) || ((y | 0) >= 36 && (y | 0) <= 38)) continue;
      g.fillRect(wx + (x | 0), 30 + (y | 0), 1 + f.w, 1 + f.w);
    }
    // гірлянда
    const cols = ['#e0483c', '#f2c94c', '#5fb0e0', '#e9e3d6'];
    for (let x = 2; x < W; x += 3) {
      const seg = (x % 120) / 120, y = 14 + Math.round(Math.sin(seg * Math.PI) * 9);
      g.fillStyle = '#0f1310'; g.fillRect(x, y, 3, 1);
    }
    for (let i = 0; i < 40; i++) {
      const x = 6 + i * 12, seg = (x % 120) / 120, y = 15 + Math.round(Math.sin(seg * Math.PI) * 9);
      const on = ((i + Math.floor(t / 20)) % 4) !== 0;
      const c = cols[i % 4];
      g.fillStyle = on ? c : '#2a2a2a'; g.fillRect(x, y, 2, 3);
      if (on) { g.fillStyle = 'rgba(255,240,200,.18)'; g.fillRect(x - 1, y - 1, 4, 5); }
    }
    // вогники ялинки
    for (let i = 0; i < 26; i++) {
      const j = 8 + ((i * 37) % 92), hw = Math.min(30, 3 + j * .27 + (j % 26) * .5) - 2;
      const x = 112 + Math.round(((i * 71) % 100) / 100 * hw * 2 - hw), y = 74 + j;
      const on = ((i * 3 + Math.floor(t / 14)) % 5) > 1;
      g.fillStyle = on ? cols[i % 3] : '#173023'; g.fillRect(x, y, 1, 1);
      if (on && i % 2) { g.fillStyle = 'rgba(255,230,160,.25)'; g.fillRect(x - 1, y - 1, 3, 3); }
    }
    // світло лампи
    if ((t >> 3) % 2 || true) { g.fillStyle = 'rgba(245,226,160,.10)'; g.fillRect(158, 111, 26, 9); }
  }

  return { W, H, GY, SW, SH, OX, OY, POSES, setSink, sprite, frames, forget, tinted, headFromImage, headToURL, headFromURL, loadImage, txt, txtW, projectile, mapSprite, stage, stageAnim, loadEmblem, hex, css, mul, light, shadow };
})();
