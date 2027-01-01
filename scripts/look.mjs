// node look.mjs                                   lists every place, palette and lettering
// node look.mjs <site> --world paper --voice bold --light reef --colour "#2A7F92" --show prints --ending night --detail torn --seed 2 --motion calm
// Changes the look of a site and builds it. Only what is named changes. Texts, pictures and links stay.
import { readFileSync, writeFileSync, readdirSync, cpSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { readContent } from './lib.mjs';
const top = path.join(import.meta.dirname, '..'), json = f => JSON.parse(readFileSync(f, 'utf8')), folders = d => readdirSync(path.join(top, d), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
export const options = () => ({ worlds: Object.fromEntries(folders('worlds').map(w => [w, json(path.join(top, 'worlds', w, 'moods.json'))])), voices: Object.fromEntries(folders('voices').map(v => [v, json(path.join(top, 'voices', v, 'voice.json'))])) });
export const readArgs = a => Object.fromEntries(a.flatMap((x, i) => x.startsWith('--') ? [[x.slice(2), a[i + 1]?.startsWith('--') ? '' : a[i + 1] ?? '']] : []));
const KEYS = ['show', 'ending', 'light', 'colour', 'detail', 'seed', 'motion'];
export function setLook(site, want, quiet) {
  const all = options(), stop = m => { console.error('STOP: ' + m); process.exit(1); };
  if (want.world && !all.worlds[want.world]) stop(`no place "${want.world}": ${Object.keys(all.worlds).join(', ')}`);
  if (want.voice && !all.voices[want.voice]) stop(`no voice "${want.voice}": ${Object.keys(all.voices).join(', ')}`);
  const was = existsSync(path.join(site, 'world/moods.json')) ? json(path.join(site, 'world/moods.json')).name : '';
  if (want.world && want.world !== was) {
    // A palette and a detail belong to their place, so they go with it unless new ones are named
    want = { light: '', detail: '', ...want }; rmSync(path.join(site, 'world'), { recursive: true, force: true }); mkdirSync(path.join(site, 'world'));
    for (const f of ['moods.json', 'world.js']) cpSync(path.join(top, 'worlds', want.world, f), path.join(site, 'world', f));
    const css = f => readFileSync(path.join(top, 'worlds', f), 'utf8'), studio = want.world === 'studio';
    writeFileSync(path.join(site, 'world/world.css'), (studio ? '' : css('header.css')) + css(want.world + '/world.css')); if (!studio) cpSync(path.join(top, 'worlds/scene.js'), path.join(site, 'world/scene.js'));
  }
  if (want.voice) {
    const v = path.join(top, 'voices', want.voice), fonts = path.join(site, 'assets/fonts'), files = readdirSync(v).filter(f => /\.woff2$|^OFL/.test(f)); rmSync(path.join(site, 'voice'), { recursive: true, force: true }); mkdirSync(path.join(site, 'voice')); mkdirSync(fonts, { recursive: true });
    for (const f of readdirSync(fonts)) if (Object.keys(all.voices).some(k => f.startsWith(k + '-')) || f === 'OFL.txt') rmSync(path.join(fonts, f));
    for (const f of ['voice.json', 'letters.json']) cpSync(path.join(v, f), path.join(site, 'voice', f)); for (const f of files) cpSync(path.join(v, f), path.join(fonts, f));
  }
  const f = path.join(site, 'content.js'); let t = readFileSync(f, 'utf8');
  for (const k of KEYS) if (k in want && want[k] !== undefined) { if (/['\\\n]/.test(want[k])) stop(`--${k}: no quotes or backslashes`); const re = new RegExp(`(\\n\\s*${k}: )'[^'\\n]*'`), i = t.indexOf('look: {'); if (i < 0 || !re.test(t.slice(i))) stop(`content.js has no "${k}" under look`); t = t.slice(0, i) + t.slice(i).replace(re, (_, a) => `${a}'${want[k]}'`); }
  writeFileSync(f, t); execFileSync(process.execPath, [path.join(site, 'build.mjs')], { stdio: quiet ? 'pipe' : 'inherit' });
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const site = process.argv[2];
  if (!site || site.startsWith('--')) { const { worlds, voices } = options(); for (const [n, w] of Object.entries(worlds)) { console.log(`\nplace ${n}: ${w.feel}`); for (const [l, m] of Object.entries(w.lights)) console.log(`   --light ${l.padEnd(9)} ${m.feel}`); if (w.details.length) console.log(`   --detail ${w.details.join(', ')}`); } console.log('\nvoices'); for (const [n, v] of Object.entries(voices)) console.log(`   --voice ${n.padEnd(10)} ${v.feel}: ${[...new Set([v.display.family, v.text.family])].join(' with ')}`); console.log('\n--show laptops, prints, cards   --ending globe, night, plain   --motion full, calm'); }
  else { const want = readArgs(process.argv); readContent(site); if (!Object.keys(want).length) { console.error('nothing to change: name at least one choice'); process.exit(1); } setLook(path.resolve(site), want); }
}
