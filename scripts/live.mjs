// node live.mjs <https address> <site folder>
// What is really public: is it exactly our files, is everything else hidden, are the protections on, do the clips play on iPhones?
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
const [address, root] = process.argv.slice(2); if (!root) { console.error('usage: node live.mjs <https address> <site folder>'); process.exit(1); }
const U = address.replace(/\/$/, ''); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('PROBLEM', m); } };
// Hosts may add scripts for real browsers only, so ask the way a phone does
const phone = { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', accept: 'text/html,application/xhtml+xml,*/*', 'accept-encoding': 'identity' };
const get = (p, o = {}) => fetch(U + p, { redirect: 'manual', ...o, headers: { ...phone, ...o.headers } }), file = f => readFileSync(path.join(root, f));
const all = readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(root, path.join(e.parentPath, e.name)).replaceAll('\\', '/')).filter(f => !/^(\.git|\.wrangler|node_modules)\//.test(f));
const kept = file('.assetsignore').toString().split(/\r?\n/).filter(l => /^\/[^*]/.test(l)).map(l => l.slice(1));   // files named there are held back on purpose
const open = f => !kept.some(k => f === k || f.startsWith(k + '/')) && /^(index\.html|404\.html|site\.css|content\.js|icons\.js|globe\.js|site\.js|icon\.svg|robots\.txt|sitemap\.xml|\.well-known\/|assets\/)/.test(f), pub = all.filter(open), hidden = all.filter(f => !open(f));
await Promise.all(pub.filter(f => !f.endsWith('.mp4')).map(async f => {
  const p = f === 'index.html' ? '/' : f === '404.html' ? '/404' : '/' + f, r = await get(p), b = Buffer.from(await r.arrayBuffer()), h = r.headers, csp = h.get('content-security-policy') || '';
  ok(r.status === 200, `${p} answers ${r.status}`); ok(b.equals(file(f)), `${p} is not identical to our file: something was added or it is an old version`);
  ok(/frame-ancestors 'none'/.test(csp) && !/unsafe/.test(csp), p + ' has no strict security policy'); ok(/max-age=\d{7,}/.test(h.get('strict-transport-security') || ''), p + ' does not insist on https'); ok(h.get('x-content-type-options') === 'nosniff' && h.get('referrer-policy') && h.get('permissions-policy'), p + ' misses a protection header'); ok(!h.get('set-cookie'), p + ' sets a cookie');
}));
for (const f of [...hidden, '.git/config', '.git/HEAD', '.env', 'package.json', 'nothing/here']) { const r = await get('/' + f); ok(r.status === 404, `/${f} should be hidden but answers ${r.status}`); await r.body?.cancel(); }
for (const f of pub.filter(f => f.endsWith('.mp4'))) {
  const b = file(f), r = await get('/' + f, { headers: { range: 'bytes=1000-1999' } }), g = Buffer.from(await r.arrayBuffer()); ok(r.status === 206 && r.headers.get('content-range') === `bytes 1000-1999/${b.length}` && g.equals(b.subarray(1000, 2000)), `/${f} is not sent in pieces, iPhones may refuse it`);
  const w = await get('/' + f); ok(w.status === 200 && Buffer.from(await w.arrayBuffer()).equals(b), `/${f} differs from our file`);
}
const plain = await fetch(U.replace('https:', 'http:') + '/', { redirect: 'manual' }).catch(() => ({ status: 0 })); ok(plain.status !== 200, 'plain http shows the site instead of forwarding to https');
if (!/workers\.dev|pages\.dev/.test(U)) { const w = await fetch(U.replace('https://', 'https://www.') + '/', { redirect: 'manual' }).catch(() => null); console.log('www:', w ? `${w.status} ${w.headers.get('location') || ''}` : 'does not open (missing, or this connection still remembers the old answer)'); }
const html = file('index.html').toString(), og = html.match(/og:image" content="([^"]+)/)?.[1]; if (og) { const r = await fetch(og, { headers: { 'user-agent': 'WhatsApp/2.23' } }); ok(r.ok && /image/.test(r.headers.get('content-type')), 'the picture for link previews does not open'); }
console.log(pub.length, 'public files,', hidden.length, 'hidden files,', n, 'checks,', bad, 'problems'); process.exit(bad ? 1 : 0);
