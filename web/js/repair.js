// Режим «Ремонт»: снятие, разборка, замена и сборка с соблюдением порядка.

// ключ: [инструмент, что снять раньше [деталь, радиус поиска в метрах], нужен ли подъём кузова, пояснение]
const REP = {
  // буксовый узел
  inspcover: ['Ключ 19', []], boxcover: ['Ключ 30', [['inspcover', .4]]], endwasher: ['Ключ динамометрический', [['boxcover', .4]]],
  axlebox: ['Кран-балка, захват', [['endwasher', .4], ['sideframe', 1.1], ['kframe', 1.8]], 1, 'Корпус снимают вместе с блоками подшипников.'],
  bearingF: ['Пресс', [['axlebox', .4]], 1, 'Блок подшипника выпрессовывают из снятого корпуса. Внутренние кольца с шейки снимают индукционным нагревом.'], bearingR: ['Пресс', [['axlebox', .4], ['bearingF', .3]], 1],
  axle: ['Кран-балка', [['sideframe', 1.5], ['kframe', 1.5]], 1, 'Меняют колёсную пару целиком: ось с напрессованными колёсами и буксами.'],
  // тележка
  sideframe: ['Кран-балка', [['springs', .7], ['wedge', .6], ['hanger', 1], ['connbeam', 2.4]], 1, 'Новую боковую раму подбирают по базе в пару ко второй.'],
  bolster: ['Кран-балка', [['sideframe', 1.3], ['kingpin', .6], ['deadlink', .9], ['connbeam', 2.4], ['sbcap', 1]], 1],
  kingpin: ['Вручную', [['connbeam', 2.4]], 1], sbcap: ['Вручную', [['connbeam', 2.4]], 1, 'При сборке прокладками отрегулируйте зазор скользунов.'],
  springs: ['Домкрат, монтировка', [['connbeam', 2.4]], 1, 'Надрессорную балку вывешивают домкратом и вынимают пружину через проём боковой рамы.'],
  wedge: ['Монтировка', [['springs', .27]], 1], fricplate: ['Пневморубка, заклёпки', [['wedge', .25]], 1], connbeam: ['Кран', [], 1],
  kboxspring: ['Домкрат, ключ', [], 1], kelliptic: ['Пресс для рессор, кран', [], 1], klink: ['Ключ, выколотка', [], 1], kplank: ['Домкрат', [['klink', 1.4], ['kelliptic', 1.4]], 1], kframe: ['Кран', [['kboxspring', 2.6], ['kelliptic', 1.3], ['klink', 1.4], ['bolster', .6]], 1],
  // рычажная передача тележки
  cotter: ['Молоток, выколотка', []], pad: ['Монтировка', [['cotter', .45]], 0, 'Перед заменой выключите тормоз и выпустите воздух. Обе колодки оси должны быть одной толщины.'], hanger: ['Ключ, выколотка', [['pad', .6]]], shoe: ['Ключ', [['pad', .4], ['hanger', .6]]],
  strut: ['Выколотка, шплинты', []], deadlink: ['Выколотка, шплинты', []], vlever: ['Выколотка, шплинты', [['strut', .9]]], triangle: ['Вдвоём, выколотка', [['shoe', 1], ['vlever', .75]]],
  // автосцепка
  unchain: ['Ключ', []], unrod: ['Ключ 24', [['unchain', 1.2]]], clifter: ['Ключ 14', [['unchain', .9]], 0, 'Сначала вывернуть стопорный болт.'], clock: ['Вручную', [['clifter', .5]]], clockholder: ['Вручную', [['clock', .4]]], cfuse: ['Вручную', [['clockholder', .4]]], clift2: ['Вручную', [['cfuse', .4]]],
  cwedge: ['Ключ 32, лом', []], chead: ['Кран-укосина', [['cwedge', .9], ['unchain', 1.2]], 0, 'Клин выбит, корпус вынимают из розетки вперёд.'], cbeam: ['Монтировка', [['chead', .9]]], chang: ['Вручную', [['cbeam', .5]], 0, 'Подвески ставят широкой головкой вверх.'],
  supportplate: ['Ключ 32, гайковёрт', []], yoke: ['Подъёмник', [['supportplate', .6], ['cwedge', .6]], 0, 'Хомут опускают вместе с поглощающим аппаратом и упорной плитой.'], draft: ['Пресс', [['yoke', .7]]], stopplate: ['Вручную', [['yoke', .7]]],
  // тормоз
  hose: ['Ключ трубный', [], 0, 'Концевой кран перекрыт, воздух выпущен.'], endcock: ['Ключ трубный', [['hose', .8]]], exhaust: ['Вручную', []], vrmain: ['Ключ 24', []], vrmag: ['Ключ 24', []], distributor: ['Ключ 24', [['vrmain', .5], ['vrmag', .5], ['exhaust', 1.6]]],
  hstrut: ['Выколотка, шплинты', []], hlever: ['Выколотка, шплинты', [['hstrut', 1]]], cylcover: ['Ключ 24', [['hlever', 1.1]], 0, 'Крышку отпускают равномерно: под ней сжатая пружина.'], cylspring: ['Вручную', [['cylcover', .5]]], cylpiston: ['Вручную', [['cylspring', .5]]], cylinder: ['Ключ 30', [['hlever', 1.1]]],
  safety: ['Ключ 24', []], rods: ['Выколотка, шплинты', [['safety', 1.6]]], regulator: ['Ключ трубный', []], reservoir: ['Ключ 24', []], autoregime: ['Ключ 24', []], branch: ['Ключ трубный', []], tee: ['Ключ трубный', [['branch', 1.4]]], handbrake: ['Ключ', []],
  // кузова
  door: ['Кран, ключ', [['doorstop', 3.3]]], roller: ['Ключ', [['door', 1.7]]], doorlock: ['Ключ', []], doorstop: ['Газорезка, сварка', []], sidehatch: ['Ключ, выколотка', []], ladder: ['Ключ', []],
  hatch: ['Подъёмник, выколотка', [['hatchlock', .95]]], hatchlock: ['Выколотка', []], torsion: ['Ключ', []],
  board: ['Кран-балка, выколотка', [['boardlock', .9]]], boardhinge: ['Выколотка', [['board', .6], ['dumpboard', 1.3]]], boardlock: ['Молоток', []], endboard: ['Кран-балка, выколотка', []],
  strap: ['Ключ, кран', []], lid: ['Ключ', []], safetyvalve: ['Ключ', []], drainrod: ['Вручную', [['lid', 3]]], draincap: ['Ключ', []], drain: ['Ключ', [['draincap', .6]]],
  loadhatch: ['Выколотка', [['hatchclamp', .7]]], hatchclamp: ['Ключ', []], unloadhatch: ['Подъёмник, выколотка', [['drive', .7]]], drive: ['Ключ, выколотка', []],
  louvre: ['Ключ', []], chiller: ['Кран', [['louvre', 2.2]]], floorgrid: ['Вручную', []], vent: ['Ключ', []],
  boardlever: ['Выколотка', []], dumpboard: ['Кран', [['boardlever', 1.5]]], dumpcyl: ['Кран', []], dumprod: ['Кран', [['dumpcyl', 1]]], shock: ['Ключ', []], dumpvalve: ['Ключ', []], dumpreservoir: ['Кран, ключ', []],
  bridgelock: ['Ключ', []], bridge: ['Кран-балка, выколотка', [['bridgelock', 1.9]]], chock: ['Вручную', []], handrail: ['Ключ', []]
};
// деталь едет вместе с узлом, на котором стоит
const HOST = { wheel: [['axle', 1]], axlebox: [['axle', 1.3]], bearingF: [['axlebox', .5]], bearingR: [['axlebox', .5]], endwasher: [['axlebox', .5]], boxcover: [['axlebox', .5]], inspcover: [['axlebox', .5]],
  fricplate: [['sideframe', .6]], bowl: [['bolster', .5], ['connbeam', .7]], sidebearing: [['bolster', 1]], sbcap: [['sidebearing', .4]],
  clock: [['chead', .9]], clockholder: [['chead', .9]], cfuse: [['chead', .9]], clift2: [['chead', .9]], clifter: [['chead', .9]], draft: [['yoke', .7]], stopplate: [['yoke', .7]],
  cylcover: [['cylinder', .7]], cylspring: [['cylinder', .7]], cylpiston: [['cylinder', .7]], vrmain: [['distributor', .6]], vrmag: [['distributor', .6]],
  roller: [['door', 1.7]], doorlock: [['door', 2]], boardhinge: [['board', .6]], dumprod: [['dumpcyl', 1.2]], marks: [['board', 1], ['dumpboard', 3]] };
const REP_MEAS = ['wheel', 'axlebox', 'wedge', 'pad', 'clock'];

function Repair(X) { // X — доступ к сцене приложения
  const V = () => new THREE.Vector3(), LIFT = 1500, near = (p, k, R) => X.parts().filter(q => q.key === k && q !== p && q.c0.distanceTo(p.c0) < R).sort((a, b) => a.c0.distanceTo(p.c0) - b.c0.distanceTo(p.c0));
  const S = { lift: 0, D: [], log: [], busy: false, touched: false }, body = p => !['wheels', 'bogie', 'brakeb'].includes(X.info(p.key).g);
  let jacks = null, queue = [], token = 0;

  function init(faults) {
    token++; queue = []; Object.assign(S, { lift: 0, D: [], log: [], busy: false, touched: false, saved: 0, t0: Date.now() }); if (jacks) { jacks.removeFromParent(); jacks = null; }
    const L = X.parts(); for (const p of L) { p.c0 = X.box(p).getCenter(V()); p.orig = p.ms.slice(); p.slot = null; p.rem = false; p.cur = V(); p.fresh = false; }
    for (const p of L) { p.host = null; for (const [k, R] of HOST[p.key] || []) { const h = near(p, k, R)[0]; if (h) { p.host = h; break; } } p.kids = []; } for (const p of L) if (p.host) p.host.kids.push(p);
    for (const p of L) { const r = REP[p.key]; p.blk = r ? r[1].flatMap(([k, R]) => near(p, k, R)) : []; p.need = !!(r && r[2]); p.rev = []; } for (const p of L) for (const b of p.blk) b.rev.push(p);
    if (faults) seed(faults); X.paint();
  }
  function seed(n) {
    const L = X.parts(), pool = []; for (const k of new Set(L.map(p => p.key))) { if (REP[k] || k === 'wheel') X.defsOf(k).filter(x => !x.sound).forEach(def => pool.push({ k, def })); if (REP_MEAS.includes(k)) X.measL(k).forEach(def => pool.push({ k, def, m: 1 })); }
    const used = new Set(), bogies = new Set(['wheel', 'axlebox', 'sideframe', 'bolster', 'springs', 'wedge']); let heavy = 0;
    for (const x of X.shuf(pool)) { if (S.D.length >= n) break; if (used.has(x.k) || (bogies.has(x.k) && heavy >= 1)) continue; const c = L.filter(p => p.key === x.k && (!x.def.only1 || x.def.only1(p))), part = c[Math.random() * c.length | 0]; if (!part) continue; used.add(x.k); (x.def.accept || []).forEach(a => used.add(a)); if (bogies.has(x.k)) heavy++; const d = { part, def: x.def }; if (x.m) d.v = +X.rnd2(x.def.bad[0], x.def.bad[1], x.def.st).toFixed(1); X.applyDef(d); if (part.gone) { part.gone = false; part.rem = true; part.lost = true; } S.D.push(d); }
  }
  // ---- положение
  const offOf = p => p.rem ? (p.slot || V()) : p.host ? offOf(p.host) : body(p) ? new THREE.Vector3(0, S.lift * LIFT, 0) : V();
  const place = p => p.g.position.copy(p.off || V()).add(p.cur);
  let mv = [];
  function settle(ms = 520) {
    const t0 = performance.now(); mv = []; for (const p of X.parts()) { const t = offOf(p); if (t.distanceToSquared(p.cur) > .5) mv.push({ p, a: p.cur.clone(), b: t }); }
    mv.t0 = t0; mv.ms = X.reduce ? 1 : ms; X.draw();
  }
  function tick(t) { if (!mv.length) return false; const k = Math.min(1, Math.max(0, (t - mv.t0) / mv.ms)), e = k * k * (3 - 2 * k); for (const { p, a, b } of mv) { p.cur.lerpVectors(a, b, e); if (k < 1 && (p.rem || p.moving)) p.cur.y += Math.sin(Math.PI * k) * 260; place(p); } if (jacks) jacks.position.y = 0; if (k === 1) { mv.forEach(m => m.p.moving = false); mv = []; X.shadow(); } X.sync(); return true; }
  function slotFor(p) { // свободное место на земле рядом с вагоном
    const all = [p, ...desc(p)], b = new THREE.Box3(); all.forEach(q => b.union(X.box(q))); const s = b.getSize(V()), c = b.getCenter(V()), sz = Math.abs(p.c0.z) < .1 ? 1 : Math.sign(p.c0.z), busy = X.parts().filter(q => q.rem && q.slot && q !== p).map(q => q.foot);
    let best = null; for (let r = 0; r < 26 && !best; r++) for (let i = 0; i < 40; i++) { const dx = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3, x = p.c0.x + dx, z = sz * (3.1 + s.z / 2 + r * .3), f = [x - s.x / 2 - .08, x + s.x / 2 + .08, z - s.z / 2 - .08, z + s.z / 2 + .08]; if (!busy.some(q => f[0] < q[1] && f[1] > q[0] && f[2] < q[3] && f[3] > q[2])) { best = [x, z, f]; break; } }
    best ||= [p.c0.x, sz * 11, [0, 0, 0, 0]]; p.foot = best[2]; const base = p.cur; return new THREE.Vector3(base.x + (best[0] - c.x) / .001, base.y + (-.21 + s.y / 2 - c.y) / .001, base.z + (best[1] - c.z) / .001);
  }
  const desc = p => p.kids.filter(q => !q.rem).flatMap(q => [q, ...desc(q)]);
  // ---- правила порядка
  const stopRemove = p => p.blk.filter(b => !b.rem), stopInstall = p => [...p.rev.filter(q => q.rem)];
  const needLift = p => p.need && !S.lift, stopLower = () => X.parts().filter(p => p.need && p.rem);
  function log(t, tool) { S.log.push([t, tool || '']); S.touched = true; }
  const nm = p => X.info(p.key).n;
  function doRemove(p) { const wasGone = p.lost; p.slot = wasGone ? null : slotFor(p); p.rem = true; p.moving = true; log('Снять: ' + nm(p), REP[p.key][0]); settle(); X.paint(); }
  function restore(p) { p.g.clear(); p.ms = p.orig.slice(); p.ms.forEach(m => { p.g.add(m); m.userData.mat = X.fresh(m.userData.mat); }); p.off = null; p.g.scale.set(1, 1, 1); p.g.rotation.set(0, 0, 0); const n = X.node(p); if (p.node !== 'root') { n.rotation.set(0, 0, 0); } p.meas = null; p.fresh = true; p.lost = false; for (const d of S.D) if (d.part === p) d.fixed = true; }
  function doInstall(p, isNew) {
    if (isNew) { const L = [p, ...desc(p)]; L.forEach(restore); for (const d of S.D) if (d.part.key === 'axlebox' && ['bearingF', 'bearingR'].includes(p.key) && p.host === d.part) { d.fixed = true; restore(d.part); } }
    else for (const q of [p, ...desc(p)]) if (['door', 'hatch', 'board', 'lid', 'loadhatch', 'unloadhatch', 'draincap', 'bridge', 'sidehatch'].includes(q.key) && !S.D.some(d => d.part === q)) X.node(q).rotation.set(0, 0, 0);
    if (!p.slot) { p.cur.copy(offOf({ ...p, rem: false })).add(new THREE.Vector3(0, 0, Math.sign(p.c0.z || 1) * 900)); }
    p.rem = false; p.slot = null; p.moving = true; log((isNew ? 'Поставить новую: ' : 'Поставить: ') + nm(p), REP[p.key][0]); settle(); X.paint();
  }
  function doLift(on) {
    S.lift = on ? 1 : 0; log(on ? X.W().joint ? 'Закрепить вагон, отсоединить главные тяги, поднять обе секции на шести домкратах одновременно. По диагонали поднимать нельзя' : 'Закрепить вагон, отсоединить главные тяги, поднять кузов на домкратах' : 'Опустить кузов, соединить главные тяги', X.W().joint ? 'Домкраты 6 шт.' : 'Домкраты 4 шт.');
    if (on && !jacks) { const a = new Asm(), w = X.W(), h = w.spec.base / 2; a.part('j'); const J1 = h => { for (const z of [1860]) { a.box(MAT.yellow, 150, 2700, 150, h + 0, 1135, z); a.box(MAT.dark, 700, 60, 600, h, -180, z + 120); a.cyl(MAT.bright, 34, 2500, 'y', h, 1200, z - 110); a.box(MAT.red, 260, 120, 640, h, 2310, z - 330); a.box(MAT.cast, 220, 260, 260, h, 2500, z); } }; if (w.joint) a.both(() => [12425, 500, -12425].forEach(J1)); else a.ends(() => a.both(() => J1(h))); jacks = new THREE.Group(); a.done().parts[0].meshes.forEach(q => { const m = new THREE.Mesh(q.geo, q.mat); m.castShadow = true; jacks.add(m); }); X.root().add(jacks); }
    if (jacks) jacks.visible = !!on; settle(900);
  }
  // ---- готовые планы: [действие, деталь]
  function planRemove(p, out = [], st = new Set(), top = true) { if (p.rem || st.has(p)) return out; st.add(p); if (p.need && !S.lift && !out.some(o => o[0] === 'lift')) out.push(['lift']); for (const b of p.blk) planRemove(b, out, st, false); out.push(['rem', p]); return out; }
  function planInstall(p, out = [], st = new Set()) { if (!p.rem || st.has(p)) return out; st.add(p); for (const q of p.rev) planInstall(q, out, st); out.push(['ins', p]); return out; }
  function planReplace(p) { const a = planRemove(p), rem = a.filter(o => o[0] === 'rem').map(o => o[1]); return [...a, ['new', p], ...rem.filter(q => q !== p).reverse().map(q => ['ins', q]), ...(a.some(o => o[0] === 'lift') ? [['down']] : [])]; }
  function planAll() { const out = [], st = new Set(); for (const p of X.parts()) if (p.rem) planInstall(p, out, st); if (S.lift) out.push(['down']); return out.map(o => o[0] === 'ins' && o[1].lost ? ['new', o[1]] : o); }
  function exec([op, p]) { if (op === 'lift') doLift(true); else if (op === 'down') doLift(false); else if (op === 'rem') doRemove(p); else doInstall(p, op === 'new' || p.lost); }
  function run(plan, after) { if (S.busy) return; S.busy = true; const id = ++token, n = plan.length; let i = 0; const go = () => { if (id !== token) return; if (i >= n) { S.busy = false; after && after(); card(); return; } const o = plan[i++]; exec(o); S.now = `Шаг ${i} из ${n}. ${S.log[S.log.length - 1][0]}`; card(); setTimeout(go, X.reduce ? 60 : o[0] === 'lift' || o[0] === 'down' ? 1000 : n > 25 ? 330 : 620); }; go(); }
  // ---- карточка
  const e = X.esc, uniq = L => { const m = new Map(); L.forEach(p => { const k = nm(p); m.has(k) ? m.get(k).push(p) : m.set(k, [p]); }); return [...m]; }, chips = L => `<div class="opts">${uniq(L).map(([n, q]) => `<button data-i="${q[0].i}">${e(n)}${q.length > 1 ? ' × ' + q.length : ''}</button>`).join('')}</div>`;
  const ready = () => S.D.length && S.D.every(d => d.fixed) && !S.lift && !X.parts().some(p => p.rem);
  function card() {
    const c = X.$('#card'), p = X.sel(), off = X.parts().filter(q => q.rem && q.slot), bus = S.busy ? 'disabled' : '';
    let h = '';
    if (S.busy) h += `<p class="msg ok">${e(S.now || '')}</p><div class="btns"><button id="stop">Остановить</button></div>`;
    if (p && p.g) {
      const i = X.info(p.key), r = REP[p.key], d = S.D.find(d => d.part === p && !d.fixed), M = X.measL(p.key);
      h += `<h2>${e(i.n)}</h2><p class="sub">${e(p.label)}</p><p>${p.lost ? 'Детали нет на месте.' : p.rem ? 'Деталь снята и лежит рядом с вагоном.' : p.fresh ? 'Установлена новая деталь.' : d ? 'Деталь стоит на вагоне и неисправна.' : 'Деталь стоит на вагоне.'}</p>${d ? `<p class="msg no">${e(d.def.t)}${d.v != null ? ': ' + valTxt(d.def, d.v) + ', норма ' + e(d.def.txt) : ''}. ${e(d.def.r)}</p>` : ''}`;
      if (!r) h += p.host && REP[p.host.key] ? `<p>Отдельно её не меняют: деталь идёт вместе с узлом.</p><div class="btns"><button data-i="${p.host.i}" class="pri">Перейти: ${e(nm(p.host))}</button></div>` : '<p>Деталь приварена, приклёпана или несёт весь вагон. На пункте осмотра её не снимают, ремонт делают в депо.</p>';
      else {
        h += `<h3>Инструмент</h3><p>${e(r[0])}</p>${r[3] ? `<p class="def">${e(r[3])}</p>` : ''}`;
        if (!p.rem) { const b = stopRemove(p), l = needLift(p); if (b.length || l) h += `<h3>Сначала нужно</h3>${l ? `<div class="opts"><button id="lift" ${bus}>Поднять кузов на домкратах</button></div>` : ''}${chips(b)}<div class="btns"><button id="auto" ${bus}>Снять со всем, что мешает</button><button class="pri" id="repl" ${bus}>Показать замену целиком</button></div>`; else h += `<div class="btns"><button class="pri" id="rem" ${bus}>Снять</button><button id="repl" ${bus}>Показать замену целиком</button></div>`; }
        else { const b = stopInstall(p); if (b.length) h += `<h3>Сначала поставьте на место</h3>${chips(b)}`; else h += `<div class="btns"><button class="pri" id="new" ${bus}>Поставить новую</button>${p.lost ? '' : `<button id="old" ${bus}>Вернуть старую</button>`}</div>`; const k = p.kids.filter(q => REP[q.key] && !q.rem); if (k.length) h += `<h3>Разобрать дальше</h3>${chips(k)}`; }
        h += '<div class="btns"><button id="bF">Приблизить</button><button id="back">К списку работ</button></div>';
      }
    } else {
      if (ready() && !S.saved) { S.saved = 1; X.record({ ok: S.D.length, total: S.D.length, sec: Math.round((Date.now() - S.t0) / 1000) }); }
      h += ready() ? '<h2>Вагон готов</h2><p>Все неисправности устранены, узлы собраны, кузов опущен.</p>' : `<h2>Ремонт вагона</h2><p>Нажмите на деталь, чтобы снять её, разобрать или заменить. Программа следит за порядком: сначала то, что мешает, потом сама деталь.</p>`;
      if (S.D.length) h += `<h3>Дефектная ведомость</h3>${S.D.map(d => `<button class="res ${d.fixed ? 'ok' : 'no'}" data-i="${d.part.i}"><b>${e(d.def.t)}</b><span>${d.fixed ? 'Устранено' : 'Заменить'}. ${e(nm(d.part))}${d.part.label ? ', ' + e(d.part.label) : ''}</span></button>`).join('')}`;
      if (off.length) h += `<h3>Снятые детали</h3>${chips(off)}`;
      h += `<div class="btns">${off.length || S.lift ? `<button class="pri" id="all" ${bus}>Собрать всё обратно</button>` : ''}<button id="${S.lift ? 'down' : 'lift'}" ${bus}>${S.lift ? 'Опустить кузов' : 'Поднять кузов'}</button><button id="task" ${bus}>Новые неисправности</button><button id="free" ${bus}>Исправный вагон</button></div><p class="msg no" id="why" hidden></p>`;
      if (S.log.length) h += `<h3>Выполненные работы</h3><ol>${S.log.slice(-40).map(([t, w]) => `<li>${e(t)}${w ? ` <span class="sub">(${e(w)})</span>` : ''}</li>`).join('')}</ol>`;
    }
    c.innerHTML = h; const on = (id, f) => { const b = c.querySelector('#' + id); if (b) b.onclick = f; };
    c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const q = X.parts()[b.dataset.i]; X.pick(q); if (!q.lost) X.focus(q); });
    on('stop', () => { token++; S.busy = false; card(); }); on('rem', () => { doRemove(p); card(); }); on('new', () => { doInstall(p, true); card(); }); on('old', () => { doInstall(p, false); card(); });
    on('auto', () => { X.view(p); run(planRemove(p)); }); on('repl', () => { X.view(p); run(planReplace(p)); }); on('all', () => { X.pick(null); run(planAll()); });
    on('lift', () => { doLift(true); card(); }); on('down', () => { const b = stopLower(); if (b.length) { const w = c.querySelector('#why'); w.hidden = false; w.textContent = 'Опускать нельзя: сначала поставьте на место: ' + uniq(b).map(x => x[0]).join(', ') + '.'; } else { doLift(false); card(); } });
    on('task', () => X.restart(4)); on('free', () => X.restart(0)); on('bF', () => X.focus(p)); on('back', () => X.pick(null));
  }
  return { init, card, tick, S, planRemove, planReplace, planAll, exec, run, stopRemove, stopInstall, settle, get moving() { return mv.length > 0; } };
}
