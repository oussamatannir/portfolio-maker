# Security

Found a security problem, or something in this repository that could expose the private data of people who use it? Please report it privately: **Security** tab > **Report a vulnerability**. Do not open a public issue for it.

Useful to include: which script or file, what you did, and what happened.

## What the scripts do on your computer
- `new-site.mjs`, `look.mjs`, `logos.mjs`, `media.mjs`, `photo.py` and the site's `build.mjs` write only into the site folder you name (`photo.py --cut` writes the file you name, `media.mjs capture` uses a temporary folder). `looks.mjs` builds copies of your site in a temporary folder, deletes them, and writes one picture into the site's `looks/` folder. `voice.py` writes a new folder in `voices/`.
- `test-site.mjs`, `speed.mjs`, `looks.mjs` and `media.mjs share` start a server that only your own computer can reach, and stop it at the end.
- These use the internet: `domain.mjs` (domain registries, DNS), `logos.mjs` (Simple Icons from jsDelivr), `live.mjs` (your own site), `media.mjs capture` and the tests when you give them a web address, and `rembg`, which downloads its model once.
- No script reads passwords or keys, and none publishes or uploads anything. Publishing is done by `wrangler` and `git`, after you agree.

## Before you publish your own site
`gate.mjs` finds common mistakes, not every one. Look through the files yourself, and keep originals and notes in `_private/`.
