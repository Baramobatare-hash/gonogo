// Класс в локальной сети: раздаёт тренажёр браузерам учеников, отдаёт задания, принимает результаты.
const http = require('http'), fs = require('fs'), path = require('path'), dgram = require('dgram'), os = require('os'), crypto = require('crypto');
const PORT = 47800, UDP = 47801, ASK = 'OSM-FIND-1';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };
const str = (v, n) => typeof v === 'string' ? v.replace(/[\x00-\x1f]/g, ' ').trim().slice(0, n) : '', num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : 0;
const record = r => r && typeof r === 'object' && str(r.id, 40) ? { id: str(r.id, 40), ts: num(r.ts, 0, 4e12), mode: str(r.mode, 40), wagon: str(r.wagon, 80), ok: num(r.ok, 0, 999), total: Math.max(1, num(r.total, 0, 999)), wrong: num(r.wrong, 0, 9999), meas: num(r.meas, 0, 9999), badMeas: num(r.badMeas, 0, 9999), sec: num(r.sec, 0, 1e6), task: str(r.task, 40), viol: num(r.viol, 0, 99), ...(typeof r.tr === 'string' && r.tr.length < 20000 ? { tr: r.tr } : {}), hit: Array.isArray(r.hit) ? r.hit.slice(0, 60).map(x => str(x, 160)) : [], miss: Array.isArray(r.miss) ? r.miss.slice(0, 60).map(x => str(x, 160)) : [] } : null;
const addresses = () => Object.entries(os.networkInterfaces()).flatMap(([n, L]) => (L || []).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => ({ n, a: a.address }))).sort((x, y) => /virtual|vethernet|vmware|docker|wsl/i.test(x.n) - /virtual|vethernet|vmware|docker|wsl/i.test(y.n)).map(x => x.a);

function createClass({ web, box, onInbox, port = PORT, udp = UDP }) { // web — папка тренажёра, box — файл с ещё не прочитанными результатами
  let srv = null, sock = null, info = null, items = [], err = ''; const bad = new Map(); let show = null, ver = Date.now(); const wait = new Set();
  // пары учеников: один в голове поезда, другой в хвосте. Комната живёт 40 минут после последнего действия
  const rooms = new Map(); const nudge = r => { for (const f of [...r.w]) f(); };
  function pair(p, uid, name, send, res) {
    const now = Date.now(); for (const [k, r] of rooms) if (now - r.t > 24e5) { nudge(r); rooms.delete(k); } const r = rooms.get(str(p.room, 40)), op = str(p.op, 10), out = r => ({ id: r.id, seed: r.seed, game: r.game || '', role: r.a.uid === uid ? r.a.role : r.a.role === 'head' ? 'tail' : 'head', mate: r.a.uid === uid ? r.b && r.b.name : r.a.name });
    if (op === 'list') return send(200, { game: str(p.game, 10), rooms: [...rooms.values()].filter(r => !r.b && (r.game || '') === str(p.game, 10) && r.a.uid !== uid && now - r.t < 9e5).map(r => ({ id: r.id, name: r.a.name, role: r.a.role })) });
    if (op === 'new') { for (const [k, q] of rooms) if (q.a.uid === uid && !q.b) rooms.delete(k); if (rooms.size >= 40) return send(429, { error: 'Слишком много пар. Подождите.' }); const q = { id: crypto.randomUUID(), seed: crypto.randomInt(1, 2 ** 31), game: str(p.game, 10), a: { uid, name, role: p.role === 'tail' ? 'tail' : 'head' }, b: null, log: [], t: now, w: new Set() }; rooms.set(q.id, q); return send(200, out(q)); }
    if (!r) return send(404, { error: 'Пара уже закрыта' }); if (op === 'join') { if (r.b && r.b.uid !== uid) return send(409, { error: 'Место уже занято' }); if (r.a.uid === uid) return send(409, { error: 'Это ваша пара' }); r.b = { uid, name }; r.t = now; nudge(r); return send(200, out(r)); }
    if (r.a.uid !== uid && !(r.b && r.b.uid === uid)) return send(403, { error: 'Это чужая пара' }); if (op === 'quit') { r.log.push({ k: 'quit', by: uid }); nudge(r); rooms.delete(r.id); return send(200, { ok: 1 }); }
    if (op === 'say') { const e = p.e || {}; if (r.log.length < 400) r.log.push({ k: str(e.k, 10), i: num(e.i, 0, 99), t: str(e.t, 300), by: uid }); r.t = now; nudge(r); return send(200, { ok: 1 }); }
    const n = num(p.n, 0, 999), had = !!p.mate, ready = () => r.log.length > n || (!!r.b !== had); let t = 0; const go = () => { clearTimeout(t); r.w.delete(go); if (!res.writableEnded && !res.destroyed) send(200, { ...out(r), log: r.log.slice(n).map(x => ({ ...x, by: undefined, me: x.by === uid ? 1 : 0 })) }); }; if (ready()) return go(); t = setTimeout(go, 20e3); r.w.add(go); res.on('close', () => { clearTimeout(t); r.w.delete(go); });
  }
  const tell = () => { for (const w of wait) w(); wait.clear(); }; // ученики ждут изменения показа, ответ уходит сразу
  try { items = JSON.parse(fs.readFileSync(box, 'utf8')); } catch { items = []; }
  const keep = () => { fs.writeFileSync(box + '.tmp', JSON.stringify(items)); fs.renameSync(box + '.tmp', box); };
  const same = (a, b) => { const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest(); return crypto.timingSafeEqual(x, y); };
  function handle(req, res) {
    const send = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); }, u = (req.url || '/').split('?')[0];
    if (u === '/api/hello') return send(200, { osm: 1, group: info.name, teacher: info.teacher });
    if (u === '/api/sync' || u === '/api/show' || u === '/api/pair') {
      if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] || '')) return send(405, { error: 'Неверный запрос' });
      const ip = req.socket.remoteAddress, b = bad.get(ip) || { n: 0, t: 0 }; if (b.n >= 12 && Date.now() - b.t < 60e3) return send(429, { error: 'Слишком много неверных кодов. Подождите минуту.' });
      const parts = []; let size = 0; req.on('data', d => { size += d.length; if (size > 400e3) { send(413, { error: 'Слишком большой пакет' }); req.destroy(); } else parts.push(d); });
      req.on('end', () => {
        if (res.writableEnded) return; let p; try { p = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { return send(400, { error: 'Неверный запрос' }); }
        if (!info) return send(503, { error: 'Класс закрыт' }); if (!p || !same(str(p.code, 12), info.code)) { bad.set(ip, { n: Date.now() - b.t < 60e3 ? b.n + 1 : 1, t: Date.now() }); return send(403, { error: 'Неверный код класса' }); } bad.delete(ip);
        if (u === '/api/show') { const go = () => { clearTimeout(t); wait.delete(go); if (!res.writableEnded && !res.destroyed) send(200, { v: ver, s: show }); }; let t = 0; if (p.v !== ver) return go(); t = setTimeout(go, 20e3); wait.add(go); res.on('close', () => { clearTimeout(t); wait.delete(go); }); return; }
        const uid = str(p.uid, 40), name = str(p.name, 60); if (!uid || !name) return send(400, { error: 'Не указано имя' }); if (u === '/api/pair') return pair(p, uid, name, send, res);
        items.push({ key: crypto.randomUUID(), group: info.id, uid, name, doing: str(p.doing, 40), bugs: Array.isArray(p.bugs) ? p.bugs.slice(0, 30).filter(b => b && str(b.id, 40) && str(b.t, 1000)).map(b => ({ id: str(b.id, 40), ts: num(b.ts, 0, 4e12), w: str(b.w, 400), t: str(b.t, 1000) })) : [], recs: Array.isArray(p.recs) ? p.recs.slice(0, 100).map(record).filter(Boolean) : [] });
        // пустые отметки «на связи» от одного ученика не копим
        const last = items[items.length - 1]; items = items.filter(x => x === last || x.uid !== uid || x.recs.length || (x.bugs || []).length); try { keep(); } catch { return send(500, { error: 'Не удалось сохранить результат' }); }
        onInbox && onInbox(); send(200, { bugs: 1, id: info.id, group: info.name, teacher: info.teacher, tasks: info.tasks.filter(t => !t.to || t.to === uid), ...(info.pack && info.pack.v && info.pack.v !== str(p.pack, 40) ? { pack: info.pack } : {}) });
      }); return;
    }
    if (req.method !== 'GET') return send(405, { error: 'Неверный запрос' });
    let f; try { f = path.normalize(path.join(web, decodeURIComponent(u === '/' ? '/index.html' : u))); } catch { return send(400, { error: 'Неверный адрес' }); }
    if (!f.startsWith(web + path.sep)) return send(404, { error: 'Нет такой страницы' });
    fs.readFile(f, (e, d) => { if (e) return send(404, { error: 'Нет такой страницы' }); res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }); res.end(d); });
  }
  return {
    async open(i) {
      info = i; if (!srv) { err = ''; await new Promise(r => { const s = http.createServer(handle); s.requestTimeout = 15e3; s.on('error', e => { err = e.code === 'EADDRINUSE' ? `Порт ${port} занят другой программой` : 'Не удалось открыть класс: ' + e.code; srv = null; r(); }); s.listen(port, '0.0.0.0', () => { srv = s; r(); }); });
        if (srv && !sock) { sock = dgram.createSocket({ type: 'udp4', reuseAddr: true }); sock.on('error', () => { try { sock.close(); } catch { } sock = null; }); sock.on('message', (m, a) => { if (m.toString() === ASK && info) sock.send(JSON.stringify({ osm: 1, port, group: info.name, teacher: info.teacher }), a.port, a.address); }); sock.bind(udp); } }
      return { on: !!srv, text: err, port, addr: addresses() };
    },
    show(o) { const j = o ? JSON.stringify(o) : ''; show = j && j.length < 4000 ? JSON.parse(j) : null; ver++; tell(); },
    async close() { info = null; rooms.forEach(nudge); rooms.clear(); show = null; ver++; tell(); if (sock) { try { sock.close(); } catch { } sock = null; } if (srv) { const s = srv; srv = null; s.closeAllConnections?.(); await new Promise(r => s.close(r)); } },
    inbox: () => items, ack(keys) { const k = new Set(keys); items = items.filter(x => !k.has(x.key)); keep(); }
  };
}
// поиск преподавателя: широковещательный вопрос во все сети
function find(ms = 1500, udp = UDP) { return new Promise(done => { const s = dgram.createSocket('udp4'), out = new Map(); s.on('error', () => done([])); s.on('message', (m, a) => { try { const j = JSON.parse(m.toString()); if (j.osm) out.set(a.address, { host: `${a.address}:${num(j.port, 1, 65535)}`, group: str(j.group, 60), teacher: str(j.teacher, 60) }); } catch { } }); s.bind(() => { s.setBroadcast(true); const to = new Set(['255.255.255.255', '127.0.0.1']); for (const L of Object.values(os.networkInterfaces())) for (const a of L || []) if (a.family === 'IPv4' && !a.internal) { const ip = a.address.split('.').map(Number), k = a.netmask.split('.').map(Number); to.add(ip.map((v, i) => v & k[i] | ~k[i] & 255).join('.')); } for (const h of to) s.send(ASK, udp, h, () => { }); }); setTimeout(() => { try { s.close(); } catch { } done([...out.values()]); }, ms); }); }
function post(host, path, body, ms) { return new Promise(done => { const m = /^\s*(?:http:\/\/)?([\w.-]+)(?::(\d{1,5}))?\/?\s*$/.exec(host || ''); if (!m) return done({ error: 'Неверный адрес компьютера преподавателя' }); const d = JSON.stringify(body), q = http.request({ host: m[1], port: +(m[2] || PORT), path, method: 'POST', timeout: ms, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(d) } }, r => { if (r.statusCode === 404) { r.resume(); return done({ error: 'Обновите программу на компьютере преподавателя', old: 1 }); } let t = ''; r.setEncoding('utf8'); r.on('data', c => { t += c; if (t.length > 4e7) q.destroy(); }); r.on('end', () => { try { done(JSON.parse(t)); } catch { done({ error: 'По этому адресу нет класса' }); } }); }); q.on('timeout', () => q.destroy()); q.on('error', () => done({ error: 'Компьютер преподавателя не отвечает. Результаты сохранены и уйдут, когда связь появится.' })); q.end(d); }); }
const sync = (h, b) => post(h, '/api/sync', b, 15000), watch = (h, b) => post(h, '/api/show', b, 30000), pair = (h, b) => post(h, '/api/pair', b, 30000);
module.exports = { createClass, find, sync, watch, pair, addresses, PORT };
