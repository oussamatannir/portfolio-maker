// Pictures and clips for the site. ffmpeg does the converting, Playwright the capturing.
// node media.mjs clip    <site> <id> <video file> [start seconds] [length seconds]   -> assets/clips/id.mp4 + poster
// node media.mjs still   <site> <id> <picture>                                       -> assets/clips/id-poster.webp
// node media.mjs capture <site> <id> <address> [steps.mjs] [seconds]                 -> records a web page, then as "clip"
// node media.mjs share   <site>                                                      -> assets/share.jpg and touch-icon.png
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { playwright, chrome, serve } from './lib.mjs';
const [what, site, id, from, a, b] = process.argv.slice(2);
const usage = () => { console.error(readFileSync(import.meta.filename, 'utf8').split('\n').slice(0, 5).join('\n')); process.exit(1); };
if (!site || (what !== 'share' && !from) || !['clip', 'still', 'capture', 'share'].includes(what)) usage();
const ff = (...x) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...x], { stdio: ['ignore', 'inherit', 'inherit'] });
const out = n => path.join(site, 'assets/clips', n), kb = f => Math.round(statSync(f).size / 1024) + ' KB', clean = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact'];
const FIT = 'scale=1200:750:force_original_aspect_ratio=increase:flags=lanczos,crop=1200:750:(iw-1200)/2:0';   // 16:10, the top of the page is kept
const clip = (src, start = 0, len = 14) => {
  ff('-ss', String(start), '-t', String(len), '-i', src, '-an', '-vf', FIT + ',fps=30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ...clean, out(id + '.mp4'));
  ff('-i', out(id + '.mp4'), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', ...clean, out(id + '-poster.webp'));
  console.log(id + '.mp4', kb(out(id + '.mp4')), '| poster', kb(out(id + '-poster.webp')));
  if (statSync(out(id + '.mp4')).size > 1.2e6) console.log('Large for a preview: use a shorter part (8 to 14 seconds is enough).');
};
if (what === 'clip') clip(from, a, b);
if (what === 'still') { ff('-i', from, '-vf', FIT, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '86', ...clean, out(id + '-poster.webp')); console.log('poster', kb(out(id + '-poster.webp'))); }
if (what === 'capture') {
  // Sharp frames from the browser itself, put back on their real times. steps.mjs: export default async (page) => { ...clicks... }
  const tmp = mkdtempSync(path.join(tmpdir(), 'clip-')), br = await chrome(await playwright()), c = await br.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1 }), p = await c.newPage();
  await p.goto(from, { waitUntil: 'load' }); await p.waitForTimeout(1200);
  const cdp = await c.newCDPSession(p), shots = [];
  cdp.on('Page.screencastFrame', f => { shots.push(f.metadata.timestamp); writeFileSync(path.join(tmp, shots.length + '.jpg'), Buffer.from(f.data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 94, maxWidth: 1200, maxHeight: 750 });
  const secs = Number(b || 12), steps = a && a.endsWith('.mjs') ? (await import(pathToFileURL(path.resolve(a)))).default : async q => { for (let i = 0; i < 60; i++) { await q.mouse.wheel(0, 14); await q.waitForTimeout(90); } };
  const begin = Date.now(); await steps(p); await p.waitForTimeout(Math.max(800, Math.min(secs * 1000 - (Date.now() - begin), 4000)));
  await cdp.send('Page.stopScreencast'); await br.close();
  if (!shots.length) { console.error('nothing was captured'); process.exit(1); }
  writeFileSync(path.join(tmp, 'list.txt'), shots.map((t, i) => `file '${i + 1}.jpg'\nduration ${Math.max(.01, (shots[i + 1] ?? t + 1) - t).toFixed(4)}`).join('\n') + `\nfile '${shots.length}.jpg'\n`);
  ff('-f', 'concat', '-i', path.join(tmp, 'list.txt'), '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', path.join(tmp, 'all.mp4'));
  clip(path.join(tmp, 'all.mp4'), 0, secs); rmSync(tmp, { recursive: true, force: true });
}
if (what === 'share') {
  // The picture shown when the address is sent in a message (the first screen itself), and the icon for a phone's home screen
  const s = await serve(path.resolve(site)), br = await chrome(await playwright()), c = await br.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' }), p = await c.newPage();
  await p.goto(s.url); await p.waitForTimeout(2500);   // the places are drawn in the browser
  await p.evaluate(() => { for (const e of document.querySelectorAll('header,.go,.home .avail,.skip')) e.style.visibility = 'hidden'; }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(site, 'assets/share.jpg'), type: 'jpeg', quality: 88 });
  const q = await c.newPage(); await q.setViewportSize({ width: 180, height: 180 });
  await q.goto(s.url + 'icon.svg'); await q.evaluate(() => document.querySelector('rect').setAttribute('rx', 0)); await q.screenshot({ path: path.join(site, 'assets/touch-icon.png') });
  await br.close(); s.close(); console.log('share.jpg', kb(path.join(site, 'assets/share.jpg')), '| touch-icon.png. Run build.mjs next.');
}
