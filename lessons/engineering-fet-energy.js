// A gate drives a wire. Each time a finger pulls the input down and up again, the wire is filled with charge and emptied, and all the energy the supply gave has become heat.
visual('engineering-fet-energy', (stage) => {
  const C = 1, SLOW = [0.18, 0.72]; // fF, and the time constant in the seconds of the drawing: wide transistors and narrow ones
  let input = 1, supply = 1, kind = 0, level = 0, cycles = 0, begun = 0;
  // Level of the wire in V. What the supply had given when the input last moved, in fJ, and the levels then and when the counting began.
  let given = 0, from = 0, first = 0;
  const goal = () => (input ? 0 : supply), stored = () => C * level ** 2 / 2;
  /** What the supply has given: its voltage times the charge that moved. What isn't in the wire has become heat. */
  const taken = () => given + (input ? 0 : supply * C * (level - from));
  const heat = () => taken() - stored() + first;
  const still = () => Math.abs(level - goal()) < 1e-6;
  function flip(to) {
    if (to === input) return;
    given = taken();
    from = level;
    input = to;
    if (!to) { if (level < 0.02) begun = 1; } else if (begun && level > supply * 0.98) begun = 2; else begun = 0;
    if (stage.calm) finish(); else run.go();
  }
  /** The wire is full or empty: a whole cycle counts when it is empty again. */
  function finish() { level = goal(); if (input && begun === 2) { cycles++; begun = 0; } }
  function clear() { [cycles, begun, first] = [0, 0, 0]; level = from = goal(); first = stored(); given = 0; }

  const W = 360, H = 306, LOW = 262, TALL = 150, UNIT = 52, svg = stage.svg(W, H, 'A gate of two transistors that fills and empties a wire, and bars for the energy');
  // The input: up is 1, down is 0.
  const IN = (v) => (v ? 96 : 214);
  svg.add('path', { d: `M34 ${IN(1)}V${IN(0)}`, class: 'axis' });
  svg.add('text', { x: 10, y: IN(1) + 5, class: 'strong b' }, '1');
  svg.add('text', { x: 10, y: IN(0) + 5, class: 'strong b' }, '0');
  svg.add('text', { x: 34, y: 66, class: 'middle' }, 'input');
  const wire = svg.add('path', { class: 'b bold', style: 'fill:none' });
  const body = svg.group();
  // The wire as a vessel: its height is the voltage.
  svg.add('rect', { x: 148, y: LOW - TALL - 14, width: 54, height: TALL + 14, rx: 6, class: 'f bold', style: 'fill:none' });
  const fill = svg.add('rect', { x: 149.5, width: 51, class: 'd area plain' }), mark = svg.add('path', { class: 'f dashed' });
  const volt = svg.add('text', { x: 175, y: LOW + 20, class: 'middle strong d' });
  svg.add('text', { x: 175, y: 84, class: 'middle' }, 'the wire');
  // The energy: what was taken, and where it is.
  svg.add('path', { d: `M232 ${LOW}H352`, class: 'axis' });
  const bars = ['b', 'c', 'd'].map((c) => svg.add('rect', { width: 44, x: c === 'b' ? 240 : 300, class: `${c} area` })), cuts = svg.add('path', { class: 'c' });
  svg.add('text', { x: 262, y: LOW + 20, class: 'middle b' }, 'taken');
  svg.add('text', { x: 322, y: LOW + 20, class: 'middle c' }, 'heat');
  const sums = ['b', 'c'].map((c, i) => svg.add('text', { x: i ? 322 : 262, class: `middle strong ${c}` }));
  const halo = svg.add('circle', { cx: 34, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 34, r: 8, class: 'b grip' });
  let hand = null;
  const at = () => hand ?? IN(input);

  function draw() {
    const busy = !still(), up = !input;
    body.clear();
    const wide = kind ? 2.5 : 5;
    // Each transistor, with its channel as wide as it is, and red while it gets warm.
    for (const [y, p] of [[112, true], [224, false]]) {
      const on = p ? up : !up, d = `M112 ${y - 30}V${y - 13}H100M112 ${y + 30}V${y + 13}H100`;
      if (on && busy) body.add('circle', { cx: 104, cy: y, r: 27, class: 'c area plain' });
      body.add('path', { d, class: `${on ? 'd' : 'f'} bold`, style: 'fill:none' });
      body.add('path', { d: on ? `M100 ${y - 15}V${y + 15}` : `M100 ${y - 16}V${y - 8}M100 ${y - 4}V${y + 4}M100 ${y + 8}V${y + 16}`, class: on ? 'd' : 'f', style: `stroke-width:${on ? wide : 2.5}` });
      body.add('path', { d: `M92 ${y - 13}V${y + 13}`, class: 'b bold' });
      if (p) body.add('circle', { cx: 87, cy: y, r: 4, class: 'b bold', style: 'fill:none' });
    }
    body.add('path', { d: 'M112 142V194M112 168H148M96 82H128M112 254V262M98 262H126M104 268H120', class: 'f bold', style: 'fill:none' });
    body.add('text', { x: 112, y: 74, class: 'middle strong b' }, `${say(supply, 1)} V`);
    svg.set(wire, { d: `M34 ${at()}H62M62 112V224M62 112H83M62 224H92M62 ${at()}V168` });
    for (const e of [halo, grip]) svg.set(e, { cy: at() });
    const h = level / 1.2 * TALL, line = LOW - supply / 1.2 * TALL;
    svg.set(fill, { y: LOW - h, height: Math.max(0, h - 1) });
    svg.set(mark, { d: `M143 ${round(line, 1)}H207` });
    svg.set(volt, {}, `${level.toFixed(1)} V`);
    const a = taken() * scale(), b = heat() * scale(), s = stored() * scale();
    svg.set(bars[0], { y: LOW - a, height: a });
    svg.set(bars[1], { y: LOW - b, height: b });
    svg.set(bars[2], { y: LOW - b - s, height: s });
    svg.set(sums[0], { y: LOW - a - 7 }, taken() > 0.001 ? `${round(taken(), 2)} fJ` : '');
    // Its number stands over what is stored too, so that it never lies on it.
    svg.set(sums[1], { y: LOW - b - s - 7 }, heat() > 0.001 ? `${round(heat(), 2)} fJ` : '');
    const half = supply ** 2 / 2 * scale();
    svg.set(cuts, { d: Array.from({ length: Math.floor(heat() * scale() / half + 0.01) }, (_, k) => `M300 ${round(LOW - half * (k + 1), 1)}h44`).join('') });
  }
  /** As large as the place allows, and smaller when more has been taken. */
  function scale() { return Math.min(UNIT * 1.5, 190 / Math.max(0.01, taken() + first)); }
  const run = stage.motion((s) => {
    level = goal() + (level - goal()) * Math.exp(-s / SLOW[kind]);
    if (Math.abs(level - goal()) < 0.004) { finish(); run.rest(); stage.update(); } else draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  const pull = (y) => { hand = stage.held ? limit(y, IN(1), IN(0)) : null; flip((y < (IN(1) + IN(0)) / 2) ? 1 : 0); };
  stage.handle({ at: () => [34, at()], to: (x, y) => pull(y), way: 'upright', axes: [{ label: 'Input', min: 0, max: 1, step: 1, get: () => input, set: flip, say }] });
  stage.again.push(() => { if (!stage.held && hand !== null) { hand = null; draw(); } });
  stage.slider({ label: 'Supply', color: 'b', min: 0.5, max: 1.2, step: 0.1, get: () => supply, set: (v) => { if (v !== supply) { supply = v; clear(); } }, say: (v) => `${say(v, 1)} V` });
  stage.choice({ label: 'The transistors', options: ['Wide, fast', 'Narrow, slow'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; clear(); } } });
  const solve = (v, k) => () => { [supply, kind, input] = [v, k, 1]; clear(); given = supply ** 2; cycles = 1; stage.update(); };
  const once = (...before) => async (film) => { for (const [i, v] of before) await film.set(i, v); await film.set(0, 0); await film.wait(kind ? 4 : 1.4); await film.set(0, 1); await film.wait(kind ? 4.5 : 2); };
  const near = (v) => Math.abs(supply - v) < 0.01;
  return {
    checks: { cycle: () => cycles > 0 && near(1), half: () => cycles > 0 && near(0.5), slow: () => cycles > 0 && near(0.5) && kind === 1 },
    solve: { cycle: solve(1, 0), half: solve(0.5, 0), slow: solve(0.5, 1) },
    film: { cycle: once(), half: once([1, 0.5]), slow: once([2, 1]) },
  };
});
