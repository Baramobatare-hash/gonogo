// Инструменты осмотрщика: схема прибора, движок, который ученик подводит сам, и звук остукивания.

const valTxt = (m, v) => m.pass ? (v ? 'годен' : 'не годен') : String(v).replace('.', ',') + ' ' + m.u;

const Sound = (() => {
  let c = null, hiss = null, on = true;
  const ctx = () => { try { c ||= new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); } catch { c = null; } return c; };
  const tone = (f, g, d, t0 = 0, type = 'sine') => { const o = c.createOscillator(), a = c.createGain(), t = c.currentTime + t0; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .003); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(c.destination); o.start(t); o.stop(t + d + .05); };
  const noise = (len, f, g, q = 1, t0 = 0) => { const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const s = c.createBufferSource(), l = c.createBiquadFilter(), a = c.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; a.gain.value = g; s.connect(l).connect(a).connect(c.destination); s.start(c.currentTime + t0); };
  return {
    get on() { return on; }, set(v) { on = v; if (!v) this.leak(0); },
    tap(bad, big) { if (!on || !ctx()) return; const k = (big ? 1 : 1.7) * (.97 + Math.random() * .06); noise(.03, 3200, .5); if (bad) { for (const [f, g] of [[210, .22], [337, .16], [498, .1]]) tone(f * k, g, .11, 0, 'triangle'); for (let i = 1; i < 6; i++) noise(.02, 1500 + 300 * i, .16 / i, 3, i * .021); } else for (const [f, g, d] of [[588, .16, 2.4], [1236, .12, 1.9], [2110, .08, 1.3], [3290, .05, .8], [4630, .03, .5]]) tone(f * k, g, d * (big ? 1 : .55)); },
    bolt(bad) { if (!on || !ctx()) return; if (bad) { tone(190, .3, .07, 0, 'triangle'); noise(.05, 900, .6, 1.2); for (let i = 1; i < 5; i++) noise(.018, 2100, .22 / i, 4, .03 + i * .034); } else { noise(.02, 4200, .5, 1.5); tone(1480 + 60 * Math.random(), .16, .16); tone(2950, .09, .1); tone(740, .1, .08); } },
    step() { if (on && ctx()) { noise(.09, 1300, .22, .7); noise(.06, 3000, .12, .8, .07); } },
    horn(p) { if (!on || !ctx()) return; let t = 0; for (const v of p) { const d = v ? 1.3 : .35; for (const f of [311, 370, 466]) { const o = c.createOscillator(), a = c.createGain(), T = c.currentTime + t; o.type = 'sawtooth'; o.frequency.value = f; a.gain.setValueAtTime(0, T); a.gain.linearRampToValueAtTime(.05, T + .05); a.gain.setValueAtTime(.05, T + d - .06); a.gain.linearRampToValueAtTime(0, T + d); o.connect(a).connect(c.destination); o.start(T); o.stop(T + d + .02); } t += d + .3; } },
    rail() { if (on && ctx()) { noise(.05, 420, .5, 1.2); noise(.05, 380, .4, 1.2, .11); } },
    thud(v) { if (on && ctx()) { tone(72, .5 * v, .16, 0, 'triangle'); noise(.07, 260, 1.1 * v, .8); noise(.03, 1500, .3 * v, 2); } },
    scrape(v) { if (on && ctx()) noise(.16, 2300 + 900 * Math.random(), .22 * v, 4); },
    squeal(v) { if (on && ctx()) { tone(1850 + 120 * Math.random(), .05 * v, .3, 0, 'sawtooth'); noise(.2, 3100, .1 * v, 6); } },
    click() { if (on && ctx()) noise(.02, 2600, .25, 2); },
    leak(v) { if (!on) v = 0; if (!v && !hiss) return; if (!ctx()) return; if (!hiss) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = b; s.loop = true; f.type = 'highpass'; f.frequency.value = 3800; a.gain.value = 0; s.connect(f).connect(a).connect(c.destination); s.start(); hiss = a; } hiss.gain.setTargetAtTime(v * .16, c.currentTime, .12); }
  };
})();

// Окно замера. v — настоящее значение, done(верно ли, что записал ученик)
function openGauge({ m, v, title, esc, done, ready }) {
  const D = document.querySelector('#gauge'), H = HOW[m.n], B = D.querySelector('#gb'), $ = s => D.querySelector(s); D.querySelector('#gt').textContent = m.n; D.querySelector('#gs').textContent = title;
  let tool = null; const nf = x => String(x).replace('.', ',').replace('-', '−');
  const pickTool = msg => {
    B.innerHTML = `<p>Каким инструментом измеряют?</p><div class="opts">${Object.entries(TOOLS).map(([k, n]) => `<button data-t="${k}">${n}</button>`).join('')}</div>${msg ? `<p class="msg no">${msg}</p>` : ''}`;
    B.querySelectorAll('[data-t]').forEach(b => b.onclick = () => b.dataset.t === H.tool ? stage() : pickTool(`${TOOLS[b.dataset.t]} здесь не подходит. Попробуйте другой инструмент.`));
  };
  const steps = [];
  function stage() {
    const n = H.kind === 'gap2' ? 2 : 1, vs = n === 2 ? (() => { const a = Math.max(0, Math.round(v * (.3 + .4 * Math.random()))); return [a, v - a]; })() : [v];
    const wide = Math.abs(v) > 130 && H.kind === 'gap' && m.hi > 200 && H.from < 500, st = m.st < 1 ? .5 : 1, amb = Math.round(-12 + Math.random() * 34);
    let h = `<p class="def">${esc(H.how)}</p>`;
    if (H.kind === 'thermo') h += `<div class="btns"><button id="th1">Навести на буксу</button><button id="th2">Измерить воздух</button></div><p class="lcd" id="lcd">– – –</p>`;
    else h += vs.map((_, i) => `<svg id="gv${i}" viewBox="0 0 520 ${H.kind === 'gap2' ? 150 : 250}" role="img" aria-label="Схема прибора"></svg><label class="sl"><span>${n === 2 ? (i ? 'Слева' : 'Справа') : 'Подвести движок'}</span><input type="range" id="gr${i}" min="0" max="1000" value="0"></label>`).join('');
    h += m.pass ? '<h3>Ваше заключение</h3>' : `<label class="sl" for="gi"><span>Ваш отсчёт, ${m.u}</span><input id="gi" inputmode="decimal" autocomplete="off"></label><h3>Ваше заключение</h3>`;
    h += `<div class="btns"><button class="pri" data-r="1">Норма</button><button class="pri" data-r="0">Брак</button></div><p id="gm" class="msg" hidden></p>`;
    B.innerHTML = h;
    if (H.kind === 'thermo') { $('#th1').onclick = () => { Sound.click(); $('#lcd').textContent = `Букса ${nf(amb + v)} °C`; }; $('#th2').onclick = () => { Sound.click(); $('#lcd').textContent = `Воздух ${nf(amb)} °C`; }; }
    else vs.forEach((x, i) => {
      const el = $('#gv' + i), sl = $('#gr' + i), dn = ['thick', 'rim', 'absh'].includes(H.kind), a = H.kind === 'gap2' ? 0 : H.from ?? 0, end = dn ? 0 : wide ? 520 : x + (H.from >= 500 ? 60 : 30) + 10; let last = false;
      const upd = () => { let p = sl.value / 1000, y; if (H.kind === 'zev' || H.kind === 'fork') y = p; else { y = a + (end - a) * p; const hitc = dn ? y <= x : y >= x; if (hitc) { y = x; sl.value = Math.round((x - a) / (end - a) * 1000); } if (hitc && !last) Sound.click(); last = hitc; } el.innerHTML = draw(H, y, x, wide, m); }; sl.oninput = upd; upd();
    });
    B.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      const g = $('#gm'), ok = v >= m.lo && v <= m.hi, says = b.dataset.r === '1'; let read = true, val = v;
      if (!m.pass) { val = parseFloat($('#gi').value.replace(',', '.').replace('−', '-')); if (!isFinite(val)) { g.hidden = false; g.className = 'msg no'; g.textContent = 'Сначала запишите отсчёт по шкале.'; return; } read = Math.abs(val - v) <= (wide ? 6 : st) + .01; }
      const good = read && says === ok; g.hidden = false; g.className = 'msg ' + (good ? 'ok' : 'no');
      g.textContent = `${good ? 'Верно.' : !read ? `Отсчёт неточный: на шкале ${nf(v)} ${m.u}.` : 'Заключение неверное.'} ${ok ? 'Это норма' : 'Это брак'}: ${m.txt}, ${m.r}.`;
      B.querySelectorAll('button,input').forEach(e => e.disabled = true); g.insertAdjacentHTML('afterend', '<div class="btns"><button class="pri" id="gx">Готово</button></div>'); $('#gx').onclick = () => { D.close(); done(good, m.pass ? v : val); };
    });
  }
  ready ? stage() : pickTool(); D.showModal(); D.querySelector('#gc').onclick = () => D.close();

  // ---- рисунки
  function scale(y, wide, Y = 196) { // увеличенная шкала под неподвижным указателем
    const u = wide ? 10 : 1, px = wide ? 26 : 24, c = 260, n = 11; let s = `<rect x="0" y="${Y}" width="520" height="54" fill="var(--soft)" stroke="var(--line)"/>`; const k0 = Math.floor(y / u) - n;
    for (let k = k0; k < k0 + 2 * n + 2; k++) { const x = c + (k - y / u) * px; if (x < 4 || x > 516) continue; const big = k % 5 === 0; s += `<line x1="${x}" x2="${x}" y1="${Y}" y2="${Y + (big ? 24 : 14)}" stroke="var(--ink)" stroke-width="${big ? 2 : 1}"/>`; if (big) s += `<text x="${x}" y="${Y + 43}" text-anchor="middle" font-size="17" font-weight="600" fill="var(--ink)">${nf(k * u)}</text>`; }
    return s + `<path d="M${c - 9} ${Y - 13}h18l-9 16z" fill="var(--acc)"/><line x1="${c}" x2="${c}" y1="${Y}" y2="${Y + 26}" stroke="var(--acc)" stroke-width="2"/>`;
  }
  function wheelPath(o) { const X = t => 150 + t * 2.15, Y = r => 14 + (516 - r) * 1.62, ri = o.rim ? 478.5 - o.rim : 405; return { X, Y, d: 'M' + WHEEL.filter(p => p[0] >= 455).map(([r, t]) => { if (o.fl && t > 16 && t < 47) t -= (33 - o.fl) * Math.min(1, (t - 16) / 14) * (t > 40 ? .5 : 1); if (o.pr && t >= 44) r -= o.pr * Math.max(0, 1 - ((t - 72) / 52) ** 2); return X(t) + ' ' + Y(r); }).join('L') + `L${X(130)} ${Y(ri)}L${X(0)} ${Y(ri)}Z` }; }
  function draw(H, y, v, wide, m) {
    const steel = 'fill="var(--gst)" stroke="var(--ink)" stroke-width="1.5"', tl = 'fill="var(--gtl)" stroke="var(--ink)" stroke-width="1.5"', T = (x, yy, t, a = 'middle') => `<text x="${x}" y="${yy}" text-anchor="${a}" font-size="15" fill="var(--ink)">${t}</text>`;
    if (['absh', 'absv', 'rim'].includes(H.kind)) {
      const w = wheelPath(H.kind === 'absh' ? { fl: v } : H.kind === 'absv' ? { pr: v } : { rim: v }), { X, Y } = w; let s = `<path d="${w.d}" ${steel}/>`;
      if (H.kind === 'rim') { const r0 = 478.5 - v; s += `<path d="M${X(-34)} ${Y(520)}h${X(-6) - X(-34)}V${Y(r0) + 16}H${X(-34)}z" ${tl}/><path d="M${X(-8)} ${Y(r0)}H${X(14)}v12H${X(-8)}z" ${tl}/><path d="M${X(-34)} ${Y(r0 + y) - 14}H${X(76)}V${Y(r0 + y)}h-14V${Y(r0 + y) - 4}H${X(-34)}z" fill="var(--acc)" opacity=".85"/>`; return s + T(400, 40, 'Поверхность катания', 'middle') + scale(y, false); }
      s += `<path d="M${X(-30)} ${Y(524)}H${X(100)}v14H${X(19)}V${Y(506.5)}H${X(13)}V${Y(524) + 14}H${X(-2)}V${Y(440)}H${X(-30)}z" ${tl}/>`;
      if (H.kind === 'absv') { const tip = Y(478.5 - y); s += `<rect x="${X(70) - 6}" y="0" width="12" height="${tip}" fill="var(--acc)"/>` + T(440, 60, 'Круг катания, 70 мм'); }
      else { s += `<rect x="${X(y)}" y="${Y(488.5) - 6}" width="${X(112) - X(y)}" height="12" fill="var(--acc)"/>` + T(505, 34, '18 мм от вершины', 'end'); }
      return s + scale(y, false);
    }
    if (H.kind === 'thick') { const k = 3.2, x0 = 130; return `<rect x="${x0}" y="40" width="${v * k}" height="110" ${steel}/><rect x="${x0 - 16}" y="24" width="16" height="142" ${tl}/><rect x="${x0 + y * k}" y="24" width="12" height="142" fill="var(--acc)"/>` + T(x0 - 22, 100, H.a, 'end').replace('font-size="15"', 'font-size="14"') + T(Math.min(500, x0 + v * k + 26), 60, H.b, x0 + v * k > 330 ? 'end' : 'start') + scale(y, false); }
    if (H.kind === 'gap' || H.kind === 'gap2') { const small = H.kind === 'gap2', hh = small ? 80 : 178, base = H.from >= 500 ? H.from : Math.min(0, H.from), k = wide ? .55 : H.from >= 500 ? 1.5 : Math.min(8, 230 / Math.max(20, v - base)), x0 = 150, w = Math.max(2, (y - base) * k), g = (v - base) * k; return `<rect x="60" y="22" width="90" height="${hh - 52}" ${steel}/><rect x="${x0 + g}" y="22" width="90" height="${hh - 52}" ${steel}/>${base < 0 ? `<line x1="${x0 - base * k}" x2="${x0 - base * k}" y1="14" y2="${hh - 22}" stroke="var(--ink)" stroke-dasharray="4 4"/>` : ''}<rect x="${x0}" y="${hh / 2 - 12}" width="${w}" height="12" fill="var(--acc)"/>` + T(105, hh - 12, H.a) + T(Math.min(510, x0 + g + 130), 15, H.b, 'end') + scale(y, wide, small ? 96 : 196); }
    if (H.kind === 'zev') { // поворот шаблона вокруг угла малого зуба
      const X = z => 260 + z * .92, Yy = x => 150 - x * .82, P = CA3.map(([x, z]) => X(z) + ' ' + Yy(x)).join('L'), S = [84, 62 * 1.115], N = [130, -96 * 1.115], sx = X(S[1]), sy = Yy(S[0]), nx = X(N[1]), ny = Yy(N[0]), len = Math.hypot(nx - sx, ny - sy) + (v ? 8 : -12), a0 = Math.atan2(ny - sy, nx - sx); let da = .62 - y * .85; if (v && da < .0) { da = 0; }
      const an = a0 + da * 1, ex = sx + Math.cos(an) * len, ey = sy + Math.sin(an) * len, px = -Math.sin(an) * 7, py = Math.cos(an) * 7; return `<path d="M${P}Z" ${steel}/><path d="M${sx} ${sy}L${ex} ${ey}L${ex - px * 2} ${ey - py * 2}L${sx - px * 2} ${sy - py * 2}z" fill="var(--acc)" opacity=".9"/><circle cx="${sx}" cy="${sy}" r="5" fill="var(--ink)"/>` + T(sx + 20, sy - 14, 'Малый зуб', 'start') + T(nx - 24, ny - 16, 'Большой зуб', 'end') + (v && da === 0 && y > .7 ? T(500, 30, 'Шаблон упёрся в носок', 'end') : !v && da < -.05 ? T(500, 30, 'Шаблон прошёл мимо носка', 'end') : ''); }
    const stop = v ? 26 : 0, top = Math.max(stop, 96 - y * 100); // вилка: у годной детали остаётся зазор
    return `<path d="M200 240V${110}h120V240z" ${steel}/><path d="M${v ? 196 : 180} ${110 - top - 40}h${v ? 128 : 160}v${40 + 60}h-26v-60H${v ? 222 : 206}v60h-26z" transform="translate(${v ? 0 : 0} ${0})" fill="var(--acc)" opacity=".9"/>` + T(260, 180, H.b) + (y > .72 ? T(400, 100, v ? 'Остался зазор' : 'Село полностью', 'start').replace('x="400"', 'x="350"') : '');
  }
}
