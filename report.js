/* ============================================================
   REPORT · knjiga uspomena kao niz stranica 1080 x 1440 (JPEG)
   ============================================================ */
(function () {
  const A = window.Art, R = window.Route, TAU = Math.PI * 2;
  const PW = 1080, PH_ = 1440;
  const FOREST = '#1f3a2f', CREAM = '#f5ecd7', PAPER = '#fbf6e8', MUSTARD = '#f0c878', RUST = '#a8472b', LEAF = '#2f7a5d';
  const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const SERIF = 'Gelasio, Georgia, serif', SANS = 'Nunito, system-ui, sans-serif';
  const rr = A.rr, ell = A.ell;
  let noise = null;

  function mkNoise() {
    if (noise) return noise; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); const r = A.rng(77);
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < .5 ? 'rgba(120,100,60,.05)' : 'rgba(255,255,255,.35)'; c.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
    noise = cv; return cv;
  }
  function newPage() { const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH_; return { cv, c: cv.getContext('2d') }; }
  function wrap(c, text, maxW) {
    const out = [];
    String(text).split('\n').forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean); let line = '';
      if (!words.length) { out.push(''); return; }
      words.forEach((w) => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
      out.push(line);
    });
    return out;
  }
  // upiši tekst u kutiju; smanjuje font dok ne stane; vraća broj iscrtanih redova
  function fitText(c, text, x, y, w, h, maxPx, minPx, font, color, lhk) {
    let px = maxPx, lines;
    for (; px >= minPx; px -= 2) { c.font = font(px); lines = wrap(c, text, w); if (lines.length * px * (lhk || 1.32) <= h) break; }
    c.font = font(px); lines = wrap(c, text, w); const lh = px * (lhk || 1.32), maxL = Math.max(1, Math.floor(h / lh));
    if (lines.length > maxL) { lines = lines.slice(0, maxL); let l = lines[maxL - 1]; while (l.length && c.measureText(l + '…').width > w) l = l.slice(0, -1); lines[maxL - 1] = l + '…'; }
    c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'top'; lines.forEach((l, i) => c.fillText(l, x, y + i * lh));
    return { lines: lines.length, h: lines.length * lh, px };
  }
  function fitLine(c, text, maxW, maxPx, minPx, font) { let px = maxPx; for (; px > minPx; px -= 2) { c.font = font(px); if (c.measureText(text).width <= maxW) break; } c.font = font(px); return px; }
  const serif = (px) => 'italic 700 ' + px + 'px ' + SERIF, sans = (px) => '700 ' + px + 'px ' + SANS, sans8 = (px) => '800 ' + px + 'px ' + SANS;
  function emoji(c, e, x, y, px) { c.font = px + 'px ' + EMO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(e, x, y + px * .06); }
  function cover(c, img, x, y, w, h) {
    const iw = img.width, ih = img.height, s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
    c.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  }
  function tape(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = 'rgba(240,200,120,.78)'; c.fillRect(-46, -15, 92, 30); c.strokeStyle = 'rgba(168,71,43,.25)'; c.lineWidth = 1.5; c.strokeRect(-46, -15, 92, 30); c.restore(); }
  // polaroid: x,y,w,h = okvir (centar), img = ImageBitmap/Canvas, cap = natpis
  function polaroid(c, img, x, y, w, h, rot, cap) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.shadowColor = 'rgba(30,50,40,.35)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = '#fff'; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent';
    const m = Math.max(14, w * .04), bot = cap ? Math.max(58, h * .12) : m;
    c.save(); c.beginPath(); c.rect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - m - bot); c.clip();
    if (img) cover(c, img, -w / 2 + m, -h / 2 + m, w - 2 * m, h - m - bot); else { c.fillStyle = '#e4ddc8'; c.fillRect(-w / 2, -h / 2, w, h); }
    c.restore();
    if (cap) { c.fillStyle = FOREST; c.textAlign = 'center'; c.textBaseline = 'middle'; const px = fitLine(c, cap, w - 2 * m - 10, 32, 18, serif); c.fillText(cap, 0, h / 2 - bot / 2 + 2); }
    tape(c, 0, -h / 2 + 2, -rot * .6);
    c.restore();
  }
  function pageBase(c, n, title) {
    c.fillStyle = CREAM; c.fillRect(0, 0, PW, PH_);
    rr(c, 30, 30, PW - 60, PH_ - 60, 40, PAPER, 'rgba(31,58,47,.28)', 3);
    c.save(); rr(c, 30, 30, PW - 60, PH_ - 60, 40); c.clip(); c.fillStyle = c.createPattern(mkNoise(), 'repeat'); c.fillRect(0, 0, PW, PH_); c.restore();
    c.fillStyle = 'rgba(31,58,47,.6)'; c.font = '800 22px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('OPERACIJA NAĐA II · ZAGREBAČKA MISIJA', 76, PH_ - 62);
    c.textAlign = 'right'; c.fillText(String(n), PW - 76, PH_ - 62);
  }
  function dots(c, x, y, w) { c.fillStyle = 'rgba(31,58,47,.28)'; for (let i = 0; i < w; i += 16) { c.beginPath(); c.arc(x + i, y, 2.4, 0, TAU); c.fill(); } }
  function chip(c, text, x, y, bg, fg, px) {
    c.font = '800 ' + (px || 26) + 'px ' + SANS; const w = c.measureText(text).width + 36, h = (px || 26) + 22;
    rr(c, x, y, w, h, h / 2, bg, FOREST, 2.5); c.fillStyle = fg; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, x + 18, y + h / 2 + 1); return w;
  }
  function snowDots(c, w, h, seed) { const r = A.rng(seed); c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 130; i++) { c.beginPath(); c.arc(r() * w, r() * h, 1.5 + r() * 3.5, 0, TAU); c.fill(); } }

  async function loadImg(ctx, m) {
    try { const b = await ctx.getFull(m.id); if (b) return await createImageBitmap(b); } catch (e) { }
    try { return await createImageBitmap(m.thumb); } catch (e) { return null; }
  }

  /* ---------- stranice ---------- */
  async function pCover(X) {
    const p = newPage(), c = p.c, C = X.C;
    c.fillStyle = FOREST; c.fillRect(0, 0, PW, PH_); snowDots(c, PW, PH_, 5);
    rr(c, 40, 40, PW - 80, PH_ - 80, 44, null, MUSTARD, 4);
    c.fillStyle = MUSTARD; c.font = '800 28px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('KNJIGA USPOMENA · BR. 2', PW / 2, 128);
    c.fillStyle = CREAM; fitLine(c, 'Operacija Nađa II', 900, 116, 60, serif); c.fillText('Operacija Nađa II', PW / 2, 258);
    c.fillStyle = MUSTARD; c.font = serif(62); c.fillText(C.subtitle, PW / 2, 336);
    // fotka ili ilustracija
    const all = X.PH.slice().sort((a, b) => a.ts - b.ts); const cm = (X.S.cover && all.find((m) => m.id === X.S.cover)) || all[0];
    if (cm) { const img = await loadImg(X, cm); polaroid(c, img, PW / 2, 790, 700, 740, -.025, cm.caption || null); if (img && img.close) img.close(); }
    else {
      rr(c, 150, 480, 780, 620, 30, 'rgba(245,236,215,.1)', 'rgba(240,200,120,.5)', 3);
      c.strokeStyle = '#4b5b62'; c.lineWidth = 120; c.lineCap = 'round'; c.beginPath(); c.moveTo(80, 1030); c.quadraticCurveTo(540, 900, 1000, 1030); c.stroke(); c.setLineDash([36, 40]); c.strokeStyle = CREAM; c.lineWidth = 6; c.stroke(); c.setLineDash([]);
      R.drawCar(c, 660, 960, 1, 0, { scale: 5.2 }); A.drawDino(c, 330, 820, 1, 0, 0, { scale: 4.6 });
    }
    c.fillStyle = CREAM; c.textAlign = 'center'; c.font = '800 34px ' + SANS; c.fillText(C.dateLong, PW / 2, 1210);
    c.font = '700 30px ' + SANS; c.fillStyle = MUSTARD; c.fillText(C.names.n + ' & ' + C.names.d + '  ·  ' + C.car, PW / 2, 1262);
    // značke
    const st = X.STOPS.filter((s) => X.S.done[s.id]); const startX = PW / 2 - (st.length - 1) * 38; st.forEach((s, i) => emoji(c, s.sticker[0], startX + i * 76, 1336, 46));
    return { cv: p.cv, title: 'Naslovnica' };
  }

  function tile(c, x, y, w, h, big, small, bg) { rr(c, x, y, w, h, 26, bg || '#fff', FOREST, 3); c.fillStyle = RUST; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = serif(66); c.fillText(big, x + w / 2, y + h / 2 + 12); c.fillStyle = FOREST; c.font = '800 24px ' + SANS; c.fillText(small, x + w / 2, y + h / 2 + 52); }
  async function pStats(X, n) {
    const p = newPage(), c = p.c; pageBase(c, n);
    c.fillStyle = RUST; c.font = '800 26px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('PREGLED', 80, 130);
    c.fillStyle = FOREST; c.font = serif(88); c.fillText('Dan u brojkama', 80, 220);
    const notes = Object.values(X.S.notes).reduce((a, b) => a + b.length, 0), done = X.STOPS.filter((s) => X.S.done[s.id]).length;
    const tl = (id) => X.S.tally[id] || 0, pastry = tl('peciva') + tl('tanjir');
    const T = [[done + '/' + X.STOPS.length, 'stanica'], [String(X.PH.length), 'fotki'], [String(notes), 'beleški'], [String(X.C.km), 'kilometara'], [String(X.points), 'bodova'], [String(pastry), 'peciva i keksića']];
    T.forEach((t, i) => tile(c, 80 + (i % 3) * 313, 270 + Math.floor(i / 3) * 190, 290, 166, t[0], t[1], i === 4 ? '#fff3d0' : '#fff'));
    c.fillStyle = FOREST; c.font = '800 26px ' + SANS; c.textAlign = 'left'; c.fillText('NIVO: ' + X.level.name.toUpperCase(), 80, 700);
    c.fillStyle = RUST; c.font = '800 26px ' + SANS; c.fillText('PUTANJA DANA', 80, 760);
    // vremenska linija
    const y0 = 800, step = Math.min(70, 440 / Math.max(1, X.STOPS.length - 1)), rr0 = Math.min(30, step * .46), fs = Math.max(24, Math.round(38 * step / 70)); dots(c, 118, y0 + 20, 0);
    c.strokeStyle = 'rgba(31,58,47,.3)'; c.lineWidth = 4; c.setLineDash([2, 12]); c.lineCap = 'round'; c.beginPath(); c.moveTo(118, y0 + 20); c.lineTo(118, y0 + step * (X.STOPS.length - 1) + 20); c.stroke(); c.setLineDash([]);
    X.STOPS.forEach((s, i) => {
      const y = y0 + i * step + 20, d = X.S.done[s.id], ci = X.S.checkin[s.id];
      ell(c, 118, y, rr0, rr0, d ? MUSTARD : '#fff', FOREST, 3); emoji(c, s.emoji, 118, y, rr0);
      c.fillStyle = FOREST; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = serif(fs); c.fillText(s.title, 176, y - 2);
      c.font = '800 ' + Math.min(24, fs) + 'px ' + SANS; c.fillStyle = d || ci ? LEAF : 'rgba(31,58,47,.5)'; c.textAlign = 'right'; c.fillText(ci ? '✔ ' + X.hm(ci) : s.time, PW - 80, y);
    });
    if (X.S.border) { c.fillStyle = FOREST; c.font = '700 26px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('🛂 Prelaz granice: ' + X.hm(X.S.border), 80, 1296); }
    X.badges.forEach((b, i) => emoji(c, b.split(' ')[0], 100 + i * 66, 1336, 40));
    return { cv: p.cv, title: 'Dan u brojkama' };
  }

  async function pStop(X, s, idx, n) {
    const p = newPage(), c = p.c; pageBase(c, n);
    const ph = X.photosOf(s.id), notes = X.S.notes[s.id] || [], ci = X.S.checkin[s.id], dn = X.S.done[s.id], mood = X.S.mood[s.id] || {}, mis = (X.S.mis[s.id] || []).filter(Boolean).length;
    // zaglavlje
    ell(c, 150, 150, 70, 70, MUSTARD, FOREST, 4); emoji(c, s.emoji, 150, 150, 76);
    c.fillStyle = RUST; c.font = '800 24px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('STANICA ' + (idx + 1) + ' OD ' + X.STOPS.length, 246, 112);
    c.fillStyle = FOREST; fitLine(c, s.title, 640, 76, 40, serif); c.fillText(s.title, 246, 178);
    c.font = '800 26px ' + SANS; c.fillStyle = ci ? LEAF : 'rgba(31,58,47,.55)'; c.fillText(ci ? '✔ Prijavljeno u ' + X.hm(ci) : 'Planirano: ' + s.time, 246, 222);
    // fotke
    const box = { x: 60, y: 270, w: 960, h: 700 }, shown = ph.slice(0, 4), imgs = [];
    for (const m of shown) imgs.push(await loadImg(X, m));
    const cap = (i) => shown[i] && shown[i].caption;
    if (!shown.length) {
      rr(c, 100, 300, 880, 640, 30, 'rgba(240,200,120,.18)', 'rgba(31,58,47,.35)', 3); c.setLineDash([16, 14]); c.stroke(); c.setLineDash([]);
      emoji(c, s.emoji, 540, 540, 190); c.fillStyle = 'rgba(31,58,47,.6)'; c.font = serif(40); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('Ovde nema fotki.', 540, 740); c.fillText('Neka priča nosi stranicu.', 540, 796);
    } else if (shown.length === 1) polaroid(c, imgs[0], 540, 620, 760, 660, -.018, cap(0));
    else if (shown.length === 2) { polaroid(c, imgs[0], 310, 600, 470, 620, -.04, cap(0)); polaroid(c, imgs[1], 770, 650, 470, 620, .035, cap(1)); }
    else if (shown.length === 3) { polaroid(c, imgs[0], 330, 620, 560, 680, -.03, cap(0)); polaroid(c, imgs[1], 780, 470, 420, 400, .04, cap(1)); polaroid(c, imgs[2], 760, 800, 420, 400, -.025, cap(2)); }
    else { [[310, 450, -.03], [770, 470, .035], [320, 810, .03], [760, 800, -.03]].forEach((q, i) => polaroid(c, imgs[i], q[0], q[1], 440, 340, q[2], cap(i))); }
    imgs.forEach((im) => im && im.close && im.close());
    if (ph.length > 4) { c.fillStyle = FOREST; c.font = '800 24px ' + SANS; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText('+' + (ph.length - 4) + ' fotki u galeriji', 1010, 1000); }
    if (dn) { c.save(); c.translate(860, 300); c.rotate(-.2); rr(c, -120, -34, 240, 68, 12, 'rgba(251,246,232,.9)', LEAF, 5); c.fillStyle = LEAF; c.font = '900 38px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ZAVRŠENO', 0, 2); c.restore(); }
    // beleške
    rr(c, 70, 1020, 940, 244, 26, '#fffdf4', 'rgba(31,58,47,.25)', 3);
    c.fillStyle = 'rgba(168,71,43,.5)'; c.fillRect(70, 1050, 10, 190);
    c.fillStyle = RUST; c.font = '800 22px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('BELEŠKE', 108, 1058);
    if (notes.length) {
      const txt = notes.map((nt) => '„' + nt.text.trim() + '“ (' + X.hm(nt.ts) + ')').join('\n');
      fitText(c, txt, 108, 1072, 876, 176, 34, 20, serif, FOREST, 1.28);
    } else { c.fillStyle = 'rgba(31,58,47,.5)'; c.font = serif(34); c.textBaseline = 'alphabetic'; c.fillText('Ovde ništa nije zapisano. I to je uspomena.', 108, 1140); }
    // raspoloženje, misije, značka
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = FOREST; c.font = '800 26px ' + SANS;
    let xx = 80; const yb = 1316;
    if (mood.n) { c.fillText(X.C.names.n, xx, yb); xx += c.measureText(X.C.names.n).width + 14; emoji(c, mood.n, xx + 20, yb, 40); xx += 70; c.font = '800 26px ' + SANS; c.fillStyle = FOREST; }
    if (mood.d) { c.textAlign = 'left'; c.fillText(X.C.names.d, xx, yb); xx += c.measureText(X.C.names.d).width + 14; emoji(c, mood.d, xx + 20, yb, 40); xx += 70; }
    c.font = '800 26px ' + SANS; c.fillStyle = FOREST; c.textAlign = 'right'; c.fillText('Misije ' + mis + '/' + s.missions.length + (s.tally && X.S.tally[s.id] ? '  ·  ' + s.tally[0] + ' ×' + X.S.tally[s.id] : ''), PW - 80, yb);
    return { cv: p.cv, title: s.title };
  }

  async function pBox(X, n) {
    const p = newPage(), c = p.c; pageBase(c, n);
    c.fillStyle = RUST; c.font = '800 26px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('PUTNA KUTIJA', 80, 130);
    c.fillStyle = FOREST; c.font = serif(88); c.fillText('Bingo i soundtrack', 80, 220);
    const g = 12, tw = 216, ox = (PW - (tw * 4 + g * 3)) / 2, oy = 262, th = 150; const lc = new Set();
    [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [3, 6, 9, 12]].forEach((l) => { if (l.every((i) => X.S.bingo[i])) l.forEach((i) => lc.add(i)); });
    X.BINGO.forEach((b, i) => {
      const x = ox + (i % 4) * (tw + g), y = oy + Math.floor(i / 4) * (th + g), on = X.S.bingo[i];
      rr(c, x, y, tw, th, 20, on ? (lc.has(i) ? MUSTARD : LEAF) : '#fff', FOREST, 3);
      emoji(c, b[0], x + tw / 2, y + 56, 54); c.fillStyle = on && !lc.has(i) ? '#fff' : FOREST; c.font = '800 22px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b[1], x + tw / 2, y + 114, tw - 14);
      if (on) { c.font = '800 28px ' + SANS; c.textAlign = 'right'; c.fillText('✓', x + tw - 12, y + 26); }
    });
    const by = oy + 4 * (th + g) + 20;
    c.fillStyle = FOREST; c.font = '800 28px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(X.S.bingo.filter(Boolean).length + ' od 16 polja · ' + X.bingoLines + ' linija', 80, by + 20);
    // pesme
    const songs = [['🚗', 'Put do Zagreba', X.S.songs.go], ['🎨', 'Pesma dana', X.S.songs.day], ['🏠', 'Povratak', X.S.songs.back], ['😂', 'Najsmešnija', X.S.songs.fun]].filter((s) => s[2]);
    let y = by + 64; c.fillStyle = RUST; c.font = '800 24px ' + SANS; c.fillText('SOUNDTRACK', 80, y);
    y += 20;
    if (!songs.length) { c.fillStyle = 'rgba(31,58,47,.5)'; c.font = serif(32); c.fillText('Pesme nisu upisane.', 80, y + 40); y += 60; }
    songs.forEach((s) => { y += 52; emoji(c, s[0], 100, y - 10, 34); c.fillStyle = 'rgba(31,58,47,.6)'; c.font = '800 22px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s[1], 140, y - 18); c.fillStyle = FOREST; c.font = serif(34); c.fillText(s[2].slice(0, 56), 140, y + 14); y += 18; });
    // pitanja
    const q = X.S.cards.filter((k) => k.done && k.ans).slice(-1)[0] || X.S.cards.filter((k) => k.done).slice(-1)[0];
    if (q && y < 1230) { y += 40; c.fillStyle = RUST; c.font = '800 24px ' + SANS; c.fillText('JEDNO PITANJE', 80, y); fitText(c, X.CARDS[q.i] + (q.ans ? '\n→ ' + q.ans : ''), 80, y + 14, 920, Math.max(60, PH_ - 120 - y - 30), 32, 20, serif, FOREST, 1.25); }
    return { cv: p.cv, title: 'Putna kutija' };
  }

  async function pUsput(X, list, n, part, parts) {
    const p = newPage(), c = p.c; pageBase(c, n);
    c.fillStyle = RUST; c.font = '800 26px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('IZMEĐU STANICA' + (parts > 1 ? ' · ' + part + '/' + parts : ''), 80, 130);
    c.fillStyle = FOREST; c.font = serif(88); c.fillText('Usput', 80, 220);
    for (let i = 0; i < list.length; i++) {
      const u = list[i], y = 270 + i * 280, ph = X.photosOf('u:' + u.id);
      rr(c, 70, y, 940, 250, 26, '#fff', 'rgba(31,58,47,.25)', 3);
      let tx = 100;
      if (ph.length) { const im = await loadImg(X, ph[0]); polaroid(c, im, 240, y + 125, 250, 210, i % 2 ? .04 : -.04, null); if (im && im.close) im.close(); tx = 400; }
      c.fillStyle = RUST; c.font = '800 22px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(X.hm(u.ts) + ' · ' + X.zoneName(u.d).toUpperCase() + (ph.length > 1 ? ' · ' + ph.length + ' fotke' : ''), tx, y + 46);
      if (u.text) fitText(c, '„' + u.text + '“', tx, y + 64, 990 - tx - 30, 168, 34, 20, serif, FOREST, 1.28);
      else { c.fillStyle = 'rgba(31,58,47,.5)'; c.font = serif(32); c.fillText('Samo fotka.', tx, y + 110); }
    }
    return { cv: p.cv, title: 'Usput' };
  }

  async function pGallery(X, list, n, part, parts) {
    const p = newPage(), c = p.c; pageBase(c, n);
    c.fillStyle = RUST; c.font = '800 26px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('JOŠ USPOMENA' + (parts > 1 ? ' · ' + part + '/' + parts : ''), 80, 130);
    c.fillStyle = FOREST; c.font = serif(88); c.fillText('Galerija', 80, 220);
    const big = list.length <= 6, cols = big ? 2 : 3, cw = big ? 440 : 296, ch = big ? 380 : 250, g = big ? 40 : 26, ox = (PW - (cols * cw + (cols - 1) * g)) / 2, rowH = ch + (big ? 50 : 20);
    for (let i = 0; i < list.length; i++) {
      const im = await loadImg(X, list[i]), cx = ox + (i % cols) * (cw + g) + cw / 2, cy = 300 + Math.floor(i / cols) * rowH + ch / 2 + 20;
      polaroid(c, im, cx, cy, cw, ch, (i % 2 ? 1 : -1) * (.015 + (i % 3) * .01), list[i].caption || null); if (im && im.close) im.close();
    }
    return { cv: p.cv, title: 'Galerija' };
  }

  async function pFinale(X, n) {
    const p = newPage(), c = p.c, C = X.C;
    c.fillStyle = FOREST; c.fillRect(0, 0, PW, PH_); snowDots(c, PW, PH_, 11); rr(c, 40, 40, PW - 80, PH_ - 80, 44, null, MUSTARD, 4);
    c.fillStyle = MUSTARD; c.font = '800 28px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('KRAJ PUTA', PW / 2, 150);
    c.fillStyle = CREAM; c.font = serif(100); c.fillText('Početak uspomene', PW / 2, 270);
    // put + auto + dino
    c.strokeStyle = '#4b5b62'; c.lineWidth = 120; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 700); c.quadraticCurveTo(540, 600, 1020, 700); c.stroke(); c.setLineDash([36, 40]); c.strokeStyle = CREAM; c.lineWidth = 6; c.stroke(); c.setLineDash([]);
    R.drawCar(c, 600, 700, 1, 0, { scale: 5.6 }); A.drawDino(c, 250, 640, 1, 0, 0, { scale: 4.4 });
    c.fillStyle = CREAM; c.font = serif(48); c.textAlign = 'center';
    const lines = wrapLines(c, C.closing, 800); lines.forEach((l, i) => c.fillText(l, PW / 2, 900 + i * 64));
    c.fillStyle = MUSTARD; c.font = '800 30px ' + SANS; c.fillText(X.STOPS.filter((s) => X.S.done[s.id]).length + ' stanica · ' + X.PH.length + ' fotki · ' + X.points + ' bodova · ' + X.level.name, PW / 2, 1150);
    c.fillStyle = MUSTARD; c.font = serif(64); c.textAlign = 'center'; c.fillText('— Ankylosaurus', PW / 2, 1270);
    c.fillStyle = 'rgba(245,236,215,.8)'; c.font = '700 28px ' + SANS; c.textAlign = 'center'; c.fillText(C.dateLong, PW / 2, 1330);
    return { cv: p.cv, title: 'Kraj' };
  }
  function wrapLines(c, t, w) { return wrap(c, t, w); }

  function toBlob(cv) { return new Promise((res) => cv.toBlob((b) => res(b), 'image/jpeg', .9)); }

  async function generate(X, progress) {
    await Promise.all([document.fonts.load('italic 700 40px Gelasio'), document.fonts.load('800 24px Nunito'), document.fonts.load('700 24px Nunito')]).catch(() => { });
    const jobs = []; let n = 0;
    jobs.push(() => pCover(X)); jobs.push(() => pStats(X, 2));
    X.STOPS.forEach((s, i) => jobs.push(() => pStop(X, s, i, 3 + i)));
    const nb = 3 + X.STOPS.length; jobs.push(() => pBox(X, nb));
    let pg = nb + 1; const us = X.usput.slice().sort((a, b) => a.ts - b.ts);
    if (us.length) { const parts = Math.ceil(us.length / 4); for (let i = 0; i < parts; i++) { const pn = pg++; jobs.push(() => pUsput(X, us.slice(i * 4, i * 4 + 4), pn, i + 1, parts)); } }
    const extra = []; X.STOPS.forEach((s) => X.photosOf(s.id).slice(4).forEach((m) => extra.push(m))); us.forEach((u) => X.photosOf('u:' + u.id).slice(1).forEach((m) => extra.push(m)));
    if (extra.length) { const parts = Math.ceil(extra.length / 12); for (let i = 0; i < parts; i++) { const pn = pg++; jobs.push(() => pGallery(X, extra.slice(i * 12, i * 12 + 12), pn, i + 1, parts)); } }
    const last = pg++; jobs.push(() => pFinale(X, last));
    const out = [];
    for (let i = 0; i < jobs.length; i++) {
      progress && progress(i, jobs.length, 'Stranica ' + (i + 1) + ' od ' + jobs.length + '…');
      const r = await jobs[i](); const blob = await toBlob(r.cv); out.push({ blob, title: r.title }); r.cv.width = r.cv.height = 1;
      await new Promise((rs) => setTimeout(rs, 16));
    }
    progress && progress(jobs.length, jobs.length, 'Gotovo');
    return out;
  }

  window.Report = { generate, PW, PH: PH_ };
})();
