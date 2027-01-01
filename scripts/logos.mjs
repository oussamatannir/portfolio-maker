// node logos.mjs <site folder> "Figma" "Tailwind CSS" "Skill name=simpleicons-slug"
// Adds product logos from Simple Icons (CC0) to icons.js. A skill without a logo there simply keeps a small dot.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const [root, ...names] = process.argv.slice(2), file = path.join(root, 'icons.js'), base = 'https://cdn.jsdelivr.net/npm/simple-icons@latest/';
if (!names.length) { console.error('usage: node logos.mjs <site folder> "Figma" ["Name=slug"]'); process.exit(1); }
const slug = t => t.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').normalize('NFD').replace(/[^a-z0-9]/g, '');
const got = await fetch(base + 'data/simple-icons.json').then(r => r.json()).then(j => j.icons || j);
let js = readFileSync(file, 'utf8');
for (const n of names) {
  const [name, given] = n.split('='), s = given || slug(name), known = got.find(i => (i.slug || slug(i.title)) === s);
  if (js.includes(`  ${JSON.stringify(name)}: ['#`)) { console.log(name, 'is already there'); continue; }
  const svg = known && await fetch(`${base}icons/${s}.svg`).then(r => r.ok ? r.text() : ''), d = svg && svg.match(/ d="([^"]+)"/)?.[1];
  if (!/^[0-9a-f]{6}$/i.test(known?.hex) || !d || !/^[\dMmLlHhVvCcSsQqTtAaZzEe.,\s+-]+$/.test(d)) { console.log(name, 'has no logo in Simple Icons'); continue; }
  // Very light brand colours vanish on a white tile, so those are drawn in the ink colour of the site
  const [r, g, b] = [0, 2, 4].map(i => parseInt(known.hex.substr(i, 2), 16)), light = .2126 * r + .7152 * g + .0722 * b > 190;
  js = js.replace('const LOGO = {\n', () => `const LOGO = {\n  ${JSON.stringify(name)}: ['${light ? '#13212E' : '#' + known.hex}', '${d}'],\n`); console.log('added', name);
}
writeFileSync(file, js);
