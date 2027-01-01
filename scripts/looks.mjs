// node looks.mjs <site> worlds|lights|details|voices|shows|endings|seeds [--out <picture.jpg>]
// node looks.mjs <site> "world=sunlit voice=elegant light=evening" "world=paper voice=bold light=reef" [...]
// Draws the site in several looks, side by side, on a computer and on a phone, with the person's own name and words.
// The site itself is not changed: every look is built in a copy that is deleted afterwards. Result: <site>/looks/<what>.jpg
import { cpSync, mkdirSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { playwright, chrome, serve, readContent } from './lib.mjs';
import { setLook, options } from './look.mjs';
const [site, ...rest] = process.argv.slice(2), i = rest.indexOf('--out'), given = i < 0 ? '' : rest.splice(i, 2)[1], all = options();
if (!site || !rest.length) { console.error(readFileSync(import.meta.filename, 'utf8').split('\n').slice(0, 4).join('\n')); process.exit(1); }
const { SITE } = readContent(site), world = JSON.parse(readFileSync(path.join(site, 'world/moods.json'), 'utf8')), W = all.worlds[world.name] || world;
const SETS = {
  worlds: () => Object.entries(all.worlds).map(([n, w]) => [{ world: n }, n, w.feel]), lights: () => Object.entries(W.lights).map(([n, m]) => [{ light: n, colour: '' }, n, m.feel]), details: () => W.details.map(n => [{ detail: n }, n, '']),
  voices: () => Object.entries(all.voices).map(([n, v]) => [{ voice: n }, n, v.feel]), shows: () => ['laptops', 'prints', 'cards'].map(n => [{ show: n }, n, '', 'projects']),
  endings: () => [...SITE.place ? ['globe'] : [], 'night', 'plain'].map(n => [{ ending: n }, n, '', 'contact']), seeds: () => ['', '2', '3', '4'].map(n => [{ seed: n }, n ? 'seed ' + n : 'from the name', ''])
};
const KEYS = ['world', 'voice', 'light', 'colour', 'detail', 'show', 'ending', 'seed', 'motion'];
const list = SETS[rest[0]]?.() || rest.map(r => { const w = Object.fromEntries(r.trim().split(/\s+/).map(x => x.split('='))); const odd = Object.keys(w).find(k => !KEYS.includes(k)); if (odd || !r.includes('=')) { console.error(`STOP: "${r}" is not a look. Known: ${Object.keys(SETS).join(', ')}, or pairs such as world=paper`); process.exit(1); } return [w, Object.values(w).join(', '), '']; });
if (!list.length) { console.log(`${world.name} has no ${rest[0]} to choose from`); process.exit(0); }
const tmp = mkdtempSync(path.join(tmpdir(), 'looks-')), b = await chrome(await playwright()), shots = [];
try {
  const jobs = list.map(([want, , , id = 'home'], n) => async () => {
    const dir = path.join(tmp, String(n)); cpSync(site, dir, { recursive: true, filter: f => !/(^|[\\/])(\.git|node_modules|looks|_private|\.wrangler)$/.test(path.relative(site, f)) }); setLook(dir, want, true);
    const s = await serve(dir); shots[n] = await Promise.all([[1440, 900], [390, 664]].map(async ([w, h]) => {
      const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', ...w < 600 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 } : {} }), p = await c.newPage(); await p.goto(s.url); await p.waitForTimeout(1800);
      if (id !== 'home') { await p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id); await p.waitForTimeout(1800); }
      const shot = await p.screenshot({ type: 'jpeg', quality: 90 }); await c.close(); return 'data:image/jpeg;base64,' + shot.toString('base64');
    })); s.close();
  });
  const todo = [...jobs]; await Promise.all([1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  // One sheet: a letter to choose by, the name, and both screens
  const esc = t => String(t).replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`), cols = list.length > 2 ? 2 : 1, p = await (await b.newContext({ viewport: { width: cols * 1085 + 30, height: 700 } })).newPage();
  await p.setContent(`<style>body{margin:0;padding:30px 0 0 30px;background:#fff;font:500 24px/1.3 system-ui,sans-serif;color:#1a1a1a;display:grid;grid-template-columns:repeat(${cols},1055px);gap:34px 30px}figure{margin:0}figcaption{margin-bottom:10px;min-height:32px}b{font-size:30px;margin-right:12px}small{font-size:20px;color:#555;margin-left:10px}div{display:flex;gap:10px}img{height:475px;border-radius:8px;box-shadow:0 0 0 1px #0002}</style>` + list.map(([, n, feel], k) => `<figure><figcaption><b>${String.fromCharCode(65 + k)}</b>${esc(n)}<small>${esc(feel)}</small></figcaption><div>${shots[k].map(u => `<img src="${u}">`).join('')}</div></figure>`).join(''));
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); const out = given || path.join(site, 'looks', (SETS[rest[0]] ? rest[0] : 'pair') + '.jpg'); mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await p.screenshot({ path: out, type: 'jpeg', quality: 88, fullPage: true }); console.log('Look at it, then show it:', path.resolve(out));
} finally { await b.close(); rmSync(tmp, { recursive: true, force: true }); }
