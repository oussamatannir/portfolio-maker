// node domain.mjs check mirafennwick.dev mirafennwick.com     is each name free? (asks the official registries, nothing is reserved)
// node domain.mjs ideas "Mira Fennwick"                     common forms of the name, checked
// node domain.mjs records mirafennwick.dev                  the DNS records of a domain that is already owned: save them before changing anything
import { Resolver } from 'node:dns/promises';
const [what, ...rest] = process.argv.slice(2);
if (!what || !rest.length) { console.error('usage: node domain.mjs check <name.tld>... | ideas "First Last" | records <name.tld>'); process.exit(1); }
const get = (u, ms = 12000) => fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(ms), headers: { accept: 'application/rdap+json, application/json' } });
async function check(names) {
  const boot = await get('https://data.iana.org/rdap/dns.json').then(r => r.json()).catch(() => ({ services: [] }));
  await Promise.all(names.map(async n => {
    const tld = n.split('.').at(-1), base = boot.services.find(([t]) => t.includes(tld))?.[1].find(u => u.startsWith('https'));
    if (!base) return console.log(`UNKNOWN  ${n}  (.${tld} has no public register lookup: search it at a registrar)`);
    try {
      const r = await get(`${base.replace(/\/?$/, '/')}domain/${n}`);
      if (r.status === 404) return console.log(`FREE     ${n}`);
      if (!r.ok) return console.log(`UNKNOWN  ${n}  (the registry answered ${r.status})`);
      const d = await r.json(), day = k => d.events?.find(e => e.eventAction === k)?.eventDate?.slice(0, 10), by = d.entities?.find(e => e.roles?.includes('registrar'))?.vcardArray?.[1]?.find(v => v[0] === 'fn')?.[3];
      console.log(`TAKEN    ${n}  since ${day('registration') || '?'}, until ${day('expiration') || '?'}, at ${by || '?'}`);
    } catch (e) { console.log(`UNKNOWN  ${n}  (${e.name})`); }
  }));
}
if (what === 'check') await check(rest.map(n => n.toLowerCase()));
if (what === 'ideas') {
  const w = rest.join(' ').normalize('NFD').toLowerCase().replace(/[^a-z\s-]/g, '').split(/[\s-]+/).filter(Boolean), full = w[0] + (w.length > 1 ? w.at(-1) : '');
  await check([...new Set([full + '.com', full + '.dev', full + '.me', full + '.net', w[0][0] + (w.at(-1)) + '.com', w[0][0] + w.at(-1) + '.dev', w[0] + '-' + w.at(-1) + '.com'])]);
}
if (what === 'records') {
  const n = rest[0], r = new Resolver(); r.setServers(['1.1.1.1', '8.8.8.8']);
  const ask = async (name, type) => { try { return [name, type, await r.resolve(name, type)]; } catch { return null; } };
  const all = await Promise.all([...['NS', 'A', 'AAAA', 'MX', 'TXT', 'CAA'].map(t => ask(n, t)), ask('www.' + n, 'CNAME'), ask('www.' + n, 'A'), ask('_dmarc.' + n, 'TXT'), ...['google', 'default', 'selector1', 'selector2', 'resend', 'k1', 's1', 's2'].map(s => ask(`${s}._domainkey.${n}`, 'TXT'))]);
  for (const x of all.filter(Boolean)) for (const v of x[2]) console.log(`${x[1].padEnd(5)} ${x[0]}  ${typeof v === 'string' ? v : Array.isArray(v) ? v.join('') : JSON.stringify(v)}`);
  console.log('Names cannot be listed from outside, so compare this with the full list at the current provider. MX, SPF, DKIM and DMARC belong to email: never drop them.');
}
