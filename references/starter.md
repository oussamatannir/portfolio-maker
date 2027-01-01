# The starter

## Files in a site
| File | Holds | Published |
|---|---|---|
| `content.js` | All texts, links and choices. Usually the only file to edit | yes |
| `build.mjs` | Writes everything that depends on `content.js`; stops a deploy while something is missing | no |
| `index.html`, `404.html` | The pages. Parts between `made:` marks are written by `build.mjs` | yes |
| `site.css`, `site.js` | Look and behaviour | yes |
| `icons.js`, `globe.js` | Logos and drawings; the globe | yes |
| `letters.json` | Letter shapes for the initials | no |
| `_headers` | Security policy and caching | as headers |
| `worker.js` | Sends clips in pieces, which iPhones need | runs on the server |
| `.assetsignore` | The list of files that may be published; everything else stays hidden | no |
| `_private/` | Originals, notes, content plan. Not committed, not published | no |

View it with `npx wrangler dev` in the site folder.

## content.js
- `SITE`: `name`, `initials` or `mark`, `roles` (one or two), `line`, `domain` or `testAddress`, `lang`, `photo` or `null`, `offer` `[message, message on hover]` or `null`, `place` or `null`, `effects`, `words` for other wording or another language.
- `PROJECTS`: `id` (file name of its media), `name`, `type`; optional `href`, `action` (button text), `media` (`clip`, `still` or none), `alt`, `note` (one sentence), `tint`. An empty list removes the section and its menu entry.
- `ABOUT`: `profile`, `keys` (phrases in bold), `skills`, `experience`, `education`, `orbit`. Empty lists remove their tab.
- `CONTACT`: `email`, `gmail`, `links` as `[name, address]`.
- `place`: latitude, longitude and the zone name (`Europe/Lisbon`). Use the city, never a street. `null` if they do not want to say where they are.

Then `node build.mjs`. It lists what is still missing, and stops when a text contains `<` or a link is not a normal web address: content is text, never code.

## Project media
Clips are the best part of the page: eight to fourteen seconds of the project doing its most interesting thing, no sound, starting on a good-looking frame because that frame is also the still.
```bash
node $SKILL/scripts/media.mjs capture <site> <id> <address> steps.mjs 12
node $SKILL/scripts/media.mjs clip <site> <id> recording.mp4 3 10     # start at 3 s, 10 s long
node $SKILL/scripts/media.mjs still <site> <id> picture.png
```
`steps.mjs` moves through the page like a person: `export default async page => { await page.click('text=Start'); await page.waitForTimeout(900); }`. For a command-line tool, record the terminal in large type with a clean prompt.

On a phone the clip fills the width without the laptop, so text inside it must be large. Every clip and still needs an `alt` that says what it shows.

## Changing the look
- Colour: `node $SKILL/scripts/recolour.mjs <site> "#rrggbb"`, then `build.mjs`, then `media.mjs share`.
- Logos: `node $SKILL/scripts/logos.mjs <site> "Figma" "Tailwind CSS"`. The label in `skills` must match exactly.
- New inline style or script: the security policy forbids `style=""` in the page. Use a class, or `data-css` as `site.js` does. `build.mjs` updates the policy for inline code in `index.html`. Something loaded from another server also needs a change in `_headers`; avoid it.

## Things that are easy to break
- The upright-phone and sideways-phone rules in `site.css` must not both apply, and must leave no gap between them. Either once left About blank on some phones.
- `overflow: clip`, not `hidden`, on sections, or the sticky first screen stops working.
- The name is split into letters with fixed widths, measured after the font has loaded.
- A file in `assets/` is cached for 30 days: a changed picture or clip needs a new name.
