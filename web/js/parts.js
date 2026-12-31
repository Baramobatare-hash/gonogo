// Общие узлы: колёсная пара, тележки 18-100 / 18-101 / КВЗ-И2, автосцепное устройство СА-3, тормоз, рама.

const Y_AX = 478.5, Y_CP = 798, Y_CPL = 1060, R_W = 478.5; // ось колёсной пары; опорная поверхность подпятника под тарой; ось автосцепки

// Профиль цельнокатаного колеса: [радиус, расстояние от внутренней грани обода]
const WHEEL = [[97, -82], [126, -82], [131.5, -75], [131.5, -22], [147, 0], [380, 50], [397, 43], [405, 30], [405, 0], [481.5, 0], [493.5, 3], [502.5, 9], [506.5, 16], [503.5, 24], [496.5, 29.5], [488.5, 33], [483.5, 38], [480.5, 46], [478.5, 70], [475.5, 100], [468.5, 123], [462.5, 130], [405, 130], [405, 104], [396, 82], [380, 69.5], [147, 25], [134, 44], [131.5, 60], [131.5, 101], [126, 108], [97, 108]];

const ring = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * 6.28319), r * Math.sin(i / n * 6.28319)]);
function bearing(a, key, label, z) { // роликовый цилиндрический подшипник: наружное и внутреннее кольца, 14 роликов
  a.part(key, label);
  a.lat(MAT.bright, [[112, -40], [125, -40], [125, 40], [112, 40], [112, -40]], 'z', 0, 0, z, 48); a.lat(MAT.bright, [[66, -40], [80, -40], [80, 40], [66, 40], [66, -40]], 'z', 0, 0, z, 48);
  for (let i = 0; i < 14; i++) { const t = i / 14 * 6.28319; a.cyl(MAT.bright, 15.5, 62, 'z', 96 * Math.cos(t), 96 * Math.sin(t), z); }
  a.lat(MAT.brass, [[90, 32], [103, 32], [103, 37], [90, 37], [90, 32]], 'z', 0, 0, z, 48);
}
function wheelset(a, x, label, zBox = 1018, boxed = true) {
  a.at([x, Y_AX, 0], () => {
    a.part('axle', label);
    a.lat(MAT.steel, [[0, -1108], [60, -1108], [65, -1102], [65, -934], [72, -922], [82.5, -918], [82.5, -846], [97, -840], [97, -594], [88, -560], [86, -520], [86, -65], [86, 65], [86, 520], [88, 560], [97, 594], [97, 840], [82.5, 846], [82.5, 918], [72, 922], [65, 934], [65, 1102], [60, 1108], [0, 1108]], 'z', 0, 0, 0, 40);
    a.both(s => {
      a.part('wheel', label + (s > 0 ? ', правое' : ', левое'));
      const i = WHEEL.findIndex(p => p[0] === 481.5), j = WHEEL.findIndex(p => p[0] === 462.5);
      a.lat(MAT.wheel, WHEEL.slice(0, i + 1), 'z', 0, 0, 720, 96); a.lat(MAT.bright, WHEEL.slice(i, j + 1), 'z', 0, 0, 720, 96); a.lat(MAT.wheel, WHEEL.slice(j), 'z', 0, 0, 720, 96);
      if (!boxed) return;
      a.part('axlebox', label + (s > 0 ? ', правая' : ', левая'));
      const b = rnd([[-160, -95], [-120, -165], [120, -165], [160, -95], [160, 100], [130, 158], [-130, 158], [-160, 100]], 40);
      a.ext(MAT.cast2, b, 250, 'xy', zBox - 18, { bevel: 8, holes: [ring(126, 40)] });
      for (const q of [-1, 1]) { a.box(MAT.cast2, 34, 210, 30, q * 160, -10, zBox + 62); a.box(MAT.cast2, 34, 210, 30, q * 160, -10, zBox - 100); } // направляющие буксы
      a.lat(MAT.cast2, [[84, -17], [136, -17], [136, 17], [84, 17], [84, -17]], 'z', 0, 0, zBox - 156, 48); // лабиринт
      const S = label + (s > 0 ? ', правая' : ', левая'); bearing(a, 'bearingR', S, zBox - 62); bearing(a, 'bearingF', S, zBox + 22);
      a.part('endwasher', S); a.cyl(MAT.steel, 88, 16, 'z', 0, 0, zBox + 76); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + .78; a.bolt(MAT.steel, 17, 'z', 50 * Math.cos(t), 50 * Math.sin(t), zBox + 90); }
      a.part('boxcover', label + (s > 0 ? ', правая' : ', левая'));
      a.ext(MAT.cast, rnd([[-140, -140], [140, -140], [140, 140], [-140, 140]], 60), 26, 'xy', zBox + 120, { bevel: 5, holes: [ring(88, 32)] });
      a.lat(MAT.cast, [[90, -23], [118, -23], [104, 23], [90, 23], [90, -23]], 'z', 0, 0, zBox + 148, 40);
      for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) a.bolt(MAT.steel, 18, 'z', p * 108, q * 108, zBox + 140);
      a.part('inspcover', S); a.cyl(MAT.cast, 101, 13, 'z', 0, 0, zBox + 178); for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) a.bolt(MAT.steel, 10, 'z', p * 62, q * 62, zBox + 188); a.cyl(MAT.steel, 24, 12, 'z', 0, 0, zBox + 190, { seg: 6 });
    });
  });
}

// ---- Тележка 18-100 (ЦНИИ-Х3). База 1850, расстояние между центрами рессорных комплектов 2036, между скользунами 1524
const SF_OUT = sym([[0, 812], [420, 812], [700, 774], [1070, 762], [1170, 735], [1206, 680], [1206, 372], [1180, 352], [1094, 352], [1094, 612], [1066, 640], [784, 640], [756, 612], [756, 352], [690, 340], [560, 262], [430, 178], [330, 160], [0, 160]]);
const SF_WIN = sym([[0, 748], [262, 748], [331, 700], [331, 300], [350, 252], [0, 252]]);
const SF_TRI = [[452, 712], [660, 690], [694, 655], [694, 430], [650, 392], [470, 282], [440, 300], [440, 695]];

const SPR = [[-212, 0], [0, 0], [212, 0], [-106, 184], [106, 184], [-106, -184], [106, -184]];
function spring(a, label, i, broken) {
  const [x, z] = SPR[i]; a.part('springs', label + ', пружина ' + (i + 1));
  if (broken) { // излом витка наружной пружины
    const c = new Coil(85, 180, 4.4), P = []; for (let k = 0; k <= 60; k++) P.push(c.getPoint(k / 60 * .52)); const Q = []; for (let k = 0; k <= 60; k++) Q.push(c.getPoint(.56 + k / 60 * .44).add(new THREE.Vector3(16, 6, 12)));
    for (const L of [P, Q]) a.add(MAT.spring, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 80, 15, 9), TRS(x, 267, z));
    for (const v of [P[60], Q[0]]) a.sph(MAT.bright, 15.5, x + v.x, 267 + v.y, z + v.z);
  } else a.coil(MAT.spring, 85, 15, 238, 5.5, x, 253, z);
  a.coil(MAT.spring, 55.5, 10.5, 238, 7.95, x, 253, z);
}
function springSet(a, label) { for (let i = 0; i < 7; i++) spring(a, label, i); }

function bogie18100(a, o = {}) {
  [[925, 'Кол. пара 1'], [-925, 'Кол. пара 2']].forEach(([x, l]) => wheelset(a, x, l));
  a.both(s => {
    const L = s > 0 ? 'правая сторона' : 'левая сторона';
    a.part('sideframe', L);
    a.at([0, 0, 1018], () => {
      const tr2 = mir(SF_TRI), ho = [SF_WIN, SF_TRI, tr2];
      a.ext(MAT.cast, SF_OUT, 66, 'xy', 0, { holes: ho, bevel: 6 });
      a.ext(MAT.cast, SF_OUT, 176, 'xy', 0, { holes: [inset(SF_OUT, 24)], bevel: 5 });
      for (const w of ho) a.ext(MAT.cast, inset(w, -24), 150, 'xy', 0, { holes: [w], bevel: 5 });
      a.box(MAT.cast, 690, 34, 560, 0, 236, 0);                                    // опорная площадка рессорного комплекта
      a.box(MAT.cast, 640, 60, 300, 0, 200, 0);
      for (const x of [-1, 1]) for (const z of [-1, 1]) a.box(MAT.cast, 24, 40, 60, x * 300, 262, z * 250);
      for (const x of [-1, 1]) { a.box(MAT.cast, 26, 180, 190, x * 1103, 470, 0); a.box(MAT.cast, 26, 180, 190, x * 747, 470, 0); } // буксовые направляющие
      for (const x of [-1, 1]) { a.box(MAT.cast, 90, 70, 60, x * 410, 672, -120); a.cyl(MAT.cast, 26, 70, 'x', x * 410, 640, -120); }     // кронштейны подвески башмака
      for (let i = 0; i < 5; i++) a.cyl(MAT.cast, 14, 10, 'z', 560 + i * 34, 745, 36);                                             // шишки — код селекции
    });
    for (const x of [-1, 1]) {
      a.part('fricplate', L + (x > 0 ? ', колонка 1' : ', колонка 2'));
      a.box(MAT.steel, 16, 235, 205, x * 321, 590, 1018); for (const y of [500, 680]) for (const z of [-70, 70]) a.cyl(MAT.cast2, 13, 5, 'x', x * 311.5, y, 1018 + z);
      a.part('wedge', L + (x > 0 ? ', клин 1' : ', клин 2'));
      a.ext(MAT.cast2, [[x * 314, 500], [x * 314, 690], [x * 300, 694], [x * 196, 512], [x * 196, 500]], 178, 'xy', 1018, { bevel: 4 }); a.cyl(MAT.cast2, 50, 20, 'y', x * 230, 496, 1018);
    }
    a.at([0, 0, 1018], () => springSet(a, L));
  });
  a.part('bolster');
  const prof = sym([[0, 770], [330, 770], [620, 742], [880, 728], [1230, 722], [1236, 492], [860, 492], [700, 470], [430, 372], [0, 372]]);
  a.ext(MAT.cast2, prof, 300, 'zy', 0, { bevel: 12, holes: [[[-560, 560], [-470, 640], [-330, 640], [-330, 470], [-440, 470]], [[560, 560], [470, 640], [330, 640], [330, 470], [440, 470]]] });
  for (const s of [-1, 1]) a.at([0, 0, s * 1040], () => a.ext(MAT.cast2, [[-180, 492], [180, 492], [286, 690], [286, 722], [-286, 722], [-286, 690]], 190, 'xy', 0, { bevel: 8 }));
  for (const s of [-1, 1]) for (const q of [-1, 1]) a.box(MAT.cast2, 40, 300, 305, s * 170, 560, q * 197);
  a.box(MAT.cast2, 430, 26, 1500, 0, 742, 0);
  a.part('bowl');
  a.lat(MAT.cast2, [[27, 770], [27, Y_CP - 4], [151.25, Y_CP - 4], [151.25, Y_CP + 26], [186, Y_CP + 26], [200, 770]].reverse(), 'y', 0, 0, 0, 64); a.add(MAT.bright, new THREE.RingGeometry(28, 150, 64).rotateX(-Math.PI / 2), TRS(0, Y_CP - 3, 0));
  a.part('kingpin'); a.cyl(MAT.steel, 24, 300, 'y', 0, 820, 0);
  a.both(s => {
    const L = s > 0 ? 'правый' : 'левый';
    a.part('sidebearing', L); a.at([0, 0, 762], () => { a.box(MAT.cast2, 250, 62, 130, 0, 778, 0); a.box(MAT.cast2, 290, 18, 150, 0, 760, 0); for (const x of [-128, 128]) a.bolt(MAT.steel, 14, 'y', x, 774, 45); });
    a.part('sbcap', L); a.box(MAT.steel, 262, 50, 142, 0, 836 - (o.sb || 0), 762); a.box(MAT.bright, 230, 3, 110, 0, 861 - (o.sb || 0), 762);
  });
  bogieBrake(a, 925, 0);
}

// Рычажная передача двухосной тележки с односторонним нажатием колодок
function bogieBrake(a, ax, dy) {
  for (const q of [1, -1]) {
    const Q = q > 0 ? 'триангель 1' : 'триангель 2', yT = Y_AX - 58 + dy, xT = q * (ax - 566);
    a.part('triangle', Q);
    a.bar(MAT.brake, SEC.C(90, 50, 8, 8), 1500, 'z', xT, yT, 0, -q); a.rod(MAT.brake, [xT - q * 8, yT, 700], [xT - q * 210, yT, 40], 14); a.rod(MAT.brake, [xT - q * 8, yT, -700], [xT - q * 210, yT, -40], 14);
    a.box(MAT.brake, 210, 60, 26, xT - q * 105, yT, 34); a.box(MAT.brake, 210, 60, 26, xT - q * 105, yT, -34); a.cyl(MAT.brake, 22, 1720, 'z', xT, yT, 0);
    a.both(s => {
      const L = Q + (s > 0 ? ', правая' : ', левая'), A0 = q > 0 ? Math.PI : 0, cx = q * ax, cy = Y_AX + dy, th = q > 0 ? .13 : -.13;
      const arc = (r1, r2, d) => { const p = []; for (let i = 0; i <= 14; i++) p.push([cx + r2 * Math.cos(A0 + th - d + 2 * d * i / 14), cy + r2 * Math.sin(A0 + th - d + 2 * d * i / 14)]); for (let i = 14; i >= 0; i--) p.push([cx + r1 * Math.cos(A0 + th - d + 2 * d * i / 14), cy + r1 * Math.sin(A0 + th - d + 2 * d * i / 14)]); return p; };
      a.part('pad', L); a.ext(MAT.pad, arc(R_W + 5, R_W + 48, .36), 80, 'xy', 802, { bevel: 2 }); a.ext(MAT.steel, arc(R_W + 48, R_W + 54, .36), 80, 'xy', 802);
      a.part('shoe', L); a.ext(MAT.cast, arc(R_W + 54, R_W + 82, .33), 72, 'xy', 802, { bevel: 4 }); a.box(MAT.cast, 70, 110, 60, cx - q * (R_W + 92), cy - 58, 802);
      a.part('cotter', L); const c = arc(R_W + 60, R_W + 66, .43); a.ext(MAT.galv, c, 26, 'xy', 802); const e = c[14]; a.box(MAT.galv, 26, 40, 30, c[q > 0 ? 0 : 14][0], c[q > 0 ? 0 : 14][1] + 14, 802);
      a.part('hanger', L); const x1 = cx - q * (R_W + 100), x2 = q * (ax - 515), y2 = 640 + dy;
      for (const z of [750, 854]) a.rod(MAT.brake, [x1, yT + 6, z], [x2, y2, z], 13); a.rod(MAT.brake, [x2, y2, 738], [x2, y2, 905], 15); a.rod(MAT.brake, [x1, yT + 4, 738], [x1, yT + 4, 866], 13);
    });
    a.part('vlever', q > 0 ? 'рычаг 1' : 'рычаг 2');
    const xb = q * (ax - 760), xm = xT - q * 200, xt = q * (ax - 640);
    for (const z of [-17, 17]) a.flat(MAT.brake, [xb, 300 + dy, z], [xt, 850 + dy, z], 90, 12, Math.PI / 2 * 0);
    for (const [x, y] of [[xb, 312 + dy], [xm, yT], [xt, 840 + dy]]) a.cyl(MAT.steel, 20, 90, 'z', x, y, 0);
  }
  a.part('strut'); const xe = ax - 760; for (const z of [-34, 34]) a.box(MAT.brake, 2 * xe + 60, 70, 12, 0, 312 + dy, z);
  for (const x of [-xe, xe]) for (const h of [-1, 1]) a.cyl(MAT.steel, 20, 10, 'z', x, 312 + dy, h * 44);
  a.part('deadlink'); a.box(MAT.brake, 180, 16, 60, -ax + 560, 840 + dy, 0); a.box(MAT.brake, 130, 90, 14, -ax + 650, 800 + dy, 60); a.box(MAT.brake, 130, 90, 14, -ax + 650, 800 + dy, -60);
}

// ---- Четырёхосная тележка 18-101: две 18-100 и штампосварная соединительная балка (база 3200)
function bogie18101(a) {
  for (const s of [1, -1]) a.at([s * 1600, 0, 0], () => { a.pre = s > 0 ? 'Двухосная тележка А, ' : 'Двухосная тележка Б, '; bogie18100(a, { sb: 12 }); });
  a.pre = '';
  a.part('connbeam');
  const p = sym([[0, 1010], [600, 1010], [1050, 960], [1780, 960], [1780, 880], [1000, 880], [760, 700], [0, 700]]);
  for (const z of [-190, 190]) a.ext(MAT.frame, p, 16, 'xy', z);
  a.box(MAT.frame, 1200, 18, 500, 0, 1012, 0); a.box(MAT.frame, 1520, 18, 500, 0, 700, 0);
  for (const s of [-1, 1]) { a.box(MAT.frame, 730, 18, 500, s * 1415, 962, 0); a.box(MAT.frame, 760, 18, 500, s * 1390, 880, 0); a.box(MAT.frame, 470, 16, 500, s * 825, 986, 0, [0, 0, -s * .112]); a.box(MAT.frame, 300, 16, 500, s * 880, 790, 0, [0, 0, s * .643]); }
  for (const s of [-1, 1]) { a.cyl(MAT.cast2, 150, 78, 'y', s * 1600, 836, 0); a.box(MAT.frame, 260, 94, 1640, s * 1600, 925, 0); a.both(() => a.box(MAT.steel, 200, 22, 110, s * 1600, 870, 762)); }
  a.box(MAT.frame, 420, 190, 1700, 0, 910, 0); a.both(() => a.box(MAT.steel, 260, 30, 150, 0, 1020, 762));
  a.part('bowl', 'центральный подпятник'); a.lat(MAT.cast2, [[0, 1021], [226, 1021], [226, 1052], [262, 1052], [270, 1010]], 'y');
}

// ---- Тележка КВЗ-И2 (изотермические вагоны): база 2400, двойное подвешивание
function bogieKVZ(a) {
  [[1200, 'Кол. пара 1'], [-1200, 'Кол. пара 2']].forEach(([x, l]) => wheelset(a, x, l));
  a.part('kframe');
  a.both(() => {
    a.ext(MAT.frame, sym([[0, 700], [560, 700], [820, 800], [1560, 800], [1560, 690], [900, 690], [620, 560], [0, 560]]), 170, 'xy', 1018, { bevel: 6 });
  });
  for (const x of [-560, 560]) { for (const q of [-1, 1]) { a.box(MAT.frame, 200, 160, 890, x, 650, q * 505); a.box(MAT.frame, 230, 14, 890, x, 738, q * 505); a.box(MAT.frame, 12, 160, 120, x + q * 106, 650, 0); } }
  for (const x of [-1540, 1540]) a.box(MAT.frame, 90, 110, 1900, x, 745, 0);
  a.both(s => {
    for (const x of [1200, -1200]) {
      const L = (x > 0 ? 'кол. пара 1' : 'кол. пара 2') + (s > 0 ? ', правая' : ', левая');
      a.part('kboxspring', L);
      for (const q of [-1, 1]) { a.box(MAT.cast, 190, 40, 200, x + q * 268, 360, 1018); // крылья буксы
        a.coil(MAT.spring, 72, 15, 300, 5, x + q * 272, 382, 1018); a.cyl(MAT.steel, 34, 420, 'y', x + q * 272, 520, 1018); a.cyl(MAT.steel, 44, 24, 'y', x + q * 272, 330, 1018); }
    }
    a.part('kelliptic', s > 0 ? 'правый комплект' : 'левый комплект');
    for (const z of [836, 900, 1136, 1196]) for (const v of [1, -1]) for (let i = 0; i < 6; i++) {
      const hl = 400 - i * 52, P = []; for (let k = 0; k <= 12; k++) { const u = -1 + k / 6, X = u * hl; P.push([X, 545 + v * (22 + i * 12 + 78 * (1 - (X / 400) ** 2))]); }
      const B = P.concat(P.slice().reverse().map(([x, y]) => [x, y + v * 11])); a.ext(MAT.spring, v > 0 ? B.reverse() : B, 60, 'xy', z);
    }
    for (const v of [1, -1]) for (const z of [868, 1168]) a.box(MAT.steel, 120, 100, 128, 0, 545 + v * 130, z);
    a.part('klink', s > 0 ? 'правые' : 'левые'); for (const x of [-430, 430]) { a.rod(MAT.steel, [x, 700, 1140], [x, 380, 1180], 20); a.rod(MAT.steel, [x, 700, 890], [x, 380, 850], 20); }
    a.part('sidebearing', s > 0 ? 'правый' : 'левый'); a.box(MAT.cast2, 230, 60, 130, 0, 800, 762); a.part('sbcap', s > 0 ? 'правый' : 'левый'); a.box(MAT.steel, 240, 30, 140, 0, 844, 762);
  });
  a.part('kplank'); a.box(MAT.frame, 900, 50, 2420, 0, 385, 0);
  a.part('bolster'); a.ext(MAT.cast2, sym([[0, 770], [900, 770], [1230, 745], [1230, 700], [820, 690], [560, 620], [0, 620]]), 330, 'zy', 0, { bevel: 10 });
  a.part('bowl'); a.lat(MAT.cast2, [[27, 768], [27, Y_CP - 4], [151, Y_CP - 4], [152, Y_CP + 26], [186, Y_CP + 26], [200, 768]].reverse(), 'y');
  a.part('kingpin'); a.cyl(MAT.steel, 24, 300, 'y', 0, 820, 0);
  bogieBrake(a, 1200, 0);
}

// ---- Автосцепное устройство СА-3. Начало координат: ось зацепления, +X наружу
const CA3 = [[-330, 85], [-200, 130], [-135, 172], [-130, 95], [-35, 60], [-12, 112], [5, 112], [80, 105], [84, 62], [58, 28], [-78, 4], [-78, -100], [12, -108], [34, -56], [95, -72], [130, -96], [130, -170], [58, -206], [-150, -206], [-300, -150], [-330, -85]].map(([x, z]) => [x, z * 1.115]);
// Концевой кран с рукавом. xh, y, z — место крана от оси зацепления; len — длина рукава, 1 обычная; hz — куда по z уходит головка
function airEnd(a, o) {
  const { xh, y = -95, z: zh, ck = 'endcock', hk = 'hose', body = MAT.brake, grip = MAT.red, head = MAT.cast2, len = 1, hz = 100, dx = 1, label = '' } = o, q = v => y - (v + 95) * -1 * len, X = v => xh + 88 + (v - 88) * dx;
  a.part(ck, label).axis([xh - 20, y, zh], [xh - 20, y + 95, zh]); a.cyl(body, 44, 120, 'x', xh - 20, y, zh); a.sph(body, 52, xh - 20, y, zh); a.cyl(MAT.steel, 30, 26, 'x', xh - 92, y, zh, { seg: 6 }); a.box(grip, 26, 14, 190, xh - 20, y + 59, zh - 60); a.cyl(body, 20, 50, 'y', xh - 20, y + 40, zh);
  a.rod(body, [xh + 40, y, zh], [xh + 90, y - 25, zh], 30);
  a.part(hk, label); const H = new THREE.CatmullRomCurve3([[X(88), y - 24, zh], [X(170), q(-190), zh + hz * .04], [X(235), q(-330), zh + hz * .2], [X(270), q(-470), zh + hz * .6], [X(330), q(-590), zh + hz]].map(p => new THREE.Vector3(...p)));
  a.add(MAT.rubber, new THREE.TubeGeometry(H, 40, 29, 16)); for (const t of [.03, .09, .9, .96]) { const p = H.getPoint(t), q = H.getTangent(t); const e = p.clone().add(q.multiplyScalar(16)); a.rod(MAT.galv, p.toArray(), e.toArray(), 33, 18); }
  const hx = X(330) - 330, hy = q(-590) + 590; a.ext(head, rnd([[hx + 300, hy - 660], [hx + 400, hy - 660], [hx + 430, hy - 600], [hx + 400, hy - 560], [hx + 310, hy - 575]], 20), 70, 'xy', zh + hz + 4, { bevel: 8 }); a.tor(MAT.rubber, 26, 9, 'z', hx + 370, hy - 615, zh + hz + 42);
}
function coupler(a, d, sill = 175, o = {}) {
  const ros = Math.max(40, Math.min(185, d - 425));
  a.at([0, Y_CPL, 0], () => {
    a.part('chead');
    a.ext(MAT.cast2, CA3, 250, 'xz', 0, { bevel: 9 });
    a.ext(MAT.cast2, [[-150, -206], [58, -206], [130, -170], [130, -96], [95, -72], [34, -56], [12, -108], [-78, -100], [-120, -60]].map(([x, z]) => [x, z * 1.115]), 360, 'xz', -14, { bevel: 12 });       // большой зуб
    a.ext(MAT.cast2, [[-270, 120], [-150, 120], [-168, 205], [-236, 214], [-270, 170]], 120, 'xy', -40, { bevel: 8 }); a.box(MAT.cast2, 210, 26, 24, -190, 130, -70, [0, .3, 0]);
    a.ext(MAT.cast2, [[-330, -95], [-330, 95], [-1000, 88], [-1000, -88]], 126, 'xy', 0, { bevel: 8 });                                                                    // хвостовик
    a.box(MAT.cast2, 34, 210, 176, -345, 0, 0); // упор головы
    a.part('clock'); a.ext(MAT.steel, [[-90, 30], [52, 6], [60, -34], [-90, -62]], 178, 'xz', 4, { bevel: 7 });
    a.part('clockholder'); a.box(MAT.steel, 46, 128, 26, -52, 0, -80);
    a.part('clifter').axis([-148, -36, 160], [-148, -36, 200]); a.cyl(MAT.steel, 40, 66, 'z', -148, -36, 160, { r2: 34 }); a.box(MAT.steel, 34, 104, 20, -148, 8, 196); a.tor(MAT.steel, 18, 6, 'z', -148, 62, 196);
    a.part('cfuse'); a.box(MAT.steel, 100, 26, 22, -20, 62, -14); a.box(MAT.steel, 34, 60, 22, -62, 40, -14); a.cyl(MAT.steel, 22, 26, 'z', -45, 62, -14);
    a.part('clift2'); a.cyl(MAT.steel, 36, 30, 'z', -120, -36, 60); a.box(MAT.steel, 70, 36, 26, -90, -20, 60, [0, 0, .5]); a.box(MAT.steel, 30, 66, 26, -128, 0, 60);
    a.part('rosette');
    a.ext(MAT.cast, [[-230, -170], [230, -170], [230, 260], [-230, 260]], 30, 'zy', -d + 15, { holes: [[[-95, -125], [95, -125], [95, 125], [-95, 125]]], bevel: 5 });
    a.ext(MAT.cast, [[-165, 40], [165, 40], [165, 215], [-165, 215]], ros, 'zy', -d + ros / 2, { bevel: 10, holes: [[[-98, 50], [98, 50], [98, 130], [-98, 130]]] });
    for (const z of [-150, 150]) a.box(MAT.cast, ros * .8, 60, 34, -d + ros * .4, 175, z);
    for (const z of [-200, 200]) for (const y of [-130, 0, 130, 235]) a.bolt(MAT.steel, 16, 'x', -d + 36, y, z);
    a.part('chang'); for (const z of [-130, 130]) { a.rod(MAT.steel, [-d + ros * .55, 224, z], [-d + ros * .55, -128, z], 13); a.cyl(MAT.steel, 26, 18, 'y', -d + ros * .55, 228, z); a.cyl(MAT.steel, 26, 16, 'y', -d + ros * .55, -134, z); }
    a.part('cbeam'); a.ext(MAT.cast2, [[-165, -124], [165, -124], [150, -70], [92, -70], [82, -97], [-82, -97], [-92, -70], [-150, -70]], 90, 'zy', -d + ros * .55, { bevel: 5 });
    a.part('cwedge'); a.box(MAT.steel, 92, 370, 32, -925, -12, 0); a.box(MAT.steel, 100, 16, 60, -925, -190, 0);
    a.part('yoke'); for (const y of [-148, 148]) a.box(MAT.cast2, 830, 26, 160, -1240, y, 0); a.box(MAT.cast2, 50, 322, 160, -1655, 0, 0); for (const z of [-88, 88]) a.ext(MAT.cast2, rnd([[-840, -150], [-840, 150], [-980, 150], [-980, -150]], 30), 26, 'xy', z);
    a.part('stopplate'); a.box(MAT.steel, 44, 250, 320, -1022, 0, 0);
    a.part('draft'); a.box(MAT.cast, 470, 230, 318, -1390, 0, 0); a.cyl(MAT.cast2, 92, 100, 'x', -1096, 0, 0, { seg: 6 }); for (const y of [-70, 0, 70]) a.box(MAT.cast, 420, 16, 330, -1390, y, 0);
    a.part('stops'); a.both(() => { a.box(MAT.cast, 200, 260, 60, -900, 0, sill - 34); a.box(MAT.cast, 190, 260, 60, -1724, 0, sill - 34); for (const x of [-960, -900, -840, -1780, -1720, -1660]) for (const y of [-80, 0, 80]) a.cyl(MAT.steel, 13, 14, 'z', x, y, sill + 14); });
    a.part('supportplate'); a.box(MAT.steel, 150, 20, 540, -1370, -176, 0); a.both(() => { for (const x of [-1420, -1320]) for (const z of [205, 245]) a.bolt(MAT.steel, 17, 'y', x, -194, z, 60); });
    // Расцепной привод — слева от автосцепки, если смотреть на торец вагона
    const xu = -d + 95;
    a.part('unrod').axis([xu, 70, 300], [xu, 70, 1300]); a.pipe(MAT.brake, [[xu + 25, -20, 240], [xu + 25, 70, 240], [xu, 70, 330], [xu, 70, 1290], [xu + 30, -200, 1290], [xu + 30, -300, 1230]], 14, { R: 50 });
    for (const z of [360, 1170]) { a.box(MAT.brake, 96, 90, 14, xu - 40, 74, z); a.box(MAT.brake, 14, 120, 90, -d + 8, 74, z); }
    a.part('unchain'); const c0 = [xu + 25, -20, 240], c1 = [-148, 62, 200], n = 11; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = c0[0] + (c1[0] - c0[0]) * t, z = c0[2] + (c1[2] - c0[2]) * t, y = c0[1] + (c1[1] - c0[1]) * t - 90 * Math.sin(Math.PI * t); a.at([x, y, z, i % 2 ? Math.PI / 2 : 0, 0, 0], () => a.at([0, 0, 0, 0, 0, 0, 1.5, .85, 1], () => a.tor(MAT.steel, 13, 4, 'z'))); }
    // Концевой кран и соединительный рукав — справа
    if (!o.noAir) airEnd(a, { xh: -d + 90, z: -330 });
  });
}

// ---- Воздушная часть тормоза и рычажная передача под рамой. y0 — высота оси цилиндра
function cylBody(a, label = '', piv = 420) { // тормозной цилиндр, шток в сторону +X
  a.part('cylinder', label); a.lat(MAT.brake, [[178, -165], [190, -165], [190, 165], [178, 165], [178, -165]], 'x', 0, 0, 0, 64); a.cyl(MAT.brake, 225, 24, 'x', -172, 0, 0); a.sph(MAT.brake, 188, -172, 0, 0, [.35, 1, 1]);
  a.lat(MAT.brake, [[178, 150], [225, 150], [225, 168], [178, 168], [178, 150]], 'x', 0, 0, 0, 64); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.28319; a.bolt(MAT.steel, 13, 'x', -190, 208 * Math.sin(t), 208 * Math.cos(t)); }
  a.part('cylcover', label); a.lat(MAT.brake, [[30, 170], [225, 170], [225, 188], [150, 190], [62, 240], [30, 240], [30, 170]], 'x', 0, 0, 0, 64); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.28319; a.bolt(MAT.steel, 13, 'x', 194, 208 * Math.sin(t), 208 * Math.cos(t)); }
  a.part('cylspring', label); a.at([-88, 0, 0, 0, 0, -Math.PI / 2], () => a.coil(MAT.spring, 105, 9, 250, 5, 0, 0, 0));
  a.part('cylpiston', label); a.cyl(MAT.cast2, 170, 30, 'x', -110, 0, 0); a.tor(MAT.rubber, 170, 8, 'x', -122, 0, 0); a.cyl(MAT.bright, 26, piv - 80, 'x', (piv - 100 - 60) / 2 + 10, 0, 0); a.box(MAT.brake, 70, 60, 60, piv, 0, 0);
}
function distBody(a, label = '') { // 483: рабочая камера, главная и магистральная части
  a.part('distributor', label); a.ext(MAT.brake, rnd([[-150, -130], [150, -130], [150, 130], [-150, 130]], 40), 230, 'xy', 0, { bevel: 14 }); a.box(MAT.frame, 340, 18, 260, 0, 142, 0);
  a.part('vrmain', label); a.cyl(MAT.cast2, 105, 90, 'z', 0, 0, -160); a.cyl(MAT.cast2, 90, 70, 'z', 0, 0, -235); a.cyl(MAT.cast2, 100, 18, 'z', 0, 0, -262); a.box(MAT.brass, 30, 60, 24, 0, 70, -285); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28319; a.bolt(MAT.steel, 11, 'z', 86 * Math.cos(t), 86 * Math.sin(t), -274); }
  a.part('vrmag', label); a.cyl(MAT.cast2, 95, 110, 'z', 0, 0, 170); a.cyl(MAT.cast2, 118, 26, 'z', 0, 0, 225); a.box(MAT.brass, 60, 26, 30, 0, 40, 246); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28319; a.bolt(MAT.steel, 12, 'z', 96 * Math.cos(t), 96 * Math.sin(t), 242); }
}
function brakeRig(a, o) {
  const { base, L, y0 = 905, xc = 0, yRod = 838, zP = 330, yP = 965, ax = 925, zr = 0 } = o, xb = base / 2 - (ax - 640), d = (L - o.Lf) / 2;
  a.at([xc, y0, 560], () => { cylBody(a); a.part('cylbracketB'); a.box(MAT.frame, 260, 20, 420, 0, 205, 0); a.box(MAT.frame, 20, 160, 380, 60, 150, -120); });
  a.part('hlever', 'горизонтальный рычаг 1'); a.box(MAT.brake, 90, 16, 680 - zr, xc + 440, y0 - 36, 270 + zr / 2); a.box(MAT.brake, 90, 16, 680 - zr, xc + 440, y0 + 36, 270 + zr / 2);
  for (const z of [560, 332 + zr / 2, zr]) a.cyl(MAT.steel, 20, 110, 'y', xc + 440, y0, z);
  a.part('hlever', 'горизонтальный рычаг 2'); a.box(MAT.brake, 90, 16, 680 - zr, xc - 420, y0 - 36, 270 + zr / 2); a.box(MAT.brake, 90, 16, 680 - zr, xc - 420, y0 + 36, 270 + zr / 2); a.box(MAT.brake, 170, 60, 40, xc - 340, y0, 560);
  for (const z of [560, 332 + zr / 2, zr]) a.cyl(MAT.steel, 20, 110, 'y', xc - 420, y0, z);
  a.part('hstrut'); a.rod(MAT.brake, [xc - 420, y0, 332 + zr / 2], [xc + 440, y0, 332 + zr / 2], 17);
  a.part('rods', 'главная тяга к тележке 1'); a.rod(MAT.brake, [xc + 440, y0, zr], [xb, yRod, 0], 17);
  a.part('rods', 'главная тяга к тележке 2'); a.rod(MAT.brake, [xc - 420, y0, zr], [-xb, yRod, 0], 17);
  a.part('regulator'); const t0 = [xc + 440 + 380, 0], T = x => y0 + (yRod - y0) * (x - xc - 440) / (xb - xc - 440), x0 = xc + 640, ZT = x => zr * (1 - (x - xc - 440) / (xb - xc - 440)); if (xb - x0 > 750) { const A = [x0, T(x0), ZT(x0)], B = [x0 + 520, T(x0 + 520), ZT(x0 + 520)]; a.axis(A, B); a.rod(MAT.brake, A, B, 56, 24); for (const f of [.05, .93]) for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; a.box(MAT.brake, 44, 24, 26, x0 + 520 * f, T(x0 + 520 * f) + 60 * Math.cos(t), ZT(x0 + 520 * f) + 60 * Math.sin(t), [t, 0, 0]); } a.rod(MAT.steel, [x0 + 520, T(x0 + 520), ZT(x0 + 520)], [x0 + 640, T(x0 + 640), ZT(x0 + 640)], 32, 20); a.rod(MAT.steel, [x0 - 60, T(x0 - 60), ZT(x0 - 60)], [x0, T(x0), ZT(x0)], 40, 20); a.rod(MAT.bright, [x0 + 640, T(x0 + 640), ZT(x0 + 640)], [Math.min(x0 + 1100, xb - 60), T(Math.min(x0 + 1100, xb - 60)), ZT(Math.min(x0 + 1100, xb - 60))], 20, 14); }
  a.part('safety'); for (const s of [-1, 1]) for (const f of [.45, .85]) { const x = xc + s * (450 + (xb - Math.abs(xc) - 450) * f), y = y0 + (yRod - y0) * f - 60; a.pipe(MAT.brake, [[x, 930, 190], [x, y, 120], [x, y, -120], [x, 930, -190]], 9, { R: 40 }); }
  const rz = -(o.zR || 640), ry = o.yR || y0 + 50;
  a.part('reservoir'); a.cyl(MAT.brake, 150, 800, 'x', xc - 850, ry, rz); for (const s of [-1, 1]) a.sph(MAT.brake, 150, xc - 850 + s * 400, ry, rz, [.45, 1, 1]); for (const s of [-250, 250]) { a.tor(MAT.frame, 154, 8, 'x', xc - 850 + s, ry, rz); a.box(MAT.frame, 50, 60, 260, xc - 850 + s, ry + 165, rz); } a.cyl(MAT.brass, 14, 40, 'y', xc - 850, ry - 165, rz);
  a.at([xc + 420, ry, rz], () => distBody(a));
  a.part('exhaust'); a.rod(MAT.steel, [xc + 420, ry - 40, rz - 260], [xc + 420, ry - 60, -1380], 6); a.tor(MAT.steel, 32, 6, 'x', xc + 420, ry - 62, -1412);
  a.part('autoregime'); const xa = -base / 2 + 0, za = 560; a.cyl(MAT.brake, 62, 150, 'y', xa + 330, 980, za - 160); a.cyl(MAT.brake, 78, 60, 'y', xa + 330, 1070, za - 160); a.cyl(MAT.steel, 22, 130, 'y', xa + 330, 850, za - 160); a.box(MAT.brake, 140, 20, 150, xa + 330, 1108, za - 160); a.box(MAT.frame, 80, 24, 700, xa + 330, 775, za - 160);
  // Магистраль: от концевого крана до концевого крана
  const xe = L / 2 - d + 20; a.part('airline');
  a.pipe(MAT.brake, [[xe, Y_CPL - 95, -330], [xe - 700, Y_CPL - 95, -330], [xe - 1100, yP, -zP], [-xe + 1100, yP, zP * (o.cross ? 1 : 1)], [-xe + 700, Y_CPL - 95, 330], [-xe, Y_CPL - 95, 330]], 21, { R: 160 });
  a.part('tee'); const zt = (x) => -zP + (2 * zP) * ((xe - 1100 - x) / (2 * (xe - 1100))), xt = Math.abs(xc + 1320) < 500 ? xc + 2100 : xc + 1320; a.sph(MAT.cast2, 50, xt, yP, zt(xt)); a.cyl(MAT.cast2, 36, 130, 'x', xt, yP, zt(xt)); a.sph(MAT.cast2, 44, xt - 10, yP, zt(xt) - 130); a.axis([xt - 10, yP, zt(xt) - 130], [xt - 10, yP + 50, zt(xt) - 130]); a.box(MAT.red, 24, 12, 130, xt - 10, yP + 50, zt(xt) - 160);
  a.part('branch', 'к воздухораспределителю'); a.pipe(MAT.brake, [[xt, yP, zt(xt)], [xt, yP, rz * .8], [xc + 560, ry, rz]], 14); a.part('branch', 'к запасному резервуару'); a.pipe(MAT.brake, [[xc + 280, ry, rz], [xc - 440, ry, rz]], 14);
  a.part('branch', 'к авторежиму и цилиндру'); a.pipe(MAT.brake, [[xc + 340, ry - 60, rz + 60], [xc + 340, 990, -230], [xc + 60, 1000, 230], [xc + 60, y0 + 100, 420]], 14); a.pipe(MAT.brake, [[xc - 180, y0 + 60, 560], [xa + 900, 1010, 480], [xa + 330, 1010, za - 160]], 14);
  if (o.hand !== false) { a.part('handbrake'); a.at([xc - 900, 0, 0], () => { a.rod(MAT.brake, [0, y0 + 40, 420], [0, y0 + 40, o.zW || 1330], 20); const z = o.zW || 1330; a.axis([0, y0 + 40, 0], [0, y0 + 40, z]); a.tor(MAT.red, 190, 14, 'z', 0, y0 + 40, z); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; a.rod(MAT.red, [0, y0 + 40, z], [190 * Math.cos(t), y0 + 40 + 190 * Math.sin(t), z], 9); } a.cyl(MAT.cast2, 60, 120, 'z', 0, y0 + 40, 420); a.rod(MAT.brake, [0, y0 + 10, 420], [470, y0 + 10, 300], 12); }); }
}

// ---- Рама: хребтовая, шкворневые, концевые, боковые, поперечные балки, пятники и скользуны
function frame(a, o) {
  const F = o.mat || MAT.frame, { base, Lf, W, top = 1230, bot = 900, belly = 0, sideH = 200 } = o, h = top - bot;
  a.part('centersill');
  if (belly) { const p = sym([[0, bot - belly], [base / 2 - 2100, bot - belly], [base / 2 - 1300, bot], [Lf / 2 - 10, bot], [Lf / 2 - 10, top], [0, top]]); for (const s of [-1, 1]) { a.ext(F, p, 14, 'xy', s * 182); a.ext(F, p, 140, 'xy', s * 182, { holes: [inset(p, 16)] }); } }
  else for (const s of [-1, 1]) a.bar(F, SEC.Z(h, 130, 14, 16), Lf - 20, 'x', 0, (top + bot) / 2, s * 175, s);
  a.box(F, Lf - 20, 12, 420, 0, top + 6, 0);
  a.ends(e => {
    const E = e > 0 ? 'конец 1' : 'конец 2', X = base / 2;
    a.part('bodybolster', E); a.both(() => { const p = [[182, bot + 6], [560, bot + 6], [W / 2 - 20, top - sideH + 40], [W / 2 - 20, top - 3], [182, top - 3]]; for (const x of [-120, 120]) a.at([X, 0, 0], () => a.ext(F, p, 12, 'zy', x)); a.box(F, 420, 14, W / 2 - 190, X, top - 6, W / 4 + 90); a.box(F, 380, 14, 400, X, bot + 8, 380); });
    a.part('centerplate', E); a.lat(MAT.cast2, [[0, Y_CP], [148, Y_CP], [150, Y_CP + 4], [150, Y_CP + 45], [210, bot - 28], [210, bot], [0, bot]], 'y', X, 0, 0); a.box(MAT.cast2, 480, 26, 400, X, bot - 14, 0); for (const x of [-205, 205]) for (const z of [-160, -60, 60, 160]) a.cyl(MAT.steel, 15, 14, 'y', X + x, bot - 32, z);
    a.both(s => { a.part('bodybearing', E + (s > 0 ? ', правый' : ', левый')); a.box(MAT.steel, 220, 26, 130, X, 862 + 8 + 13 - (o.sbd || 0), 762); a.box(MAT.cast, 180, 60, 100, X, 918 - (o.sbd || 0), 762); });
    if (o.noEnd) return;
    a.part('endbeam', E); a.box(F, 12, sideH + 90, W - 20, Lf / 2 - 6, top - (sideH + 90) / 2, 0); a.box(F, 150, 12, W - 20, Lf / 2 - 80, top, 0); a.box(F, 90, 12, W / 2 - 260, Lf / 2 - 50, top - sideH - 84, W / 4 + 120); a.box(F, 90, 12, W / 2 - 260, Lf / 2 - 50, top - sideH - 84, -W / 4 - 120);
    a.box(F, 12, 170, 470, Lf / 2 - 6, 930, 0);
    a.part('step', E); a.both(() => { for (const z of [W / 2 - 360, W / 2 - 40]) a.pipe(F, [[Lf / 2 - 70, top - sideH, z], [Lf / 2 - 70, 560, z]], 10); a.box(F, 90, 10, 330, Lf / 2 - 70, 560, W / 2 - 200); a.pipe(MAT.white, [[Lf / 2 + 8, top - 60, W / 2 - 130], [Lf / 2 + 70, top - 60, W / 2 - 130], [Lf / 2 + 70, top - 60, W / 2 - 480], [Lf / 2 + 8, top - 60, W / 2 - 480]], 10); });
  });
  if (!o.noSide) a.both(s => { a.part('sidesill', s > 0 ? 'правая' : 'левая'); a.bar(F, SEC.C(sideH, 75, 8, 11), Lf - 20, 'x', 0, top - sideH / 2, W / 2 - 1, -1); });
  a.part('crossbeam'); for (const x of o.cross || []) { a.both(() => { a.ext(F, [[182, bot + 40], [W / 2 - 20, top - 120], [W / 2 - 20, top - 3], [182, top - 3]], 10, 'zy', x); a.box(F, o.cw || 130, 10, W / 2 - 190, x, top - 4, W / 4 + 90); }); }
}
