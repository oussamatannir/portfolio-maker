(() => {
  const main = document.getElementById('main'), root = document.documentElement, nav = document.querySelector('nav');
  const $ = (q, el = main) => el.querySelector(q), $$ = (q, el = main) => [...el.querySelectorAll(q)];
  // The security policy forbids style="" inside written HTML, so those values are set here, right after writing
  const paint = el => $$('[data-css]', el).forEach(e => { e.style.cssText = e.dataset.css; });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = !calm && matchMedia('(hover:hover) and (pointer:fine)').matches;
  // The chosen look: LOOK comes from content.js, WORLD from the place (world/world.js)
  const LOOK = SITE.look, orbits = WORLD.orbit || !!ABOUT.orbit, globeOn = LOOK.ending === 'globe' && SITE.place;
  root.classList.toggle('calmer', LOOK.motion === 'calm');
  const ext = 'target="_blank" rel="noopener"';
  const ARROW = '<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11.5M10.8 5.2 15.6 10l-4.8 4.8"/></svg>';
  const GIT = '<svg class="git" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8a10.4 10.4 0 0 0-3.29 20.27c.52.1.71-.22.71-.5v-1.76c-2.9.63-3.5-1.4-3.5-1.4-.48-1.2-1.16-1.53-1.16-1.53-.95-.64.07-.63.07-.63 1.05.07 1.6 1.08 1.6 1.08.93 1.6 2.44 1.13 3.04.87.09-.68.36-1.14.66-1.4-2.31-.26-4.74-1.15-4.74-5.13 0-1.14.4-2.07 1.07-2.8-.1-.26-.46-1.32.1-2.75 0 0 .88-.28 2.87 1.07a9.9 9.9 0 0 1 5.22 0c1.99-1.35 2.86-1.07 2.86-1.07.57 1.43.21 2.49.1 2.75.67.73 1.08 1.66 1.08 2.8 0 3.99-2.44 4.87-4.76 5.12.38.33.71.96.71 1.94v2.87c0 .28.19.6.72.5A10.4 10.4 0 0 0 12 1.8Z"/></svg>';
  const IN = '<svg class="git" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zm1.78 13.02H3.56V9h3.56zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.23 0z"/></svg>';
  const GMAIL = '<svg class="git" viewBox="52 42 88 66" aria-hidden="true"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/><path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/></svg>';
  const PAUSE = '<svg class="pp" viewBox="0 0 20 20" aria-hidden="true"><path class="p1" d="M6 4v12"/><path class="p1" d="M14 4v12"/><path class="p2" d="M6.5 4.2v11.6L15.6 10z"/></svg>';
  // Button text sits twice in the button, so one can roll away while the other rolls in
  const label = (t, icon = '') => `<span class="lbl"><span class="rl"><span>${t}</span><span aria-hidden="true">${t}</span></span>${icon}</span>`;
  // The mark is written once, in the header of index.html (build.mjs draws it there)
  const seal = document.querySelector('.brand .mark'), MARK = cls => `<svg class="${cls}" viewBox="${seal.getAttribute('viewBox')}" aria-hidden="true">${seal.innerHTML}</svg>`;
  // The figure of the site: the person, or, without a photo, the mark standing in the studio as a lit block
  const ME = SITE.photo, [pw, ph] = ME?.size || [1, 1], esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  root.style.setProperty('--ar', (pw / ph).toFixed(4)); if (!ME) root.classList.add('plain');
  const person = sizes => ME
    ? `<div class="person"><img class="shade" src="assets/shade.webp" alt=""><img class="me" src="assets/me.webp" srcset="assets/me-small.webp ${ME.small || 520}w, assets/me.webp ${pw}w" sizes="${sizes}" width="${pw}" height="${ph}" alt="${esc(ME.alt)}"></div>`
    : `<div class="person block"><i class="shade"></i><i class="edge"></i><span class="face">${MARK('seal')}</span></div>`;
  // The offer (for example "Available for freelance projects"): a drop glides across the glass and wipes one message into the other
  const WORDS = { projects: 'Projects', about: 'About', contact: 'Contact', profile: 'Profile', skills: 'Skills', experience: 'Experience', education: 'Education', view: 'View projects', touch: 'Get in touch', pause: 'Pause previews', play: 'Play previews', ...SITE.words };
  const avail = where => !SITE.offer ? '' : !WORLD.drop ? `<a class="avail ${where}" href="#contact">${SITE.offer[0]}</a>` : `<a class="avail ${where}" href="#contact"><span class="m1">${SITE.offer[0]}</span><span class="m2" aria-hidden="true">${SITE.offer[1]}</span><i class="drop">${ARROW}</i></a>`;
  // Buttons that leave the site: LinkedIn and GitHub have their own symbol, any other name uses its logo from icons.js or an arrow
  const OUT = '<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg>';
  const glyph = n => ({ GitHub: GIT, LinkedIn: IN })[n] || (LOGO[n] ? `<svg class="git" viewBox="0 0 24 24" aria-hidden="true"><path d="${LOGO[n][1]}"/></svg>` : OUT);
  // Symbols: a product's own logo, a line drawing, or a small plain dot when neither exists
  const sign = k => LOGO[k] ? `<svg class="logo" data-css="--c:${LOGO[k][0]}" viewBox="0 0 24 24" aria-hidden="true"><path d="${LOGO[k][1]}"/></svg>` : `<svg class="logo line" viewBox="0 0 24 24" aria-hidden="true">${LINE[k] || '<circle cx="12" cy="12" r="4"/>'}</svg>`;
  // Groups and headings find their drawing by name, or by the kind of word in it (see icons.js)
  const draw = (set, name) => set[name] || set[KINDS.find(([re, k]) => set[k] && re.test(name))?.[1]] || set.other;
  const roll = text => `<div class="roll" aria-hidden="true"><div class="track">${`<span>${text}</span>`.repeat(4)}</div></div>`;


  const next = PROJECTS.length ? ['#projects', WORDS.view] : ['#about', WORDS.about];
  main.innerHTML = `
    <section class="home studio" id="home">
      <div class="set">
        ${WORLD.set({ roll: WORLD.sign || !WORLD.orbit ? '' : roll(SITE.name), person: person('(max-width:760px) 96vw, 72svh') })}
      </div>
      <div class="role" data-in>
        <h1${WORLD.sign ? ' class="vh"' : ''}>${WORLD.sign || WORLD.letters ? SITE.name : SITE.two.map((t, i) => `<span class="part" data-css="width:${SITE.wide[i]}em">${t}</span>`).join(' ')}</h1>
        <p class="lead">${SITE.roles.join(' <span class="bar">|</span> ')}</p>
        ${SITE.line ? `<p class="say">${SITE.line}</p>` : ''}
        ${avail('near')}
      </div>
      <div class="go" data-in>
        ${avail('far')}
        <a class="btn light" href="${next[0]}">${label(next[1], ARROW)}</a>
      </div>
    </section>`;
  paint(main); root.classList.toggle('object', !!ME?.object); WORLD.start?.();
  // Long names go on two lines, and long names and titles get smaller letters, instead of running into the figure
  const long = SITE.name.length > 20 && / /.test(SITE.name); root.classList.toggle('long', long);
  root.style.setProperty('--name', Math.min(1, 14 / parseFloat(getComputedStyle(root).getPropertyValue('--broad')) / (long ? Math.max(Math.ceil(SITE.name.length / 2), ...SITE.name.split(' ').map(w => w.length)) : SITE.name.length)));
  root.style.setProperty('--mail', Math.max(.68, Math.min(1, 27 / CONTACT.email.length))); root.style.setProperty('--lead', Math.min(1, 31 / SITE.roles.join(' | ').length));
  // The offer is as wide as its longer message
  const TEXT = getComputedStyle(root).getPropertyValue('--text').split(',')[0];
  const fit = () => { if (!SITE.offer || !WORLD.drop) return; const c = document.createElement('canvas').getContext('2d'); c.font = '550 15px ' + TEXT; root.style.setProperty('--offer', Math.ceil(Math.max(...SITE.offer.map(t => c.measureText(t).width)) * .985 + 82) + 'px'); };
  fit(); document.fonts.load('550 15px ' + TEXT).then(fit);

  // The key phrases of the summary are bold
  const keys = (ABOUT.keys || []).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const ink = t => keys.length ? t.replace(new RegExp(keys.join('|'), 'g'), '<b>$&</b>') : t;

  // The first screen is shown first; everything below it is built a moment later
  let built = false;
  function build() {
  if (built) return; built = true;
  // What a project shows: a silent clip, a still picture, or its name set large when there is nothing to show
  const media = p => p.media === 'clip' ? `<video data-src="assets/clips/${p.id}.mp4" data-poster="assets/clips/${p.id}-poster.webp" muted loop playsinline preload="none" aria-label="${esc(p.alt)}"></video>`
    : p.media === 'still' ? `<img class="still" src="assets/clips/${p.id}-poster.webp" alt="${esc(p.alt)}" loading="lazy" width="1200" height="750">` : `<span class="cover" aria-hidden="true">${p.name}</span>`;
  // How a project is presented: on a laptop, as a framed print, or as a large plain picture
  const frame = p => LOOK.show === 'laptops' ? `<span class="stage studio"><span class="lap"><span class="lid">${media(p)}</span><span class="base"></span></span></span>` : `<span class="${LOOK.show === 'prints' ? 'print' : 'pic'}">${media(p)}</span>`;
  const tile = p => { const act = p.action || (/github\.com/.test(p.href) ? 'GitHub' : 'Live site'), t = p.href ? 'a' : 'div';
    return `
        <li class="show"><${t} class="tile" ${p.href ? `href="${p.href}" ${ext} aria-label="${esc(p.name)}, ${esc(p.type)}. ${act === 'GitHub' ? 'Open on GitHub' : 'Open: ' + esc(act)}"` : ''} ${p.tint ? `data-css="--tint:${p.tint}"` : ''}>
          ${frame(p)}
          <span class="cap"><strong>${p.name}</strong><span class="type">${p.type}</span>${p.note ? `<span class="note">${p.note}</span>` : ''}${p.href ? `<span class="btn line">${label(act, glyph(act))}</span>` : ''}</span>
        </${t}></li>`; };
  const list = rows => `<ul class="edu">${rows.map(([a, b, c]) => `<li><i></i><strong>${a}</strong><span>${b}</span>${c ? `<span class="when">${c}</span>` : ''}</li>`).join('')}</ul>`;
  const PAGES = {
    profile: ABOUT.profile?.length && `<p class="open">${ink(ABOUT.profile[0])}</p><div class="facts">${ABOUT.profile.slice(1).map(([h, t]) => `<div class="cell"><h3>${h}<svg class="sym" viewBox="0 0 24 24" aria-hidden="true">${draw(LINE, h)}</svg></h3><p>${ink(t)}</p></div>`).join('')}</div>`,
    skills: ABOUT.skills?.length && `<ul class="spec">${ABOUT.skills.map(([a, b]) => `<li class="cell"><svg class="sign" viewBox="0 0 24 24" aria-hidden="true">${draw(SIGN, a)}</svg><strong>${a}</strong><span class="items">${b.split(', ').map((w, i) => `<span data-css="--i:${i}">${sign(w)}${w}</span>`).join(' ')}</span></li>`).join('')}</ul>`,
    experience: ABOUT.experience?.length && list(ABOUT.experience),
    education: ABOUT.education?.length && list(ABOUT.education)
  }, shown = Object.keys(PAGES).filter(k => PAGES[k]);
  const side = WORLD.panel({ person: person('(max-width:760px) 60vw, 30vw'), big: ME ? MARK('big') : '' });
  main.insertAdjacentHTML('beforeend', `
    ${PROJECTS.length ? `<section class="projects" id="projects"><div class="in">
      <div class="top">
        <h2 class="rise"><span>${WORDS.projects}</span></h2>
        ${PROJECTS.some(p => p.media === 'clip') ? `<button class="pause" aria-pressed="false">${PAUSE}<span class="say2">${WORDS.pause}</span></button>` : ''}
      </div>
      <ul class="work as-${LOOK.show}">${PROJECTS.map(tile).join('')}
      </ul></div>
    </section>` : ''}

    <section class="about" id="about">
      <div class="portrait show">
        <div class="panel studio">${side.inside}${side.same ? side.figure : ''}</div>
        ${orbits ? `<svg class="path" viewBox="-100 -100 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-100 0A100 100 0 0 1 100 0"/></svg>` : ''}
        ${side.same ? '' : `<div class="figure">${side.figure}</div>`}
        ${orbits ? `<svg class="path near" viewBox="-100 -100 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-100 0A100 100 0 0 0 100 0"/></svg>
        ${'<i class="moon"></i>'.repeat(5)}` : ''}
      </div>
      <div class="words">
        <div class="head"><h2 class="rise"><span>${WORDS.about}</span></h2>
          <p class="links">${CONTACT.links.slice(0, 3).map(([n, u]) => `<a href="${u}" ${ext} aria-label="${n}">${glyph(n)}</a>`).join('')}</p></div>
        <div class="tabs" role="tablist" aria-label="${WORDS.about}" ${shown.length < 2 ? 'hidden' : ''}><i class="thumb"></i>
          ${shown.map((k, i) => `<button role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${WORDS[k]}</button>`).join('')}
        </div>
        <div class="pages">
          ${shown.map((k, i) => `<div role="tabpanel" id="p-${k}" aria-labelledby="t-${k}" ${i ? 'hidden' : ''}>${PAGES[k]}</div>`).join('')}
        </div>
      </div>
    </section>

    <section class="contact ends-${LOOK.ending}${globeOn ? '' : ' bare'}" id="contact">
      <div class="reach">
        ${SITE.offer ? `<p class="lead">${SITE.offer[0]}.</p>` : ''}
        <h2 class="rise"><span>${WORDS.touch}</span></h2>
        <div class="post">
          <a class="mail" href="mailto:${CONTACT.email}"><svg class="env" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14.5" rx="3"/><path class="flap" d="M3.5 7l8.5 6.500L20.5 7"/></svg><span>${CONTACT.email.replace('@', '<wbr>@')}</span></a>
          <button class="copy" aria-label="Copy the address"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="c1"><rect x="8.5" y="8.5" width="12" height="12" rx="3"/><path d="M15.5 8.500V6a2.5 2.5 0 0 0-2.5-2.500H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.500h2.5"/></g><path class="c2" pathLength="1" d="M5 12.500l4.5 4.500L19 7.5"/></svg></button>
          ${CONTACT.gmail === false ? '' : `<a class="btn light" data-gmail href="https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT.email}" ${ext}>${label('Open Gmail', GMAIL)}</a>`}
        </div>
        <div class="row">
          ${CONTACT.links.map(([n, u]) => `<a class="btn line" href="${u}" ${ext}>${label(n, glyph(n))}</a>`).join('')}
        </div>
      </div>
      ${globeOn ? `<div class="world"><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas><p class="spot">${SITE.place.name} <time></time></p></div>` : LOOK.ending === 'night' && WORLD.night ? '<div class="scene"></div>' : '<i class="glow"></i>'}
    </section>`);
  paint(main); WORLD.sections?.(main); paint(main);

  // Swaps a piece of text by rolling the old one up and the new one in
  const swap = async (el, put) => {
    if (calm || !el.animate) return put();
    await el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], { duration: 140, easing: 'ease-in' }).finished.catch(() => {});
    put();
    el.animate([{ transform: 'translateY(80%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
  };

  // A drop of glass: its leading edge runs ahead, the rest catches up
  const slide = (el, x, w) => {
    const cs = getComputedStyle(el), x0 = new DOMMatrix(cs.transform).e, w0 = parseFloat(cs.width) || 0;
    el.flow?.cancel(); el.style.width = w + 'px'; el.style.transform = `translateX(${x}px)`;
    if (calm || !el.animate || !w0 || (Math.abs(x0 - x) < 1 && Math.abs(w0 - w) < 1)) return;
    const right = x > x0, l = x0 + (x - x0) * (right ? .22 : .82), r = x0 + w0 + (x + w - x0 - w0) * (right ? .82 : .22);
    el.flow = el.animate([
      { transform: `translateX(${x0}px)`, width: w0 + 'px', easing: 'cubic-bezier(.45,0,.7,.8)' },
      { transform: `translateX(${l}px) scaleY(.86)`, width: r - l + 'px', offset: .32, easing: 'cubic-bezier(.16,1.15,.35,1)' },
      { transform: `translateX(${x}px)`, width: w + 'px' }], 640);
  };

  /* ---- Menu: a marker slides to the section on screen, and the bar takes on its colours ---- */
  const links = $$('a', nav), pill = $('.pill', nav), home = $('.home'), parts = ['projects', 'about', 'contact'].map(id => document.getElementById(id)).filter(Boolean);
  const bar = document.querySelector('meta[name=theme-color]');
  let now, under, held = 0, busy = false;
  const lens = a => {
    if (a) { if (!nav.classList.contains('on')) { pill.flow?.cancel(); pill.style.width = 0; } slide(pill, a.offsetLeft, a.offsetWidth); }
    nav.classList.toggle('on', !!a);
  };
  // With a mouse, the marker comes to the link under it and goes back when the mouse leaves
  if (mouse) {
    links.forEach(l => l.addEventListener('pointerenter', () => { nav.classList.add('try'); lens(l); }));
    nav.addEventListener('pointerleave', () => { nav.classList.remove('try'); lens(links.find(l => l.hasAttribute('aria-current'))); });
  }
  const mark = name => {
    if (name === now) return; now = name;
    const a = links.find(l => l.hash === '#' + name);
    links.forEach(l => l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    lens(a);
  };
  const tones = Object.fromEntries([['home', 'bar'], ['contact', 'bar-end'], ['page', 'page']].map(([k, v]) => [k, getComputedStyle(root).getPropertyValue('--' + v).trim()]));
  const rim = WORLD.sections ? $('.rim')?.clientHeight || 0 : 0;   // the first section has an outline of its own, and the first screen shows through above it
  const measure = () => parts.map(p => parseFloat(getComputedStyle(p).scrollMarginTop) || 0); let starts = measure();
  const look = () => {
    busy = false;
    const tops = parts.map(p => p.getBoundingClientRect().top), last = y => parts[tops.filter(t => t <= y).length - 1]?.id || 'home';
    const u = tops[0] > 34 - rim / 2 ? 'home' : last(34) === 'home' ? parts[0].id : last(34);   // that outline belongs to the first section only
    if (u !== under) { under = u; root.dataset.under = u; bar.content = tones[u] || tones.page; }
    home.classList.toggle('gone', tops[0] <= -rim);
    // A section that has just arrived at the top is the current one, however short it is
    if (performance.now() > held) mark((parts.find((p, i) => Math.abs(tops[i] - starts[i]) < 12) || {}).id || last(innerHeight * .45));
  };
  const watch = () => { if (!busy) { busy = true; requestAnimationFrame(look); } };
  addEventListener('scroll', watch, { passive: true });
  addEventListener('scrollend', () => { held = 0; watch(); });
  addEventListener('resize', () => { now = 0; starts = measure(); watch(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.matches('.skip')) return;
    held = performance.now() + 1500; setTimeout(watch, 1550); mark(a.hash.slice(1));
    // Whatever is passed on the way, and the title at the end, is already in place when it comes by
    if (a.hash === '#about' || a.hash === '#contact') $$('.work .pre').forEach(e => e.classList.remove('pre'));
    $$(a.hash + ' .rise').forEach(e => e.classList.remove('pre'));
  });

  /* ---- Things settle into place once, as they are reached ---- */
  if (!calm) {
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
    $$('.show,.rise,#p-profile .open,#p-profile .cell').forEach(e => { e.classList.add('pre'); seen.observe(e); });
  }

  /* ---- A tap plays the whole press, even a very quick one ---- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn,.tile,.tabs button,nav a,.avail,.links a'); if (!b) return;
    b.classList.add('hit');
    const off = ev => { ['pointerup', 'pointercancel'].forEach(t => removeEventListener(t, off)); setTimeout(() => b.classList.remove('hit'), ev.type === 'pointerup' ? 260 : 0); };
    ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, off));
  });

  /* ---- Project previews play by themselves while they are on screen ---- */
  {
    const vids = $$('video'), btn = $('.pause') || document.createElement('button'), word = $('.say2') || btn, vis = new Set();
    let off = calm;
    const sync = () => vids.forEach(v => !off && vis.has(v) ? v.play().catch(() => {}) : v.pause());
    const say = () => { btn.setAttribute('aria-pressed', off); word.textContent = off ? WORDS.play : WORDS.pause; };
    const near = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const v = e.target; near.unobserve(v);
      v.muted = true;
      if (!off) v.src = v.dataset.src;
    }), { rootMargin: '60% 0px' });
    const view = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); sync(); }, { threshold: innerWidth < 761 ? .6 : .35 });
    const begin = () => vids.forEach(v => { v.poster = v.dataset.poster; v.style.background = `url(${v.dataset.poster}) center/cover`; near.observe(v); view.observe(v); });   // the home photo loads first, then every still, so no screen is ever black
    document.readyState === 'complete' ? begin() : addEventListener('load', begin);
    btn.onclick = () => { off = !off; if (!off) vids.forEach(v => { if (!v.src && vis.has(v)) v.src = v.dataset.src; }); sync(); btn.setAttribute('aria-pressed', off); swap(word, say); };
    say();
  }

  /* ---- About: the marker slides, the text follows from the same side ---- */
  {
    // Five small glass tiles travel around the figure: behind it, then in front of it. They carry the logos of the group in focus
    const box = $('.portrait'), moons = $$('.moon', box), all5 = (ABOUT.skills || []).flatMap(([, b]) => b.split(', ')), drawn = k => LOGO[k] || LINE[k], usual = (ABOUT.orbit || [...all5.filter(k => LOGO[k]), ...all5.filter(k => LINE[k])]).filter(drawn).slice(0, 5);
    if (!usual.length) { moons.splice(0).forEach(m => m.remove()); $$('.path', box).forEach(p => p.remove()); }
    const load = names => moons.forEach((m, i) => {
      const k = names[i % names.length], on = i < names.length; if (m.dataset.k === k && m.on === on) return;
      m.dataset.k = k; m.on = on;
      const put = () => { m.innerHTML = `<b>${sign(k)}</b>`; paint(m); m.style.visibility = on ? '' : 'hidden'; };
      if (calm || !m.firstChild) return put();
      m.firstChild.animate([{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 180, delay: i * 40, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { put(); m.firstChild.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' }); }, () => {});
    });
    const orbit = () => {
      const w = box.clientWidth, h = box.clientHeight, a = w * .5 - 14, b = h * .085, T = 26000, n = 36, tilt = -.1;
      moons.forEach((m, i) => {
        m.getAnimations().forEach(x => x.cancel());
        const at = t => { const x = Math.cos(t) * a, y = Math.sin(t) * b; return `translate(${(x - y * tilt).toFixed(1)}px,${(y + x * tilt).toFixed(1)}px) scale(${(.86 + .2 * Math.sin(t)).toFixed(3)})`; };
        const from = i / moons.length * 2 * Math.PI;
        if (calm) { m.style.transform = at(from + .3); m.style.zIndex = Math.sin(from + .3) > 0 ? 4 : 1; return; }
        m.run = m.animate(Array.from({ length: n + 1 }, (_, k) => ({ transform: at(k / n * 2 * Math.PI) })), { duration: T, iterations: Infinity, delay: -T * i / moons.length });
        m.z = 0;
      });
    };
    // Nothing here moves while it is off screen; in front or behind is decided a few times a second
    let here = false;
    const rest = () => { box.classList.toggle('away', !here); moons.forEach(m => here ? m.run?.play() : m.run?.pause()); };
    const depth = () => moons.forEach(m => { const t = m.run?.effect.getComputedTiming().progress ?? 0, z = t < .5 ? 4 : 1; if (m.z !== z) m.style.zIndex = m.z = z; });
    load(usual); orbit(); new ResizeObserver(() => { orbit(); if (!calm) rest(); }).observe(box);
    if (!calm) {
      setInterval(() => here && depth(), 200);
      new IntersectionObserver(([e]) => { here = e.isIntersecting; rest(); if (here) depth(); }).observe(box);
      new IntersectionObserver(([e]) => $('.words').classList.toggle('away', !e.isIntersecting)).observe($('.words'));
    }
    // Skills: the light walks from row to row, its symbol moves and its logos take their own colours; a tap or the mouse holds it
    const wall = $('.spec'), groups = wall ? $$('li', wall) : [], items = groups.map(g => $$('.items>span', g).map(e => e.textContent)); let spot = -1, hold = 0, near = false, open = false;
    const light = i => { spot = i; groups.forEach((g, k) => g.classList.toggle('lit', k === i)); const own = i < 0 ? [] : items[i].filter(drawn).slice(0, 5); load(own.length ? own : usual); };
    const check = () => {
      const was = open; open = !!wall && near && !wall.closest('[hidden]'); if (open === was) return;
      if (!open) return light(-1);
      hold = performance.now() + 3400; setTimeout(() => open && spot < 0 && light(0), 700);
    };
    if (wall) new IntersectionObserver(([e]) => { near = e.isIntersecting; check(); }).observe(wall);
    if (!calm && wall) setInterval(() => { if (open && spot >= 0 && performance.now() > hold) light((spot + 1) % groups.length); }, 3000);
    groups.forEach((g, i) => { g.onclick = () => { light(i); hold = performance.now() + 7000; }; if (mouse) { g.onpointerenter = () => { light(i); hold = 1e12; }; g.onpointerleave = () => { hold = performance.now() + 1500; }; } });

    const all = $$('[role=tab]'), thumb = $('.thumb'), pages = $('.pages'), page = t => document.getElementById(t.getAttribute('aria-controls'));
    let cur = all[0];
    const place = () => slide(thumb, cur.offsetLeft, cur.offsetWidth);
    const go = t => {
      if (t === cur) return;
      const side = all.indexOf(t) > all.indexOf(cur) ? 1 : -1; cur = t;
      all.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; page(x).hidden = x !== t; });
      place(); check();
      if (calm || !pages.animate) return;
      const o = { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' };
      $$('.open, .cell, .edu li', page(t)).forEach((e, i) => e.animate([{ opacity: 0, transform: `translate(${side * 22}px,12px)` }, { opacity: 1, transform: 'none' }], { ...o, delay: i * 45, fill: 'backwards' }));
    };
    all.forEach((t, i) => {
      t.onclick = () => go(t);
      t.onkeydown = e => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (step) { const n = all[(i + step + all.length) % all.length]; go(n); n.focus(); } };
    });
    addEventListener('resize', place); document.fonts.ready.then(() => requestAnimationFrame(() => { place(); now = 0; watch(); }));
  }

  /* ---- Contact ---- */
  {
    const time = $('time'), b = $('[data-gmail]'), place = SITE.place;
    // Setting up a clock for another time zone can hold a phone up for half a second, so a background worker keeps it
    const clock = (say, zone) => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit' }), t = () => say(f.format(new Date())); t(); setInterval(t, 5000); };
    const show = t => { if (time.textContent !== t) time.textContent = t; };
    const tick = () => { try { const w = new Worker(URL.createObjectURL(new Blob([`(${clock})(t => postMessage(t), ${JSON.stringify(place.zone)})`]))); w.onmessage = e => show(e.data); w.onerror = () => clock(show, place.zone); } catch { clock(show, place.zone); } };
    let world; const scene = $('.contact .scene');
    const start = () => world ||= scene ? (WORLD.night(scene), paint(scene), { burst() {} }) : globeOn ? (tick(), globe($('.world'), $('.spot'), calm, place)) : { burst() {} };
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: '40% 0px' }).observe($('.contact'));
    setTimeout(start, 3500);   // ready before anyone gets there
    // On a phone the button opens the Gmail app itself; without the app, the phone's own mail app
    const words = b ? $$('.rl span', b) : [], copy = $('.copy');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(CONTACT.email); } catch { return location.href = 'mailto:' + CONTACT.email; }
      copy.classList.add('done'); copy.setAttribute('aria-label', 'Address copied'); setTimeout(() => { copy.classList.remove('done'); copy.setAttribute('aria-label', 'Copy the address'); }, 2200);
    };
    if (b) b.onclick = e => {
      const ua = navigator.userAgent, web = b.href, say = t => swap($('.rl', b), () => words.forEach(w => { w.textContent = t; }));
      say('Opening Gmail'); clearTimeout(b.back); b.back = setTimeout(() => say('Open Gmail'), 2600);
      if (/Android/i.test(ua)) { e.preventDefault(); location.href = `intent:${CONTACT.email}#Intent;action=android.intent.action.SENDTO;scheme=mailto;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(web)};end`; }
      else if (/iPhone|iPad|iPod/i.test(ua)) {
        e.preventDefault();
        const t = setTimeout(() => { if (!document.hidden) location.href = 'mailto:' + CONTACT.email; }, 2500);
        ['blur', 'pagehide'].forEach(k => addEventListener(k, () => clearTimeout(t), { once: true }));
        location.href = 'googlegmail://co?to=' + CONTACT.email;
      }
    };
    $$('.contact .btn, .mail, .copy').forEach(a => a.addEventListener('click', () => start().burst()));
    if (mouse && SITE.effects?.lamp !== false) lamp((x, y) => world?.near?.(x, y), WORLD.lamp);
  }

  }

  /* ---- The availability drop crosses by itself now and then, and at once under the mouse ---- */
  $$('.avail').forEach(a => {
    if (calm) return;
    let over = false; const go = v => a.classList.toggle('over', v);
    setInterval(() => { if (!over && scrollY < innerHeight && !document.hidden) go(!a.classList.contains('over')); }, 4200);
    if (mouse) { a.addEventListener('pointerenter', () => { over = true; go(true); }); a.addEventListener('pointerleave', () => { over = false; go(false); }); }
  });

  /* ---- The name: every letter keeps its own place, so its weight can change without moving the others ---- */
  const h1 = $('h1'), FAT = 680; let chars = [], ready = false;
  function letters() {
    if (calm || ready || !h1.animate) return; ready = true;
    if (!WORLD.letters) { if (mouse) sway(); return; }
    if (long) { if (mouse) sway(); return; }
    const t = h1.firstChild, em = parseFloat(getComputedStyle(h1).fontSize), text = t.data, r = document.createRange();
    const left = i => { r.setStart(t, i); r.setEnd(t, i + 1); return r.getBoundingClientRect(); };
    const box = [...text].map((c, i) => left(i)), end = box.at(-1).right;
    h1.setAttribute('aria-label', text);
    h1.innerHTML = `<span aria-hidden="true">${[...text].map((c, i) => `<span class="ch" data-css="width:${(((box[i + 1]?.left ?? end) - box[i].left) / em).toFixed(4)}em">${c}</span>`).join('')}</span>`;
    paint(h1); chars = $$('.ch', h1);
    if (mouse) sway();
  }
  // Letter by letter it rises and gains its weight
  const write = wait => chars.forEach((c, i) => c.animate([
    { opacity: 0, transform: 'translateY(55%)', fontWeight: 200 }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none', fontWeight: FAT }],
    { duration: 1150, delay: wait + i * 38, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));

  /* ---- Mouse only: the studio answers it a little. Letters nearby grow bolder, the photo, the name behind it
          and the light shift apart, and project screens lean towards it ---- */
  function sway() {
    const home = $('.home'), at = chars.map(() => FAT); let mx = -999, my = -999, px = 0, py = 0, tx = 0, ty = 0, raf = 0, spots = null;
    const lean = WORLD.lean(home);
    const tick = () => {
      let busy = false;
      px += (tx - px) * .07; py += (ty - py) * .07;
      if (Math.abs(tx - px) + Math.abs(ty - py) > .002) busy = true;
      lean(px, py);
      spots ||= chars.map(c => { const b = c.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
      chars.forEach((c, i) => {
        const d = Math.hypot(spots[i][0] - mx, (spots[i][1] - my) * 1.2), goal = FAT + 130 * Math.max(0, 1 - d / 150) ** 1.5, n = at[i] + (goal - at[i]) * .16;
        if (Math.abs(goal - n) > 1) busy = true;
        if (Math.abs(n - at[i]) > .3) { at[i] = n; c.style.fontWeight = n | 0; }
      });
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { raf ||= requestAnimationFrame(tick); };
    home.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; tx = mx / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; wake(); });
    home.addEventListener('pointerleave', () => { mx = my = -999; tx = ty = 0; wake(); });
    ['resize', 'scroll'].forEach(t => addEventListener(t, () => { spots = null; }, { passive: true }));
  }
  /* ---- Mouse only: the cursor is the studio lamp. Light pools around it, screens and rows catch it,
          the land on the globe glows under it, and buttons are drawn a little towards it ---- */
  function lamp(globeAt, pool1) {
    // The light is one tiny picture that the graphics chip stretches, so moving it costs next to nothing
    const pool = document.createElement('canvas'), pc = pool.getContext('2d'); pool.className = 'lamp'; pool.width = pool.height = 128;
    const g = pc.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 0], [.05, 0], [.2, .09], [.36, .133], [1, .133]].forEach(([k, a]) => g.addColorStop(k, `rgba(15,40,61,${a})`));
    pc.fillStyle = g; pc.fillRect(0, 0, 128, 128); if (pool1) document.body.append(pool);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, lean = null, pull = null, row = null;
    const tick = () => { x += (tx - x) * .13; y += (ty - y) * .13; pool.style.transform = `translate(${x}px,${y}px)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(tick) : 0; };
    const clear = (e, ...v) => e && v.forEach(k => e.style.removeProperty(k));
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (!pool.classList.contains('on')) { x = e.clientX; y = e.clientY; pool.classList.add('on'); }
      tx = e.clientX; ty = e.clientY; raf ||= requestAnimationFrame(tick);
      const t = e.target instanceof Element ? e.target : root;
      const card = t.closest('.tile,.portrait'); if (card !== lean) clear(lean, '--rx', '--ry'); lean = card;
      if (card) { const b = card.getBoundingClientRect(); card.style.setProperty('--ry', ((tx - b.left) / b.width - .5).toFixed(3)); card.style.setProperty('--rx', ((ty - b.top) / b.height - .5).toFixed(3)); }
      const cell = t.closest('.cell'); row = cell;
      if (row) { const b = row.getBoundingClientRect(); row.style.setProperty('--mx', tx - b.left + 'px'); row.style.setProperty('--my', ty - b.top + 'px'); }
      const m = pool1 && t.closest('.btn,.avail,.links a,.brand,.copy') || null; if (m !== pull) clear(pull, 'translate'); pull = m;
      if (m) { const b = m.getBoundingClientRect(), k = n => Math.max(-7, Math.min(7, n * .16)); m.style.translate = `${k(tx - b.left - b.width / 2)}px ${k(ty - b.top - b.height / 2)}px`; }
      globeAt(tx, ty);
    }, { passive: true });
    document.addEventListener('mouseleave', () => { pool.classList.remove('on'); clear(lean, '--rx', '--ry'); clear(pull, 'translate'); lean = pull = null; globeAt(-999, -999); });
  }
  // The moving name runs faster while the page is being scrolled
  if (!calm && $('.home .track') && CSS.supports('animation-timeline:view()')) {
    const run = $('.home .track').getAnimations()[0]; let y = scrollY, v = 0, raf = 0;
    const tick = () => { v += (Math.min(9, Math.abs(scrollY - y) * .35) - v) * .18; y = scrollY; run.updatePlaybackRate(1 + v); raf = v > .05 ? requestAnimationFrame(tick) : (run.updatePlaybackRate(1), 0); };
    if (run) addEventListener('scroll', () => { if (scrollY < innerHeight && !raf) { y = scrollY; raf = requestAnimationFrame(tick); } }, { passive: true });
  }

  // The opening: a dark studio and a lit monogram, then the lights come on and the monogram becomes the logo
  async function opening() {
    if (!root.classList.contains('opening')) return;
    try { sessionStorage.intro = 1; } catch {}
    const box = document.querySelector('.intro'), ot = box.querySelector('.ot'), logo = document.querySelector('.brand .mark');
    const all = [], E = 'cubic-bezier(.16,1,.3,1)', S = 'cubic-bezier(.7,0,.2,1)';
    let over = false;
    const end = () => { if (over) return; over = true; build(); all.forEach(a => a.cancel()); root.classList.remove('opening'); box.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(t => removeEventListener(t, end, true)); };
    ['pointerdown', 'keydown', 'wheel'].forEach(t => addEventListener(t, end, true));
    setTimeout(end, 8000);   // whatever happens, the site is never left behind the opening
    const run = (el, frames, duration, delay = 0, easing = E) => { const a = el.animate(frames, { duration, delay, easing, fill: 'both' }); all.push(a); return a.finished.catch(() => {}); };
    const metal = box.querySelector('.metal'), photo = main.querySelector('.me');
    run(ot, [{ transform: 'scale(1.09)' }, { transform: 'none' }], 1500);
    await run(metal, [{ maskPosition: '80% 0', webkitMaskPosition: '80% 0' }, { maskPosition: '0% 0', webkitMaskPosition: '0% 0' }], 1050, 0, 'cubic-bezier(.3,.3,.2,1)');
    await Promise.race([Promise.all([photo?.decode().catch(() => {}), document.fonts.load('680 20px ' + getComputedStyle(root).getPropertyValue('--display').split(',')[0])]), new Promise(r => setTimeout(r, 2500))]);
    if (over) return;
    build(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));   // built while the lit monogram stands still
    if (over) return;
    const a = ot.getBoundingClientRect(), b = logo.getBoundingClientRect();
    const to = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})`;
    run(box.querySelector('.dark'), [{ opacity: 1 }, { opacity: 0 }], 620, 60, 'cubic-bezier(.4,0,.3,1)');
    run(box.querySelector('.bloom'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: .9, offset: .35 }, { opacity: 0, transform: 'scale(1.3)' }], 900, 0, 'ease-out');
    run(metal, [{ opacity: 1 }, { opacity: 0 }], 200, 70, 'linear');
    run(box.querySelector('.inked'), [{ opacity: 0 }, { opacity: 1 }], 170, 0, 'linear');
    const land = run(ot, [{ transform: 'none' }, { transform: to }], 900, 120, S);
    run(main.querySelector('.home .person'), [{ transform: 'translate(-50%,7%)', opacity: 0 }, { opacity: 1, offset: .42 }, { transform: 'translate(-50%,0)', opacity: 1 }], 1250, 430);
    run(main.querySelector('.home .roll'), [{ transform: 'translateX(34vw)', opacity: 0 }, { transform: 'none', opacity: 1 }], 1300, 180);
    letters(); write(560);
    const rest = [nav, ...main.querySelectorAll('.home [data-in] > :not(h1)')].filter(e => e.offsetWidth > 2);
    rest.forEach((e, i) => run(e, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 750, 720 + i * 80));
    await land;
    if (over) return;
    root.classList.remove('opening'); box.hidden = true;   // the real logo takes over in the same place
    await Promise.all(all.map(x => x.finished.catch(() => {})));
    end();
  }

  // Painted places come in by themselves the first time: the light falls in, the paper opens, the sun rises (styles in world.css)
  if (!calm && !WORLD.letters && SITE.effects?.opening !== false && scrollY < 9 && location.hash.length < 2) { let seen = 0; try { seen = sessionStorage.intro; sessionStorage.intro = 1; } catch {} if (!seen) { root.classList.add('enter'); setTimeout(() => root.classList.remove('enter'), 3200); } }

  document.querySelector('.skip').onclick = e => { e.preventDefault(); main.focus(); };
  const kind = performance.getEntriesByType('navigation')[0]?.type;
  if (location.hash.length > 1 || (kind && kind !== 'navigate')) {
    build();
    const aim = kind === 'navigate' && document.getElementById(location.hash.slice(1));
    if (aim && aim !== $('.home')) aim.scrollIntoView();
  } else if (!root.classList.contains('opening')) requestAnimationFrame(() => setTimeout(build));
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('glide')));   // from here on, jumps glide
  document.fonts.load('680 20px ' + getComputedStyle(root).getPropertyValue('--display').split(',')[0]).then(() => { if (!root.classList.contains('opening')) { letters(); if (scrollY < 9) write(0); } });
  opening();
})();
