// Кузова и рамы. Основные размеры — из альбома-справочника 002И-2006 ПКБ ЦВ (см. spec у каждого вагона).

const arcP = (hw, ye, yt, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const z = -hw + 2 * hw * i / n; return [z, ye + (yt - ye) * (1 - Math.abs(z / hw) ** 2.3)]; });
function roof(a, m, x0, x1, hw, ye, yt, pitch = 700, rib = 34) {
  const o = arcP(hw, ye, yt), i = arcP(hw - 4, ye - 6, yt - 6), len = x1 - x0, xc = (x0 + x1) / 2;
  a.ext(m, o.concat(i.reverse()), len, 'zy', xc);
  const r = arcP(hw + 6, ye - 4, yt + rib - 6), q = arcP(hw, ye - 4, yt - 4), n = Math.round(len / pitch);
  for (let k = 0; k <= n; k++) a.ext(m, r.concat(q.slice().reverse()), 60, 'zy', x0 + 30 + (len - 60) * k / n);
}
const wallV = (y0, y1, z, amp, pitch, t = 5, flat = .5) => wave(y0, y1, pitch, amp, t, flat).map(([y, d]) => [z + d, y]); // лист с горизонтальными гофрами
const post = (a, m, x, y0, y1, z, w = 110, d = 80) => a.at([x, (y0 + y1) / 2, z], () => a.ext(m, SEC.O(d, w, 7), y1 - y0, 'xz'));
function ladder(a, m, x, z, y0, y1, ax = 'z', w = 400, st = 300) {
  const P = (u, y) => ax === 'z' ? [x + u, y, z] : [x, y, z + u];
  for (const s of [-1, 1]) a.rod(m, P(s * w / 2, y0), P(s * w / 2, y1), 13); for (let y = y0 + 60; y < y1; y += st) a.rod(m, P(-w / 2, y), P(w / 2, y), 10);
  for (const y of [y0 + 100, y1 - 100]) for (const s of [-1, 1]) { const p = P(s * w / 2, y); a.rod(m, p, ax === 'z' ? [p[0], y, z - 90] : [x - Math.sign(x) * 90, y, p[2]], 9); }
}
function running(a, w) { // тележки и автосцепки по концам
  const { base, L } = w.spec; a.ends(e => { const T = e > 0 ? 'Тележка 1' : 'Тележка 2'; a.pre = T + ' · '; a.at([base / 2, 0, 0], () => w.bogie(a)); a.pre = e > 0 ? 'Конец 1 · ' : 'Конец 2 · '; a.at([L / 2, 0, 0], () => { coupler(a, (L - (w.spec.Lc || w.spec.Lf)) / 2, 175, { noAir: !!w.air }); if (w.air) a.at([0, Y_CPL, 0], () => w.air(a, (L - (w.spec.Lc || w.spec.Lf)) / 2)); }); a.pre = ''; }); if (w.midBogie) { a.pre = 'Тележка средняя · '; w.midBogie(a); a.pre = ''; }
}
const shift = (N, n, x = 0, y = 0, z = 0) => N[n] && N[n].position.set(N[n].userData.b[0] + x, N[n].userData.b[1] + y, N[n].userData.b[2] + z);
const rot = (N, n, ax, v) => N[n] && (N[n].rotation[ax] = v);
const D2R = Math.PI / 180;

const WAGONS = [
// ============================================================ КРЫТЫЙ
{
  id: 'boxcar', name: 'Крытый', model: '11-280', num: '2476135', maker: 'ОАО «Алтайвагон», с 1991 г.', src: 'рис. 17', bogie: bogie18100, sb: [4, 20],
  use: 'Штучные, зерновые и другие грузы, которые нужно защищать от осадков.',
  spec: { L: 16970, Lf: 15750, base: 12240, W: 3266, H: 4693, floor: 1286, q: 68, tare: 27, axles: 4, axle: 23.5, lin: 5.54, V: 138, gab: '1-ВМ (0-Т)' },
  extra: [['Кузов внутри, длина × ширина', '15 724 × 2764 мм'], ['Дверной проём в свету', '3802 × 2334 мм'], ['Загрузочные люки в боковых стенах', '4 шт., 614 × 365 мм'], ['Площадь пола', '43,5 м²']],
  acts: [{ name: 'Двери', fn: (N, t) => { for (const s of ['R', 'L']) { shift(N, 'd1' + s, t * 1890); shift(N, 'd2' + s, -t * 1890); } } }, { name: 'Боковые люки', fn: (N, t) => { for (let i = 0; i < 4; i++) rot(N, 'hw' + i, 'x', (i < 2 ? -1 : 1) * t * 2.6); } }],
  marks: { z: 1424, num: [-5300, 3100, 290], data: [5300, 2750, 130] },
  build(a) {
    const P = paint(0x6b3023), s = this.spec, X = 7875, zw = 1404;
    frame(a, { base: s.base, Lf: s.Lf, W: 2900, cross: [-3700, -1900, 0, 1900, 3700] }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf });
    a.part('floor'); for (let i = 0; i < 19; i++) a.box(MAT.wood, 15720, 50, 143, 0, 1261, -1310 + i * 145.5);
    a.both(q => {
      const Q = q > 0 ? 'правая' : 'левая', S = q > 0 ? 'R' : 'L';
      a.part('sidewall', Q);
      for (const e of [1, -1]) { const w = X - 1901, c = e * (1901 + w / 2); a.ext(P, wallV(1240, 4190, zw, 16, 420, 4), w, 'zy', c); a.box(MAT.wood, w - 30, 1500, 12, c, 2040, 1388); }
      a.box(P, 3802, 570, 8, 0, 3905, zw); a.box(P, 15750, 110, 70, 0, 4180, 1432); a.box(P, 15750, 12, 90, 0, 1240, 1440);
      a.part('post', Q); for (const x of [2050, 3250, 4500, 6120, 7780]) for (const e of [1, -1]) post(a, P, e * x, 1235, 4130, zw, x === 7780 ? 80 : 110, 76);
      a.part('doorrail', Q); a.box(MAT.steel, 7900, 60, 16, 0, 3690, 1560); a.box(MAT.steel, 7900, 12, 50, 0, 3724, 1540); a.box(MAT.steel, 7900, 46, 14, 0, 1262, 1540); for (let x = -3800; x <= 3800; x += 950) { a.box(P, 40, 120, 90, x, 3700, 1510); a.box(P, 40, 60, 60, x, 1255, 1505); }
      for (const [i, e] of [[1, 1], [2, -1]]) {
        a.node('d' + i + S, [e * 955, 2470, 1530]); a.part('door', Q + ' сторона, створка ' + i, 'd' + i + S);
        const c = e * 955; a.ext(P, wallV(1300, 3640, 1520, 22, 300, 4), 1900, 'zy', c); for (const y of [1310, 3640]) a.box(P, 1904, 70, 36, c, y, 1530); for (const k of [-1, 1]) a.box(P, 60, 2360, 40, c + k * 922, 2470, 1531);
        a.part('roller', Q + ', створка ' + i, 'd' + i + S); for (const k of [-1, 1]) { a.cyl(MAT.steel, 46, 26, 'z', c + k * 700, 3765, 1545); a.box(MAT.steel, 90, 190, 12, c + k * 700, 3690, 1580); }
        a.box(MAT.steel, 30, 26, 60, c + e * 500, 2300, 1590); a.pipe(MAT.steel, [[c - e * 640, 2150, 1545], [c - e * 640, 2150, 1610], [c - e * 640, 2480, 1610], [c - e * 640, 2480, 1545]], 10);
      }
      a.part('doorlock', Q, 'd1' + S); a.box(MAT.steel, 340, 60, 14, 60, 2250, 1566); a.cyl(MAT.steel, 34, 24, 'z', 210, 2250, 1576); a.rod(MAT.steel, [-60, 2250, 1582], [-60, 2130, 1582], 12); a.cyl(MAT.steel, 14, 74, 'z', -90, 2250, 1590);
      a.part('doorstop', Q); for (const e of [-1, 1]) a.box(MAT.steel, 72, 130, 74, e * 3930, 3660, 1550);
      [5200, -5200].forEach((x, i) => { const n = a.node('hw' + (q > 0 ? i : i + 2), [x, 3930, zw + 20]); a.part('sidehatch', Q + ', люк ' + (i + 1), n); a.box(P, 690, 440, 8, x, 3710, zw + 28); a.box(P, 614, 365, 14, x, 3710, zw + 36); a.cyl(MAT.steel, 10, 700, 'x', x, 3930, zw + 34); a.box(MAT.steel, 40, 90, 24, x, 3500, zw + 44); });
      a.part('ladder', Q); ladder(a, MAT.white, -7500, 1500, 600, 4250);
    });
    a.ends(e => {
      a.part('endwall', e > 0 ? 'конец 1' : 'конец 2'); const pr = arcP(1400, 4190, 4600).concat([[1400, 1240], [-1400, 1240]]); a.ext(P, pr, 5, 'zy', X - 8);
      a.at([X - 5, 0, 0], () => { const w = wave(1300, 4180, 320, 48, 4).map(([y, d]) => [d, y]); a.ext(P, w, 2760, 'xy'); }); for (const z of [-1380, -480, 480, 1380]) a.box(P, 80, 2940, 60, X + 15, 2710, z);
    });
    a.part('roof'); roof(a, P, -X, X, 1475, 4200, 4622, 760, 36);
    a.part('catwalk'); for (const z of [-150, 0, 150]) a.box(MAT.wood, 15500, 30, 130, 0, 4678, z); for (let i = 0; i < 12; i++) a.box(P, 50, 40, 420, -7300 + i * 1327, 4646, 0);
  }
},
// ============================================================ ПОЛУВАГОН
{
  id: 'gondola', name: 'Полувагон', model: '12-132', num: '6157489', maker: 'ФГУП ПО «Уралвагонзавод»', src: 'рис. 74', bogie: bogie18100, sb: [4, 20],
  use: 'Сыпучие, навалочные, штабельные и штучные грузы без защиты от осадков. Разгрузка через 14 люков в полу.',
  spec: { L: 13920, Lf: 12780, base: 8650, W: 3158, H: 3800, floor: 1435, q: 70, tare: 24, axles: 4, axle: 23.5, V: 88 },
  extra: [['Кузов внутри, длина × ширина × высота', '12 750 × 2911 × 2365 мм'], ['Разгрузочные люки', '14 шт.'], ['Угол открывания люков', '31° средние, 22° над тележкой, 27° над тормозным цилиндром'], ['До нижней обвязки от УГР', '1415 мм'], ['Площадь пола', '37,1 м²']],
  acts: [{ name: 'Крышки люков', fn: (N, t) => { for (let i = 0; i < 14; i++) rot(N, 'gh' + i, 'x', (i < 7 ? 1 : -1) * t * ([0, 6].includes(i % 7) ? 22 : i % 7 === 3 ? 27 : 31) * D2R); } }],
  marks: { z: 1462, num: [-3460, 2950, 253], data: [3460, 2950, 140] },
  build(a) {
    const P = paint(0x633a30), s = this.spec, X = 6390, B = [865, 2595, 4325], dH = s.H - 3800;
    frame(a, { base: s.base, Lf: s.Lf, W: 3040, top: 1405, cross: [-2595, -865, 865, 2595], sideH: 150, mat: P, cw: 200 }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf });
    a.part('floor', 'концевые листы'); a.ends(() => { a.box(P, 250, 8, 2900, 6262, 1434, 0); a.box(P, 90, 8, 2900, 4560, 1434, 0); }); a.part('hatchhinge'); a.bar(P, SEC.I(60, 200, 12, 12), 12700, 'x', 0, 1440, 0);
    const C = [-5360, -3460, -1730, 0, 1730, 3460, 5360];
    a.both(q => {
      const Q = q > 0 ? 'правая сторона' : 'левая сторона';
      C.forEach((x, i) => {
        const n = a.node('gh' + ((q > 0 ? 0 : 7) + i), [x, 1428, 190]); a.part('hatch', Q + ', люк ' + (i + 1), n);
        a.box(P, 1540, 8, 1290, x, 1432, 840); const w = wave(-740, 740, 370, 38, 5).map(([u, v]) => [x + u, 1428 - v]); a.ext(P, w, 1200, 'xy', 840); a.box(P, 1540, 70, 10, x, 1396, 1482); a.box(P, 1540, 60, 10, x, 1400, 196);
        for (const k of [-500, 500]) { a.box(MAT.cast2, 70, 40, 130, x + k, 1424, 215); a.cyl(MAT.steel, 15, 90, 'x', x + k, 1424, 180); a.box(MAT.cast2, 90, 46, 90, x + k, 1392, 1500); }
        a.part('hatchlock', Q + ', люк ' + (i + 1)); for (const k of [-500, 500]) { a.ext(MAT.cast2, [[1505, 1350], [1575, 1330], [1579, 1450], [1545, 1470], [1540, 1392], [1505, 1384]], 46, 'zy', x + k, { bevel: 4 }); a.cyl(MAT.steel, 14, 74, 'x', x + k, 1440, 1560); a.box(MAT.steel, 40, 60, 16, x + k + 50, 1440, 1566); }
      });
      a.part('torsion', Q); for (const x of C) { a.rod(MAT.spring, [x - 700, 1385, 236], [x + 700, 1385, 236], 13); a.box(MAT.steel, 26, 60, 26, x - 700, 1392, 236); }
      a.part('sidewall', Q); a.ext(P, wallV(1440, 3640 + dH, 1458, -22, 550, 5, .72), 12760, 'zy', 0);
      a.part('lowersill', Q); a.at([0, 1415, 1452], () => a.bar(P, SEC.L(160, 100, 12), 12780, 'x', 0, 0, 0, 1));
      a.part('upperrail', Q); a.ext(P, rnd([[1440, 3640 + dH], [1579, 3640 + dH], [1579, 3800 + dH], [1440, 3800 + dH]], 22), 12780, 'zy', 0);
      a.part('post', Q); for (const x of [...B, 6290]) for (const e of [1, -1]) { post(a, P, e * x, 1420, 3645 + dH, 1458, x === 4325 ? 170 : 130, 112); a.box(P, 200, 150, 10, e * x, 1490, 1575); }
      a.part('ladder', Q); ladder(a, MAT.white, -5900, 1600 - 50, 560, 3600, 'z', 330);
    });
    a.ends(e => {
      a.part('endwall', e > 0 ? 'конец 1' : 'конец 2'); a.at([X - 10, 0, 0], () => a.ext(P, wave(1440, 3640 + dH, 550, 40, 6, .6).map(([y, d]) => [d, y]), 2904, 'xy'));
      a.box(P, 120, 154, 3030, X - 20, 3720 + dH, 0); for (const y of [2050, 2850]) a.at([X, y, 0], () => a.ext(P, SEC.O(75, 150, 7).map(([u, v]) => [v, u]), 2900, 'xy')); for (const z of [-900, 900]) a.at([X, 0, z], () => a.ext(P, SEC.O(75, 120, 7).map(([u, v]) => [v, u]), 2200, 'xz', 2540));
      a.part('ladder', 'торец'); ladder(a, MAT.white, X + 130, -1150, 1500, 3650 + dH, 'x', 330);
    });
  }
},
// ============================================================ ПЛАТФОРМА
{
  id: 'flatcar', name: 'Платформа', model: '13-401', num: '4229371', maker: 'Днепровагонмаш, Стахановский ВСЗ, 1964–1985', src: 'рис. 172', bogie: bogie18100, sb: [4, 20],
  use: 'Колёсная и гусеничная техника, штучные и лесные грузы, металлоконструкции.',
  spec: { L: 14620, Lf: 13400, base: 9720, W: 3140, H: 1810, floor: 1310, q: 70, tare: 20.92, axles: 4, axle: 22.73, lin: 6.22, gab: '0-ВМ (01-Т)' },
  extra: [['Кузов внутри, длина × ширина', '13 300 × 2770 мм'], ['Продольные борта', '8 шт., высота 500 мм'], ['Торцовые борта', '2 шт., высота 400 мм'], ['Пол с открытыми бортами', '13 400 × 2870 мм, 36,8 м²']],
  acts: [{ name: 'Борта', fn: (N, t) => { for (let i = 0; i < 8; i++) rot(N, 'sb' + i, 'x', (i < 4 ? 1 : -1) * t * Math.PI); rot(N, 'eb1', 'z', -t * Math.PI / 2); rot(N, 'eb2', 'z', t * Math.PI / 2); } }],
  marks: { z: 1441, num: [-2200, 1560, 200], data: [2250, 1560, 78], node: ['sb1', 'sb2', 'sb5', 'sb6'] },
  build(a) {
    const P = paint(0x633427), s = this.spec;
    frame(a, { base: s.base, Lf: s.Lf, W: 2870, top: 1245, noSide: true, cross: [-3400, -1700, 0, 1700, 3400] }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf });
    a.part('sidesill'); const f = sym([[0, 650], [2500, 650], [3700, 900], [6690, 960], [6690, 1245], [0, 1245]]);
    for (const z of [-1360, 1360]) { a.ext(P, f, 10, 'xy', z); a.ext(P, f, 150, 'xy', z, { holes: [inset(f, 16)] }); for (let x = -6000; x <= 6000; x += 1500) a.box(P, 13, Math.abs(x) < 3000 ? 560 : 260, 140, x, Math.abs(x) < 3000 ? 950 : 1090, z); }
    a.part('floor'); for (let i = 0; i < 88; i++) a.box(MAT.wood, 148, 55, 2850, -6620 + i * 152.2, 1282, 0);
    a.part('floorsteel'); a.box(MAT.steel, 6300, 6, 520, 0, 1311, 0);
    let k = 0; a.both(q => {
      const Q = q > 0 ? 'правая сторона' : 'левая сторона';
      [-4990, -1665, 1665, 4990].forEach((x, i) => {
        const n = a.node('sb' + (k++), [x, 1290, 1424]); a.part('board', Q + ', борт ' + (i + 1), n);
        a.ext(P, wave(1330, 1790, 230, 26, 5, .4).map(([y, d]) => [1412 + d, y]), 3270, 'zy', x); a.box(P, 3280, 40, 44, x, 1790, 1416); a.box(P, 3280, 50, 30, x, 1335, 1412); for (const e of [-1, 1]) a.box(P, 40, 480, 40, x + e * 1620, 1562, 1416);
        a.part('boardhinge', Q + ', борт ' + (i + 1), n); for (const e of [-1100, 0, 1100]) { a.box(MAT.steel, 70, 300, 12, x + e, 1440, 1444); a.cyl(MAT.steel, 17, 100, 'x', x + e, 1290, 1444); }
        a.part('boardlock', Q + ', борт ' + (i + 1)); for (const e of [-1, 1]) { a.ext(MAT.cast2, [[1440, 1330], [1500, 1330], [1470, 1470], [1440, 1470]], 46, 'zy', x + e * 1500, { bevel: 4 }); a.box(MAT.steel, 14, 90, 60, x + e * 1500 + 34, 1350, 1470); }
      });
      a.part('stakepocket', Q); for (let i = 0; i < 8; i++) { const x = -5950 + i * 1700; a.at([x, 1180, 1495], () => { const o = rnd([[-75, -65], [75, -65], [75, 65], [-75, 65]], 14); a.ext(MAT.cast2, o, 150, 'xz', 0, { holes: [rnd([[-56, -46], [56, -46], [56, 48], [-56, 48]], 10)] }); a.box(MAT.cast2, 200, 120, 14, 0, 0, -72); }); }
      a.part('tierings', Q); for (const x of [-4200, -2500, 2500, 4200]) a.tor(MAT.steel, 46, 11, 'z', x, 1120, 1462);
    });
    a.ends(e => { const n = a.node('eb' + (e > 0 ? 1 : 2), [6700, 1300, 0]); a.part('endboard', e > 0 ? 'конец 1' : 'конец 2', n); a.ext(P, wave(1330, 1690, 180, 24, 5, .4).map(([y, d]) => [6682 + d, y]), 2740, 'xy'); a.box(P, 40, 40, 2750, 6686, 1690, 0); a.box(P, 30, 50, 2750, 6686, 1335, 0); for (const z of [-1000, 0, 1000]) { a.box(MAT.steel, 12, 280, 70, 6714, 1430, z); a.cyl(MAT.steel, 16, 90, 'z', 6714, 1296, z); } a.part('endbracket', e > 0 ? 'конец 1' : 'конец 2'); for (const z of [-900, 900]) a.box(P, 200, 26, 60, 6790, 1262, z); });
  }
},
// ============================================================ ЦИСТЕРНА
{
  id: 'tank', name: 'Цистерна', model: '15-1443', num: '7384216', maker: 'ОАО «Азовмаш»', src: 'рис. 375', bogie: bogie18100, sb: [4, 14],
  use: 'Бензин и светлые нефтепродукты. Нижний слив через универсальный сливной прибор.',
  spec: { L: 12020, Lf: 10800, base: 7800, H: 4615, W: 3230, tare: 23.2, axles: 4, V: 73.1 },
  extra: [['Внутренний диаметр котла', '3000 мм'], ['Наружная длина котла', '10 770 мм'], ['Ширина', '3230 мм — по модификации 15-1443-02'], ['Люк-лаз', 'диаметр 570 мм']],
  acts: [{ name: 'Крышка люка', fn: (N, t) => rot(N, 'lid', 'x', -t * 1.9) }, { name: 'Крышка сливного прибора', fn: (N, t) => rot(N, 'dcap', 'x', t * 1.8) }],
  marks: { z: 1514, num: [-2900, 2950, 400], data: [2900, 2980, 140], curve: [2771, 1513] },
  build(a) {
    const P = paint(0x9a9f9f, .55), s = this.spec, yc = 2771, R = 1511, H = 4885;
    frame(a, { base: s.base, Lf: s.Lf, W: 2900, noSide: true }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf, xc: -1350, zr: 300, yRod: 838, hand: true, zW: 1250 });
    a.part('shell'); const pr = [[0, -5385]]; for (let i = 1; i <= 12; i++) { const t = i / 12 * Math.PI / 2; pr.push([R * Math.sin(t), -H - 500 * Math.cos(t)]); } a.lat(P, pr.concat(pr.slice().reverse().map(([r, t]) => [r, -t])), 'x', 0, yc, 0, 128);
    for (const x of [-H, -2440, 2440, H]) a.tor(P, R + 1, 5, 'x', x, yc, 0); for (const z of [.55, -.55]) a.rod(P, [-H, yc - R * Math.cos(z), R * Math.sin(z)], [H, yc - R * Math.cos(z), R * Math.sin(z)], 5);
    a.part('armorsheet'); { const p = []; for (let i = 0; i <= 16; i++) { const t = -.62 + 1.24 * i / 16; p.push([(R + 5) * Math.sin(t), yc - (R + 5) * Math.cos(t)]); } for (let i = 16; i >= 0; i--) { const t = -.62 + 1.24 * i / 16; p.push([(R - .5) * Math.sin(t), yc - (R - .5) * Math.cos(t)]); } a.ext(P, p, 2 * H - 40, 'zy'); }
    a.ends(e => {
      const E = e > 0 ? 'конец 1' : 'конец 2', X = s.base / 2, seat = r => { const p = []; for (let i = 0; i <= 18; i++) { const t = -.95 + 1.9 * i / 18; p.push([r * Math.sin(t), yc - r * Math.cos(t)]); } return p; };
      a.part('saddle', E); const S = seat(R + 62).concat([[1240, 1700], [1000, 1236], [-1000, 1236], [-1240, 1700]]); for (const x of [-150, 150]) a.ext(MAT.frame, S, 12, 'zy', X + x); for (const z of [-900, -480, 480, 900]) a.box(MAT.frame, 300, z * z > 5e5 ? 330 : 90, 12, X, z * z > 5e5 ? 1390 : 1270, z);
      a.part('woodblock', E); const n = 8; for (let i = 0; i < n; i++) { const t = -.86 + 1.72 * i / (n - 1); if (Math.abs(t) < .16) continue; a.at([X, yc, 0, t, 0, 0], () => a.box(MAT.wood, 330, 60, 270, 0, -(R + 34), 0)); }
      for (const dx of [-560, 560]) { a.part('strap', E + (dx > 0 ? ', наружный' : ', внутренний')); const rot0 = -Math.PI * .5 + .95; a.at([X + dx, yc, 0], () => { const p = [], q = []; for (let i = 0; i <= 48; i++) { const t = .93 + (2 * Math.PI - 1.86) * i / 48; p.push([(R + 12) * Math.sin(t), -(R + 12) * Math.cos(t)]); q.push([(R + 2) * Math.sin(t), -(R + 2) * Math.cos(t)]); } a.ext(MAT.steel, p.concat(q.reverse()), 90, 'zy'); }); a.both(() => { const t = .93, y = yc - (R + 8) * Math.cos(t), z = (R + 8) * Math.sin(t); a.rod(MAT.steel, [X + dx, y + 30, z], [X + dx, 1230, z - 200], 15); a.cyl(MAT.steel, 26, 30, 'y', X + dx, 1212, z - 200, { seg: 6 }); a.box(MAT.steel, 110, 60, 60, X + dx, y, z); a.box(MAT.frame, 160, 14, 160, X + dx, 1236, z - 200); a.box(MAT.frame, 90, 90, 900, X + dx, 1185, 640); }); }
    });
    a.part('midfix'); for (const x of [-560, 560]) a.both(() => { a.ext(MAT.frame, [[x - 150, 1236], [x + 150, 1236], [x + 110, 1330], [x - 110, 1330]], 14, 'xy', 260); a.box(MAT.steel, 300, 20, 120, x, 1244, 240); for (const k of [-90, 0, 90]) a.bolt(MAT.steel, 17, 'y', x + k, 1262, 300); });
    a.part('manhole'); a.lat(P, [[285, 4240], [285, 4440], [330, 4440], [330, 4462], [300, 4462]], 'y', 0, 0, 0, 48); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; a.rod(MAT.steel, [318 * Math.cos(t), 4420, 318 * Math.sin(t)], [318 * Math.cos(t), 4520, 318 * Math.sin(t)], 11); a.cyl(MAT.steel, 24, 26, 'y', 318 * Math.cos(t), 4512, 318 * Math.sin(t), { seg: 6 }); }
    a.node('lid', [0, 4470, -345]); a.part('lid', '', 'lid'); a.lat(P, [[340, 4464], [340, 4484], [300, 4490], [160, 4540], [0, 4552]], 'y', 0, 0, 0, 48); a.pipe(MAT.steel, [[-90, 4535, 150], [-90, 4600, 150], [90, 4600, 150], [90, 4535, 150]], 12); a.box(MAT.steel, 60, 24, 110, 0, 4478, -330); a.tor(MAT.rubber, 292, 9, 'y', 0, 4462, 0);
    a.part('safetyvalve'); a.at([900, 0, 0], () => { a.cyl(P, 110, 60, 'y', 0, 4300, 0); a.cyl(MAT.cast2, 80, 130, 'y', 0, 4380, 0); a.cyl(MAT.cast2, 120, 40, 'y', 0, 4465, 0, { r2: 80 }); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; a.bolt(MAT.steel, 14, 'y', 92 * Math.cos(t), 4336, 92 * Math.sin(t)); } });
    a.part('platform'); a.both(() => { for (const x of [-700, 700]) a.box(P, 1000, 26, 460, x, 4270, 560); a.box(P, 480, 26, 300, 0, 4250, 700); for (const x of [-1180, -400, 400, 1180]) a.rod(MAT.white, [x, 4260, 790], [x, 4500, 850], 13); a.rod(MAT.white, [-1180, 4500, 850], [-400, 4500, 850], 13); a.rod(MAT.white, [400, 4500, 850], [1180, 4500, 850], 13); for (const x of [-1100, 1100]) a.rod(P, [x, 4260, 760], [x, 3900, 960], 14); });
    a.part('ladder', 'наружная'); a.both(() => { const pt = [[1575, 760], [1575, 2771], [1500, 3270], [1230, 3830], [830, 4280]]; for (const x of [-210, 210]) a.pipe(MAT.white, pt.map(([z, y]) => [x, y, z]), 15, { R: 300 }); for (let i = 0; i < 12; i++) { const y = 860 + i * 290, z = y < 2771 ? 1575 : Math.sqrt(Math.max(0, 1590 ** 2 - (y - 2771) ** 2)); if (y < 4180) a.box(MAT.white, 420, 24, 60, 0, y, z); } for (const y of [1150, 1240]) a.box(MAT.frame, 414, 16, 1000, 0, y, 1070); });
    a.part('drain'); a.cyl(P, 170, 130, 'y', 0, 1235, 0); a.cyl(MAT.cast2, 124, 330, 'y', 0, 1020, 0); a.cyl(MAT.cast2, 165, 34, 'y', 0, 1150, 0); a.cyl(MAT.cast2, 150, 40, 'y', 0, 845, 0); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; a.bolt(MAT.steel, 15, 'y', 145 * Math.cos(t), 1126, 145 * Math.sin(t)); }
    a.node('dcap', [0, 815, -165]); a.part('draincap', '', 'dcap'); a.cyl(MAT.cast2, 158, 30, 'y', 0, 808, 0); a.box(MAT.steel, 60, 20, 380, 0, 786, 0); a.cyl(MAT.steel, 22, 60, 'y', 0, 770, 0, { seg: 6 });
    a.part('drainrod'); a.rod(MAT.steel, [0, 1250, 0], [0, 4430, 0], 16); a.box(MAT.steel, 260, 26, 40, 0, 4420, 0);
  }
},
// ============================================================ ХОППЕР
{
  id: 'hopper', name: 'Хоппер', model: '19-752', num: '9508163', maker: 'ОАО «КВСЗ», с 1982 г.', src: 'рис. 45', bogie: bogie18100, sb: [4, 14],
  use: 'Зерно и другие пищевые сыпучие грузы насыпью. Загрузка через крышу, самотёчная выгрузка через нижние люки.',
  spec: { L: 14720, Lf: 13500, base: 10500, W: 3240, H: 4565, q: 70, tare: 23, axles: 4, axle: 23.25, lin: 6.25, V: 94, gab: '1-ВМ (0-Т)' },
  extra: [['Длина по верхней обвязке', '10 900 мм'], ['Ширина по крыше / по стойкам', '3010 / 3240 мм'], ['Загрузочные люки', '4 шт., 1592 × 562 мм'], ['Разгрузочные люки', '6 шт., 1080 × 475 мм'], ['Наклон торцовых стен / бункеров', '65° / 55°'], ['До разгрузочных устройств от УГР', '350 мм']],
  acts: [{ name: 'Загрузочные люки', fn: (N, t) => { for (let i = 0; i < 4; i++) rot(N, 'tl' + i, 'x', -t * 2); } }, { name: 'Разгрузочные люки', fn: (N, t) => { for (let i = 0; i < 6; i++) rot(N, 'bl' + i, 'x', (i < 3 ? 1 : -1) * t * 1.05); } }],
  marks: { z: 1514, num: [-2350, 3050, 250], data: [2350, 3050, 130] },
  build(a) {
    const P = paint(0xb9985a, .55), s = this.spec, z1 = 1505, C = [-3400, 0, 3400];
    frame(a, { base: s.base, Lf: s.Lf, W: 2900, noSide: true });
    // Тормозное оборудование — на концевой площадке
    a.at([6150, 1470, 560, 0, Math.PI, 0], () => cylBody(a, '', 380)); a.part('cylbracketB'); a.box(MAT.frame, 260, 40, 420, 6150, 1256, 560);
    a.part('hlever', 'передаточный рычаг'); a.flat(MAT.brake, [5770, 1520, 560], [5770, 800, 330], 90, 16); a.cyl(MAT.steel, 26, 120, 'x', 5770, 1470, 560); a.cyl(MAT.steel, 26, 120, 'x', 5770, 830, 340);
    a.part('rods', 'главная тяга'); a.rod(MAT.brake, [5770, 838, 330], [5250 - 285 - 200, 838, 150], 17); a.rod(MAT.brake, [4680, 838, 60], [-4965, 838, 60], 17);
    a.part('regulator'); a.rod(MAT.brake, [2100, 838, 60], [2620, 838, 60], 56, 24); a.rod(MAT.steel, [2620, 838, 60], [2760, 838, 60], 32);
    a.part('reservoir'); a.cyl(MAT.brake, 150, 800, 'z', 5900, 1420, -650); for (const q of [-1, 1]) a.sph(MAT.brake, 150, 5900, 1420, -650 + q * 400, [1, 1, .45]); for (const q of [-250, 250]) a.box(MAT.frame, 260, 60, 50, 5900, 1262, -650 + q);
    a.at([6420, 1420, -520, 0, Math.PI / 2, 0], () => { distBody(a); a.part('cylbracketB'); a.box(MAT.frame, 340, 40, 260, 0, -150, 0); });
    a.part('airline'); a.pipe(MAT.brake, [[6770, 965, -330], [5900, 965, -330], [4600, 965, -235], [-4600, 965, -235], [-5900, 965, 330], [-6770, 965, 330]], 21, { R: 160 }); a.part('branch', 'к воздухораспределителю'); a.pipe(MAT.brake, [[6420, 965, -330], [6420, 1300, -330], [6420, 1330, -420]], 14); a.part('branch', 'к цилиндру'); a.pipe(MAT.brake, [[6420, 1460, -300], [6420, 1700, 0], [6250, 1700, 560], [6250, 1660, 560]], 14); a.part('branch', 'к запасному резервуару'); a.pipe(MAT.brake, [[6420, 1360, -760], [6180, 1360, -800], [6040, 1400, -800]], 14);
    a.part('autoregime'); a.cyl(MAT.brake, 62, 150, 'y', 5580, 980, 400); a.cyl(MAT.brake, 78, 60, 'y', 5580, 1070, 400); a.cyl(MAT.steel, 22, 130, 'y', 5580, 850, 400); a.box(MAT.frame, 80, 24, 700, 5580, 775, 400);
    a.part('handbrake'); a.tor(MAT.red, 190, 14, 'x', 6620, 1900, 900); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; a.rod(MAT.red, [6620, 1900, 900], [6620, 1900 + 190 * Math.sin(t), 900 + 190 * Math.cos(t)], 9); } a.rod(MAT.brake, [6620, 1900, 900], [6620, 1240, 900], 20);
    // Кузов
    a.both(q => {
      const Q = q > 0 ? 'правая' : 'левая';
      a.part('sidewall', Q); a.face(P, [[-4483, 1664, z1], [4483, 1664, z1], [5450, 3739, z1], [5450, 4250, z1], [-5450, 4250, z1], [-5450, 3739, z1]], 6);
      a.part('post', Q); for (const x of [-4200, -3000, -1700, -600, 600, 1700, 3000, 4200]) post(a, P, x, 1690, 4215, z1 + 2, 110, 96); a.box(P, 10900, 110, 70, 0, 4235, 1530); a.box(P, 8980, 130, 60, 0, 1690, 1530);
      C.forEach((c, i) => {
        const e0 = i === 0, e1 = i === 2, sl = (y, end) => 540 + (y - 500) / (end ? 2.145 : 1.428);
        a.part('bunker', Q + ' сторона, бункер ' + (i + 1));
        a.face(P, [[c - 540, 500, 690], [c + 540, 500, 690], [c + sl(1664, e1), 1664, z1], [c - sl(1664, e0), 1664, z1]], 6);
        a.face(P, [[c + 540, 500, 215], [c - 540, 500, 215], [c - sl(1250, e0), 1250, 215], [c + sl(1250, e1), 1250, 215]], 6);
        for (const [e, end] of [[1, e1], [-1, e0]]) { const f = y => c + e * sl(y, end); a.face(P, end ? [[f(500), 500, 215], [f(500), 500, 690], [f(1664), 1664, z1], [f(3739), 3739, z1], [f(3739), 3739, 0], [f(1250), 1250, 0], [f(1250), 1250, 215]] : [[f(500), 500, 215], [f(500), 500, 690], [f(1664), 1664, z1], [c + e * 1700, 2156, z1], [c + e * 1700, 2156, 0], [f(1250), 1250, 0], [f(1250), 1250, 215]], 6); }
        a.box(P, 1120, 60, 8, c, 480, 696); a.box(P, 1120, 60, 8, c, 480, 210);
        const n = a.node('bl' + ((q > 0 ? 0 : 3) + i), [c, 455, 205]); a.part('unloadhatch', Q + ' сторона, люк ' + (i + 1), n); a.box(P, 1110, 10, 500, c, 448, 452); for (const x of [-420, 0, 420]) a.box(P, 60, 46, 470, c + x, 420, 452); a.cyl(MAT.steel, 15, 1100, 'x', c, 455, 205); a.box(MAT.rubber, 1080, 8, 470, c, 456, 452); a.box(P, 1100, 40, 12, c, 424, 700);
        a.part('drive', Q + ' сторона, люк ' + (i + 1)); a.rod(MAT.brake, [c - 640, 560, 800], [c + 640, 560, 800], 24); for (const x of [-400, 400]) { a.flat(MAT.brake, [c + x, 560, 800], [c + x, 440, 850], 60, 16); a.flat(MAT.brake, [c + x, 440, 850], [c + x, 410, 660], 46, 12); a.cyl(MAT.steel, 18, 68, 'x', c + x, 440, 850); a.box(MAT.brake, 50, 200, 14, c + x * 1.3, 640, 800); }
      });
    });
    a.part('drive', 'продольный вал и штурвал'); a.rod(MAT.brake, [-3400, 700, 1000], [3400, 700, 1000], 22); a.tor(MAT.red, 210, 14, 'z', 1700, 1000, 1500); a.rod(MAT.brake, [1700, 1000, 1500], [1700, 1000, 1000], 20); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; a.rod(MAT.red, [1700, 1000, 1500], [1700 + 210 * Math.cos(t), 1000 + 210 * Math.sin(t), 1500], 9); } a.box(MAT.brake, 240, 380, 160, 1700, 860, 1000);
    a.part('ridge'); for (const q of [-1, 1]) a.face(P, [[-4400, 1550, 0], [4400, 1550, 0], [4290, 1245, q * 215], [-4290, 1245, q * 215]], 6);
    a.ends(e => {
      a.part('endwall', e > 0 ? 'конец 1' : 'конец 2'); a.box(P, 6, 512, 3010, 5450, 3994, 0); a.ext(P, arcP(1505, 4250, 4470).concat([[1505, 4240], [-1505, 4240]]), 6, 'zy', 5450); for (const z of [-1000, -330, 330, 1000]) a.face(P, [[5520, 3739, z], [5450, 3739, z], [4330, 1337, z], [4440, 1337, z]], 90);
      a.part('endpost', e > 0 ? 'конец 1' : 'конец 2'); a.both(() => { a.box(P, 120, 3010, 100, 5520, 2735, 1420); a.flat(P, [5500, 3600, 700], [6650, 1240, 900], 90, 60); }); a.box(P, 90, 120, 2900, 5520, 3700, 0);
      a.part('endplatform', e > 0 ? 'конец 1' : 'конец 2'); a.box(MAT.frame, 1250, 12, 2860, 6110, 1244, 0); for (const z of [-1410, 1410]) a.pipe(MAT.white, [[6700, 1250, z], [6700, 2200, z], [6100, 2200, z], [6100, 1250, z]], 15, { R: 80 });
      a.part('ladder', 'торцовая'); ladder(a, MAT.white, 5640, -1150, 1260, 4350, 'x', 400);
    });
    a.part('roof'); roof(a, P, -5450, 5450, 1512, 4248, 4450, 780, 30);
    [-3900, -1300, 1300, 3900].forEach((x, i) => { a.part('coaming', 'люк ' + (i + 1)); for (const z of [-281, 281]) a.box(P, 1636, 110, 8, x, 4470, z); for (const u of [-820, 820]) a.box(P, 8, 110, 562, x + u, 4470, 0); const n = a.node('tl' + i, [x, 4530, -310]); a.part('loadhatch', 'люк ' + (i + 1), n); a.box(P, 1700, 8, 640, x, 4532, 0); for (const u of [-600, 0, 600]) a.box(P, 70, 24, 620, x + u, 4546, 0); for (const z of [-316, 316]) a.box(P, 1700, 40, 8, x, 4516, z); a.box(MAT.rubber, 1640, 10, 580, x, 4524, 0); a.part('hatchclamp', 'люк ' + (i + 1)); for (const u of [-600, 600]) { a.box(MAT.steel, 50, 60, 24, x + u, 4500, 340); a.rod(MAT.steel, [x + u, 4470, 350], [x + u, 4545, 350], 9); } });
    a.part('catwalk'); for (const z of [-700, 700]) { a.box(MAT.galv, 10700, 18, 330, 0, 4478, z); for (let x = -5000; x <= 5000; x += 1250) a.box(P, 40, 100, 300, x, 4420, z); }
  }
},
// ============================================================ РЕФРИЖЕРАТОР И ТЕРМОС
...[
  { id: 'reefer', name: 'Рефрижератор', model: '16-380', num: '8401527', maker: 'ПО «БМЗ», 5-вагонная секция РС-4', src: null, tag: 'reefer', srcT: 'карточка вагона 16-380 / 16-3000 (секции БМЗ)', use: 'Скоропортящиеся грузы. Машинное охлаждение и электроотопление, питание от дизель-вагона секции.',
    spec: { L: 22156, Lf: 21000, base: 16000, W: 3100, H: 4670, floor: 1485, q: 47, tare: 40, axles: 4, V: 136, gab: '1-Т' },
    extra: [['Грузовое помещение, полная длина × ширина', '18 600 × 2580 мм'], ['Погрузочные длина × ширина × высота', '17 650 × 2500 × 2454 мм'], ['Дверной проём в свету, ширина × высота', '2700 × 2150 мм'], ['Высота напольной решётки', '105 мм'], ['Тележка', 'КВЗ-И2, база 2400 мм']], color: 0xe2dfd2 },
  { id: 'thermos', name: 'Вагон-термос', model: 'ТН-4-201', num: '8003614', maker: 'Вагоностроительный завод Дессау', src: null, tag: 'thermos', srcT: 'сводная таблица изотермических вагонов (постройка Дессау)', use: 'Термически подготовленные скоропортящиеся грузы и напитки. Температуру держит только изоляция, холодильных машин нет.',
    spec: { L: 22360, Lf: 21000, base: 16800, W: 3100, H: 4670, axles: 4, gab: '1-Т' },
    extra: [['Кузов внутри, длина × ширина', '20 440 × 2600 мм'], ['Высота, тележка', 'приняты как у 16-380: в найденных таблицах их нет'], ['Холодильное оборудование', 'отсутствует']], color: 0xcfd6d3 }
].map(v => ({
  ...v, bogie: bogieKVZ, sb: [4, 20],
  acts: [{ name: 'Двери', fn: (N, t) => { for (const s of ['R', 'L']) { const q = s === 'R' ? 1 : -1, o = Math.min(1, t * 4); shift(N, 'rd' + s, Math.max(0, t - .25) / .75 * 2850, 0, q * o * 120); } } }],
  marks: { z: 1552, num: [-4700, 3200, 400], data: [4900, 3200, 140] },
  build(a) {
    const P = paint(v.color, .6), s = this.spec, X = 10500, rf = v.tag === 'reefer', cargo = rf ? 9300 : 10220;
    frame(a, { base: s.base, Lf: s.Lf, W: 2960, cross: [-6200, -4400, -2600, -900, 900, 2600, 4400, 6200] }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf, ax: 1200 });
    a.both(q => {
      const Q = q > 0 ? 'правая' : 'левая', S = q > 0 ? 'R' : 'L';
      a.part('sidewall', Q); for (const e of [1, -1]) { const w = X - 1414, c = e * (1400 + w / 2); a.ext(P, wallV(1235, 4170, 1526, 22, 118, 4, .45), w, 'zy', c); a.ext(P, wallV(1235, 4170, 1526, 22, 118, 4, .45), 6, 'zy', e * 1400); } a.box(P, 2810, 260, 10, 0, 1360, 1528); a.box(P, 2810, 480, 10, 0, 3930, 1528);
      a.part('insulation', Q); for (const e of [1, -1]) a.box(MAT.yellow, cargo - 1400, 2640, 200, e * (1400 + cargo) / 2, 2800, 1412);
      a.part('innerlining', Q); for (const e of [1, -1]) a.box(MAT.galv, cargo - 1400, 2605, 8, e * (1400 + cargo) / 2, 2788, 1296);
      a.part('doorframe', Q); a.box(MAT.steel, 2860, 70, 60, 0, 3700, 1530); a.box(MAT.steel, 2860, 50, 60, 0, 1490, 1530); for (const e of [-1, 1]) a.box(MAT.steel, 60, 2230, 60, e * 1400, 2590, 1530); a.pipe(MAT.rubber, [[-1370, 1520, 1562], [1370, 1520, 1562], [1370, 3680, 1562], [-1370, 3680, 1562], [-1370, 1520, 1562]], 14, { R: 60 });
      a.part('doorrail', Q); a.rod(MAT.steel, [-1400, 1330, 1640], [4400, 1330, 1640], 22); a.rod(MAT.steel, [-1400, 3830, 1640], [4400, 3830, 1640], 18); for (let x = -1300; x <= 4400; x += 950) for (const y of [1330, 3830]) a.box(P, 40, 40, 110, x, y, 1590);
      const n = a.node('rd' + S, [0, 2580, 1590]); a.part('door', Q, n); a.box(P, 2790, 2260, 26, 0, 2590, 1606); for (const x of [-900, 0, 900]) a.box(P, 60, 2240, 12, x, 2590, 1624); a.box(MAT.yellow, 2650, 2120, 110, 0, 2580, 1540); a.part('doorlock', Q, n); for (const x of [-1150, 1150]) { a.rod(MAT.steel, [x, 1420, 1642], [x, 3750, 1642], 17); for (const y of [1560, 2580, 3620]) a.box(MAT.steel, 90, 60, 30, x, y, 1634); } a.pipe(MAT.steel, [[-1150, 2350, 1642], [-1150, 2350, 1690], [-650, 2350, 1690], [-650, 2350, 1642]], 14); a.pipe(MAT.steel, [[1150, 2350, 1642], [1150, 2350, 1690], [650, 2350, 1690], [650, 2350, 1642]], 14);
      a.part('ladder', Q); ladder(a, MAT.white, -10150, 1600, 560, 1500, 'z', 380);
    });
    a.part('floor'); a.box(MAT.yellow, 2 * cargo, 200, 2580, 0, 1370, 0); a.box(MAT.rubber, 2 * cargo, 15, 2580, 0, 1478, 0); a.part('floorgrid'); for (let i = 0; i < 12; i++) a.box(MAT.galv, 2 * cargo - 900, 100, 24, 0, 1538, -1200 + i * 218); for (let x = -cargo + 600; x < cargo - 500; x += 300) a.box(MAT.galv, 60, 12, 2480, x, 1586, 0);
    a.ends(e => {
      const E = e > 0 ? 'конец 1' : 'конец 2'; a.part('endwall', E); const pr = arcP(1526, 4170, 4600); for (let i = 0; i < 1; i++) a.ext(P, pr.concat([[1526, 1235], [-1526, 1235]]), 8, 'zy', X - 8); for (let y = 1420; y < 4100; y += 300) a.box(P, 26, 60, 2900, X + 4, y, 0);
      if (rf) { a.part('bulkhead', E); a.box(MAT.yellow, 160, 2700, 2580, cargo + 80, 2830, 0); a.part('louvre', E); a.both(() => { a.box(MAT.dark, 760, 900, 10, 9950, 3420, 1548); for (let i = 0; i < 12; i++) a.box(P, 780, 12, 60, 9950, 3000 + i * 76, 1560, [.6, 0, 0]); }); a.box(MAT.dark, 10, 900, 1300, X + 2, 3500, 0); for (let i = 0; i < 12; i++) a.box(P, 60, 12, 1320, X + 14, 3080 + i * 76, 0, [0, 0, -.6]);
        a.part('chiller', E); a.box(MAT.galv, 760, 1250, 1500, 9960, 3300, 0); a.cyl(MAT.cast2, 170, 420, 'z', 9900, 2450, 250); a.cyl(MAT.brake, 150, 700, 'z', 9900, 2050, 0); a.cyl(MAT.dark, 330, 60, 'x', 9560, 3400, 0); }
      else { a.part('insulation', E); a.box(MAT.yellow, 220, 2700, 2580, cargo + 110, 2830, 0); }
      a.part('vent', E); a.cyl(P, 110, 130, 'y', 7600, 4640, 0);
    });
    a.part('roof'); roof(a, P, -X, X, 1540, 4170, 4636, 1000, 26); a.part('ceiling'); a.ext(MAT.galv, arcP(1290, 4090, 4295).concat(arcP(1290, 4080, 4285).reverse()), 2 * cargo, 'zy');
    a.part('drainfloor'); for (const x of [-6900, 6900]) { a.cyl(MAT.steel, 45, 260, 'y', x, 1150, 700); a.cyl(MAT.steel, 62, 50, 'y', x, 1010, 700); }
  }
})),
// ============================================================ ДУМПКАР
{
  id: 'dump', name: 'Думпкар', model: '31-656', num: '3506294', maker: 'Калининградский ВСЗ, Демиховский МСЗ, с 1978 г.', src: 'рис. 491', bogie: bogie18100, sb: [6, 12],
  use: 'Вскрышные породы, руда, щебень, грунт. Кузов наклоняется сжатым воздухом на любую сторону, борт открывается сам.',
  spec: { L: 11830, Lf: 10610, base: 7500, W: 3204, H: 2990, floor: 1803, q: 60, tare: 27.75, axles: 4, axle: 21.9, lin: 7.41, V: 32, gab: '1-Т' },
  extra: [['Кузов внутри вверху, длина × ширина', '10 015 × 2883 мм'], ['Кузов внутри внизу, длина × ширина', '9604 × 2615 мм'], ['Высота кузова внутри', '1187 мм'], ['Угол разгрузки', '45°'], ['Цилиндры разгрузки', '4 шт., 0,6 МПа'], ['Скорость на промышленных путях', '70 км/ч']],
  acts: [{ name: 'Разгрузка вправо', fn: (N, t) => {
    const th = t * 45 * D2R; rot(N, 'body', 'x', th); rot(N, 'sbR', 'x', Math.min(1, t * 1.25) * 84 * D2R);
    const y = 1680 - 1400, z = -1050 - 900, Y = 1400 + y * Math.cos(th) - z * Math.sin(th), Z = 900 + y * Math.sin(th) + z * Math.cos(th), dy = Y - 1120, dz = Z + 1050, L = Math.hypot(dy, dz) - 560;
    for (const i of [0, 1]) { rot(N, 'cyl' + i, 'x', Math.atan2(dz, dy)); ['a', 'b', 'c'].forEach((k, j) => shift(N, 'st' + i + k, 0, L * (j + 1) / 3)); }
  } }],
  marks: { z: 1402, num: [-2300, 2350, 165], data: [2300, 2350, 105], tilt: .112, node: ['sbR', 'sbR', 'sbL', 'sbL'] },
  build(a) {
    const P = paint(0x5d6d73), s = this.spec;
    frame(a, { base: s.base, Lf: s.Lf, W: 2500, cross: [-2100, 2100], sideH: 200 }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf, zW: 1200, yR: 940, zR: 560 });
    a.part('support'); a.both(() => { for (const x of [-3750, -2100, 2100, 3750]) { a.ext(MAT.frame, [[640, 1230], [1140, 1230], [980, 1390], [820, 1390]], 180, 'zy', x, { bevel: 6 }); a.cyl(MAT.steel, 40, 230, 'x', x, 1400, 900); } });
    a.part('dumpreservoir'); a.cyl(MAT.brake, 210, 1500, 'x', 400, 1430, 0); for (const e of [-1, 1]) a.sph(MAT.brake, 210, 400 + e * 750, 1430, 0, [.4, 1, 1]); a.part('dumpline'); a.pipe(MAT.brake, [[5325, 1330, -500], [4200, 1330, -500], [4200, 1330, -330], [1100, 1330, -300]], 21); a.part('dumpvalve'); a.box(MAT.brass, 150, 170, 130, -900, 1330, 1200); a.box(MAT.red, 24, 16, 220, -900, 1430, 1290); a.pipe(MAT.brake, [[-900, 1330, 1130], [-900, 1330, 300], [-300, 1400, 100]], 16);
    // Цилиндры разгрузки
    let k = 0; for (const z of [-1050, 1050]) for (const x of [-1100, 1100]) {
      const left = z < 0, i = k++, n = left ? a.node('cyl' + i, [x, 1120, z]) : 'root', st = left ? ['a', 'b', 'c'].map(c => a.node('st' + i + c, [x, 1120, z], n)) : ['root', 'root', 'root'];
      a.part('dumpcyl', (left ? 'левый ' : 'правый ') + (x > 0 ? 1 : 2), n); a.cyl(MAT.brake, 190, 560, 'y', x, 1050, z); a.cyl(MAT.brake, 215, 40, 'y', x, 1330, z); a.cyl(MAT.brake, 205, 36, 'y', x, 770, z); a.cyl(MAT.steel, 40, 540, 'x', x, 1120, z);
      [165, 135, 105].forEach((r, j) => { a.part('dumprod', (left ? 'левый ' : 'правый ') + (x > 0 ? 1 : 2) + ', звено ' + (j + 1), st[j]); a.cyl(MAT.bright, r, 540, 'y', x, 1090 + j * 10, z); a.cyl(MAT.steel, r + 6, 16, 'y', x, 1355 + j * 8, z); if (j === 2) { a.cyl(MAT.steel, 60, 280, 'y', x, 1520, z); a.cyl(MAT.cast2, 60, 200, 'x', x, 1680, z); } });
      a.part('cylbracket', (left ? 'левый ' : 'правый ') + (x > 0 ? 1 : 2)); for (const e of [-1, 1]) a.box(MAT.frame, 30, 230, 620, x + e * 245, 1150, z * .76);
    }
    // Кузов
    a.node('body', [0, 1400, 900]);
    a.part('bodyframe', '', 'body'); for (const z of [-340, 340]) a.bar(P, SEC.I(330, 160, 12, 18), 9700, 'x', 0, 1590, z); for (const x of [-4500, -3750, -2900, -2100, -1100, 0, 1100, 2100, 2900, 3750, 4500]) a.ext(P, sym([[0, 1430], [420, 1430], [1290, 1640], [1300, 1762], [0, 1762]]), 14, 'zy', x); for (const z of [-900, 900]) for (const x of [-3750, -2100, 2100, 3750]) for (const e of [-1, 1]) a.ext(MAT.cast2, [[z - 70, 1360], [z + 70, 1360], [z + 110, 1640], [z - 110, 1640]], 26, 'zy', x + e * 128);
    a.both(() => { for (const x of [-1100, 1100]) for (const e of [-1, 1]) a.box(P, 24, 150, 170, x + e * 116, 1700, 1050); });
    a.part('floor', '', 'body'); a.box(P, 9700, 30, 2700, 0, 1788, 0);
    for (const q of [1, -1]) {
      const Q = q > 0 ? 'правый' : 'левый', n = a.node('sb' + (q > 0 ? 'R' : 'L'), [0, 1790, q * 1390], 'body'); a.part('dumpboard', Q, n);
      a.ext(P, [[q * 1308, 1806], [q * 1441, 2990], [q * 1465, 2990], [q * 1332, 1806]], 9950, 'zy', 0); a.ext(P, [[q * 1441, 2880], [q * 1575, 2880], [q * 1575, 2990], [q * 1441, 2990]], 9950, 'zy', 0); a.ext(P, [[q * 1332, 1806], [q * 1420, 1806], [q * 1440, 1940], [q * 1346, 1940]], 9950, 'zy', 0);
      for (let x = -4600; x <= 4600; x += 920) a.ext(P, [[q * 1332, 1810], [q * 1470, 1830], [q * 1602, 2890], [q * 1450, 2890]], 90, 'zy', x);
      a.part('boardhinge', Q, 'body'); for (const x of [-4140, -2300, 0, 2300, 4140]) { a.box(MAT.cast2, 130, 130, 120, x, 1770, q * 1350); a.cyl(MAT.steel, 30, 240, 'x', x, 1790, q * 1390); }
      a.part('boardlever', Q, 'body'); for (const x of [-3750, 3750]) { a.flat(MAT.steel, [x + 190, 1400, q * 760], [x + 190, 1840, q * 1430], 90, 26, Math.PI / 2); a.cyl(MAT.steel, 28, 90, 'x', x + 190, 1840, q * 1430); a.cyl(MAT.steel, 28, 90, 'x', x + 190, 1400, q * 760); }
      a.part('spike', Q, 'body'); for (const x of [-4700, 4700]) a.box(MAT.cast2, 90, 70, 140, x, 1700, q * 1380);
    }
    a.ends(e => { a.part('endwall', e > 0 ? 'конец 1' : 'конец 2', 'body'); a.ext(P, [[4803, 1809], [5007, 2986], [5035, 2986], [4831, 1809]], 2820, 'xy'); for (const z of [-1250, -620, 0, 620, 1250]) a.ext(P, [[4830, 1700], [4990, 1700], [5150, 2960], [5035, 2986]], 90, 'xy', z); a.box(P, 140, 110, 2900, 5080, 2931, 0); });
    a.part('shock'); a.both(() => { for (const x of [-4300, 4300]) { a.cyl(MAT.rubber, 70, 120, 'y', x, 1310, 700); a.box(MAT.frame, 200, 20, 180, x, 1244, 700); } });
  }
},
// ============================================================ ТРАНСПОРТЁР
{
  id: 'transporter', name: 'Транспортёр', model: 'ТПЛ-120, тип 3912', num: '3912058', maker: '8-осный, площадочного типа', src: null, srcT: 'ЕТУЭ-Т, табл. П.1.5', bogie: bogie18101, sb: [4, 20],
  use: 'Тяжёлые крупногабаритные грузы: трансформаторы, статоры, станины. Пониженная площадка помогает вписать груз в габарит.',
  spec: { L: 26250, Lf: 25040, base: 18120, q: 120, tare: 59.6, axles: 8 },
  extra: [['Погрузочная площадка, длина × ширина', '10 000 × 2570 мм'], ['Высота площадки от УГР при полной загрузке', '670 мм'], ['Тележка', 'четырёхосная 18-101, база 3200 мм'], ['Длина рамы', '25 040 мм — расчётная, при вылете автосцепки 605 мм']],
  acts: [], marks: { z: 1242, num: [-2100, 440, 200], data: [2100, 440, 72] },
  build(a) {
    const P = paint(0x737a80), s = this.spec;
    const o = sym([[0, 670], [5000, 670], [5180, 700], [6120, 1520], [6350, 1580], [12500, 1580], [12500, 1240], [11950, 1130], [6650, 1130], [6330, 1040], [5400, 270], [5150, 210], [0, 210]]);
    for (const [z, l] of [[1230, 'правая наружная'], [430, 'правая внутренняя'], [-430, 'левая внутренняя'], [-1230, 'левая наружная']]) { a.part('mainbeam', l); a.ext(P, o, 16, 'xy', z); a.ext(P, o, 130, 'xy', z, { holes: [inset(o, 26)] }); if (Math.abs(z) > 1000) for (const x of [-4200, -2800, -1400, 0, 1400, 2800, 4200]) a.box(P, 12, 410, 120, x, 440, z); }
    a.part('deck'); a.box(P, 10000, 20, 2574, 0, 663, 0); for (let i = 0; i < 9; i++) a.box(MAT.steel, 60, 4, 2500, -4600 + i * 1150, 674, 0);
    a.part('crossbeam'); for (const x of [-4200, -2800, -1400, 0, 1400, 2800, 4200]) a.box(P, 14, 400, 2400, x, 430, 0); a.box(P, 10200, 16, 2570, 0, 216, 0);
    a.part('tiebracket'); a.both(() => { for (const x of [-4500, -3000, -1500, 0, 1500, 3000, 4500]) a.tor(MAT.steel, 55, 14, 'z', x, 560, 1310); });
    a.ends(e => {
      const E = e > 0 ? 'конец 1' : 'конец 2'; a.part('enddeck', E); a.box(P, 6194, 18, 2600, 9400, 1583, 0); a.box(P, 1230, 18, 2570, 5650, 1116, 0, [0, 0, .717]);
      a.part('bodybolster', E); a.box(P, 700, 360, 2440, 9060, 1330, 0); a.part('centerplate', E); a.cyl(MAT.cast2, 224, 100, 'y', 9060, 1090, 0); a.box(MAT.cast2, 620, 26, 560, 9060, 1140, 0); a.both(q => { a.part('bodybearing', E + (q > 0 ? ', правый' : ', левый')); a.box(MAT.steel, 240, 90, 140, 9060, 1094, 762); });
      a.part('centersill', E); for (const z of [-1, 1]) a.bar(P, SEC.Z(330, 130, 14, 16), 1500, 'x', 11770, 1065, z * 175, z); a.box(P, 1500, 360, 14, 11770, 1400, 175); a.box(P, 1500, 360, 14, 11770, 1400, -175);
      a.part('endbeam', E); a.box(P, 14, 460, 2560, 12516, 1350, 0); a.box(P, 14, 336, 480, 12516, 1070, 0); a.both(() => { for (const z of [1080, 1270]) a.pipe(P, [[12440, 1140, z], [12440, 540, z]], 11); a.box(P, 90, 10, 230, 12440, 540, 1175); });
      a.part('handrail', E); a.both(() => { a.pipe(MAT.white, [[12400, 1590, 1240], [12400, 2500, 1240], [6500, 2500, 1240], [6500, 1590, 1240]], 16, { R: 90 }); for (const x of [8000, 9500, 11000]) a.rod(MAT.white, [x, 1590, 1240], [x, 2500, 1240], 14); });
      a.at([7600, 1790, 560], () => cylBody(a, E, 390));
      a.part('hlever', E); a.box(MAT.brake, 90, 16, 680, 7990, 1754, 300); a.box(MAT.brake, 90, 16, 680, 7990, 1826, 300); a.part('rods', E); a.rod(MAT.brake, [7990, 1790, 0], [9000, 1790, 0], 17); a.rod(MAT.brake, [9000, 1800, 0], [9000, 1590, 0], 24);
      a.part('reservoir', E); a.cyl(MAT.brake, 150, 800, 'x', 7600, 1750, -600); for (const q of [-1, 1]) a.sph(MAT.brake, 150, 7600 + q * 400, 1750, -600, [.45, 1, 1]);
      a.at([8600, 1740, -600], () => distBody(a, E)); a.part('branch', E); a.pipe(MAT.brake, [[8450, 1740, -600], [8000, 1740, -600]], 14);
      a.part('handbrake', E); a.tor(MAT.red, 190, 14, 'z', 11600, 2000, 1000); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; a.rod(MAT.red, [11600, 2000, 1000], [11600 + 190 * Math.cos(t), 2000 + 190 * Math.sin(t), 1000], 9); } a.rod(MAT.brake, [11600, 1590, 960], [11600, 2010, 960], 22);
    });
    a.part('airline'); a.pipe(MAT.brake, [[12540, 965, -330], [12100, 965, -330], [11900, 1190, -330], [6300, 1190, -700], [5250, 350, -700], [-5250, 350, 700], [-6300, 1190, 700], [-11900, 1190, 330], [-12100, 965, 330], [-12540, 965, 330]], 21, { R: 160 });
  }
},
// ============================================================ АВТОМОБИЛЕВОЗ
{
  id: 'autorack', name: 'Автомобилевоз', model: '13-479', num: '4261836', maker: 'Тверской ВСЗ, Днепровагонмаш, с 1970 г.', src: 'рис. 176', bogie: bogie18100, sb: [4, 20],
  use: 'Легковые автомобили в два яруса. Машины заезжают своим ходом с торца через переездные площадки.',
  spec: { L: 21660, Lf: 20800, Lc: 20440, base: 16500, W: 3250, H: 3220, floor: 1218, q: 20, tare: 26, axles: 4, axle: 11.5, lin: 2.13, gab: '1-Т' },
  extra: [['Высота до пола нижнего / верхнего яруса', '1218 / 2890 мм'], ['Зазор между ярусами', '1585 мм'], ['Внутренняя ширина', '3070 мм'], ['Верхние переездные площадки', '2 шт., 3200 × 305 мм'], ['Нижние переездные площадки', '2 шт., 1168 × 390 мм'], ['Колёсные упоры', '68 шт.'], ['Вместимость', '17 «Жигулей» или 8 «Волг»']],
  acts: [{ name: 'Переездные площадки', fn: (N, t) => { for (const i of [1, 2]) for (const k of ['bu', 'bl']) rot(N, k + i, 'z', (i === 1 ? -1 : 1) * t * Math.PI / 2); } }],
  marks: { z: 1562, num: [-2350, 1100, 150], data: [2350, 1100, 44] },
  build(a) {
    const P = paint(0x3d6a86), s = this.spec, X = 10400;
    frame(a, { base: s.base, Lf: s.Lc, W: 3120, top: 1200, cross: [-6600, -4950, -3300, -1650, 0, 1650, 3300, 4950, 6600] }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lc });
    a.part('lowerdeck'); a.box(P, 20780, 8, 3080, 0, 1214, 0); a.both(() => { for (const z of [420, 1180]) a.box(MAT.steel, 20780, 26, 14, 0, 1230, z); }); for (let x = -10200; x < 10300; x += 300) a.box(P, 60, 5, 2300, x, 1220, 0);
    a.part('upperdeck'); a.box(P, 20780, 8, 3080, 0, 2886, 0); for (let x = -10200; x <= 10200; x += 850) a.bar(P, SEC.C(76, 40, 5, 7), 3080, 'z', x, 2844, 0); a.both(() => { for (const z of [420, 1180]) a.box(MAT.steel, 20780, 26, 14, 0, 2902, z); });
    a.part('upperrail'); a.both(() => { a.box(P, 20780, 130, 70, 0, 2850, 1575); a.rod(P, [-X, 3200, 1600], [X, 3200, 1600], 20); for (let x = -10300; x <= 10300; x += 1471) a.rod(P, [x, 2900, 1600], [x, 3200, 1600], 16); });
    a.part('post'); a.both(() => { // по каждой стороне две наклонные концевые стойки и одна средняя, с косынками
      for (const [x, k] of [[-9900, -.18], [0, 0], [9900, .18]]) { a.at([x, 2010, 1575, 0, 0, k], () => a.box(P, 180, 1620, 90, 0, 0, 0)); const d = Math.tan(k) * 790; for (const [y, v, u] of [[2836, -1, x - d], [1212, 1, x + d]]) a.ext(P, [[u - 420, y], [u + 420, y], [u + 90, y + v * 330], [u - 90, y + v * 330]], 12, 'xy', 1622); }
    });
    a.ends(e => {
      const i = e > 0 ? 1 : 2, E = e > 0 ? 'конец 1' : 'конец 2'; a.node('bu' + i, [X, 2896, 0]); a.node('bl' + i, [X, 1222, 0]);
      a.part('bridge', E + ', верхняя', 'bu' + i); a.box(P, 14, 305, 3200, X + 12, 3050, 0); for (const z of [-1500, -750, 0, 750, 1500]) a.box(P, 30, 290, 40, X + 30, 3050, z); a.cyl(MAT.steel, 14, 3200, 'z', X, 2896, 0);
      for (const z of [1, -1]) { a.part('bridge', E + ', нижняя', 'bl' + i); a.box(P, 14, 390, 584, X + 12, 1420, z * 800); for (const u of [-200, 0, 200]) a.box(P, 26, 370, 36, X + 28, 1420, z * 800 + u); a.cyl(MAT.steel, 14, 600, 'z', X, 1222, z * 800); }
      a.part('bridgelock', E); a.both(() => { a.box(MAT.steel, 40, 90, 30, X - 20, 3010, 1560); a.cyl(MAT.steel, 13, 90, 'z', X + 6, 3010, 1570); a.box(MAT.steel, 40, 90, 30, X - 20, 1400, 1130); a.cyl(MAT.steel, 13, 90, 'z', X + 6, 1400, 1120); });
      a.part('ladder', E); a.both(() => ladder(a, MAT.white, 9500, 1640, 560, 3150, 'z', 380));
      a.part('endplate', E); a.box(P, 180, 14, 3000, 10305, 1204, 0);
    });
    a.part('chock'); for (const y of [1240, 2912]) for (let i = 0; i < 8; i++) for (const z of [-780, 780]) for (const d of [-1, 1]) { const x = -9100 + i * 2600 + d * 420; a.ext(MAT.yellow, [[x - d * 110, y], [x + d * 90, y], [x + d * 80, y + 40], [x - d * 90, y + 140]], 230, 'xy', z); }
    for (const y of [1240, 2912]) for (const [x, z] of [[9990, -780], [9990, 780]]) a.ext(MAT.yellow, [[x - 100, y], [x + 90, y], [x + 80, y + 40], [x - 90, y + 140]], 230, 'xy', z);
  }
}
];
// Восьмая цифра номера — контрольная: веса 2,1,2,1…, цифры произведений складываются, сумма дополняется до десятка
const checkDigit = n => { let s = 0;[...n].forEach((c, i) => { const p = +c * (i % 2 ? 1 : 2); s += p > 9 ? p - 9 : p; }); return (10 - s % 10) % 10; };
WAGONS.forEach(w => { w.num += checkDigit(w.num); });
