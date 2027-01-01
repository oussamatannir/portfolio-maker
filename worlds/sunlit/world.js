/* Sunlit: the name is painted on a wall. Light from a window falls across it and the leaves outside move in the wind.
   The figure (a photo, an object or the initials) stands on a shelf. */
const WORLD = (() => {
  const { dice, tone, pick, sheet, soft, figure, place, keep } = SCENE, r0 = dice(1), kind = SITE.look.detail || pick(['panes', 'panes', 'arch', 'blinds'], r0), tree = pick(['olive', 'round', 'palm'], r0);
  const cast = '<canvas class="panes"></canvas><canvas class="leaves"></canvas>', light = `<div class="shade low">${cast}</div>`, high = `<div class="shade high">${cast}</div>`;
  const leaf = (c, x, y, a, l, w) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .4, -w, l, 0); c.quadraticCurveTo(l * .4, w, 0, 0); c.fill(); c.restore(); };
  // A branch that grows from a to b and bends; its leaves follow it
  function branch(c, r, ax, ay, bx, by, size) {
    const mx = (ax + bx) / 2 + (r() - .5) * size * 3, my = (ay + by) / 2 - r() * size * 1.5, n = tree === 'palm' ? 1 : 9 + r() * 6 | 0;
    if (tree === 'palm') { const a = Math.atan2(by - ay, bx - ax); for (let i = -7; i <= 7; i++) leaf(c, ax, ay, a + i * .17, size * (5.4 - Math.abs(i) * .16), size * .34); return; }
    c.lineWidth = size * .09; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); c.stroke();
    for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t, x = q * q * ax + 2 * q * t * mx + t * t * bx, y = q * q * ay + 2 * q * t * my + t * t * by, a = Math.atan2(by - ay, bx - ax) + (i % 2 ? 1 : -1) * (.5 + r() * .5); leaf(c, x, y, a, size * (tree === 'round' ? .8 : 1.15) * (.8 + r() * .4), size * (tree === 'round' ? .62 : .32)); }
  }
  // box: the painted area. floor: height of the shelf. Where the light falls is chosen so that the words stay in even shade
  function draw(box, { floor, x0, x1, top, soften = 1, ink = 'shade' }) {
    const W = box.clientWidth, H = box.clientHeight, fy = H - floor, r = dice(2), wide = W > H, air = 40, k = Math.min(1, 720 / W);
    const wall = fy - top, lean = (wide ? .2 : .26) + r() * .12, drop = (wide ? .1 : .07) + r() * .05, left = W * x0, across = W * (x1 - x0), cols = 2 + Math.round(r() * 1), rows = 2 + Math.round(r() * 1.4), bar = .035 + r() * .02;
    // u runs along the window, v down it. Light comes from the upper left, so both are slanted
    const at = (u, v) => [left + u * across + v * wall * lean, top + v * wall + u * across * drop];
    const quad = (c, a, b, d, e) => { c.beginPath(); [[a, b], [d, b], [d, e], [a, e]].forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](...at(u, v))); c.closePath(); c.fill(); };
    const shapes = c => {
      if (kind === 'blinds') { const n = 9 + (r() * 4 | 0); for (let i = 0; i < n; i++) quad(c, 0, i / n, 1, (i + .62) / n); return; }
      if (kind === 'arch') { c.save(); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 + i / 24); c[i ? 'lineTo' : 'moveTo'](...at(.5 + Math.cos(a) * .5, .36 + Math.sin(a) * .36)); } c.lineTo(...at(1, 1.2)); c.lineTo(...at(0, 1.2)); c.clip(); }
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) quad(c, i / cols + (i ? bar / 2 : 0), j / rows + (j ? bar / 2 : 0), (i + 1) / cols - (i < cols - 1 ? bar / 2 : 0), (j + 1) / rows - (j < rows - 1 ? bar / 2 : 0));
      if (kind === 'arch') c.restore();
    };
    const off = document.createElement('canvas'), raw = document.createElement('canvas'), m = sheet(off, { air, scale: k, box }), crisp = sheet(raw, { air, scale: k, box });
    crisp.fillStyle = '#fff'; shapes(crisp);
    // On the wall, then on the shelf, where the same light lies flatter
    m.save(); m.beginPath(); m.rect(-air, -air, W + air * 2, fy + air); m.clip(); soft(m, c => c.drawImage(raw, -air, -air, W + air * 2, H + air * 2), (wide ? 7 : 4) * soften, '#fff'); m.restore();
    m.save(); m.beginPath(); m.rect(-air, fy, W + air * 2, floor + air); m.clip(); soft(m, c => { const s = Math.min(floor, H * .18), [a] = at(0, 1), [b] = at(1, 1), n = kind === 'blinds' ? 1 : cols; for (let i = 0; i < n; i++) { const p = a + (b - a) * (i / n + (i ? bar / 2 : 0)), q = a + (b - a) * ((i + 1) / n - bar / 2); c.beginPath(); c.moveTo(p, fy); c.lineTo(q, fy); c.lineTo(q + s * 1.1, fy + s * .62); c.lineTo(p + s * 1.1, fy + s * .62); c.closePath(); c.fill(); } }, 6 * soften, '#fff'); m.restore();
    const green = document.createElement('canvas'), g = sheet(green, { air, scale: k, box }), dark = tone(ink), size = Math.min(W * .075, wall * .13) * (wide ? .8 : 1.5), q = dice(3);
    soft(g, c => { const n = tree === 'palm' ? 2 : 4; for (let i = 0; i < n; i++) { const right = i % 2, [ax, ay] = at(right ? 1.15 : .75 + q() * .3, right ? .1 + q() * .6 : -.1), [bx, by] = at(right ? .55 + q() * .2 : .5 + q() * .4, .25 + q() * .55); branch(c, q, ax, ay, bx, by, size); } }, (wide ? 4.5 : 3) * soften, dark);
    const own = (c, draw) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); draw(c); c.restore(); };
    for (const el of box.querySelectorAll('.panes')) { const c = sheet(el, { air, scale: k, box }); own(c, c => { c.fillStyle = dark; c.fillRect(0, 0, el.width, el.height); c.globalCompositeOperation = 'destination-out'; c.drawImage(off, 0, 0); }); }
    for (const el of box.querySelectorAll('.leaves')) { const c = sheet(el, { air, scale: k, box }); own(c, c => { c.drawImage(green, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(off, 0, 0); }); }
  }
  // The shadow of the figure on the wall, away from the window
  async function shadow(box) {
    const el = box.querySelector('.fall'), me = box.querySelector('.me'); if (!el || !me) return; const im = await figure(); if (!im) return;
    const p = place(me.parentElement, box), c = sheet(el, { scale: .5 }); soft(c, c => { c.transform(1, 0, -.1, 1, p.h * .1 + p.w * .26 + p.y * .1, p.h * .03); c.drawImage(im, p.x, p.y, p.w, p.h); }, 14, tone('shade'));
  }
  const home = () => { const box = document.querySelector('.home .set'), wide = box.clientWidth > box.clientHeight, floor = parseFloat(getComputedStyle(box.querySelector('.shelf')).height); draw(box, wide ? { floor, x0: .3, x1: .72, top: box.clientHeight * .06 } : { floor, x0: .06, x1: .8, top: box.clientHeight * .1 }); shadow(box); };
  const names = () => SITE.two.length > 1 ? `<b class="name two${SITE.long ? ' long' : ''}" aria-hidden="true">${SITE.two.map(t => `<span>${t}</span>`).join(' ')}</b>` : `<b class="name" aria-hidden="true"><span>${SITE.name}</span></b>`;
  return {
    sign: true, figure: true,
    set: ({ person }) => `<i class="shelf"></i>${light}${names()}<canvas class="fall"></canvas>${high}${person}`,
    panel: ({ person }) => ({ inside: `<i class="shelf"></i>${light}<canvas class="fall"></canvas>`, figure: person }),
    start: () => keep(document.querySelector('.home .set'), home),
    sections(main) {
      const p = main.querySelector('.panel'); keep(p, () => { draw(p, { floor: p.clientHeight * .16, x0: .02, x1: .62, top: p.clientHeight * .04, soften: .6 }); });
    },
    night: box => { box.innerHTML = `<i class="shelf"></i><div class="shade low">${cast}</div>`; keep(box, () => { const wide = box.clientWidth > box.clientHeight; draw(box, { floor: box.clientHeight * .14, x0: wide ? .3 : .1, x1: wide ? .74 : .8, top: box.clientHeight * .08, soften: 1.3, ink: 'bar-end' }); }); },
    // The sun moves a little with the mouse: the light goes one way, the figure stays
    lean: home => { const s = home.querySelectorAll('.shade'), f = home.querySelector('.fall'); return (x, y) => { s.forEach(e => { e.style.translate = `${-x * 20}px ${-y * 8}px`; }); if (f) f.style.translate = `${-x * 12}px ${-y * 4}px`; }; }
  };
})();
