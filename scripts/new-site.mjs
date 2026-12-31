// node new-site.mjs <folder> [--name "Mira Fennwick"] [--colour "#D9B8A0"]
// Copies the starter into a new folder, colours it and builds it. Never writes into a folder that already has files.
import { cpSync, existsSync, readdirSync, renameSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const [folder] = process.argv.slice(2), arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : ''; };
if (!folder || folder.startsWith('--')) { console.error('usage: node new-site.mjs <folder> [--name "Mira Fennwick"] [--colour "#D9B8A0"]'); process.exit(1); }
const to = path.resolve(folder), here = import.meta.dirname, run = (f, ...a) => execFileSync(process.execPath, [f, ...a], { stdio: 'inherit' });
if (existsSync(to) && readdirSync(to).length) { console.error('STOP: ' + to + ' is not empty'); process.exit(1); }
cpSync(path.join(here, '../starter'), to, { recursive: true });
renameSync(path.join(to, 'gitignore'), path.join(to, '.gitignore'));
mkdirSync(path.join(to, 'assets/clips'), { recursive: true });
const name = arg('name');
if (name) {
  const f = path.join(to, 'content.js'), words = name.trim().split(/\s+/), initials = (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase();
  writeFileSync(f, readFileSync(f, 'utf8').replace("name: 'Mira Fennwick'", () => 'name: ' + JSON.stringify(name)).replace("initials: 'MF'", () => 'initials: ' + JSON.stringify(initials)));
}
if (arg('colour')) run(path.join(here, 'recolour.mjs'), to, arg('colour'));
run(path.join(to, 'build.mjs'));
console.log('New site:', to);
