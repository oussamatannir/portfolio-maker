/* Paper: sheets of cut paper, each with a hole that follows the outline of the initials or of the cut-out photo.
   Every sheet throws its shadow on the one below. */
const WORLD = (() => {
  const { dice, tone, mix, pick, sheet, figure, place, away, outline, hills, keep, sharp, edge } = SCENE, r0 = dice(1), cut = SITE.look.detail || pick(['round', 'round', 'torn', 'sharp'], r0), N = 6, AIR = 26;
  const sheets = '<canvas class="sheet"></canvas>'.repeat(N), wait = () => new Promise(r => setTimeout(r));
  async function draw(box, { from = k => tone('p' + k), count = N } = {}) {
    const W = box.clientWidth, H = box.clientHeight, im = await figure(); if (!im) return;
    const spot = box.querySelector('.me')?.parentElement || box.querySelector('.art'), p = place(spot, box), photo = !!box.querySelector('.me');
    // The figure on a coarse grid that also covers the air around the page
    const cell = Math.max(2.4, W / 400), pad = AIR + 8, gw = Math.ceil((W + pad * 2) / cell), gh = Math.ceil((H + pad * 2) / cell), c = Object.assign(document.createElement('canvas'), { width: gw, height: gh }).getContext('2d', { willReadFrequently: true });
    const s = Math.min(p.w / im.width, p.h / im.height), w = im.width * s, h = im.height * s, x = p.x + (p.w - w) / 2, y = p.y + (p.h - h) / 2;
    c.scale(1 / cell, 1 / cell); c.translate(pad, pad); c.imageSmoothingQuality = 'high'; c.drawImage(im, x, y, w, h);
    const px = c.getImageData(0, 0, gw, gh).data, on = new Uint8Array(gw * gh); for (let i = 0; i < on.length; i++) on[i] = px[i * 4 + 3] > 110 ? 1 : 0;
    // A cut-out person runs out of the picture at the bottom, and so do the holes around them
    if (photo && !SITE.photo.object) { const last = Math.min(gh - 1, Math.floor((y + h + pad) / cell) - 2); for (let j = last; j < gh; j++) for (let i = 0; i < gw; i++) on[j * gw + i] = on[last * gw + i]; }
    await wait();
    const d = away(on, gw, gh); for (let n = 0; n < 2; n++) for (const step of [1, gw]) { let q = d[0]; for (let i = step; i < d.length - step; i++) { const v = (d[i - step] + d[i] * 2 + d[i + step]) / 4; if (step === 1) { d[i - 1] = q; q = v; } else d[i] = v; } }
    const size = Math.min(W, H) < 600 ? Math.min(w, h * 1.3) * (photo ? .5 : .62) : Math.min(w, h * 1.3) * (photo ? .46 : .5), unit = size / 100 * (photo ? 1.15 : 1), r = dice(2);
    const big = hills(r, gw, gh, Math.max(6, 62 * unit / cell)), fine = hills(r, gw, gh, Math.max(3, (cut === 'torn' ? 9 : 26) * unit / cell)), f = new Float32Array(gw * gh), steps = [2.5, 12, 27, 49, 82, 132].map((t, i) => t * (.9 + r() * .2));
    // The holes keep away from the words: below them on a phone, beside them on a wide screen
    const words = box.parentElement.querySelector('.role, .reach'), q = words && box.matches('.set') ? place(words, box.parentElement) : null, tall = H > W, offer = [...box.parentElement.querySelectorAll('.avail')].find(e => e.offsetWidth), o = offer && place(offer, box.parentElement), free = !q ? () => 0 : tall ? (i, j) => { const y = j * cell - pad; return Math.max(0, q.y + q.h + 6 * unit + 10 - y, o && !photo ? y - o.y + 26 * Math.max(1, unit * 1.5 - .5) : 0) * 4.5; } : (i, j) => { const x = i * cell - pad, near = o ? Math.min(1, Math.max(0, 1.5 - Math.abs(j * cell - pad - o.y - o.h / 2) / 120)) : 0; return Math.max(0, q.x + q.w * .92 - x, o ? near * (o.x + o.w + 34 - x) * 3.4 : 0) * 1.1; };
    const dpr = sharp(), els = [...box.querySelectorAll('.sheet')].slice(0, count);
    for (let k = 1; k <= els.length; k++) {
      const wild = (k === 1 ? .8 : 1 + k * k * .85) * unit, t = steps[k - 1] * unit;
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const q = j * gw + i, e = i === 0 || j === 0 || i === gw - 1 || j === gh - 1; const n = big(i, j) * wild + fine(i, j) * (cut === 'torn' ? Math.min(wild * .5, 2.6 * unit) : wild * .22) + free(i, j); f[q] = e ? 1e6 : d[q] * cell + n; }
      const hole = outline(f, gw, gh, t, cell, -pad, -pad, cut === 'sharp' ? (k === 1 ? 5 : 10 + k * 3.4) * unit : 0), g = sheet(els[k - 1], { air: AIR, scale: dpr }), page = new Path2D(); page.rect(-AIR - 90, -AIR - 90, W + 180 + AIR * 2, H + 180 + AIR * 2); page.addPath(hole);
      const colour = from(k), fall = (b, o, a) => { g.save(); g.shadowColor = `rgba(8,4,20,${a})`; g.shadowBlur = b * dpr; g.shadowOffsetX = o * .55 * dpr; g.shadowOffsetY = o * dpr; g.fillStyle = colour; g.fill(page, 'evenodd'); g.restore(); };
      const deep = Math.max(.6, Math.min(1.25, unit / 2.4)); fall(46 * deep, 22 * deep, .34); fall(9 * deep, 5 * deep, .3);
      const shine = g.createLinearGradient(0, 0, W * .4, H); shine.addColorStop(0, mix(colour, '#ffffff', .07)); shine.addColorStop(1, mix(colour, '#000000', .1)); g.fillStyle = shine; g.fill(page, 'evenodd');
      g.save(); g.clip(page, 'evenodd'); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.6; g.stroke(hole); g.restore();
      if (cut === 'torn') { g.save(); g.clip(page, 'evenodd'); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3.2; g.stroke(hole); g.restore(); }
      await wait();
    }
    box.classList.add('drawn');
  }
  const wave = n => { const r = dice(n), a = Array.from({ length: 5 }, () => [r() * 6.3, 1 + r() * 5, .5 + r() * .5]), count = cut === 'torn' ? 260 : 120, rough = cut === 'torn' ? .12 : 0; return Array.from({ length: count + 1 }, (_, i) => { const x = i / count, y = a.reduce((s, [p, f, h]) => s + Math.sin(p + x * f * 6.3) * h, 0) / 5; return [x, .5 + y * .42 + (r() - .5) * rough]; }); };
  return {
    figure: false, art: true,
    set: ({ person }) => `${SITE.photo ? '' : '<i class="art" data-figure></i>'}${sheets}${SITE.photo ? person : ''}`,
    panel: ({ person }) => ({ inside: `${SITE.photo ? '' : '<i class="art"></i>'}${sheets}`, figure: SITE.photo ? person : '', same: true }),
    start: () => keep(document.querySelector('.home .set'), () => draw(document.querySelector('.home .set'))),
    sections(main) {
      const p = main.querySelector('.panel'); keep(p, () => draw(p, { count: 5 }));
      main.querySelectorAll('.about,.projects').forEach((e, i) => edge(e, wave(10 + i), e.id === 'about' ? 'sheet' : 'page')); edge(main.querySelector('.contact'), wave(14), 'sheet', true);
    },
    night: box => { box.innerHTML = `<i class="art"></i>${sheets}`; const dark = tone('bar-end'); keep(box, () => draw(box, { from: k => k === N ? dark : mix(tone('p' + k), dark, .3 + k * .1).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, a, b, c) => '#' + [a, b, c].map(v => (+v).toString(16).padStart(2, '0')).join('')) })); },
    // The sheets slide over each other like a stage set
    lean: home => { const s = [...home.querySelectorAll('.sheet')], me = home.querySelector('.person'); return (x, y) => { s.forEach((e, i) => { e.style.translate = `${-x * (i + 1) * 2.6}px ${-y * (i + 1) * 1.7}px`; }); if (me) me.style.translate = `${x * 5}px 0`; }; }
  };
})();
