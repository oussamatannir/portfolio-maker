# The figure: photo, object or initials

## Choosing
Look at the photos and say which would work and why, then let the person choose. Good: sharp, soft light on the face, upright, waist or chest up with both arms inside the picture, plain clothes without large logos, simple background, at least 1200 px tall. Poor: selfie distance, hard sunlight, sunglasses, cropped head, heavy filters, group photos.

No good photo? Suggest a five-minute one: near a large window, plain wall, camera at eye level two metres away, someone else holding the phone, back camera, twenty tries. Or go without a photo.

Only use photos of the person who asks, or of others who agreed. Use a real photograph, not a generated face.

## Rules for editing
Background, crop, light, colour cast and a soft shadow: yes. Shape of face or body, age, skin smoothing: no. **Skin must not become lighter or darker than in real life.** Coloured light that spills onto skin does exactly that, and people notice at once. When the person feels the tone is off, make two or three versions beside the original and let them choose.

## Steps
1. Keep the original in the site's `_private/` folder (never published, never committed). Work on a copy.
2. Cut out: with a tool they already use, or
   ```bash
   python $SKILL/scripts/photo.py --cut "<photo.jpg>" "<cutout.png>"
   ```
   This needs `pip install rembg onnxruntime` (about 430 MB, best in a separate Python environment) and downloads a model of 170 MB once. It runs on the computer; the photo is not sent anywhere. Do not upload a photo to an online cut-out service without asking.
3. Look at hair, ears, glasses and the gaps between arms and body at 200 %. Fix them before going on: a rough edge is what makes a site look cheap.
4. Choose the place and light first (look.md), because `photo.py` adds a little of that light to the edge. Then `python $SKILL/scripts/photo.py "<site>" "<cutout.png>" --alt "Name, what is visible"`, and put the printed `photo:` line into `content.js`. After a change of place or light, run it again with the same cut-out.
5. Build and look at 390 x 664 and 1440 x 900: the head is not cut, words do not touch the face, there is no light or dark outline.

A photo that shows the legs makes the person small on a phone: add `--keep 0.8` to `photo.py` to use only the upper 80 %.

The body should run out of the picture at the bottom. If it shows a cut edge at the side, crop tighter.

## An object instead of a person
One thing that says what they do, photographed like a portrait: alone, whole, soft light, seen from the front, nothing cut off. A tool they really use is better than a symbol of the job. Cut it out the same way and add `--object`:
```bash
python $SKILL/scripts/photo.py "<site>" "<cutout.png>" --object --alt "A green vase made by Theo Marlow"
```
It stands on the shelf (sunlit), in the cut paper, on the land (horizon) or on the studio floor. The picture must be theirs, or one they may use. Avoid products with a large logo.

## Initials
Set `photo: null`. The initials (or `mark`, an own logo) become the figure. Check that the initials do not spell something unfortunate. For names in other scripts, draw the letters as a path and set `mark`.

`build.mjs` writes the logo, tab icon and the opening from the same drawing, in the chosen lettering. After the first screen is final, `media.mjs share <site>` makes the preview picture shown in messages.
