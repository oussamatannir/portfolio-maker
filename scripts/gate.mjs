// node gate.mjs <repo folder> [private-words.txt]
// Before any upload: looks for private things in every file, file name and commit message, in the WHOLE history. Found values are masked.
// private-words.txt: one word per line (phone, home address, employer, student number...). Keep that file outside the repo.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
const [repo, list] = process.argv.slice(2); if (!repo || !existsSync(path.join(repo, '.git'))) { console.error('usage: node gate.mjs <repo folder> [private-words.txt]   (the folder needs its own .git)'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { maxBuffer: 1 << 30 }), mask = s => s.slice(0, 3) + '*'.repeat(Math.max(3, Math.min(12, s.length - 3)));
let fail = 0; const no = m => { fail++; console.log('FAIL ', m); }, look = m => console.log('LOOK ', m);
const PAT = {
  'key or password': /-----BEGIN [A-Z ]*PRIVATE KEY|\b(?:gh[pousr]_|github_pat_|sk-|re_|AKIA|xox[bp]-|AIza)[\w-]{12,}|(?:passw(?:or)?d|secret|api[_-]?key|token)["']?\s*[:=]\s*["'][^"'\s]{6,}/gi,
  'folder of this computer': /[a-z]:[\\/]+users[\\/]+[\w.-]+|\/c\/users\/[\w.-]+|\/(?:home|Users)\/[a-z][\w.-]+/gi
}, SOFT = { email: /[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi, phone: /(?<![\w.])\+\d{1,3}[ -]?\(?\d{1,4}\)?(?:[ -]?\d{2,4}){2,3}(?![\w.])/g };
const words = list ? readFileSync(list, 'utf8').split(/\r?\n/).map(w => w.trim()).filter(w => w.length > 2) : [];
const objects = git('rev-list', '--all', '--objects').toString().trim().split('\n').filter(l => l.includes(' ')).map(l => [l.slice(0, 40), l.slice(41)]), found = new Map();
const raw = spawnSync('git', ['-C', repo, 'cat-file', '--batch'], { input: objects.map(o => o[0]).join('\n') + '\n', maxBuffer: 1 << 30 }).stdout; let at = 0;
for (const [, name] of objects) {
  const nl = raw.indexOf(10, at), [, kind, size] = raw.subarray(at, nl).toString().split(' '), b = raw.subarray(nl + 1, nl + 1 + +size); at = nl + 2 + +size; if (kind !== 'blob') continue;
  const ext = path.extname(name).toLowerCase(), media = /^\.(jpe?g|png|gif|webp|mp4|webm|woff2?|pdf|zip)$/.test(ext), text = b.toString(media ? 'latin1' : 'utf8');
  const add = (kind, v) => { const k = kind + '|' + v; found.set(k, (found.get(k) || new Set()).add(name)); };
  if (!media) for (const [k, re] of Object.entries({ ...PAT, ...SOFT })) for (const m of text.matchAll(re)) add(k, m[0]);
  const low = text.toLowerCase(); for (const w of words) if (low.includes(w.toLowerCase())) add('private word', w);
  // Photos and videos can carry the place, the device and the owner
  if (/^\.jpe?g$/.test(ext) && /Exif\0\0|http:\/\/ns\.adobe\.com/.test(text.slice(0, 65536)) || ext === '.png' && /tEXt|iTXt|eXIf/.test(text) || ext === '.webp' && /EXIF|XMP /.test(text.slice(0, 64) + text.slice(-65536)) && /RIFF/.test(text.slice(0, 4)) && /VP8X/.test(text.slice(0, 20)) && (b[20] & 12) || ext === '.mp4' && /©xyz|com\.apple\.quicktime|\xa9xyz/.test(text)) add('hidden details in a picture or video', path.basename(name));
  if (/^\.env|\.pem$|id_rsa|credentials/i.test(path.basename(name))) add('file that must never be uploaded', name);
}
// The history also shows every commit message and every file name
const said = git('log', '--all', '--format=%B').toString(), names = objects.map(o => o[1]).join('\n'), note = (k, v, w) => found.set(k + '|' + v, (found.get(k + '|' + v) || new Set()).add(w));
for (const [where, t] of [['commit messages', said], ['file names', names]]) {
  for (const [k, re] of Object.entries({ ...PAT, ...SOFT })) for (const m of t.matchAll(re)) note(k, m[0], where);
  for (const w of words) if (t.toLowerCase().includes(w.toLowerCase())) note('private word', w, where);
}
for (const [k, where] of found) { const [kind, v] = k.split('|'), files = [...where].slice(0, 3).join(', '); kind in SOFT ? look(`${kind} ${v} in ${files}: meant to be public?`) : no(`${kind} ${/hidden|never/.test(kind) ? v : mask(v)} in ${files}`); }
for (const who of new Set(git('log', '--all', '--format=%an <%ae>%n%cn <%ce>').toString().trim().split('\n'))) /@users\.noreply\.github\.com>$/.test(who) ? console.log('OK    commits by', who) : no(`commits carry a real email: ${mask(who.split('<')[1])}. Use the GitHub noreply address`);
const gl = spawnSync('gitleaks', ['git', repo, '--redact', '--no-banner', '--log-opts=--all']); gl.error ? look('gitleaks is not installed: a second search for keys was skipped') : gl.status === 0 ? console.log('OK    gitleaks found no keys') : no('gitleaks found something: run "gitleaks git ' + repo + ' --redact -v"');
if (git('status', '--porcelain').length) look('there are changes that are not committed, so they were not checked');
console.log(objects.length, 'objects in', git('rev-list', '--all', '--count').toString().trim(), 'commits checked.', fail ? fail + ' FAIL: do not upload' : 'No FAIL. Judge the LOOK lines yourself.'); process.exit(fail ? 1 : 0);
