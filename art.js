/* ============================================================
   ART · raspored sveta, crtanje mape, sprajtovi
   Sve je nacrtano kodom (nema slika mape), pa je sajt lagan.
   ============================================================ */
(function () {
  const W = 1200, H = 2450, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(lerp(r, f, p)); g = Math.round(lerp(g, f, p)); b = Math.round(lerp(b, f, p));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- crtanje: pomoćne ---------- */
  function rrPath(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function rr(c, x, y, w, h, r, fill, stroke, lw) { rrPath(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } }
  function ell(c, x, y, rx, ry, fill, stroke, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } }
  function poly(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.lineJoin = 'round'; c.stroke(); } }
  function shadow(c, rx, ry, a) { ell(c, 0, 0, rx, ry, 'rgba(30,50,60,' + (a || .2) + ')'); }
  function snowBlob(c, x, y, w, h) { ell(c, x, y, w / 2, h / 2, '#fff'); ell(c, x + w * .15, y + h * .15, w / 2.6, h / 3, '#e6eff5'); }

  /* ---------- raspored ---------- */
  const COLX = [220, 600, 980];
  const ROWY = [1510, 1700, 2030, 2300];
  const STREET = [1538, 1728, 2058, 2328];
  const PROM = 1880;           // šetalište južno od reke
  const RIVER_Y = 1800, RIVER_HALF = 33;
  const BRIDGES = [410, 790];
  const HUB = { x: 600, y: 985, r: 98 };

  const SPEC = {
    jasna:     { x: 300, y: 500, w: 150, h: 108, style: 'cabin' },
    bled:      { x: 900, y: 500, w: 140, h: 96, style: 'boathouse' },
    trst:      { x: 330, y: 800, w: 190, h: 138, style: 'piazza' },
    miramare:  { x: 178, y: 1068, w: 160, h: 128, style: 'castle' },
    susi:      { x: 380, y: 1252, w: 142, h: 98, style: 'sushi' },
    hq:        { x: 700, y: 928, w: 116, h: 92, style: 'tent' },
    sajam:     { x: 880, y: 800, w: 240, h: 104, style: 'market' },
    keramika:  { x: 905, y: 1234, w: 152, h: 102, style: 'shop', wall: '#e0c2a0', roof: '#8a4b3a', awning: ['#c8553d', '#f6ecd6'] },
    pij:       { x: COLX[0], y: ROWY[0], w: 150, h: 104, style: 'shop', wall: '#f5d6e3', roof: '#b0587a', awning: ['#e98fb3', '#fff'] },
    narukvice: { x: COLX[1], y: ROWY[0], w: 150, h: 104, style: 'shop', wall: '#fbe8bb', roof: '#cf8a2e', awning: ['#f2c97d', '#fff'] },
    slagalica: { x: COLX[2], y: ROWY[0], w: 150, h: 104, style: 'shop', wall: '#cde3f4', roof: '#4a79a8', awning: ['#6aa3d6', '#fff'] },
    igra:      { x: COLX[0], y: ROWY[1], w: 150, h: 104, style: 'shop', wall: '#d9eed3', roof: '#4f8a4d', awning: ['#78b974', '#fff'] },
    drustvene: { x: COLX[1], y: ROWY[1], w: 150, h: 104, style: 'shop', wall: '#e6d4f3', roof: '#6c4fa0', awning: ['#9b7bd0', '#fff'] },
    lego:      { x: COLX[2], y: ROWY[1], w: 150, h: 104, style: 'shop', wall: '#fff0b0', roof: '#c23a2c', awning: ['#e5463a', '#fff'] },
    bouldering:{ x: COLX[0], y: ROWY[2], w: 162, h: 116, style: 'gym' },
    bioskop:   { x: COLX[1], y: ROWY[2], w: 196, h: 134, style: 'cinema' },
    woop:      { x: COLX[2], y: ROWY[2], w: 162, h: 108, style: 'woop' },
    arkada:    { x: COLX[0], y: ROWY[3], w: 152, h: 108, style: 'arcade' },
    escape:    { x: COLX[1], y: ROWY[3], w: 152, h: 112, style: 'escape' },
    kuglanje:  { x: COLX[2], y: ROWY[3], w: 172, h: 104, style: 'bowling' }
  };

  const ROWLABELS = [
    { y: ROWY[0] + 24, t: 'KREATIVNI SEKTOR' },
    { y: ROWY[1] + 24, t: 'SEKTOR ZA ŠTREBERE' },
    { y: ROWY[2] + 24, t: 'FILM I IZBOR OSNIVAČA' },
    { y: ROWY[3] + 24, t: 'SEKTOR ZA ZABAVU' }
  ];

  /* putevi (poliline) */
  const PATHS = [
    [[600, 985], [600, 860], [610, 700], [600, 600], [600, 548]],
    [[600, 548], [450, 534], [300, 516]],
    [[600, 548], [750, 534], [900, 516]],
    [[600, 985], [500, 990], [420, 950], [350, 868], [330, 818]],
    [[500, 990], [380, 1070], [260, 1092], [178, 1086]],
    [[470, 1000], [440, 1110], [405, 1200], [380, 1268]],
    [[600, 985], [720, 985], [800, 940], [868, 860], [880, 816]],
    [[720, 985], [800, 1064], [870, 1160], [905, 1250]],
    [[600, 985], [600, 1110], [570, 1225], [450, 1300], [412, 1380], [410, 1538]]
  ];
  // ljubljanske ulice
  STREET.forEach((y) => PATHS.push([[120, y], [1080, y]]));
  PATHS.push([[120, PROM], [1080, PROM]]);
  BRIDGES.forEach((bx) => { PATHS.push([[bx, STREET[0]], [bx, STREET[1]], [bx, PROM], [bx, STREET[2]], [bx, STREET[3]]]); });
  // krakovi do vrata
  Object.keys(SPEC).forEach((id) => { const s = SPEC[id]; if (s.y >= 1500) { const st = STREET[ROWY.indexOf(s.y)]; PATHS.push([[s.x, s.y + 14], [s.x, st]]); } });

  /* ---------- more (Trst) ---------- */
  function seaEdge(y) {
    let e = 190 + 14 * Math.sin(y * 0.021) + 8 * Math.sin(y * 0.047 + 1);
    e *= smooth(650, 770, y) * (1 - smooth(1240, 1345, y));
    // poluostrvo za Miramare
    const pen = smooth(985, 1010, y) * (1 - smooth(1100, 1130, y));
    e = lerp(e, 16, pen);
    return e;
  }

  /* ---------- kolajderi ---------- */
  const rects = [], circles = [], ellipses = [];
  function addRectCol(x0, y0, x1, y1) { rects.push({ x0, y0, x1, y1 }); }
  function riverY(x) { return RIVER_Y + 6 * Math.sin(x / 70); }

  Object.keys(SPEC).forEach((id) => { const s = SPEC[id]; addRectCol(s.x - s.w / 2 + 4, s.y - s.h + 14, s.x + s.w / 2 - 4, s.y - 2); });
  // planine na severu
  addRectCol(0, 0, W, 138);
  // jezera
  const LAKES = [{ x: 305, y: 262, rx: 178, ry: 96 }, { x: 900, y: 272, rx: 192, ry: 108 }];
  LAKES.forEach((l) => ellipses.push({ x: l.x, y: l.y, rx: l.rx - 6, ry: l.ry - 6 }));
  circles.push({ x: 905, y: 268, r: 0 }); // ostrvo je u jezeru
  // klizalište u Zagrebu
  const RINK = { x: 1010, y: 1030, rx: 108, ry: 66 };
  ellipses.push({ x: RINK.x, y: RINK.y, rx: RINK.rx - 4, ry: RINK.ry - 4 });
  // reka (sa mostovima)
  (function () {
    let x0 = 0;
    const gaps = BRIDGES.map((b) => [b - 40, b + 40]);
    gaps.forEach((g) => { addRectCol(x0, RIVER_Y - RIVER_HALF + 2, g[0], RIVER_Y + RIVER_HALF - 2); x0 = g[1]; });
    addRectCol(x0, RIVER_Y - RIVER_HALF + 2, W, RIVER_Y + RIVER_HALF - 2);
  })();
  function inSea(x, y) { return y > 640 && y < 1360 && x < seaEdge(y) - 4; }

  function hitShapes(px, py, r) {
    if (px < 24 || px > W - 24 || py < 24 || py > H - 24) return true;
    if (inSea(px, py)) return true;
    for (let i = 0; i < rects.length; i++) { const q = rects[i]; if (px > q.x0 - r && px < q.x1 + r && py > q.y0 - r && py < q.y1 + r) return true; }
    for (let i = 0; i < ellipses.length; i++) { const e = ellipses[i]; const dx = (px - e.x) / (e.rx + r), dy = (py - e.y) / (e.ry + r); if (dx * dx + dy * dy < 1) return true; }
    for (let i = 0; i < circles.length; i++) { const c = circles[i]; if (c.r > 0) { const dx = px - c.x, dy = py - c.y; if (dx * dx + dy * dy < (c.r + r) * (c.r + r)) return true; } }
    return false;
  }

  /* ---------- sprajtovi drveća ---------- */
  const SPR = 2;
  function mk(w, h, fn) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * SPR); cv.height = Math.ceil(h * SPR); const c = cv.getContext('2d'); c.scale(SPR, SPR); fn(c); return { cv, w, h }; }
  function pine(k, xmas) {
    const w = 46 * k, h = 78 * k;
    return mk(w, h, (c) => {
      c.translate(w / 2, h - 2);
      ell(c, 0, 0, 14 * k, 4.5 * k, 'rgba(30,50,60,.22)');
      rr(c, -3.5 * k, -14 * k, 7 * k, 14 * k, 2, '#6b4a33');
      const tiers = [[-12, 22, 28], [-32, 18, 24], [-52, 13, 20]];
      tiers.forEach((t, i) => {
        const by = t[0] * k, hw = t[1] * k, th = t[2] * k;
        poly(c, [[0, by - th], [hw, by], [-hw, by]], i % 2 ? '#2f6a4c' : '#3a7a57', '#25523b', 1);
        // sneg
        poly(c, [[0, by - th], [hw * .62, by - th * .38], [hw * .3, by - th * .5], [0, by - th * .3], [-hw * .3, by - th * .5], [-hw * .62, by - th * .38]], '#fff');
      });
      if (xmas) {
        const r = rng(7); const cols = ['#ff5a5a', '#ffd34d', '#6ad1ff', '#ff8be0', '#fff'];
        for (let i = 0; i < 16; i++) { const yy = -(10 + r() * 56) * k; const span = (24 - (-yy / k) * .3) * k * (1 - (-yy / k) / 78); ell(c, (r() - .5) * 2 * Math.max(span * .75, 5), yy, 1.8 * k, 1.8 * k, cols[i % 5]); }
        c.fillStyle = '#ffd34d'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 3 * k : 6.5 * k; c.lineTo(Math.cos(a) * rad, -74 * k + Math.sin(a) * rad); } c.closePath(); c.fill();
      }
    });
  }
  function bare(k) {
    const w = 60 * k, h = 76 * k;
    return mk(w, h, (c) => {
      c.translate(w / 2, h - 2); ell(c, 0, 0, 13 * k, 4 * k, 'rgba(30,50,60,.2)');
      c.lineCap = 'round'; c.strokeStyle = '#5a4636'; c.lineWidth = 6 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -34 * k); c.stroke();
      c.lineWidth = 3 * k; const br = [[-1, -30, -22, -50], [1, -28, 22, -52], [-1, -40, -10, -66], [1, -42, 12, -68], [0, -36, 0, -72]];
      br.forEach((b) => { c.beginPath(); c.moveTo(0, b[1] * k); c.quadraticCurveTo(b[2] * .4 * k, (b[1] + b[3]) / 2 * k, b[2] * k, b[3] * k); c.stroke(); });
      c.lineWidth = 1.8 * k; [[-14, -44, -22, -58], [14, -45, 24, -60], [-6, -56, -14, -72], [6, -58, 16, -74]].forEach((b) => { c.beginPath(); c.moveTo(b[0] * k, b[1] * k); c.lineTo(b[2] * k, b[3] * k); c.stroke(); });
      [[-22, -50, 8], [22, -52, 8], [-10, -66, 7], [12, -68, 7], [0, -72, 7], [0, -36, 9]].forEach((s) => ell(c, s[0] * k, s[1] * k - 2 * k, s[2] * k, 3.4 * k, '#fff'));
    });
  }
  function cypress(k) { const w = 30 * k, h = 76 * k; return mk(w, h, (c) => { c.translate(w / 2, h - 2); ell(c, 0, 0, 9 * k, 3 * k, 'rgba(30,50,60,.2)'); rr(c, -2 * k, -8 * k, 4 * k, 8 * k, 1, '#6b4a33'); ell(c, 0, -38 * k, 9.5 * k, 32 * k, '#2d5a3c'); ell(c, -2.5 * k, -42 * k, 4.5 * k, 24 * k, '#3d7451'); }); }
  function roundTree(k) { const w = 56 * k, h = 62 * k; return mk(w, h, (c) => { c.translate(w / 2, h - 2); ell(c, 0, 0, 14 * k, 4 * k, 'rgba(30,50,60,.2)'); rr(c, -3 * k, -22 * k, 6 * k, 22 * k, 2, '#6b4a33'); ell(c, 0, -38 * k, 22 * k, 19 * k, '#5f9150'); ell(c, -6 * k, -43 * k, 13 * k, 11 * k, '#78ab63'); ell(c, 8 * k, -34 * k, 10 * k, 8 * k, '#4e7d42'); }); }
  function snowman() { return mk(34, 52, (c) => { c.translate(17, 50); ell(c, 0, 0, 12, 4, 'rgba(30,50,60,.2)'); ell(c, 0, -10, 12, 11, '#fff', '#cfdde6', 1); ell(c, 0, -26, 9, 8.5, '#fff', '#cfdde6', 1); ell(c, 0, -39, 6.6, 6.4, '#fff', '#cfdde6', 1); poly(c, [[-5, -45], [5, -45], [4, -52], [-4, -52]], '#a8472b'); rr(c, -7, -46, 14, 2.5, 1, '#6b2f1c'); ell(c, -2.2, -40, 1, 1, '#222'); ell(c, 2.2, -40, 1, 1, '#222'); poly(c, [[0, -38], [6, -37], [0, -36]], '#f08a2a'); [[0, -28], [0, -22], [0, -16]].forEach((p) => ell(c, p[0], p[1], 1.2, 1.2, '#333')); c.strokeStyle = '#6b4a33'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, -26); c.lineTo(-18, -34); c.moveTo(8, -26); c.lineTo(18, -33); c.stroke(); rr(c, -9, -33, 18, 3.4, 1.5, '#c8553d'); }); }
  function rock(k) { return mk(30 * k, 20 * k, (c) => { c.translate(15 * k, 18 * k); ell(c, 0, 1, 12 * k, 3.5 * k, 'rgba(30,50,60,.2)'); ell(c, 0, -6 * k, 11 * k, 8 * k, '#8b99a3'); ell(c, -3 * k, -9 * k, 7 * k, 4.5 * k, '#fff'); }); }
  function bench() { return mk(46, 30, (c) => { c.translate(23, 28); ell(c, 0, 0, 20, 4, 'rgba(30,50,60,.2)'); rr(c, -19, -11, 38, 5, 2, '#8a5b3a'); rr(c, -19, -20, 38, 5, 2, '#9b6a44'); rr(c, -17, -9, 3, 9, 1, '#4a3a30'); rr(c, 14, -9, 3, 9, 1, '#4a3a30'); ell(c, 0, -22, 17, 2.4, '#fff'); }); }
  function lamp() { return mk(26, 62, (c) => { c.translate(13, 60); ell(c, 0, 0, 7, 2.5, 'rgba(30,50,60,.22)'); rr(c, -1.8, -48, 3.6, 48, 1.5, '#3a4a4f'); rr(c, -5, -56, 10, 10, 3, '#ffe9a8', '#3a4a4f', 1.4); ell(c, 0, -58, 6, 2.4, '#fff'); }); }

  const SPRITES = {};
  function buildSprites() {
    SPRITES.pineS = pine(.78); SPRITES.pineM = pine(1); SPRITES.pineL = pine(1.3);
    SPRITES.xmas = pine(1.25, true);
    SPRITES.bareS = bare(.85); SPRITES.bareM = bare(1.05);
    SPRITES.cyp = cypress(1); SPRITES.cypS = cypress(.8);
    SPRITES.round = roundTree(1); SPRITES.roundS = roundTree(.78);
    SPRITES.snowman = snowman(); SPRITES.rock = rock(1); SPRITES.bench = bench(); SPRITES.lamp = lamp();
  }

  /* ---------- razmeštaj drveća, kolačića, svetala ---------- */
  function distSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1]; const l2 = dx * dx + dy * dy || 1; let t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1); const x = a[0] + dx * t - px, y = a[1] + dy * t - py; return Math.sqrt(x * x + y * y); }
  function nearPath(x, y, d) { for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) if (distSeg(x, y, p[i], p[i + 1]) < d) return true; return false; }
  function nearBuilding(x, y, pad) { for (const id in SPEC) { const s = SPEC[id]; if (x > s.x - s.w / 2 - pad && x < s.x + s.w / 2 + pad && y > s.y - s.h - pad - 20 && y < s.y + pad + 14) return true; } return false; }
  function nearWater(x, y, pad) {
    for (const l of LAKES) { const dx = (x - l.x) / (l.rx + pad), dy = (y - l.y) / (l.ry + pad); if (dx * dx + dy * dy < 1) return true; }
    const dr = (x - RINK.x) / (RINK.rx + pad), dq = (y - RINK.y) / (RINK.ry + pad); if (dr * dr + dq * dq < 1) return true;
    if (y > RIVER_Y - RIVER_HALF - pad && y < RIVER_Y + RIVER_HALF + pad) return true;
    if (y > 640 && y < 1360 && x < seaEdge(y) + pad) return true;
    if (y < 150) return true;
    return false;
  }
  function zoneAt(x, y) {
    if (y < 640) return 'jezero';
    if (y >= 1330) return 'ljubljana';
    if (x < 530) return 'italija';
    if (x > 670) return 'zagreb';
    return 'hub';
  }

  const trees = [], decor = [], lights = [], cookies = [];
  function scatter() {
    const R = rng(20261205);
    const placed = [];
    function tooClose(x, y, d) { for (const p of placed) if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < d * d) return true; return false; }
    function tryTree(x, y, kind, spacing, cr) {
      if (x < 22 || x > W - 22 || y < 160 || y > H - 18) return false;
      if (nearPath(x, y, 36) || nearBuilding(x, y, 34) || nearWater(x, y, 20) || tooClose(x, y, spacing)) return false;
      if (Math.hypot(x - HUB.x, y - HUB.y) < HUB.r + 30) return false;
      placed.push({ x, y }); trees.push({ x, y, kind }); circles.push({ x, y: y - 3, r: cr || 8 }); return true;
    }
    const sp = (z) => z;
    // zone: jezero (borove)
    for (let i = 0; i < 900; i++) { const x = R() * W, y = 160 + R() * 480; const edge = Math.min(x, W - x) < 120 || y < 330; if (R() > (edge ? .5 : .16)) continue; tryTree(x, y, R() < .35 ? 'pineL' : R() < .5 ? 'pineM' : 'pineS', 36); }
    // italija (čempresi, okruglo drveće)
    for (let i = 0; i < 400; i++) { const x = 190 + R() * 360, y = 660 + R() * 650; if (R() > .22) continue; tryTree(x, y, R() < .5 ? 'cyp' : R() < .5 ? 'round' : 'cypS', 52); }
    // zagreb (jelke, sa jednom velikom ukrašenom)
    for (let i = 0; i < 400; i++) { const x = 670 + R() * 520, y = 660 + R() * 660; if (R() > .2) continue; tryTree(x, y, R() < .7 ? 'pineM' : 'pineS', 46); }
    // ljubljana
    for (let i = 0; i < 1400; i++) { const x = R() * W, y = 1350 + R() * 1090; const edge = x < 90 || x > W - 90 || y > 2370; if (R() > (edge ? .5 : .06)) continue; tryTree(x, y, R() < .4 ? 'bareM' : R() < .5 ? 'bareS' : R() < .5 ? 'pineM' : 'pineS', 40); }
    // hub
    for (let i = 0; i < 80; i++) { const x = 480 + R() * 240, y = 800 + R() * 380; if (R() > .1) continue; tryTree(x, y, 'pineS', 70); }
    // velika ukrašena jelka u Zagrebu
    [[790, 1100, 'xmas'], [1120, 905, 'xmas'], [740, 760, 'xmas']].forEach((t) => { trees.push({ x: t[0], y: t[1], kind: t[2] }); circles.push({ x: t[0], y: t[1] - 3, r: 11 }); lights.push({ x: t[0], y: t[1] - 52, r: 46, c: 'pink', ph: R() * 6 }); });
    // ukrasi: snešci, kamenje, klupe, lampe
    [[760, 1010], [430, 640 + 70], [1020, 1500], [150, 2150], [980, 2200]].forEach((p, i) => { if (!hitShapes(p[0], p[1], 10) && !nearPath(p[0], p[1], 28) && !nearBuilding(p[0], p[1], 20)) { decor.push({ x: p[0], y: p[1], kind: 'snowman' }); circles.push({ x: p[0], y: p[1] - 2, r: 11 }); } });
    for (let i = 0; i < 90; i++) { const x = 30 + R() * (W - 60), y = 170 + R() * (H - 200); const z = zoneAt(x, y); if (z === 'italija' && R() < .7) continue; if (nearPath(x, y, 26) || nearBuilding(x, y, 24) || nearWater(x, y, 14) || tooClose(x, y, 28)) continue; decor.push({ x, y, kind: 'rock' }); }
    [[300, PROM + 2], [530, PROM + 2], [690, PROM + 2], [900, PROM + 2], [160, STREET[1] + 8], [1040, STREET[1] + 8]].forEach((p) => { decor.push({ x: p[0], y: p[1] - 10, kind: 'bench' }); });
    // lampe duž puteva (Ljubljana, Zagreb, hub)
    PATHS.forEach((pth) => { for (let i = 0; i < pth.length - 1; i++) { const a = pth[i], b = pth[i + 1]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.floor(len / 150); for (let k = 1; k <= n; k++) { const t = k / (n + 1); const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); const z = zoneAt(x, y); if (z === 'jezero' && R() < .75) continue; if (z === 'italija' && R() < .4) continue; const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len; const off = 26; const lx = x + nx * off, ly = y + ny * off; if (hitShapes(lx, ly, 6) || nearBuilding(lx, ly, 14) || tooClose(lx, ly, 38) || Math.hypot(lx - HUB.x, ly - HUB.y) < HUB.r) continue; placed.push({ x: lx, y: ly }); decor.push({ x: lx, y: ly, kind: 'lamp' }); circles.push({ x: lx, y: ly - 2, r: 5 }); lights.push({ x: lx, y: ly - 58, r: 40, c: 'warm', ph: R() * 6 }); } } });
    // prozori koji svetle
    Object.keys(SPEC).forEach((id) => { const s = SPEC[id]; lights.push({ x: s.x, y: s.y - s.h * .38, r: s.w * .38, c: 'warm', ph: R() * 6, soft: true }); });
    // kolačići
    const want = (window.CONFIG && CONFIG.totalCookies) || 24;
    const zonePlan = { jezero: 4, italija: 4, zagreb: 3, hub: 1, ljubljana: want - 12 };
    for (const z in zonePlan) {
      let n = 0, guard = 0;
      while (n < zonePlan[z] && guard++ < 4000) {
        let x, y;
        if (z === 'jezero') { x = 40 + R() * 1120; y = 170 + R() * 460; }
        else if (z === 'italija') { x = 200 + R() * 330; y = 660 + R() * 640; }
        else if (z === 'zagreb') { x = 680 + R() * 500; y = 660 + R() * 650; }
        else if (z === 'hub') { x = 540 + R() * 120; y = 900 + R() * 170; }
        else { x = 40 + R() * 1120; y = 1360 + R() * 1040; }
        if (zoneAt(x, y) !== z || hitShapes(x, y, 16) || nearWater(x, y, 6)) continue;
        if (nearBuilding(x, y, 16)) continue;
        if (cookies.some((c) => Math.hypot(c.x - x, c.y - y) < 150)) continue;
        // makar poluskriveni: ne sme biti pod krošnjom
        if (trees.some((t) => Math.hypot(t.x - x, t.y - 30 - y) < 26)) continue;
        cookies.push({ id: cookies.length, x, y, ph: R() * 6 }); n++;
      }
    }
  }

  /* ---------- zgrade ---------- */
  function win(c, x, y, w, h, glow) {
    rr(c, x - 2, y - 2, w + 4, h + 4, 4, '#fff', null);
    rr(c, x, y, w, h, 3, glow || '#ffe08a', '#6b5a48', 1.4);
    c.strokeStyle = 'rgba(107,90,72,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
  }
  function doorShape(c, x, w, h, col) {
    rr(c, x - w / 2 - 2, -h - 2, w + 4, h + 2, 5, '#fff'); c.fillStyle = col || '#6b4630'; c.beginPath(); c.moveTo(x - w / 2, 0); c.lineTo(x - w / 2, -h + 7); c.arcTo(x - w / 2, -h, x, -h, 7); c.arcTo(x + w / 2, -h, x + w / 2, -h + 7, 7); c.lineTo(x + w / 2, 0); c.closePath(); c.fill();
    ell(c, x + w / 2 - 4, -h / 2, 1.5, 1.5, '#f2c97d');
  }
  function awning(c, x, y, w, cols, drop) {
    const n = Math.max(4, Math.round(w / 9)); const sw = w / n; drop = drop || 11;
    for (let i = 0; i < n; i++) { c.fillStyle = cols[i % 2]; c.beginPath(); c.moveTo(x + i * sw, y); c.lineTo(x + (i + 1) * sw, y); c.lineTo(x + (i + 1) * sw, y + drop - 3); c.arc(x + i * sw + sw / 2, y + drop - 3, sw / 2, 0, Math.PI); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1; c.strokeRect(x, y, w, 3);
  }
  function snowRoof(c, x0, x1, y) { for (let x = x0; x < x1; x += 14) ell(c, x + 7, y, 9, 5, '#fff'); rr(c, x0, y - 4, x1 - x0, 7, 3, '#fff'); }

  function gableRoof(c, w, h, roofH, col) {
    const wallY = -(h - roofH);
    poly(c, [[-w / 2 - 8, wallY + 3], [-w / 2 + 16, -h], [w / 2 - 16, -h], [w / 2 + 8, wallY + 3]], col, shade(col, -.3), 1.6);
    c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 1; for (let i = 1; i < 3; i++) { const yy = -h + i * (roofH / 3); c.beginPath(); c.moveTo(-w / 2 + 16 - i * 8, yy); c.lineTo(w / 2 - 16 + i * 8, yy); c.stroke(); }
    snowRoof(c, -w / 2 + 12, w / 2 - 12, -h);
    // klizni sneg niz ivicu
    ell(c, -w / 2 - 2, wallY + 2, 8, 4, '#fff'); ell(c, w / 2 + 2, wallY + 2, 8, 4, '#fff');
  }

  const STYLES = {
    shop(c, s) {
      const w = s.w, h = s.h, roofH = 30, wallY = -(h - roofH);
      shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, wallY, w, h - roofH, 4, s.wall, shade(s.wall, -.25), 1.6);
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(-w / 2 + 1.5, -9, w - 3, 7.5);
      gableRoof(c, w, h, roofH, s.roof);
      win(c, -w / 2 + 14, wallY + 10, 28, 26); win(c, w / 2 - 42, wallY + 10, 28, 26);
      doorShape(c, 0, 24, 36);
      awning(c, -20, -44, 40, s.awning, 10);
      // cvetna kutija
      rr(c, -w / 2 + 12, wallY + 38, 32, 6, 2, '#7a5238'); for (let i = 0; i < 4; i++) ell(c, -w / 2 + 17 + i * 7, wallY + 37, 3, 3, ['#e5463a', '#fff', '#f2c97d', '#e98fb3'][i]);
    },
    cabin(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      const wy = -(h - 38); rr(c, -w / 2, wy, w, h - 38, 3, '#a8703f', '#6b4224', 1.6);
      c.strokeStyle = 'rgba(70,40,18,.45)'; c.lineWidth = 1.4; for (let y = wy + 9; y < 0; y += 9) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
      for (let y = wy; y < 0; y += 18) { ell(c, -w / 2, y + 4, 5, 5, '#c28953', '#6b4224', 1); ell(c, w / 2, y + 4, 5, 5, '#c28953', '#6b4224', 1); }
      poly(c, [[-w / 2 - 10, wy + 4], [0, -h], [w / 2 + 10, wy + 4]], '#7a4a2d', '#4d2d18', 1.6);
      poly(c, [[-w / 2 - 6, wy + 2], [0, -h - 4], [w / 2 + 6, wy + 2], [w / 2 - 6, wy + 2], [0, -h + 14], [-w / 2 + 6, wy + 2]], '#fff');
      rr(c, w / 4, -h - 6, 14, 24, 2, '#8a8a90', '#55555c', 1.2); rr(c, w / 4 - 2, -h - 10, 18, 7, 3, '#fff');
      win(c, -w / 2 + 14, wy + 12, 28, 24); win(c, w / 2 - 42, wy + 12, 28, 24); doorShape(c, 0, 24, 36, '#5a3a24');
      // drva
      for (let i = 0; i < 3; i++) ell(c, w / 2 + 6 + i * 0, -4 - i * 6, 8, 3.2, '#c28953', '#6b4224', 1);
    },
    boathouse(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 8, .2);
      const wy = -(h - 34); rr(c, -w / 2, wy, w, h - 34, 3, '#c9524a', '#7a2f2b', 1.6);
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; for (let x = -w / 2 + 12; x < w / 2; x += 14) { c.beginPath(); c.moveTo(x, wy + 2); c.lineTo(x, -2); c.stroke(); }
      gableRoof(c, w, h, 34, '#4a5560');
      rr(c, -16, -40, 32, 40, 4, '#2f3a42'); c.fillStyle = '#e9d9b0'; c.fillRect(-14, -38, 28, 36);
      // pletna: čamac
      c.save(); c.translate(w / 2 + 34, -2); ell(c, 0, 4, 30, 6, 'rgba(30,50,60,.2)'); c.fillStyle = '#e9e3d2'; c.beginPath(); c.moveTo(-30, -6); c.quadraticCurveTo(0, 10, 30, -6); c.quadraticCurveTo(0, -2, -30, -6); c.fill(); c.strokeStyle = '#a8472b'; c.lineWidth = 2; c.stroke(); rr(c, -14, -17, 28, 8, 3, '#d8453a'); rr(c, -14, -21, 28, 5, 2, '#f2c97d'); c.restore();
      win(c, -w / 2 + 12, wy + 10, 22, 20); win(c, w / 2 - 34, wy + 10, 22, 20);
    },
    piazza(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, -h + 40, w, h - 40, 3, '#f1e4c8', '#b79d70', 1.6);
      // kolonade
      for (let i = 0; i < 6; i++) { const x = -w / 2 + 14 + i * (w - 28) / 5; rr(c, x - 4, -h + 70, 8, h - 72, 2, '#fffaf0', '#b79d70', 1); }
      poly(c, [[-w / 2 - 4, -h + 44], [0, -h + 6], [w / 2 + 4, -h + 44]], '#f8efd9', '#b79d70', 1.6);
      // kupola
      c.fillStyle = '#4d9aa0'; c.beginPath(); c.arc(0, -h + 6, 26, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = '#2f6c72'; c.lineWidth = 1.4; c.stroke();
      snowBlob(c, 0, -h - 18, 26, 8); rr(c, -1.5, -h - 34, 3, 12, 1, '#6b4630'); rr(c, -6, -h - 29, 12, 3, 1, '#6b4630');
      doorShape(c, 0, 26, 40, '#3a2a22'); win(c, -w / 2 + 16, -h + 80, 20, 26); win(c, w / 2 - 36, -h + 80, 20, 26);
      awning(c, -w / 2 + 10, -30, 50, ['#a8472b', '#f6ecd6'], 12); awning(c, w / 2 - 60, -30, 50, ['#a8472b', '#f6ecd6'], 12);
      // stolovi
      [[-w / 2 + 26, 10], [w / 2 - 26, 10]].forEach((p) => { ell(c, p[0], p[1], 9, 4, '#fff', '#c9b98f', 1); rr(c, p[0] - 1, p[1], 2, 8, 1, '#6b5a48'); });
    },
    castle(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .62, 9, .22);
      const wall = '#f6f1e6', ed = '#b9ad94';
      rr(c, -w / 2, -h + 46, w, h - 46, 3, wall, ed, 1.6);
      // kule
      [[-w / 2 + 2, 66, 100], [w / 2 - 2, 66, 100]].forEach((t) => { rr(c, t[0] - 18, -t[2], 36, t[2], 3, wall, ed, 1.6); for (let i = 0; i < 4; i++) rr(c, t[0] - 18 + i * 10, -t[2] - 8, 7, 9, 1, wall, ed, 1.2); win(c, t[0] - 7, -t[2] + 22, 14, 18); });
      // centralna kula
      rr(c, -20, -h - 8, 40, h + 8 - 20, 3, '#faf6ec', ed, 1.6); poly(c, [[-24, -h - 6], [0, -h - 38], [24, -h - 6]], '#7a8d9c', '#4d5d6a', 1.6); snowBlob(c, 0, -h - 20, 24, 8);
      c.strokeStyle = '#d93a3a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -h - 38); c.lineTo(0, -h - 50); c.stroke(); poly(c, [[0, -h - 50], [12, -h - 46], [0, -h - 42]], '#d93a3a');
      win(c, -8, -h + 6, 16, 22); for (let i = 0; i < 5; i++) rr(c, -w / 2 + 22 + i * ((w - 44) / 4) - 4, -h + 38, 8, 9, 1, wall, ed, 1);
      doorShape(c, 0, 28, 38, '#4a3a30'); win(c, -w / 2 + 28, -h + 66, 18, 24); win(c, w / 2 - 46, -h + 66, 18, 24);
    },
    sushi(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 8, .2);
      rr(c, -w / 2, -h + 30, w, h - 30, 3, '#3a3a45', '#202028', 1.6);
      poly(c, [[-w / 2 - 14, -h + 34], [-w / 2 + 8, -h + 6], [w / 2 - 8, -h + 6], [w / 2 + 14, -h + 34]], '#a8352b', '#6e1f19', 1.6);
      poly(c, [[-w / 2 - 6, -h + 18], [w / 2 + 6, -h + 18], [w / 2 + 14, -h + 34], [-w / 2 - 14, -h + 34]], '#c8453a'); snowRoof(c, -w / 2 + 6, w / 2 - 6, -h + 6);
      // noren zavesa
      for (let i = 0; i < 3; i++) rr(c, -18 + i * 12.5, -42, 11.5, 30, 2, i % 2 ? '#f6ecd6' : '#e8dcc0'); rr(c, -22, -44, 44, 4, 2, '#6b4630');
      // lampioni
      [-w / 2 + 16, w / 2 - 16].forEach((x) => { ell(c, x, -h + 52, 8, 10, '#e5463a', '#8a2a22', 1.2); rr(c, x - 3, -h + 41, 6, 3, 1, '#222'); rr(c, x - 3, -h + 61, 6, 3, 1, '#222'); });
      win(c, -w / 2 + 8, -h + 66, 0.1, 0.1);
    },
    tent(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 8, .22);
      poly(c, [[-w / 2, 0], [-6, -h + 20], [6, -h + 20], [w / 2, 0]], '#2f6b52', '#1c4533', 1.8);
      poly(c, [[-w / 2 + 14, 0], [-4, -h + 24], [4, -h + 24], [w / 2 - 14, 0]], '#3a8164');
      poly(c, [[-14, 0], [0, -34], [14, 0]], '#1b2f26');
      poly(c, [[-w / 2, 0], [-6, -h + 20], [0, -h + 8], [6, -h + 20], [w / 2, 0], [w / 2 - 6, -6], [0, -h + 14], [-w / 2 + 6, -6]], 'rgba(255,255,255,.0)');
      snowBlob(c, 0, -h + 12, 28, 10);
      rr(c, -1.5, -h - 24, 3, 36, 1, '#6b4630'); poly(c, [[1.5, -h - 24], [26, -h - 17], [1.5, -h - 10]], '#f0c878', '#a8472b', 1.2);
      // gajtani
      c.strokeStyle = '#8a7a60'; c.lineWidth = 1; c.beginPath(); c.moveTo(-w / 2 + 6, -4); c.lineTo(-w / 2 - 14, 6); c.moveTo(w / 2 - 6, -4); c.lineTo(w / 2 + 14, 6); c.stroke();
      // sanduk sa dosijeima
      rr(c, w / 2 + 6, -14, 18, 14, 2, '#c8a46a', '#7a5a2a', 1.2); rr(c, w / 2 + 9, -18, 12, 5, 1, '#f6ecd6', '#7a5a2a', 1);
    },
    market(c, s) {
      const w = s.w; shadow(c, w * .55, 9, .22);
      const n = 3, sw = (w - 14) / n;
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + 7 + i * sw + sw / 2; const wall = ['#8a5a38', '#7a4d30', '#946239'][i];
        rr(c, x - sw / 2 + 5, -58, sw - 10, 58, 3, wall, '#4a2d1a', 1.4);
        rr(c, x - sw / 2 + 11, -44, sw - 22, 22, 2, '#2b1c12'); // otvor
        rr(c, x - sw / 2 + 9, -23, sw - 18, 5, 2, '#d8b98a');   // tezga
        // roba
        for (let k = 0; k < 4; k++) ell(c, x - sw / 2 + 17 + k * 11, -28, 3.4, 3.4, ['#e5463a', '#f2c97d', '#6ad1ff', '#fff'][(k + i) % 4]);
        awning(c, x - sw / 2 + 2, -66, sw - 4, [['#c8453a', '#f6ecd6'], ['#2f6b52', '#f6ecd6'], ['#d49a2a', '#f6ecd6']][i], 12);
        snowRoof(c, x - sw / 2 + 2, x + sw / 2 - 2, -68);
        poly(c, [[x - 5, -80], [x, -86], [x + 5, -80]], '#fff');
      }
      // kuvano vino
      rr(c, -18, -12, 12, 12, 3, '#fff', '#a8472b', 1.2); rr(c, 10, -10, 8, 10, 2, '#d8453a');
    },
    gym(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, -h + 18, w, h - 18, 5, '#7c8a96', '#4b5963', 1.6); snowRoof(c, -w / 2, w / 2, -h + 18);
      rr(c, -w / 2 - 3, -h + 14, w + 6, 8, 3, '#4b5963');
      // zid sa hvatovima
      rr(c, -w / 2 + 8, -h + 30, w - 16, h - 48, 4, '#e8ecee');
      const cols = ['#ff5a5a', '#ffd34d', '#4dc2ff', '#7ee08a', '#ff8be0', '#ff9a3c']; const r = rng(3);
      for (let i = 0; i < 26; i++) { const x = -w / 2 + 16 + r() * (w - 32), y = -h + 38 + r() * (h - 70); ell(c, x, y, 3.6 + r() * 2, 2.8 + r() * 1.6, cols[i % 6]); }
      doorShape(c, 0, 24, 34, '#33404a');
      c.strokeStyle = '#2f6b52'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2 - 22, -h + 32); c.lineTo(w / 2 - 28, -h + 60); c.stroke();
    },
    cinema(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .24);
      rr(c, -w / 2, -h + 34, w, h - 34, 4, '#6a2a3b', '#3d1622', 1.6);
      rr(c, -w / 2 - 4, -h + 8, w + 8, 34, 6, '#2b1a24', '#f2c97d', 2.2); snowRoof(c, -w / 2 - 2, w / 2 + 2, -h + 8);
      for (let i = 0; i < 14; i++) { ell(c, -w / 2 + 6 + i * ((w - 12) / 13), -h + 14, 2.2, 2.2, i % 2 ? '#ffe9a8' : '#fff'); ell(c, -w / 2 + 6 + i * ((w - 12) / 13), -h + 38, 2.2, 2.2, i % 2 ? '#fff' : '#ffe9a8'); }
      c.fillStyle = '#f2c97d'; c.font = '800 15px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KINO', 0, -h + 26);
      // posteri
      [[-w / 2 + 12, '#c23a2c'], [-w / 2 + 12 + 46, '#2f6b52'], [w / 2 - 34 - 46, '#f2c97d'], [w / 2 - 34, '#4a79a8']].forEach((p) => { rr(c, p[0], -h + 54, 22, 34, 2, '#fffaf0'); rr(c, p[0] + 2, -h + 56, 18, 30, 1, p[1]); });
      doorShape(c, 0, 30, 42, '#3d1622'); awning(c, -24, -50, 48, ['#d8453a', '#f6ecd6'], 10);
      rr(c, -w / 2 + 6, -3, w - 12, 3, 1, '#d8453a');
    },
    woop(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, -h + 24, w, h - 24, 5, '#ff6b4a', '#b83c24', 1.6); snowRoof(c, -w / 2, w / 2, -h + 24);
      rr(c, -w / 2 + 8, -h + 38, w - 16, 20, 4, '#fff6d6');
      c.fillStyle = '#b83c24'; c.font = '800 14px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WOOP!', 0, -h + 48);
      // trampolini ispred
      [[-w / 2 + 28, -22], [w / 2 - 28, -22]].forEach((p) => { ell(c, p[0], p[1], 16, 6, '#2b2b3a'); ell(c, p[0], p[1] - 2, 13, 4, '#4dc2ff'); });
      doorShape(c, 0, 24, 32, '#7a2f1e');
      for (let i = 0; i < 5; i++) { ell(c, -w / 2 + 14 + i * ((w - 28) / 4), -h + 70, 4, 4, ['#ffd34d', '#4dc2ff', '#7ee08a', '#ff8be0', '#fff'][i]); }
    },
    arcade(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .22);
      rr(c, -w / 2, -h + 22, w, h - 22, 5, '#2a2748', '#14122b', 1.6); snowRoof(c, -w / 2, w / 2, -h + 22);
      rr(c, -w / 2 + 8, -h + 32, w - 16, 22, 5, '#14122b', '#ff4fd8', 2); c.fillStyle = '#7df9ff'; c.font = '800 13px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARKADA', 0, -h + 43);
      rr(c, -w / 2 + 12, -h + 62, 24, 38, 3, '#ff4fd8'); rr(c, -w / 2 + 15, -h + 66, 18, 14, 2, '#7df9ff'); rr(c, w / 2 - 36, -h + 62, 24, 38, 3, '#7df9ff'); rr(c, w / 2 - 33, -h + 66, 18, 14, 2, '#ff4fd8');
      doorShape(c, 0, 24, 34, '#14122b');
    },
    escape(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .22);
      rr(c, -w / 2, -h + 28, w, h - 28, 4, '#8a7f72', '#4d453d', 1.6);
      const r = rng(11); for (let i = 0; i < 40; i++) { rr(c, -w / 2 + 4 + r() * (w - 20), -h + 32 + r() * (h - 44), 16 + r() * 10, 8, 2, r() < .5 ? '#a0958a' : '#736a5f'); }
      gableRoof(c, w, h, 30, '#5a4636');
      doorShape(c, 0, 28, 40, '#3a2a1f');
      // katanac
      rr(c, -6, -28, 12, 9, 2, '#f2c97d', '#a8782e', 1.2); c.strokeStyle = '#a8782e'; c.lineWidth = 2; c.beginPath(); c.arc(0, -28, 4.5, Math.PI, 0); c.stroke();
      win(c, -w / 2 + 12, -h + 46, 22, 22, '#ffb36b'); win(c, w / 2 - 34, -h + 46, 22, 22, '#ffb36b');
      c.fillStyle = '#f6ecd6'; c.font = '800 20px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, -h + 56);
    },
    bowling(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, -h + 22, w, h - 22, 5, '#2f5f8f', '#1c3c5e', 1.6); snowRoof(c, -w / 2, w / 2, -h + 22);
      rr(c, -w / 2 + 8, -h + 32, w - 16, 20, 4, '#f6ecd6');
      // čunjevi na fasadi
      for (let i = 0; i < 4; i++) { const x = -w / 2 + 30 + i * ((w - 60) / 3); c.fillStyle = '#fff'; c.strokeStyle = '#c23a2c'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, -h + 47, 4, 7, 0, 0, TAU); c.fill(); c.stroke(); ell(c, x, -h + 40, 3, 3, '#fff', '#c23a2c', 1.2); }
      // velika kugla
      ell(c, w / 2 + 12, -9, 11, 11, '#c23a2c'); ell(c, w / 2 + 9, -12, 1.4, 1.4, '#222'); ell(c, w / 2 + 14, -12, 1.4, 1.4, '#222'); ell(c, w / 2 + 12, -7, 1.4, 1.4, '#222');
      doorShape(c, 0, 26, 36, '#1c3c5e'); win(c, -w / 2 + 12, -h + 62, 26, 22); win(c, w / 2 - 38, -h + 62, 26, 22);
    }
  };

  /* ---------- tag sa imenom ---------- */
  function tag(c, x, y, emoji, text) {
    c.save(); c.font = '800 12px Nunito, sans-serif'; const tw = c.measureText(text).width; const w = tw + 40, h = 24;
    c.translate(x, y); rr(c, -w / 2 + 1, -h / 2 + 3, w, h, 12, 'rgba(30,50,60,.25)');
    rr(c, -w / 2, -h / 2, w, h, 12, '#fffaf0', '#1f3a2f', 1.6);
    c.font = '15px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#000'; c.fillText(emoji, -w / 2 + 8, 1.5);
    c.font = '800 12px Nunito, sans-serif'; c.fillStyle = '#1f3a2f'; c.fillText(text, -w / 2 + 29, 1); c.restore();
  }

  /* ---------- svet ---------- */
  function buildWorld(scale, places) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W * scale); cv.height = Math.ceil(H * scale);
    const c = cv.getContext('2d'); c.scale(scale, scale);
    const R = rng(99);

    // 1. osnova (sneg)
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9e6ee'); g.addColorStop(.3, '#e7eef0'); g.addColorStop(1, '#e4e9e5'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) { const x = R() * W, y = R() * H; c.fillStyle = R() < .5 ? 'rgba(255,255,255,.6)' : 'rgba(160,185,205,.18)'; c.fillRect(x, y, 1.5 + R() * 2.5, 1 + R() * 1.4); }
    for (let i = 0; i < 160; i++) snowBlob(c, R() * W, 150 + R() * (H - 150), 40 + R() * 90, 10 + R() * 16);

    // 2. tonovi zona
    function radial(x, y, r, col, a) { const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col.replace('A', a)); rg.addColorStop(.6, col.replace('A', a * .6)); rg.addColorStop(1, col.replace('A', 0)); c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2); }
    radial(250, 1000, 480, 'rgba(236,206,150,A)', .75);
    radial(940, 1000, 470, 'rgba(46,62,112,A)', .82);
    radial(600, 2000, 700, 'rgba(176,196,188,A)', .45);
    radial(600, 1985, 140, 'rgba(255,248,230,A)', .9);
    const jt = c.createLinearGradient(0, 130, 0, 650); jt.addColorStop(0, 'rgba(170,205,230,.55)'); jt.addColorStop(1, 'rgba(170,205,230,0)'); c.fillStyle = jt; c.fillRect(0, 130, W, 520);

    // 3. planine
    const mt = [[-40, 160, 60, 40, 210], [60, 120, 180, 12, 300], [200, 150, 270, 30, 380], [330, 110, 420, 8, 520], [470, 150, 590, 20, 700], [640, 105, 760, 4, 850], [790, 140, 900, 22, 990], [940, 100, 1050, 6, 1130], [1090, 150, 1180, 30, 1260]];
    c.fillStyle = '#b9c9d8'; poly(c, [[0, 150], ...mt.map((m) => [m[2] - 20, m[3] + 36]), [W, 150]], '#c4d3df');
    mt.forEach((m, i) => { const peakX = (m[0] + m[4]) / 2; const col = i % 2 ? '#8ea6bb' : '#9db3c6'; poly(c, [[m[0], 170], [peakX, m[3] + 6], [m[4], 170]], col); poly(c, [[peakX, m[3] + 6], [peakX + (m[4] - peakX) * .5, 86 + m[3] * .5 + 10], [peakX + 6, 92 + m[3] * .5], [peakX - 8, 100 + m[3] * .5], [peakX - (peakX - m[0]) * .5, 86 + m[3] * .5 + 12]], '#fff'); poly(c, [[peakX, m[3] + 6], [peakX + (m[4] - peakX) * .4, 110 + m[3] * .4], [peakX + 4, 110 + m[3] * .4]], 'rgba(120,150,175,.35)'); });
    const mg = c.createLinearGradient(0, 120, 0, 175); mg.addColorStop(0, 'rgba(231,238,240,0)'); mg.addColorStop(1, 'rgba(231,238,240,1)'); c.fillStyle = mg; c.fillRect(0, 120, W, 60);

    // 4. jezera
    LAKES.forEach((l, i) => {
      ell(c, l.x, l.y + 4, l.rx + 14, l.ry + 14, 'rgba(30,50,60,.12)');
      ell(c, l.x, l.y, l.rx + 10, l.ry + 10, '#f7fbfd'); ell(c, l.x, l.y, l.rx + 4, l.ry + 4, '#cfe3ee');
      const wg = c.createRadialGradient(l.x - 40, l.y - 20, 10, l.x, l.y, l.rx); wg.addColorStop(0, '#5aa3c4'); wg.addColorStop(1, '#2f6f95'); ell(c, l.x, l.y, l.rx, l.ry, wg);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.6; for (let k = 0; k < 10; k++) { const rx = l.rx * (.25 + R() * .6), ry = l.ry * (.2 + R() * .6); c.beginPath(); c.ellipse(l.x + (R() - .5) * 60, l.y + (R() - .5) * 30, rx * .3, ry * .12, 0, 0, Math.PI); c.stroke(); }
      for (let k = 0; k < 18; k++) { const a = R() * TAU; snowBlob(c, l.x + Math.cos(a) * (l.rx + 4), l.y + Math.sin(a) * (l.ry + 4), 16 + R() * 18, 7 + R() * 5); }
    });
    // ostrvo sa crkvom (Bled)
    (function () { c.save(); c.translate(905, 292); ell(c, 0, 4, 44, 16, 'rgba(10,30,50,.25)'); ell(c, 0, 0, 42, 16, '#eef4f6'); ell(c, 0, -2, 38, 13, '#7aa66b'); ell(c, 0, -5, 30, 9, '#fff');
      rr(c, -12, -34, 22, 30, 2, '#fbf6ea', '#b9ad94', 1.2); rr(c, 8, -62, 11, 44, 2, '#fbf6ea', '#b9ad94', 1.2); poly(c, [[6, -62], [13.5, -78], [21, -62]], '#c8453a', '#7a2f2b', 1.2); poly(c, [[-14, -34], [-1, -46], [12, -34]], '#c8453a', '#7a2f2b', 1.2); rr(c, 11, -54, 5, 8, 2, '#4a3a30');
      [[-30, -4], [28, -2], [-24, 2]].forEach((t) => { poly(c, [[t[0], t[1] - 20], [t[0] + 7, t[1]], [t[0] - 7, t[1]]], '#2f6a4c'); poly(c, [[t[0], t[1] - 20], [t[0] + 4, t[1] - 10], [t[0] - 4, t[1] - 10]], '#fff'); }); c.restore(); })();

    // 5. more (Trst)
    (function () {
      c.beginPath(); c.moveTo(0, 640); for (let y = 640; y <= 1340; y += 6) c.lineTo(seaEdge(y) + 22, y); c.lineTo(0, 1340); c.closePath(); c.fillStyle = '#f7efdc'; c.fill();           // plaža
      c.beginPath(); c.moveTo(0, 640); for (let y = 640; y <= 1340; y += 6) c.lineTo(seaEdge(y) + 8, y); c.lineTo(0, 1340); c.closePath(); c.fillStyle = '#c7e6ec'; c.fill();           // plićak
      c.beginPath(); c.moveTo(0, 640); for (let y = 640; y <= 1340; y += 6) c.lineTo(seaEdge(y), y); c.lineTo(0, 1340); c.closePath();
      const sg = c.createLinearGradient(0, 0, 200, 0); sg.addColorStop(0, '#2c7fa6'); sg.addColorStop(1, '#58b1cc'); c.fillStyle = sg; c.fill();
      c.save(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (let k = 0; k < 120; k++) { const x = R() * 200, y = 640 + R() * 700; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y - 4, x + 14, y); c.quadraticCurveTo(x + 21, y + 4, x + 28, y); c.stroke(); }
      c.restore();
      // mala barka
      c.save(); c.translate(52, 840); ell(c, 0, 8, 22, 5, 'rgba(10,40,60,.2)'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.lineTo(14, 9); c.lineTo(-14, 9); c.closePath(); c.fill(); c.strokeStyle = '#a8472b'; c.lineWidth = 1.6; c.stroke(); rr(c, -1, -30, 2, 30, 1, '#6b4630'); poly(c, [[2, -30], [18, -6], [2, -6]], '#f6ecd6', '#bfb090', 1); c.restore();
    })();

    // 6. reka (Ljubljanica)
    (function () {
      const pts = []; for (let x = -10; x <= W + 10; x += 10) pts.push([x, riverY(x)]);
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] - RIVER_HALF - 8) : c.moveTo(p[0], p[1] - RIVER_HALF - 8)); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] + RIVER_HALF + 8); c.closePath(); c.fillStyle = '#f7fbfd'; c.fill();
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] - RIVER_HALF) : c.moveTo(p[0], p[1] - RIVER_HALF)); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] + RIVER_HALF); c.closePath();
      const rg = c.createLinearGradient(0, RIVER_Y - RIVER_HALF, 0, RIVER_Y + RIVER_HALF); rg.addColorStop(0, '#4e97ba'); rg.addColorStop(1, '#2f6f95'); c.fillStyle = rg; c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.lineCap = 'round'; for (let k = 0; k < 90; k++) { const x = R() * W, y = RIVER_Y + (R() - .5) * 48; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + R() * 12, y); c.stroke(); } c.restore();
    })();

    // 7. plaza (hub)
    (function () { ell(c, HUB.x, HUB.y + 4, HUB.r + 8, HUB.r * .92 + 8, 'rgba(30,50,60,.12)'); ell(c, HUB.x, HUB.y, HUB.r + 6, HUB.r * .9 + 6, '#f7efdc'); const pg = c.createRadialGradient(HUB.x, HUB.y, 10, HUB.x, HUB.y, HUB.r); pg.addColorStop(0, '#f3e6c4'); pg.addColorStop(1, '#e7d6ae'); ell(c, HUB.x, HUB.y, HUB.r, HUB.r * .9, pg, '#c9b98f', 2); })();

    // 8. putevi
    function strokePaths(w, col) { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; PATHS.forEach((p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }); }
    strokePaths(46, 'rgba(60,80,90,.10)'); strokePaths(40, '#d5c8a8'); strokePaths(34, '#ece1c6');
    // kamenčići
    PATHS.forEach((p) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < len; d += 9) { const t = d / len; const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len; const o = (R() - .5) * 26; const x = lerp(a[0], b[0], t) + nx * o, y = lerp(a[1], b[1], t) + ny * o; c.fillStyle = R() < .5 ? 'rgba(150,130,95,.22)' : 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x, y, 2.4 + R() * 1.6, 1.6 + R(), R(), 0, TAU); c.fill(); } } });
    // mostovi
    BRIDGES.forEach((bx) => { const y = riverY(bx); rr(c, bx - 26, y - RIVER_HALF - 10, 52, RIVER_HALF * 2 + 20, 6, '#f0e4c8', '#a99a76', 2); for (let k = 0; k < 7; k++) { c.strokeStyle = 'rgba(150,130,95,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx - 26, y - RIVER_HALF - 4 + k * 11); c.lineTo(bx + 26, y - RIVER_HALF - 4 + k * 11); c.stroke(); } [-1, 1].forEach((s) => { rr(c, bx + s * 25 - 2.5, y - RIVER_HALF - 10, 5, RIVER_HALF * 2 + 20, 2, '#d9ccab', '#a99a76', 1); for (let k = 0; k < 4; k++) ell(c, bx + s * 25, y - RIVER_HALF - 8 + k * 24, 4, 4, '#fff'); }); });

    // 9. zemljišni detalji
    // klizalište
    (function () { ell(c, RINK.x, RINK.y + 4, RINK.rx + 12, RINK.ry + 12, 'rgba(10,20,50,.25)'); ell(c, RINK.x, RINK.y, RINK.rx + 8, RINK.ry + 8, '#8a5a38', '#4a2d1a', 1.6); const ig = c.createLinearGradient(RINK.x - RINK.rx, RINK.y - RINK.ry, RINK.x + RINK.rx, RINK.y + RINK.ry); ig.addColorStop(0, '#e8f6ff'); ig.addColorStop(1, '#b6dcf0'); ell(c, RINK.x, RINK.y, RINK.rx, RINK.ry, ig); c.strokeStyle = 'rgba(80,120,160,.35)'; c.lineWidth = 1.2; for (let k = 0; k < 16; k++) { c.beginPath(); c.ellipse(RINK.x + (R() - .5) * 60, RINK.y + (R() - .5) * 30, 20 + R() * 60, 6 + R() * 22, R() * .6, 0, TAU * (.3 + R() * .5)); c.stroke(); } })();
    // kompas u štabu
    (function () { c.save(); c.translate(HUB.x, HUB.y); c.scale(1, .9); ell(c, 0, 0, 62, 62, null, 'rgba(31,58,47,.55)', 3); ell(c, 0, 0, 52, 52, null, 'rgba(31,58,47,.3)', 1.5); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach((d, i) => { const l = i % 2 ? 56 : 66; poly(c, [[d[0] * l, d[1] * l], [d[1] * 10 + d[0] * 12, -d[0] * 10 + d[1] * 12], [-d[1] * 10 + d[0] * 12, d[0] * 10 + d[1] * 12]], i === 0 ? '#a8472b' : 'rgba(31,58,47,.75)'); }); ell(c, 0, 0, 7, 7, '#f0c878', '#1f3a2f', 2); c.restore(); })();
    // natpisi sektora na tlu
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; ROWLABELS.forEach((l) => { c.font = 'italic 700 15px Gelasio, Georgia, serif'; c.fillStyle = 'rgba(31,58,47,.5)'; c.fillText(l.t.split('').join(' '), 600, l.y + 14); }); c.restore();
    // žičane lampice u Zagrebu
    (function () { const poles = [[780, 760], [980, 760], [1130, 800], [800, 1170], [1020, 1160], [1140, 1100]]; const cols = ['#ff5a5a', '#ffd34d', '#6ad1ff', '#ff8be0', '#fff']; for (let i = 0; i < poles.length - 1; i++) { const a = poles[i], b = poles[i + 1]; if (i === 2) continue; c.strokeStyle = 'rgba(40,40,60,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1] - 62); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 40, b[0], b[1] - 62); c.stroke(); for (let k = 1; k < 10; k++) { const t = k / 10; const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * ((a[0] + b[0]) / 2) + t * t * b[0]; const y = (1 - t) * (1 - t) * (a[1] - 62) + 2 * (1 - t) * t * ((a[1] + b[1]) / 2 - 40) + t * t * (b[1] - 62); ell(c, x, y + 2, 2.4, 2.4, cols[(k + i) % 5]); } } poles.forEach((p) => { rr(c, p[0] - 2, p[1] - 62, 4, 62, 1.5, '#4a3a30'); ell(c, p[0], p[1], 5, 2, 'rgba(30,50,60,.25)'); }); poles.forEach((p) => { circles.push({ x: p[0], y: p[1] - 2, r: 4 }); }); })();

    // 10. zgrade (sortirane po y)
    const order = Object.keys(SPEC).sort((a, b) => SPEC[a].y - SPEC[b].y);
    order.forEach((id) => {
      const s = SPEC[id]; c.save(); c.translate(s.x, s.y); STYLES[s.style](c, s); c.restore();
    });
    order.forEach((id) => { const s = SPEC[id]; const pl = places[id]; tag(c, s.x, s.y - s.h - 16, pl.emoji, pl.label); });
    return cv;
  }

  /* ---------- likovi (dinamički) ---------- */
  function drawNadja(c, x, y, dir, walk, t) {
    const s = Math.sin(t * 13) * walk, bob = -Math.abs(s) * 1.6;
    c.save(); c.translate(x, y); shadow(c, 11, 4, .25); c.translate(0, bob);
    // noge
    rr(c, -6, -11 + (s > 0 ? -2 : 0) * walk, 5, 11, 2, '#2b2b3a'); rr(c, 1, -11 + (s < 0 ? -2 : 0) * walk, 5, 11, 2, '#2b2b3a');
    // šal (rep) na leđima
    if (dir !== 'down') { const fl = dir === 'left' ? 1 : dir === 'right' ? -1 : 0; c.fillStyle = '#a8472b'; c.beginPath(); c.moveTo(fl * 6, -26); c.lineTo(fl * 16 + (dir === 'up' ? 0 : 0), -20 + s * .8); c.lineTo(fl * 14, -15 + s * .8); c.lineTo(fl * 5, -20); c.closePath(); c.fill(); }
    // kaput
    c.fillStyle = '#2f7a5d'; c.beginPath(); c.moveTo(-9, -9); c.lineTo(-7.5, -25); c.quadraticCurveTo(0, -29, 7.5, -25); c.lineTo(9, -9); c.closePath(); c.fill(); c.strokeStyle = '#1c4a38'; c.lineWidth = 1.2; c.stroke();
    rr(c, -9, -17, 18, 3, 1, '#a8472b');
    ell(c, 0, -12, 1.2, 1.2, '#f0c878'); ell(c, 0, -21, 1.2, 1.2, '#f0c878');
    // ruke
    ell(c, -9.5, -17 + s * .5, 2.6, 4.2, '#2f7a5d', '#1c4a38', 1); ell(c, 9.5, -17 - s * .5, 2.6, 4.2, '#2f7a5d', '#1c4a38', 1);
    // šal oko vrata
    rr(c, -8, -29, 16, 5, 2.5, '#c8553d', '#7a2f1c', 1);
    // glava
    ell(c, 0, -36, 9.2, 9, '#f5d0ab', '#c99a74', 1);
    // kapa
    c.fillStyle = '#f0c878'; c.beginPath(); c.arc(0, -37, 10.2, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.strokeStyle = '#b8862e'; c.lineWidth = 1.1; c.stroke();
    rr(c, -10.5, -39, 21, 4.6, 2.3, '#a8472b'); ell(c, 0, -48.4, 3.8, 3.8, '#fff6dd', '#cbb98f', 1);
    if (dir === 'up') { c.fillStyle = '#f0c878'; c.beginPath(); c.arc(0, -36, 9.6, 0, TAU); c.fill(); rr(c, -10.5, -39, 21, 4.6, 2.3, '#a8472b'); ell(c, 0, -48.4, 3.8, 3.8, '#fff6dd', '#cbb98f', 1); }
    else {
      const ex = dir === 'left' ? -3 : dir === 'right' ? 3 : 0; const sp = dir === 'down' ? 3.6 : 2.6;
      ell(c, ex - sp, -34.2, 1.3, 1.6, '#2b2b3a'); ell(c, ex + sp, -34.2, 1.3, 1.6, '#2b2b3a');
      ell(c, ex - sp - 1.6, -31.8, 2, 1.2, 'rgba(232,120,120,.4)'); ell(c, ex + sp + 1.6, -31.8, 2, 1.2, 'rgba(232,120,120,.4)');
    }
    c.restore();
  }

  function drawDino(c, x, y, face, walk, t, o) {
    o = o || {}; const sc = o.scale || 1;
    const s = Math.sin(t * 11) * walk, bob = -Math.abs(s) * 1.3, wag = Math.sin(t * 5 + 1) * (walk ? 5 : 3);
    c.save(); c.translate(x, y); c.scale(sc * (face < 0 ? -1 : 1), sc); shadow(c, 24, 5, .24); c.translate(0, bob);
    const body = '#7da05d', belly = '#d3dfa3', dark = '#4f6e47', mid = '#648653';
    // rep sa čunjem
    c.strokeStyle = mid; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(-18, -13); c.quadraticCurveTo(-30, -11 + wag * .4, -36, -13 + wag); c.stroke();
    ell(c, -37, -13 + wag, 7.5, 6.5, dark, '#33492e', 1.2); [[-41, -17], [-34, -18.5], [-33, -8.5], [-41, -8]].forEach((p) => poly(c, [[p[0] - 2, p[1] + 2 + wag], [p[0], p[1] - 2 + wag], [p[0] + 2, p[1] + 2 + wag]], '#e9e0bd'));
    // noge (zadnje)
    rr(c, -17, -11 + (s > 0 ? -2.5 : 0) * walk, 8, 11, 3, mid); rr(c, 4, -11 + (s < 0 ? -2.5 : 0) * walk, 8, 11, 3, mid);
    // telo
    ell(c, -1, -17, 24, 12.5, body, '#4f6e47', 1.4); ell(c, 1, -11, 17, 5.5, belly);
    // noge (prednje, bliže gledaocu)
    rr(c, -10, -11 + (s < 0 ? -2.5 : 0) * walk, 8, 11, 3, body, '#4f6e47', 1); rr(c, 10, -11 + (s > 0 ? -2.5 : 0) * walk, 8, 11, 3, body, '#4f6e47', 1);
    // oklop
    for (let i = 0; i < 6; i++) { const px = -17 + i * 6.8; const py = -26.5 + Math.abs(i - 2.5) * 1.1; ell(c, px, py, 4.6, 4, dark, '#33492e', 1); ell(c, px - 1, py - 1.3, 2, 1.4, 'rgba(255,255,255,.35)'); }
    // bodlje sa strane
    [[-20, -22], [-8, -29.5], [4, -29.5], [14, -26]].forEach((p) => poly(c, [[p[0] - 2.2, p[1] + 2], [p[0], p[1] - 4], [p[0] + 2.2, p[1] + 2]], '#efe6c4', '#9f9468', .8));
    // šal
    rr(c, 13, -23, 8, 13, 3.5, '#c8553d', '#7a2f1c', 1.1); rr(c, 9.5, -12, 4.5, 9, 2, '#c8553d', '#7a2f1c', 1);
    // glava
    ell(c, 24, -16, 9.5, 8, body, '#4f6e47', 1.4); ell(c, 27, -13, 6, 4.5, belly);
    ell(c, 19.5, -22, 3.4, 2.6, dark); ell(c, 29, -22, 2.8, 2.4, dark);
    ell(c, 27, -18.5, 1.7, 2, '#1d2b1b'); ell(c, 27.4, -19.2, .6, .6, '#fff');
    c.strokeStyle = '#33492e'; c.lineWidth = 1.2; c.beginPath(); c.arc(29.5, -13.5, 3, .15, Math.PI * .75); c.stroke();
    ell(c, 24.5, -14, 1.6, 1, 'rgba(232,120,120,.45)');
    if (o.flower) { c.save(); c.translate(31, -8); c.strokeStyle = '#4e7d42'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 6); c.lineTo(3, -8); c.stroke(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ell(c, 3 + Math.cos(a) * 3.4, -10 + Math.sin(a) * 3.4, 2.4, 2.4, '#ff9bb8'); } ell(c, 3, -10, 2, 2, '#ffd34d'); c.restore(); }
    c.restore();
  }

  function drawCookie(c, x, y, t, ph, k) {
    const b = Math.sin(t * 2.6 + ph) * 2.2; c.save(); c.translate(x, y); ell(c, 0, 1, 6, 2, 'rgba(30,50,60,.25)'); c.translate(0, -7 + b); c.scale(k || 1, k || 1);
    ell(c, 0, 0, 7.6, 7.6, '#c98a4b', '#7a4a1f', 1.4); ell(c, -1.5, -1.8, 5, 4.4, '#dba267');
    [[-2.5, -2], [2.5, 1.5], [-.5, 3], [3, -3]].forEach((p) => ell(c, p[0], p[1], 1.25, 1.25, '#4a2d18')); c.restore();
  }

  /* ---------- javno ---------- */
  window.Art = { W, H, TAU, SPEC, PATHS, HUB, COLX, ROWY, STREET, PROM, BRIDGES, LAKES, RINK, trees, decor, lights, cookies, SPRITES,
    hitShapes, zoneAt, buildWorld, buildSprites, scatter, drawNadja, drawDino, drawCookie, rng, smooth, lerp, clamp, shade, tag, rr, ell, riverY,
    STYLES, shadow, snowBlob, poly, awning, win, doorShape, snowRoof, gableRoof, rrPath, mk, SPR };
})();
