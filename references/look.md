# Build your own set

Every site made with this skill shares the quality, not the look. The person puts together a set of their own, the way a stage is built: a place, a figure, a light, lettering, and how the work is shown. Their name and words then decide the small details, so two people who choose the same things still get different shadows, edges and mountains.

**Do not hand over the example.** The pictures in the README are examples, and oussamatannir.dev is its owner's site. If someone asks for exactly that site, say that the studio is one of four places and help them make it theirs: another figure, colour, lettering and way to show projects.

## The choices

| Choice | Options | Ask it like this |
|---|---|---|
| **Place** (`--world`) | `studio`: a lit wall, the name gliding behind the figure. `sunlit`: the name painted on a wall, window light across it. `paper`: layers of cut paper opened around the figure or initials. `horizon`: the name standing behind hills, peaks or a city | "Where should people meet you?" Show the picture |
| **Figure** (`photo`) | The person, one object that says what they do, or their initials | See photo.md |
| **Light** (`--light`) | Three or four palettes for each place | "Which time of day feels like you?" |
| **Colour** (`--colour`) | Any colour; the palette moves to it and stays readable | "Is there a colour that is already yours?" A brand, a wall, a jacket in the photo |
| **Lettering** (`--voice`) | `clean`, `elegant`, `playful`, `bold`, `bookish`, `quirky`, `technical`, `wide` | Show their own name in all eight |
| **Detail** (`--detail`) | The window (`panes`, `arch`, `blinds`), the cut (`round`, `torn`, `sharp`) or the land (`peaks`, `hills`, `dunes`, `city`) | Only after the place is chosen |
| **Projects** (`--show`) | `laptops`, `prints` (tilted photo prints) or `cards` (large pictures, text beside them) | By the kind of work: see below |
| **Ending** (`--ending`) | `globe` (real daylight and their city), `night` (the first screen after dark) or `plain` | "Does it matter where you are?" |
| **Movement** (`--motion`) | `full` or `calm` | "Lively or quiet?" |
| **Chance** (`--seed`) | Any word or number redraws shadows, edges and land | When they like everything except the exact shape |

`node $SKILL/scripts/look.mjs` lists every option with a short description.

## How to ask
Three short rounds, with pictures made from **their** name and words. Nobody can choose a typeface or a mood from a description.

1. **Two or three questions first.** Three words people should think of when they see the site; one thing from their work or life that could stand on the first screen; a colour, place or object they love. Also one site they dislike, because that is often clearer than what they like.
2. **Propose two sets that are really different**, each with a reason that comes from their answers ("You restore boats, so: the jar of brushes from your bench, morning light, a bookish letter"). Different place and different lettering, not two colours of the same thing:
   ```bash
   node $SKILL/scripts/looks.mjs "<site>" "world=sunlit voice=bookish light=morning" "world=paper voice=quirky light=garden"
   ```
   Look at the picture yourself, then show it: "A, B, or parts of both?"
3. **Then the details**, only those they care about, each as one picture: `looks.mjs "<site>" lights`, `details`, `voices`, `shows`, `endings`, `seeds`. Apply each answer:
   ```bash
   node $SKILL/scripts/look.mjs "<site>" --voice elegant --light dusk --seed 3
   ```
Someone who says "you choose" gets one proposal with its reason, and one alternative.

A pick is not the end. After the real texts and pictures are in, ask "What would you change?" and keep going until they say it is theirs.

## What tends to fit
Starting points, not rules. An unexpected choice with a good reason is better than the obvious one.

| Work | Often fits | Projects as |
|---|---|---|
| Software, data | any place; `technical`, `clean`, `wide` | laptops or cards |
| Design, illustration | paper, sunlit; `quirky`, `playful`, `bold` | prints or cards |
| Photography, architecture | horizon, sunlit; `elegant`, `clean`; motion calm | prints |
| Crafts, food, music | sunlit with an object of the work; `bookish`, `elegant` | prints |
| Writing, teaching, research | paper, horizon; `bookish`, `elegant` | cards |

- **Long names** need a letter that is not wide: try `bold`, `elegant` or `clean` before `wide`. The size adapts by itself, and the large name breaks into two lines on phones.
- **No photo:** every place has a full design for the initials; horizon leaves the stage to the name.
- **A photo or object with busy colours:** the calmer palettes (`studio`, paper `white`, sunlit `noon`).

## Editing beyond the choices
The choices are the beginning. Anything can be changed in the site's own files when the person wants something the options do not offer:
- Palette: `world/moods.json`. Copy a light, give it a new name and new colours. Words need a contrast of 4.5 with what is behind them; `test-site.mjs` measures it on the drawn page.
- Shapes, layout, entrance: `world/world.css` and `world/world.js`. Look at 390 x 664 and 1440 x 900 after each change.
- A typeface they own or found with a licence for web use: `python $SKILL/scripts/voice.py` turns the font files into a voice with the name you give it; then `look.mjs "<site>" --voice <name>`. Keep the licence file beside the fonts.
- Their own logo: `mark` in `content.js`.
- A new place: copy the folder of the nearest one and follow the same parts (`set`, `panel`, `start`, `sections`, `night`). Worth it when the person has one strong image of their own, such as a workbench, a stage or the sea.

Write the final choices, and why, into the content plan. `look` in `content.js` holds them too, so the site can be changed years later.
