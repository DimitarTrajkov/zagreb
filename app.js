/* ============================================================
   APP · igra, stanje, kartice, kutija, dnevnik, štab, knjiga
   ============================================================ */
(function () {
  'use strict';
  const A = window.Art, R = window.Route, C = window.CONFIG, STOPS = window.STOPS, LINES = window.LINES, TAU = Math.PI * 2;
  const $ = (s, r) => (r || document).querySelector(s);
  const clamp = A.clamp, lerp = A.lerp;
  const pad = (n) => String(n).padStart(2, '0');
  const hm = (ts) => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const stopById = (id) => STOPS.find((s) => s.id === id);
  const MOODS = ['😍', '😊', '😋', '🥶', '😴'];

  /* ---------- stanje ---------- */
  const KEY = 'operacija-nadja2.v1';
  const DEF = () => ({ started: 0, finished: 0, checkin: {}, done: {}, mis: {}, notes: {}, mood: {}, tally: {}, bingo: Array(16).fill(0), cards: [], songs: {}, usput: [], pick: [], border: 0, cover: '', carD: 0, mute: 0, rev: 0 });
  let S; try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
  let saveT = 0;
  function save() { S.rev = (S.rev || 0) + 1; clearTimeout(saveT); saveT = setTimeout(flush, 120); }
  function flush() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  /* ---------- fotke ---------- */
  let PH = [];
  const urls = new Map();
  function thumbURL(m) { if (!urls.has(m.id)) urls.set(m.id, URL.createObjectURL(m.thumb)); return urls.get(m.id); }
  const photosOf = (scope) => PH.filter((p) => p.scope === scope).sort((a, b) => a.ts - b.ts);

  /* ---------- bodovi ---------- */
  const LINESIDX = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [3, 6, 9, 12]];
  const bingoLines = () => LINESIDX.filter((l) => l.every((i) => S.bingo[i])).length;
  const usputFull = () => S.usput.filter((u) => u.text || photosOf('u:' + u.id).length);
  function points() {
    let p = 0;
    STOPS.forEach((s) => {
      if (S.checkin[s.id]) p += 20; p += 10 * (S.mis[s.id] || []).filter(Boolean).length; if (S.done[s.id]) p += 30;
      p += 5 * Math.min(5, photosOf(s.id).length); p += 10 * Math.min(3, (S.notes[s.id] || []).length);
      const m = S.mood[s.id]; if (m && (m.n || m.d)) p += 5;
    });
    p += 10 * S.bingo.filter(Boolean).length + 40 * bingoLines();
    p += 15 * S.cards.filter((c) => c.done).length; p += 3 * S.pick.length; p += 15 * Math.min(10, usputFull().length); if (S.border) p += 15;
    return p;
  }
  function level(p) { let i = 0; window.LEVELS.forEach((l, k) => { if (p >= l.at) i = k; }); const L = window.LEVELS; return { i, name: L[i].name, from: L[i].at, to: L[i + 1] ? L[i + 1].at : null }; }
  const doneCount = () => STOPS.filter((s) => S.done[s.id]).length;
  const photoTotal = () => PH.length;

  /* ---------- zvuk ---------- */
  const Sfx = {
    ac: null,
    init() { if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; } try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } },
    tone(f, d, type, v, delay) { if (S.mute || !this.ac) return; const t0 = this.ac.currentTime + (delay || 0); const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .06, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(this.ac.destination); o.start(t0); o.stop(t0 + d + .02); },
    pop() { this.tone(880, .09, 'square', .03); this.tone(1320, .12, 'square', .03, .07); },
    ok() { this.tone(660, .08, 'triangle', .07); this.tone(990, .12, 'triangle', .06, .07); },
    win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .16, 'triangle', .09, i * .08)); },
    zone() { [392, 523, 659].forEach((f, i) => this.tone(f, .2, 'triangle', .06, i * .09)); },
    fan() { [523, 659, 784, 1047, 784, 1047, 1318].forEach((f, i) => this.tone(f, .22, 'triangle', .09, i * .11)); },
    snap() { this.tone(1200, .04, 'square', .04); this.tone(600, .09, 'square', .03, .03); },
    honk() { this.tone(330, .12, 'sawtooth', .04); this.tone(392, .16, 'sawtooth', .04, .05); }
  };

  /* ---------- pomoćne UI ---------- */
  const bubbleEl = $('#bubble'), bubbleT = $('#bubble .t'), bannerEl = $('#banner'), actionEl = $('#action'), toastEl = $('#toast');
  let bubbleTimer = 0, bannerTimer = 0, toastTimer = 0;
  function say(t, ms) { bubbleT.textContent = t; bubbleEl.classList.add('on'); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubbleEl.classList.remove('on'), ms || 4800); lastAct = performance.now(); }
  function banner(s, b, sub) { bannerEl.querySelector('small').textContent = s; bannerEl.querySelector('b').textContent = b; bannerEl.querySelector('span').textContent = sub || ''; bannerEl.classList.add('on'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => bannerEl.classList.remove('on'), 3000); }
  function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2400); }
  let lastAct = performance.now();
  (function () { const bc = $('#bubble canvas').getContext('2d'); A.drawDino(bc, 48, 80, 1, 0, 0, { scale: 1.55 }); })();

  /* ---------- hud ---------- */
  let lastLevel = level(points()).i;
  function hud() {
    const p = points(), lv = level(p);
    $('#stDone').textContent = '🧭 ' + doneCount() + '/' + STOPS.length;
    $('#stPts').textContent = '⭐ ' + p; $('#stPh').textContent = '📷 ' + photoTotal();
    $('#btnSnd').textContent = S.mute ? '🔇' : '🔊';
    if (lv.i > lastLevel) { lastLevel = lv.i; banner('Novi nivo', lv.name, 'Čestitam, agentkinjo.'); Sfx.fan(); }
    lastLevel = Math.max(lastLevel, lv.i);
    refreshAction();
  }
  function bump(id) { const el = $(id); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  /* ---------- mapa: motor ---------- */
  const stage = $('#stage'), ctx = stage.getContext('2d'), app = $('#app');
  let vw = 0, vh = 0, dpr = 1, k = 1, world = null, WS = 2, T = 0, last = performance.now();
  const cam = { y: 0, free: 0 };
  const car = { d: S.carD || 0, dir: 1, moving: false, from: 0, to: 0, t0: 0, dur: 1, cb: null, zone: '' };
  const pops = [], flakes = [];
  for (let i = 0; i < 90; i++) flakes.push({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .05, r: .8 + Math.random() * 1.8, d: Math.random() * 6 });
  const ui = { sheet: null, driving: false, tab: 'bingo', scope: null };

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1); vw = app.clientWidth; vh = app.clientHeight;
    stage.width = Math.round(vw * dpr); stage.height = Math.round(vh * dpr); k = vw / R.W;
  }
  window.addEventListener('resize', resize); resize();

  const carP = () => R.pointAt(car.d);
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function driveTo(d, cb) {
    d = clamp(d, 0, R.LEN); const dist = Math.abs(d - car.d);
    if (dist < 4) { car.d = d; S.carD = d; if (cb) cb(); return; }
    car.from = car.d; car.to = d; car.t0 = T; car.dur = clamp(dist / 340, .9, 7); car.moving = true; car.cb = cb || null; ui.driving = true; cam.free = 0; refreshAction(); Sfx.init(); Sfx.honk();
  }
  const stopD = (id) => R.BUILD[id].d;

  function collect(p) {
    S.pick.push(p.id); pops.push({ x: p.x, y: p.y - 10, t: 0, text: '+3 🍪' }); Sfx.pop(); bump('#stPts'); save(); hud();
  }
  function onMove(prev, cur) {
    const lo = Math.min(prev, cur), hi = Math.max(prev, cur);
    R.PICK.forEach((p) => { if (S.pick.indexOf(p.id) < 0 && p.d >= lo - 10 && p.d <= hi + 10) collect(p); });
    const bd = R.BORDER * R.LEN;
    if (!S.border && prev < bd && cur >= bd) { S.border = Date.now(); save(); banner('Granica', 'Slovenija → Hrvatska', '+15 bodova'); say(LINES.border, 6000); Sfx.zone(); hud(); }
    const z = R.zoneAtFrac(cur / R.LEN);
    if (z !== car.zone) { const had = car.zone; car.zone = z; if (had && z !== 'lj' && !(z === 'hr' && !had)) { const t = LINES.zones[z]; if (t && z !== 'hr') banner(t[0], t[1], t[2]); else if (t && z === 'hr' && S.border && Math.abs(cur - bd) > 6) banner(t[0], t[1], t[2]); } }
  }

  function update(dt) {
    if (car.moving) {
      const p = clamp((T - car.t0) / car.dur, 0, 1), prev = car.d; car.d = lerp(car.from, car.to, ease(p));
      onMove(prev, car.d);
      const pt = R.pointAt(car.d), sgn = car.to >= car.from ? 1 : -1, cx = Math.cos(pt.a) * sgn; if (Math.abs(cx) > .28) car.dir = cx > 0 ? 1 : -1;
      if (p >= 1) { car.moving = false; ui.driving = false; S.carD = car.d; save(); const cb = car.cb; car.cb = null; refreshAction(); if (cb) cb(); }
    } else { car.zone = R.zoneAtFrac(car.d / R.LEN); }
    const target = carP().y - (vh / k) * .08;
    if (car.moving || cam.free <= 0) cam.y += (target - cam.y) * Math.min(1, dt * (car.moving ? 4 : 2.4)); else cam.free -= dt;
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > 1.4) pops.splice(i, 1); }
  }

  function snow(c, w, h, t, col, alpha) {
    c.fillStyle = col; flakes.forEach((f) => { const x = ((f.x + Math.sin(t * .6 + f.d) * .02) % 1 + 1) % 1 * w, y = ((f.y + t * f.v) % 1) * h; c.globalAlpha = alpha * (f.r > 1.8 ? 1 : .75); c.beginPath(); c.arc(x, y, f.r, 0, TAU); c.fill(); }); c.globalAlpha = 1;
  }

  function nextStop() { return STOPS.find((s) => !S.done[s.id]); }
  function draw() {
    if (!world) return;
    const viewH = vh / k; cam.y = clamp(cam.y, Math.min(viewH / 2, R.H / 2), Math.max(R.H - viewH / 2, R.H / 2));
    const top = cam.y - viewH / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#dfe9ee'; ctx.fillRect(0, 0, vw, vh);
    ctx.drawImage(world, 0, top * WS, R.W * WS, viewH * WS, 0, 0, vw, vh);
    // svet
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, -top * k * dpr);
    R.PICK.forEach((p) => { if (S.pick.indexOf(p.id) >= 0 || p.y < top - 30 || p.y > top + viewH + 30) return; A.drawCookie(ctx, p.x, p.y, T, p.ph, .95); });
    const nx = nextStop();
    if (nx && !car.moving) { const b = R.BUILD[nx.id], pulse = (Math.sin(T * 3.2) + 1) / 2; ctx.strokeStyle = 'rgba(240,200,120,' + (.55 + pulse * .4) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, b.w / 2 + 6 + pulse * 5, 14 + pulse * 3, 0, 0, TAU); ctx.stroke(); }
    const cp = carP(); const cy = cp.y; R.drawCar(ctx, cp.x, cy + 4, car.dir, T, { scale: 1.2, moving: car.moving, glow: false });
    // ekran
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    STOPS.forEach((s) => {
      const b = R.BUILD[s.id]; let sx = b.x * k; const sy = (b.y - b.h - 42 - top) * k;
      if (sy < -30 || sy > vh + 40) return;
      ctx.font = '800 12px Nunito, sans-serif'; const hw = (ctx.measureText(s.label).width + 40) / 2; sx = clamp(sx, hw + 6, vw - hw - 6);
      A.tag(ctx, sx, sy, S.done[s.id] ? '✅' : s.emoji, s.label);
    });
    ctx.font = '800 14px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    pops.forEach((p) => { const a = 1 - p.t / 1.4, sx = p.x * k, sy = (p.y - top) * k - p.t * 34; ctx.globalAlpha = a; ctx.fillStyle = '#1f3a2f'; ctx.fillText(p.text, sx + 1, sy + 1); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1f3a2f'; ctx.lineWidth = 3; ctx.strokeText(p.text, sx, sy); ctx.fillText(p.text, sx, sy); ctx.globalAlpha = 1; });
    snow(ctx, vw, vh, T, '#fff', .8);
  }

  function frame(ts) { requestAnimationFrame(frame); const dt = Math.min(.05, (ts - last) / 1000); last = ts; T += dt; update(dt); draw(); }

  /* ---------- unos na mapi ---------- */
  const ptr = { id: null, x: 0, y: 0, sy: 0, moved: 0, t: 0 };
  stage.addEventListener('pointerdown', (e) => { if (!started) return; stage.setPointerCapture(e.pointerId); ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.sy = e.clientY; ptr.moved = 0; ptr.t = performance.now(); Sfx.init(); });
  stage.addEventListener('pointermove', (e) => { if (e.pointerId !== ptr.id) return; const dy = e.clientY - ptr.y; ptr.moved += Math.abs(dy) + Math.abs(e.clientX - ptr.x); ptr.x = e.clientX; ptr.y = e.clientY; if (ptr.moved > 8 && !car.moving) { cam.y -= dy / k; cam.free = 5; } });
  stage.addEventListener('pointerup', (e) => {
    if (e.pointerId !== ptr.id) return; ptr.id = null;
    if (ptr.moved < 10 && started && !ui.sheet && !car.moving) tapAt(e.clientX - stage.getBoundingClientRect().left, e.clientY - stage.getBoundingClientRect().top);
  });
  stage.addEventListener('pointercancel', () => { ptr.id = null; });
  function tapAt(sx, sy) {
    const top = cam.y - vh / k / 2, wx = sx / k, wy = sy / k + top; let best = null, bd = 1e9;
    STOPS.forEach((s) => {
      const b = R.BUILD[s.id]; const dx = Math.max(Math.abs(wx - b.x) - b.w / 2, 0), dy = wy < b.y - b.h - 30 ? (b.y - b.h - 30) - wy : wy > b.y + 12 ? wy - b.y - 12 : 0; const d = Math.hypot(dx, dy);
      if (d < 22 && d < bd) { bd = d; best = s; }
    });
    if (best) goStop(best.id);
  }
  function goStop(id) { Sfx.init(); driveTo(stopD(id), () => openStop(id)); }

  /* ---------- akcija (donje dugme) ---------- */
  let actionFn = null;
  function refreshAction() {
    let txt = '', fn = null;
    if (!started) { actionEl.classList.remove('on'); return; }
    if (ui.sheet || ui.driving || overlayOpen()) { actionEl.classList.remove('on'); return; }
    const nx = nextStop();
    if (!nx) { if (!S.finished) { txt = '📜 Zaključi misiju'; fn = finishMission; } else { txt = '📖 Knjiga uspomena'; fn = openBook; } }
    else if (Math.abs(car.d - stopD(nx.id)) < 6) { txt = nx.emoji + ' Otvori: ' + nx.title; fn = () => openStop(nx.id); }
    else { txt = '🚗 Vozi: ' + nx.title; fn = () => goStop(nx.id); }
    actionEl.textContent = txt; actionFn = fn; actionEl.classList.add('on');
  }
  actionEl.addEventListener('click', () => { Sfx.init(); if (actionFn) actionFn(); });
  const overlayOpen = () => ['#viewer', '#book', '#outro', '#intro'].some((s) => $(s).classList.contains('on'));

  /* ---------- sheet ---------- */
  const sheet = $('#sheet'), card = $('#card');
  function openSheet(kind, id, html) {
    ui.sheet = { kind, id }; card.innerHTML = html; sheet.classList.add('on'); sheet.setAttribute('aria-hidden', 'false'); card.scrollTop = 0; refreshAction();
  }
  function closeSheet() {
    if (!ui.sheet) return; const sh = ui.sheet; ui.sheet = null; sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); document.activeElement && document.activeElement.blur && document.activeElement.blur();
    if (sh.kind === 'usput') { const u = S.usput.find((x) => x.id === sh.id); if (u && !u.text && !photosOf('u:' + u.id).length) { S.usput = S.usput.filter((x) => x !== u); save(); } }
    hud();
  }
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });

  /* ---------- kartica stanice ---------- */
  function openStop(id) {
    const s = stopById(id); Sfx.init(); Sfx.ok();
    const hero = s.img ? '<div class="hero small"><div class="im" style="--bg:url(img/' + s.img + ')"><img src="img/' + s.img + '" alt=""></div></div>' : '<div class="hero2"><span class="big-e">' + s.emoji + '</span></div>';
    openSheet('stop', id, '<div class="grab"></div><button class="x" data-act="close" aria-label="Zatvori">✕</button>' +
      '<div class="kick">' + esc(s.kicker) + '</div><h2 class="serif">' + esc(s.title) + '</h2><div id="secChips"></div>' + hero + '<p class="txt">' + esc(s.text) + '</p>' +
      '<div id="secCheckin"></div>' +
      '<div class="sec"><b>Misije</b><small id="misCount"></small></div><div id="secMis"></div>' +
      '<div class="sec"><b>Fotke</b><small id="phCount"></small></div><div id="secPh"></div>' +
      '<div class="sec"><b>Beleške</b><small>šta god želiš da pamtiš</small></div><div id="secNotes"></div>' +
      '<div class="sec"><b>Raspoloženje</b></div><div id="secMood"></div>' +
      (s.tally ? '<div class="sec"><b>Brojač</b></div><div id="secTally"></div>' : '') +
      '<div id="secFinish"></div><div class="stamp love" id="stamp">Završeno</div>');
    stopRender(id); say(LINES.stopOpen[id] || '', 4200);
  }
  function stopRender(id) {
    if (!ui.sheet || ui.sheet.id !== id) return; const s = stopById(id);
    stopChips(s); stopCheckin(s); stopMis(s); stopPh(s.id); stopNotes(s); stopMood(s); stopTally(s); stopFinish(s);
  }
  const set = (sel, html) => { const el = $(sel, card); if (el) el.innerHTML = html; };
  function stopChips(s) {
    const ci = S.checkin[s.id];
    set('#secChips', '<div class="chips"><span class="chip2">🕒 ' + esc(s.time) + '</span>' + (ci ? '<span class="chip2 ok">✔ prijavljeno ' + hm(ci) + '</span>' : '') + (S.done[s.id] ? '<span class="chip2 gold">' + s.sticker[0] + ' ' + esc(s.sticker[1]) + '</span>' : '') + '</div>');
  }
  function stopCheckin(s) { const ci = S.checkin[s.id]; set('#secCheckin', '<button class="checkin ' + (ci ? 'done' : '') + '" data-act="checkin" data-id="' + s.id + '">' + (ci ? '✔ Prijavljeno u ' + hm(ci) : esc(s.arrive)) + '</button>'); }
  function stopMis(s) {
    const m = S.mis[s.id] || []; const n = m.filter(Boolean).length;
    set('#secMis', s.missions.map((t, i) => '<button class="mis ' + (m[i] ? 'on' : '') + '" data-act="mis" data-id="' + s.id + '" data-i="' + i + '"><span class="bx">✓</span><span class="tx">' + esc(t) + '</span><span class="pt">+10</span></button>').join(''));
    set('#misCount', n + '/' + s.missions.length);
  }
  function camRow(scope) {
    return '<div class="camrow"><button class="main" data-act="cam" data-scope="' + scope + '"><b>📷</b>Slikaj</button><button data-act="selfie" data-scope="' + scope + '"><b>🤳</b>Selfi</button><button data-act="gal" data-scope="' + scope + '"><b>🖼️</b>Galerija</button></div><div class="busy" id="busy"></div>';
  }
  function strip(scope) {
    const ph = photosOf(scope); if (!ph.length) return '';
    return '<div class="strip">' + ph.map((p, i) => '<button class="th ' + (S.cover === p.id ? 'cov' : '') + '" data-act="ph" data-scope="' + scope + '" data-i="' + i + '"><img src="' + thumbURL(p) + '" alt=""></button>').join('') + '</div>';
  }
  function stopPh(id) { set('#secPh', strip(id) + camRow(id)); const n = photosOf(id).length; set('#phCount', n ? n + (n === 1 ? ' fotka' : ' fotki') + ' · +5 po fotki (do 5)' : '+5 po fotki'); }
  let editNote = null;
  function noteHTML(scope, list) {
    return list.map((n, i) => '<div class="note ' + (editNote && editNote.scope === scope && editNote.i === i ? 'edit' : '') + '"><small>' + hm(n.ts) + '</small>' + esc(n.text) + '<span class="ac"><button data-act="noteedit" data-scope="' + scope + '" data-i="' + i + '" aria-label="Izmeni">✎</button><button data-act="notedel" data-scope="' + scope + '" data-i="' + i + '" aria-label="Obriši">✕</button></span></div>').join('');
  }
  function stopNotes(s) {
    const list = S.notes[s.id] || [], ed = editNote && editNote.scope === s.id ? list[editNote.i] : null;
    set('#secNotes', '<textarea id="noteTa" maxlength="600" placeholder="Šta želiš da zapamtiš? Smešna rečenica, utisak, nešto što je neko rekao…">' + esc(ed ? ed.text : '') + '</textarea>' +
      '<div class="addrow"><button class="btn2" data-act="noteadd" data-scope="' + s.id + '">' + (ed ? '💾 Sačuvaj izmenu' : '＋ Dodaj belešku (+10)') + '</button>' + (ed ? '<button class="btn2 ghost" data-act="notecancel" data-scope="' + s.id + '">Odustani</button>' : '') + '</div>' + noteHTML(s.id, list));
  }
  function stopMood(s) {
    const m = S.mood[s.id] || {};
    set('#secMood', [['n', C.names.n], ['d', C.names.d]].map((w) => '<div class="moods"><span>' + esc(w[1]) + '</span>' + MOODS.map((e) => '<button class="' + (m[w[0]] === e ? 'on' : '') + '" data-act="mood" data-id="' + s.id + '" data-who="' + w[0] + '" data-v="' + e + '">' + e + '</button>').join('') + '</div>').join(''));
  }
  function stopTally(s) { if (!s.tally) return; const n = S.tally[s.id] || 0; set('#secTally', '<div class="tally"><span class="tl">' + s.tally[0] + ' ' + esc(s.tally[1]) + '</span><button data-act="tally" data-id="' + s.id + '" data-d="-1" aria-label="Manje">−</button><output>' + n + '</output><button data-act="tally" data-id="' + s.id + '" data-d="1" aria-label="Više">+</button></div>'); }
  function stopFinish(s) {
    const dn = S.done[s.id];
    set('#secFinish', (dn ? '<div class="sticker-line"><b>' + s.sticker[0] + '</b><span>Značka: ' + esc(s.sticker[1]) + '</span></div>' : '') +
      '<button class="finish ' + (dn ? 'done' : '') + '" data-act="finish" data-id="' + s.id + '">' + (dn ? '↩ Vrati stanicu u tok' : '🏁 Završi stanicu (+30)') + '</button>');
  }

  /* ---------- fotke: unos ---------- */
  const inputs = { cam: $('#fCam'), selfie: $('#fSelfie'), gal: $('#fGal') };
  let pendingScope = null;
  function pickPhoto(kind, scope) { pendingScope = scope; Sfx.init(); inputs[kind].click(); }
  Object.keys(inputs).forEach((kind) => inputs[kind].addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 12); e.target.value = ''; const scope = pendingScope; if (!files.length || !scope) return;
    const busy = $('#busy', card); let ok = 0;
    for (let i = 0; i < files.length; i++) {
      if (busy) busy.textContent = 'Obrađujem fotku ' + (i + 1) + '/' + files.length + '…';
      try {
        if (scope.indexOf('u:') === 0) ensureUsput(scope.slice(2));
        const m = await DB.addPhoto(files[i], scope); PH.push(m); ok++; Sfx.snap();
      } catch (err) { toast('Ova fotka se nije učitala.'); }
    }
    if (busy) busy.textContent = '';
    if (ok) { say(pick(LINES.photo), 3200); DB.persist(); }
    afterPhotoChange(scope); save(); hud(); bump('#stPh');
  }));
  function afterPhotoChange(scope) {
    if (scope.indexOf('u:') === 0) { if (ui.sheet && ui.sheet.kind === 'usput') { set('#secUPh', strip(scope) + camRow(scope)); } }
    else if (ui.sheet && ui.sheet.kind === 'stop') { stopPh(scope); }
    if (ui.sheet && ui.sheet.kind === 'book') bookRender();
  }
  function ensureUsput(uid) { if (!S.usput.find((u) => u.id === uid)) S.usput.push({ id: uid, ts: Date.now(), d: car.d, text: '' }); }

  /* ---------- viewer ---------- */
  const vw$ = { el: $('#viewer'), img: $('#vwImg'), cap: $('#vwCap'), list: [], i: 0, url: '', delArm: 0 };
  async function openViewer(scope, i) {
    vw$.list = photosOf(scope); if (!vw$.list.length) return; vw$.i = clamp(i, 0, vw$.list.length - 1); vw$.scope = scope; vw$.el.classList.add('on'); vw$.el.setAttribute('aria-hidden', 'false'); refreshAction(); await showPhoto();
  }
  async function showPhoto() {
    const m = vw$.list[vw$.i]; if (!m) return closeViewer();
    $('#vwCount').textContent = (vw$.i + 1) + ' / ' + vw$.list.length + ' · ' + hm(m.ts); vw$.cap.value = m.caption || '';
    $('#vwCover').textContent = S.cover === m.id ? '⭐ Naslovna je ova' : '⭐ Naslovna';
    $('#vwDel').textContent = '🗑️ Obriši'; vw$.delArm = 0;
    vw$.img.src = thumbURL(m);
    const full = await DB.getFull(m.id); if (vw$.list[vw$.i] !== m) return;
    if (full) { if (vw$.url) URL.revokeObjectURL(vw$.url); vw$.url = URL.createObjectURL(full); vw$.img.src = vw$.url; }
    $('#vwPrev').style.visibility = vw$.i > 0 ? 'visible' : 'hidden'; $('#vwNext').style.visibility = vw$.i < vw$.list.length - 1 ? 'visible' : 'hidden';
  }
  function closeViewer() { vw$.el.classList.remove('on'); vw$.el.setAttribute('aria-hidden', 'true'); vw$.img.removeAttribute('src'); if (vw$.url) { URL.revokeObjectURL(vw$.url); vw$.url = ''; } refreshAction(); if (vw$.scope) afterPhotoChange(vw$.scope); }
  $('#vwClose').onclick = closeViewer;
  $('#vwPrev').onclick = () => { if (vw$.i > 0) { vw$.i--; showPhoto(); } };
  $('#vwNext').onclick = () => { if (vw$.i < vw$.list.length - 1) { vw$.i++; showPhoto(); } };
  vw$.cap.addEventListener('change', () => { const m = vw$.list[vw$.i]; if (m) { m.caption = vw$.cap.value.trim(); DB.saveMeta(m); save(); } });
  $('#vwCover').onclick = () => { const m = vw$.list[vw$.i]; if (!m) return; S.cover = m.id; save(); $('#vwCover').textContent = '⭐ Naslovna je ova'; toast('Ovo je naslovna fotka knjige.'); };
  $('#vwDel').onclick = async () => {
    const m = vw$.list[vw$.i]; if (!m) return;
    if (!vw$.delArm) { vw$.delArm = 1; $('#vwDel').textContent = 'Sigurno? Dodirni opet'; setTimeout(() => { if (vw$.delArm) { vw$.delArm = 0; $('#vwDel').textContent = '🗑️ Obriši'; } }, 3000); return; }
    PH = PH.filter((p) => p !== m); if (S.cover === m.id) S.cover = ''; await DB.del(m.id); const u = urls.get(m.id); if (u) { URL.revokeObjectURL(u); urls.delete(m.id); }
    vw$.list = photosOf(vw$.scope); save(); hud(); if (!vw$.list.length) return closeViewer(); vw$.i = clamp(vw$.i, 0, vw$.list.length - 1); showPhoto();
  };

  /* ---------- akcije u karticama (delegacija) ---------- */
  card.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return; const d = el.dataset, act = d.act; Sfx.init();
    if (act === 'close') return closeSheet();
    if (act === 'checkin') {
      const s = stopById(d.id); if (S.checkin[s.id]) { toast('Već si prijavljena u ' + hm(S.checkin[s.id]) + '.'); return; }
      S.checkin[s.id] = Date.now(); car.d = stopD(s.id); S.carD = car.d; save(); Sfx.win(); say(pick(LINES.checkin), 3500); stopChips(s); stopCheckin(s); hud(); bump('#stPts'); return;
    }
    if (act === 'mis') { const s = stopById(d.id), m = S.mis[s.id] || (S.mis[s.id] = []), i = +d.i; m[i] = m[i] ? 0 : 1; if (m[i]) { Sfx.ok(); say(pick(LINES.mission), 2600); } save(); stopMis(s); hud(); return; }
    if (act === 'cam' || act === 'selfie' || act === 'gal') return pickPhoto(act, d.scope);
    if (act === 'ph') return openViewer(d.scope, +d.i);
    if (act === 'noteadd') return noteAdd(d.scope);
    if (act === 'noteedit') { editNote = { scope: d.scope, i: +d.i }; notesRender(d.scope); const ta = $('#noteTa', card); if (ta) { ta.focus(); } return; }
    if (act === 'notecancel') { editNote = null; return notesRender(d.scope); }
    if (act === 'notedel') { const list = S.notes[d.scope]; if (!list) return; if (el.dataset.arm !== '1') { el.dataset.arm = '1'; el.textContent = '❓'; setTimeout(() => { el.dataset.arm = ''; el.textContent = '✕'; }, 2500); return; } list.splice(+d.i, 1); editNote = null; save(); notesRender(d.scope); hud(); return; }
    if (act === 'mood') { const s = stopById(d.id), m = S.mood[s.id] || (S.mood[s.id] = {}); m[d.who] = m[d.who] === d.v ? '' : d.v; Sfx.pop(); save(); stopMood(s); hud(); return; }
    if (act === 'tally') { const s = stopById(d.id); S.tally[s.id] = Math.max(0, (S.tally[s.id] || 0) + (+d.d)); if (+d.d > 0) Sfx.pop(); save(); stopTally(s); return; }
    if (act === 'finish') return finishStop(d.id);
    if (act === 'usputsave') return usputSave(d.id);
    if (act === 'opstop') { closeSheet(); setTimeout(() => openStop(d.id), 280); return; }
    if (act === 'opusput') { closeSheet(); setTimeout(() => openUsput(d.id), 280); return; }
    if (act === 'tab') { ui.tab = d.t; return boxRender(); }
    if (act === 'bingo') return bingoTap(+d.i);
    if (act === 'draw') return drawQ();
    if (act === 'qdone') return qDone();
    if (act === 'qskip') return qSkip();
    if (act === 'finishmission') return finishMission();
    if (act === 'openbook') { closeSheet(); setTimeout(openBook, 250); return; }
    if (act === 'dobook') { closeSheet(); setTimeout(openBook, 250); return; }
  });
  card.addEventListener('input', (e) => {
    if (e.target.dataset && e.target.dataset.song) { S.songs[e.target.dataset.song] = e.target.value; save(); }
    if (e.target.id === 'qAns') { const c = S.cards[S.cards.length - 1]; if (c) { c.ans = e.target.value; save(); } }
  });
  const notesRender = (scope) => { if (scope.indexOf('u:') === 0) return; const s = stopById(scope); if (s) stopNotes(s); };
  function noteAdd(scope) {
    const ta = $('#noteTa', card); const txt = ta ? ta.value.trim() : ''; if (!txt) { toast('Prvo upiši nešto.'); return; }
    const list = S.notes[scope] || (S.notes[scope] = []);
    if (editNote && editNote.scope === scope && list[editNote.i]) { list[editNote.i].text = txt; editNote = null; toast('Izmena sačuvana.'); }
    else { list.push({ ts: Date.now(), text: txt }); Sfx.win(); say('Zabeleženo. Dino prepisuje u dosije.', 3200); }
    save(); notesRender(scope); hud(); bump('#stPts');
  }
  function finishStop(id) {
    const s = stopById(id);
    if (S.done[id]) { delete S.done[id]; save(); stopFinish(s); stopChips(s); hud(); return; }
    if (!S.checkin[id]) S.checkin[id] = Date.now();
    S.done[id] = Date.now(); car.d = stopD(id); S.carD = car.d; save(); Sfx.fan(); stopChips(s); stopCheckin(s); stopFinish(s);
    const st = $('#stamp', card); if (st) { st.classList.remove('show'); void st.offsetWidth; st.classList.add('show'); }
    toast(s.sticker[0] + ' Značka: ' + s.sticker[1]);
    const all = !nextStop();
    setTimeout(() => { closeSheet(); say(all ? LINES.closeAsk : pick(LINES.finish) + ' ' + LINES.next, 6000); if (all) banner('Sve stanice', 'Misija je skoro gotova', 'Zaključi je i dobij knjigu'); }, 1500);
  }

  /* ---------- usput ---------- */
  function openUsput(uid) {
    if (!uid) uid = 'u' + Date.now().toString(36);
    let u = S.usput.find((x) => x.id === uid); if (!u) { u = { id: uid, ts: Date.now(), d: car.d, text: '' }; S.usput.push(u); }
    const z = zoneName(u.d);
    openSheet('usput', uid, '<div class="grab"></div><button class="x" data-act="close" aria-label="Zatvori">✕</button><div class="kick">Usput · ' + hm(u.ts) + ' · ' + esc(z) + '</div><h2 class="serif">Usput uspomena</h2>' +
      '<p class="txt">Nešto što se desilo između stanica. Slika, rečenica, bilo šta.</p><div class="sec"><b>Fotke</b><small>+15 bodova za uspomenu</small></div><div id="secUPh"></div>' +
      '<div class="sec"><b>Beleška</b></div><textarea id="uTa" maxlength="600" placeholder="Šta se desilo?">' + esc(u.text) + '</textarea>' +
      '<button class="bigbtn" data-act="usputsave" data-id="' + uid + '">💾 Sačuvaj uspomenu</button>');
    set('#secUPh', strip('u:' + uid) + camRow('u:' + uid));
  }
  function usputSave(uid) { const u = S.usput.find((x) => x.id === uid); if (!u) return; u.text = ($('#uTa', card).value || '').trim(); save(); Sfx.win(); toast('Uspomena sačuvana.'); closeSheet(); say('Usput zabeleženo.', 3000); }
  function zoneName(d) { const z = R.zoneAtFrac(d / R.LEN); return ({ lj: 'Ljubljana', si: 'Slovenija', hr: 'Hrvatska', zg: 'Zagreb', back: 'Povratak' })[z] || ''; }
  $('#fab').addEventListener('click', () => { Sfx.init(); openUsput(); });

  /* ---------- putna kutija ---------- */
  function openBox() { Sfx.init(); Sfx.ok(); openSheet('box', 'box', '<div class="grab"></div><button class="x" data-act="close" aria-label="Zatvori">✕</button><div class="kick">Putna kutija</div><h2 class="serif">Za vožnju</h2><div id="boxIn"></div>'); boxRender(); }
  function boxRender() {
    const tabs = [['bingo', '🎯 Bingo'], ['karte', '💬 Pitanja'], ['pesme', '🎵 Pesme']];
    const t = ui.tab; let html = '<div class="tabs">' + tabs.map((x) => '<button class="' + (t === x[0] ? 'on' : '') + '" data-act="tab" data-t="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
    if (t === 'bingo') html += bingoHTML(); else if (t === 'karte') html += cardsHTML(); else html += songsHTML();
    set('#boxIn', html);
  }
  function lineCells() { const s = new Set(); LINESIDX.forEach((l) => { if (l.every((i) => S.bingo[i])) l.forEach((i) => s.add(i)); }); return s; }
  function bingoHTML() {
    const lc = lineCells(), n = S.bingo.filter(Boolean).length;
    return '<p class="txt">Dodirni kad ugledaš stvar na putu. Svako polje +10, cela linija +40.</p><div class="bingo">' + window.BINGO.map((b, i) => '<button class="bg ' + (S.bingo[i] ? 'on' : '') + ' ' + (lc.has(i) ? 'line' : '') + '" data-act="bingo" data-i="' + i + '"><b>' + b[0] + '</b>' + esc(b[1]) + '</button>').join('') + '</div>' +
      '<div class="bstat"><div><b>' + n + '/16</b>polja</div><div><b>' + bingoLines() + '</b>linija</div><div><b>' + (n * 10 + bingoLines() * 40) + '</b>bodova</div></div>';
  }
  function bingoTap(i) {
    const before = bingoLines(); S.bingo[i] = S.bingo[i] ? 0 : 1; if (S.bingo[i]) Sfx.pop(); const after = bingoLines(); save();
    if (after > before) { Sfx.fan(); banner('Putni bingo', 'BINGO!', '+40 bodova'); say(LINES.bingo, 4000); }
    boxRender(); hud();
  }
  function cardsHTML() {
    const cur = S.cards[S.cards.length - 1], pending = cur && !cur.done && !cur.skip, doneN = S.cards.filter((c) => c.done).length;
    let h = '<p class="txt">Izvuci pitanje i odgovorite oboje. Svaka odgovorena karta +15.</p>';
    if (pending) {
      h += '<div class="qcard flip"><small>Pitanje ' + (S.cards.length) + ' od ' + window.CARDS.length + '</small><p>' + esc(window.CARDS[cur.i]) + '</p></div>' +
        '<div class="field"><label>Odgovor (nije obavezno)</label><textarea id="qAns" placeholder="Šta ste odgovorili?">' + esc(cur.ans || '') + '</textarea></div>' +
        '<div class="addrow"><button class="btn2 ghost" data-act="qskip">Preskoči</button><button class="btn2" data-act="qdone">✓ Odgovorile smo</button></div>';
    } else h += '<button class="bigbtn dark" data-act="draw">🃏 Izvuci kartu</button>';
    const past = S.cards.filter((c) => c.done);
    if (past.length) h += '<div class="sec"><b>Odgovoreno</b><small>' + doneN + '</small></div><div class="hist">' + past.slice().reverse().map((c) => '<div class="h"><i>' + hm(c.ts) + '</i> ' + esc(window.CARDS[c.i]) + (c.ans ? '<br><b>' + esc(c.ans) + '</b>' : '') + '</div>').join('') + '</div>';
    return h;
  }
  function drawQ() {
    const used = new Set(S.cards.map((c) => c.i)), left = window.CARDS.map((_, i) => i).filter((i) => !used.has(i));
    if (!left.length) { toast('Sva pitanja su iskorišćena.'); return; }
    S.cards.push({ i: pick(left), ts: Date.now(), done: 0, skip: 0, ans: '' }); save(); Sfx.pop(); boxRender();
  }
  function qDone() { const c = S.cards[S.cards.length - 1]; if (!c) return; const ta = $('#qAns', card); if (ta) c.ans = ta.value.trim(); c.done = 1; save(); Sfx.win(); toast('+15 bodova'); boxRender(); hud(); }
  function qSkip() { const c = S.cards[S.cards.length - 1]; if (!c) return; c.skip = 1; S.cards.pop(); save(); drawQ(); }
  function songsHTML() {
    const f = (k, l, ph) => '<div class="field"><label>' + l + '</label><input type="text" data-song="' + k + '" maxlength="80" placeholder="' + ph + '" value="' + esc(S.songs[k] || '') + '"></div>';
    return '<p class="txt">Soundtrack dana. Ide u knjigu uspomena.</p>' + f('go', '🚗 Pesma za put do Zagreba', 'Izvođač – pesma') + f('day', '🎨 Pesma dana', 'Izvođač – pesma') + f('back', '🏠 Pesma za povratak', 'Izvođač – pesma') + f('fun', '😂 Najsmešnija pesma koja nam je došla', 'Izvođač – pesma');
  }

  /* ---------- dnevnik ---------- */
  function openLog() {
    Sfx.init(); Sfx.ok();
    let h = '<div class="grab"></div><button class="x" data-act="close" aria-label="Zatvori">✕</button><div class="kick">Dnevnik misije</div><h2 class="serif">Dan do sada</h2>';
    STOPS.forEach((s) => {
      const ph = photosOf(s.id), nt = S.notes[s.id] || [], ci = S.checkin[s.id];
      h += '<button class="tl-item ' + (S.done[s.id] ? 'done' : '') + '" data-act="opstop" data-id="' + s.id + '"><span class="e">' + s.emoji + '</span><span class="t"><b>' + esc(s.title) + '</b><small>' + (ci ? '✔ ' + hm(ci) + ' · ' : '') + (S.done[s.id] ? 'završeno · ' : '') + ph.length + ' 📷 · ' + nt.length + ' ✍️</small>' +
        (ph.length ? '<span class="mini">' + ph.slice(0, 4).map((p) => '<img src="' + thumbURL(p) + '" alt="">').join('') + '</span>' : '') + (nt.length ? '<span class="q">„' + esc(nt[0].text.slice(0, 90)) + (nt[0].text.length > 90 ? '…' : '') + '“</span>' : '') + '</span></button>';
    });
    const us = usputFull();
    if (us.length) { h += '<div class="sec"><b>Usput</b></div>'; us.forEach((u) => { const ph = photosOf('u:' + u.id); h += '<button class="tl-item" data-act="opusput" data-id="' + u.id + '"><span class="e">🛣️</span><span class="t"><b>' + hm(u.ts) + ' · ' + esc(zoneName(u.d)) + '</b><small>' + ph.length + ' 📷</small>' + (ph.length ? '<span class="mini">' + ph.slice(0, 4).map((p) => '<img src="' + thumbURL(p) + '" alt="">').join('') + '</span>' : '') + (u.text ? '<span class="q">„' + esc(u.text.slice(0, 90)) + '“</span>' : '') + '</span></button>'; }); }
    h += '<button class="bigbtn" data-act="openbook">📖 Knjiga uspomena (pregled)</button>';
    openSheet('log', 'log', h);
  }

  /* ---------- štab ---------- */
  const BADGES = [
    ['📸', 'Fotograf', () => photoTotal() >= 5], ['🎞️', 'Režiser', () => photoTotal() >= 15], ['✍️', 'Hroničar', () => Object.values(S.notes).reduce((a, b) => a + b.length, 0) >= 5],
    ['🎯', 'Bingo majstor', () => bingoLines() >= 1], ['🍪', 'Skupljač mrvica', () => S.pick.length >= 15], ['🛂', 'Prelaz granice', () => !!S.border],
    ['🍽️', 'Umetnik', () => !!S.done.tanjir], ['💬', 'Razgovorne', () => S.cards.filter((c) => c.done).length >= 5], ['🛣️', 'Usputni', () => usputFull().length >= 3],
    ['🥐', 'Pekarski ekspert', () => (S.tally.peciva || 0) >= 2], ['🎵', 'DJ puta', () => !!(S.songs.go || S.songs.day || S.songs.back)], ['💇‍♀️', 'Kovrdže', () => !!S.done.nadja], ['🔌', 'Pit-stop', () => !!S.done.peciva], ['🏛️', 'Turista', () => ['trg', 'dolac', 'gornji', 'lotrscak'].every((id) => S.done[id])], ['🏁', 'Kompletan dan', () => !nextStop()]
  ];
  function openHQ() {
    Sfx.init(); Sfx.ok(); const p = points(), lv = level(p), pct = lv.to ? Math.round((p - lv.from) / (lv.to - lv.from) * 100) : 100;
    const earned = BADGES.filter((b) => b[2]()).length;
    openSheet('hq', 'hq', '<div class="grab"></div><button class="x" data-act="close" aria-label="Zatvori">✕</button><div class="kick">Štab</div><h2 class="serif">Agentkinja Nađa</h2>' +
      '<div class="lvl"><div class="n">' + esc(lv.name) + '</div><div class="p">' + p + ' bodova' + (lv.to ? ' · još ' + (lv.to - p) + ' do sledećeg nivoa' : ' · najviši nivo') + '</div><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="hq-stat"><div><b>' + doneCount() + '/' + STOPS.length + '</b>stanica</div><div><b>' + photoTotal() + '</b>fotki</div><div><b>' + Object.values(S.notes).reduce((a, b) => a + b.length, 0) + '</b>beleški</div></div>' +
      '<div class="sec"><b>Značke</b><small>' + earned + '/' + BADGES.length + '</small></div><div class="badges">' + BADGES.map((b) => '<div class="bd ' + (b[2]() ? 'on' : '') + '"><b>' + b[0] + '</b>' + b[1] + '</div>').join('') + '</div>' +
      (S.finished ? '<button class="bigbtn" data-act="openbook">📖 Knjiga uspomena</button>' : '<button class="bigbtn" data-act="finishmission">📜 Zaključi misiju i napravi knjigu</button>') +
      '<p class="tiny">Sve je sačuvano na ovom telefonu. Možeš da zatvoriš stranicu i vratiš se kasnije.</p>');
  }

  /* ---------- finale i knjiga ---------- */
  const outro = $('#outro');
  function finishMission() {
    Sfx.init(); closeSheet(); if (!S.finished) { S.finished = Date.now(); save(); }
    outro.classList.add('on'); outro.setAttribute('aria-hidden', 'false'); Sfx.fan(); refreshAction();
    const p = points(); $('#outroLine').textContent = 'Poslednja stranica zatvorena. ' + doneCount() + ' stanica, ' + photoTotal() + ' fotki, ' + p + ' bodova. Knjiga uspomena je spremna.';
  }
  $('#outroBack').onclick = () => { outro.classList.remove('on'); outro.setAttribute('aria-hidden', 'true'); refreshAction(); };
  $('#outroBook').onclick = () => { outro.classList.remove('on'); outro.setAttribute('aria-hidden', 'true'); openBook(); };

  const book = $('#book'); let pagesCache = null, pagesRev = -1, bookBusy = false;
  async function openBook() {
    Sfx.init(); closeSheet(); book.classList.add('on'); book.setAttribute('aria-hidden', 'false'); refreshAction();
    if (pagesCache && pagesRev === S.rev) { $('#bkLoad').classList.add('off'); return; }
    await bookBuild();
  }
  async function bookBuild() {
    if (bookBusy) return; bookBusy = true; $('#bkLoad').classList.remove('off'); $('#bkProg').style.width = '2%'; $('#bkMsg').textContent = 'Slažem stranice…';
    try {
      const pages = await Report.generate({ S, PH, STOPS, C, points: points(), level: level(points()), bingoLines: bingoLines(), usput: usputFull(), photosOf, getFull: DB.getFull, zoneName, BINGO: window.BINGO, CARDS: window.CARDS, hm, badges: BADGES.filter((b) => b[2]()).map((b) => b[0] + ' ' + b[1]) },
        (i, n, msg) => { $('#bkProg').style.width = Math.round((i / n) * 100) + '%'; if (msg) $('#bkMsg').textContent = msg; });
      if (pagesCache) pagesCache.forEach((p) => URL.revokeObjectURL(p.url));
      pagesCache = pages.map((p) => ({ title: p.title, blob: p.blob, url: URL.createObjectURL(p.blob) })); pagesRev = S.rev; bookRender();
    } catch (err) { console.error(err); $('#bkMsg').textContent = 'Nešto je pošlo naopako. Probaj ponovo.'; toast('Greška pri pravljenju knjige.'); bookBusy = false; return; }
    bookBusy = false; $('#bkProg').style.width = '100%'; setTimeout(() => $('#bkLoad').classList.add('off'), 250);
  }
  function bookRender() {
    if (!pagesCache) return; const el = $('#bkPages'); el.innerHTML = pagesCache.map((p, i) => '<div class="bk-pg"><img src="' + p.url + '" alt="' + esc(p.title) + '"></div>').join('');
    $('#bkDots').innerHTML = pagesCache.map((p, i) => '<i class="' + (i ? '' : 'on') + '"></i>').join(''); $('#bkSub').textContent = pagesCache.length + ' stranica · dodirni i drži sliku da je sačuvaš'; el.scrollLeft = 0;
  }
  $('#bkPages').addEventListener('scroll', () => { const el = $('#bkPages'), kids = el.children; let best = 0, bd = 1e9; for (let i = 0; i < kids.length; i++) { const r = kids[i].getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (d < bd) { bd = d; best = i; } } Array.from($('#bkDots').children).forEach((d, i) => d.classList.toggle('on', i === best)); });
  $('#bkClose').onclick = () => { book.classList.remove('on'); book.setAttribute('aria-hidden', 'true'); refreshAction(); };
  function files() { return pagesCache.map((p, i) => new File([p.blob], 'Operacija-Nadja-II-' + pad(i + 1) + '.jpg', { type: 'image/jpeg' })); }
  $('#bkShare').onclick = async () => {
    if (!pagesCache) return; const fl = files();
    try { if (navigator.canShare && navigator.canShare({ files: fl })) { await navigator.share({ files: fl, title: C.title + ' · ' + C.subtitle }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    toast('Deljenje nije dostupno. Dodirni i drži sliku, ili koristi Sačuvaj.');
  };
  $('#bkSave').onclick = () => { if (!pagesCache) return; pagesCache.forEach((p, i) => { setTimeout(() => { const a = document.createElement('a'); a.href = p.url; a.download = 'Operacija-Nadja-II-' + pad(i + 1) + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); }, i * 350); }); toast('Čuvam ' + pagesCache.length + ' stranica…'); };

  /* ---------- dugmad ---------- */
  $('#btnBox').onclick = openBox; $('#btnBook').onclick = openLog; $('#btnHQ').onclick = openHQ; $('#stPts').onclick = openHQ; $('#stDone').onclick = openLog; $('#stPh').onclick = openLog;
  $('#btnSnd').onclick = () => { S.mute = S.mute ? 0 : 1; Sfx.init(); save(); hud(); };

  /* ---------- intro ---------- */
  let started = false;
  const intro = $('#intro'), iDino = $('#introDino').getContext('2d'), iSn = $('#introSnow').getContext('2d'), oDino = $('#outroDino').getContext('2d'), oSn = $('#outroSnow').getContext('2d');
  let introStep = 0;
  function introScreens(t) {
    [[iDino, 440, 240, 'introDino'], [oDino, 440, 260, 'outroDino']].forEach((x) => {
      const c = x[0]; c.clearRect(0, 0, x[1], x[2]); A.drawDino(c, 160, x[2] - 40, 1, 0, t, { scale: 3.1, flower: false });
      R.drawCar(c, 330, x[2] - 36, -1, t, { scale: 1.5 });
    });
    [[iSn, $('#introSnow')], [oSn, $('#outroSnow')]].forEach((x) => { const cv = x[1]; if (cv.width !== cv.clientWidth) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; } x[0].clearRect(0, 0, cv.width, cv.height); snow(x[0], cv.width, cv.height, t, '#fff', .8); });
  }
  function introLoop() { if (!intro.classList.contains('on') && !outro.classList.contains('on')) return; introScreens(T); requestAnimationFrame(introLoop); }
  function showIntro() {
    $('#introDate').textContent = C.date; $('#introCar').textContent = '🚗 ' + C.car; $('#introLine').textContent = LINES.intro[0]; intro.classList.add('on'); introLoop();
    $('#introNext').onclick = () => { Sfx.init(); Sfx.ok(); introStep++; if (introStep < LINES.intro.length) { $('#introLine').textContent = LINES.intro[introStep]; if (introStep === LINES.intro.length - 1) $('#introNext').textContent = 'Počni misiju 🚗'; } else startGame(true); };
  }
  function startGame(fresh) {
    started = true; if (!S.started) { S.started = Date.now(); save(); }
    intro.classList.remove('on'); $('#hud').hidden = false; $('#fab').hidden = false; hud(); cam.y = carP().y; car.zone = R.zoneAtFrac(car.d / R.LEN);
    say(fresh ? LINES.controls : 'Nastavljamo gde smo stali.', 6000);
  }

  /* ---------- tišina i dino ---------- */
  setInterval(() => { if (!started || ui.sheet || ui.driving || overlayOpen()) return; if (performance.now() - lastAct > 50000) say(pick(LINES.idle), 4600); }, 8000);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (vw$.el.classList.contains('on')) closeViewer(); else closeSheet(); } });

  /* ---------- start ---------- */
  async function boot() {
    try { await DB.open(); PH = await DB.all(); } catch (e) { PH = []; }
    lastLevel = level(points()).i;
    try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
    try { await Promise.race([Promise.all([document.fonts.load('800 12px Nunito'), document.fonts.load('italic 700 20px Gelasio'), document.fonts.load('700 12px Nunito')]), new Promise((r) => setTimeout(r, 1500))]); } catch (e) { }
    WS = Math.min(2, dpr >= 2 ? 2 : 1.5); try { world = R.build(WS); } catch (e) { world = R.build(1); WS = 1; }
    requestAnimationFrame(frame); $('#boot').classList.add('off');
    if (S.started) startGame(false); else showIntro();
    window.__G = { S, car, R, driveTo, openStop, openBox, openLog, openHQ, openUsput, openBook, finishMission, points, photosOf, get PH() { return PH; }, ui, cam, goStop, level, say };
  }
  boot();
})();
