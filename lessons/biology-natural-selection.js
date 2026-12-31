// Natural selection: beetles of many colors on a ground, and the finger is the bird. Those that are left have young of
// nearly their own color. Below, how many beetles there are of each color.
visual('biology-natural-selection', (stage) => {
  const COUNT = 24, EATEN = 10, GROUNDS = [0.04, 0.96], SPREAD = 0.1;
  // Chance from a fixed start, so that it goes the same way each time the lesson is opened.
  let seed = 11;
  const random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const bell = () => (random() + random() + random() + random() - 2) * 1.73; // near a normal distribution
  let beetles = [], generation = 1, ground = 0;

  /** 24 beetles of these colors (0 yellow to 1 blue), each somewhere in a place of its own. */
  function settle(shades) {
    const places = Array.from({ length: COUNT }, (_, i) => i);
    for (let i = COUNT - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [places[i], places[k]] = [places[k], places[i]]; }
    beetles = shades.map((shade, i) => ({ shade, x: 32 + 59 * (places[i] % 6) + 12 * (random() - 0.5), y: 28 + 47 * Math.floor(places[i] / 6) + 10 * (random() - 0.5), turn: Math.floor(random() * 360) }));
  }
  settle(Array.from({ length: COUNT }, (_, i) => limit((i + 0.5) / COUNT + 0.05 * bell(), 0, 1)));
  const left = () => EATEN - (COUNT - beetles.length), mean = () => beetles.reduce((s, b) => s + b.shade, 0) / beetles.length;
  function eat(beetle) {
    beetles = beetles.filter((b) => b !== beetle);
    if (left() > 0) return;
    // The young: each has the color of one that is left, a little changed.
    settle(Array.from({ length: COUNT }, () => limit(beetles[Math.floor(random() * beetles.length)].shade + SPREAD * bell(), 0, 1)));
    generation++;
  }
  /** A bird that isn't you: it finds those that differ from the ground more often, but not always. */
  function bird() {
    for (let n = left(); n > 0; n--) {
      const weight = (b) => 0.02 + Math.abs(b.shade - GROUNDS[ground]) ** 2;
      let at = random() * beetles.reduce((s, b) => s + weight(b), 0);
      eat(beetles.find((b) => (at -= weight(b)) <= 0) ?? beetles.at(-1));
    }
  }

  const svg = stage.svg(360, 274, 'Beetles from yellow to blue on a ground, and how many there are of each color');
  const color = (shade, part) => `color-mix(in srgb, color-mix(in oklab, var(--info) ${round(shade * 100, 0)}%, var(--warn)) ${part}%, var(--card))`;
  const field = svg.add('rect', { x: 0, y: 0, width: 360, height: 196, rx: 20 }), all = svg.group();
  function draw() {
    field.style.cssText = `stroke:none;fill:${color(GROUNDS[ground], 58)}`;
    all.clear();
    for (const { shade, x, y, turn } of beetles) {
      const g = all.group({ transform: `translate(${x} ${y}) rotate(${turn})` }), edge = `stroke:${color(shade, 82)};stroke-width:1.6`;
      g.add('path', { d: 'M-6 -8l-4 -5M0 -9v-6M6 -8l4 -5M-6 8l-4 5M0 9v6M6 8l4 5', style: edge });
      g.add('circle', { cx: 12, cy: 0, r: 5.5, style: `fill:${color(shade, 78)};stroke:none` });
      g.add('ellipse', { cx: 0, cy: 0, rx: 13, ry: 9.5, style: `fill:${color(shade, 58)};${edge}` });
      g.add('path', { d: 'M-13 0H9', style: edge });
    }
    // How many of each color: a small disc for each, in ten columns.
    const bins = Array.from({ length: 10 }, () => 0);
    for (let i = 0; i < 10; i++) all.add('rect', { x: 10 + 34 * i, y: 251, width: 34, height: 9, style: `fill:${color((i + 0.5) / 10, 80)};stroke:none` });
    for (const { shade } of [...beetles].sort((a, b) => a.shade - b.shade)) {
      const bin = Math.min(9, Math.floor(shade * 10)), n = bins[bin]++;
      all.add('circle', { cx: 15 + 34 * bin + 8 * (n % 4), cy: 244 - 8 * Math.floor(n / 4), r: 3.5, style: `fill:${color(shade, 80)};stroke:none` });
    }
    const gx = 10 + 340 * GROUNDS[ground];
    all.add('path', { d: `M${gx} 248V270`, style: 'stroke:var(--text);stroke-width:3' });
    all.add('text', { x: ground ? gx - 8 : gx + 8, y: 273, class: ground ? 'end' : '', style: 'fill:var(--text)' }, 'the ground');
  }
  stage.drawn(draw);
  stage.numbers(() => `Generation **${generation}** | ${left()} more to pick`);
  stage.tap((x, y) => {
    const near = beetles.map((b) => [Math.hypot(b.x - x, b.y - y), b]).sort((a, b) => a[0] - b[0])[0];
    if (y < 196 && near[0] < 30) { eat(near[1]); stage.update(); }
  });
  const times = (n) => { for (let i = 0; i < n; i++) bird(); };
  stage.choice({ label: 'The ground', options: ['Yellow sand', 'Blue slate'], get: () => ground, set: (i) => { ground = i; } });
  stage.buttons([['A bird picks', () => times(1)], ['5 generations', () => times(5)]]);
  const near = (far) => Math.abs(mean() - GROUNDS[ground]) < far;
  const until = (i) => () => { ground = i; for (let n = 0; n < 60 && !near(0.16); n++) bird(); stage.update(); };
  return {
    checks: { first: () => generation > 1, sand: () => generation > 2 && ground === 0 && near(0.17), slate: () => ground === 1 && near(0.17) },
    solve: { first: () => { times(1); stage.update(); }, sand: until(0), slate: until(1) },
  };
});
