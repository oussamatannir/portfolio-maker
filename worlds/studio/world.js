/* Studio. What the page asks of every place:
   set(parts): what stands on the first screen · sign: the large name is the visible one, and the heading is there for screen readers only
   start(box), sections(main), night(box): draw · lean(box): what answers the mouse */
const WORLD = {
  letters: true, drop: true, lamp: true, figure: true, orbit: true,
  set: ({ roll, person }) => `<i class="glow"></i>${roll}${person}`,
  panel: ({ person, big }) => ({ inside: `<i class="glow"></i>${big}`, figure: person }),
  lean(home) {
    const [back, me, glow, shade] = ['.roll', '.person', '.glow', '.shade'].map(q => home.querySelector(q));
    return (x, y) => { me.style.translate = `${-x * 9}px ${-y * 3}px`; back.style.translate = `${x * 22}px 0`; glow.style.translate = `${x * 20}% ${y * 14}%`; shade.style.translate = `${-x * 34}px ${-y * 12}px`; };
  }
};
