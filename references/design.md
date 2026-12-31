# Design

## Direction
1. If the person has no direction yet, look up three to five current, real portfolios **from their own field** and show screenshots. Say what each does well and which one you would follow. Award-winning sites are often slow: measure before copying an idea.
2. Turn the pick into words: calm or lively, light or dark, one main colour, what moves.
3. Show two first screens as pictures. Ask one question: "A or B?" Build the rest only after the answer.

Avoid the look of a generated page: purple gradients, three equal cards with icons, green "available" dots, a wall of skill badges, emoji as icons, glow on everything. When something could sit on anyone's site, replace it with something only this person has: their work, their city, their initials, their photo.

## The starter's look
One light source for the whole site. The first screen is a studio wall in the main colour, the figure (photo or initials) stands in front, the name slides behind it. Projects appear on laptop screens. About has a lit panel with the logos of their skills travelling around the figure. Contact is dark, with a globe showing real daylight, their city and its time.

- **Colour:** one main colour with its light and dark relatives. `recolour.mjs <site> "#rrggbb"` moves all of them and leaves lightness alone, so text stays readable. Soft, medium-light colours give the best studio wall. Take it from something real: a brand, clothes in the photo, the subject.
- **Type:** Inter, included and served by the site itself. Another typeface needs a licence that allows web use, a `.woff2` in `assets/fonts`, and an own `mark` or new `letters.json`.
- **Projects** may have a `tint` each: neighbours of the main colour, not a rainbow.

## When the layout should change
The starter fits people whose work can be shown on a screen. For others, keep the engine (header, transitions, tests, publishing) and rebuild the section:
- Photographer, architect, illustrator: large pictures without the laptop frame.
- Writer, researcher, teacher: a list of titles with one line each; pictures only where they help.
- Craft or performance: photos or short films of the real thing.
- Right-to-left languages: the starter is written for left-to-right. Mirror the layout and have a reader of the language check it.

If a separate design skill is installed, it may guide a rebuild. The rules below still apply.

## Motion
- One thing moves at a time, and it means something. Moving information around for effect was called "messy".
- Motion follows the scroll or the pointer directly, so it cannot lag behind.
- Respect "reduce motion": everything is readable while still. The starter does this; keep it for anything new.
- The opening plays once per visit, is skipped by any touch, and never runs on a direct link to a section.

## Lessons from real feedback
- **"It looks cheap" is usually about pictures, not fonts.** Fixes that worked: a clean cut-out edge, one consistent light with a soft shadow, sharp clips in a real frame, one continuous background instead of flat halves.
- **"Boring" and "too much" can both be right.** Keep the frame calm and put life in one place per screen.
- **Hover effects that chase the pointer annoy people.** Things may react to the mouse; nothing should follow it around or cover content.
- **Plain facts must look organised.** Headed parts and rows with one small symbol each beat clever shapes.
- **An email address as bare text looked unprofessional.** One field with the address, a copy button and a button that opens mail works better.
- **Bright glows behind small elements read as cheap.** If something must draw the eye, light only its inside.

## Phone first
Many visitors come from a link in a message, on a phone. Design for 390 x 664 (roughly what an iPhone shows inside Safari), then 320 x 568, then sideways 844 x 340, then the laptop. Also check a small laptop window, 1280 x 585. Anything to tap is at least 44 px high.

## Speed
- No 3D library for the first screen, no video background, no fonts from other servers.
- Expensive things found so far: very large gradient layers that move, thousands of canvas arcs per frame (write pixels instead), creating time-zone formatters on the main thread (use a worker), preparing everything in one block (slice it).
- Test smoothness with the real graphics chip **while the mouse moves**; tests without a visible browser miss pointer effects. `speed.mjs` does this.
- Aim: main picture within 2.5 s on a mid-range phone, 50 or more frames a second, no jumps while loading.
