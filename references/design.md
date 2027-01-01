# Design

## Direction
The look is chosen with the person in look.md: place, figure, light, lettering. If they have no idea at all, first look up three to five current, real portfolios **from their own field** and show screenshots. Say what each does well. Award-winning sites are often slow: measure before copying an idea.

Avoid the look of a generated page: purple gradients, three equal cards with icons, green "available" dots, a wall of skill badges, emoji as icons, glow on everything. When something could sit on anyone's site, replace it with something only this person has: their work, their city, their initials, their photo.

## What all places share
- **One light source** for the whole site. Shadows of the figure, the text edges and the project pictures follow it.
- **The name is the largest thing** on the first screen and belongs to the place: painted on the wall, standing behind the land, gliding behind the figure, or beside the opened paper.
- **The first screen returns at the end.** Contact shows the same place at night, or a globe with real daylight and their city.
- **Small details are drawn from the name** in the browser. No stock pictures, and no two sites with the same shadows.
- **One main colour** with its light and dark relatives. Take it from something real: a brand, clothes in the photo, the subject. Projects may have a `tint` each: neighbours of the main colour, not a rainbow.

## When the layout should change
Large pictures, prints and laptops cover most work. Keep the engine (header, transitions, tests, publishing) and rebuild a section when the work asks for it:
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
