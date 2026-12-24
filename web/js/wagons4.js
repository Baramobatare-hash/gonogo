// Минераловоз, окатышевоз, цистерна для серной кислоты и платформа для леса. Размеры — по справочникам моделей вагонов.
{
  // кузов с выгрузкой на обе стороны: наклонные торцы, пол коньком, боковые крышки внизу
  const sideHopper = (a, P, o) => {
    const z1 = 1500, K = 1 / Math.tan(o.end * D2R), x = y => o.X - Math.max(0, o.ys - y) * K, yr = o.yb + 1340 * Math.tan(o.floor * D2R), h = o.yb + 850;
    a.both(q => {
      const Q = q > 0 ? 'правая' : 'левая'; a.part('sidewall', Q); a.face(P, [[-x(h), h, z1], [x(h), h, z1], ...(o.ys < o.yt ? [[o.X, o.ys, z1]] : []), [o.X, o.yt, z1], [-o.X, o.yt, z1], ...(o.ys < o.yt ? [[-o.X, o.ys, z1]] : [])], 6);
      a.part('post', Q); for (const u of o.posts) { const y0 = Math.max(h + 70, o.ys - (o.X - Math.abs(u) - 60) / K + 50); if (o.yt - y0 > 300) post(a, P, u, y0, o.yt - 40, z1 + 2, 110, 76); } a.box(P, 2 * o.X, 110, 62, 0, o.yt - 10, z1 + 26); a.box(P, 2 * x(h), 90, 56, 0, h + 20, z1 + 26);
      a.part('slopefloor', Q); a.face(P, [[-x(o.yb), o.yb, 1340], [x(o.yb), o.yb, 1340], [x(yr), yr, 0], [-x(yr), yr, 0]], 8); for (const u of [-1, 1]) a.box(P, 40, 60, 40, u * x(o.yb) * .5, o.yb - 20, 1330);
      a.part('drive', Q + ' сторона, вал'); a.rod(MAT.brake, [-x(o.yb) + 60, o.yb - 70, 1190], [x(o.yb) - 60, o.yb - 70, 1190], 24); for (const u of o.hx.flatMap(c => [c - o.hl * .32, c + o.hl * .32])) { a.box(MAT.brake, 16, 110, 90, u + 60, o.yb - 40, 1190); a.flat(MAT.brake, [u, o.yb - 70, 1190], [u, o.yb - 10, 1330], 54, 14); a.flat(MAT.brake, [u, o.yb - 10, 1330], [u, o.yb + 110, z1 + 40], 44, 12); }
      o.hx.forEach((c, i) => { const n = a.node('sd' + ((q > 0 ? 0 : o.hx.length) + i), [c, h - 6, z1 + 20]); a.part('sidedrop', Q + ' сторона, люк ' + (i + 1), n); a.box(P, o.hl, 840, 10, c, o.yb + 422, z1 + 20); for (const v of [90, 420, 760]) a.box(P, o.hl - 20, 60, 34, c, o.yb + v, z1 + 40); for (const u of [-.32, 0, .32]) { a.box(MAT.steel, 60, 70, 40, c + u * o.hl, h - 24, z1 + 66); a.cyl(MAT.steel, 13, 130, 'x', c + u * o.hl, h - 6, z1 + 60); } });
    });
    a.ends(e => {
      const E = e > 0 ? 'конец 1' : 'конец 2', L = [[-1500, o.ys], [1500, o.ys]]; a.part('endwall', E); a.face(P, [[o.X, o.ys, -1500], [o.X, o.ys, 1500], [x(o.yb), o.yb, 1340], [x(yr), yr, 0], [x(o.yb), o.yb, -1340]], 6); if (o.ys < o.yt) a.box(P, 6, o.yt - o.ys, 3000, o.X + 3, (o.yt + o.ys) / 2, 0); for (const z of [-1000, -340, 340, 1000]) { const yl = Math.max(1500, yr - Math.abs(z) * Math.tan(o.floor * D2R) + 120); a.face(P, [[o.X + 40, o.ys, z], [o.X + 5, o.ys, z], [x(yl) + 6, yl, z], [x(yl) + 80, yl, z]], 56); }
      a.part('endpost', E); a.both(() => { const X = o.X + 56, yp = o.yt - 60; a.box(P, 100, yp - 1230, 100, X, (yp + 1230) / 2, 1400); a.flat(P, [X, yp - 500, 720], [o.Lf / 2 - 110, 1240, 900], 80, 50); }); a.box(P, 80, 110, 2860, o.X + 50, o.yt - 90, 0);
      const pw = o.Lf / 2 - x(1300) - 60; a.part('endplatform', E); a.box(MAT.frame, pw, 12, 2860, o.Lf / 2 - 20 - pw / 2, 1244, 0); for (const z of [-1410, 1410]) a.pipe(MAT.white, [[o.Lf / 2 - 50, 1250, z], [o.Lf / 2 - 50, 2200, z], [o.Lf / 2 - 400, 2200, z], [o.Lf / 2 - 400, 1250, z]], 15, { R: 80 });
      a.part('ladder', 'торцовая'); ladder(a, MAT.white, o.X + 190, -1150, 1260, o.yt + 80, 'x', 400);
    });
    a.part('ridge'); for (const q of [-1, 1]) a.face(P, [[-x(yr) + 30, yr + 60, 0], [x(yr) - 30, yr + 60, 0], [x(yr) - 30, yr - 20, q * 90], [-x(yr) + 30, yr - 20, q * 90]], 8);
    // пневмоцилиндр разгрузки стоит на второй площадке
    a.part('openercyl'); a.at([-(o.Lf / 2 - 560), 1470, 0], () => { a.cyl(MAT.brake, 170, 520, 'z', 0, 0, 0); for (const u of [-1, 1]) a.cyl(MAT.brake, 192, 26, 'z', 0, 0, u * 262); a.cyl(MAT.bright, 34, 380, 'z', 0, 0, 440); a.box(MAT.brake, 80, 70, 60, 0, 0, 640); for (const u of [-180, 180]) a.box(MAT.frame, 360, 60, 60, 0, -192, u); });
    a.part('opentank'); a.cyl(MAT.brake, 165, 900, 'z', -(o.Lf / 2 - 950), 1430, 0); for (const u of [-1, 1]) a.sph(MAT.brake, 165, -(o.Lf / 2 - 950), 1430, u * 450, [1, 1, .4]);
  };
  const drop = n => [{ name: 'Разгрузочные люки', fn: (N, t) => { for (let i = 0; i < n; i++) rot(N, 'sd' + i, 'x', (i < n / 2 ? -1 : 1) * t * 1.1); } }];
  const mineral = {
    id: 'mineral', name: 'Минераловоз', model: '19-923', num: '9571462', maker: 'ОАО «Стахановский вагоностроительный завод», с 1988 г.', src: '', srcT: 'справочники моделей вагонов, ТУ У 35.2-00210890-009-2004', bogie: bogie18100, sb: [4, 14],
    use: 'Гранулированные минеральные удобрения и апатитовый концентрат. Загрузка через щелевые люки в крыше, выгрузка на обе стороны пути.',
    spec: { L: 13200, Lf: 11980, base: 8980, W: 3260, H: 4934, q: 70, tare: 23, axles: 4, axle: 23.42, V: 81, gab: '1-Т' },
    extra: [['Загрузочные люки', '4 шт., 1640 × 610 мм'], ['Разгрузочные люки', '4 шт., по два с каждой стороны'], ['Наклон торцовых стен / пола', '65° / 55°'], ['Длина кузова внутри', '8526 мм'], ['Скорость', '120 км/ч']],
    acts: [{ name: 'Загрузочные люки', fn: (N, t) => { for (let i = 0; i < 4; i++) rot(N, 'tl' + i, 'x', -t * 2); } }, ...drop(4)], marks: { z: 1506, num: [-2000, 2950, 230], data: [2000, 2950, 120] },
    build(a) {
      const P = paint(0x86a06f, .6), s = this.spec; frame(a, { base: s.base, Lf: s.Lf, W: 2900, noSide: true }); platBrake(a, -760);
      sideHopper(a, P, { X: 4280, yt: 4560, ys: 4000, yb: 690, end: 65, floor: 55, hx: [-1300, 1300], hl: 2382, posts: [-3900, -3000, -1000, 1000, 3000, 3900], Lf: s.Lf });
      a.part('roof'); roof(a, P, -4286, 4286, 1506, 4570, 4790, 856, 26); a.ends(e => { a.part('endwall', e > 0 ? 'конец 1, верх' : 'конец 2, верх'); a.ext(P, arcP(1500, 4570, 4786).concat([[1500, 4560], [-1500, 4560]]), 6, 'zy', 4283); });
      [-3200, -1070, 1070, 3200].forEach((x, i) => { const L = 'люк ' + (i + 1); a.part('coaming', L); for (const z of [-305, 305]) a.box(P, 1660, 90, 8, x, 4820, z); for (const u of [-826, 826]) a.box(P, 8, 90, 602, x + u, 4820, 0); a.node('tl' + i, [x, 4870, -330]); a.part('loadhatch', L, 'tl' + i); a.box(P, 1720, 8, 690, x, 4876, 0); for (const u of [-600, 0, 600]) a.box(P, 60, 20, 660, x + u, 4890, 0); for (const z of [-342, 342]) a.box(P, 1720, 36, 8, x, 4858, z); a.part('hatchclamp', L); for (const u of [-600, 600]) { a.box(MAT.steel, 50, 60, 24, x + u, 4850, 368); a.rod(MAT.steel, [x + u, 4820, 378], [x + u, 4896, 378], 9); } });
      a.part('catwalk'); for (const z of [-760, 760]) { a.box(MAT.galv, 8400, 16, 300, 0, 4826, z); for (let x = -3900; x <= 3900; x += 1300) a.box(P, 40, 80, 270, x, 4780, z); }
    }
  };
  const pellet = {
    id: 'pellet', name: 'Окатышевоз', model: '20-480', num: '5928413', maker: 'ОАО «Днепровагонмаш»', src: '', srcT: 'справочники моделей вагонов, ТУ 24.05.478-81', bogie: bogie18100, sb: [4, 20],
    use: 'Окатыши и горячий агломерат температурой до 700 °C. Кузов открытый, один бункер, выгрузка на обе стороны пути.',
    spec: { L: 10000, Lf: 8780, base: 5870, W: 3154, H: 3675, q: 71, tare: 22, axles: 4, axle: 23.25, lin: 9.3, V: 42, gab: '1-ВМ' },
    extra: [['Разгрузочные люки', '2 шт., 2500 × 850 мм'], ['Наклон торцовых стен / пола', '45° / 51°'], ['Панели кузова', 'закреплены нежёстко, чтобы не вело от жара'], ['Скорость', '120 км/ч']],
    acts: drop(2), marks: { z: 1506, num: [-1750, 2950, 210], data: [1750, 2950, 104] },
    build(a) { const P = paint(0x6d4334, .72), s = this.spec; frame(a, { base: s.base, Lf: s.Lf, W: 2900, noSide: true }); platBrake(a, -2360); sideHopper(a, P, { X: 4080, yt: 3600, ys: 3560, yb: 720, end: 45, floor: 51, hx: [0], hl: 2450, posts: [-3300, -2500, -800, 800, 2500, 3300], Lf: s.Lf }); a.part('upperrail'); a.both(() => { a.box(P, 8200, 70, 120, 0, 3638, 1500); }); a.ends(() => a.box(P, 120, 70, 3000, 4040, 3638, 0)); }
  };
  const acid = {
    id: 'acid', name: 'Цистерна для кислоты', model: '15-1548', num: '7746183', maker: 'Ждановский завод тяжёлого машиностроения, 1971–1992', src: '', srcT: 'справочники моделей вагонов', bogie: bogie18100, sb: [4, 14],
    use: 'Улучшенная серная кислота. Кислота почти вдвое тяжелее воды, поэтому котёл тонкий. Слив и налив только сверху.',
    spec: { L: 12020, Lf: 10800, base: 7800, H: 4000, W: 3000, q: 67, tare: 21, axles: 4, axle: 22, V: 38.7, gab: '02-ВМ' },
    extra: [['Внутренний диаметр котла', '2200 мм'], ['Наружная длина котла', '10 490 мм'], ['Полезный объём', '36,9 м³'], ['Котёл', 'двухслойная сталь, внутри нержавеющая'], ['Скорость', '120 км/ч']],
    under: null, acts: [{ name: 'Крышка люка', fn: (N, t) => rot(N, 'lid', 'x', -t * 1.9) }], marks: { z: 1126, num: [-2280, 2650, 280], data: [2280, 2680, 112], curve: [2380, 1126] },
    build(a) {
      const P = paint(0xa7aaa5, .55), s = this.spec, yc = 2380, R = 1121, H = 4760, U = yc - 2771, T = R + 6;
      frame(a, { base: s.base, Lf: s.Lf, W: 2900, noSide: true }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf, xc: -1350, zr: 300, yRod: 838, hand: true, zW: 1250 });
      a.part('shell'); const pr = [[0, -5245]]; for (let i = 1; i <= 14; i++) { const t = i / 14 * Math.PI / 2; pr.push([R * Math.sin(t), -H - 485 * Math.cos(t)]); } a.lat(P, pr.concat(pr.slice().reverse().map(([r, t]) => [r, -t])), 'x', 0, yc, 0, 112); for (const x of [-H, -2380, 0, 2380, H]) a.tor(P, R + 1, 6, 'x', x, yc, 0);
      a.part('acidband'); a.both(() => { const o = [], q = []; for (let i = 0; i <= 8; i++) { const t = -.16 + .32 * i / 8; o.push([(R + 3.5) * Math.cos(t), yc + (R + 3.5) * Math.sin(t)]); q.push([(R - .5) * Math.cos(t), yc + (R - .5) * Math.sin(t)]); } a.ext(MAT.yellow, o.concat(q.reverse()), 2 * H - 80, 'zy'); });
      a.ends(e => {
        const E = e > 0 ? 'конец 1' : 'конец 2', X = s.base / 2, seat = []; for (let i = 0; i <= 18; i++) { const t = -.95 + 1.9 * i / 18; seat.push([(R + 62) * Math.sin(t), yc - (R + 62) * Math.cos(t)]); }
        a.part('saddle', E); const S1 = seat.concat([[980, 1600], [860, 1236], [-860, 1236], [-980, 1600]]); for (const x of [-150, 150]) a.ext(MAT.frame, S1, 12, 'zy', X + x); for (const z of [-720, -400, 400, 720]) a.box(MAT.frame, 288, z * z > 3e5 ? 250 : 50, 12, X, z * z > 3e5 ? 1350 : 1258, z);
        a.part('woodblock', E); for (let i = 0; i < 8; i++) { const t = -.86 + 1.72 * i / 7; if (Math.abs(t) < .16) continue; a.at([X, yc, 0, t, 0, 0], () => a.box(MAT.wood, 330, 60, 210, 0, -(R + 34), 0)); }
        for (const dx of [-560, 560]) { a.part('strap', E + (dx > 0 ? ', наружный' : ', внутренний')); a.at([X + dx, yc, 0], () => { const p = [], q = []; for (let i = 0; i <= 48; i++) { const t = .93 + (2 * Math.PI - 1.86) * i / 48; p.push([(R + 14) * Math.sin(t), -(R + 14) * Math.cos(t)]); q.push([(R + 4) * Math.sin(t), -(R + 4) * Math.cos(t)]); } a.ext(MAT.steel, p.concat(q.reverse()), 90, 'zy'); }); a.both(() => { const t = .93, y = yc - (R + 10) * Math.cos(t), z = (R + 10) * Math.sin(t); a.rod(MAT.steel, [X + dx, y + 30, z], [X + dx, 1230, z - 130], 17); a.cyl(MAT.steel, 28, 30, 'y', X + dx, 1212, z - 130, { seg: 6 }); a.box(MAT.steel, 110, 60, 60, X + dx, y, z); a.box(MAT.frame, 160, 14, 160, X + dx, 1236, z - 130); a.box(MAT.frame, 90, 90, 640, X + dx, 1185, 500); }); }
      });
      a.part('midfix'); for (const x of [-560, 560]) a.both(() => { a.ext(MAT.frame, [[x - 150, 1236], [x + 150, 1236], [x + 110, 1320], [x - 110, 1320]], 14, 'xy', 260); a.box(MAT.steel, 300, 20, 120, x, 1244, 240); for (const k of [-90, 0, 90]) a.bolt(MAT.steel, 17, 'y', x + k, 1262, 300); });
      const Y = yc + R; a.part('manhole'); a.lat(P, [[228, Y - 40], [240, Y - 40], [240, Y + 150], [290, Y + 150], [290, Y + 176], [228, Y + 176], [228, Y - 40]], 'y', 0, 0, 0, 48); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; a.rod(MAT.steel, [276 * Math.cos(t), Y + 130, 276 * Math.sin(t)], [276 * Math.cos(t), Y + 230, 276 * Math.sin(t)], 11); a.cyl(MAT.steel, 22, 24, 'y', 276 * Math.cos(t), Y + 222, 276 * Math.sin(t), { seg: 6 }); }
      a.node('lid', [0, Y + 186, -300]); a.part('lid', '', 'lid'); a.lat(P, [[298, Y + 179], [298, Y + 198], [255, Y + 204], [130, Y + 240], [0, Y + 250]], 'y', 0, 0, 0, 48); a.box(MAT.steel, 60, 22, 90, 0, Y + 192, -290); a.pipe(MAT.steel, [[-80, Y + 236, 120], [-80, Y + 296, 120], [80, Y + 296, 120], [80, Y + 236, 120]], 11);
      const fl = (x, r, h) => { a.cyl(P, r, 90, 'y', x, Y + 30, 0); a.cyl(MAT.cast2, r + 44, 22, 'y', x, Y + 86, 0); a.cyl(MAT.cast2, r + 44, 22, 'y', x, Y + 110, 0); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; a.bolt(MAT.steel, 13, 'y', x + (r + 28) * Math.cos(t), Y + 126, (r + 28) * Math.sin(t)); } a.cyl(MAT.steel, r * .7, h, 'y', x, Y + 120 + h / 2, 0); };
      a.part('siphon'); fl(620, 62, 170); a.cyl(MAT.cast2, 74, 34, 'y', 620, Y + 306, 0); a.box(MAT.steel, 200, 22, 30, 620, Y + 334, 0); a.part('airvalve'); fl(-620, 40, 110); a.cyl(MAT.cast2, 46, 70, 'x', -560, Y + 190, 0); a.tor(MAT.red, 60, 8, 'y', -620, Y + 252, 0); a.part('safetyvalve'); a.at([-960, 0, 0], () => { a.cyl(P, 70, 60, 'y', 0, Y + 10, 0); a.cyl(MAT.cast2, 60, 130, 'y', 0, Y + 100, 0); a.cyl(MAT.cast2, 84, 34, 'y', 0, Y + 180, 0, { r2: 58 }); });
      a.part('platform'); a.both(() => { for (const x of [-760, 760]) a.box(P, 760, 24, 380, x, Y + 40, 560); a.box(P, 780, 24, 260, 0, Y + 40, 620); for (const x of [-1130, -390, 390, 1130]) a.rod(MAT.white, [x, Y + 40, 730], [x, Y + 470, 750], 13); a.rod(MAT.white, [-1130, Y + 470, 750], [-390, Y + 470, 750], 13); a.rod(MAT.white, [390, Y + 470, 750], [1130, Y + 470, 750], 13); for (const x of [-1060, 1060]) a.rod(P, [x, Y + 30, 720], [x, Y - 330, 780], 14); });
      a.part('ladder', 'наружная'); a.both(() => { const pt = [[1240, 760], [1240, yc], [1200, yc + 380], [1000, yc + 830], [770, Y + 30]]; for (const x of [-210, 210]) a.pipe(MAT.white, pt.map(([z, y]) => [x, y, z]), 15, { R: 260 }); for (let i = 0; i < 9; i++) { const y = 860 + i * 290, z = y < yc ? 1240 : Math.sqrt(Math.max(0, 1250 ** 2 - (y - yc) ** 2)); a.box(MAT.white, 420, 24, 50, 0, y, z); } for (const y of [1150, 1240]) a.box(MAT.frame, 414, 16, 700, 0, y, 900); });
    }
  };
  const timber = {
    id: 'timber', name: 'Платформа для леса', model: '23-925', num: '9826157', maker: 'ОАО «Стахановский вагоностроительный завод», с 1990 г.', src: '', srcT: 'справочники моделей вагонов, ТУ 24.05.915-90', bogie: bogie18100, sb: [4, 20],
    use: 'Брёвна, пиломатериалы и хлысты длиной от 2 до 22 метров. Груз держат шестнадцать стоек.',
    spec: { L: 23220, Lf: 22000, base: 17750, W: 3150, H: 4337, floor: 1326, q: 60, tare: 33, axles: 4, axle: 23.5, lin: 4.06, gab: '1-Т' },
    extra: [['Стойки', '16 шт., по восемь с каждой стороны'], ['Площадь пола', '58,8 м²'], ['Скорость', '120 км/ч']], marks: { z: 1441, num: [-1900, 960, 180], data: [1900, 960, 70] },
    build(a) {
      const P = paint(0x4d5b45), s = this.spec, X = [10300, 7700, 5100, 1700]; frame(a, { base: s.base, Lf: s.Lf, W: 2860, noSide: true, cross: [-7700, -5100, -3400, -1700, 0, 1700, 3400, 5100, 7700] }); brakeRig(a, { base: s.base, L: s.L, Lf: s.Lf, zW: 1330 });
      a.part('sidesill'); const f = sym([[0, 640], [5200, 640], [7000, 960], [10988, 960], [10988, 1243], [0, 1243]]); for (const z of [-1360, 1360]) { a.ext(P, f, 12, 'xy', z); a.ext(P, f, 150, 'xy', z, { holes: [inset(f, 18)] }); for (let x = -9600; x <= 9600; x += 1600) { const y0 = Math.abs(x) < 5200 ? 662 : 982; a.box(P, 12, 1222 - y0, 60, x, (1222 + y0) / 2, z - 38 * Math.sign(z)); } }
      a.part('floor'); for (let i = 0; i < 143; i++) a.box(MAT.wood, 148, 55, 2800, -10800 + i * 152.1, 1298, 0);
      a.part('bunk'); for (const x of X.flatMap(v => [v, -v])) { a.box(P, 200, 90, 2900, x, 1372, 0); for (const z of [-900, 0, 900]) a.ext(P, [[x - 60, 1417], [x + 60, 1417], [x, 1450]], 40, 'xy', z); }
      a.both(q => { let n = 0; for (const x of X.flatMap(v => [v, -v]).sort((u, v) => v - u)) { const L = (q > 0 ? 'правая сторона' : 'левая сторона') + ', стойка ' + (++n); a.part('stakebase', L); a.box(P, 260, 330, 60, x, 1170, 1470); for (const u of [-90, 90]) a.bolt(MAT.steel, 18, 'z', x + u, 1090, 1506); a.part('stake', L); for (const u of [-1, 1]) a.box(P, 12, 3000, 120, x + u * 56, 2837, 1500); a.box(P, 124, 3000, 12, x, 2837, 1552); a.box(P, 124, 3000, 12, x, 2837, 1446); a.box(P, 140, 14, 134, x, 4330, 1499); for (const y of [2000, 3000, 4000]) a.tor(MAT.steel, 40, 9, 'x', x, y, 1590 - 58); a.flat(P, [x, 2000, 1436], [x, 1430, 1120], 90, 14); } });
      a.ends(e => { a.part('endwall', e > 0 ? 'конец 1' : 'конец 2'); for (const z of [-1380, -460, 460, 1380]) a.box(P, 120, 2700, 100, 10900, 2676, z); for (const y of [1500, 2300, 3100, 3900]) a.box(P, 30, 220, 2860, 10826, y, 0); a.box(P, 130, 90, 2870, 10900, 4066, 0); });
    }
  };
  for (const w of [mineral, pellet, acid, timber]) { let t = 0; [...w.num].forEach((c, i) => { const v = +c * (i % 2 ? 1 : 2); t += v > 9 ? v - 9 : v; }); w.num += (10 - t % 10) % 10; }
  const put = (after, w) => WAGONS.splice(WAGONS.findIndex(x => x.id === after) + 1, 0, w); put('fitting', timber); put('gas', acid); put('cement', mineral); put('mineral', pellet);
  Object.assign(PARTS, {
    slopefloor: P('body', 'Наклонный пол', 'Идёт коньком от середины к бокам, поэтому груз сам сползает к боковым люкам.', [], ['Трещины сварки', 'Прогиб, коррозия']),
    sidedrop: P('gear', 'Крышка бокового люка', 'Открывается наружу и направляет груз в сторону от пути.', [], ['Неплотно закрыта, груз сыплется на путь', 'Погнута, трещины петель']),
    openercyl: P('gear', 'Пневмоцилиндр разгрузки', 'Поворачивает вал, который открывает и запирает боковые крышки.', [], ['Утечка воздуха', 'Ослабло крепление']),
    opentank: P('gear', 'Резервуар механизма разгрузки', 'Запас воздуха для открывания люков.', [], ['Утечка', 'Ослабло крепление']),
    acidband: P('body', 'Жёлтая полоса', 'Отличительная окраска цистерны для кислоты.', [], ['Полоса и надписи читаются']),
    siphon: P('gear', 'Сифон для слива', 'Труба до низа котла. Через неё кислоту откачивают сверху, нижнего прибора у такой цистерны нет.', [], ['Следы кислоты у фланца', 'Нет заглушки, ослаблены болты']),
    airvalve: P('gear', 'Воздушный вентиль', 'Впускает воздух в котёл, когда кислоту сливают.', [], ['Открыт, повреждён']),
    stake: P('body', 'Стойка', 'Не даёт брёвнам раскатиться в стороны.', [['Количество', '16 шт.']], ['Изгиб, трещина', 'Отсутствие стойки']),
    stakebase: P('body', 'Основание стойки', 'Крепит стойку к боковой балке.', [], ['Трещина сварки', 'Нет болтов']),
    bunk: P('body', 'Поперечная опора', 'Зубцы на опоре держат нижний ряд брёвен.', [], ['Трещина, изгиб'])
  });
  const sg = p => p.g.parent.userData.p[2] > 0 ? -1 : 1, o = 'п. 3.10';
  Object.assign(OVERRIDE, { mineral: { hlever: OVERRIDE.hopper.hlever, endwall: { d: 'Наклонена на 65°, чтобы удобрения ссыпались к люкам.' }, loadhatch: { size: [['Размер в свету', '1640 × 610 мм'], ['Количество', '4 шт.']] } }, pellet: { hlever: OVERRIDE.hopper.hlever, endwall: { d: 'Наклонена на 45°. Панели закреплены нежёстко: от горячего груза металл расширяется.' }, upperrail: { d: 'Обвязка по верху открытого кузова.' } }, acid: { shell: { d: 'Сварная ёмкость. Внутренний слой из нержавеющей стали держит кислоту.', size: [['Внутренний диаметр', '2200 мм'], ['Наружная длина', '10 490 мм'], ['Объём', '38,7 м³']] }, manhole: { size: [] } }, timber: { sidesill: { d: 'Сварная балка, к середине выше: платформа длинная, изгиб в середине самый большой.' }, floor: { d: 'Доски поперёк платформы.', size: [['Высота от УГР', '1326 мм'], ['Площадь', '58,8 м²']] }, endwall: { d: 'Не даёт брёвнам уйти за торец платформы.' } } });
  Object.assign(DEF, {
    sidedrop: [{ t: 'Боковой люк закрыт неплотно', r: o, x: 'Груз сыплется на путь, а крышка может выйти за габарит.', accept: ['drive'], fx: (c, p) => c.nodeRot(p, 'x', sg(p) * .24) }],
    stake: [{ t: 'Погнута стойка платформы', r: o, x: 'Погнутая стойка выходит за габарит и не удержит груз.', accept: ['stakebase'], fx: (c, p) => c.lean(p, .07) }, { t: 'Нет стойки платформы', r: o, x: 'Без стойки брёвна раскатятся.', accept: ['stakebase', 'bunk'], fx: (c, p) => c.hide(p) }],
    siphon: [{ t: 'Течь у фланца сифона', r: o, x: 'Следы кислоты у фланца. К вагону не подходят без защиты, сообщают дежурному.', accept: ['platform', 'shell'], fx: (c, p) => c.stain(p) }]
  });
  Object.assign(CODE, { 'Течь у фланца сифона': [552, 548], 'Боковой люк закрыт неплотно': [586, 577], 'Погнута стойка платформы': [505], 'Нет стойки платформы': [505] }); Object.assign(CODES, { 505: 'Повреждение стоек' });
  Object.assign(REP, { sidedrop: ['Подъёмник, выколотка', []], openercyl: ['Ключ, кран', []], opentank: ['Ключ', []], siphon: ['Ключ', [], 0, 'Только на промытой цистерне в специализированном пункте.'], airvalve: ['Ключ', []], stake: ['Кран, ключ', []], stakebase: ['Газорезка, сварка', [['stake', 1.9]]], bunk: ['Кран, сварка', []] });
  Object.assign(HOST, { stake: [['stakebase', 1.9]] }); const ri = k => ROUTE.findIndex(x => x[0] === k); ROUTE.splice(ri('fitting') + 1, 0, ['stake', 'Стойки платформы']); ROUTE.splice(ri('unloadhatch') + 1, 0, ['sidedrop', 'Боковые разгрузочные люки']); ROUTE.splice(ri('gascap') + 1, 0, ['siphon', 'Сифон и арматура кислотной цистерны']);
  LESSONS.push({ id: 'l16', t: 'Минераловоз', w: 'mineral', keys: ['loadhatch', 'slopefloor', 'sidedrop', 'openercyl', 'drive'], lead: 'Выгрузка на обе стороны: наклонный пол, боковые крышки и пневмоцилиндр.' }, { id: 'l17', t: 'Окатышевоз', w: 'pellet', keys: ['upperrail', 'endwall', 'slopefloor', 'sidedrop'], lead: 'Короткий открытый хоппер для горячего груза.' }, { id: 'l18', t: 'Цистерна для кислоты', w: 'acid', keys: ['shell', 'siphon', 'airvalve', 'lid', 'strap'], lead: 'Тонкий котёл, слив только сверху и опасность кислоты.' }, { id: 'l19', t: 'Платформа для леса', w: 'timber', keys: ['stake', 'stakebase', 'bunk', 'sidesill'], lead: 'Шестнадцать стоек, которые держат брёвна.' });
}
