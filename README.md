# portfolio-maker

A skill for Claude Code that builds a personal portfolio website with you and puts it online. It collects what you already have, helps you choose between a version with your photo and one without, checks whether a domain is free and guides you through buying it, builds and tests the site, publishes it, and documents it in its own GitHub repository.

![The four parts of a site on a computer: first screen, projects, about, contact](docs/computer.jpg)

![The same site on a phone](docs/phone.jpg)

*Mira Fennwick and her projects are invented. The colour, texts, pictures and logo change with the person.*

The workflow and the design come from building [oussamatannir.dev](https://oussamatannir.dev), which shows the version with a photo.

## What happens

| Step | What the skill does | What you do |
|---|---|---|
| 1. Collect | Reads your CV, GitHub and project folders, asks only for what is missing | Confirm the facts, say what must stay private |
| 2. Domain | Checks whether names are free, compares prices, guides the purchase, or saves the records of a domain you own | Choose, sign in and pay |
| 3. Photo | Recommends with or without, prepares the cut-out and light without changing the person | Choose |
| 4. Build | Creates the site, records your projects, shows two first screens | Pick one |
| 5. Improve | Works through your comments on the real page | Say what you like and do not like |
| 6. Test | Uses the site like a visitor on many screen sizes, in Chrome and Safari's engine, and measures speed | Open it on your phone |
| 7. Publish | Searches for private data, puts the site online, connects the domain, checks what is really public | Say yes, sign in to the host |
| 8. Document | Writes a README and a private owner's guide, uploads to a private GitHub repository | Decide whether it should be public |

## The site you get

- One page: first screen, projects on laptop screens, about, and contact with a globe that shows real daylight and your city
- Plain HTML, CSS and JavaScript. All texts are in one file, `content.js`
- No cookies, no trackers, nothing loaded from other servers
- Works with a keyboard, with reduced motion, and as plain text without JavaScript
- A strict security policy, and only files on an allow-list are published

## Install

Clone it into the folder where Claude Code looks for your skills:

    git clone https://github.com/oussamatannir/portfolio-maker.git ~/.claude/skills/portfolio-maker

Start a new session and say "make me a portfolio" or type `/portfolio-maker`.

What the scripts need. The skill checks this at the start:

| Tool | Needed for |
|---|---|
| Node.js 22 or newer | Everything |
| Playwright (`npm install -g playwright`) and Chrome or Edge | Tests and recording projects |
| Playwright's WebKit (`npx playwright install webkit`) | The Safari test |
| ffmpeg | Project clips and pictures |
| Python 3 with `numpy` and `Pillow` | The photo version |
| `rembg` and `onnxruntime` (Python) | Cutting out the photo on your own computer; not needed if you have a cut-out |
| A Cloudflare account | Publishing |

## Use the scripts without Claude

They also work by hand:

    node scripts/new-site.mjs ../my-site --name "Mira Fennwick" --colour "#C9B29B"
    cd ../my-site
    npx wrangler dev                                    # look at it
    node build.mjs                                      # after each change in content.js; lists what is missing
    node ../portfolio-maker/scripts/test-site.mjs .     # test it

| Script | What it does |
|---|---|
| `new-site.mjs` | Copies the starter into a new folder |
| `recolour.mjs` | Moves all colours of the site to another colour, keeping lightness and so contrast |
| `photo.py` | Turns a cut-out portrait into web files with a studio shadow |
| `media.mjs` | Records or converts project clips, makes the link preview picture |
| `logos.mjs` | Adds product logos for your skills |
| `domain.mjs` | Checks names, suggests names, lists the records of a domain |
| `test-site.mjs` | Uses the site on many screen sizes and reports problems |
| `speed.mjs` | Measures smoothness and loading |
| `gate.mjs` | Looks for private data in files, history, pictures and commit emails |
| `live.mjs` | Checks what is really public on the finished site |

## Folders

| Folder | What it holds |
|---|---|
| `SKILL.md` | The steps Claude follows |
| `references/` | Details for each step: content, design, photo, domain, publishing, GitHub |
| `starter/` | The site that is copied for each person |
| `scripts/` | The tools above |
| `templates/` | Content plan, README and owner's guide for each site |

## Privacy

- Your content stays on your computer until you agree to publish or upload it. As with any use of Claude Code, what Claude reads is sent to the Claude service.
- Originals, notes and the content plan are kept in `_private/`, which is neither committed nor published.
- The skill does not type passwords, card numbers or registration details, and it creates repositories as private.
- `domain.mjs` asks the official domain registries and DNS. `logos.mjs` downloads from the jsDelivr copy of Simple Icons.
- `gate.mjs` finds common mistakes, not all of them. Look at the files yourself before making anything public.
- What each script reads, writes and downloads, and how to report a problem: [SECURITY.md](SECURITY.md).

## Limits

- The layout suits work that can be shown on a screen. For photographers, writers or crafts the skill rebuilds the projects section, which takes longer.
- It is written for left-to-right languages, one language per site.
- Publishing is prepared for Cloudflare. Another host needs changes to the headers and video delivery.
- Tested on Windows 11 and on Linux (Ubuntu 24.04, in a container). macOS has not been tested, and publishing was tried only without uploading.
- Prices, free plans and menu names of other services change. The skill is told to look them up again.

## Licence

MIT, see [LICENSE](LICENSE). Included parts by others are listed in [NOTICES.md](NOTICES.md).

Made by [Oussama Tannir](https://github.com/oussamatannir).
