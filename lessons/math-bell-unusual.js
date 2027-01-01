// How unusual is that? A melon and an apple hang under two bell curves with scales of their own. Each is pulled along its scale, and what counts is how
// many standard deviations it is from the mean: z. The part of the curve that is at least as far out on the same side is filled.
visual('math-bell-unusual', (stage) => {
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(TAU);
  /** The share below z, by its series. */
  const below = (z) => { let sum = 0, t = z; for (let i = 0; i < 120; i++) { sum += t; t *= z * z / (2 * i + 3); } return 0.5 + phi(z) * sum; };
  // one: units of the drawing for one standard deviation
  const FRUIT = [
    { name: 'melons', color: 'd', mean: 1200, sd: 200, low: 600, high: 1800, step: 20, mid: 184, one: 50, floor: 92, weight: 1300, size: 21 },
    { name: 'apples', color: 'c', mean: 150, sd: 30, low: 60, high: 240, step: 5, mid: 150, one: 36, floor: 236, weight: 155, size: 12 },
  ];
  const z = (f) => (f.weight - f.mean) / f.sd, X = (f, v) => f.mid + (v - f.mean) / f.sd * f.one, TALL = 170;
  const Y = (f, x) => f.floor - phi((x - f.mid) / f.one) * TALL;
  const svg = stage.svg(360, 312, 'Two bell curves, the weights of melons and of apples, with one fruit under each');
  const curve = (f, from, to) => Array.from({ length: 41 }, (_, i) => { const x = from + (to - from) * i / 40; return `${round(x, 1)} ${round(Y(f, x), 1)}`; }).join('L');
  for (const f of FRUIT) {
    const ends = [f.mid - 3.3 * f.one, f.mid + 3.3 * f.one];
    f.tail = svg.add('path', { class: `${f.color} area plain`, style: 'fill-opacity:.55' });
    svg.add('path', { d: `M${curve(f, ...ends)}`, class: 'f bold' });
    svg.add('line', { x1: ends[0], x2: ends[1], y1: f.floor, y2: f.floor, class: 'axis' });
    for (let k = -3; k <= 3; k++) {
      const x = f.mid + k * f.one;
      svg.add('line', { x1: x, x2: x, y1: f.floor - 4, y2: f.floor + 4, class: 'axis' });
      svg.add('text', { x, y: f.floor + 17, class: 'middle' }, f.mean + k * f.sd);
    }
    svg.add('text', { x: f.color === 'd' ? 8 : 354, y: f.floor - 56, class: `${f.color} strong${f.color === 'd' ? '' : ' end'}` }, `${f.name}, g`);
    f.stem = svg.add('line', { y1: f.floor + 22, y2: f.floor + 34, class: `${f.color} bold` });
    f.up = svg.add('line', { y2: f.floor, class: `${f.color} bold` });
    f.ball = svg.add('ellipse', { class: `${f.color} area bold` });
    f.halo = svg.add('circle', { r: 14, class: `${f.color} halo` });
    f.grip = svg.add('circle', { r: 8, class: `${f.color} grip` });
    f.hang = f.floor + (f.color === 'd' ? 46 : 46);
  }
  function draw() {
    for (const f of FRUIT) {
      const x = X(f, f.weight), side = f.weight >= f.mean ? 1 : -1, end = f.mid + side * 3.3 * f.one, r = f.size * Math.cbrt(f.weight / f.mean);
      svg.set(f.tail, { d: `M${x} ${f.floor}L${curve(f, x, end)}L${end} ${f.floor}Z` });
      svg.set(f.up, { x1: x, x2: x, y1: Y(f, x) });
      svg.set(f.ball, { cx: x, cy: f.hang, rx: r * (f.color === 'd' ? 1.2 : 1.05), ry: r * 0.92 });
      for (const g of [f.halo, f.grip]) svg.set(g, { cx: x, cy: f.hang });
      svg.set(f.stem, { x1: x, x2: x, y1: f.hang - r * 0.92 - 5, y2: f.hang - r * 0.92 });
    }
  }
  stage.drawn(draw);
  const words = (f) => { const v = z(f), p = (1 - below(Math.abs(v))) * 100; return `[${f.color}:${f.weight} g:] z ${is(v, 2)}, ${v === 0 ? 'the mean' : `${say(p, 1)}% are ${v > 0 ? 'heavier' : 'lighter'}`}`; };
  stage.numbers(() => `${words(FRUIT[0])} | ${words(FRUIT[1])}`);
  for (const f of FRUIT) {
    const set = (v) => { f.weight = limit(snap(v, f.step), f.low, f.high); };
    stage.handle({ at: () => [X(f, f.weight), f.hang], way: 'sideways', to: (x) => set(f.mean + (x - f.mid) / f.one * f.sd), axes: [{ label: `Weight of the ${f.name === 'melons' ? 'melon' : 'apple'}`, min: f.low, max: f.high, step: f.step, get: () => f.weight, set, say: (v) => `${v} g` }] });
  }
  const at = (a, b) => !stage.held && FRUIT[0].weight === a && (b === undefined || FRUIT[1].weight === b), go = (a, b) => () => { FRUIT[0].weight = a; if (b) FRUIT[1].weight = b; stage.update(); };
  return { checks: { melon: () => at(1600), apple: () => at(1600, 210), light: () => at(1000, 105) }, solve: { melon: go(1600), apple: go(1600, 210), light: go(1000, 105) } };
});
