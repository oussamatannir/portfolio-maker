# <domain or name of the site>

The portfolio website of <name>: <one sentence about what a visitor finds>.

**<https://domain>**

![First screen of the site](assets/share.jpg)

One page in plain HTML, CSS and JavaScript. No framework, no cookies, no trackers and nothing loaded from other servers.

## What it does
- <the two or three things that are special about this site, as a visitor sees them>
- Works with the keyboard, on small phones, with reduced motion, and as plain text without JavaScript
- Strict security policy; only files on an allow-list are published

## Files
| File | What it holds |
|---|---|
| `content.js` | All texts, links and choices |
| `index.html`, `site.css`, `site.js` | The page, its look and its behaviour |
| `icons.js`, `globe.js` | Logos and drawings, the globe in Contact |
| `build.mjs` | Writes titles, menu, logo, security policy and address files from `content.js` |
| `_headers`, `worker.js`, `wrangler.jsonc` | Hosting: security headers, videos in pieces, settings |
| `.assetsignore` | The list of files that are published |

## Run and change it
    npx wrangler dev        # view it on this computer
    node build.mjs          # after a change in content.js
    npx wrangler deploy     # publish

A changed picture or video needs a new file name, because browsers keep the old one for 30 days.

## Licence
<Code: MIT, see LICENSE. / Not licensed for reuse.> Texts, photo and name belong to <name>.
Typeface: Inter (SIL Open Font License). Product logos: Simple Icons (CC0), trademarks of their owners. Land outline of the globe: Natural Earth (public domain).
