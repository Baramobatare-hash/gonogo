// Собирает папку программы dist/win из Electron и файлов проекта. Запускать на Windows: npm ci, npm run build.
// Другой источник Electron можно указать переменной ELECTRON_DIST.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import * as R from 'resedit';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...a) => path.join(root, ...a), pkg = JSON.parse(fs.readFileSync(at('package.json'), 'utf8')), out = at('dist', 'win'), app = path.join(out, 'resources', 'app');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(at('dist'), { recursive: true }); fs.cpSync(process.env.ELECTRON_DIST || at('node_modules', 'electron', 'dist'), out, { recursive: true });
for (const f of fs.readdirSync(path.join(out, 'locales'))) if (!['ru.pak', 'en-US.pak'].includes(f)) fs.rmSync(path.join(out, 'locales', f));
fs.rmSync(path.join(out, 'resources', 'default_app.asar'), { force: true }); fs.mkdirSync(app, { recursive: true });
for (const f of ['main.js', 'preload.js', 'server.js', 'icon.png', 'web']) fs.cpSync(at(f), path.join(app, f), { recursive: true });
const { name, productName, version, description, author, repo, main } = pkg; fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name, productName, version, description, author, repo, main }, null, 2));
for (const m of ['velopack', '@neon-rs/load']) fs.cpSync(at('node_modules', m), path.join(app, 'node_modules', m), { recursive: true });
const nat = path.join(app, 'node_modules', 'velopack', 'lib', 'native'); for (const f of fs.readdirSync(nat)) if (!f.includes('win_x64')) fs.rmSync(path.join(nat, f), { recursive: true }); if (!fs.readdirSync(nat).length) throw new Error('нет модуля обновлений для Windows x64');
// значок и сведения о версии внутри exe
const e = R.NtExecutable.from(fs.readFileSync(path.join(out, 'electron.exe'))), r = R.NtExecutableResource.from(e), ic = R.Data.IconFile.from(fs.readFileSync(at('icon.ico'))), g = R.Resource.IconGroupEntry.fromEntries(r.entries)[0];
R.Resource.IconGroupEntry.replaceIconsForResource(r.entries, g.id, g.lang, ic.icons.map(i => i.data));
const v = R.Resource.VersionInfo.fromEntries(r.entries)[0], [l] = v.getAllLanguagesForStringValues(), n = version.split('.').map(Number); v.setFileVersion(...n, 0, l.lang); v.setProductVersion(...n, 0, l.lang);
v.setStringValues(l, { ProductName: productName, FileDescription: 'GoNoGo by FIGI6', CompanyName: author, LegalCopyright: author, OriginalFilename: productName + '.exe', InternalName: productName }); v.outputToResourceEntries(r.entries);
r.outputResource(e); fs.writeFileSync(path.join(out, productName + '.exe'), Buffer.from(e.generate())); fs.rmSync(path.join(out, 'electron.exe')); console.log('dist/win', version);
