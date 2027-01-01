// Shared by the scripts: a small local server that behaves like Cloudflare, and a way to find Playwright
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', woff2: 'font/woff2', txt: 'text/plain', xml: 'application/xml' };

// Serves a site folder with the headers of its _headers file, so the security policy is tested too
export async function serve(root, port = 0) {
  root = path.resolve(root);
  const rules = existsSync(path.join(root, '_headers')) ? readFileSync(path.join(root, '_headers'), 'utf8').split('\n').slice(1).filter(l => /^\s+[\w-]+: /.test(l)).map(l => l.trim().split(/: (.*)/s).slice(0, 2)).filter(([k]) => k !== 'Cache-Control' && k !== 'Strict-Transport-Security') : [];
  const server = http.createServer(async (q, r) => {
    let name; try { name = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'); } catch { name = ''; }   // a broken address is "not found", not a crash
    const file = path.join(root, path.normalize(name));
    for (const [k, v] of rules) r.setHeader(k, v);
    const ok = file.startsWith(root + path.sep) && await stat(file).then(s => s.isFile(), () => false);
    const body = await readFile(ok ? file : path.join(root, '404.html')).catch(() => Buffer.from('not found'));
    r.setHeader('Content-Type', TYPE[ok ? path.extname(file).slice(1) : 'html'] || 'application/octet-stream');
    const range = ok && /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    if (range) { const a = +range[1], b = Math.min(range[2] ? +range[2] : body.length - 1, body.length - 1); r.writeHead(206, { 'Content-Range': `bytes ${a}-${b}/${body.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 }); return r.end(body.subarray(a, b + 1)); }
    r.writeHead(ok ? 200 : 404, { 'Content-Length': body.length }); r.end(body);
  });
  await new Promise(done => server.listen(port, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

// A folder is served, an address is used as it is
export async function open(target) { return /^https?:/.test(target) ? { url: target.replace(/\/?$/, '/'), close() {} } : serve(path.resolve(target)); }

export const readContent = root => vm.runInNewContext(readFileSync(path.join(root, 'content.js'), 'utf8') + ';({SITE,PROJECTS,ABOUT,CONTACT})');

export async function playwright() {
  const global = (() => { try { return execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } })();
  const from = [process.env.PLAYWRIGHT_DIR, process.cwd(), global, path.join(global, '@playwright/cli'), path.join(global, '@playwright/test')].filter(Boolean);
  for (const dir of from) for (const name of ['playwright', 'playwright-core']) {
    try { const m = await import(pathToFileURL(createRequire(path.join(dir, 'x.js')).resolve(name))); return m.default?.chromium ? m.default : m; } catch {}
  }
  throw new Error('Playwright was not found. Install it once with: npm install -g playwright   (or set PLAYWRIGHT_DIR to a folder that has it)');
}

// The installed Chrome or Edge first; otherwise the browser that Playwright downloads
export async function chrome(pw, options = {}) {
  for (const channel of ['chrome', 'msedge', undefined]) try { return await pw.chromium.launch({ channel, ...options }); } catch (e) { if (!channel) throw e; }
}
