// node new-site.mjs <folder> --name "Mira Fennwick" [--world sunlit] [--voice elegant] [--light evening] [--colour "#C4623F"] [--show prints] [--ending night] [--detail arch] [--seed 2] [--motion calm]
// Copies the starter into a new folder with the chosen look and builds it. Never writes into a folder that already has files.
// Without choices, place, lettering and palette are picked from the name, so nobody starts from the same site.
import { cpSync, existsSync, readdirSync, renameSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { setLook, readArgs, options } from './look.mjs';
const [folder] = process.argv.slice(2), arg = readArgs(process.argv);
if (!folder || folder.startsWith('--')) { console.error(readFileSync(import.meta.filename, 'utf8').split('\n')[0].replace('// ', 'usage: ')); process.exit(1); }
const to = path.resolve(folder), here = import.meta.dirname;
if (existsSync(to) && readdirSync(to).length) { console.error('STOP: ' + to + ' is not empty'); process.exit(1); }
cpSync(path.join(here, '../starter'), to, { recursive: true });
renameSync(path.join(to, 'gitignore'), path.join(to, '.gitignore'));
mkdirSync(path.join(to, 'assets/clips'), { recursive: true });
if (arg.name) {
  const f = path.join(to, 'content.js'), words = arg.name.trim().split(/\s+/), initials = (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase();
  writeFileSync(f, readFileSync(f, 'utf8').replace("name: 'Mira Fennwick'", () => 'name: ' + JSON.stringify(arg.name)).replace("initials: 'MF'", () => 'initials: ' + JSON.stringify(initials)));
}
const all = options(), n = [...(arg.name || 'Mira Fennwick')].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7), from = (list, k) => list[Math.floor(n / 7 ** k) % list.length];
const world = arg.world || from(Object.keys(all.worlds).filter(w => w !== 'studio'), 0);
setLook(to, { voice: from(Object.keys(all.voices), 1), light: all.worlds[world] && from(Object.keys(all.worlds[world].lights), 2), show: from(['prints', 'cards'], 3), ending: 'night', ...arg, world });
console.log('New site:', to);
