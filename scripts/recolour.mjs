// node recolour.mjs <site folder> <#colour>
// Moves the whole colour family of the site to another colour. Lightness is never changed, so text stays as readable as before.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
const [root, want] = process.argv.slice(2);
if (!/^#[0-9a-f]{6}$/i.test(want || '')) { console.error('usage: node recolour.mjs <site folder> <#rrggbb>'); process.exit(1); }
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
function lch([r, g, b]) {
  [r, g, b] = [r, g, b].map(lin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
}
function rgb(L, C, H) {
  const A = C * Math.cos(H * Math.PI / 180), B = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(gam);
}
const hex = h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)), css = path.join(root, 'site.css');
const [, C0, H0] = lch(hex(readFileSync(css, 'utf8').match(/--mist:#([0-9a-f]{6})/i)[1])), [, C1, H1] = lch(hex(want.slice(1)));
const k = Math.min(2.4, Math.max(.3, C1 / C0)), far = h => Math.abs(((h - H0) % 360 + 540) % 360 - 180);
const move = c => {
  const [L, C, H] = lch(c); if (C < .0015 || far(H) > 55) return c;   // greys and the warm city lights stay
  const to = ((H1 % 360) + 360) % 360, calm = L < .6 && to > 20 && to < 130 ? .5 : 1;   // dark yellow and orange look muddy, so those stay closer to grey
  for (let q = C * k * calm; ; q *= .94) { const o = rgb(L, q, H + H1 - H0); if (q < .002 || o.every(v => v > -.6 && v < 255.6)) return o.map(v => Math.min(255, Math.max(0, Math.round(v)))); }
};
let n = 0;
for (const f of ['site.css', 'site.js', 'globe.js', 'build.mjs', 'index.html', '404.html', 'content.js']) {
  const p = path.join(root, f); if (!existsSync(p)) continue; const was = readFileSync(p, 'utf8');
  // Product logos keep their own colours (icons.js is not touched, and the Gmail logo is skipped)
  const now = was.split('\n').map(line => /const GMAIL/.test(line) ? line : line
    .replace(/(#|%23)([0-9a-f]{6})([0-9a-f]{2})?\b/gi, (all, a, h, o = '') => { const c = move(hex(h)), t = c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); return t === h.toUpperCase() ? all : (n++, a + t + o); })
    .replace(/(rgba?\()(\d+),\s*(\d+),\s*(\d+)/g, (all, a, r, g, b) => { n++; return a + move([+r, +g, +b]).join(','); })).join('\n');
  if (now !== was) writeFileSync(p, now);
}
console.log(`Recoloured ${n} places to the family of ${want}. Run build.mjs in the site next, and media.mjs share again if the pictures exist.`);
