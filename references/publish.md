# Publishing

Publishing makes the content public, and copies may stay. Get a clear yes that names the address, after the person has seen the final version.

## Which host
Default: **Cloudflare Workers with static files** (free plan): custom domain, security headers, and commercial sites are allowed. Some free plans elsewhere (Vercel Hobby, for example) are for non-commercial use only, which a site that offers paid work is not. Check current terms and limits before recommending. GitHub Pages also works, but ignores `_headers` and `worker.js`.

## Before
1. `node build.mjs` reports nothing missing; the tests and the speed check pass; the person saw it on their phone.
2. Commit (see github.md for the first commit) and run `gate.mjs`. Fix every FAIL, judge every LOOK.

## Deploy
The person needs a Cloudflare account. In the site folder:
```bash
npx wrangler login --scopes account:read user:read workers_scripts:write workers_routes:write zone:read
npx wrangler deploy
npx wrangler logout
```
`login` opens the browser; the person signs in and allows it. The scopes keep the permission small. `deploy` runs `build.mjs --ship` first and stops if something is missing. After a change of `domain`, run `node build.mjs` yourself before `deploy`, because wrangler reads its settings before it runs the build. `logout` removes the access from the computer.

A tool installed from inside a desktop app may be invisible in the person's own terminal; then start the sign-in from here.

**No domain:** put the printed address into `testAddress`, build, `media.mjs share`, and deploy again, so that link previews point to it.

## Connect the domain
1. Save the existing records again (`domain.mjs records`, plus the full list at the provider).
2. Set `domain` in `content.js`, `node build.mjs`, deploy. Wrangler connects the domain and the certificate is created.
3. `www`: add a proxied record (type AAAA, name `www`, content `100::`) and a redirect rule from `www.<domain>/*` to `https://<domain>/$1` with status 301.
4. SSL/TLS settings: Always Use HTTPS on, minimum TLS 1.2.
5. **Turn off Web Analytics and Email Address Obfuscation** for the domain unless they are wanted. Both add a script to the page. Analytics can switch itself on when a domain is connected, and only real browsers receive it, so simple checks miss it.
6. `_headers` tells browsers to always use https for this address, for two years. Add `; includeSubDomains` only if the person is sure that every subdomain, now and later, uses https too.

## Prove it
`node $SKILL/scripts/live.mjs https://<domain> "<site>"` compares the public files with the local ones and checks that private files are hidden, the headers, clips in pieces, `www` and the preview picture. Then:
- `test-site.mjs "<site>" --address https://<domain>`, and once more with `--safari`.
- Send the address to yourself in a messenger and look at the preview.
- The person opens it on their phone using mobile data.

**"It does not open for me"** right after connecting: their network may remember the old "does not exist" for about 30 minutes. If it opens on mobile data, the site is fine and only that network has to catch up. Do not open a new address before its record exists, because that starts the wait.

## Changing and undoing
- Change: edit, build, test, commit, deploy, `live.mjs`.
- Undo: `npx wrangler rollback`.
- Offline: Cloudflare > Workers & Pages > the site > Domains > remove the domain. Email keeps working.

## Keep in the calendar
The domain renewal, `security.txt` (it carries an expiry date: build and deploy at least once a year), and a look at the texts every few months.
