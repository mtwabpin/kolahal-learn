// A laser between its mirrors. A finger pulls the gain past the losses, and light grows from nearly nothing. The mirror that lets light out is a loss too.
visual('engineering-physics-laser-threshold', (stage) => {
  const INSIDE = 0.04, LIMIT = 10, SEED = 1e-6, ROUNDS = 300;
  // All for one round trip: gain and losses as exponents, and the part that the right mirror lets through in percent.
  let gain = 0.05, through = 10;

  const mirror = (t = through) => -Math.log(1 - t / 100), loss = (t = through) => INSIDE + mirror(t);
  /** The power inside that stays, in watts: the gain wears off with more light until it is as large as the losses. */
  const inside = (t = through) => Math.max(0, LIMIT * (gain / loss(t) - 1));
  const out = (t = through) => t / 100 * inside(t);
  const best = () => Array.from({ length: 31 }, (_, t) => t).reduce((a, b) => (out(b) > out(a) + 1e-12 ? b : a));
  /** The power after each round trip, from the first photons on. */
  function rounds() {
    let p = SEED;
    return Array.from({ length: ROUNDS + 1 }, (_, i) => { if (i) p = p * Math.exp(gain / (1 + p / LIMIT) - loss()) + SEED; return p; });
  }

  const W = 360, H = 312, Y = 46, ZERO = 62, UNIT = 690, G = 112, L = 144;
  const svg = stage.svg(W, H, 'A crystal between two mirrors, bars for gain and loss, and the light inside after each round trip');
  const beam = svg.add('rect', { x: 34, width: 262, class: 'b solid plain' }), leaves = svg.arrow('b solid');
  svg.add('rect', { x: 84, y: Y - 25, width: 156, height: 50, rx: 8, class: 'd area', style: 'fill-opacity:.25' });
  svg.add('text', { x: 162, y: Y + 42, class: 'd middle' }, 'crystal');
  svg.add('rect', { x: 24, y: Y - 32, width: 10, height: 64, rx: 3, class: 'f solid' });
  const half = svg.add('rect', { x: 296, y: Y - 32, width: 10, height: 64, rx: 3, class: 'c area' });
  for (const [y, name, c] of [[G, 'gain', 'd'], [L, 'loss', 'c']]) svg.add('text', { x: 4, y: y + 5, class: `${c} strong` }, name);
  const bars = [svg.add('rect', { x: ZERO, y: G - 9, height: 18, class: 'd area' }), svg.add('rect', { x: ZERO, y: L - 9, width: INSIDE * UNIT, height: 18, class: 'f area' }), svg.add('rect', { x: ZERO + INSIDE * UNIT, y: L - 9, height: 18, class: 'c area' })];
  const edge = svg.add('line', { y1: G - 16, y2: L + 14, class: 'c dashed' });
  const grip = svg.add('circle', { cy: G, r: 9, class: 'd grip' }), halo = svg.add('circle', { cy: G, r: 15, class: 'd halo' });
  const plot = stage.plot({ svg, x: [0, ROUNDS], y: [0, 9], box: [ZERO, 184, W - 10, H - 24], xStep: 100, yStep: 3, ySay: (v) => ({ 3: '1 mW', 6: '1 W' })[v] ?? '' });
  svg.add('text', { x: ZERO - 6, y: plot.Y(0) + 4, class: 'end' }, '1 µW');
  svg.add('text', { x: ZERO + 7, y: 196, class: 'b' }, 'light inside');
  svg.add('text', { x: W - 10, y: 196, class: 'end' }, 'round trips →');
  const curve = plot.points([[0, 0]], 'b heavy');
  stage.drawn(() => {
    const on = inside(), x = ZERO + gain * UNIT, thick = on ? 6 + 8 * Math.log10(1 + on) : 2, leaving = out() > 1e-9;
    svg.set(beam, { y: Y - thick / 2, height: thick, style: `fill-opacity:${on ? 0.85 : 0.3}` });
    svg.set(half, { style: `fill-opacity:${(0.75 - through / 50).toFixed(2)}` });
    leaves.to(310, Y, leaving ? 352 : 310, Y, 14);
    svg.set(leaves.line, { style: `stroke-width:${2 + 5 * Math.sqrt(out())}` });
    svg.set(bars[0], { width: gain * UNIT });
    svg.set(bars[2], { width: mirror() * UNIT });
    svg.set(edge, { x1: ZERO + loss() * UNIT, x2: ZERO + loss() * UNIT });
    for (const e of [grip, halo]) svg.set(e, { cx: x });
    curve.redo(rounds().filter((_, i) => i % 6 === 0).map((p, i) => [i * 6, Math.log10(p) + 6]));
  });
  stage.numbers(() => `[d:gain] ${say(gain)} | [c:loss] ≈ ${say(loss(), 3)} | ${inside() > 0 ? `light out: **≈ ${say(out(), 2)} W**` : '**no laser light**'}`);
  stage.handle({
    at: () => [ZERO + gain * UNIT, G], to: (x) => { gain = limit(snap((x - ZERO) / UNIT, 0.01), 0, 0.4); }, way: 'sideways',
    axes: [{ label: 'Gain in one round trip', min: 0, max: 0.4, step: 0.01, get: () => gain, set: (v) => { gain = snap(v, 0.01); } }],
  });
  stage.slider({ label: 'The right mirror lets through', color: 'c', min: 0, max: 30, step: 1, get: () => through, set: (v) => { through = v; }, say: (v) => `${v}%` });
  const solve = (g, t) => () => { [gain, through] = [g, t]; stage.update(); };
  const same = (a, b) => Math.abs(a - b) < 1e-6;
  return {
    checks: { start: () => gain > loss(), weak: () => same(gain, 0.1) && gain > loss(), most: () => !stage.held && same(gain, 0.36) && Math.abs(through - best()) <= 1 },
    solve: { start: solve(0.2, 10), weak: solve(0.1, 3), most: solve(0.36, 8) },
  };
});
