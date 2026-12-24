// Обновления: Velopack. Эта строка должна выполниться раньше всего остального.
let velo = null; try { velo = require('velopack'); velo.VelopackApp.build().run(); } catch (e) { velo = null; }
const { app, BrowserWindow, ipcMain, shell, Menu, session } = require('electron'), path = require('path'), fs = require('fs'), { createClass, find, sync, watch, pair } = require('./server');
app.setName('GoNoGo'); app.setAppUserModelId('com.figi6.gonogo');
app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('force_high_performance_gpu');
if (!app.requestSingleInstanceLock()) app.quit();
let win = null; const dir = app.getPath('userData'), file = path.join(dir, 'data.json'), web = path.join(__dirname, 'web'); fs.mkdirSync(dir, { recursive: true });
// раньше программа называлась «Осмотрщик»: при первом запуске забираем её данные
try { const was = path.join(app.getPath('appData'), 'Osmotrschik'); for (const f of ['data.json', 'data.json.bak', 'inbox.json', 'pack.json']) if (fs.existsSync(path.join(was, f)) && !fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(was, f), path.join(dir, f)); } catch (e) { console.error(e); }
const cls = createClass({ web, box: path.join(dir, 'inbox.json'), onInbox: () => win && !win.isDestroyed() && win.webContents.send('inbox') });
const read = f => { try { const t = fs.readFileSync(f, 'utf8'); JSON.parse(t); return t; } catch { return null; } };
ipcMain.on('load', e => { e.returnValue = read(file) || read(file + '.bak'); });
ipcMain.on('save', (e, t) => { try { JSON.parse(t); fs.writeFileSync(file + '.tmp', t); if (read(file)) fs.copyFileSync(file, file + '.bak'); fs.renameSync(file + '.tmp', file); } catch (x) { console.error(x); } e.returnValue = true; });
const pk = path.join(dir, 'pack.json'); ipcMain.on('loadPack', e => { e.returnValue = read(pk); }); ipcMain.on('savePack', (e, t) => { try { JSON.parse(t); fs.writeFileSync(pk + '.tmp', t); fs.renameSync(pk + '.tmp', pk); e.returnValue = true; } catch (x) { console.error(x); e.returnValue = false; } });
ipcMain.handle('open', (e, i) => cls.open(i)); ipcMain.handle('close', () => cls.close()); ipcMain.handle('inbox', () => cls.inbox()); ipcMain.handle('ack', (e, k) => cls.ack(k)); ipcMain.handle('find', () => find()); ipcMain.handle('sync', (e, h, b) => sync(h, b)); ipcMain.handle('watch', (e, h, b) => watch(h, b)); ipcMain.handle('pair', (e, h, b) => pair(h, b)); ipcMain.on('show', (e, o) => cls.show(o)); ipcMain.handle('version', () => app.getVersion()); ipcMain.handle('full', () => { win.setFullScreen(!win.isFullScreen()); return win.isFullScreen(); });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { moveOld(); updates.start();
  Menu.setApplicationMenu(null); session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(p === 'clipboard-sanitized-write'));
  win = new BrowserWindow({ width: 1440, height: 900, minWidth: 900, minHeight: 600, show: false, backgroundColor: '#0f1112', title: 'GoNoGo by FIGI6', icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  const up = () => { if (!win.isDestroyed() && !win.isVisible()) { win.maximize(); win.show(); } }; win.once('ready-to-show', up); setTimeout(up, 5000);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('file:')) { e.preventDefault(); if (/^https?:\/\//.test(u)) shell.openExternal(u); } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') win.setFullScreen(!win.isFullScreen()); });
  win.loadFile(path.join(web, 'index.html'));
});
app.on('window-all-closed', () => { cls.close(); app.quit(); });

// ---- обновления с GitHub: скачивается только разница между версиями
const REPO = 'https://github.com/' + (require('./package.json').repo || '');
const updates = {
  st: { state: 'off' }, um: null, info: null, busy: null,
  tell(o) { this.st = o; if (win && !win.isDestroyed()) win.webContents.send('update', o); },
  make(direct) { return new velo.UpdateManager(direct ? new velo.HttpSource(REPO + '/releases/latest/download/') : new velo.GithubSource(REPO)); },
  check() { return this.busy ||= this.run().finally(() => { this.busy = null; }); },
  async run() {
    if (!velo || !app.isPackaged) { this.tell({ state: 'off' }); return this.st; } if (this.st.state === 'ready') return this.st;
    try {
      this.tell({ state: 'check' }); let info; try { this.um = this.make(true); info = await this.um.checkForUpdatesAsync(); } catch (e) { this.um = this.make(false); info = await this.um.checkForUpdatesAsync(); }
      if (!info) { this.tell({ state: 'last' }); return this.st; } this.info = info; const T = info.TargetFullRelease, D = info.DeltasToTarget || [], size = (D.length ? D.reduce((a, d) => a + (d.Size || 0), 0) : T.Size) || 0;
      this.tell({ state: 'load', v: T.Version, p: 0, size }); await this.um.downloadUpdateAsync(info, p => this.tell({ state: 'load', v: T.Version, p, size })); this.tell({ state: 'ready', v: T.Version, size });
    } catch (e) { console.error(e); this.tell({ state: 'fail' }); } return this.st;
  },
  apply() { if (this.st.state !== 'ready') return false; this.um.waitExitThenApplyUpdate(this.info, true, true); app.quit(); return true; },
  start() { setTimeout(() => this.check(), 8000); setInterval(() => this.check(), 4 * 3600e3); }
};
ipcMain.handle('upState', () => updates.st); ipcMain.handle('upCheck', () => updates.check()); ipcMain.handle('upApply', () => updates.apply());

// версия 1.0.0 ставилась другим установщиком: убираем её, чтобы не было двух программ. Результаты лежат отдельно и остаются
function moveOld() {
  if (process.platform !== 'win32' || !velo || !app.isPackaged) return; const old = path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Osmotrschik'), un = path.join(old, 'Uninstall.exe'); if (!process.env.LOCALAPPDATA || !fs.existsSync(un)) return;
  try { require('child_process').spawn(un, ['/S'], { detached: true, stdio: 'ignore' }).unref(); } catch { return; }
}
