// node speed.mjs <site folder or address>
// 1. Smoothness with the real graphics chip: a visible Chrome (placed off the screen) scrolls the page while the mouse moves.
//    Headless tests miss effects that follow the mouse. 2. First visit on a simulated mid-range phone on 4G.
import { playwright, chrome, open } from './lib.mjs';
if (!process.argv[2]) { console.error('usage: node speed.mjs <site folder or address>'); process.exit(1); }
const srv = await open(process.argv[2]), pw = await playwright(); let slow = 0;
{
  const b = await chrome(pw, { headless: false, args: ['--window-position=-2600,0', '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
  const c = await b.newContext({ viewport: { width: 1280, height: 620 } }), p = await c.newPage(); await p.addInitScript(() => { sessionStorage.intro = 1; }); await p.goto(srv.url); await p.waitForTimeout(4500);
  await p.evaluate(() => { document.documentElement.classList.remove('glide'); window.gaps = []; let l = performance.now(); const f = t => { gaps.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  // Two rounds: the first one also pays for decoding pictures and compiling, so the second one is judged. Both are shown.
  const ids = await p.$$eval('main>section', a => a.map(s => s.id)), first = {};
  for (const round of [1, 2]) for (const id of ids) {
    await p.evaluate(i => { const e = document.getElementById(i); scrollTo(0, i === 'home' ? 0 : e.getBoundingClientRect().top + scrollY); }, id); await p.waitForTimeout(500); await p.evaluate(() => { gaps.length = 0; });
    for (let i = 0; i < 70; i++) { await p.mouse.move(640 + 420 * Math.cos(i / 6), 310 + 200 * Math.sin(i / 5)); if (i > 35 && id !== 'contact') await p.mouse.wheel(0, 24); await p.waitForTimeout(16); }
    const r = await p.evaluate(() => { const s = gaps.slice(3), t = s.reduce((a, b) => a + b, 0); return [Math.round(s.length / t * 1000), Math.round(Math.max(...s)), s.filter(x => x > 50).length]; });
    if (round === 1) { first[id] = r; continue; }
    if (r[0] < 45) slow++; console.log(`${id.padEnd(9)} ${r[0]} frames a second, longest pause ${r[1]} ms, pauses over 50 ms: ${r[2]}   (first round: ${first[id].join(' / ')})${r[0] < 45 ? '   <- not smooth' : ''}`);
  }
  await b.close();
}
{
  const b = await chrome(pw), c = await b.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage(), d = await c.newCDPSession(p);
  await d.send('Network.enable'); await d.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 1.2e6, uploadThroughput: 6e5 }); await d.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => { sessionStorage.intro = 1; window.L = 0; window.S = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { L = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) S += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(srv.url); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => [Math.round(L), S.toFixed(3), Math.round(performance.getEntriesByType('resource').reduce((a, e) => a + e.transferSize, 0) / 1024)]);
  if (r[0] > 2500 || r[1] > .1) slow++; console.log(`phone     main picture after ${r[0]} ms, movement while loading ${r[1]}, ${r[2]} KB at the start`); await b.close();
}
srv.close(); process.exit(slow ? 1 : 0);
