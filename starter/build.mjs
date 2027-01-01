// Writes everything that depends on content.js: the look (app.css, app.js), page title and link preview, menu, logo, icon, plain version for
// readers without JavaScript, security policy, robots, sitemap, security.txt and the Cloudflare settings.
// node build.mjs          after every change of content.js
// node build.mjs --ship   the same, and stops when example texts are left (runs before every deploy, not for the preview with wrangler dev)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { makeLook } from './look.mjs';

process.chdir(import.meta.dirname);
const ship = process.argv.includes('--ship') && process.env.WRANGLER_COMMAND !== 'dev', read = f => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const stop = m => { console.error('STOP: ' + m); process.exit(1); };
const write = (f, t) => { if (!existsSync(f) || read(f) !== t) { writeFileSync(f, t); console.log('wrote', f); } };
const { SITE, PROJECTS, ABOUT, CONTACT } = vm.runInNewContext(read('content.js') + ';({SITE,PROJECTS,ABOUT,CONTACT})');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const site = SITE.domain ? `https://${SITE.domain}` : (SITE.testAddress || '').replace(/\/$/, '');
if (/[/:]|^www\./.test(SITE.domain)) stop('domain is the bare name, like mirafennwick.dev');

// ---- content is text, never code: a pasted description or a copied link must not be able to change the page
(function look(v, where) {
  if (typeof v === 'string' && /[<\u0000-\u0008]/.test(v)) stop(`${where}: "<" is not allowed in texts (${v.slice(0, 40)})`);
  if (v && typeof v === 'object') for (const k of Object.keys(v)) if (k !== 'mark') look(v[k], `${where}.${k}`);
})({ SITE, PROJECTS, ABOUT, CONTACT }, 'content.js');
for (const u of [...PROJECTS.map(p => p.href).filter(Boolean), ...CONTACT.links.map(l => l[1])]) if (!/^https?:\/\/[^\s"'<>]+$/.test(u)) stop(`links start with https:// and have no spaces or quotes: ${u}`);
for (const [n] of CONTACT.links) if (/"/.test(n)) stop(`no quotes in the name of a link: ${n}`);
for (const p of PROJECTS) if (!/^[\w-]+$/.test(p.id) || (p.tint && !/^#[0-9a-f]{3,8}$/i.test(p.tint))) stop(`${p.name}: id has letters, digits and "-" only, tint is a colour like #A9C0D3`);
if (!/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(CONTACT.email)) stop('CONTACT.email is not an email address');
if (SITE.domain && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(SITE.domain) || SITE.testAddress && !/^https:\/\/[\w.-]+\/?$/.test(SITE.testAddress)) stop('domain or testAddress is not an address');
if (SITE.mark && (/<\/?(script|style|foreignObject|image|use|a)\b|\son\w+\s*=|href|url\(\s*["']?(?!#)/i.test(SITE.mark.svg) || !/^[\d\s.-]+$/.test(SITE.mark.viewBox))) stop('SITE.mark holds drawing shapes only, and viewBox four numbers');

// ---- the look: place, light, colour and lettering become one stylesheet and one script
const made0 = makeLook(SITE, stop), { look, tint, two, long, wide } = made0, globe = look.ending === 'globe' && SITE.place;
write('app.css', made0.css);
const paint = f => `\n/* ---- ${f} ---- */\n${/icons|content/.test(f) ? read(f) : tint(read(f))}`;
write('app.js', `/* Put together by build.mjs. Change the sources, not this file. */\n${['content.js', 'icons.js', globe && 'globe.js'].filter(Boolean).map(paint).join('')}\nSITE.look = ${JSON.stringify(look)}; SITE.two = ${JSON.stringify(two)}; SITE.long = ${long}; SITE.wide = ${JSON.stringify(wide)};\n${[made0.painted && 'world/scene.js', 'world/world.js', 'site.js'].filter(Boolean).map(paint).join('')}`);

// ---- the logo: the initials set close together, or a drawing of its own
function logo() {
  if (SITE.mark) return SITE.mark;
  const all = made0.letters; let x = 0, top = 0, low = 100, svg = '';
  for (const c of SITE.initials) {
    if (!all[c]) stop(`no letter "${c}" for the logo: draw one and put it in SITE.mark { viewBox, svg }`);
    const [w, y0, y1, d] = all[c]; svg += `<path transform="translate(${+x.toFixed(1)} 0)" d="${d}"/>`; x += w + 7; top = Math.min(top, y0); low = Math.max(low, y1);
  }
  return { viewBox: `0 ${top} ${+(x - 7).toFixed(1)} ${+(low - top).toFixed(1)}`, svg };
}
const mark = logo(), draw = (cls, extra = '') => `<svg class="${cls}" viewBox="${mark.viewBox}" aria-hidden="true"${extra}>${mark.svg}</svg>`;

// ---- pages
const W = { projects: 'Projects', about: 'About', contact: 'Contact', skills: 'Skills', experience: 'Experience', education: 'Education', ...SITE.words };
const title = `${SITE.name} | ${SITE.roles[0]}`, about = `${SITE.name}, ${SITE.roles.join(', ')}. ${SITE.line}`;
const share = existsSync('assets/share.jpg'), rows = a => `<ul>${a.map(r => `<li>${r.filter(Boolean).join(', ')}</li>`).join('')}</ul>`;
const opening = made0.studio && SITE.effects?.opening !== false;
const made = {
  title: `<title>Page not found | ${esc(SITE.name)}</title>`,
  mark: draw('mark'),
  head: [`<title>${esc(title)}</title>`, `<meta name="description" content="${esc(about)}">`,
    site && `<link rel="canonical" href="${site}/">`, '<meta property="og:type" content="website">', site && `<meta property="og:url" content="${site}/">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`, `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(SITE.line)}">`,
    site && share && `<meta property="og:image" content="${site}/assets/share.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(SITE.name + ', ' + SITE.roles.join(', '))}">\n<meta name="twitter:card" content="summary_large_image">`,
    ...made0.preload.map(f => `<link rel="preload" href="assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`), `<meta name="theme-color" content="${made0.colour('bar')}">`,
    SITE.photo && `<link rel="preload" as="image" href="assets/me.webp" imagesrcset="assets/me-small.webp ${SITE.photo.small || 520}w, assets/me.webp ${SITE.photo.size[0]}w" imagesizes="(max-width:760px) 96vw, 72svh" fetchpriority="high">`
  ].filter(Boolean).join('\n'),
  opening: !opening ? '' : tint( `<script>/* The opening plays once per visit, at the top of the page only, and never with reduced motion */
try{if(!sessionStorage.intro&&/^(#(top)?)?$/.test(location.hash)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('opening')}catch(e){}</script>
<style>html.opening{background:#0c151d}</style>`),
  brand: `<a class="brand" href="#top" aria-label="${esc(SITE.name)}, home">${draw('mark')}</a>`,
  menu: [PROJECTS.length && 'projects', 'about', 'contact'].filter(Boolean).map(k => `<a href="#${k}">${W[k]}</a>`).join('\n    '),
  intro: !opening ? '' : tint(`<div class="intro" aria-hidden="true"><i class="dark"></i><i class="bloom"></i><div class="ot">
  <svg class="metal" viewBox="${mark.viewBox}"><defs><linearGradient id="g" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#C6D5E1"/><stop offset=".62" stop-color="#F4F8FB"/><stop offset="1" stop-color="#7F9BB2"/></linearGradient></defs><g fill="url(#g)">${mark.svg}</g></svg>
  <svg class="inked" viewBox="${mark.viewBox}">${mark.svg}</svg></div></div>`),
  // The whole text once more, for readers without JavaScript and for search engines that do not run it
  plain: `<noscript><div class="nojs"><h1>${SITE.name}</h1><p>${SITE.roles.join(' | ')}</p><p>${SITE.line}</p>
${PROJECTS.length ? `<h2>${W.projects}</h2><ul>${PROJECTS.map(p => `<li>${p.href ? `<a href="${p.href}">${p.name}</a>` : p.name}: ${p.type}${p.note ? '. ' + p.note : ''}</li>`).join('')}</ul>` : ''}
<h2>${W.about}</h2>${(ABOUT.profile || []).map(p => typeof p === 'string' ? `<p>${p}</p>` : `<p><b>${p[0]}.</b> ${p[1]}</p>`).join('')}
${['skills', 'experience', 'education'].filter(k => ABOUT[k]?.length).map(k => `<h2>${W[k]}</h2>${rows(ABOUT[k])}`).join('\n')}
<h2>${W.contact}</h2><p><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p><p>${CONTACT.links.map(([n, u]) => `<a href="${u}">${n}</a>`).join(' ')}</p></div></noscript>`
};
const fill = f => read(f).replace(/<!-- made:(\w+) -->[\s\S]*?<!-- \/made:\1 -->/g, (_, k) => `<!-- made:${k} -->${made[k]}<!-- /made:${k} -->`).replace(/<html lang="[^"]*"/, `<html lang="${SITE.lang}"`);
const html = fill('index.html'); write('index.html', html); write('404.html', fill('404.html'));

// ---- icon in the browser tab
const [vx, vy, vw, vh] = mark.viewBox.split(' ').map(Number), k = Math.min(48 / vw, 34 / vh);
write('icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${made0.colour('icon') || made0.colour('mist')}"/><g transform="translate(${(32 - (vx + vw / 2) * k).toFixed(2)} ${(32 - (vy + vh / 2) * k).toFixed(2)}) scale(${k.toFixed(4)})" fill="${made0.colour('icon-ink') || made0.colour('ink')}">${mark.svg}</g></svg>\n`);

// ---- security policy: allows exactly the inline code of index.html and nothing else
const hash = tag => [...html.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map(m => ` 'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join('');
write('_headers', read('_headers').replace(/script-src [^;]*/, `script-src 'self'${hash('script')}`).replace(/style-src [^;]*/, `style-src 'self'${hash('style')}`));
if (/\sstyle="/.test(html + read('app.js').replace(/^\s*\/\/.*$/gm, ''))) stop('style="" is blocked by the security policy: use a class, or data-css in site.js');

// ---- address files
write('robots.txt', `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
if (site) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc></url>\n</urlset>\n`);
const safe = '.well-known/security.txt', head = `Contact: mailto:${CONTACT.email}\n`, tail = `Preferred-Languages: en\n${site ? `Canonical: ${site}/${safe}\n` : ''}`;
const old = existsSync(safe) ? read(safe) : '', until = Date.parse(old.match(/Expires: (.*)/)?.[1] || 0);
if (!old.startsWith(head) || !old.endsWith(tail) || until - Date.now() < 60 * 864e5) { mkdirSync('.well-known', { recursive: true }); write(safe, `${head}Expires: ${new Date(Date.now() + 360 * 864e5).toISOString().slice(0, 10)}T00:00:00.000Z\n${tail}`); }

// ---- Cloudflare settings
const id = (SITE.domain || SITE.name).normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio';
const w = existsSync('wrangler.jsonc') ? JSON.parse(read('wrangler.jsonc')) : { name: id, main: 'worker.js', compatibility_date: new Date().toISOString().slice(0, 10), build: { command: 'node build.mjs --ship' }, assets: { directory: '.', binding: 'ASSETS', not_found_handling: '404-page', run_worker_first: ['/assets/clips/*.mp4'] } };
if (SITE.domain) w.routes = [{ pattern: SITE.domain, custom_domain: true }]; else delete w.routes;
w.workers_dev = !SITE.domain; w.preview_urls = false;   // with a domain, the free test address is switched off
write('wrangler.jsonc', JSON.stringify(w, null, 2) + '\n');

// ---- what is still missing
const text = read('content.js').replace(/\/\/ .*$/gm, ''), left = [];
if (/Example (?:text|degree|university)|\bexample\.com|\.example\b|\/example\b|(?:First|Second) project\b/.test(text)) left.push('example texts or addresses are left in content.js');
for (const p of PROJECTS) for (const f of { clip: [`${p.id}.mp4`, `${p.id}-poster.webp`], still: [`${p.id}-poster.webp`] }[p.media] || []) if (!existsSync('assets/clips/' + f)) left.push(`${p.name}: assets/clips/${f} is missing`);
for (const p of PROJECTS) if (p.media && !p.alt) left.push(`${p.name}: "alt" is missing (what its picture shows, for people who cannot see it)`);
if (SITE.photo) for (const f of ['me.webp', 'me-small.webp', 'shade.webp']) if (!existsSync('assets/' + f)) left.push(`photo: assets/${f} is missing (photo.py makes it)`);
if (made0.missing.length) left.push(`the typeface has no ${made0.missing.join(' ')}: choose another voice (look.mjs)`);
if (look.ending === 'globe' && !SITE.place) left.push("look.ending is 'globe' but there is no place: add one, or use 'night' or 'plain'");
if (!share) left.push('assets/share.jpg is missing (media.mjs share)');
left.forEach(l => console.log('TO DO:', l));
if (ship && left.length) stop('not ready to publish');
console.log(left.length ? 'Built, with things left to do.' : 'Built, nothing missing.');
