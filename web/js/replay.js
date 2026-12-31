// Запись осмотра и её повтор, карта ошибок на вагоне.
const Track = window.Track = (() => {
  let z = null; const hear = new Set(), r2 = v => Math.round(v * 100), now = () => Math.round((performance.now() - z.t0) / 100);
  const cam = () => { const c = APP.cam.position, t = APP.ctl.target; return [c.x, c.y, c.z, t.x, t.y, t.z].map(r2); };
  const M = {
    on: f => (hear.add(f), () => hear.delete(f)),
    start(I) { z = { I, t0: performance.now(), P: [], E: [], D: I.D.map(d => [d.part.i, d.part.key, d.def.t, d.v ?? null]), n: APP.parts.length, last: null }; this.snap(1); },
    snap(f) { if (!z || APP.insp !== z.I || APP.mode !== 'insp') return; const c = cam(), l = z.last; if (!f && l && c.every((v, i) => Math.abs(v - l[i]) < 25)) return; z.last = c; z.P.push([now(), ...c]); if (z.P.length > 260) z.P = z.P.filter((_, i) => !i || i % 2 || i > z.P.length - 20); },
    ev(k, p, t = '', ok = 0) { if (!z) return; this.snap(); if (z.E.length < 220) z.E.push([now(), k, p.i, t, ok ? 1 : 0]); hear.forEach(f => f({ k, p, t, ok, I: z.I })); },
    stop(I) { if (!z || z.I !== I) return ''; this.snap(1); const o = { v: 1, w: APP.W.id, c: APP.cargo, n: z.n, T: now(), D: z.D.map((d, i) => [...d, I.D[i].found ? 1 : 0]), P: z.P, E: z.E, x: APP.WX.k, g: APP.night ? 1 : 0 }; z = null; let j = JSON.stringify(o); while (j.length > 14e3 && o.P.length > 30) { o.P = o.P.filter((_, i) => i % 2 === 0); j = JSON.stringify(o); } return j.length > 19e3 ? '' : j; },
    fin(I, rec) { hear.forEach(f => f({ k: 'fin', I, rec })); }
  };
  setInterval(() => M.snap(), 1000); return M;
})();

const Replay = window.Replay = {
  // запись приходит и от учеников, поэтому проверяем каждое поле
  parse(j) { try { const o = JSON.parse(j), n = x => Number.isFinite(x), A = x => Array.isArray(x) ? x : []; if (o.v !== 1 || !WAGONS.some(w => w.id === o.w)) return null; const q = { w: o.w, c: String(o.c || ''), n: +o.n || 0, T: Math.max(10, Math.min(1e6, +o.T || 10)), x: String(o.x || 'clear'), g: o.g ? 1 : 0, D: A(o.D).slice(0, 40).filter(d => n(d[0]) && PARTS[d[1]]).map(d => ({ i: d[0], k: d[1], t: String(d[2]), v: n(d[3]) ? d[3] : null, f: d[4] ? 1 : 0 })), P: A(o.P).slice(0, 400).filter(p => p.length === 7 && p.every(n)), E: A(o.E).slice(0, 400).filter(e => n(e[0]) && n(e[2]) && 'ptgw'.includes(e[1])).map(e => ({ t: e[0], k: e[1], i: e[2], s: String(e[3] || ''), ok: e[4] ? 1 : 0 })) }; if (q.c && !(Cargo.L[q.w] || []).some(x => x.id === q.c)) q.c = ''; return q.P.length ? q : null; } catch { return null; } },
  open(j, who, back) { const o = this.parse(j); if (!o) return false; o.who = who || ''; o.back = back || null; if (EXT.replay.has) APP.setMode('learn'); EXT.replay.next = o; APP.setMode('replay'); return true; }
};
EXT.replay = (() => {
  const $ = q => document.querySelector(q), esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mmss = t => `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}`, mid = p => APP.box(p).getCenter(V());
  let o = null, t = 0, play = false, sp = 4, free = false, line = null, shown = -1, top = false; const W0 = new THREE.LineBasicMaterial({ color: 0x9be3bd, transparent: true, opacity: .85 }), dot = new THREE.MeshBasicMaterial({ color: 0xffb35c });
  const pose = t => { const P = o.P; let i = P.findIndex(p => p[0] > t); if (i < 0) i = P.length; const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)], k = b[0] > a[0] ? Math.min(1, Math.max(0, (t - Math.max(a[0], b[0] - 12)) / Math.min(12, b[0] - a[0]))) : 0; return a.slice(1).map((v, j) => (v + (b[j + 1] - v) * k) / 100); };
  const part = i => APP.parts[i], nm = p => p ? APP.info(p.key).n + (p.label ? ', ' + p.label : '') : 'деталь';
  // почему пропущено: подходил ли ученик к месту, нажимал ли, мерил ли
  function why(d) {
    const c = d.c, k = d.part.key, near = p => p === d.part || ((d.def.accept || []).includes(p.key) && mid(p).distanceTo(c) < 1.4), E = o.E.filter(e => part(e.i) && near(part(e.i))), w = E.filter(e => e.k === 'w' && !e.ok).pop(), g = E.find(e => e.k === 'g' && e.s.startsWith(d.def.n + ':')), pr = E.find(e => e.k === 'p');
    if (d.def.n) { if (g) return [g.ok ? 'Измерил, но не увидел, что число вне нормы.' : 'Измерил с ошибкой и поэтому не заметил.', g.t]; if (pr) return ['Нажал на деталь, но не измерил.', pr.t]; } if (w) return [`Записал другое: «${w.s}».`, w.t]; if (pr) return ['Нажимал на деталь, но неисправность не записал.', pr.t];
    let best = 1e9, at = 0, D = V(); for (const p of o.P) { const e = V(p[1], p[2], p[3]).multiplyScalar(.01), l = V(p[4], p[5], p[6]).multiplyScalar(.01).sub(e).normalize(); D.copy(c).sub(e); const r = D.length(), a = D.normalize().dot(l), v = r / Math.max(.02, a - .72); if (a > .76 && v < best) { best = v; at = p[0]; } } return best < 26 ? ['Смотрел в эту сторону, но мимо.', at] : ['К этому месту не подходил.', -1];
  }
  const M = {
    has: false, next: null, get o() { return o; },
    start() {
      o = this.next; this.next = null; if (!o) return APP.setMode('learn'); this.has = true; t = 0; play = false; free = false; shown = -1; top = false; APP.load(o.w, o.c); APP.WX.set(o.x, true);
      o.D.forEach(d => { d.part = part(d.i) && part(d.i).key === d.k ? part(d.i) : APP.parts.find(p => p.key === d.k); d.def = [...APP.defsOf(d.k), ...APP.measL(d.k)].find(x => x.t === d.t); }); o.D = o.D.filter(d => d.part && d.def); o.old = APP.parts.length !== o.n; for (const d of o.D) { d.c = mid(d.part); APP.applyDef(d); } o.D.forEach(d => { if (!d.f) d.why = why(d); });
      const g = new THREE.Group(), pts = o.P.map(p => V(p[1] / 100, .02, p[3] / 100)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), W0)); const me = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 10), dot); g.add(me); g.userData.me = me; for (const c of g.children) c.raycast = () => { }; line = g; g.visible = false; APP.scene.add(g);
      APP.paintMats(); document.body.classList.add('info'); this.go(0); this.card(); APP.dock();
    },
    stop() { this.has = false; play = false; if (line) { APP.scene.remove(line); line.traverse(m => m.geometry && m.geometry.dispose()); line = null; } o = null; },
    pick() { }, stat: (kv) => o ? `<b class="wn">Повтор осмотра</b><p>${esc(o.who || `${APP.W.name} ${APP.W.model}`)}</p><div class="big"><b>${o.D.filter(d => d.f).length} из ${o.D.length}</b><span>найдено</span></div>${kv('Длился', mmss(o.T))}<button id="tq">Закрыть повтор</button>` : '',
    go(v) { t = Math.max(0, Math.min(o.T, v)); const P = pose(t); if (!top) { APP.cam.position.set(P[0], P[1], P[2]); APP.ctl.target.set(P[3], P[4], P[5]); APP.ctl.update(); } line.userData.me.position.set(P[0], .1, P[2]); const e = o.E.filter(e => e.t <= t).pop(), n = e ? o.E.indexOf(e) : -1; if (n !== shown) { shown = n; APP.pick0(); const p = e && part(e.i); if (p && !p.gone && t - e.t < 60) { APP.parts.forEach(q => q.mark = ''); p.mark = 'ok'; APP.paintMats(); } this.say(e); } const r = $('#rr'), b = $('#rt0'); if (r) r.value = t; if (b) b.textContent = `${mmss(t)} из ${mmss(o.T)}`; APP.draw(); },
    say(e) { const x = $('#rs'); if (!x) return; const p = e && part(e.i), n = nm(p); x.className = 'msg' + (e && e.k === 'w' ? e.ok ? ' ok' : ' no' : ''); x.textContent = !e ? 'Начало осмотра.' : e.k === 'p' ? `Нажал: ${n}.` : e.k === 't' ? `Остучал: ${n}.` : e.k === 'g' ? `Измерил: ${e.s}. ${e.ok ? '' : 'Замер неверный.'}` : e.ok ? `Нашёл: ${e.s}.` : `Записал зря: ${e.s}. ${n}.`; },
    tick(d) { if (!o || !play) return; const n = t + d * 10 * sp; if (n >= o.T) { play = false; this.go(o.T); this.btn(); return; } this.go(n); },
    btn() { const b = $('#rp'); if (b) b.textContent = play ? 'Пауза' : t >= o.T ? 'Сначала' : 'Смотреть'; },
    card() {
      const c = $('#card'), S = o.D.filter(d => !d.f), wr = o.E.filter(e => e.k === 'w' && !e.ok); APP.stat(); { const q = $('#tq'); if (q) q.onclick = () => { const b = o.back; APP.setMode('learn'); b ? b() : PAGE.open(PAGE.home()); }; }
      c.innerHTML = `<h2>Повтор осмотра</h2>${o.old ? '<p class="msg">Запись сделана в другой версии программы. Места могут немного отличаться.</p>' : ''}<p id="rs" class="msg" aria-live="polite"></p><input id="rr" type="range" min="0" max="${o.T}" value="0" aria-label="Время осмотра"><p id="rt0" class="sub"></p><div class="btns"><button class="pri" id="rp">Смотреть</button><button id="rv" aria-pressed="false">Путь сверху</button></div><div class="three" role="group" aria-label="Скорость">${[1, 4, 12].map(v => `<button data-v="${v}" aria-pressed="${v === sp}">×${v}</button>`).join('')}</div>
        ${S.length ? `<h3>Прошёл мимо</h3>${S.map((d, i) => `<button class="res no" data-m="${i}"><b>${esc(d.t)}</b><span>${esc(nm(d.part))}</span><span class="why">${esc(d.why[0])}</span></button>`).join('')}` : '<p>Все неисправности найдены.</p>'}${wr.length ? `<h3>Записал зря</h3>${wr.map((e, i) => `<button class="res no" data-w="${i}"><b>${esc(e.s)}</b><span>${esc(nm(part(e.i)))}</span></button>`).join('')}` : ''}${o.D.some(d => d.f) ? `<h3>Нашёл</h3>${o.D.filter(d => d.f).map(d => { const e = o.E.find(e => e.k === 'w' && e.ok && e.s === d.t); return `<button class="res ok" data-t="${e ? e.t : 0}"><b>${esc(d.t)}</b><span>${e ? 'на ' + mmss(e.t) : ''}</span></button>`; }).join('')}` : ''}`;
      $('#rr').oninput = e => { play = false; top = false; line.visible = false; this.go(+e.target.value); this.btn(); }; $('#rp').onclick = () => { if (top) this.above(false); if (t >= o.T) t = 0; play = !play; this.btn(); }; $('#rv').onclick = () => this.above(!top); c.querySelectorAll('.three [data-v]').forEach(b => b.onclick = () => { sp = +b.dataset.v; c.querySelectorAll('.three [data-v]').forEach(z => z.setAttribute('aria-pressed', z === b)); });
      const jump = (p, at) => { play = false; this.above(false); this.btn(); if (at >= 0) this.go(at); APP.parts.forEach(q => q.mark = ''); if (p && !p.gone) p.mark = 'ok'; APP.paintMats(); if (p) APP.focus(p.gone ? APP.parts.find(q => !q.gone && mid(q).distanceTo(mid(p)) < 1.2) || p : p, 1.3); };
      c.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const d = S[b.dataset.m]; jump(d.part, d.why[1]); }); c.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const e = wr[b.dataset.w]; jump(part(e.i), e.t); }); c.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { play = false; this.above(false); this.go(+b.dataset.t); this.btn(); }); shown = -2; this.go(t);
    },
    above(v) { top = v; line.visible = v; const b = $('#rv'); if (b) b.setAttribute('aria-pressed', v); if (v) { const h = APP.W.spec.L / 1000; APP.goTo(V(0, 0, 0), V(0, h * 1.35, .01), 600); } else this.go(t); APP.draw(); }
  };
  return M;
})();

// ================= Карта ошибок: чем краснее узел, тем чаще его пропускают
const Heat = window.Heat = {
  keys: (() => { const m = new Map(); for (const S of [DEF, MEAS]) for (const [k, A] of Object.entries(S)) for (const d of A) { if (!m.has(d.t)) m.set(d.t, new Set()); m.get(d.t).add(k); } return m; })(),
  count(R) { const K = {}, T = {}; for (const r of R) for (const [L, f] of [[r.miss, 'miss'], [r.hit, 'hit']]) for (const t of L || []) { const s = this.keys.get(t); if (!s) continue; (T[t] ||= { miss: 0, hit: 0 })[f]++; for (const k of s) (K[k] ||= { miss: 0, hit: 0, t: {} })[f]++, f === 'miss' && (K[k].t[t] = (K[k].t[t] || 0) + 1); } return { K, T }; },
  open(R, o) { EXT.heat.next = { ...this.count(R), ...o }; if (APP.mode === 'heat') APP.setMode('learn'); APP.setMode('heat'); }
};
EXT.heat = (() => {
  const $ = q => document.querySelector(q), esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); let o = null; const std = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, metalness: .05, emissive: c, emissiveIntensity: e });
  const none = std(0x8d9693), LV = [std(0x2f9e62, .12), std(0xd9b63a, .15), std(0xe07b2c, .2), std(0xd23b26, .3)], lv = s => { const n = s.miss + s.hit, r = s.miss / n; return r < .15 ? 0 : r < .4 ? 1 : r < .7 ? 2 : 3; }, NM = ['замечают', 'иногда пропускают', 'часто пропускают', 'почти всегда пропускают'], CL = ['#2f9e62', '#d9b63a', '#e07b2c', '#d23b26'];
  return {
    next: null,
    start() { o = this.next; if (!o) return APP.setMode('learn'); if (o.wagon) APP.load(o.wagon); else APP.load(APP.W.view ? 'gondola' : APP.W.id); APP.home(false, [.42, .3, 1]); APP.tint = p => { const s = o.K[p.key]; return s ? LV[lv(s)] : p.key === 'marks' ? null : none; }; document.body.classList.add('info'); this.card(); APP.dock(); },
    stop() { APP.tint = null; o = null; }, tick() { }, pick() { if (o) this.card(); },
    stat: () => `<b class="wn">Карта ошибок</b><p>${esc(o ? o.title : '')}</p><button id="tq">Закрыть карту</button><button id="hw">Другой вагон</button>`,
    card() {
      const c = $('#card'), p = APP.sel, have = new Set(APP.parts.map(q => q.key)), L = Object.entries(o.K).filter(([k, s]) => have.has(k) && s.miss).sort((a, b) => lv(b[1]) - lv(a[1]) || b[1].miss - a[1].miss), pl = PAGE.plural; APP.stat();
      $('#tq').onclick = () => { const b = o.back; APP.setMode('learn'); b ? b() : PAGE.open(PAGE.home()); }; $('#hw').onclick = () => { const i = WAGONS.findIndex(w => w.id === APP.W.id); APP.load(WAGONS[(i + 1) % WAGONS.length].id); APP.home(false, [.42, .3, 1]); this.card(); };
      const s = p && o.K[p.key]; c.innerHTML = `${p ? `<h2>${esc(APP.info(p.key).n)}</h2>${s ? `<p class="sub">${NM[lv(s)][0].toUpperCase() + NM[lv(s)].slice(1)}: ${s.miss} из ${s.miss + s.hit}</p>${Object.entries(s.t).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<div class="kv"><span>${esc(t)}</span><b>${n} ${pl(n, 'раз', 'раза', 'раз')}</b></div>`).join('')}` : '<p>По этой детали данных пока нет.</p>'}<div class="btns"><button id="h0">Ко всему списку</button></div>` : `<h2>Карта ошибок</h2><p>Цвет показывает, как часто узел пропускают на осмотре. Серые детали в осмотрах ещё не попадались.</p><ul class="lgd">${NM.map((n, i) => `<li><i style="background:${CL[i]}"></i>${n[0].toUpperCase() + n.slice(1)}</li>`).join('')}</ul>${L.length ? `<h3>На этом вагоне</h3>${L.slice(0, 14).map(([k, s]) => `<button class="res" data-k="${k}"><b><i class="hd0" style="background:${CL[lv(s)]}"></i>${esc(APP.info(k).n)}</b><span>Пропустили ${s.miss} из ${s.miss + s.hit}</span></button>`).join('')}` : '<p>Пропусков на узлах этого вагона нет.</p>'}`}${o.task && L.length ? '<div class="btns"><button class="pri" id="h1">Выдать задание по этим узлам</button></div>' : ''}`;
      if ($('#h0')) $('#h0').onclick = () => { APP.pick0(); this.card(); }; c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const q = APP.parts.find(p => p.key === b.dataset.k && !p.gone && APP.box(p).getCenter(new THREE.Vector3()).z > -.1) || APP.parts.find(p => p.key === b.dataset.k); APP.pick(q, true); });
      if ($('#h1')) $('#h1').onclick = () => { const pool = APP.poolOf(APP.W.id), D = []; for (const [k, s] of L) for (const t of Object.keys(s.t)) if (D.length < 7 && pool.some(x => x.k === k && x.t === t) && !D.some(x => x.t === t)) D.push({ k, t }); const f = o.task; f(APP.W.id, D); };
    }
  };
})();
