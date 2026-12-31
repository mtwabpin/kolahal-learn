// Chance between two limits: a loop plants flowers, and randint picks how high each one is. A finger pulls the two limits.
visual('programming-random-meadow', (stage) => {
  const W = 360, H = 328, GROUND = 196, LEFT = 10, WIDE = 340, MOST = 60, STEP = 10, TALLEST = 170;
  let count = 24, low = 80, high = 110, seed = 7, runs = 1;

  /** Numbers from 0 to 1 that look like chance, but are the same for the same seed: so a pull at a limit doesn't plant all anew. */
  function chance(start) {
    let s = start * 7919 + 13;
    return () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  }
  /** A whole number from a to b, both possible. */
  const randint = (a, b, u) => a + Math.floor(u * (b - a + 1));
  function meadow() {
    const next = chance(seed);
    next();
    return Array.from({ length: count }, (_, i) => { const u = next(), v = next(); return { i, height: randint(low, high, u), x: randint(0, WIDE, v) }; });
  }

  const svg = stage.svg(W, H, 'A meadow with flowers of different heights, and below it the program that planted them');
  svg.add('rect', { x: 0, y: 0, width: W, height: GROUND + 10, rx: 12, class: 'a plain', style: 'fill:var(--c);fill-opacity:.1' });
  const bounds = svg.group(), plants = svg.group(), pins = svg.group(), code = svg.group();
  svg.add('path', { d: `M0 ${GROUND}Q90 ${GROUND - 7} 180 ${GROUND}T360 ${GROUND}V${GROUND + 2}Q360 ${GROUND + 10} 350 ${GROUND + 10}H10Q0 ${GROUND + 10} 0 ${GROUND + 2}Z`, class: 'd solid plain' });

  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const ruler = code.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
  ruler.remove();
  const written = []; // what puts each number of the code anew
  let pulled = null; // what the number under a finger was before
  /** A line of code at [y]. A part is a text, or a number to pull sideways: { color, label, min, max, step, px, get, set }, a step for each px. */
  function line(y, ...parts) {
    let x = 10;
    for (const part of parts) {
      if (typeof part === 'string') {
        const blank = part.length - part.trimStart().length;
        code.add('text', { x: x + blank * CHAR, y: y + 5, style: MONO }, part.trim());
        x += part.length * CHAR;
        continue;
      }
      const at = part.at = [x + 26, y], { min, max, step = 1, px = 8, get, set } = part;
      code.add('rect', { x: x + 2, y: y - 15, width: 48, height: 30, rx: 10, class: `${part.color} area` });
      code.add('path', { d: `M${x + 9} ${y - 3}l-3 3l3 3M${x + 43} ${y - 3}l3 3l-3 3`, class: part.color });
      const text = code.add('text', { x: x + 26, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` });
      written.push(() => svg.set(text, {}, get()));
      stage.handle({
        at: () => at, way: 'sideways',
        to: (to) => { pulled ??= get(); set(limit(pulled + Math.round((to - at[0]) / px) * step, min, max)); },
        axes: [{ label: part.label, min, max, step, get, set }],
      });
      x += 52;
    }
  }
  /** For the film: a finger pulls a number of the code to [goal]. */
  const pull = (film, { at: [x, y], step = 1, px = 8, get }, goal) => film.move([x, y], [x + (goal - get()) / step * px, y], 1);
  const setLow = (v) => { low = v; high = Math.max(high, v); }, setHigh = (v) => { high = v; low = Math.min(low, v); };
  const N = { label: 'How many flowers', color: 'f', min: 3, max: MOST, px: 4, get: () => count, set: (v) => { count = v; } };
  const A = { label: 'Lowest height', color: 'a', min: 10, max: TALLEST, step: STEP, get: () => low, set: setLow };
  const B = { label: 'Greatest height', color: 'c', min: 10, max: TALLEST, step: STEP, get: () => high, set: setHigh };
  line(230, 'for i in range(', N, '):');
  line(268, '    height = randint(', A, ', ', B, ')');
  line(294, `    x = randint(0, ${WIDE})`);
  line(316, '    flower(x, height)');

  // The limits in the picture: the lower one is held at the left edge, the upper one at the right, so that they can be equal.
  const ends = [[A, 18], [B, W - 18]].map(([part, x]) => {
    const at = () => [x, GROUND - part.get()];
    stage.handle({ at, way: 'upright', to: (_, y) => part.set(limit(snap(GROUND - y, STEP), part.min, part.max)), axes: [part] });
    return { at, line: bounds.add('line', { x1: 0, x2: W, class: `${part.color} dashed` }), halo: pins.add('circle', { r: 14, class: `${part.color} halo` }), grip: pins.add('circle', { r: 8, class: `${part.color} grip` }) };
  });
  const [LOW, HIGH] = [stage.parts.length - 2, stage.parts.length - 1];
  const PETALS = 'M0 0' + Array.from({ length: 5 }, (_, k) => { const a = k / 5 * TAU - Math.PI / 2, x = 5.6 * Math.cos(a), y = 5.6 * Math.sin(a); return `M${round(x - 4.4)} ${round(y)}a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0`; }).join('');
  function draw() {
    if (!stage.held) pulled = null;
    for (const write of written) write();
    plants.clear();
    for (const { i, height, x } of meadow()) {
      const bend = i % 2 ? 5 : -5, X = LEFT + x, top = GROUND - height;
      plants.add('path', { d: `M${X} ${GROUND + 2}Q${X + bend} ${GROUND - height / 2} ${X} ${top}M${X + bend * 0.5} ${GROUND - height * 0.35}q${bend * 1.4} -9 ${bend * 2} -8`, class: 'd', style: 'stroke-width:2' });
      const flower = plants.group({ transform: `translate(${X} ${top}) rotate(${i * 25})` });
      flower.add('path', { d: PETALS, class: `${['c', 'b', 'e', 'a'][i % 4]} solid plain` });
      flower.add('circle', { cx: 0, cy: 0, r: 3.2, class: 'plain', style: 'fill:var(--card)' });
    }
    for (const end of ends) {
      const [x, y] = end.at();
      svg.set(end.line, { y1: y, y2: y });
      for (const c of [end.halo, end.grip]) svg.set(c, { cx: x, cy: y });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => { const [a, b, c] = meadow().map((f) => f.height); return `Heights: ${[a, b, c].filter((h) => h !== undefined).join(', ')}${count > 3 ? ' …' : ''}`; });
  stage.buttons([['Run it again', () => { seed++; runs++; }]]);
  let wide = 0; // the run in which the limits were pulled wide apart
  return {
    checks: {
      even: () => low === high,
      wild: () => { if (!(low <= 30 && high >= 120)) { wide = 0; return false; } wide ||= runs; return runs >= wide + 2; },
      between: () => low === 60 && high === 100,
    },
    solve: {
      even: () => { setLow(110); stage.update(); },
      wild: () => { low = 20; high = 160; stage.update(); seed += 2; runs += 2; stage.update(); },
      between: () => { low = 60; high = 100; stage.update(); },
    },
    film: {
      even: (film) => film.set(LOW, 110),
      wild: async (film) => { await film.set(LOW, 20); await film.set(HIGH, 160); await film.press('Run it again', 0.5); await film.press('Run it again', 0.5); },
      between: async (film) => { await pull(film, A, 60); await pull(film, B, 100); },
    },
  };
});
