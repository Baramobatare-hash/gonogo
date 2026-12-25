// Данные программы: кто работает, результаты, документы, группы. В программе лежат в файле, в браузере — в localStorage.
const EXT = {}; // дополнительные режимы из modes.js
const Store = (() => {
  const K = 'osm-state-v1', nat = window.native || null; let s = null, t = 0;
  try { s = JSON.parse((nat ? nat.load() : localStorage.getItem(K)) || 'null'); } catch { s = null; }
  s = { role: '', name: '', host: '', code: '', recs: [], docs: [], lessons: {}, groups: [], active: '', tasks: [], group: '', open: false, ...(s || {}) };
  s.uid ||= [...crypto.getRandomValues(new Uint8Array(9))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
  if (!s.old) { s.old = 1; try { const a = JSON.parse(localStorage.getItem('vagon-journal-v1') || '[]'); s.recs.push(...a.map(x => ({ ...x, sent: 1 }))); s.name ||= JSON.parse(localStorage.getItem('vagon-name') || '""'); } catch { } }
  const put = () => { const j = JSON.stringify(s); try { nat ? nat.save(j) : localStorage.setItem(K, j); } catch { } }, save = () => { clearTimeout(t); t = setTimeout(put, 150); };
  addEventListener('beforeunload', put);
  let pack = null; try { pack = JSON.parse((nat && nat.loadPack ? nat.loadPack() : localStorage.getItem('osm-pack-v1')) || 'null'); } catch { } pack = { v: '', qs: [], notes: {}, photos: {}, ...(pack || {}) };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), subs = [];
  // записи осмотров тяжёлые: держим только последние
  const thin = (R, n) => { for (let i = R.length - 1; i >= 0; i--) if (R[i].tr && --n < 0) delete R[i].tr; };
  const S = {
    get pack() { return pack; },
    setPack(p, mine) { const old = pack; pack = { qs: [], notes: {}, photos: {}, ...p }; if (mine) pack.v = id(); try { const j = JSON.stringify(pack); nat && nat.savePack ? nat.savePack(j) : localStorage.setItem('osm-pack-v1', j); window.Norms && Norms.apply(); return true; } catch { if (mine) pack = old; return false; } },
    // слабые места: пропуски минус последующие находки, свежие попытки весят больше
    weak(R) { const M = new Map(); for (const r of R.slice(-60)) { for (const t of r.miss || []) if (CODE[t] || /^(Колодка|Нет чеки)/.test(t)) M.set(t, (M.get(t) || 0) + 1); for (const t of r.hit || []) if (M.has(t)) M.set(t, M.get(t) - .7); } return [...M].filter(x => x[1] > .25).sort((a, b) => b[1] - a[1]); },
    s, id, save, put, get: k => s[k], set(k, v) { s[k] = v; save(); S.fire(); }, on: f => subs.push(f), fire: () => subs.forEach(f => f()),
    get teacher() { return s.role === 'teacher'; },
    add(r) { if (window.Shift && Shift.on) return Shift.take({ ...r }); const x = { id: id(), ts: Date.now(), uid: s.uid, name: s.name || 'Без имени', ...r }; s.recs.push(x); thin(s.recs, 12); if (window.Rev) Rev.note(x); if (s.recs.length > 1500) s.recs.splice(0, s.recs.length - 1500); if (S.teacher && S.g) S.g.res.push({ ...x }); save(); S.fire(); return x; },
    lesson(k) { s.lessons[k] = Date.now(); save(); },
    // ---- группы преподавателя
    get g() { return s.groups.find(g => g.id === s.active) || s.groups[0] || null; },
    newGroup(name) { const g = { id: id(), name, code: String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000), st: [], tasks: [], res: [] }; s.groups.push(g); s.active = g.id; save(); return g; },
    student(g, uid, name) { const n = name.trim().toLowerCase(); let u = g.st.find(x => x.uid === uid) || g.st.find(x => !x.uid && x.name.trim().toLowerCase() === n); if (!u) { u = { uid, name }; g.st.push(u); } u.uid = uid; u.name = name; return u; },
    // пакет от ученика: по сети или файлом
    take(p) { const g = s.groups.find(x => x.id === p.group) || S.g; if (!g || !p.uid) return 0; const u = S.student(g, p.uid, p.name || 'Без имени'); for (const b of Array.isArray(p.bugs) ? p.bugs : []) if (b && b.id && b.t && !(s.bugs ||= []).some(x => x.id === b.id)) s.bugs.push({ id: String(b.id), ts: +b.ts || Date.now(), w: String(b.w || ''), t: String(b.t), by: u.name }); u.seen = Date.now(); u.doing = p.doing || ''; let n = 0; const have = new Set(g.res.map(r => r.id)); for (const r of p.recs || []) if (r && r.id && !have.has(r.id)) { g.res.push({ ...r, uid: p.uid, name: u.name }); n++; } { const L = g.res.filter(r => r.uid === p.uid); thin(L, 6); } if (g.res.length > 20000) g.res.splice(0, g.res.length - 20000); return n; },
    state(g, u, t) {
      const R = g.res.filter(r => u.uid && r.uid === u.uid && r.task === t.id), D = R.filter(r => /^ВУ-/.test(r.mode)).sort((a, b) => b.ok / b.total - a.ok / a.total)[0], A = R.filter(r => !/^ВУ-/.test(r.mode)).sort((a, b) => (a.viol || 0) - (b.viol || 0) || b.ok / b.total - a.ok / a.total || a.wrong - b.wrong), r = A[0]; let st = 'Не начал';
      if (r) { const p = r.ok / r.total * 100 >= (t.pass ?? 80); st = r.viol ? 'Нарушение' : !p ? 'Пересдача' : t.doc && !(D && D.ok / D.total >= .8) ? 'Ждём справку' : 'Сдал'; } else if (u.doing === t.id && Date.now() - (u.seen || 0) < 90e3) st = 'Проходит'; else if (t.due && t.due < today()) st = 'Просрочено';
      return { r, D, st, n: A.length };
    }
  };
  return S;
})();
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---- связь: класс в сети у преподавателя, отправка результатов у ученика
const Net = (() => {
  const nat = window.native || null, s = Store.s; let web = false, st = { on: false, text: '' };
  const clean = t => ({ id: t.id, title: t.title, type: t.type, wagon: t.wagon, lesson: t.lesson, defs: t.defs, count: t.count, min: t.min, due: t.due, pass: t.pass, doc: t.doc, night: t.night, wx: t.wx, sc: t.sc, lvl: t.lvl, load: t.load, cg: t.cg, intro: t.intro, short: t.short, guard: t.guard, to: t.to });
  async function publish() { if (!nat || !Store.teacher) return; const g = Store.g; if (s.open && g) { const r = await nat.open({ id: g.id, name: g.name, teacher: s.name, code: g.code, tasks: g.tasks.filter(t => !t.off).map(clean), pack: Store.pack }); st = r; } else { await nat.close(); st = { on: false }; } Store.fire(); }
  async function inbox() { const L = await nat.inbox(); if (!L.length) return; for (const p of L) Store.take(p); Store.put(); await nat.ack(L.map(p => p.key)); Store.fire(); }
  const can = () => web || (nat && s.host);
  async function sync() {
    if (Store.teacher || !can() || !s.code) return st; let room = 25e4; const recs = s.recs.filter(r => !r.sent).slice(0, 60).filter(r => (room -= 600 + (r.tr || '').length) > 0), bugs = (s.bugs || []).filter(b => !b.sent).slice(0, 30), a = window.APP, body = { code: s.code, uid: s.uid, name: s.name || 'Без имени', doing: (a && a.task && a.task.id) || '', recs, bugs, pack: Store.pack.v };
    try { const r = web ? await (await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json() : await nat.sync(s.host, body); if (r.error) { st = { on: false, text: r.error }; } else { recs.forEach(x => x.sent = 1); if (r.bugs) bugs.forEach(x => x.sent = 1); if (r.pack) Store.setPack(r.pack); const j = JSON.stringify(r.tasks); if (JSON.stringify(s.tasks) !== j || s.group !== r.group || s.gid !== r.id) { const files = s.tasks.filter(t => t.file && !r.tasks.some(q => q.id === t.id)); s.tasks = [...r.tasks, ...files]; s.group = r.group; s.gid = r.id; } Store.save(); st = { on: true, text: `Подключено: ${r.teacher || 'преподаватель'}, группа ${r.group}` }; } } catch { st = { on: false, text: 'Компьютер преподавателя не отвечает. Результаты сохранены и уйдут, когда связь появится.' }; }
    Store.fire(); return st;
  }
  const show = async v => web ? (async r => r.status === 404 ? { error: 1, old: 1 } : r.json())(await fetch('/api/show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: s.code, v }) })) : nat && nat.watch ? nat.watch(s.host, { code: s.code, v }) : { error: 1, old: 1 };
  const pair = async o => { const b = { code: s.code, uid: s.uid, name: s.name || 'Без имени', ...o }; try { if (web) { const r = await fetch('/api/pair', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return r.status === 404 && o.op === 'list' ? { error: 'Обновите программу на компьютере преподавателя' } : r.json(); } return nat && nat.pair ? await nat.pair(s.host, b) : { error: 'Нет связи с классом' }; } catch { return { error: 'Компьютер преподавателя не отвечает' }; } };
  async function boot() { if (nat) { nat.onInbox(inbox); if (Store.teacher) { await inbox(); await publish(); } } else if (location.protocol === 'http:') { try { const r = await (await fetch('/api/hello')).json(); if (r.osm) { web = true; s.role = 'student'; s.group = r.group; } } catch { } } sync(); setInterval(sync, 8000); }
  return { boot, publish, sync, show, pair, get web() { return web; }, get state() { return st; }, get native() { return nat; }, can };
})();

// ---- файл Excel без сторонних библиотек: zip без сжатия и один лист
function xlsx(rows, sheet = 'Лист1') {
  const enc = new TextEncoder(), x = v => String(v ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), col = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26), W = rows[0].map((_, i) => Math.min(50, Math.max(...rows.map(r => String(r[i] ?? '').length)) + 3));
  const F = { '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x(sheet.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>',
    'xl/worksheets/sheet1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${W.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, j) => `<row r="${j + 1}">${r.map((v, i) => typeof v === 'number' && isFinite(v) ? `<c r="${col(i)}${j + 1}"><v>${v}</v></c>` : `<c r="${col(i)}${j + 1}" t="inlineStr"${j ? '' : ' s="1"'}><is><t>${x(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>` };
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const q of b) c = T[(c ^ q) & 255] ^ c >>> 8; return ~c >>> 0; }, out = [], cd = []; let off = 0, n = 0;
  for (const [name, txt] of Object.entries(F)) { const nb = enc.encode(name), d = enc.encode(txt), c = crc(d), h = (sig, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const w2 = v => { b.setUint16(p, v, true); p += 2; }, w4 = v => { b.setUint32(p, v, true); p += 4; }; w4(sig); if (extra) w2(20); w2(20); w2(0x800); w2(0); w2(0); w2(0x5921); w4(c); w4(d.length); w4(d.length); w2(nb.length); w2(0); if (extra) { w2(0); w2(0); w2(0); w4(0); w4(off); } return new Uint8Array(b.buffer); }; cd.push(h(0x02014b50, 1), nb); const l = h(0x04034b50); out.push(l, nb, d); off += l.length + nb.length + d.length; n++; }
  const cs = cd.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, n, true); e.setUint16(10, n, true); e.setUint32(12, cs, true); e.setUint32(16, off, true); return new Blob([...out, ...cd, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function saveFile(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/[^\p{L}\d ._-]/gu, '_'); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
