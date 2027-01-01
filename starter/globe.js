/* The Contact globe: real land, real daylight for this very minute with city lights on the night side,
   a satellite passing over, and small signals travelling to the place named in content.js.
   Plain canvas, drawn only while it is on screen. Land outline: Natural Earth (public domain). */
const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQAQD4/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD//////3EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8f///w8AAOADAAAAAMADAAAAAAAAAAAAAAAAnPw//////wcAAB8AAAAAAAA+AAAAAAAAAAAAAAADAOEP/v///wcAAAwAAAAAAABwAAAAAAAAAAAAAAD8cdwDAP///wcAAAAAAIAHAOD/DwDwAAAAAAAAAMADAE8AAPz//wcAAAAAAGAAAP7/AwAAAAAAAAAAAOB/c/MfAPj//wEAAAAAADjAwP///z/gAAAAAYAAAGD+A/P/APD//wEAAAAAADjg/v///3//HwAAAPj/A1/8z4fzB/D//wAAAOA/AADi/////////yc8A/7///9/w56jD+D/HwAAAPz/Y/z//f//////////P/j///////+BP/D/AQAAAP7/5///////////////HP7////////wJ+A/AH8AAH9/+P//////////////APD//////88DH8AfABwAwL////////////////9/APz//////wNwBIAPAAAA8M////////////////8/APz//////wHwAwAHAAAA+M////////////////AHAPAL+P///wHwMwAAAAAA8A//////////////ZxgAAIADgP///wPgfwAAAAAwAAf///////////8/AB4AAGAAAP///z/gfwAAAAAwYMf///////////8PAB8AAAAAAP7////5/wMAAABoQOj///////////8HAA8AAAAAgPz////5/wcAAADs+P////////////9/AAcAAAAAAPj////7/wcAAADk/f//////////////AAEAAAAAAPj//////wQAAAAg/v////////////+/AAAAAAAAAPD/////Hw4AAADg//////////////+/AAAAAAAAAOD/////HxgAAADA//////////////8fAAAAAAAAAOD//////wAAAACA///P/vj///////8PAAAAAAAAAOD/////FwAAAACA//0HfPz////////HAAAAAAAAAOD/////AQAAAAD8g/MH+Pj////////gAAAAAAAAAOD/////AAAAAAD8A+bn+fH//////38gAAAAAAAAAOD///9/AAAAAAD8QOT8//n//////x5gAAAAAAAAAMD///8/AAAAAAD8AMD8//H/////fzggAAAAAAAAAID///8fAAAAAAB4fAD8/////////zE4AAAAAAAAAID///8fAAAAAADwfwAA/////////zA/AAAAAAAAAAD+//8PAAAAAAD4fwAA/////////4AHAAAAAAAAAAD8//8DAAAAAAD8/8OA/////////4EAAAAAAAAAAADs//8DAAAAAAD+/+///////////wEAAAAAAAAAAADo/wkCAAAAAAD+//////z//////wEAAAAAAAAAAADQfwAGAAAAAID///////n//////wEAAAAAAAAAAACgfwAGAAAAAMD///9//8P//////wAAAAAAAAAAAAAgfwAAAAAAAMD///9//jfg////fwAAAAAAAAAAAAAAfgAAAAAAAOD//////H/A////PwEAAAAAAAAAAAAAfAAcAAAAAOD//////f/A/+//BwAAAAAAAAAAAAAA/DAwAAAAAOD/////+X8A/8N/AgAAAAAAAAAAAAAA/DiAAwAAAOD/////+T8A/oB/AgAAAAAAAAAAAAAA4B8AAAAAAOD/////8x8AfoB/AAMAAAAAAAAAAAAAgP4AAAAAAOD/////8wcAPoD+AAEAAAAAAAAAAAAAAPgBAAAAAOD/////7wEAPAD+AQMAAAAAAAAAAAAAAMAAAAAAAOD/////PwAAPAD8AQAAAAAAAAAAAAAAAICAAwAAAMD/////HwMAHADkAQoAAAAAAAAAAAAAAIDhfwAAAID//////wMAGABAAAAAAAAAAAAAAAAAAAD2/wAAAID//////wMAIAAEAAwAAAAAAAAAAAAAAADw/wEAAAD//////wEAIAAMAAgAAAAAAAAAAAAAAADw/x8AAAD8+P///wAAAAAZYAAAAAAAAAAAAAAAAADw/z8AAAAAwP///wAAAAAbcAAAAAAAAAAAAAAAAADw/z8AAAAAwP//fwAAAAAefAAAAAAAAAAAAAAAAAD4/38AAAAAwP//HwAAAAAcfiUAAAAAAAAAAAAAAAD8//8BAAAAwP//DwAAAAAYPgABAAAAAAAAAAAAAAD8//8HAAAAwP//BwAAAAA4vgEbAAAAAAAAAAAAAAD8//8/AAAAgP//BwAAAABwEAP+AAAAAAAAAAAAAAD8////AAAAAP//AwAAAABgAADwEQAAAAAAAAAAAAD8////AQAAAP//AwAAAACABQDwAwAAAAAAAAAAAAD4////AQAAAP7/AwAAAAAAHADwBgAAAAAAAAAAAADw////AAAAAP7/BwAAAAAAAAAADAAAAAAAAAAAAADw//9/AAAAAP7/BwAAAAAAAAAAAAAAAAAAAAAAAADg//9/AAAAAP7/BwAAAAAAAIDHAAAAAAAAAAAAAADg//8/AAAAAP//BwMAAAAAANDHAAAAAAAAAAAAAADA//8/AAAAAP//hwMAAAAAAPjHAQAAAAAAAAAAAAAA//8/AAAAAP//4wEAAAAAAPzfAQAAAAAAAAAAAAAA/v8/AAAAAP//4AEAAAAAAP7/AwAAAAAAAAAAAAAA/v8fAAAAAP5/4AEAAAAAgP//BwAAAAAAAAAAAAAA/v8fAAAAAP7/4AAAAAAA4P//D0AAAAAAAAAAAAAA/v8HAAAAAPz/4AAAAAAA8P//HwAAAAAAAAAAAAAA/v8BAAAAAPx/YAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/38AAAAAAPgfAAAAAAAA8P//PwAAAAAAAAAAAAAA/z8AAAAAAPAPAAAAAAAA4P//PwAAAAAAAAAAAAAA/x8AAAAAAPAHAAAAAAAA4B/+PwAAAAAAAAAAAAAA/x8AAAAAAPADAAAAAAAA4Af8HwAAAAAAAAAAAAAA/wMAAAAAAAAAAAAAAAAAAADwHwAAAAAAAAAAAACA/wMAAAAAAAAAAAAAAAAAAADgDwAQAAAAAAAAAACA/wEAAAAAAAAAAAAAAAAAAADAAwBwAAAAAAAAAACAfwAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAIAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAMAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAIADAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

function globe(world, spot, calm, place) {
  // Two layers: the slowly turning globe below, the quick signals above
  const [sky, cv, top] = world.querySelectorAll('canvas'), under = cv.getContext('2d'), over = top.getContext('2d');
  let c = under;
  // Colours are written as rgb(...) so that look.mjs can change them
  const rgb = s => s.match(/\d+/g).map(Number), SEA = rgb('rgb(14,28,42)'), DAY = rgb('rgb(34,54,70)'), AIR = rgb('rgb(44,72,96)');
  const D = Math.PI / 180, { sin, cos, min, max, sqrt, PI } = Math;
  const at = (lat, lon) => [cos(lat * D) * sin(lon * D), sin(lat * D), cos(lat * D) * cos(lon * D)];
  const step = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const HOME = at(place.lat, place.lon);
  const CITIES = [[51.5, -.1], [40.7, -74], [35.7, 139.7], [25.2, 55.3], [48.9, 2.35], [-23.5, -46.6], [6.5, 3.4], [1.35, 103.8], [43.7, -79.4], [52.5, 13.4], [24.7, 46.7], [30, 31.2], [19, 72.8], [-1.3, 36.8], [59.3, 18], [41, 29], [40.4, -3.7], [37.6, 127], [-33.9, 18.4], [55.8, 37.6]].map(p => at(...p)).filter(p => p[0] * HOME[0] + p[1] * HOME[1] + p[2] * HOME[2] < .995);

  // Evenly spread points, kept where the map says land (1.5 degrees per bit); more of them on larger screens
  const raw = atob(LAND), G = PI * (3 - sqrt(5)), P = [];
  const wide = innerWidth > 760, N = wide ? 26000 : 10500;
  // Worked out in small slices, so the page never stops for it; then drawn once, ahead of time
  let made = 0;
  function grow() {
    const t = performance.now();
    while (made < N && (calm || performance.now() - t < 5)) for (const to = min(N, made + 400); made < to; made++) {
      const y = 1 - 2 * (made + .5) / N, r = sqrt(1 - y * y), a = made * G, x = r * sin(a), z = r * cos(a);
      const k = min(119, (90 - Math.asin(y) / D) / 1.5 | 0) * 240 + min(239, (Math.atan2(x, z) / D + 180) / 1.5 | 0);
      if (raw.charCodeAt(k >> 3) >> (k & 7) & 1) P.push(x, y, z);
    }
    if (made < N) setTimeout(grow); else if (!live) calm ? draw() : setTimeout(() => live || draw());
  }

  // Large cities: they light up where it is night
  const TOWNS = [51.5,-.1,48.9,2.3,52.5,13.4,40.4,-3.7,41.9,12.5,52.4,4.9,50.8,4.4,48.2,16.4,52.2,21,50.1,14.4,47.5,19,44.4,26.1,38,23.7,41,29,39.9,32.9,55.8,37.6,59.9,30.3,59.3,18.1,55.7,12.6,60.2,24.9,53.3,-6.3,38.7,-9.1,41.4,2.2,45.5,9.2,43.3,5.4,50.5,30.5,53.9,27.6,
    30,31.2,31.2,29.9,33.5,36.3,31.9,35.9,33.3,44.4,24.7,46.7,21.5,39.2,25.2,55.3,25.3,51.5,29.4,48,35.7,51.4,33.6,-7.6,36.8,3.1,36.8,10.2,32.9,13.2,15.6,32.5,9,38.7,-1.3,36.8,6.5,3.4,5.6,-.2,14.7,-17.4,12,8.5,-4.3,15.3,-8.8,13.2,-26.2,28,-33.9,18.4,-29.9,31,-6.8,39.3,.3,32.6,
    24.9,67,31.5,74.3,28.6,77.2,19,72.8,22.6,88.4,13,80.3,12.9,77.6,17.4,78.5,23.8,90.4,41.3,69.2,43.2,76.9,34.5,69.2,6.9,79.9,
    39.9,116.4,31.2,121.5,23.1,113.3,22.3,114.2,30.6,114.3,30.6,104,29.6,106.5,34.3,108.9,41.8,123.4,37.6,127,35.2,129,35.7,139.7,34.7,135.5,43.1,141.4,25,121.5,14.6,121,21,105.8,10.8,106.7,13.8,100.5,3.1,101.7,1.35,103.8,-6.2,106.8,-7.3,112.7,16.8,96.2,
    -33.9,151.2,-37.8,145,-27.5,153,-32,115.9,-36.8,174.8,
    40.7,-74,42.4,-71.1,38.9,-77,41.9,-87.6,33.7,-84.4,25.8,-80.2,29.8,-95.4,32.8,-96.8,39.7,-105,33.4,-112.1,34,-118.2,37.8,-122.4,47.6,-122.3,43.7,-79.4,45.5,-73.6,49.3,-123.1,51,-114.1,19.4,-99.1,20.7,-103.3,25.7,-100.3,23.1,-82.4,14.6,-90.5,
    4.7,-74.1,10.5,-66.9,-.2,-78.5,-12,-77,-23.5,-46.6,-22.9,-43.2,-15.8,-47.9,-12.9,-38.5,-3.7,-38.5,-34.6,-58.4,-33.4,-70.7,-34.9,-56.2,-25.3,-57.6];
  const LIGHTS = []; for (let i = 0; i < TOWNS.length; i += 2) LIGHTS.push(at(TOWNS[i], TOWNS[i + 1]));

  // Where the sun stands right now
  let sun, sunAt = -1e9;
  const sunNow = () => {
    const d = new Date(), day = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, h = d.getUTCHours() + d.getUTCMinutes() / 60;
    const b = 2 * PI * (day - 81) / 364, eq = 9.87 * sin(2 * b) - 7.53 * cos(b) - 1.5 * sin(b);
    return at(-23.44 * cos(2 * PI * (day + 10) / 365.24), -15 * (h - 12 + eq / 60));
  };

  // The ball itself is shaded small and drawn large, which keeps it soft and cheap
  const Q = 64, ball = document.createElement('canvas'); ball.width = ball.height = Q;
  const bc = ball.getContext('2d'), px = bc.createImageData(Q, Q), nx = new Float32Array(Q * Q * 3);
  for (let j = 0, k = 0; j < Q; j++) for (let i = 0; i < Q; i++, k += 3) {
    let x = (i + .5) / Q * 2 - 1, y = 1 - (j + .5) / Q * 2, r = x * x + y * y;
    if (r > .998) { const m = sqrt(.998 / r); x *= m; y *= m; r = .998; }
    nx[k] = x; nx[k + 1] = y; nx[k + 2] = sqrt(1 - r);
    px.data[k / 3 * 4 + 3] = 255;
  }

  let hx = -999, hy = -999, w, h, R, cx, cy, tilt, rest, dots, live = false, raf = 0, last = 0, clock = 0, born = 0;
  let drag = 0, speed = 0, held = false, idle = 0, sig = [], rings = [], next = 1.2, pick = 0, tickN = 0, light = false, slow = 0, count = 0;

  function size() {
    const s = min(devicePixelRatio || 1, 2); if (w === world.clientWidth && h === world.clientHeight && s === scale) return;
    w = world.clientWidth; h = world.clientHeight;
    const tall = w < h * 1.7 && innerWidth <= innerHeight;
    for (const k of [sky, cv, top]) { k.width = w * s; k.height = h * s; k.getContext('2d').setTransform(s, 0, 0, s, 0, 0); }
    tickN = 0;
    const gap = 84;   // on phones the canvas reaches up behind the buttons, so the glow is never cut
    R = tall ? min(w * .6, (h - gap) * .82, 460) : min(w * .42, h * .63); cx = tall ? w / 2 : w * .66; cy = tall ? R * 1.1 + 6 + gap : R + 84;
    tilt = max(-55, min(55, place.lat - (tall ? 38 : 22))); rest = place.lon - (tall ? 8.5 : 5.5); dots = max(.75, R / 300) * (innerWidth < 761 ? .9 : .7);
    scale = s; side = Math.ceil(R * 2 * s) + 8; land.width = land.height = side; pic = lc.createImageData(side, side); buf = new Uint32Array(pic.data.buffer);
    stars();
    if (!live && made >= N) draw();
  }

  // A few still stars behind it, drawn once
  function stars() {
    const s = sky.getContext('2d'); let k = 7; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647; rnd();
    for (let i = 0; i < w * h / 5200; i++) { const x = rnd() * w, y = rnd() * h, o = rnd(); if (Math.hypot(x - cx, y - cy) < R * 1.1) continue; s.fillStyle = `rgba(210,226,240,${.12 + o * o * .5})`; s.beginPath(); s.arc(x, y, .5 + o * .7, 0, 7); s.fill(); }
  }

  let cl, sl, ct, st;
  const turn = p => { const x = p[0] * cl - p[2] * sl, z = p[0] * sl + p[2] * cl; return [x, p[1] * ct - z * st, p[1] * st + z * ct]; };
  // The land is written dot by dot into a plain picture: thousands of drawn circles were the slowest thing on the site
  const LV = 7, land = document.createElement('canvas'), lc = land.getContext('2d', { willReadFrequently: true }); let pic, buf, side = 0, scale = 0;
  const LAND0 = rgb('rgb(190,212,230)'), LAND1 = rgb('rgb(244,248,254)'), mix = (l, i) => LAND0[i] + (LAND1[i] - LAND0[i]) * l / 6;
  const TONE = Array.from({ length: LV }, (_, l) => [mix(l, 0) | mix(l, 1) << 8 | mix(l, 2) << 16, (.16 + l * .135) * 255]);
  function dot(u, v, r, l) {   // a soft-edged round dot, in the picture's own pixels
    const [rgb, a] = TONE[l], x1 = min(side - 1, u + r + .5 | 0), y1 = min(side - 1, v + r + .5 | 0);
    for (let y = max(0, v - r - .5 | 0); y <= y1; y++) for (let x = max(0, u - r - .5 | 0); x <= x1; x++) {
      const k = r + .5 - sqrt((x + .5 - u) ** 2 + (y + .5 - v) ** 2); if (k <= 0) continue;
      const n = (k < 1 ? k : 1) * a | 0, i = y * side + x; if (n > buf[i] >>> 24) buf[i] = rgb | n << 24;
    }
  }

  function path(from, t) {   // a point on the way from a city to the home place, lifted off the ground
    const d = min(1, from[0] * HOME[0] + from[1] * HOME[1] + from[2] * HOME[2]), o = Math.acos(d), s = sin(o) || 1;
    const a = sin((1 - t) * o) / s, b = sin(t * o) / s, up = 1 + .34 * min(1, o / 1.5) * sin(PI * t);
    return turn([0, 1, 2].map(i => (from[i] * a + HOME[i] * b) * up));
  }
  const seen = q => q[2] > 0 || q[0] * q[0] + q[1] * q[1] > 1;

  function draw() {
    const grow = 1 - (1 - min(1, born / 2.6)) ** 4;
    const yaw = (rest + 26 * sin(clock * 2 * PI / 52) - 170 * (1 - grow) + drag) * D;
    cl = cos(yaw); sl = sin(yaw); ct = cos(tilt * D); st = sin(tilt * D);
    if (performance.now() - sunAt > 3e4) { sun = sunNow(); sunAt = performance.now(); }
    const S = turn(sun), r = R * (.94 + .06 * grow);
    if ((grow < .999 && wide) || held || Math.abs(speed) > 4 || !(tickN++ % (light ? 4 : wide ? 2 : 3))) ground(S, r);
    signals(r, grow);
  }

  function ground(S, r) {
    c = under; c.clearRect(0, 0, w, h);

    // Air around the globe, brighter on the side the sun is on
    const g = c.createRadialGradient(cx + S[0] * r * .05, cy - S[1] * r * .05, r * .97, cx + S[0] * r * .05, cy - S[1] * r * .05, r * 1.2);
    g.addColorStop(0, 'rgba(140,186,220,.42)'); g.addColorStop(.25, 'rgba(120,168,205,.15)'); g.addColorStop(1, 'rgba(120,168,205,0)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.27, 0, 7); c.fill();

    for (let k = 0, i = 0; k < nx.length; k += 3, i += 4) {
      const z = nx[k + 2], day = step(-.2, .95, nx[k] * S[0] + nx[k + 1] * S[1] + z * S[2]) ** 1.6, rim = (1 - z) ** 3;
      for (let q = 0; q < 3; q++) px.data[i + q] = SEA[q] + DAY[q] * day + rim * (AIR[q] + 68 * day);
    }
    bc.putImageData(px, 0, 0);
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(ball, cx - r, cy - r, r * 2, r * 2);
    // Sunlight glinting off the sea, where a mirror would show the sun
    const hz = S[2] + 1, hl = Math.hypot(S[0], S[1], hz) || 1, gx = cx + S[0] / hl * r, gy = cy - S[1] / hl * r, ga = .34 * step(-.5, .35, S[2]);
    if (ga > .01) { const q = c.createRadialGradient(gx, gy, 0, gx, gy, r * .62); q.addColorStop(0, `rgba(190,222,244,${ga})`); q.addColorStop(.35, `rgba(150,196,228,${ga * .36})`); q.addColorStop(1, 'rgba(140,186,220,0)'); c.fillStyle = q; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
    c.restore();

    // The grid of a real globe, barely there
    if (!light) {
      c.strokeStyle = 'rgba(190,216,236,.1)'; c.lineWidth = .8; c.beginPath();
      const line = (f, n) => { let on = false; for (let i = 0; i <= n; i++) { const q = turn(f(i / n)); if (q[2] > .02) { c[on ? 'lineTo' : 'moveTo'](cx + q[0] * r, cy - q[1] * r); on = true; } else on = false; } };
      for (let m = 0; m < 360; m += wide ? 20 : 30) { const sm = sin(m * D), cm = cos(m * D); line(t => { const a = (t * 160 - 80) * D, k = cos(a); return [k * sm, sin(a), k * cm]; }, wide ? 26 : 16); }
      for (let q = -60; q <= 60; q += wide ? 20 : 30) { const k = cos(q * D), y = sin(q * D); line(t => [k * sin(t * 2 * PI), y, k * cos(t * 2 * PI)], wide ? 64 : 36); }
      c.stroke();
    }

    buf.fill(0); const mid = side / 2;
    for (let i = 0; i < P.length; i += 3) {
      const X = P[i], Y = P[i + 1], Z = P[i + 2], z1 = X * sl + Z * cl, z = Y * st + z1 * ct;
      if (z < .04) continue;
      const u = cx + (X * cl - Z * sl) * r, v = cy - (Y * ct - z1 * st) * r;
      if (v > h + 3 || u > w + 3 || u < -3) continue;
      const day = step(-.12, .3, X * sun[0] + Y * sun[1] + Z * sun[2]);
      const near = hx > -900 ? max(0, 1 - ((u - hx) ** 2 + (v - hy) ** 2) / 12100) : 0;
      dot(mid + (u - cx) * scale, mid + (v - cy) * scale, dots * (.62 + .62 * z) * (1 + near * .9) * scale, min(LV - 1, (near * .7 + .46 + .54 * day) * min(1, z * 2.4) * LV | 0));
    }
    lc.putImageData(pic, 0, 0); c.drawImage(land, cx - mid / scale, cy - mid / scale, side / scale, side / scale);

    // City lights in three strengths, each strength drawn in one go
    const lit = [[], [], []];
    for (const L of LIGHTS) {
      const q = turn(L); if (q[2] < .06) continue;
      const a = (1 - step(-.18, .1, L[0] * sun[0] + L[1] * sun[1] + L[2] * sun[2])) * min(1, q[2] * 2.2);
      if (a > .05) lit[min(2, a * 3 | 0)].push(cx + q[0] * r, cy - q[1] * r);
    }
    lit.forEach((b, l) => [[4.2, `rgba(255,196,122,${(l + 1) * .055})`], [1.25, `rgba(255,222,176,${(l + 1) / 3})`]].forEach(([d, f]) => {
      c.fillStyle = f; c.beginPath();
      for (let i = 0; i < b.length; i += 2) { c.moveTo(b[i] + dots * d, b[i + 1]); c.arc(b[i], b[i + 1], dots * d, 0, 6.3); }
      c.fill();
    }));
  }

  function signals(r, grow) {
    c = over; c.clearRect(0, 0, w, h);
    c.lineCap = 'round';
    for (const s of sig) {
      const head = min(1, max(0, s.t)), tail = max(0, s.t - .42), n = 22;
      let p = path(s.from, tail);
      for (let i = 1; i <= n; i++) {
        const q = path(s.from, tail + (head - tail) * i / n);
        if (seen(p) && seen(q)) { c.strokeStyle = `rgba(248,250,252,${(i / n) ** 1.7 * .95})`; c.lineWidth = dots * (.8 + i / n); c.beginPath(); c.moveTo(cx + p[0] * r, cy - p[1] * r); c.lineTo(cx + q[0] * r, cy - q[1] * r); c.stroke(); }
        p = q;
      }
      if (s.t < 1 && seen(p)) { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + p[0] * r, cy - p[1] * r, dots * 2.1, 0, 7); c.fill(); }
    }

    // A satellite on its orbit, hidden while it is behind the globe
    const fly = clock * 2 * PI / 21, orb = a => { const x = cos(a), y = sin(a); return [x * 1.13, y * .74 * 1.13 , y * .673 * 1.13]; };
    let o = orb(fly - .5);
    for (let i = 1; i <= 16; i++) { const q = orb(fly - .5 + i / 32); if (seen(o) && seen(q)) { c.strokeStyle = `rgba(169,192,211,${(i / 16) ** 2 * .6})`; c.lineWidth = dots; c.beginPath(); c.moveTo(cx + o[0] * r, cy - o[1] * r); c.lineTo(cx + q[0] * r, cy - q[1] * r); c.stroke(); } o = q; }
    if (seen(o)) { c.fillStyle = '#F8FAFC'; c.beginPath(); c.arc(cx + o[0] * r, cy - o[1] * r, dots * 1.7, 0, 7); c.fill(); }

    // The home place, with rings lying on the ground around it
    const B = turn(HOME), on = step(.02, .3, B[2]);
    if (on) {
      const u = [cos(place.lon * D), 0, -sin(place.lon * D)], v = [HOME[1] * u[2] - HOME[2] * u[1], HOME[2] * u[0] - HOME[0] * u[2], HOME[0] * u[1] - HOME[1] * u[0]];
      for (const q of rings) {
        const a = q.big * (1 - (1 - q.t) ** 3), ca = cos(a), sa = sin(a);
        c.strokeStyle = `rgba(248,250,252,${(1 - q.t) ** 1.6 * .9 * on})`; c.lineWidth = dots * 1.3; c.beginPath();
        for (let i = 0; i <= 44; i++) { const f = i / 44 * 2 * PI, k = turn([0, 1, 2].map(j => HOME[j] * ca + (u[j] * cos(f) + v[j] * sin(f)) * sa)); c[i ? 'lineTo' : 'moveTo'](cx + k[0] * r, cy - k[1] * r); }
        c.stroke();
      }
      c.fillStyle = `rgba(255,255,255,${on})`; c.beginPath(); c.arc(cx + B[0] * r, cy - B[1] * r, dots * 3.4, 0, 7); c.fill();
    }
    spot.style.opacity = on * step(.97, 1, grow);
    spot.style.transform = `translate(${cx + B[0] * r + 14}px,${cy - B[1] * r - 15}px)`;
  }

  const send = t => { sig.push({ from: CITIES[pick = (pick + 7) % CITIES.length], t }); };
  function frame(now) {
    const real = now - last, dt = min(.05, real / 1000 || 0); last = now;
    // A phone that cannot keep up gets a lighter globe
    if (!light && born > 3) { count++; if (real > 24) slow++; if (count === 90) { light = slow > 40; count = slow = 0; } }
    clock += dt; born += dt;
    if (!held) { drag += speed * dt; speed *= .96 ** (dt * 60); idle += dt; if (idle > 2.2) drag *= .978 ** (dt * 60); }
    if ((next -= dt) < 0 && born > 1.6) { send(0); next = 1.15; }
    for (const s of sig) { const was = s.t; s.t += dt / 1.9; if (was < 1 && s.t >= 1) rings.push({ t: 0, big: .13 }); }
    for (const q of rings) q.t += dt / (q.big > .2 ? 1.8 : 1.2);
    sig = sig.filter(s => s.t < 1.42); rings = rings.filter(q => q.t < 1);
    draw(); raf = live ? requestAnimationFrame(frame) : 0;
  }

  if (calm) { born = 9; sig = [0, 1, 6].map(i => ({ from: CITIES[i], t: 1 })); }
  size(); new ResizeObserver(size).observe(world); grow();
  if (!calm) {
    new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, { threshold: .12 }).observe(world);
    // It can be spun by hand; up and down still scrolls the page
    let x0;
    top.onpointerdown = e => { held = true; x0 = e.clientX; speed = 0; top.setPointerCapture(e.pointerId); };
    top.onpointermove = e => { if (!held) return; const d = (x0 - e.clientX) / R / D; x0 = e.clientX; drag += d; speed = speed * .6 + d * 60 * .4; };
    top.onpointerup = top.onpointercancel = () => { held = false; idle = 0; drag = ((drag + 180) % 360 + 360) % 360 - 180; };
  } else setInterval(draw, 6e4);
  return { near(x, y) { const b = world.getBoundingClientRect(); hx = x - b.left; hy = y - b.top; if (b.bottom < 0 || b.top > innerHeight) hx = -999; }, burst() { if (calm) return; rings.push({ t: 0, big: .5 }); for (let i = 0; i < 5; i++) send(-i * .07); } };
}
