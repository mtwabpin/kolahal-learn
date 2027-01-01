// Nothing changes by itself: each place in the triangle is a mix of red, pink and white flowers. A finger pulls the population there, and a generation of seeds
// takes it to the curve, straight up or down. The share of the two versions of the gene, left to right, stays as it was.
visual('biology-pool-mixing', (stage) => {
  const L = 34, R = 326, FLOOR = 196, TOP = 18, X = (w) => L + w * (R - L), Y = (pink) => FLOOR - pink * (FLOOR - TOP);
  let white = 0.3, pink = 0.1, born = 0, from = [0.3, 0.1]; // the share of the white version, the share of pink flowers, generations since a finger put it there
  const curve = (w) => 2 * w * (1 - w);
  /** Chance mixes pollen and egg cells: w² white, (1 − w)² red, and the rest pink. */
  function seeds() { pink = curve(white); born++; }
  function put(w, h) {
    white = snap(limit(w, 0.02, 0.98), 0.01);
    // No more pink ones than there are copies of the rarer version for.
    pink = snap(limit(h, 0, 2 * Math.min(white, 1 - white)), 0.01);
    born = 0;
    from = [white, pink];
  }
  const svg = stage.svg(360, 316, 'A triangle with a curve in it. Its corners are all red, all white and all pink flowers, and a point shows the mix. Below, 40 flowers in this mix');
  svg.add('path', { d: `M${X(0)} ${Y(0)}L${X(0.5)} ${Y(1)}L${X(1)} ${Y(0)}Z`, class: 'f', style: 'fill:var(--tile)' });
  svg.add('path', { d: Array.from({ length: 31 }, (_, i) => `${i ? 'L' : 'M'}${round(X(i / 30), 1)} ${round(Y(curve(i / 30)), 1)}`).join(''), class: 'a heavy' });
  svg.add('text', { x: 6, y: FLOOR + 25, class: 'c' }, 'all red');
  svg.add('text', { x: 354, y: FLOOR + 25, class: 'end' }, 'all white');
  svg.add('text', { x: X(0.5) + 22, y: 18, class: 'c' }, 'all pink');
  const way = svg.arrow('e bold'), plumb = svg.add('line', { class: 'e dashed' }), start = svg.add('circle', { r: 5, class: 'e' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const petals = (x, y, r = 5.2) => Array.from({ length: 5 }, (_, i) => { const a = (i / 5 - 0.25) * TAU, px = x + r * 0.95 * Math.cos(a), py = y + r * 0.95 * Math.sin(a); return `M${round(px - r * 0.62, 1)} ${round(py, 1)}a${round(r * 0.62, 1)} ${round(r * 0.62, 1)} 0 1 0 ${round(r * 1.24, 1)} 0a${round(r * 0.62, 1)} ${round(r * 0.62, 1)} 0 1 0 ${round(-r * 1.24, 1)} 0`; }).join('');
  const LOOKS = ['fill:var(--bad);stroke:var(--bad);stroke-width:1', 'fill:color-mix(in srgb, var(--bad) 32%, white);stroke:var(--bad);stroke-width:1', 'fill:white;stroke:var(--muted);stroke-width:1'];
  const flowers = Array.from({ length: 40 }, (_, i) => svg.add('path', { d: petals(22 + 16.6 * (i % 20), i < 20 ? 268 : 290) }));
  const words = ['red', 'pink', 'white'].map((_, i) => svg.add('text', { x: [14, 180, 346][i], y: 246, class: `${['c', 'c middle', 'end'][i]}` }));
  function draw() {
    const x = X(white), y = Y(pink), red = 1 - white - pink / 2, pale = white - pink / 2;
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    svg.set(plumb, { x1: x, x2: x, y1: y, y2: FLOOR });
    const far = Math.abs(Y(from[1]) - y);
    svg.show(start, born > 0 && far > 12);
    svg.set(start, { cx: x, cy: Y(from[1]) });
    way.to(x + 20, Y(from[1]), x + 20, far > 12 ? y : Y(from[1]));
    const a = Math.round(red * 40), b = Math.round((red + pink) * 40);
    flowers.forEach((f, i) => svg.set(f, { style: LOOKS[i < a ? 0 : i < b ? 1 : 2] }));
    [red, pink, pale].forEach((v, i) => svg.set(words[i], {}, `${['red', 'pink', 'white'][i]} ${round(v * 100, 1)}%`));
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [X(white), Y(pink)], to: (x, y) => put((x - L) / (R - L), (FLOOR - y) / (FLOOR - TOP)),
    axes: [
      { label: 'Share of the white version', min: 0.02, max: 0.98, step: 0.01, get: () => white, set: (v) => put(v, pink), say: (v) => `${round(v * 100, 0)}%` },
      { label: 'Share of pink flowers', min: 0, max: 1, step: 0.01, get: () => pink, set: (v) => put(white, v), say: (v) => `${round(v * 100, 0)}%` },
    ],
  });
  stage.numbers(() => `${born ? `Generation **${born}**` : 'At the start'} | [e:white version] ${round(white * 100, 0)}% | pink ${round(pink * 100, 0)}%`);
  stage.buttons([['One generation of seeds', seeds]]);
  const middle = () => from[0] >= 0.2 && from[0] <= 0.8;
  return {
    checks: {
      none: () => born >= 1 && from[1] <= 0.03 && middle(),
      again: () => born >= 3,
      still: () => born === 1 && middle() && Math.abs(from[1] - curve(from[0])) <= 0.03 && from[1] > 0,
    },
    solve: {
      none: () => { put(0.4, 0); seeds(); stage.update(); },
      again: () => { while (born < 3) seeds(); stage.update(); },
      still: () => { put(0.7, 0.42); seeds(); stage.update(); },
    },
    film: {
      none: async (film) => { await film.set(0, 0.4, 0); await film.press('One generation of seeds', 1); },
      again: async (film) => { await film.press('One generation of seeds', 0.4); await film.press('One generation of seeds', 0.6); },
      still: async (film) => { await film.set(0, 0.7, 0.42); await film.press('One generation of seeds', 1); },
    },
  };
});
