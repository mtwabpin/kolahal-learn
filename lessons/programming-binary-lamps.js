// Binary numbers: eight lamps that are tapped on and off, each worth twice the one to its right. A bar adds up the ones that are on.
visual('programming-binary-lamps', (stage) => {
  const W = 360, H = 206, N = 8, SLOT = 44.5, BAR = 158;
  let number = 5, carried = false; // carried: the last press was +1 from 7
  const worth = (i) => 2 ** (N - 1 - i), on = (i) => Math.floor(number / worth(i)) % 2 === 1;
  const flip = (i) => { number += on(i) ? -worth(i) : worth(i); carried = false; };
  const svg = stage.svg(W, H, 'Eight lamps, worth 128, 64, 32, 16, 8, 4, 2 and 1, and a bar with the sum of those that are on');
  stage.view.root.setAttribute('role', 'group'); // the lamps are buttons, so it isn't one picture
  const shapes = svg.group(), X = (i) => 2 + (i + 0.5) * SLOT;
  // A place for each lamp that a keyboard and a screen reader reach too.
  const places = Array.from({ length: N }, (_, i) => {
    const b = svg.add('rect', { x: X(i) - SLOT / 2, y: 0, width: SLOT, height: 128, rx: 10, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `Lamp worth ${worth(i)}`, style: 'pointer-events:all;cursor:pointer' });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); stage.update(); } });
    return b;
  });
  stage.tap((x, y) => { if (y < 130) { flip(limit(Math.floor((x - 2) / SLOT), 0, N - 1)); stage.update(); } });
  function draw() {
    shapes.clear();
    let at = 0;
    const scale = (W - 16) / 255;
    for (let i = 0; i < N; i++) {
      const lit = on(i), x = X(i);
      places[i].setAttribute('aria-checked', lit);
      shapes.add('text', { x, y: 18, class: `middle strong ${lit ? 'b' : 'f'}` }, worth(i));
      if (lit) for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        shapes.add('line', { x1: x + Math.cos(a) * 18, y1: 56 + Math.sin(a) * 18, x2: x + Math.cos(a) * 21, y2: 56 + Math.sin(a) * 21, class: 'b bold' });
      }
      shapes.add('circle', { cx: x, cy: 56, r: 14, class: lit ? 'b solid' : 'f area', style: lit ? '' : 'fill-opacity:.1' });
      shapes.add('text', { x, y: 112, class: 'middle', style: `font-family:var(--mono);font-size:26px;stroke:none;fill:var(${lit ? '--text' : '--muted'})` }, lit ? 1 : 0);
      if (lit) {
        const wide = worth(i) * scale;
        shapes.add('rect', { x: 8 + at * scale, y: BAR - 18, width: Math.max(wide - 1, 1), height: 24, rx: Math.min(3, wide / 3), class: 'b area', style: 'stroke-width:1' });
        at += worth(i);
      }
    }
    shapes.add('rect', { x: 8, y: BAR - 18, width: W - 16, height: 24, rx: 4, class: 'grid' });
    shapes.add('text', { x: 8, y: BAR + 24 }, '0');
    if (number < 200) shapes.add('text', { x: W - 8, y: BAR + 24, class: 'end' }, '255');
    shapes.add('text', { x: limit(8 + number * scale, 34, W - 22), y: BAR + 28, class: 'b strong middle' }, number);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const list = Array.from({ length: N }, (_, i) => i).filter(on).map(worth);
    return list.length > 1 ? `${list.join(' + ')} = **${number}**` : `**${number}**`;
  });
  const by = (d) => () => { carried = d > 0 && number === 7; number = limit(number + d, 0, 255); };
  stage.buttons([['− 1', by(-1)], ['+ 1', by(1)], ['All off', () => { number = 0; carried = false; }]]);
  const set = (v, c = false) => () => { [number, carried] = [v, c]; stage.update(); };
  return {
    checks: { ten: () => number === 10, carry: () => number === 8 && carried, hundred: () => number === 100, most: () => number === 255 },
    solve: { ten: set(10), carry: set(8, true), hundred: set(100), most: set(255) },
    film: {
      hundred: async (film) => {
        if (number) await film.press('All off', 0);
        for (const i of [1, 2, 5]) await film.tap(2 + (i + 0.5) * SLOT, 56);
      },
      // Every lamp that is off.
      most: async (film) => {
        for (let i = 0; i < N; i++) if (!on(i)) await film.tap(2 + (i + 0.5) * SLOT, 56);
      },
    },
  };
});
