// node test-site.mjs <site folder> [--safari] [--address https://...] [--shots <folder>]
// Opens the site on ten screen sizes and uses it like a visitor. Reads content.js, so it fits any set of sections.
import { mkdirSync, readFileSync } from 'node:fs';
import { totalmem } from 'node:os';
import path from 'node:path';
import { playwright, chrome, open, readContent } from './lib.mjs';
const root = process.argv[2], has = k => process.argv.includes('--' + k), arg = k => has(k) ? process.argv[process.argv.indexOf('--' + k) + 1] : '';
if (!root || root.startsWith('--')) { console.error('usage: node test-site.mjs <site folder> [--safari] [--address <url>] [--shots <folder>]'); process.exit(1); }
const { SITE, PROJECTS, ABOUT, CONTACT } = readContent(root), safari = has('safari'), shots = arg('shots'); if (shots) mkdirSync(shots, { recursive: true });
const PLACE = JSON.parse(readFileSync(path.join(root, 'world/moods.json'), 'utf8')).name, painted = PLACE !== 'studio', globe = SITE.place && SITE.look.ending === 'globe';   // painted places draw a large name and have no opening
const srv = await open(arg('address') || root), pw = await playwright(), b = safari ? await pw.webkit.launch().catch(e => { console.error(/Executable doesn't exist/.test(e.message) ? 'STOP: the Safari engine is missing or belongs to an older Playwright. Install it with: npx playwright install webkit' : e.message); process.exit(1); }) : await chrome(pw);
let n = 0; const bad = new Set(), ok = (c, m) => { n++; if (!c) bad.add(m); }, W = (p, t) => p.waitForTimeout(t);
const ids = ['home', PROJECTS.length && 'projects', 'about', 'contact'].filter(Boolean), clips = PROJECTS.filter(p => p.media === 'clip').length, phone = { hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const page = async (w, h, o = {}, hash = '', opening = false) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, ...o }), p = await c.newPage(); p.setDefaultTimeout(12000);
  p.on('pageerror', e => bad.add('script error: ' + e.message)); p.on('console', m => m.type() === 'error' && !(safari && /style/i.test(m.text())) && bad.add('console: ' + m.text().slice(0, 160)));
  if (!opening) await p.addInitScript(() => { sessionStorage.intro = 1; });
  await p.goto(srv.url + hash); if (o.javaScriptEnabled !== false) await p.waitForFunction(i => i.every(s => document.getElementById(s)), ids, { timeout: 30000 }); return p;   // a slow computer needs longer than a fixed wait
};
const top = (p, id) => p.evaluate(i => { const e = document.getElementById(i); return Math.round(e.getBoundingClientRect().top - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0)); }, id);   // a section with an outline of its own begins a little above the screen
// Contrast of the words against what is really drawn behind them: one picture with the words, one without, compared pixel by pixel
const lens = await (await b.newContext()).newPage();
const contrast = async (p, q) => {
  await p.emulateMedia({ reducedMotion: 'reduce' }); const rest = on => p.evaluate(on => document.querySelectorAll('.avail').forEach(e => on ? (e.style.transition = 'none', e.style.setProperty('--t', 0)) : (e.style.transition = '', e.style.removeProperty('--t'))), on); await rest(true); await W(p, 250);   // light, leaves and the drop on the button stand still while the two pictures are taken
  const list = await p.evaluate(q => [...document.querySelectorAll(q)].flatMap(e => e.matches('.name') ? [e] : [e, ...e.querySelectorAll('*')].filter(x => [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !x.closest('[aria-hidden]'))).filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.vh') && !e.matches('.vh')).map((e, i) => { const k = document.createRange(); k.selectNodeContents(e); const r = k.getBoundingClientRect(), s = getComputedStyle(e); e.dataset.c = i; return { what: e.textContent.trim().slice(0, 24), x: r.x, y: r.y, w: r.width, h: r.height, color: s.color, large: parseFloat(s.fontSize) >= 24 || parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700, drawn: e.matches('.name') }; }).filter(r => r.w > 2 && r.y > -1 && r.y + r.h < innerHeight + 1), q);
  const shot = async () => (await p.screenshot()).toString('base64'), a = await shot(); await p.evaluate(() => document.querySelectorAll('[data-c]').forEach(e => { for (const x of [e, ...e.querySelectorAll('*')]) { x.style.transition = 'none'; x.style.color = 'transparent'; } })); await W(p, 120);
  const z = await shot(); await p.evaluate(() => document.querySelectorAll('[data-c]').forEach(e => { for (const x of [e, ...e.querySelectorAll('*')]) { x.style.color = ''; x.style.transition = ''; } delete e.dataset.c; })); await rest(false); await p.emulateMedia({ reducedMotion: null });
  return lens.evaluate(async ([a, z, list, vw]) => {
    const get = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0); return c; }, A = await get(a), Z = await get(z), k = A.canvas.width / vw, one = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, L = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b), ratio = (m, n) => (Math.max(m, n) + .05) / (Math.min(m, n) + .05);
    return list.map(t => {
      const x = Math.max(0, t.x * k), y = Math.max(0, t.y * k), w = Math.max(1, Math.min(t.w * k, A.canvas.width - x)), h = Math.max(1, Math.min(t.h * k, A.canvas.height - y)), m = A.getImageData(x, y, w, h).data, n = Z.getImageData(x, y, w, h).data, v = []; one.clearRect(0, 0, 1, 1); one.fillStyle = t.color; one.fillRect(0, 0, 1, 1); const c = one.getImageData(0, 0, 1, 1).data, f = c[3] / 255;
      for (let i = 0; i < m.length; i += 4) { const d = Math.abs(m[i] - n[i]) + Math.abs(m[i + 1] - n[i + 1]) + Math.abs(m[i + 2] - n[i + 2]); if (d < 12) continue; const under = L(n[i], n[i + 1], n[i + 2]); v.push(ratio(t.drawn ? L(m[i], m[i + 1], m[i + 2]) : L(...[0, 1, 2].map(j => c[j] * f + n[i + j] * (1 - f))), under)); }
      v.sort((p, q) => p - q); return { what: t.what, need: t.drawn ? 1.9 : t.large ? 3 : 4.5, is: v.length ? +v[Math.floor(v.length * (t.drawn ? .25 : .05))].toFixed(2) : 99 };
    });
  }, [a, z, list, p.viewportSize().width]);
};
const still = async p => { let a = -1, same = 0; for (let i = 0; i < 40; i++) { const y = await p.evaluate(() => scrollY); same = y === a ? same + 1 : 0; if (same > 1) return; a = y; await W(p, 80); } };
const jobs = [];

for (const [w, h] of [[390, 664], [360, 640], [320, 568], [412, 780], [844, 340], [820, 1180], [1024, 768], [1280, 585], [1440, 900], [1920, 950]]) jobs.push(async () => {
  const touch = w < 900, p = await page(w, h, touch ? phone : {}), at = `${w}x${h}`; await W(p, 500);
  for (const s of ids) {
    await p.evaluate(i => i === 'home' ? scrollTo({ top: 0, behavior: 'instant' }) : document.getElementById(i).scrollIntoView({ behavior: 'instant' }), s); await W(p, 1100);
    await p.waitForFunction(s => (document.querySelector('nav [aria-current]')?.hash.slice(1) || 'home') === s, s, { timeout: 5000 }).catch(() => {});
    if (shots && [390, 844, 1280, 1440].includes(w)) await p.screenshot({ path: path.join(shots, `${at}-${s}.png`) });
    const r = await p.evaluate(s => {
      const sec = document.getElementById(s), vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', all = q => [...sec.querySelectorAll(q), ...document.querySelectorAll('header ' + q)].filter(vis), box = e => e.getBoundingClientRect(), nm = e => (e.className.baseVal ?? e.className) + ' "' + e.textContent.trim().slice(0, 20) + '"';
      const o = { over: document.documentElement.scrollWidth - innerWidth, small: all('a,button').filter(e => box(e).height < 43.5).map(nm), cut: all('h1,h2,.lead,.say,.avail,.items>span,.facts p,.post,.tabs,.edu strong,.mail,.cap strong,.type,.btn,.pause').filter(e => box(e).left < -1 || box(e).right > innerWidth + 1).map(nm) };
      if (s === 'home') {
        const menu = Math.max(...['.brand', 'nav'].map(q => box(document.querySelector(q)).bottom)), t = document.createRange(); t.selectNodeContents(document.querySelector('.home .name') || document.querySelector('h1')); const fig = document.querySelector('.home .me, .home .face, .home .art'), f = fig && box(fig), role = box(document.querySelector('.role')), photo = !!document.querySelector('.home .me');
        const name = !!document.querySelector('.home .name'), words = [...name ? [] : [t.getBoundingClientRect()], ...['.role .lead', '.role .say'].map(q => document.querySelector(q)).filter(Boolean).map(e => { const k = document.createRange(); k.selectNodeContents(e); return k.getBoundingClientRect(); })];
        o.menu = Math.min(...all('h1:not(.vh),.name,.avail').filter(e => e.offsetWidth && !e.closest('header')).map(e => { const r = box(e); return r.top + (e.matches('.name') ? parseFloat(getComputedStyle(e).fontSize) * .12 : 0); })) - menu;   // capitals begin below the top of their line
        if (!f) { o.figure = 0; o.go = 1; } else if (name) {   // the large name may pass behind a figure a little, the other words never touch it. Land in front of a figure hides its lower part
          const low = Math.min(f.bottom, document.querySelector('.home .behind') ? box(document.querySelector('.home .behind')).bottom : 1e9), g = { left: f.left + f.width * (photo ? .12 : 0), right: f.right - f.width * (photo ? .12 : 0), top: f.top + f.height * (photo ? .03 : 0), bottom: low }, hit = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), parts = [...document.querySelectorAll('.home .name span')].map(e => { const k = document.createRange(); k.selectNodeContents(e); return k.getBoundingClientRect(); });
          o.figure = words.some(r => hit(r, g) > 30) ? -1 : 0; o.behind = Math.max(...parts.map(r => hit(r, g) / (r.width * r.height))); o.most = document.documentElement.classList.contains('object') && innerWidth < 560 ? .08 : .2; o.go = 1;
        } else {
        const beside = role.top < f.bottom && innerWidth >= 560 && innerWidth > innerHeight; o.figure = beside ? f.left + f.width * (photo ? .2 : 0) - Math.max(...words.map(r => r.right)) : f.top + f.height * (photo ? .045 : 0) - role.bottom;
        const go = [...document.querySelectorAll('.go > *')].filter(vis).map(box); o.go = photo ? 1 : Math.min(...go.map(g => g.left >= f.right || g.top >= f.bottom || g.bottom <= f.top || g.right <= f.left ? 1 : -1)); }
        const cover = [...document.querySelectorAll('.rim')].map(box).filter(r => r.height && r.top < innerHeight && r.top > innerHeight / 2); o.covered = [...document.querySelectorAll('.go .btn,.home .avail')].filter(vis).filter(e => cover.some(r => box(e).bottom > r.top + r.height * .6)).map(nm); if (fig && photo && [...document.querySelectorAll('nav a')].some(e => box(e).bottom > f.top + 4 && box(e).right > f.left + f.width * .25 && box(e).left < f.right - f.width * .25)) o.covered.push('menu on the head');
        const text = words.filter(r => r.width), buttons = [...document.querySelectorAll('.go .btn,.home .avail')].filter(vis).map(e => { if (e.matches('.btn')) return box(e); const k = document.createRange(); k.selectNodeContents(e); return k.getBoundingClientRect(); }); if (text.some(r => buttons.some(g => Math.min(r.right, g.right) > Math.max(r.left, g.left) && Math.min(r.bottom, g.bottom) > Math.max(r.top, g.top) - 1))) o.covered.push('text by a button');
        o.out = [...document.querySelectorAll('.home .name span')].map(box).some(r => r.left < 0 || r.right > innerWidth + 1);
      }
      if (s === 'about') { const x = box(document.querySelector('.words')), c = box(document.querySelector('.panel')); o.touch = innerWidth > innerHeight ? x.left - c.right : x.top - c.bottom; }
      if (s === 'contact') { const f = box(document.querySelector('.post')); o.mail = Math.max(...[...document.querySelectorAll('.post>*,.mail span')].map(e => box(e).right - f.right), box(document.querySelector('.mail span')).right - box(document.querySelector('.copy')).left); }
      o.now = document.querySelector('nav [aria-current]')?.hash.slice(1) || 'home'; return o;
    }, s);
    ok(r.over <= 0, `${at} ${s}: scrolls sideways by ${r.over}`); ok(!touch || !r.small.length, `${at} ${s}: too small to tap: ${r.small}`); ok(!r.cut.length, `${at} ${s}: cut off: ${r.cut}`); ok(r.now === s, `${at} ${s}: the menu shows ${r.now}`);
    const under = await p.evaluate(() => document.documentElement.dataset.under || 'home'); ok(under === s, `${at} ${s}: the menu has the colours of ${under}`);
    if (s === 'home') { ok(r.menu >= 3, `${at} home: words touch the menu (${r.menu | 0})`); ok(r.figure >= 0, `${at} home: words touch the figure (${r.figure | 0})`); ok(r.go > 0, `${at} home: a button lies on the figure`); ok(!(r.behind > r.most), `${at} home: the figure hides the name (${Math.round(r.behind * 100)} %)`); ok(!r.out, `${at} home: the large name is cut off`); ok(!r.covered.length, `${at} home: covered: ${r.covered}`); }
    if (s === 'home' || s === 'contact') { const q = s === 'home' ? 'nav a,.home .name,.home h1,.home .lead,.home .say,.home .avail,.home .btn' : 'nav a,.contact h2,.contact .lead,.contact .say,.contact .mail,.contact .links a'; let all = await contrast(p, q); for (let i = 0; i < 2 && all.some(c => c.is < c.need); i++) { await W(p, 1600); all = (await contrast(p, q)).map((c, k) => c.is > (all[k]?.is ?? 0) ? c : all[k]); }   // something may have moved past just then
      for (const c of all) ok(c.is >= c.need, `${at} ${s}: hard to read, contrast ${c.is} instead of ${c.need}: ${c.what}`); }
    if (s === 'about') ok(r.touch >= 4, `${at} about: the figure touches the text (${r.touch | 0})`); if (s === 'contact') ok(r.mail <= 0, `${at} contact: the email box overflows (${r.mail | 0})`);
  }
  await p.context().close();
});
jobs.push(async () => {   // the opening, then a visit by finger
  const p = await page(390, 664, phone, '', true);
  if (SITE.effects?.opening !== false && painted) {
    ok(await p.waitForFunction(() => !document.documentElement.classList.contains('enter'), null, { timeout: 9000 }).then(() => 1, () => 0), 'the entrance never ends'); await p.reload(); await W(p, 300); ok(await p.evaluate(() => !!sessionStorage.intro && !document.documentElement.classList.contains('enter')), 'the entrance plays twice');
  } else if (SITE.effects?.opening !== false) {
    ok(await p.evaluate(() => !!sessionStorage.intro), 'the opening does not play');
    await p.waitForFunction(() => !document.querySelector('.intro'), null, { timeout: 9000 }).catch(() => {}); ok(await p.evaluate(() => !document.querySelector('.intro') && !document.documentElement.classList.contains('opening')), 'the opening never ends');
    await p.reload(); ok(await p.evaluate(() => !document.documentElement.classList.contains('opening')), 'the opening plays twice');
  }
  await W(p, 400); await p.tap('.go .btn'); await W(p, 500); await still(p); const to = await p.evaluate(() => document.querySelector('.go .btn').hash.slice(1)); for (let i = 0; i < 20 && Math.abs(await top(p, to)) >= 3; i++) await W(p, 100); ok(Math.abs(await top(p, to)) < 3, 'the main button misses its section');
  ok(await p.$$eval('a[target=_blank]', a => a.every(x => /noopener/.test(x.rel) && x.href.startsWith('https:'))), 'an outside link is not https or has no noopener');
  if (clips) { await W(p, 1500); ok(await p.evaluate(() => [...document.querySelectorAll('video')].every(v => v.poster)), 'a clip has no still'); await p.evaluate(() => document.querySelector('video').scrollIntoView({ block: 'center', behavior: 'instant' })); await W(p, 1500); ok(await p.evaluate(() => { const v = document.querySelector('video'); return !v.paused && v.currentTime > 0; }), 'the preview does not play'); await p.tap('.pause').catch(() => {}); await W(p, 300); ok(await p.$$eval('video', a => a.every(v => v.paused)), 'the pause button does not pause'); }
  const pics = await p.$$eval('.still', a => Promise.all(a.map(async i => { i.loading = 'eager'; await i.decode().catch(() => {}); return i.naturalWidth; }))); ok(pics.every(Boolean), 'a project picture does not load');
  await p.context().close();
});
jobs.push(async () => {   // mouse and keyboard
  const p = await page(1280, 585, safari ? {} : { permissions: ['clipboard-read', 'clipboard-write'] }, '#about', true); await W(p, 500);
  ok(await p.evaluate(() => !document.documentElement.classList.contains('opening')), 'the opening plays on a deep link'); ok(Math.abs(await top(p, 'about')) < 3, 'a deep link misses its section');
  const tabs = await p.$$eval('[role=tab]', a => a.map(t => t.id)); ok(tabs.length === ['profile', 'skills', 'experience', 'education'].filter(k => ABOUT[k]?.length).length, 'a tab is missing');
  if (tabs.length > 1) { await p.focus('#' + tabs[0]); await p.keyboard.press('ArrowRight'); await W(p, 300); ok(await p.getAttribute('#' + tabs[1], 'aria-selected') === 'true', 'tabs do not follow the arrow keys'); }
  if (ABOUT.skills?.length) { await p.click('#t-skills'); await W(p, 1500); ok(await p.$$eval('.items>span', a => a.length && a.every(e => e.querySelector('svg path,svg circle,svg rect,svg ellipse'))), 'a skill has no symbol'); }
  for (const t of tabs.length > 1 ? tabs : []) { await p.click('#' + t); await W(p, 150); if (shots) { await W(p, 1000); await p.screenshot({ path: path.join(shots, `1280x585-about-${t.slice(2)}.png`) }); } }
  await p.click('nav a[href="#contact"]'); await W(p, 600); await still(p); ok(Math.abs(await top(p, 'contact')) < 3, 'the menu misses Contact');
  ok(await p.$eval('.mail', e => e.href === 'mailto:' + e.textContent.trim()) && await p.textContent('.mail') === CONTACT.email, 'the email link is wrong');
  if (!safari) { await p.click('.copy'); await W(p, 250); ok(await p.evaluate(() => navigator.clipboard.readText()) === CONTACT.email, 'the copy button copies something else'); }
  if (globe) { await p.waitForFunction(() => +getComputedStyle(document.querySelector('.spot')).opacity > .95, null, { timeout: 12000 }).catch(() => {}); ok(/^\d\d:\d\d$/.test(await p.textContent('time')), 'no local time'); ok(await p.$eval('.spot', e => +getComputedStyle(e).opacity) > .8, 'the place is not visible on the globe'); const s = await p.evaluate(() => { const a = document.querySelector('.spot').getBoundingClientRect(); return a.right <= innerWidth && a.bottom <= innerHeight && a.top >= 0; }); ok(s, 'the place label is off the screen'); if (shots) await p.screenshot({ path: path.join(shots, '1280x585-globe.png') }); }
  await p.context().close();
});
jobs.push(async () => {   // every control can be reached with the Tab key, and is on the screen when it is
  if (safari) return; const p = await page(1280, 585); await W(p, 600);
  { const seen = []; for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); await W(p, 90); await still(p); await p.waitForFunction(() => { const r = document.activeElement.getBoundingClientRect(); return document.activeElement === document.body || r.top >= -1 && r.bottom <= innerHeight + 1; }, null, { timeout: 2000 }).catch(() => {}); const r = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return e === document.body ? null : [e.textContent.trim().slice(0, 14) || e.getAttribute('aria-label') || e.tagName, r.top >= -1 && r.bottom <= innerHeight + 1, Math.round(r.top)]; }); if (!r) break; seen.push(r); } ok(seen.length > 6, 'the keyboard reaches only ' + seen.length + ' controls'); ok(seen.every(s => s[1]), 'keyboard focus goes off screen: ' + seen.filter(s => !s[1]).map(s => `${s[0]} at ${s[2]}`)); }
  await p.context().close();
});
jobs.push(async () => {   // for people who asked their device for less motion, and without JavaScript
  const p = await page(1280, 585, { reducedMotion: 'reduce' }, '', true); await W(p, 800); ok(await p.waitForFunction(() => !document.documentElement.classList.contains('opening') && !document.getAnimations().some(a => a.playState === 'running'), null, { timeout: 5000 }).then(() => 1, () => 0), 'something moves although reduced motion is on: ' + await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').map(a => (a.animationName || a.transitionProperty) + ' on ' + (a.effect.target.className.baseVal ?? a.effect.target.className)).slice(0, 3).join(', ')));
  if (clips) { await p.evaluate(() => document.getElementById('projects').scrollIntoView({ behavior: 'instant' })); await W(p, 700); ok(await p.$$eval('video', a => a.every(v => v.paused)), 'clips play although reduced motion is on'); } await p.context().close();
  const q = await page(390, 664, { javaScriptEnabled: false }); ok((await q.textContent('body')).includes(CONTACT.email), 'nothing to read without JavaScript'); await q.context().close();
  const r = await b.newPage(), a = await r.goto(srv.url + 'nothing-here'); ok(a.status() === 404 && /not found/i.test(await r.textContent('h1')), 'no proper "page not found"'); await r.close();
});
const q = [...jobs]; await Promise.all(Array.from({ length: totalmem() < 5e9 ? 1 : safari ? 3 : 4 }, async () => { while (q.length) await q.shift()().catch(e => bad.add('test stopped: ' + e.message.split('\n')[0])); }));
await b.close(); srv.close(); console.log(safari ? 'Safari:' : 'Chrome:', n, 'checks,', bad.size, 'problems'); for (const x of bad) console.log(' -', x); process.exit(bad.size ? 1 : 0);
