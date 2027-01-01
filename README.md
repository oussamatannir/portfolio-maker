# portfolio-maker

A skill for Claude Code that builds a personal portfolio website with you and puts it online. It collects what you already have, helps you build a look of your own, checks whether a domain is free and guides you through buying it, builds and tests the site, publishes it, and documents it in its own GitHub repository.

![First screens of eight sites that look very different from each other](docs/sites.jpg)

*Eight sites made with the skill. The people, objects and projects are invented.*

![Four of them on a phone](docs/phones.jpg)

The workflow and the quality come from building [oussamatannir.dev](https://oussamatannir.dev). Your site keeps the quality, not the look.

## Your own look

You build the first screen like a small stage set, and can change anything afterwards:

| Choice | Options |
|---|---|
| Place | A lit studio, a wall with window light, layers of cut paper, or a wide horizon |
| Figure | Your photo, an object from your work, or your initials |
| Light and colour | Three or four palettes for each place, or any colour of your own |
| Lettering | Eight typeface sets, or one you own |
| Projects | On laptops, as photo prints, or as large pictures |
| Ending | A globe with real daylight and your city, the first screen at night, or plain |
| Movement | Lively or calm |

Shadows, paper edges and mountains are drawn from your name, so even two people with the same choices get different sites. The skill asks a few questions, then shows you two different first screens with your own name on them:

![Two first screens for the same person, side by side](docs/choice.jpg)

## What happens

| Step | What the skill does | What you do |
|---|---|---|
| 1. Collect | Reads your CV, GitHub and project folders, asks only for what is missing | Confirm the facts, say what must stay private |
| 2. Domain | Checks whether names are free, compares prices, guides the purchase, or saves the records of a domain you own | Choose, sign in and pay |
| 3. Figure | Recommends a photo, an object or your initials, prepares the cut-out without changing the person | Choose |
| 4. Look and build | Shows two different first screens, then details, records your projects | Pick, mix and change |
| 5. Improve | Works through your comments on the real page | Say what you like and do not like |
| 6. Test | Uses the site like a visitor on many screen sizes, in Chrome and Safari's engine, and measures speed | Open it on your phone |
| 7. Publish | Searches for private data, puts the site online, connects the domain, checks what is really public | Say yes, sign in to the host |
| 8. Document | Writes a README and a private owner's guide, uploads to a private GitHub repository | Decide whether it should be public |

## The site you get

![First screen, projects, about and contact of one site](docs/page.jpg)

- One page: first screen, projects with moving previews, about, and contact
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
| Python 3 with `numpy` and `Pillow` | A photo or object on the first screen |
| `fonttools` and `brotli` (Python) | Only for a typeface of your own |
| `rembg` and `onnxruntime` (Python) | Cutting out the photo on your own computer; not needed if you have a cut-out |
| A Cloudflare account | Publishing |

## Use the scripts without Claude

They also work by hand:

    node scripts/look.mjs                               # all places, palettes and lettering
    node scripts/new-site.mjs ../my-site --name "Mira Fennwick" --world paper --voice quirky
    node scripts/looks.mjs ../my-site lights            # compare as a picture
    node scripts/look.mjs ../my-site --light reef       # change something
    cd ../my-site
    npx wrangler dev                                    # look at it
    node build.mjs                                      # after each change in content.js; lists what is missing
    node ../portfolio-maker/scripts/test-site.mjs .     # test it

| Script | What it does |
|---|---|
| `new-site.mjs` | Makes a new site. Without choices it picks a look from the name |
| `look.mjs` | Lists the choices, and changes the look of a site |
| `looks.mjs` | Draws several looks side by side with your own name |
| `voice.py` | Makes lettering from a typeface you may use |
| `photo.py` | Turns a cut-out person or object into web files with the light of the place |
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
| `references/` | Details for each step: content, look, figure, domain, publishing, GitHub |
| `starter/` | The engine that every site uses |
| `worlds/` | The four places |
| `voices/` | The eight sets of lettering |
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

- Projects are shown as pictures or short clips. For work that is only text, the skill rebuilds that section, which takes longer.
- It is written for left-to-right languages, one language per site.
- Publishing is prepared for Cloudflare. Another host needs changes to the headers and video delivery.
- Tested on Windows 11. An earlier version also ran on Linux (Ubuntu 24.04); macOS has not been tested. Publishing was tried only as a rehearsal, without uploading.
- Prices, free plans and menu names of other services change. The skill is told to look them up again.

## Licence

MIT, see [LICENSE](LICENSE). Included parts by others are listed in [NOTICES.md](NOTICES.md).

Made by [Oussama Tannir](https://github.com/oussamatannir).
