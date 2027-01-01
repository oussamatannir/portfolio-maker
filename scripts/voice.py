"""Makes a voice (the lettering of a site) from font files: small web fonts, the letters of the logo, and the width of every letter.
usage: python voice.py <name> <display font.ttf> [text font.ttf] [--weight 700] [--axes "wdth=88:100"] [--licence OFL.txt]
Writes voices/<name>/. The display font sets names and headings, the text font everything else; one font can do both.
Use only fonts whose licence allows them on a website. Needs fonttools and brotli. Then check spacing in voice.json by eye."""
import sys, json, pathlib, shutil
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

LATIN = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x131, 0x152, 0x153, 0x2BC, 0x2C6, 0x2DA, 0x2DC, *range(0x2010, 0x2028), 0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x2044, 0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2215]
EXT = [c for c in [*range(0x100, 0x250), *range(0x1E00, 0x1F00)] if c not in LATIN]

def opt(k, d=''): return sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv else d
def load(f, keep):
    t = TTFont(f); axes = {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in t['fvar'].axes} if 'fvar' in t else {}
    want = {}
    for a, (lo, mid, hi) in axes.items():
        if a == 'wght': want[a] = (max(lo, 200), None, min(hi, 800)) if lo <= 400 <= max(lo, 400) else None
        elif a in keep: v = [float(x) for x in keep[a].split(':')]; want[a] = v[0] if len(v) == 1 else (v[0], min(max(mid, v[0]), v[1]), v[1])
        else: want[a] = mid if a != 'opsz' else hi
    want = {a: (v if not isinstance(v, tuple) else (v[0], v[1] if v[1] is not None else min(max(axes[a][1], v[0]), v[2]), v[2])) for a, v in want.items() if v is not None}
    return instancer.instantiateVariableFont(t, want) if want else t
def web(t, out, chars):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum']; o.hinting = False; o.notdef_outline = True; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    have = set(t.getBestCmap()); use = [c for c in chars if c in have]
    if len(use) < 20: return 0
    import copy, io; b = io.BytesIO(); t.save(b); b.seek(0); n = TTFont(b); s = subset.Subsetter(o); s.populate(unicodes=use); s.subset(n); n.flavor = 'woff2'; n.save(out); return pathlib.Path(out).stat().st_size
def axes(t): return {a.axisTag: [a.minValue, a.maxValue] for a in t['fvar'].axes} if 'fvar' in t else {}

def main():
    skip = {sys.argv.index('--' + k) + 1 for k in ('weight', 'axes', 'licence') if '--' + k in sys.argv}; a = [x for i, x in enumerate(sys.argv) if i and i not in skip and not x.startswith('--')]
    if len(a) < 2: sys.exit(__doc__)
    name, big = a[0], a[1]; text = a[2] if len(a) > 2 else big; keep = dict(x.split('=') for x in opt('axes').split(',') if x); weight = int(opt('weight', '700'))
    out = pathlib.Path(__file__).resolve().parent.parent / 'voices' / name; out.mkdir(parents=True, exist_ok=True)
    D = load(big, keep); files = {}
    for role, t in [('display', D)] + ([('text', load(text, keep))] if text != big else []):
        fam = t['name'].getBestFamilyName(); files[role] = {'family': fam, 'axes': axes(t), 'files': {}}
        for part, chars in (('latin', LATIN), ('ext', EXT)):
            f = f'{name}-{role}-{part}.woff2'; size = web(t, out / f, chars)
            if size: files[role]['files'][part] = f; print(f, round(size / 1024), 'KB')
    # Shapes and widths at the weight that names are set in
    S = instancer.instantiateVariableFont(D, {k: (weight if k == 'wght' else (v[0] + v[1]) / 2 if k != 'wdth' else v[0]) for k, v in axes(D).items()}) if axes(D) else D
    cm, gs, em = S.getBestCmap(), S.getGlyphSet(), S['head'].unitsPerEm
    def bounds(c): p = BoundsPen(gs); gs[cm[ord(c)]].draw(p); return p.bounds
    k = 100 / bounds('H')[3]; letters = {}
    for c in [chr(x) for x in LATIN + EXT if x in cm]:
        if not (c.isupper() or c.isdigit()) or len(c.upper()) > 1 or ord(c) > 0x17F: continue
        b = bounds(c)
        if not b: continue
        pen = SVGPathPen(gs, lambda v: ('%.1f' % v).rstrip('0').rstrip('.').replace('-0', '-0') or '0'); gs[cm[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, -b[0] * k, 100)))
        letters[c] = [round((b[2] - b[0]) * k, 1), round(100 - b[3] * k, 1), round(100 - b[1] * k, 1), pen.getCommands()]
    widths = {chr(c): round(gs[cm[c]].width / em, 3) for c in LATIN + EXT if c in cm and not 0x2190 <= c <= 0x2193}
    (out / 'letters.json').write_text(json.dumps(letters, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    old = json.loads((out / 'voice.json').read_text(encoding='utf8')) if (out / 'voice.json').exists() else {}
    v = {'feel': old.get('feel', ''), 'weight': weight, 'track': -.03, 'tight': .8, 'headings': 500, 'rows': .88, **{k: old[k] for k in ('track', 'tight', 'headings', 'rows', 'caps') if k in old}, 'display': files['display'], 'text': files.get('text', files['display']), 'cap': round(1 / k / em * 100, 3), 'widths': widths}
    (out / 'voice.json').write_text(json.dumps(v, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    if opt('licence'): shutil.copy(opt('licence'), out / 'OFL.txt')
    print('voices/' + name, len(letters), 'logo letters')
if __name__ == '__main__': main()
