// Why the Sun burns evenly: the finger makes it a little smaller or larger and lets go. Smaller means hotter, and a hotter core makes much more energy than the Sun loses, so it swells back.
visual('earth-star-thermostat', (stage) => {
  // x is the width compared with today. The whole Sun is taken to shrink and swell evenly: the heat of the core goes as 1 ÷ x and its density as 1 ÷ x³.
  // Two protons join about as density · heat⁴, so the energy made goes as 1 ÷ x⁷. What is lost stays nearly the same: it is taken as 1.
  const LOW = 0.9, HIGH = 1.1;
  let x = 1, fuel = true, from = null, back = 0, wait = 0;
  const made = (v) => (fuel ? v ** -7 : 0), heat = () => 15.7 / x;

  const W = 360, H = 318, SUN = [180, 66];
  const svg = stage.svg(W, H, 'Above, the Sun. Below, a chart: the energy it makes falls steeply with its width, and the energy it loses is a level line');
  const glow = svg.add('circle', { cx: SUN[0], cy: SUN[1], style: 'fill:#ffcf4d;fill-opacity:.35;stroke:none' }), ball = svg.add('circle', { cx: SUN[0], cy: SUN[1], style: 'fill:#ffcf4d;stroke:none' });
  const today = svg.add('circle', { cx: SUN[0], cy: SUN[1], r: 42, class: 'f dashed' }), core = svg.add('circle', { cx: SUN[0], cy: SUN[1], style: 'fill:#e8503a;stroke:none' });
  svg.add('text', { x: 246, y: 62 }, 'today\'s size'); svg.add('path', { d: 'M242 58L224 62', class: 'f' });
  const plot = stage.plot({ svg, x: [LOW, HIGH], y: [0, 2.2], box: [36, 142, 344, 280], xStep: 0.05, yStep: 1, numbers: false });
  for (const v of [0.9, 0.95, 1, 1.05]) svg.add('text', { x: plot.X(v), y: 310, class: 'middle' }, `${round(v * 100, 0)}%`);
  for (const v of [1, 2]) svg.add('text', { x: 26, y: plot.Y(v) + 4, class: 'end' }, String(v));
  svg.add('text', { x: 36, y: 132 }, 'energy each second, today = 1');
  svg.add('text', { x: 344, y: 310, class: 'end' }, 'width');
  const curve = plot.curve(made, 'c bold');
  plot.curve(() => 1, 'b bold');
  const makes = svg.add('text', { class: 'c strong' }, 'made'), loses = svg.add('text', { x: 340, y: plot.Y(1) - 8, class: 'b strong end' }, 'lost');
  const gap = svg.arrow('d bold'), ghost = svg.add('circle', { r: 6, class: 'f dashed' });
  const grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];

  function draw() {
    const X = plot.X(x), Y = plot.Y(made(x)), size = 42 * (1 + (x - 1) * 4.2);
    svg.set(ball, { r: size }); svg.set(glow, { r: size + 6 * limit(made(x), 0, 2) + 2 });
    svg.set(core, { r: size * 0.25, 'fill-opacity': limit(0.45 + (1 - x) * 5, 0.1, 1) });
    svg.show(today, Math.abs(x - 1) > 0.012);
    curve.redo(made);
    svg.set(makes, fuel ? { x: plot.X(0.919), y: plot.Y(1.9), class: 'c strong' } : { x: plot.X(1.02), y: plot.Y(0) - 10, class: 'c strong' });
    for (const g of grip) svg.set(g, { cx: X, cy: Y });
    svg.show(ghost, from !== null && Math.abs(from - x) > 0.008);
    if (from !== null) svg.set(ghost, { cx: plot.X(from), cy: plot.Y(made(from)) });
    svg.show(makes, Math.abs(x - (fuel ? 0.93 : 1.035)) > 0.03);
    const way = made(x) > 1 ? 1 : -1;
    gap.show(false);
    if (Math.abs(made(x) - 1) > 0.1 && x > LOW + 0.02) gap.to(X + way * 18, Y, X + way * 46, Y, 10);
  }
  stage.drawn(draw);
  stage.numbers(() => `${say(x * 100, 0)}% wide | makes ${is(made(x), 2).replace('= ', '')} × what it loses | core ≈ ${say(heat(), 1)} million K | ${Math.abs(made(x) - 1) < 0.02 ? 'in balance' : made(x) > 1 ? '[d:swells]' : x <= LOW ? '[d:goes on shrinking]' : '[d:shrinks]'}`);
  /** One step back to the balance. It takes the real Sun millions of years. */
  function step(dt) {
    const over = limit(made(x) - 1, -1, 1.1), to = x + (0.08 * over + 0.014 * Math.sign(over)) * dt;
    if (fuel && (to - 1) * (x - 1) <= 0) { if (from !== null) back = from < 0.955 ? -1 : from > 1.045 ? 1 : back; x = 1; return false; }
    x = Math.max(LOW, to);
    return x > LOW;
  }
  const settle = () => { for (let k = 0; k < 20000 && step(1 / 60); k++); };
  let timer = 0;
  const go = (pause) => {
    wait = pause;
    if (!stage.calm) return motion.go();
    clearTimeout(timer);
    timer = setTimeout(() => { if (!stage.held) { settle(); stage.update(); } }, pause * 1000);
  };
  const motion = stage.motion((dt) => {
    if ((wait -= dt) > 0) return;
    if (!step(dt)) motion.rest();
    stage.update();
  }, { go: false });
  stage.ends.push(() => clearTimeout(timer));
  const put = (v) => { x = from = limit(round(v, 3), LOW, HIGH); back = 0; go(stage.held ? 0.15 : 0.9); };
  stage.handle({
    at: () => [plot.X(x), plot.Y(made(x))], way: 'sideways', to: (px) => put(plot.xAt(px)),
    axes: [{ label: 'The width of the Sun, today = 100%', min: LOW, max: HIGH, step: 0.01, get: () => x, set: put, say: (v) => `${say(v * 100, 0)}%` }],
  });
  stage.choice({ label: 'What is in the core', options: ['Hydrogen left', 'Hydrogen used up'], get: () => (fuel ? 0 : 1), set: (k) => {
    if (fuel === !k) return;
    fuel = !k; from = null; back = 0;
    go(0.4);
  } });
  const solve = (v, left = true) => () => { motion.rest(); fuel = left; x = from = v; back = 0; settle(); stage.update(); };
  const pull = (film, v) => film.move([plot.X(x), plot.Y(made(x))], [plot.X(v), plot.Y(made(v))], 1.3);
  return {
    checks: { small: () => back === -1 && fuel && !stage.held, large: () => back === 1 && fuel && !stage.held, empty: () => !fuel && x <= LOW + 0.005 && !stage.held },
    solve: { small: solve(0.94), large: solve(1.07), empty: solve(1, false) },
    film: {
      small: async (film) => { await pull(film, 0.93); await film.wait(2); },
      large: async (film) => { await pull(film, 1.08); await film.wait(2.6); },
      empty: async (film) => { await film.press('Hydrogen used up', 3); },
    },
  };
});
