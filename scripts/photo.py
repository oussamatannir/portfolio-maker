"""Prepares a cut-out portrait or object for the site: clean edge, a little light of the chosen place, a soft wall shadow, web sizes.
usage: python photo.py <site folder> <cutout.png> [--alt "Name, what they wear"] [--object] [--keep 0.8] [--no-light]
       --object is for a thing instead of a person: a camera, a pot, an instrument, a model
       Run it again with the same cut-out after the place or its light was changed, so the light on the figure fits.
       --keep 0.8 uses the upper 80 % of the person: for a photo that shows the legs, so the person is not small on a phone
       python photo.py --cut <photo.jpg> <cutout.png>      removes the background (needs: pip install rembg onnxruntime)
The person is never changed: no reshaping, no smoothing of skin, no lighter or darker skin tone. Needs numpy and Pillow."""
import sys, re, json, pathlib
import numpy as np
from PIL import Image, ImageFilter, ImageOps

def blur(x, r):
    return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255

def glow(site):
    # The colour of the light in this place, from the built style sheet; paper has no light of its own
    place = json.loads((site / 'world/moods.json').read_text(encoding='utf8'))['name']; key = {'studio': 'mist', 'sunlit': 'paint', 'horizon': 'sun'}.get(place)
    hit = key and re.findall(r'--' + key + r':\s*#([0-9a-fA-F]{6})', (site / 'app.css').read_text(encoding='utf8'))
    if not hit: return None
    c = np.array([int(hit[-1][i:i + 2], 16) for i in (0, 2, 4)]) / 255; lum = c @ np.array([.2126, .7152, .0722])
    return c if place == 'studio' or lum > .7 else c + (1 - c) * (.7 - lum) / (1 - lum)   # light is never darker than this

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--cut' in sys.argv:
        from rembg import remove, new_session
        im = ImageOps.exif_transpose(Image.open(args[0])).convert('RGB')
        remove(im, session=new_session('isnet-general-use')).save(args[1]); print('cut out:', args[1], '- look at the hair and the edges at 200 % before going on'); return
    alt, keep = '', 1.0
    if '--alt' in sys.argv: alt = sys.argv[sys.argv.index('--alt') + 1]; args.remove(alt)
    if '--keep' in sys.argv: k = sys.argv[sys.argv.index('--keep') + 1]; args.remove(k); keep = float(k)
    if len(args) != 2 or not .3 <= keep <= 1: sys.exit(__doc__)
    site, im = pathlib.Path(args[0]), ImageOps.exif_transpose(Image.open(args[1])).convert('RGBA')
    A = site / 'assets'; box = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not box or im.getchannel('A').getextrema()[0] > 250: sys.exit('STOP: this picture has no transparent background. Cut the person or object out first (--cut).')
    if keep < 1:   # measured again, because the widest part may have been below the cut
        im = im.crop((0, 0, im.width, round(box[1] + (box[3] - box[1]) * keep))); box = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    # Crop to the person, with a little air; the body runs out of the picture at the bottom, so nothing floats
    m = round(im.width * .012); im = im.crop((max(0, box[0] - m), max(0, box[1] - m), min(im.width, box[2] + m), box[3]))
    if im.height > 1180: im = im.resize((round(im.width * 1180 / im.height), 1180), Image.LANCZOS)
    if im.height < 700: print(f'WARNING: only {im.height} px tall; it will look soft on large screens. Use a larger original.')
    light = glow(site); thing = '--object' in sys.argv
    R = np.asarray(im).astype(np.float32) / 255; c, a = R[..., :3], R[..., 3]
    # Edge: pulled in slightly past the old background, its colour taken from just inside the person
    a = np.clip((blur(a, 1.2) - .46) / .44, 0, 1); inside = np.where(blur(a, 1) > .97, 1., 0.); w = blur(inside, 3)
    near = np.dstack([blur(c[..., i] * inside, 3) / np.maximum(w, .02) for i in range(3)]); k = (np.clip((1 - blur(a, 1.2)) * 3, 0, 1) * np.clip(w * 8, 0, 1))[..., None]
    c = c * (1 - k) + np.clip(near, 0, 1) * k
    if light is not None and '--no-light' not in sys.argv:
        # Light of the studio on clothes and hair; skin keeps exactly the tone of the photo, except a thin line at the edge
        lum = (c @ np.array([.2126, .7152, .0722]))[..., None]; hue = c[..., 0] - c[..., 2]
        skin = blur(np.clip((hue - .07) / .10, 0, 1) * np.clip((lum[..., 0] - .10) / .10, 0, 1), 2.5)[..., None]
        rim = np.clip(blur(1 - a, 7) * 1.1, 0, 1) * a; wide = np.clip(blur(1 - a, 26), 0, 1) * a; down = np.linspace(1, .55, a.shape[0])[:, None, None]
        lit = 1 - (1 - c) * (1 - light * (rim * .13 + wide * .07)[..., None] * down); edge = 1 - (1 - c) * (1 - light * (rim * .07)[..., None] * down)
        c = lit * (1 - skin) + edge * skin
    out = Image.fromarray((np.dstack([np.clip(c, 0, 1), a]) * 255 + .5).astype(np.uint8), 'RGBA'); W, H = out.size; small = min(520, W)
    out.save(A / 'me.webp', quality=88, method=6, alpha_quality=95)
    out.resize((small, round(small * H / W)), Image.LANCZOS).save(A / 'me-small.webp', quality=86, method=6)
    # Shadow on the wall behind: soft, lower and to one side. Its margins match .shade in site.css (30 % of the width)
    sw, sh = W // 4, H // 4; P = round(.3 * sw); s = Image.new('L', (sw + 2 * P, sh + P), 0)
    s.paste(Image.fromarray((a * 255).astype(np.uint8)).resize((sw, sh)), (P + 7, P + 9))
    s1, s2 = (np.asarray(s.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) for r in (9, 26)); al = np.clip(s1 * .26 + s2 * .34, 0, 255)
    dark = (np.array([.7, .75, .8]) if light is None else light) * .18 + .03; Image.fromarray(np.dstack([np.full_like(al, v * 255) for v in dark] + [al]).astype(np.uint8), 'RGBA').save(A / 'shade.webp', quality=80, method=6)
    print(f'me.webp {W}x{H}, me-small.webp, shade.webp. Put this in content.js:')
    print(f"  photo: {{ alt: {alt!r}, size: [{W}, {H}], small: {small}{", object: true" if thing else ""} }},")
    if thing: return
    if W / H < .6: print('Note: a tall, narrow figure looks small on phones. Try --keep 0.8 to end the picture near the waist.')
    if W / H > .95: print('Note: a wide crop leaves little room for the name beside it. Waist-up and upright works best.')
main()
