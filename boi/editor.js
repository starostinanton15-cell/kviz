/* ПОЗОВ — редактор бійців (клавіша B на першому екрані або на виборі бійців).
   Бійці зберігаються в браузері цього ноутбука (localStorage). «Експорт» — копія у файл. */
const EDITOR = (() => {
  const root = document.getElementById('ed');
  const LS_CUSTOM = 'boi_custom', LS_HIDDEN = 'boi_hidden';
  const getC = () => { try { return JSON.parse(localStorage.getItem(LS_CUSTOM) || '[]'); } catch (e) { return []; } };
  const setC = v => localStorage.setItem(LS_CUSTOM, JSON.stringify(v));
  const getH = () => { try { return JSON.parse(localStorage.getItem(LS_HIDDEN) || '[]'); } catch (e) { return []; } };
  const setH = v => localStorage.setItem(LS_HIDDEN, JSON.stringify(v));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const SUPERS = [['konst', 'Конституція України'], ['papka', 'Папка з документами'], ['kalk', 'Калькулятор'], ['moneta', 'Монети'], ['kava', 'Кава'], ['zvit', 'Стос паперів'], ['molotok', 'Печатка'], ['kodeks', 'Цивільний кодекс'], ['godynnyk', 'Будильник'], ['snizh', 'Сніжинка'], ['terezy', 'Терези'], ['bandura', 'Бандура'], ['gavel', 'Суддівський молоток'], ['telefon', 'Телефон'], ['ruchka', 'Перо'], ['portfel', 'Портфель']];
  const SW = {
    suit: ['#26324f', '#34363b', '#1a1a1e', '#6b2338', '#2f4a44', '#4a3a2c', '#8a7a62', '#5a3a6b', '#9c2b2b', '#c9c2b2', null],
    shirt: ['#ebe6da', '#f3ece2', '#9fc0d8', '#d8c6e0', '#e8c9c2', '#2a2a2e'],
    tie: [null, '#a3302a', '#c9a046', '#2c4566', '#2b4a33', '#141015', '#6b2338', '#7fc8e8'],
    pants: ['#1d2438', '#26282c', '#2b2230', '#3a3f4a', '#4a3a2c', '#141015', '#c9c2b2', '#6b2338'],
    shoes: ['#16100d', '#4a2f1f', '#6b2328', '#d8d0c0'],
    skin: ['#f6d2b4', '#f0bf98', '#e9b48f', '#e2a982', '#d99c78', '#b97a56', '#8a5636'],
    hair: ['#141015', '#2a1c14', '#4a3324', '#7a3a1e', '#b07a3a', '#d8b56a', '#b9b4ad', '#e8e4dc', '#9c2b2b']
  };
  const HAIR = [['short', 'Коротке'], ['slick', 'Зачесане'], ['curly', 'Кучері'], ['bun', 'Пучок'], ['bob', 'Каре'], ['long', 'Довге'], ['bald', 'Лисина']];

  let cur = null, photo = null, head = null, previewT = 0;

  function blank() {
    return { id: '', name: '', tag: '', sup: 'papka', supName: 'КЛОПОТАННЯ', look: { skin: '#e2a982', hair: '#2a1c14', hairStyle: 'short', suit: '#26324f', shirt: '#ebe6da', tie: '#a3302a', pants: '#1d2438', skirt: null, shoes: '#16100d', glasses: false, beard: null }, head: null };
  }

  function open() {
    GAME.pause(true); document.body.classList.add('ed');
    cur = blank(); photo = null; head = null;
    render();
  }
  function close() {
    document.body.classList.remove('ed'); GAME.pause(false); cancelAnimationFrame(previewT);
  }

  function portrait(def, size = 48) {
    const c = document.createElement('canvas'); c.width = 34; c.height = 34;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const spr = ART.sprite(def, 'sel', 0);
    g.drawImage(spr, -ART.OX + 17, -ART.OY + 74);
    c.style.width = c.style.height = size + 'px';
    return c;
  }

  function render() {
    const C = getC(), hid = new Set(getH());
    const all = [...(window.BOI_FIGHTERS || []).map(f => ({ f, own: false })), ...C.map(f => ({ f, own: true }))];
    root.innerHTML = `<div class="wrap">
      <div class="top"><h1>БІЙЦІ</h1><span class="sp"></span>
        <span class="btn file">Імпорт з файлу<input type="file" id="eImp" accept=".json,application/json"></span>
        <button id="eExp">Експорт у файл</button>
        <button class="gold" id="eClose">Готово (Esc)</button></div>
      <p class="note">Тут додаєш гостей як бійців: фото → піксельна голова, ім'я, одяг. Зберігається в браузері цього ноутбука, тож відкривай гру на тому ж ноуті й у тому ж браузері. Перед святом натисни «Експорт у файл» — це копія про всяк випадок. Галочка «у грі» ховає чи показує бійця на екрані вибору.</p>
      <div class="cols">
        <div><h2>Список</h2><div class="list" id="eList"></div>
          <div class="btns"><button class="gold" id="eNew">+ Новий боєць</button></div></div>
        <div class="form" id="eForm"></div>
      </div></div>`;
    const list = root.querySelector('#eList');
    all.forEach(({ f, own }) => {
      const it = document.createElement('div'); it.className = 'item' + (hid.has(f.id) ? ' off' : '');
      const def = GAME.roster.find(r => r.id === f.id) || f;
      it.appendChild(portrait(def._photo !== undefined ? def : Object.assign({}, f, { _photo: null })));
      const nm = document.createElement('div'); nm.className = 'nm'; nm.innerHTML = `${esc(f.name)}<small>${own ? 'мій' : 'вбудований'} · ${esc(f.supName || '')}</small>`; it.appendChild(nm);
      const lb = document.createElement('label'); lb.innerHTML = `<input type="checkbox" ${hid.has(f.id) ? '' : 'checked'}> у грі`;
      lb.querySelector('input').onchange = e => { const h = new Set(getH()); e.target.checked ? h.delete(f.id) : h.add(f.id); setH([...h]); GAME.reload().then(render); };
      it.appendChild(lb);
      const bE = document.createElement('button'); bE.textContent = own ? 'Змінити' : 'Копія'; bE.onclick = () => edit(f, own); it.appendChild(bE);
      if (own) { const bD = document.createElement('button'); bD.className = 'red'; bD.textContent = '✕'; bD.title = 'Видалити'; bD.onclick = () => { if (confirm('Видалити бійця «' + f.name + '»?')) { setC(getC().filter(x => x.id !== f.id)); GAME.reload().then(render); } }; it.appendChild(bD); }
      list.appendChild(it);
    });
    root.querySelector('#eNew').onclick = () => { cur = blank(); photo = null; head = null; form(); };
    root.querySelector('#eClose').onclick = close;
    root.querySelector('#eExp').onclick = exportFile;
    root.querySelector('#eImp').onchange = importFile;
    form();
  }

  function edit(f, own) {
    cur = JSON.parse(JSON.stringify(f)); cur.look = Object.assign(blank().look, cur.look || {});
    if (!own) { cur.id = ''; cur.name = f.name + ' 2'; }
    photo = null; head = null;
    if (cur.head) ART.headFromURL(cur.head).then(h => { head = h; preview(); });
    form();
  }

  function swatches(key, list, allowNone) {
    const v = cur.look[key];
    return `<div class="sw" data-k="${key}">${list.map(c => c ? `<i style="background:${c}" data-c="${c}" class="${v === c ? 'on' : ''}"></i>` : `<i class="none ${v == null ? 'on' : ''}" data-c="" title="немає"></i>`).join('')}<input type="color" value="${v || '#888888'}" title="свій колір"></div>`;
  }

  function form() {
    const F = root.querySelector('#eForm'); const L = cur.look;
    F.innerHTML = `<h2 style="margin-top:0">${cur.id ? 'Змінити бійця' : 'Новий боєць'}</h2>
      <div class="row">
        <label class="fld"><span>Ім'я на екрані</span><input type="text" id="fName" maxlength="14" value="${esc(cur.name)}" placeholder="НАПР. ОЛЕНА"></label>
        <label class="fld"><span>Підпис (необов'язково)</span><input type="text" id="fTag" maxlength="34" value="${esc(cur.tag)}" placeholder="Напр. Знає всі кодекси напам'ять"></label>
      </div>
      <div class="row">
        <label class="fld"><span>Суперудар</span><select id="fSup">${SUPERS.map(([k, n]) => `<option value="${k}" ${cur.sup === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="fld"><span>Назва суперудару</span><input type="text" id="fSupN" maxlength="22" value="${esc(cur.supName)}"></label>
      </div>
      <h2>Обличчя</h2>
      <div class="stage">
        <div>
          <div class="crop" id="fCrop"><canvas id="fCropC" width="300" height="300"></canvas><div class="hint" id="fHint">Перетягни сюди фото або натисни «Обрати фото».<br><br>Без фото буде намальована голова з кольорів нижче.</div></div>
          <div class="btns" style="margin-top:8px">
            <span class="btn file">Обрати фото<input type="file" id="fFile" accept="image/*"></span>
            <button id="fNoPh">Без фото</button>
          </div>
          <label class="fld" style="margin-top:8px"><span>Розмір (колесо мишки)</span><input type="range" id="fZoom" min="0.05" max="4" step="0.01" value="1"></label>
          <p class="note">Тягни фото так, щоб обличчя з волоссям заповнило рамку: підборіддя внизу, маківка вгорі. Найкраще працює PNG без фону (як у «Правді чи фейку»).</p>
        </div>
        <div>
          <div class="prev" id="fPrev"></div>
          <p class="note">Так боєць виглядатиме в грі.</p>
        </div>
      </div>
      <h2>Одяг</h2>
      <div class="fld"><span>Піджак</span>${swatches('suit', SW.suit, true)}</div>
      <div class="fld"><span>Сорочка</span>${swatches('shirt', SW.shirt)}</div>
      <div class="fld"><span>Краватка</span>${swatches('tie', SW.tie, true)}</div>
      <div class="fld"><span>Штани / спідниця</span>${swatches('pants', SW.pants)}<label style="margin-top:6px;font-size:14px"><input type="checkbox" id="fSkirt" ${L.skirt ? 'checked' : ''}> спідниця</label></div>
      <div class="fld"><span>Взуття</span>${swatches('shoes', SW.shoes)}</div>
      <h2>Якщо без фото</h2>
      <div class="fld"><span>Шкіра</span>${swatches('skin', SW.skin)}</div>
      <div class="fld"><span>Волосся</span>${swatches('hair', SW.hair)}</div>
      <div class="row">
        <label class="fld"><span>Зачіска</span><select id="fHair">${HAIR.map(([k, n]) => `<option value="${k}" ${L.hairStyle === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="fld"><span>&nbsp;</span><label><input type="checkbox" id="fGl" ${L.glasses ? 'checked' : ''}> окуляри</label></label>
        <label class="fld"><span>&nbsp;</span><label><input type="checkbox" id="fBeard" ${L.beard ? 'checked' : ''}> борода</label></label>
      </div>
      <div class="btns"><button class="gold" id="fSave">Зберегти бійця</button><button id="fCopy" title="Для того, хто доповнює гру на сайті">Скопіювати як код</button></div>`;
    const $ = s => F.querySelector(s);
    $('#fName').oninput = e => { cur.name = e.target.value.toUpperCase(); };
    $('#fTag').oninput = e => cur.tag = e.target.value;
    $('#fSup').onchange = e => { cur.sup = e.target.value; const n = SUPERS.find(x => x[0] === cur.sup); if (!cur.supName || SUPERS.some(x => x[1].toUpperCase() === cur.supName)) cur.supName = n[1].toUpperCase(); $('#fSupN').value = cur.supName; };
    $('#fSupN').oninput = e => cur.supName = e.target.value.toUpperCase();
    $('#fHair').onchange = e => { cur.look.hairStyle = e.target.value; preview(); };
    $('#fGl').onchange = e => { cur.look.glasses = e.target.checked; preview(); };
    $('#fBeard').onchange = e => { cur.look.beard = e.target.checked ? cur.look.hair : null; preview(); };
    $('#fSkirt').onchange = e => { cur.look.skirt = e.target.checked ? cur.look.pants : null; preview(); };
    F.querySelectorAll('.sw').forEach(sw => {
      const k = sw.dataset.k;
      sw.querySelectorAll('i').forEach(i => i.onclick = () => { cur.look[k] = i.dataset.c || null; sw.querySelectorAll('i').forEach(x => x.classList.toggle('on', x === i)); syncLook(); preview(); });
      sw.querySelector('input').oninput = e => { cur.look[k] = e.target.value; sw.querySelectorAll('i').forEach(x => x.classList.remove('on')); syncLook(); preview(); };
    });
    $('#fFile').onchange = e => { const f = e.target.files[0]; if (f) loadPhoto(f); };
    $('#fNoPh').onclick = () => { photo = null; head = null; cur.head = null; drawCrop(); preview(); };
    const crop = $('#fCrop');
    crop.ondragover = e => { e.preventDefault(); };
    crop.ondrop = e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) loadPhoto(f); };
    let drag = null;
    crop.onpointerdown = e => { if (!photo) return; drag = { x: e.clientX, y: e.clientY, ox: photo.ox, oy: photo.oy }; crop.setPointerCapture(e.pointerId); };
    crop.onpointermove = e => { if (!drag) return; photo.ox = drag.ox + e.clientX - drag.x; photo.oy = drag.oy + e.clientY - drag.y; drawCrop(); makeHead(); };
    crop.onpointerup = () => drag = null;
    crop.onwheel = e => { if (!photo) return; e.preventDefault(); zoomTo(photo.z * (e.deltaY < 0 ? 1.06 : 1 / 1.06)); };
    $('#fZoom').oninput = e => { if (photo) zoomTo(+e.target.value); };
    $('#fSave').onclick = save;
    $('#fCopy').onclick = () => { const o = pack(); navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(o, null, 2) + ','); $('#fCopy').textContent = 'Скопійовано'; };
    drawCrop(); preview(); animate();
  }
  function syncLook() { if (cur.look.skirt) cur.look.skirt = cur.look.pants; if (cur.look.beard) cur.look.beard = cur.look.hair; }

  // рамка голови в кадрі
  const GW = 170, GH = Math.round(170 * 27 / 24), GX = (300 - GW) / 2, GYp = (300 - GH) / 2;
  function loadPhoto(file) {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const z = Math.max(GW / im.width, GH / im.height) * 1.6;
      photo = { im, z, ox: 150 - im.width * z / 2, oy: 150 - im.height * z * .32 };
      const zr = root.querySelector('#fZoom'); zr.min = (Math.min(GW / im.width, GH / im.height) * .5).toFixed(3); zr.max = (z * 4).toFixed(3); zr.value = z;
      drawCrop(); makeHead();
    };
    im.src = url;
  }
  function zoomTo(z) {
    const cx = 150, cy = 150;
    photo.ox = cx - (cx - photo.ox) * z / photo.z; photo.oy = cy - (cy - photo.oy) * z / photo.z; photo.z = z;
    root.querySelector('#fZoom').value = z; drawCrop(); makeHead();
  }
  function drawCrop() {
    const c = root.querySelector('#fCropC'); if (!c) return; const g = c.getContext('2d');
    g.clearRect(0, 0, 300, 300);
    root.querySelector('#fHint').style.display = photo ? 'none' : 'block';
    if (!photo) return;
    g.imageSmoothingQuality = 'high';
    g.drawImage(photo.im, photo.ox, photo.oy, photo.im.width * photo.z, photo.im.height * photo.z);
    g.fillStyle = 'rgba(12,10,14,.6)';
    g.fillRect(0, 0, 300, GYp); g.fillRect(0, GYp + GH, 300, 300 - GYp - GH); g.fillRect(0, GYp, GX, GH); g.fillRect(GX + GW, GYp, 300 - GX - GW, GH);
    g.strokeStyle = '#f0d07a'; g.lineWidth = 2; g.strokeRect(GX, GYp, GW, GH);
    g.setLineDash([4, 4]); g.beginPath(); g.ellipse(150, 150, GW / 2, GH / 2, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  }
  let headT = 0;
  function makeHead() {
    clearTimeout(headT);
    headT = setTimeout(() => {
      if (!photo) return;
      const iw = photo.im.width, ih = photo.im.height;
      const crop = { x: (GX - photo.ox) / photo.z / iw, y: (GYp - photo.oy) / photo.z / ih, s: GW / photo.z / iw };
      head = ART.headFromImage(photo.im, crop); cur.head = null; preview();
    }, 40);
  }
  function defForPreview() {
    return Object.assign({}, cur, { id: '__prev', _photo: head, _ver: Math.random() });
  }
  let prevDef = null;
  function preview() { prevDef = defForPreview(); ART.forget('__prev'); drawPrev(); }
  function drawPrev() {
    const box = root.querySelector('#fPrev'); if (!box || !prevDef) return;
    if (!box.children.length) ['idle', 'punch', 'kick', 'win'].forEach(() => { const c = document.createElement('canvas'); c.width = ART.SW; c.height = ART.SH; c.style.width = ART.SW * 3 + 'px'; c.style.height = ART.SH * 3 + 'px'; box.appendChild(c); });
    const t = performance.now() / 1000;
    [['idle', Math.floor(t * 2.6) % 2], ['punch', 1], ['kick', 1], ['win', Math.floor(t * 3) % 2]].forEach(([p, f], i) => {
      const c = box.children[i], g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(ART.OX - 12, ART.OY - 1, 24, 3);
      g.drawImage(ART.sprite(prevDef, p, f), 0, 0);
    });
  }
  function animate() { cancelAnimationFrame(previewT); const step = () => { if (!document.body.classList.contains('ed')) return; drawPrev(); previewT = requestAnimationFrame(step); }; previewT = requestAnimationFrame(step); }

  function pack() {
    const o = { id: cur.id || ('g' + Date.now().toString(36)), name: (cur.name || 'БОЄЦЬ').trim().toUpperCase(), tag: cur.tag || '', sup: cur.sup, supName: (cur.supName || 'СУПЕРУДАР').toUpperCase(), supHit: cur.supHit, look: cur.look };
    if (head) o.head = ART.headToURL(head); else if (cur.head) o.head = cur.head;
    return o;
  }
  async function save() {
    if (!cur.name.trim()) { alert("Впиши ім'я бійця"); return; }
    const o = pack(); cur.id = o.id;
    const C = getC(), i = C.findIndex(x => x.id === o.id);
    if (i >= 0) C[i] = o; else C.push(o);
    try { setC(C); } catch (e) { alert('Не вдалося зберегти: ' + e.message); return; }
    await GAME.reload(); render();
  }
  function exportFile() {
    const blob = new Blob([JSON.stringify({ boi: 1, fighters: getC(), hidden: getH() }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pozov-bijtsi-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
  }
  function importFile(e) {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => {
      const d = JSON.parse(t), list = Array.isArray(d) ? d : d.fighters || [];
      const C = getC(); list.forEach(x => { if (!x || !x.id) return; const i = C.findIndex(y => y.id === x.id); if (i >= 0) C[i] = x; else C.push(x); });
      setC(C); if (d.hidden) setH(d.hidden);
      return GAME.reload();
    }).then(render).catch(err => alert('Файл не підходить: ' + err.message));
  }
  addEventListener('keydown', e => { if (e.code === 'Escape' && document.body.classList.contains('ed') && !/INPUT|SELECT/.test(document.activeElement.tagName)) close(); });

  return { open, close };
})();
