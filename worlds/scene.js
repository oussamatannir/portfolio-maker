/* Tools for the painted places. Everything is drawn from numbers that come from the person's name,
   so two people with the same choices still get different shadows, paper edges and mountains. Nothing is downloaded. */
const SCENE = (() => {
  const root = document.documentElement;
  const seed = [...String(SITE.look.seed || SITE.name)].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);
  const dice = n => { let a = (seed + n * 0x9E3779B9) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const tone = k => getComputedStyle(root).getPropertyValue('--' + k).trim();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`; };
  const pick = (list, r) => list[Math.floor(r() * list.length)];
  // A canvas that fills its box, with some air around it so it can move without showing an edge
  const sheet = (el, { air = 0, scale = 1, box = el.parentElement } = {}) => { const w = box.clientWidth + air * 2, h = box.clientHeight + air * 2; el.width = Math.round(w * scale); el.height = Math.round(h * scale); el.style.cssText = `left:${-air}px;top:${-air}px;width:${w}px;height:${h}px`; const c = el.getContext('2d'); c.scale(scale, scale); c.translate(air, air); return c; };
  // Draws only the soft shadow of a shape (blur filters for canvas are missing in Safari, shadows are not)
  const soft = (c, draw, blur, colour) => { const far = 20000, k = c.getTransform().a; c.save(); c.shadowColor = colour; c.shadowBlur = blur * k * 2; c.shadowOffsetX = far * k; c.translate(-far, 0); c.fillStyle = c.strokeStyle = '#000'; draw(c); c.restore(); };
  const load = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
  // The figure as a plain shape: the cut-out photo, or the initials
  let shape; const figure = () => shape ||= SITE.photo ? load('assets/me-small.webp') : (() => { const m = document.querySelector('.brand .mark'), [, , w, h] = m.getAttribute('viewBox').split(' '); return load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="${m.getAttribute('viewBox')}">${m.innerHTML}</svg>`)); })();
  // Where an element stands inside another one, whatever transforms run on them
  const place = (el, box) => { let x = 0, y = 0, e = el; while (e && e !== box) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } const t = new DOMMatrix(getComputedStyle(el).transform); return { x: x + t.e, y: y + t.f, w: el.offsetWidth, h: el.offsetHeight }; };
  // Distance of every cell to the shape (Felzenszwalb and Huttenlocher), inside negative
  function away(on, w, h) {
    const one = (f, n, out, v, z) => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; out[q] = (q - v[k]) ** 2 + f[v[k]]; } };
    const m = Math.max(w, h), f = new Float64Array(m), o = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
    const run = want => { const g = new Float64Array(w * h); for (let i = 0; i < g.length; i++) g[i] = on[i] === want ? 0 : 1e12; for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; one(f, h, o, v, z); for (let y = 0; y < h; y++) g[y * w + x] = o[y]; } for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; one(f, w, o, v, z); for (let x = 0; x < w; x++) g[y * w + x] = o[x]; } return g; };
    const a = run(1), b = run(0), d = new Float32Array(w * h); for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(a[i]) - Math.sqrt(b[i]); return d;
  }
  // The outlines of everything below a height, as closed lines (marching squares, then rounded)
  const NEXT = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] };
  function outline(f, w, h, t, size, x0, y0, facet = 0) {
    const go = new Map(), at = k => { const i = k >> 1, p = f[i], j = k & 1 ? i + w : i + 1, s = (t - p) / (f[j] - p || 1); return [x0 + (i % w + (k & 1 ? 0 : s)) * size, y0 + (Math.floor(i / w) + (k & 1 ? s : 0)) * size]; };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const i = y * w + x, c = (f[i] < t) | (f[i + 1] < t) << 1 | (f[i + w + 1] < t) << 2 | (f[i + w] < t) << 3; if (c && c < 15) { const e = [i * 2, (i + 1) * 2 + 1, (i + w) * 2, i * 2 + 1]; for (const [a, b] of NEXT[c]) go.set(e[a], e[b]); } }
    const path = new Path2D();
    while (go.size) { const first = go.keys().next().value, line = []; let k = first; while (go.has(k)) { line.push(at(k)); const n = go.get(k); go.delete(k); k = n; } if (line.length < 36) continue;
      if (facet) { let px, py; line.forEach(([x, y], i) => { if (!i) path.moveTo(px = x, py = y); else if (Math.hypot(x - px, y - py) > facet) path.lineTo(px = x, py = y); }); path.closePath(); continue; }
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; path.moveTo(...mid(line.at(-1), line[0])); line.forEach((p, i) => path.quadraticCurveTo(...p, ...mid(p, line[(i + 1) % line.length]))); path.closePath(); }
    return path;
  }
  // Soft hills of numbers, for paper edges that are never quite parallel
  const hills = (r, w, h, cell) => { const W = Math.ceil(w / cell) + 3, g = Float32Array.from({ length: W * (Math.ceil(h / cell) + 3) }, () => r() * 2 - 1), s = t => t * t * (3 - 2 * t); return (x, y) => { x /= cell; y /= cell; const i = x | 0, j = y | 0, u = s(x - i), v = s(y - j), k = j * W + i; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + W] * (1 - u) + g[k + W + 1] * u) * v; }; };
  // Draws now, and again when the box really changes size (not when a phone hides its address bar)
  const keep = (box, draw) => { let w = 0, h = 0, t; const run = () => { const a = box.clientWidth, b = box.clientHeight; if (!a || a === w && Math.abs(b - h) < 3) return; w = a; h = b; return draw(w, h); }, first = run(); new ResizeObserver(() => { clearTimeout(t); t = setTimeout(run, 160); }).observe(box); return first; };
  const sharp = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 2 : 1.5);
  // The edge between two sections: a strip with its own outline, in the colour of the section it belongs to
  const edge = (el, line, colour, flip) => { el.insertAdjacentHTML('afterbegin', `<svg class="rim${flip ? ' down' : ''}" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--${colour})" d="M0 ${flip ? '-2 L' : '102 L'}${line.map(([x, y]) => `${(x * 1000).toFixed(1)} ${(y * 100).toFixed(1)}`).join(' ')} L1000 ${flip ? -2 : 102}Z"/></svg>`); };
  return { dice, tone, mix, pick, sheet, soft, load, figure, place, away, outline, hills, keep, sharp, edge, seed };
})();
