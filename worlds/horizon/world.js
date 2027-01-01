/* Horizon: a wide sky, and land in layers. The name stands behind the nearer layers, like something large and far away. */
const WORLD = (() => {
  const { dice, tone, mix, pick, sheet, keep, sharp, edge } = SCENE, r0 = dice(1), land = SITE.look.detail || pick(['peaks', 'hills', 'dunes'], r0), AIR = 30, sunX = .18 + r0() * .64, sunY = .16 + r0() * .1;
  // One line of land from 0 to 1 across the page, in units of its own height
  function line(n, k) {
    const r = dice(n), count = 420, h = new Float32Array(count + 1);
    if (land === 'city') { let x = 0; while (x <= count) { const w = 5 + r() * (k < 2 ? 12 : 20) | 0, t = r() ** 1.6 * 2.6 - .6, roof = r(); for (let i = 0; i < w && x + i <= count; i++) h[x + i] = t + (roof > .86 && Math.abs(i - w / 2) < 1 ? .9 : roof < .2 && i > w * .25 && i < w * .75 ? .25 : 0); x += w; if (r() < .25) { for (let i = 0; i < 3 && x + i <= count; i++) h[x + i] = -.7; x += 3; } } return h; }
    const octaves = land === 'peaks' ? 8 : land === 'hills' ? 3 : 2, rough = land === 'peaks' ? .6 : .46;
    for (let o = 0; o < octaves; o++) { const f = (land === 'peaks' ? 2.1 : 1.4) * 2 ** o, q = Array.from({ length: Math.ceil(f) + 3 }, () => r() * 2 - 1), s = r(); for (let i = 0; i <= count; i++) { const x = i / count * f + s, a = x | 0, t = x - a, v = land === 'peaks' ? t : land === 'hills' ? t * t * (3 - 2 * t) : t ** 2.4; const z = q[a] * (1 - v) + q[a + 1] * v; h[i] += (land === 'peaks' ? 1 - 2 * Math.abs(z) : z) * rough ** (o + 1) * 2; } }
    const m = h.reduce((a, b) => a + b) / h.length, d = Math.sqrt(h.reduce((a, b) => a + (b - m) ** 2, 0) / h.length) || 1; return h.map(v => (v - m) / d);
  }
  const ROWS = [[.6, .03], [.675, .036], [.755, .04], [.85, .038], [.95, .026]];
  function draw(box, { night = false, rows = ROWS } = {}) {
    const W = box.clientWidth, H = box.clientHeight, haze = tone('haze'), dark = tone('bar-end'), dpr = sharp(), flat = W < H ? .62 : 1, seen = Math.min(1, W / 900);
    box.querySelectorAll('.land').forEach((el, k) => {
      const c = sheet(el, { air: AIR, scale: dpr }), h = line(20 + k, k), [b, a] = rows[k], amp = a * H * flat * (land === 'city' ? .8 : 1), w = W + AIR * 2, n = h.length - 1, first = Math.floor((1 - seen) * n / 2), use = Math.round(n * seen);
      const y = i => b * H - h[first + i] * amp; c.beginPath(); c.moveTo(-AIR, H + AIR);
      for (let i = 0; i <= use; i++) { const x = -AIR + i / use * w; if (land === 'city' && i) c.lineTo(x, y(i - 1)); c.lineTo(x, y(i)); } c.lineTo(W + AIR, H + AIR); c.closePath();
      const tint = tone('r' + k), g = c.createLinearGradient(0, b * H - amp * 1.6, 0, b * H + H * .2), base = night ? mix(tint, dark, .45) : mix(tint, tint, 0), fog = (.46 - k * .12) * (night ? .35 : 1);
      g.addColorStop(0, base); g.addColorStop(1, mix(tint, haze, Math.max(0, fog)).replace('rgb', 'rgb')); c.fillStyle = g; c.fill();
      if (night) { c.fillStyle = 'rgba(4,6,18,.35)'; c.fill(); }
      if (land === 'city' && k > 0 && k < 4) { const r = dice(60 + k), warm = tone('sun'); c.save(); c.clip(); c.fillStyle = warm; c.globalAlpha = night || SITE.look.light === 'night' ? .7 : .22; for (let i = 0; i < W / 7; i++) { const x = r() * W, t = b * H + (r() - .6) * amp * 3.4, j = Math.round((x + AIR) / w * use); if (t > y(j) + 6) c.fillRect(x, t, 2, 3); } c.restore(); }
    });
    const sky = box.querySelector('.stars'); if (sky) { const c = sheet(sky, { scale: dpr }), r = dice(40); for (let i = 0; i < Math.min(260, W * H / 4200); i++) { c.fillStyle = `rgba(255,255,255,${.15 + r() ** 3 * .8})`; const s = .5 + r() ** 4 * 1.2; c.beginPath(); c.arc(r() * W, r() ** 1.3 * H * .62, s, 0, 7); c.fill(); } }
    box.classList.add('drawn');
  }
  const names = () => SITE.two.length > 1 ? `<b class="name two${SITE.long ? ' long' : ''}" aria-hidden="true">${SITE.two.map(t => `<span>${t}</span>`).join(' ')}</b>` : `<b class="name" aria-hidden="true"><span>${SITE.name}</span></b>`;
  const LAND = '<canvas class="land"></canvas>', stars = SITE.look.light === 'night' ? '<canvas class="stars"></canvas>' : '', sun = `<i class="sun" data-css="--sx:${sunX.toFixed(3)};--sy:${sunY.toFixed(3)}"></i>`;
  const ridge = n => { const h = line(n, 2), lo = Math.min(...h), hi = Math.max(...h); return Array.from(h, (v, i) => [i / (h.length - 1), .92 - (v - lo) / (hi - lo) * .88]).filter((_, i) => i % (land === 'city' ? 1 : 2) === 0); };
  const rowsNow = box => { const words = box.parentElement.querySelector('.role'), H = box.clientHeight, t = words ? (words.offsetTop - 10) / H : 1; if (t > .775) return ROWS;   // on a low or narrow screen the land rises until the words stand on it
    return [[t - .16, .026], [t - .1, .03], [t - .045, .03], [t + .02, .026], [t + (1 - t) * .62, .02]]; };
  return {
    sign: true, figure: !!SITE.photo,
    set: ({ person }) => `${stars}${sun}${LAND}${names()}${LAND}<i class="mist"></i>${LAND}${SITE.photo ? `<div class="behind">${person}</div>` : ''}${LAND}${LAND}`,
    panel: ({ person }) => ({ inside: `${stars}${sun}${LAND.repeat(3)}`, figure: person, front: LAND }),
    start: () => { const b = document.querySelector('.home .set'); return keep(b, () => { const rows = rowsNow(b), wide = b.clientWidth > b.clientHeight; b.style.setProperty('--ground', wide && rows !== ROWS ? Math.round((.95 - rows[3][0]) * b.clientHeight) + 'px' : ''); draw(b, { rows }); }); },
    sections(main) {
      const p = main.querySelector('.panel'); keep(p, () => draw(p, { rows: [[.56, .05], [.68, .05], [.8, .045]] }));
      main.querySelectorAll('.about,.projects').forEach((e, i) => edge(e, ridge(50 + i), e.id === 'about' ? 'sheet' : 'page'));
    },
    night: box => { box.innerHTML = `<canvas class="stars"></canvas>${sun}${LAND.repeat(5)}`; keep(box, () => draw(box, { night: true, rows: [[.66, .03], [.73, .035], [.8, .035], [.88, .03], [.96, .02]] })); },
    lean: home => { const l = [...home.querySelectorAll('.land')], n = home.querySelector('.name'), s = home.querySelector('.sun'), me = home.querySelector('.person'); return (x, y) => { l.forEach((e, i) => { e.style.translate = `${-x * (i + 1) * 4.2}px ${-y * (i + 1) * 1.2}px`; }); n.style.translate = `${-x * 5}px 0`; s.style.translate = `${x * 6}px ${y * 4}px`; if (me) me.style.translate = `${-x * 15}px 0`; }; }
  };
})();
