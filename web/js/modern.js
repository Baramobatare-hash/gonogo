// Полувагоны нового поколения и тележки с осевой нагрузкой 25 тс: 18-9855 и 18-194-1.
// Размеры, указанные в карточках, — из руководства 4701-09.00.00.000 РД, карточек изготовителей и справочников. Форма отливок и раскладка пружин показаны приближённо.
const SF25 = sym([[0, 806], [430, 806], [700, 782], [1050, 776], [1150, 744], [1190, 690], [1190, 372], [1166, 352], [1086, 352], [1086, 600], [1062, 652], [788, 652], [764, 600], [764, 352], [690, 330], [560, 248], [430, 172], [330, 156], [0, 156]]);
const SFW25 = sym([[0, 744], [292, 744], [352, 700], [352, 300], [366, 254], [0, 254]]), SFT25 = [[466, 708], [656, 696], [700, 660], [700, 440], [650, 392], [486, 284], [454, 302], [454, 692]];
const SPR25 = [[0, 0], [0, 168], [0, -168], [-190, 168], [190, 168], [-190, -168], [190, -168], [-190, 0], [190, 0]];
function spring25(a, label, i, broken) {
  const [x, z] = SPR25[i], w = i > 6; a.part('springs', label + (w ? ', под клином' : '') + ', пружина ' + (i + 1));
  if (broken) { const c = new Coil(68, 186, 5), A = [], B = []; for (let k = 0; k <= 60; k++) { A.push(c.getPoint(k / 60 * .52)); B.push(c.getPoint(.56 + k / 60 * .44).add(new THREE.Vector3(14, 6, 12))); } for (const L of [A, B]) a.add(MAT.spring, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 80, 12.5, 9), TRS(x, 268, z)); for (const v of [A[60], B[0]]) a.sph(MAT.bright, 13, x + v.x, 268 + v.y, z + v.z); }
  else a.coil(MAT.spring, 68, 12.5, w ? 226 : 214, 5.6, x, 255, z);
  a.coil(MAT.spring, 43, 8, w ? 226 : 214, 8.4, x, 255, z);
}
function wheelset25(a, x, label, poly) { // ось РВ2Ш, шейка 150 мм, кассетный подшипник 150 × 250 × 160
  a.at([x, Y_AX, 0], () => {
    a.part('axle', label);
    a.lat(MAT.steel, [[0, -1106], [66, -1106], [75, -1098], [75, -934], [84, -922], [92.5, -918], [92.5, -846], [105, -840], [105, -594], [95, -560], [89, -520], [87, -65], [87, 65], [89, 520], [95, 560], [105, 594], [105, 840], [92.5, 846], [92.5, 918], [84, 922], [75, 934], [75, 1098], [66, 1106], [0, 1106]], 'z', 0, 0, 0, 40);
    a.both(s => {
      const S = label + (s > 0 ? ', правый' : ', левый'); a.part('wheel', label + (s > 0 ? ', правое' : ', левое'));
      const i = WHEEL.findIndex(p => p[0] === 481.5), j = WHEEL.findIndex(p => p[0] === 462.5); for (const [p, m] of [[WHEEL.slice(0, i + 1), MAT.wheel], [WHEEL.slice(i, j + 1), MAT.bright], [WHEEL.slice(j), MAT.wheel]]) a.lat(m, p, 'z', 0, 0, 720, 96);
      a.part('cassette', S); a.lat(MAT.steel, [[76, 938], [118, 938], [125, 944], [125, 1092], [118, 1098], [76, 1098], [76, 938]], 'z', 0, 0, 0, 64); a.lat(MAT.dark, [[92, 930], [112, 930], [112, 939], [92, 939], [92, 930]], 'z', 0, 0, 0, 48); a.lat(MAT.dark, [[92, 1097], [112, 1097], [112, 1105], [92, 1105], [92, 1097]], 'z', 0, 0, 0, 48); for (const z of [972, 1064]) a.lat(MAT.bright, [[125.2, z - 2], [126, z - 2], [126, z + 2], [125.2, z + 2], [125.2, z - 2]], 'z', 0, 0, 0, 64);
      a.part('endcap', S); a.lat(MAT.cast2, [[0, 1105], [98, 1105], [98, 1118], [70, 1128], [0, 1128]], 'z', 0, 0, 0, 48); a.lat(MAT.galv, [[24, 1128], [60, 1128], [60, 1130], [24, 1130], [24, 1128]], 'z', 0, 0, 0, 32);
      for (let k = 0; k < 3; k++) { const t = Math.PI / 2 + k * 2.0944; a.part('endbolt', S + ', болт ' + (k + 1)); a.cyl(MAT.steel, 19, 17, 'z', 44 * Math.cos(t), 44 * Math.sin(t), 1138, { seg: 6 }); }
      a.part('adapter', S); const pr = [[-152, 118], [-152, 170], [-116, 170], [-112, 173.5], [112, 173.5], [116, 170], [152, 170], [152, 118], [122, 92]]; for (let k = 0; k <= 16; k++) { const t = .62 + (Math.PI - 1.24) * k / 16; pr.push([126.5 * Math.cos(t), 126.5 * Math.sin(t)]); } pr.push([-122, 92]);
      a.ext(MAT.cast2, pr, 158, 'xy', 1018, { bevel: 4 }); for (const z of [943, 1093]) a.ext(MAT.cast2, [[-120, 134], [-120, 168], [120, 168], [120, 134], [60, 128], [-60, 128]], 12, 'xy', z);
      if (poly) { a.part('insert', S); a.box(MAT.rubber, 214, 11, 166, 0, 167.5, 1018); for (const q of [-1, 1]) a.box(MAT.rubber, 9, 46, 150, q * 156, 143, 1018); }
      a.part('blocker', S); a.box(MAT.steel, 300, 34, 26, 0, -150, 1046); for (const q of [-1, 1]) { a.box(MAT.steel, 26, 74, 60, q * 150, -132, 1040); a.bolt(MAT.steel, 15, 'z', q * 150, -128, 1076); }
    });
  });
}
function bogie25(a, v, o = {}) { // v: 1 — 18-9855, 2 — 18-194-1
  const T = v === 1; [[925, 'Кол. пара 1'], [-925, 'Кол. пара 2']].forEach(([x, l]) => wheelset25(a, x, l, !T));
  a.both(s => {
    const L = s > 0 ? 'правая сторона' : 'левая сторона', tr = mir(SFT25), ho = [SFW25, SFT25, tr];
    a.part('sideframe', L);
    a.at([0, 0, 1018], () => {
      a.ext(MAT.cast, SF25, 70, 'xy', 0, { holes: ho, bevel: 7 }); a.ext(MAT.cast, SF25, 184, 'xy', 0, { holes: [inset(SF25, 26)], bevel: 7 }); for (const w of ho) a.ext(MAT.cast, inset(w, -24), 156, 'xy', 0, { holes: [w], bevel: 6 });
      a.box(MAT.cast, 740, 34, 540, 0, 238, 0); a.box(MAT.cast, 660, 60, 300, 0, 198, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) a.box(MAT.cast, 24, 36, 60, x * 330, 262, z * 240);
      for (const x of [-1, 1]) { a.box(MAT.cast, 26, 150, 190, x * 1095, 520, 0); a.box(MAT.cast, 26, 150, 190, x * 755, 520, 0); a.box(MAT.cast, 90, 70, 60, x * 410, 672, -124); a.cyl(MAT.cast, 26, 70, 'x', x * 410, 640, -124); for (let i = 0; i < 4; i++) a.cyl(MAT.cast, 14, 10, 'z', x * (520 + i * 34), 748, 38); }
    });
    for (const x of [-1, 1]) {
      const K = L + (x > 0 ? ', колонка 1' : ', колонка 2'); a.part('fricplate', K); a.box(MAT.steel, 14, 250, 212, x * 343, 590, 1018); for (const y of [505, 675]) for (const z of [-72, 72]) a.bolt(MAT.steel, 13, 'x', x * 332, y, 1018 + z);
      a.part(T ? 'wedgeB' : 'wedge', L + (x > 0 ? ', клин 1' : ', клин 2')); a.ext(MAT.cast2, [[x * 337, 482], [x * 337, 700], [x * 318, 704], [x * 205, 500], [x * 205, 482]], 172, 'xy', 1018, { bevel: 4 }); a.cyl(MAT.cast2, 40, 18, 'y', x * 190, 478, 1018);
      if (T) for (const z of [-1, 1]) { a.box(MAT.cast2, 26, 80, 10, x * 320, 704, 1018 + z * 58); a.box(MAT.white, 20, 8, 12, x * 320, 700, 1018 + z * 58); }
    }
    a.at([0, 0, 1018], () => { for (let i = 0; i < 9; i++) spring25(a, L, i); });
  });
  a.part('bolster'); const prof = sym([[0, 770], [360, 770], [640, 744], [890, 730], [1230, 724], [1236, 470], [860, 470], [700, 452], [430, 366], [0, 366]]);
  a.ext(MAT.cast2, prof, 330, 'zy', 0, { bevel: 14, holes: [[[-600, 556], [-500, 648], [-350, 648], [-350, 462], [-470, 462]], [[600, 556], [500, 648], [350, 648], [350, 462], [470, 462]]] });
  for (const s of [-1, 1]) a.at([0, 0, s * 1040], () => a.ext(MAT.cast2, [[-184, 470], [184, 470], [298, 690], [298, 724], [-298, 724], [-298, 690]], 200, 'xy', 0, { bevel: 9 })); a.box(MAT.cast2, 440, 26, 1500, 0, 742, 0);
  const rb = T ? 180 : 177; a.part('bowl'); a.lat(MAT.cast2, [[33, 770], [33, Y_CP - 4], [rb, Y_CP - 4], [rb, Y_CP + 34], [rb + 34, Y_CP + 34], [rb + 50, 770]].reverse(), 'y', 0, 0, 0, 64); a.lat(MAT.steel, [[rb - 7, Y_CP - 6], [rb + 2, Y_CP - 6], [rb + 2, Y_CP + 36], [rb - 7, Y_CP + 36], [rb - 7, Y_CP - 6]], 'y', 0, 0, 0, 64); a.add(MAT.bright, new THREE.RingGeometry(34, rb - 8, 64).rotateX(-Math.PI / 2), TRS(0, Y_CP - 3, 0));
  a.part('kingpin'); a.cyl(MAT.steel, 27, o.mid ? 230 : 300, 'y', 0, o.mid ? 795 : 820, 0);
  a.both(s => { for (const z of o.mid ? [670, 850] : [762]) { // у средней тележки сочленённого вагона по два скользуна с каждой стороны
    const L = (s > 0 ? 'правый' : 'левый') + (o.mid ? z > 700 ? ' наружный' : ' внутренний' : ''); a.part('ccsb', L); a.box(MAT.cast2, 400, 20, 150, 0, 752, z); for (const x of [-1, 1]) a.box(MAT.cast2, 18, 66, 130, x * 134, 792, z); for (const q of [-1, 1]) a.box(MAT.cast2, 286, 66, 12, 0, 792, z + q * 62); if (!T) a.cyl(MAT.steel, 38, 96, 'z', 78, 802, z);
    a.part('ccsbbolt', L); for (const x of [-172, 172]) a.bolt(MAT.steel, 21, 'y', x, 772, z);
    a.part('ccsbspring', L); for (const x of T ? [-72, 0, 72] : [-60]) { if (T) { a.coil(MAT.spring, 27, 6, 72, 4.4, x, 764, z); a.coil(MAT.spring, 15, 4, 72, 6, x, 764, z); } else a.box(MAT.rubber, 120, 66, 96, x + 8, 797, z); }
    a.part('ccsbcap', L); if (T) { a.box(MAT.cast2, 246, 26, 108, 0, 855, z); for (const q of [-1, 1]) a.box(MAT.cast2, 246, 34, 10, 0, 830, z + q * 50); a.box(MAT.bright, 224, 2, 92, 0, 869, z); } else { a.box(MAT.steel, 142, 34, 104, -52, 848, z); a.box(MAT.bright, 128, 5, 92, -52, 867.5, z); }
  } });
  bogieBrake(a, 925, 0);
}
const bogie9855 = a => bogie25(a, 1), bogie194 = a => bogie25(a, 2);
{
  const G = WAGONS.find(w => w.id === 'gondola'), at = WAGONS.indexOf(G) + 1, mkW = o => ({ ...G, ...o, spec: { ...G.spec, ...o.spec }, build(a) { const s = this.spec; a.at([0, 0, 0, 0, 0, 0, 1, 1, s.W / 3158], () => G.build.call(this, a)); } });
  WAGONS.splice(at, 0,
    mkW({ id: 'gondola25', modern: 1, name: 'Полувагон 25 тс', model: '12-9853', num: '6382914', maker: 'АО «Тихвинский вагоностроительный завод»', src: '', srcT: 'карточки модели 12-9853 изготовителя и ИЦВС, руководство на тележку 18-9855', bogie: bogie9855, use: 'Полувагон нового поколения на тележках 18-9855 с кассетными подшипниками. Глухие торцы, 14 люков в полу.', spec: { W: 3167, H: 3776, q: 75, tare: 24.5, axle: 25, V: 88 }, extra: [['Модель тележки', '18-9855'], ['Кузов внутри, длина × ширина × высота', '12 771 × 2922 × 2360 мм'], ['Разгрузочные люки', '14 шт.'], ['Погонная нагрузка', '7,18 тс/м'], ['Габарит кузова', '1-ВМ'], ['Скорость', '120 км/ч'], ['Межремонтный пробег', 'до 1 млн км или 8 лет']] }),
    mkW({ id: 'gondolaU', modern: 2, name: 'Полувагон УВЗ', model: '12-196-01', num: '5574020', maker: 'АО «НПК „Уралвагонзавод“»', src: '', srcT: 'справочники моделей вагонов, ТУ 3182-135-07518941', bogie: bogie194, use: 'Полувагон на тележках 18-194-1 с кассетными подшипниками и упруго-катковыми скользунами.', spec: { W: 3164, H: 3784, q: 75, tare: 24.3, axle: 25, V: 88 }, extra: [['Модель тележки', '18-194-1'], ['Кузов внутри, длина × высота', '12 771 × 2365 мм'], ['Разгрузочные люки', '14 шт.'], ['Погонная нагрузка', '7,18 тс/м'], ['Габарит кузова', '1-Т'], ['Скорость', '120 км/ч']] }));
  for (const w of WAGONS) if (w.num.length === 7) { let t = 0; [...w.num].forEach((c, i) => { const v = +c * (i % 2 ? 1 : 2); t += v > 9 ? v - 9 : v; }); w.num += (10 - t % 10) % 10; }
}
