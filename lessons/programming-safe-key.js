// A second key: codes on a strip of time that a finger pulls along, and a phone that is brought to the real site or to one that looks like it.
visual('programming-safe-key', (stage) => {
  const W = 360, H = 322, CODES = ['418 203', '905 771', '062 348', '733 590'], PER = 2.9, TILE = 30 * PER, STRIP = 24;
  const DOORS = [{ y: 166, name: 'library.example', real: true }, { y: 262, name: 'library-card.example', real: false }], HOME = [66, 214];
  let way = 0, time = 8, door = -1, phone = null; // way: 0 a code, 1 a passkey. door: where the phone is, or −1. phone: its place under a finger
  const seen = new Set();
  const window_ = () => Math.min(3, Math.floor(time / 30)), place = (d) => (d < 0 ? HOME : [144, DOORS[d].y]);
  const svg = stage.svg(W, H, 'A strip with the codes of two minutes, a phone, and two sites: the real one and one that looks like it');
  const shapes = svg.group(), over = svg.group(), X = (s) => 6 + s * PER;
  /** What happens at door [d]: two lines and a color. */
  function answer(d) {
    if (door !== d) return [['asks who you are', 'Log in'], 'f'];
    if (way === 1) return DOORS[d].real ? [['signature fits', 'You are in'], 'd'] : [['no key for this name', 'It gets nothing'], 'd'];
    return DOORS[d].real ? [[`its own: ${CODES[window_()]}`, 'You are in'], 'd'] : [[`now has ${CODES[window_()]}`, 'It gets in as you'], 'c'];
  }
  function draw() {
    if (!stage.held) { phone = null; if (door >= 0) seen.add(`${way}${door}`); }
    for (const g of [shapes, over]) g.clear();
    if (way === 0) {
      shapes.add('text', { x: 10, y: 15 }, `Time: 10:${String(Math.floor(time / 60)).padStart(2, '0')}:${String(Math.floor(time % 60)).padStart(2, '0')}`);
      shapes.add('text', { x: W - 10, y: 15, class: 'end' }, 'a new code every 30 s');
      CODES.forEach((c, k) => {
        const on = k === window_(), x = X(k * 30);
        shapes.add('rect', { x: x + 1, y: STRIP, width: TILE - 2, height: 44, rx: 8, class: `${on ? 'b' : 'f'} area plain`, style: on ? '' : 'fill-opacity:.12' });
        if (on) shapes.add('rect', { x: x + 1, y: STRIP + 38, width: Math.max(0, X(time) - x - 1), height: 6, rx: 3, class: 'b solid plain' });
        shapes.add('text', { x: x + TILE / 2, y: STRIP + 27, class: `middle ${on ? 'strong' : ''}`, style: `stroke:none;${on ? 'fill:var(--text)' : ''}` }, c);
      });
      over.add('line', { x1: X(time), x2: X(time), y1: STRIP + 38, y2: STRIP + 52, class: 'e heavy' });
      over.add('circle', { cx: X(time), cy: STRIP + 62, r: 14, class: 'e halo' });
      over.add('circle', { cx: X(time), cy: STRIP + 62, r: 8, class: 'e grip' });
    } else {
      shapes.add('text', { x: W / 2, y: 32, class: 'middle strong' }, 'The passkey is kept under the site\'s name.');
      shapes.add('text', { x: W / 2, y: 54, class: 'middle' }, 'The phone compares the name by itself.');
    }
    DOORS.forEach((d, i) => {
      const [[one, two], c] = answer(i), y = d.y - 42;
      shapes.add('rect', { x: 182, y, width: 172, height: 84, rx: 14, class: `${c} ${c === 'f' ? '' : 'area bold'}` });
      shapes.add('text', { x: 268, y: y + 22, class: 'middle', style: 'fill:var(--text);font-weight:600;stroke:none' }, d.name);
      shapes.add('text', { x: 268, y: y + 46, class: 'middle', style: 'fill:var(--text);stroke:none' }, one);
      shapes.add('text', { x: 268, y: y + 69, class: `middle strong ${c === 'f' ? '' : c}`, style: 'stroke:none' }, two);
    });
    // The phone, with what it shows.
    const [x, y] = phone ?? place(door), w = 84, h = 104;
    over.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 14, class: 'e bold', style: 'fill:var(--card)' });
    over.add('text', { x, y: y - 30, class: 'middle' }, 'Your phone');
    if (way === 0) {
      over.add('text', { x, y: y - 8, class: 'middle strong b', style: 'stroke:none' }, CODES[window_()]);
      over.add('text', { x, y: y + 9, class: 'middle' }, `${30 - Math.floor(time % 30)} s left`);
    } else {
      over.add('text', { x, y: y - 9, class: 'middle strong d', style: 'stroke:none' }, 'key for');
      over.add('text', { x, y: y + 9, class: 'middle d', style: 'stroke:none;font-size:12px' }, 'library.ex…');
    }
    over.add('circle', { cx: x, cy: y + 31, r: 14, class: 'e halo' });
    over.add('circle', { cx: x, cy: y + 31, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  const clock = stage.handle({ at: () => [X(time), STRIP + 62], way: 'sideways', to: (x) => { time = limit((x - 6) / PER, 0, 119); },
    axes: [{ label: 'Time in seconds', min: 0, max: 119, step: 1, get: () => Math.round(time), set: (v) => { time = v; } }] });
  const doorAt = (x, y) => (x < 100 ? -1 : y < 214 ? 0 : 1);
  stage.handle({ at: () => { const [x, y] = phone ?? place(door); return [x, y + 31]; }, to: (x, y) => { phone = [limit(x, 46, 150), limit(y - 31, 150, 266)]; door = doorAt(...phone); },
    axes: [{ label: 'The phone is', min: -1, max: 1, step: 1, get: () => door, set: (v) => { door = Math.round(v); phone = null; }, say: (v) => (v < 0 ? 'with you' : `at ${DOORS[v].name}`) }] });
  stage.choice({ label: 'The second key', options: ['Code', 'Passkey'], get: () => way, set: (i) => { way = i; door = -1; phone = null; clock.show(i === 0); } });
  const rests = (w, d) => way === w && !stage.held && door === d;
  const set = (w, d) => () => { if (way !== w) { way = w; clock.show(w === 0); } seen.add(`${w}${d}`); door = d; phone = null; stage.update(); };
  const grip = (d) => { const [x, y] = place(d); return [x, y + 31]; };
  return {
    checks: { next: () => way === 0 && !stage.held && window_() > 0, fake: () => rests(0, 1), both: () => seen.has('10') && rests(1, 1) },
    solve: { next: () => { time = 42; stage.update(); }, fake: set(0, 1), both: () => { set(1, 0)(); set(1, 1)(); } },
    film: {
      next: async (film) => { await film.set(0, 42); },
      fake: async (film) => { await film.move(grip(door), grip(1)); },
      both: async (film) => { await film.press('Passkey'); await film.move(grip(-1), grip(0)); await film.wait(0.3); await film.move(grip(0), grip(1)); },
    },
  };
});
