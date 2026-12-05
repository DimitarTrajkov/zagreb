/* ============================================================
   ROUTE · put, svet, zgrade stanica, auto (sve nacrtano kodom)
   ============================================================ */
(function () {
  const A = window.Art, TAU = Math.PI * 2;
  const { rr, ell, poly, shade, lerp, clamp, rng, shadow, snowBlob } = A;
  const W = 640, OY = 150, H = 3560;

  /* ---------- putanja (kontrolne tačke, Catmull-Rom) ---------- */
  const CP0 = [[150, 150], [230, 330], [380, 470], [430, 640], [330, 820], [200, 990], [170, 1180], [300, 1350], [470, 1500], [520, 1700],
    [430, 1880], [300, 2000], [330, 2200], [470, 2330], [540, 2520], [420, 2680], [300, 2800], [380, 2950], [520, 3050], [450, 3220]];
  const CP = CP0.map((p) => [p[0], p[1] + OY]);
  const RP = [];            // uzorci puta
  (function () {
    const P = [CP[0]].concat(CP, [CP[CP.length - 1]]);
    for (let i = 1; i < P.length - 2; i++) {
      const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
      for (let s = 0; s < 24; s++) {
        const t = s / 24, t2 = t * t, t3 = t2 * t;
        RP.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    RP.push(CP[CP.length - 1].slice());
  })();
  const L = [0];
  for (let i = 1; i < RP.length; i++) L.push(L[i - 1] + Math.hypot(RP[i][0] - RP[i - 1][0], RP[i][1] - RP[i - 1][1]));
  const LEN = L[L.length - 1];

  function pointAt(d) {
    d = clamp(d, 0, LEN);
    let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= d) lo = m; else hi = m; }
    const seg = L[hi] - L[lo] || 1, t = (d - L[lo]) / seg;
    const a = RP[lo], b = RP[hi];
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), a: Math.atan2(b[1] - a[1], b[0] - a[0]), d };
  }

  /* ---------- razmeštaj ---------- */
  const FR = { auto: .02, nadja: .075, put: .165, peciva: .29, zagreb: .49, trg: .545, dolac: .595, gornji: .645, lotrscak: .695, rucak: .745, tanjir: .80, sajam: .86, kuci: .985 };
  const BORDER = .37, ZG = .475;
  const ZONES = [['lj', 0, .12], ['si', .12, BORDER], ['hr', BORDER, ZG], ['zg', ZG, .92], ['back', .92, 1.01]];
  function zoneAtFrac(f) { for (const z of ZONES) if (f >= z[1] && f < z[2]) return z[0]; return 'back'; }

  const SPEC = {
    auto:   { w: 150, h: 104 },
    peciva: { w: 160, h: 98 },
    nadja:  { w: 132, h: 118 },
    put:    { w: 150, h: 96 },
    zagreb: { w: 150, h: 100 },
    trg:    { w: 160, h: 122 },
    dolac:  { w: 150, h: 128 },
    gornji: { w: 140, h: 112 },
    lotrscak: { w: 120, h: 126 },
    rucak:  { w: 150, h: 108, wall: '#f7e7cf', roof: '#7a4a2d', awning: ['#2f7a5d', '#f6ecd6'] },
    tanjir: { w: 150, h: 112, wall: '#e6f0e4', roof: '#2f7a5d', awning: ['#f0c878', '#fbf6e8'] },
    sajam:  { w: 160, h: 104 },
    kuci:   { w: 150, h: 104 }
  };
  const BUILD = {};     // id -> {x, y, w, h, d, ...}
  function overlapsRoad(x0, y0, x1, y1, m) {
    for (let i = 0; i < RP.length; i++) { const p = RP[i]; if (p[0] > x0 - m && p[0] < x1 + m && p[1] > y0 - m && p[1] < y1 + m) return true; }
    return false;
  }
  window.STOPS.forEach((s, i) => {
    const sp = SPEC[s.id], d = FR[s.id] * LEN, P = pointAt(d);
    let best = null;
    [s.side, -s.side].forEach((side, k) => {
      const off = sp.w / 2 + 34;
      let x = P.x + side * off, y = P.y + 22;
      const okB = x - sp.w / 2 > 6 && x + sp.w / 2 < W - 6;
      const hit = overlapsRoad(x - sp.w / 2 - 4, y - sp.h - 18, x + sp.w / 2 + 4, y + 6, 8);
      if (!best && okB && !hit) best = { x, y, side };
    });
    if (!best) { best = { x: clamp(P.x + s.side * (sp.w / 2 + 34), sp.w / 2 + 6, W - sp.w / 2 - 6), y: P.y + 22, side: s.side }; }
    BUILD[s.id] = Object.assign({ id: s.id, i, d, rx: P.x, ry: P.y, w: sp.w, h: sp.h }, best);
  });

  /* ---------- kekići duž puta ---------- */
  const PICK = [];
  (function () {
    const n = (window.CONFIG && CONFIG.maxPickups) || 30, R = rng(5122026);
    for (let i = 0; i < n; i++) {
      let d = (i + .5) / n * LEN + (R() - .5) * 40;
      d = clamp(d, 30, LEN - 20);
      // preskoči mesta tik uz stanice
      for (const id in BUILD) if (Math.abs(d - BUILD[id].d) < 26) d += 46;
      const p = pointAt(d), nx = -Math.sin(p.a), ny = Math.cos(p.a), off = (R() - .5) * 12;
      PICK.push({ id: i, d, x: p.x + nx * off, y: p.y + ny * off, ph: R() * 6 });
    }
  })();

  /* ---------- auto (generički hečbek, bez logoa) ---------- */
  function drawCar(c, x, y, dir, t, o) {
    o = o || {}; const sc = o.scale || 1, moving = o.moving ? 1 : 0;
    c.save(); c.translate(x, y); c.scale(sc * (dir < 0 ? -1 : 1), sc);
    ell(c, 0, 1, 34, 6, 'rgba(30,50,60,.28)');
    const bob = moving ? Math.sin(t * 22) * .5 : 0; c.translate(0, bob);
    // telo
    const body = '#2f9d9a', dk = '#1f6f6d';
    c.beginPath(); c.moveTo(-34, -6); c.lineTo(-34, -17); c.quadraticCurveTo(-34, -21, -29, -22); c.lineTo(-21, -23); c.lineTo(-13, -35); c.quadraticCurveTo(-11, -38, -7, -38);
    c.lineTo(9, -38); c.quadraticCurveTo(14, -38, 17, -34); c.lineTo(24, -24); c.lineTo(31, -22); c.quadraticCurveTo(35, -21, 35, -16); c.lineTo(35, -6); c.closePath();
    c.fillStyle = body; c.fill(); c.strokeStyle = dk; c.lineWidth = 1.6; c.stroke();
    // krov (svetao)
    c.beginPath(); c.moveTo(-14, -34); c.quadraticCurveTo(-11, -38.5, -7, -38.5); c.lineTo(9, -38.5); c.quadraticCurveTo(14, -38.5, 17, -34); c.lineTo(15, -33); c.lineTo(-12, -33); c.closePath(); c.fillStyle = '#f5ecd7'; c.fill();
    // prozori
    c.beginPath(); c.moveTo(-18, -24); c.lineTo(-11.5, -32); c.lineTo(15, -32); c.lineTo(21, -24); c.closePath(); c.fillStyle = '#cfe6ee'; c.fill(); c.strokeStyle = dk; c.lineWidth = 1.1; c.stroke();
    c.beginPath(); c.moveTo(1.5, -32); c.lineTo(1.5, -24); c.strokeStyle = dk; c.lineWidth = 1.5; c.stroke();
    // putnici: dino (suvozač, bliže vetrobranu) i Nađa
    c.save(); c.beginPath(); c.moveTo(-18, -24); c.lineTo(-11.5, -32); c.lineTo(15, -32); c.lineTo(21, -24); c.closePath(); c.clip();
    ell(c, 12, -26, 5.2, 5.4, '#7da05d', '#4f6e47', 1); poly(c, [[8, -31], [10, -35], [12, -31]], '#efe6c4'); poly(c, [[12, -31], [14, -35.5], [16, -31]], '#efe6c4'); ell(c, 14.5, -27, 1, 1.2, '#1d2b1b');
    ell(c, -8, -26, 5, 5.4, '#f0c9a8', '#a97c5b', .8); c.fillStyle = '#5a3a28'; c.beginPath(); c.arc(-8, -27.5, 5.8, Math.PI * 1.02, Math.PI * 2.02); c.fill(); rr(c, -13.5, -28, 3.6, 10, 2, '#5a3a28'); ell(c, -6.2, -26, .9, 1.1, '#2b2b3a');
    c.restore();
    // vrata i kvaka
    c.strokeStyle = dk; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -23); c.lineTo(-3, -7); c.moveTo(-3, -23); c.lineTo(-3, -23); c.stroke();
    rr(c, 4, -19, 5, 1.8, 1, dk);
    // munja (opšti znak za struju)
    poly(c, [[-22, -19], [-17, -19], [-19.5, -14.5], [-15.5, -14.5], [-23, -6.5], [-20.5, -12.5], [-24, -12.5]], '#f0c878', '#a77d22', .6);
    // branici + svetla
    rr(c, -35.5, -9, 4, 3.4, 1.5, '#d8d2c0'); rr(c, 31.5, -9, 4.5, 3.4, 1.5, '#d8d2c0');
    rr(c, 29, -19, 6, 3.6, 1.6, '#fff3c4', '#b99b45', .8); rr(c, -35, -19, 3.4, 3.6, 1.2, '#d0474a');
    if (o.glow) { const g = c.createRadialGradient(42, -17, 2, 56, -17, 34); g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(34, -48, 50, 60); }
    // točkovi
    [-20, 20].forEach((wx) => {
      ell(c, wx, -6, 8, 8, '#2a2f33'); ell(c, wx, -6, 4.4, 4.4, '#c9d1d6', '#7b858b', 1);
      const a = t * 18 * moving + wx; c.strokeStyle = '#7b858b'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(wx + Math.cos(a + i * 2.09) * 4, -6 + Math.sin(a + i * 2.09) * 4); c.lineTo(wx, -6); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(wx, -6, 8, Math.PI * 1.15, Math.PI * 1.7); c.stroke();
    });
    c.restore();
  }

  /* ---------- zgrade stanica ---------- */
  function plaque(c, emoji, y) {
    ell(c, 0, y, 14, 14, '#fffaf0', '#1f3a2f', 2);
    c.font = '17px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(emoji, 0, y + 1.5);
  }
  const DRAW = {
    station(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      // garaža
      rr(c, -w / 2 + 6, -64, w - 12, 64, 4, '#dfe6e3', '#7b8a86', 1.6);
      poly(c, [[-w / 2, -62], [-w / 2 + 14, -80], [w / 2 - 14, -80], [w / 2, -62]], '#4a5a62', '#2c383d', 1.6);
      A.snowRoof(c, -w / 2 + 6, w / 2 - 6, -80);
      rr(c, -26, -46, 52, 46, 3, '#8fa0a6', '#5b6b71', 1.4); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let y = -40; y < 0; y += 7) { c.beginPath(); c.moveTo(-26, y); c.lineTo(26, y); c.stroke(); }
      // natpis
      rr(c, -w / 2 + 14, -60, 40, 14, 3, '#1f3a2f'); poly(c, [[-w / 2 + 31, -58], [-w / 2 + 26, -52.5], [-w / 2 + 31, -52.5], [-w / 2 + 28, -47.5], [-w / 2 + 38, -55.5], [-w / 2 + 33, -55.5], [-w / 2 + 36, -58]], '#f0c878');
      // punjači
      [w / 2 - 30, w / 2 - 14].forEach((x, i) => { rr(c, x - 5, -34, 10, 34, 3, '#f5ecd7', '#1f3a2f', 1.4); rr(c, x - 3, -30, 6, 9, 1.5, i ? '#2f7a5d' : '#6ad1ff'); ell(c, x, -14, 2, 2, '#f0c878'); c.strokeStyle = '#1f3a2f'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 5, -12); c.quadraticCurveTo(x + 12, -4, x + 6, 0); c.stroke(); });
      plaque(c, '🔋', -h + 4);
    },
    signboard(c, s) {
      const w = s.w; shadow(c, w * .4, 7, .2);
      rr(c, -46, -52, 7, 52, 2, '#7b858b', '#4b555a', 1.2); rr(c, 39, -52, 7, 52, 2, '#7b858b', '#4b555a', 1.2);
      rr(c, -w / 2, -92, w, 56, 7, '#1f7a52', '#fff', 3); rr(c, -w / 2 + 4, -88, w - 8, 48, 4, null, 'rgba(255,255,255,.5)', 1);
      A.snowRoof(c, -w / 2 + 2, w / 2 - 2, -92);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '800 21px Nunito, sans-serif'; c.fillText((s.sign || ['ZAGREB'])[0], -6, -72);
      c.font = '800 13px Nunito, sans-serif'; c.fillText((s.sign || [0, 'A1 · ~140 km'])[1], -4, -52);
      poly(c, [[w / 2 - 28, -73], [w / 2 - 14, -73], [w / 2 - 14, -78], [w / 2 - 6, -70], [w / 2 - 14, -62], [w / 2 - 14, -67], [w / 2 - 28, -67]], '#fff');
    },
    shop(c, s) { A.STYLES.shop(c, s); plaque(c, s.emoji, -s.h - 4); },
    shop2(c, s) { A.STYLES.shop(c, s); plaque(c, s.emoji, -s.h - 4); },
    castle(c, s) { A.STYLES.castle(c, s); },
    market(c, s) { A.STYLES.market(c, s); },
    cabin(c, s) { A.STYLES.cabin(c, s); plaque(c, s.emoji, -s.h - 10); },
    // stambena zgrada (Nađa)
    home(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, -h + 14, w, h - 14, 3, '#f2d9c4', '#a77d62', 1.6);
      rr(c, -w / 2 - 4, -h + 8, w + 8, 10, 3, '#8a5a48', '#5d3a2d', 1.4); A.snowRoof(c, -w / 2 - 2, w / 2 + 2, -h + 8);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { if (r === 2 && k === 1) continue; A.win(c, -w / 2 + 14 + k * ((w - 28) / 3) + 4, -h + 26 + r * 26, 22, 18, r === 1 && k === 2); }
      rr(c, w / 2 - 44, -h + 70, 34, 4, 1, '#5d3a2d'); // balkon
      A.doorShape(c, 0, 26, 34, '#6b4a3a');
      // srce na vratima
      c.fillStyle = '#e5463a'; c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(-7, -28, -6, -34, 0, -31); c.bezierCurveTo(6, -34, 7, -28, 0, -22); c.fill();
      plaque(c, s.emoji, -h - 4);
    },
    // supermarket sa punjačima (bez logoa)
    supermarket(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .62, 9, .2);
      rr(c, -w / 2, -h + 18, w, h - 18, 3, '#eef1f3', '#8a969c', 1.6);
      rr(c, -w / 2 - 4, -h + 10, w + 8, 12, 3, '#3a6fc8', '#24488a', 1.4); A.snowRoof(c, -w / 2 - 2, w / 2 + 2, -h + 10);
      rr(c, -w / 2 + 8, -h + 32, w - 16, 14, 3, '#f2c94c', '#b8902a', 1.2);
      c.fillStyle = '#24488a'; c.font = '800 10px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MARKET', 0, -h + 39.5);
      rr(c, -w / 2 + 10, -42, w - 20, 40, 3, '#cfe6f0', '#5b6b71', 1.4);
      c.strokeStyle = 'rgba(91,107,113,.6)'; c.lineWidth = 1.2; for (let x = -w / 2 + 30; x < w / 2 - 10; x += 20) { c.beginPath(); c.moveTo(x, -42); c.lineTo(x, -2); c.stroke(); }
      rr(c, -12, -38, 24, 36, 2, '#9fc7d8', '#3a4a4f', 1.2);
      // punjači
      [-w / 2 - 12, -w / 2 - 26].forEach((x, i) => { rr(c, x - 5, -30, 10, 30, 3, '#f5ecd7', '#1f3a2f', 1.4); rr(c, x - 3, -26, 6, 8, 1.5, i ? '#2f7a5d' : '#6ad1ff'); ell(c, x, -12, 2, 2, '#f0c878'); });
      plaque(c, s.emoji, -h - 4);
    },
    // javna garaža
    parking(c, s) {
      const w = s.w, h = s.h; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2, -h + 10, w, h - 10, 3, '#c9ced1', '#6f7b80', 1.6); A.snowRoof(c, -w / 2, w / 2, -h + 10);
      for (let r = 0; r < 3; r++) { const y = -h + 22 + r * 24; rr(c, -w / 2 + 6, y, w - 12, 14, 2, '#3e4a50'); for (let k = 0; k < 4; k++) rr(c, -w / 2 + 14 + k * ((w - 28) / 4), y + 6, 18, 7, 2, ['#d0474a', '#2f9d9a', '#f0c878', '#fff'][(k + r) % 4]); }
      rr(c, -20, -18, 40, 18, 2, '#2a2f33'); rr(c, -20, -20, 40, 3, 1, '#f0c878');
      // P znak
      rr(c, w / 2 - 2, -60, 4, 60, 1, '#6b6f73'); rr(c, w / 2 - 14, -82, 28, 28, 5, '#2a62b8', '#fff', 2.4);
      c.fillStyle = '#fff'; c.font = '800 20px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, -67);
    },
    // trg sa satom i konjanikom
    square(c, s) {
      const w = s.w, h = s.h; A.STYLES.piazza(c, { w: w - 30, h }); 
      // sat na stubu
      c.save(); c.translate(-w / 2 + 4, 0); rr(c, -2, -62, 4, 62, 1, '#3a4a4f'); ell(c, 0, -68, 10, 10, '#fffaf0', '#3a4a4f', 2); c.strokeStyle = '#3a4a4f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -68); c.lineTo(0, -75); c.moveTo(0, -68); c.lineTo(5, -66); c.stroke(); c.restore();
      // konjanik
      c.save(); c.translate(w / 2 - 6, 0); rr(c, -11, -14, 22, 14, 2, '#d8d2c0', '#7b6a55', 1.2);
      const br = '#4d7a6a'; ell(c, 0, -22, 10, 5, br); rr(c, -8, -20, 2.4, 7, 1, br); rr(c, 6, -20, 2.4, 7, 1, br); poly(c, [[8, -24], [13, -32], [15, -29], [10, -21]], br); ell(c, -1, -30, 3, 5, br); ell(c, -1, -36, 2.4, 2.4, br);
      c.restore();
      plaque(c, s.emoji, -h - 8);
    },
    // katedrala sa dva tornja + crveni suncobrani (Dolac)
    cathedral(c, s) {
      const w = s.w, h = s.h, wall = '#efe9da', ed = '#9a8f78'; shadow(c, w * .6, 9, .22);
      rr(c, -34, -64, 68, 64, 3, wall, ed, 1.6); poly(c, [[-38, -64], [0, -84], [38, -64]], '#8c9aa3', '#5b6b71', 1.4);
      [-24, 24].forEach((x) => { rr(c, x - 11, -h + 20, 22, h - 20, 2, wall, ed, 1.6); poly(c, [[x - 12, -h + 20], [x, -h - 22], [x + 12, -h + 20]], '#5f7a86', '#3d525c', 1.4); rr(c, x - 1, -h - 30, 2, 9, 1, '#c9a24a'); A.win(c, x - 5, -h + 34, 10, 16); });
      c.fillStyle = '#d8eaf2'; c.strokeStyle = ed; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -50, 9, 0, TAU); c.fill(); c.stroke();
      A.doorShape(c, 0, 18, 28, '#4a3a30');
      // suncobrani
      [[-w / 2 + 4, -4], [-w / 2 + 22, 4], [w / 2 - 4, -4], [w / 2 - 22, 4]].forEach((p) => { rr(c, p[0] - 1, p[1] - 14, 2, 14, 1, '#6b5a48'); c.fillStyle = '#d0474a'; c.beginPath(); c.moveTo(p[0] - 12, p[1] - 14); c.quadraticCurveTo(p[0], p[1] - 28, p[0] + 12, p[1] - 14); c.closePath(); c.fill(); c.strokeStyle = '#8a2a2a'; c.lineWidth = 1; c.stroke(); });
      plaque(c, s.emoji, -h - 46);
    },
    // Sv. Marko: krov od šarenih crepova
    stmark(c, s) {
      const w = s.w, h = s.h, wall = '#f4efe2', ed = '#a39a83'; shadow(c, w * .6, 9, .2);
      rr(c, -w / 2 + 10, -56, w - 34, 56, 3, wall, ed, 1.6);
      // krov
      const rx0 = -w / 2 + 4, rx1 = w / 2 - 18, ry = -56, rt = -96;
      c.save(); c.beginPath(); c.moveTo(rx0, ry); c.lineTo(rx0 + 18, rt); c.lineTo(rx1 - 18, rt); c.lineTo(rx1, ry); c.closePath(); c.clip();
      const cols = ['#c8453a', '#f6f1e6', '#3a6fc8', '#2f7a5d'];
      for (let y = rt, r = 0; y < ry; y += 8, r++) for (let x = rx0, k = 0; x < rx1; x += 8, k++) { c.fillStyle = cols[(k + r) % 2 ? (r % 3 === 0 ? 2 : 1) : (k % 5 === 0 ? 3 : 0)]; c.fillRect(x, y, 8, 8); }
      // dva grba
      [[-w / 2 + 40, -76, '#d0474a'], [w / 2 - 52, -76, '#3a6fc8']].forEach((g) => { rr(c, g[0] - 9, g[1] - 10, 18, 20, 5, '#fff', '#555', 1); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.fillStyle = g[2]; c.fillRect(g[0] - 8 + i * 4, g[1] - 9 + j * 4.5, 4, 4.5); } });
      c.restore(); c.strokeStyle = ed; c.lineWidth = 1.6; c.beginPath(); c.moveTo(rx0, ry); c.lineTo(rx0 + 18, rt); c.lineTo(rx1 - 18, rt); c.lineTo(rx1, ry); c.stroke();
      // zvonik
      rr(c, w / 2 - 22, -h - 4, 20, h + 4, 2, wall, ed, 1.6); poly(c, [[w / 2 - 24, -h - 4], [w / 2 - 12, -h - 28], [w / 2, -h - 4]], '#2f7a5d', '#1f4f3c', 1.4); A.win(c, w / 2 - 17, -h + 10, 10, 14);
      A.doorShape(c, -8, 18, 28, '#4a3a30'); A.win(c, -w / 2 + 18, -44, 12, 18); A.win(c, w / 2 - 44, -44, 12, 18);
      // sveće (Kamenita vrata)
      for (let i = 0; i < 4; i++) { const x = -w / 2 - 8 + i * 6; rr(c, x - 1.5, -10, 3, 10, 1, '#fffaf0', '#b9ad94', .8); ell(c, x, -12.5, 1.6, 2.6, '#f0a83a'); }
      plaque(c, s.emoji, -h - 40);
    },
    // kula Lotrščak + uspinjača
    tower(c, s) {
      const w = s.w, h = s.h, wall = '#efe6d2', ed = '#9a8f78'; shadow(c, w * .6, 9, .2);
      // uspinjača (šine nizbrdo)
      c.strokeStyle = '#6b6f73'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2 - 6, 0); c.lineTo(-10, -56); c.stroke(); c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-4, -56); c.stroke();
      c.save(); c.translate(-w / 2 + 18, -26); c.rotate(-0.95); rr(c, -11, -8, 22, 14, 3, '#3a6fc8', '#24488a', 1.2); rr(c, -8, -5, 7, 6, 1, '#cfe6f0'); rr(c, 1, -5, 7, 6, 1, '#cfe6f0'); c.restore();
      // kula
      rr(c, -6, -h, 48, h, 2, wall, ed, 1.6);
      for (let i = 0; i < 5; i++) rr(c, -6 + i * 10, -h - 8, 7, 9, 1, wall, ed, 1.2);
      A.win(c, 10, -h + 18, 14, 18); A.win(c, 10, -h + 56, 14, 18); A.doorShape(c, 18, 16, 24, '#4a3a30');
      // top
      rr(c, 40, -h + 22, 16, 6, 3, '#2a2f33'); ell(c, 60, -h + 25, 4, 4, 'rgba(240,240,240,.9)'); ell(c, 66, -h + 22, 5, 5, 'rgba(240,240,240,.7)');
      plaque(c, s.emoji, -h - 26);
    },
    bistro(c, s) { A.STYLES.shop(c, s); rr(c, -s.w / 2 - 18, -14, 14, 3, 1, '#6b5a48'); rr(c, -s.w / 2 - 12, -12, 2, 12, 1, '#6b5a48'); plaque(c, s.emoji, -s.h - 4); }
  };

  /* ---------- svet ---------- */
  let built = null;
  function nearRoad(x, y, d) { const d2 = d * d; for (let i = 0; i < RP.length; i += 2) { const dx = RP[i][0] - x, dy = RP[i][1] - y; if (dx * dx + dy * dy < d2) return true; } return false; }
  function nearBuild(x, y, pad) { for (const id in BUILD) { const b = BUILD[id]; if (x > b.x - b.w / 2 - pad && x < b.x + b.w / 2 + pad && y > b.y - b.h - pad - 24 && y < b.y + pad + 12) return true; } return false; }

  const RIVER_F = .45, RIVER_Y = pointAt(RIVER_F * LEN).y;
  const BORDER_P = pointAt(BORDER * LEN);
  const TRAM_F = .508, TRAM_Y = pointAt(TRAM_F * LEN).y;
  const decor = [];

  function build(scale) {
    if (built && built.scale === scale) return built.cv;
    A.buildSprites();
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W * scale); cv.height = Math.ceil(H * scale);
    const c = cv.getContext('2d'); c.scale(scale, scale);
    const R = rng(2026120);
    // osnova
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9e6ee'); g.addColorStop(.35, '#e6eeee'); g.addColorStop(.7, '#e8e9e2'); g.addColorStop(1, '#e3e8ea'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4200; i++) { const x = R() * W, y = R() * H; c.fillStyle = R() < .5 ? 'rgba(255,255,255,.6)' : 'rgba(160,185,205,.18)'; c.fillRect(x, y, 1.5 + R() * 2.5, 1 + R() * 1.4); }
    for (let i = 0; i < 130; i++) snowBlob(c, R() * W, R() * H, 36 + R() * 80, 9 + R() * 14);
    // tonovi zona duž puta
    const tint = { lj: ['236,206,150', .5], si: ['176,206,184', .5], hr: ['214,190,140', .55], zg: ['70,92,150', .55], back: ['176,196,188', .45] };
    for (let d = 0; d < LEN; d += 110) {
      const p = pointAt(d), t = tint[zoneAtFrac(d / LEN)];
      const rg = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 260); rg.addColorStop(0, 'rgba(' + t[0] + ',' + t[1] + ')'); rg.addColorStop(.6, 'rgba(' + t[0] + ',' + t[1] * .5 + ')'); rg.addColorStop(1, 'rgba(' + t[0] + ',0)');
      c.fillStyle = rg; c.fillRect(p.x - 260, p.y - 260, 520, 520);
    }
    // njive u Hrvatskoj (pruge pod snegom)
    const hrA = pointAt(BORDER * LEN).y + 40, hrB = pointAt(ZG * LEN).y - 140;
    for (let i = 0; i < 7; i++) {
      const fx = R() < .5 ? 24 + R() * 60 : W - 150 - R() * 40, fy = hrA + R() * (hrB - hrA - 80), fw = 90 + R() * 40, fh = 60 + R() * 30;
      if (nearRoad(fx + fw / 2, fy + fh / 2, 120) || fy > hrB) continue;
      rr(c, fx, fy, fw, fh, 8, 'rgba(255,255,255,.55)', 'rgba(120,140,110,.3)', 1.2);
      c.strokeStyle = 'rgba(130,150,120,.45)'; c.lineWidth = 2; for (let k = 8; k < fh - 4; k += 9) { c.beginPath(); c.moveTo(fx + 6, fy + k); c.lineTo(fx + fw - 6, fy + k); c.stroke(); }
    }
    // reka (Sava) + šine tramvaja
    (function () {
      const y0 = RIVER_Y;
      c.beginPath(); c.moveTo(0, y0 - 24); for (let x = 0; x <= W; x += 16) c.lineTo(x, y0 - 22 + Math.sin(x * .02) * 10); for (let x = W; x >= 0; x -= 16) c.lineTo(x, y0 + 22 + Math.sin(x * .02 + 1) * 10); c.closePath();
      const rg = c.createLinearGradient(0, y0 - 30, 0, y0 + 30); rg.addColorStop(0, '#8fc3dc'); rg.addColorStop(1, '#6aa8c8'); c.fillStyle = rg; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const x = R() * W; c.beginPath(); c.moveTo(x, y0 + (R() - .5) * 26); c.lineTo(x + 18, y0 + (R() - .5) * 26); c.stroke(); }
      // tramvajske šine
      const ty = TRAM_Y; c.strokeStyle = '#8c969b'; c.lineWidth = 2; [ty - 3, ty + 3].forEach((yy) => { c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); });
      c.strokeStyle = 'rgba(90,100,105,.5)'; c.lineWidth = 1.6; for (let x = 4; x < W; x += 9) { c.beginPath(); c.moveTo(x, ty - 5); c.lineTo(x, ty + 5); c.stroke(); }
    })();
    // brda (Slovenija)
    function mountain(x, y, w, h) { poly(c, [[x - w / 2, y], [x - w * .12, y - h], [x + w * .1, y - h * .82], [x + w / 2, y]], '#9fb0bc', '#6f8391', 1.4); poly(c, [[x - w * .2, y - h * .72], [x - w * .12, y - h], [x + w * .1, y - h * .82], [x + w * .2, y - h * .7], [x + w * .04, y - h * .6], [x - w * .06, y - h * .7]], '#fff'); }
    [[60, 760, 140, 90], [570, 520, 160, 100], [580, 1010, 150, 96], [70, 1520, 160, 100], [560, 1330, 120, 80], [40, 1000, 110, 70]].forEach((m) => mountain(m[0], m[1] + OY, m[2], m[3]));
    // put
    c.lineCap = 'round'; c.lineJoin = 'round';
    function strokePath(w, col) { c.beginPath(); RP.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    strokePath(42, 'rgba(60,80,92,.18)'); strokePath(36, '#fff'); strokePath(31, '#5e6d75'); strokePath(27, '#6b7a82');
    c.setLineDash([12, 14]); strokePath(2.2, '#f5ecd7'); c.setLineDash([]);
    // staze do zgrada
    for (const id in BUILD) { const b = BUILD[id]; c.beginPath(); c.moveTo(b.rx, b.ry); c.quadraticCurveTo(lerp(b.rx, b.x, .5), b.y + 10, b.x, b.y + 4); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#e1cfa6'; c.stroke(); }
    // most
    (function () {
      const p = pointAt(RIVER_F * LEN); let best = 0, bd = 1e9; for (let i = 0; i < RP.length; i++) { const dd = Math.abs(RP[i][1] - RIVER_Y); if (dd < bd) { bd = dd; best = i; } }
      const q = RP[best]; c.save(); c.translate(q[0], q[1]); c.rotate(p.a); rr(c, -38, -21, 76, 42, 4, '#8a6a4a', '#4d3825', 1.6);
      c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.2; for (let x = -34; x < 36; x += 6) { c.beginPath(); c.moveTo(x, -20); c.lineTo(x, 20); c.stroke(); }
      rr(c, -38, -22, 76, 4, 2, '#d8d2c0', '#7b6a55', 1); rr(c, -38, 18, 76, 4, 2, '#d8d2c0', '#7b6a55', 1);
      c.restore();
      c.save(); c.translate(q[0], q[1]); c.rotate(p.a); c.setLineDash([12, 14]); c.strokeStyle = '#f5ecd7'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-38, 0); c.lineTo(38, 0); c.stroke(); c.restore();
    })();
    // granica
    (function () {
      const b = BORDER_P; c.save(); c.translate(0, b.y);
      c.setLineDash([10, 10]); c.strokeStyle = 'rgba(31,58,47,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.stroke(); c.setLineDash([]);
      // kućice i rampa
      rr(c, b.x - 74, -34, 34, 34, 4, '#f5ecd7', '#7a6a50', 1.5); poly(c, [[b.x - 78, -34], [b.x - 57, -48], [b.x - 36, -34]], '#a8472b', '#6a2d18', 1.4); A.win(c, b.x - 66, -26, 14, 12);
      rr(c, b.x + 40, -34, 34, 34, 4, '#f5ecd7', '#7a6a50', 1.5); poly(c, [[b.x + 36, -34], [b.x + 57, -48], [b.x + 78, -34]], '#a8472b', '#6a2d18', 1.4); A.win(c, b.x + 48, -26, 14, 12);
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#d0474a'; c.fillRect(b.x - 38 + i * 6.5, -4, 6.5, 4); }
      // zastave
      [[b.x - 90, ['#fff', '#3a6fc8', '#d0474a']], [b.x + 90, ['#d0474a', '#fff', '#3a6fc8']]].forEach((f, k) => {
        c.fillStyle = '#6b6f73'; c.fillRect(f[0] - 1, -70, 2.4, 70);
        const cols = k ? ['#d0474a', '#fff', '#3a6fc8'] : ['#fff', '#3a6fc8', '#d0474a'];
        cols.forEach((cc, j) => { c.fillStyle = cc; c.fillRect(f[0] + 1, -70 + j * 6, 24, 6); }); c.strokeStyle = '#7b858b'; c.lineWidth = .8; c.strokeRect(f[0] + 1, -70, 24, 18);
      });
      c.restore();
    })();
    // stanice (zgrade)
    const order = Object.keys(BUILD).sort((a, b) => BUILD[a].y - BUILD[b].y);
    // krava, crkva, grad, tramvaj (iznad zgrada u redosledu)
    const things = [];
    function cow(x, y, f) { things.push({ y, draw() { c.save(); c.translate(x, y); c.scale(f, 1); shadow(c, 16, 4, .2); rr(c, -13, -22, 26, 14, 6, '#fff', '#5b6670', 1.2); [[-7, -17, 4], [3, -15, 3.2]].forEach((s) => ell(c, s[0], s[1], s[2], s[2] * .8, '#33383d')); rr(c, -11, -10, 3.4, 9, 1.4, '#fff', '#5b6670', 1); rr(c, 7, -10, 3.4, 9, 1.4, '#fff', '#5b6670', 1); ell(c, 15, -21, 6, 5, '#fff', '#5b6670', 1.2); ell(c, 18.5, -19.5, 3, 2.2, '#f0b8b8'); ell(c, 14.5, -22.5, 1, 1, '#222'); poly(c, [[12, -26], [14, -29], [16, -26]], '#e9e0bd'); c.restore(); } }); }
    function church(x, y) { things.push({ y, draw() { c.save(); c.translate(x, y); shadow(c, 30, 6, .2); rr(c, -18, -34, 36, 34, 3, '#f1e9d4', '#8a7e63', 1.4); poly(c, [[-22, -34], [0, -52], [22, -34]], '#a8472b', '#6a2d18', 1.4); rr(c, 16, -66, 14, 66, 2, '#f1e9d4', '#8a7e63', 1.4); poly(c, [[14, -66], [23, -90], [32, -66]], '#2f7a5d', '#1f4f3c', 1.4); A.snowRoof(c, 15, 31, -66); rr(c, 21.5, -100, 3, 10, 1, '#c9a24a'); rr(c, 18, -97, 10, 2.6, 1, '#c9a24a'); A.doorShape(c, -2, 12, 20); A.win(c, 5, -26, 8, 12); c.restore(); } }); }
    function hillCastle(x, y) { things.push({ y, draw() { c.save(); c.translate(x, y); shadow(c, 40, 8, .2); poly(c, [[-48, 0], [-26, -34], [26, -34], [48, 0]], '#aebdc6', '#7b8d97', 1.4); poly(c, [[-26, -34], [-14, -40], [14, -40], [26, -34]], '#fff'); rr(c, -22, -74, 44, 40, 2, '#e8dcc0', '#8a7e63', 1.4); [[-22, -80], [-6, -80], [10, -80]].forEach((p) => rr(c, p[0], p[1], 12, 8, 1, '#e8dcc0', '#8a7e63', 1)); rr(c, 16, -96, 14, 62, 2, '#e8dcc0', '#8a7e63', 1.4); poly(c, [[14, -96], [23, -112], [32, -96]], '#a8472b', '#6a2d18', 1.2); A.win(c, -12, -64, 10, 14); A.doorShape(c, 0, 12, 18); c.restore(); } }); }
    function tram(x, y, f) { things.push({ y: y + 40, draw() { c.save(); c.translate(x, y); c.scale(f, 1); shadow(c, 42, 5, .25); rr(c, -42, -30, 84, 28, 9, '#2a62b8', '#173f80', 1.6); rr(c, -42, -12, 84, 6, 0, '#f5ecd7'); for (let i = 0; i < 5; i++) rr(c, -36 + i * 15, -26, 11, 11, 2, '#cfe6f0', '#173f80', 1); rr(c, 32, -26, 8, 14, 3, '#cfe6f0', '#173f80', 1); c.strokeStyle = '#444'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-8, -30); c.lineTo(-2, -42); c.lineTo(10, -42); c.stroke(); c.beginPath(); c.moveTo(-30, -42); c.lineTo(42, -42); c.strokeStyle = 'rgba(80,80,80,.35)'; c.stroke(); [-28, 28].forEach((wx) => ell(c, wx, -2, 5, 5, '#2a2f33')); c.restore(); } }); }
    function charger(x, y) { things.push({ y, draw() { c.save(); c.translate(x, y); ell(c, 0, 0, 8, 2.5, 'rgba(30,50,60,.2)'); rr(c, -4, -26, 8, 26, 2, '#f5ecd7', '#1f3a2f', 1.2); rr(c, -2.5, -22, 5, 8, 1, '#2f7a5d'); c.restore(); } }); }
    // raspored neživih stvari
    const pa = (f) => pointAt(f * LEN);
    const cp1 = pa(.39), cp2 = pa(.42), ch = pa(.13), tr = pa(TRAM_F);
    cow(clamp(cp1.x - 90, 30, W - 30), cp1.y, 1); cow(clamp(cp1.x - 120, 30, W - 30), cp1.y + 22, -1);
    cow(clamp(cp2.x + 90, 30, W - 30), cp2.y + 14, -1); cow(clamp(cp2.x + 120, 30, W - 30), cp2.y + 36, 1);
    church(clamp(ch.x - 120, 40, W - 60), ch.y + 20);
    hillCastle(BUILD.peciva.x > 320 ? 80 : W - 80, BUILD.peciva.y - 24);
    tram(tr.x < 320 ? tr.x + 140 : tr.x - 140, TRAM_Y + 4, tr.x < 320 ? 1 : -1);
    charger(BUILD.auto.x + 38, BUILD.auto.y + 26); charger(BUILD.auto.x + 52, BUILD.auto.y + 28);
    things.forEach((t) => { t.fx = t.y; });

    // drveće (sprajtovi)
    const SP = A.SPRITES, placed = [];
    const things2 = [];
    function tooClose(x, y, d) { for (const p of placed) if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < d * d) return true; return false; }
    function tryTree(x, y, kind, sp) {
      if (x < 20 || x > W - 20 || y < 40 || y > H - 20) return;
      if (nearRoad(x, y, 38) || nearBuild(x, y, 30) || tooClose(x, y, sp)) return;
      if (Math.abs(y - RIVER_Y) < 40 || Math.abs(y - TRAM_Y) < 14) return;
      if (things.some((t) => Math.abs(t.y - y) < 14 && Math.abs(0) === 0 && false)) return;
      placed.push({ x, y }); things2.push({ y, kind, x });
    }
    for (let i = 0; i < 3400; i++) {
      const x = R() * W, y = 40 + R() * (H - 80), f = nearestFrac(x, y), z = zoneAtFrac(f);
      if (R() > (z === 'hr' ? .12 : z === 'zg' ? .2 : .26)) continue;
      let kind;
      if (z === 'lj') kind = R() < .45 ? 'bareM' : R() < .5 ? 'bareS' : 'pineM';
      else if (z === 'si') kind = R() < .35 ? 'pineL' : R() < .55 ? 'pineM' : 'pineS';
      else if (z === 'hr') kind = R() < .5 ? 'round' : R() < .5 ? 'roundS' : 'bareS';
      else if (z === 'zg') kind = R() < .7 ? 'pineM' : 'pineS';
      else kind = R() < .5 ? 'pineM' : R() < .5 ? 'bareM' : 'pineS';
      tryTree(x, y, kind, z === 'hr' ? 54 : 38);
    }
    // snešci, jelke, klupe, lampe
    [[60, 340 + OY], [580, 1190 + OY], [90, 2560 + OY], [560, 2800 + OY]].forEach((p) => { if (!nearRoad(p[0], p[1], 40) && !nearBuild(p[0], p[1], 20)) things2.push({ x: p[0], y: p[1], kind: 'snowman' }); });
    [[BUILD.zagreb.x + (BUILD.zagreb.x > 320 ? -100 : 100), BUILD.zagreb.y + 52, 'xmas'], [BUILD.sajam.x + (BUILD.sajam.x > 320 ? -108 : 108), BUILD.sajam.y + 30, 'xmas']].forEach((t) => { if (t[0] > 30 && t[0] < W - 30) things2.push({ x: t[0], y: t[1], kind: t[2] }); });
    [.52, .62, .67, .72, .77, .83, .89].forEach((f, i) => { const p = pointAt(f * LEN), s = i % 2 ? 1 : -1; if (!nearBuild(p.x + s * 36, p.y, 24)) things2.push({ x: p.x + s * 34, y: p.y + 4, kind: 'lamp' }); });
    function nearestFrac(x, y) { let b = 0, bd = 1e12; for (let i = 0; i < RP.length; i += 3) { const dx = RP[i][0] - x, dy = RP[i][1] - y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; b = i; } } return L[b] / LEN; }
    const all = things.map((t) => ({ y: t.y, f: t.draw })).concat(things2.map((t) => ({ y: t.y, f: () => { const s = SP[t.kind]; if (s) c.drawImage(s.cv, t.x - s.w / 2, t.y - s.h + 2, s.w, s.h); } })))
      .concat(order.map((id) => ({ y: BUILD[id].y, f: () => { const b = BUILD[id], st = window.STOPS[b.i], sp = SPEC[id]; c.save(); c.translate(b.x, b.y); (DRAW[st.style] || A.STYLES.shop)(c, Object.assign({ emoji: st.emoji, sign: st.sign }, sp)); c.restore(); } })));
    all.sort((a, b) => a.y - b.y).forEach((o) => o.f());
    // svetla prozora (za živi sloj)
    built = { scale, cv };
    return cv;
  }

  window.Route = { W, H, LEN, RP, L, pointAt, BUILD, PICK, FR, BORDER, ZONES, zoneAtFrac, drawCar, build, SPEC };
})();
