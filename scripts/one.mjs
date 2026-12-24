// Собирает версию одним файлом: dist/GoNoGo-<версия>.html открывается в любом браузере без установки.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import * as E from 'esbuild';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), web = f => path.join(root, 'web', f), { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
let h = fs.readFileSync(web('index.html'), 'utf8'); const css = fs.readFileSync(web('app.css'), 'utf8').replace(/url\((fonts\/[^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(web(f)).toString('base64')})`);
h = h.replace('<link rel="stylesheet" href="app.css">', () => '<style>' + css + '</style>');
h = h.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => { let s = fs.readFileSync(web(f), 'utf8'); if (f.startsWith('js/')) s = E.transformSync(s, { target: 'chrome80', charset: 'utf8' }).code; return '<script>' + s.replace(/<\/script/gi, '<\\/script') + '</script>'; });
if (/(src|href)="(js|lib|app)/.test(h)) throw new Error('остались внешние файлы'); fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist', `GoNoGo-${version}.html`), h); console.log('dist/GoNoGo-' + version + '.html', h.length);
