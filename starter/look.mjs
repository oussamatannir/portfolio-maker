// Turns SITE.look (place, light, colour, lettering) into one stylesheet and one script. Used by build.mjs, never published.
// The sources stay as they are, so any choice can be changed back and forth without losing anything.
import { readFileSync, existsSync } from 'node:fs';
const read = f => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
export const CHOICES = { show: ['laptops', 'prints', 'cards'], ending: ['globe', 'night', 'plain'], motion: ['full', 'calm'] };

// ---- colour arithmetic in OKLCH: hue and strength move, lightness does not, so text stays as readable as before
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
const hex = h => [0, 2, 4].map(i => parseInt(h.replace('#', '').substr(i, 2), 16)), text = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
function lch([r, g, b]) {
  [r, g, b] = [r, g, b].map(lin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
}
function rgb(L, C, H) {
  const A = C * Math.cos(H * Math.PI / 180), B = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(gam);
}
// A function that moves colours the way "from" has to move to become "to". near: only colours of the same family move (greys and warm lights stay)
function mover(from, to, near) {
  const [, C0, H0] = lch(hex(from)), [, C1, H1] = lch(hex(to)), k = Math.min(near ? 2.4 : 1.5, Math.max(.3, C1 / Math.max(C0, .01))), far = h => Math.abs(((h - H0) % 360 + 540) % 360 - 180);
  return c => {
    const [L, C, H] = lch(c); if (C < .0015 || near && far(H) > 55) return c;
    const goal = ((H1 % 360) + 360) % 360, calm = near && L < .6 && goal > 20 && goal < 130 ? .5 : 1;   // dark yellow and orange look muddy, so those stay closer to grey
    for (let q = C * k * calm; ; q *= .94) { const o = rgb(L, q, H + H1 - H0); if (q < .002 || o.every(v => v > -.6 && v < 255.6)) return o.map(v => Math.min(255, Math.max(0, Math.round(v)))); }
  };
}
export const contrast = (a, b) => { const y = c => { const [r, g, l] = hex(c).map(lin); return .2126 * r + .7152 * g + .0722 * l; }, [p, q] = [y(a), y(b)].sort((x, z) => z - x); return (p + .05) / (q + .05); };

// Words that must stay readable on their ground, with the contrast they need. After a colour of the person's own, the words
// move away from the ground first, and when they cannot go further, the ground moves
export const READ = [['on', 'wall', 3.7], ['on', 'shelf', 4.8], ['paint', 'wall', 3], ['front', 'paint', 4.8], ['acc-ink', 'acc', 4.8], ['on', 'p6', 4.8], ['paint', 'p6', 4.5], ['go-ink', 'p0', 4.8], ['tab-ink', 'tab', 4.8], ['cover-ink', 'p3', 3], ['cover-ink', 'p4', 3], ['on', 'r3', 4.8], ['r4', 'on', 4.8], ['icon-ink', 'icon', 3]];
function readable(v) {
  const shift = (k, d) => { const [L, C, H] = lch(hex(v[k])), l = Math.min(1, Math.max(0, L + d)); for (let q = C; ; q *= .9) { const o = rgb(l, q, H); if (q < .002 || o.every(x => x > -.6 && x < 255.6)) { v[k] = text(o.map(x => Math.min(255, Math.max(0, Math.round(x))))); return; } } };
  for (let round = 0; round < 3; round++) for (const [ink, ground, need] of READ) if (v[ink] && v[ground]) for (let i = 0; i < 90 && contrast(v[ink], v[ground]) < need; i++) { const [a, b] = [lch(hex(v[ink]))[0], lch(hex(v[ground]))[0]], up = a > b ? 1 : -1; if (up > 0 ? a < .985 : a > .16) shift(ink, .01 * up); else shift(ground, -.01 * up); }
}

export function makeLook(SITE, stop) {
  const moods = JSON.parse(read('world/moods.json')), voice = JSON.parse(read('voice/voice.json')), look = { show: 'cards', ending: 'plain', motion: 'full', light: '', colour: '', detail: '', seed: '', ...SITE.look };
  look.light ||= Object.keys(moods.lights)[0];
  const mood = moods.lights[look.light]; if (!mood) stop(`look.light: "${look.light}" is not one of ${Object.keys(moods.lights).join(', ')}`);
  for (const k in CHOICES) if (!CHOICES[k].includes(look[k])) stop(`look.${k}: "${look[k]}" is not one of ${CHOICES[k].join(', ')}`);
  if (look.detail && !moods.details.includes(look.detail)) stop(`look.detail: "${look.detail}" is not one of ${moods.details.join(', ') || 'none in this place'}`);
  if (look.colour && !/^#[0-9a-f]{6}$/i.test(look.colour)) stop('look.colour is a colour like #C4623F, or empty');
  const src = read('site.css'), mist = src.match(/--mist:(#[0-9a-f]{6})/i)[1], own = look.colour && mood.key ? mover(mood[mood.key], look.colour) : c => c;
  const keep = new Set(moods.keep || []), vars = Object.fromEntries(Object.entries(mood).filter(([, v]) => /^#[0-9a-f]{6}$/i.test(v)).map(([k, v]) => [k, keep.has(k) ? v : text(own(hex(v)))]));
  if (look.colour) readable(vars);
  for (const [k, v] of Object.entries(mood)) if (typeof v === 'number') vars[k] = v;
  const base = mood.key ? vars.base : look.colour || mood.base, move = base.toUpperCase() === mist.toUpperCase() ? null : mover(mist, base, true);
  // Product logos keep their own colours: icons.js is not passed through here, and the Gmail logo is skipped
  const tint = t => !move ? t : t.split('\n').map(line => /const GMAIL/.test(line) ? line : line
    .replace(/(#|%23)([0-9a-f]{6})([0-9a-f]{2})?\b/gi, (all, a, h, o = '') => { const c = move(hex(h)); return a + text(c).slice(1) + o; })
    .replace(/(rgba?\()(\d+),\s*(\d+),\s*(\d+)/g, (all, a, r, g, b) => a + move([+r, +g, +b]).join(','))).join('\n');

  // ---- lettering: font files, and how wide the name is, so it fits before the font has even arrived
  const face = (f, role) => Object.entries(f.files).map(([part, file]) => `@font-face{font-family:"${f.family}";font-weight:${f.axes.wght ? f.axes.wght.join(' ') : 400};${f.axes.wdth ? `font-stretch:${f.axes.wdth.map(v => v + '%').join(' ')};` : ''}font-display:swap;src:url("assets/fonts/${file}") format("woff2")${part === 'ext' ? ';unicode-range:U+100-24F,U+1E00-1EFF' : ''}}`).join('\n');
  const caps = voice.caps ? t => t.toUpperCase() : t => t, wide = t => [...caps(t)].reduce((a, c) => a + (voice.widths[c] ?? .8) + voice.track, 0), words = SITE.name.split(/\s+/);
  let two = [SITE.name]; if (words.length > 1) two = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]).sort((a, b) => Math.max(...a.map(wide)) - Math.max(...b.map(wide)))[0];
  const INTER = .533, plain = [...SITE.name].reduce((a, c) => a + (voice.widths[c] ?? .8), 0) / [...SITE.name].length;
  const all = { ...vars, display: `"${voice.display.family}",${voice.display.files.ext ? '' : `"${voice.text.family}",`}sans-serif`, text: `"${voice.text.family}",sans-serif`, tight: voice.tight ?? 1, rows: voice.rows, 'name-weight': voice.weight, 'head-weight': voice.headings ?? 500, stretch: voice.display.axes.wdth ? voice.display.axes.wdth[0] + '%' : '100%', track: voice.track + 'em', cap: voice.cap, w1: +wide(SITE.name).toFixed(3), w2: +Math.max(...two.map(wide)).toFixed(3), broad: +Math.max(1, plain / INTER).toFixed(3) };
  const css = `${face(voice.display)}\n${voice.text.family === voice.display.family ? '' : face(voice.text)}\n${tint(src)}\n${tint(read('world/world.css'))}\n:root{${Object.entries(all).map(([k, v]) => `--${k}:${v}`).join(';')}}${voice.caps ? '\n.name,.roll{text-transform:uppercase}' : ''}\n`.replace(/\n{2,}/g, '\n');
  const missing = [...new Set(SITE.name)].filter(c => c !== ' ' && !(caps(c) in voice.widths));
  return { look, css, tint, two, wide: two.map(t => +(wide(t) + .02).toFixed(3)), long: two.length > 1 && all.w1 > 11.5, voice, missing, letters: JSON.parse(read('voice/letters.json')), colour: k => css.match(new RegExp(`.*--${k}:(#\\w+)`, 's'))?.[1], preload: [...new Set([voice.display.files.latin, voice.text.files.latin])], studio: moods.name === 'studio', painted: existsSync('world/scene.js') };
}
