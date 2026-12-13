// Offline render of music.js: node render.mjs [secs=170] [file=music.js]  -> out/*.wav + printed levels
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const secs = +process.argv[2] || 170, file = process.argv[3] || 'music.js', outDir = path.join(here, 'out'); fs.mkdirSync(outDir, { recursive: true });
let chrome, done = false;
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if(req.method === 'POST'){ const ch = []; req.on('data', c => ch.push(c)); req.on('end', () => { const b = Buffer.concat(ch);
    if(u.pathname === '/save') fs.writeFileSync(path.join(outDir, u.searchParams.get('name')), b);
    if(u.pathname === '/log') console.log(b.toString());
    if(u.pathname === '/done'){ done = true; try { chrome.kill(); } catch {} srv.close(); process.exit(0); }
    res.end('ok'); }); return; }
  const f = u.pathname === '/' ? path.join(here, process.env.PAGE || 'render.html') : path.join(here, u.pathname.slice(1));
  if(!fs.existsSync(f)){ res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html', 'cache-control': 'no-store' }); res.end(fs.readFileSync(f));
});
srv.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${srv.address().port}/?secs=${secs}&file=${file}`;
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'mus-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${prof}`, url], { stdio: 'ignore' });
  setTimeout(() => { console.log('TIMEOUT'); try { chrome.kill(); } catch {} process.exit(1); }, 600000);
});
