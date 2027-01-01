// Bits as pulses of light, sent through three kinds of fiber. A finger pulls the receiver away, and the pulses get wider until they run into each other.
visual('engineering-physics-pulse-spread', (stage) => {
  const CORE = 1.48, STEP = 0.01, C = 3e8;
  // By how much the last light comes after the first, in seconds for each meter of fiber.
  const KINDS = [['Step', CORE * STEP / C], ['Graded', CORE * STEP * STEP / (8 * C)], ['Single mode', 17e-12 * 0.1 / 1000]];
  const RATES = [1e7, 1e9, 1e10], BITS = [1, 0, 1, 1, 0, 0, 1, 0];
  let kind = 0, rate = 0, far = 0.2, p = 1; // far in km

  const spread = () => KINDS[kind][1] * far * 1000, widths = () => spread() * RATES[rate];
  /** Neighbors touch when a pulse is half a bit wider than it was. */
  const clear = () => widths() <= 0.5;
  /** How much light has come until [t], in bits: each pulse is as long as half a bit. */
  const sent = (t) => BITS.reduce((sum, b, i) => sum + b * limit(t - i - 0.25, 0, 0.5), 0);
  const arrives = (t, s) => (s < 1e-3 ? (BITS[Math.floor(t)] && Math.abs(t % 1 - 0.5) < 0.25 ? 1 : 0) : (sent(t) - sent(t - s)) / s);

  const W = 360, H = 306, Y = 36, R = 24, LEFT = 10, WIDE = 340, LINE = 274;
  const svg = stage.svg(W, H, 'Paths of light in a fiber, the pulses that are sent, and the pulses that arrive');
  svg.add('rect', { x: 0, y: Y - R - 9, width: W, height: 2 * R + 18, class: 'd area plain', style: 'fill-opacity:.2' });
  const core = svg.add('rect', { x: 0, width: W, class: 'a area', style: 'fill-opacity:.25' }), paths = svg.group();
  const rows = [['sent', 134, 'b'], ['received', 218, 'c']].map(([name, y, c]) => {
    svg.add('text', { x: LEFT, y: y - (name === 'sent' ? 40 : 42), class: `${c} strong` }, name);
    svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: y, y2: y, class: 'axis' });
    return svg.add('path', { class: `${c} area` });
  });
  for (let i = 0; i <= BITS.length; i++) for (const y of [134, 218]) svg.add('line', { x1: LEFT + i * WIDE / 8, x2: LEFT + i * WIDE / 8, y1: y - 32, y2: y, class: 'grid' });
  BITS.forEach((b, i) => svg.add('text', { x: LEFT + (i + 0.5) * WIDE / 8, y: 151, class: 'b middle' }, b));
  const verdict = svg.add('text', { x: LEFT + WIDE, y: 176, class: 'strong end' });
  svg.root.append(rows[0], rows[1]);
  // The distance, in powers of ten.
  const X = (km) => 20 + (Math.log10(km) + 1) / 3 * 316, at = (x) => 10 ** ((x - 20) / 316 * 3 - 1);
  svg.add('line', { x1: 20, x2: 336, y1: LINE, y2: LINE, class: 'f heavy', style: 'stroke-opacity:.5' });
  for (const km of [0.1, 1, 10, 100]) { svg.add('line', { x1: X(km), x2: X(km), y1: LINE - 6, y2: LINE + 6, class: 'f' }); svg.add('text', { x: X(km), y: LINE + 26, class: 'middle' }, `${km} km`); }
  const grip = svg.add('circle', { cy: LINE, r: 9, class: 'c grip' }), halo = svg.add('circle', { cy: LINE, r: 15, class: 'c halo' });

  const motion = stage.motion((s) => { p = Math.min(1, p + s / 1.6); if (p >= 1) motion.rest(); draw(); }, { go: false });
  const race = () => { if (!stage.calm) { p = 0; motion.go(); } };
  function draw() {
    const r = kind === 2 ? 4 : R;
    svg.set(core, { y: Y - r, height: 2 * r });
    paths.clear();
    // Three ways through: straight on, and with less and more slant. How far each has got is exaggerated.
    (kind === 2 ? [[0, 1]] : [[R - 2, kind ? 0.97 : 0.7], [R * 0.55, kind ? 0.985 : 0.86], [0, 1]]).forEach(([h, pace], i) => {
      const waves = [4, 2.5, 0][i], end = 328 * pace, y = (x) => { const u = x / 328 * waves; return Y - h * (kind ? Math.sin(u * TAU / 2) : kind === 0 ? Math.asin(Math.sin(u * TAU / 2)) / (TAU / 4) : 0); };
      const all = Array.from({ length: 83 }, (_, k) => k * 4);
      paths.add('path', { d: all.map((x, k) => `${k ? 'L' : 'M'}${x} ${y(x).toFixed(1)}`).join(''), class: 'b', style: 'stroke-opacity:.5;stroke-width:2' });
      paths.add('circle', { cx: end * p + 2, cy: y(end * p), r: 6.5, class: 'b dot' });
    });
    const shape = (f, y) => `M${LEFT} ${y}${Array.from({ length: 161 }, (_, k) => `L${(LEFT + WIDE * k / 160).toFixed(1)} ${(y - 32 * f(Math.min(k / 20, 7.999))).toFixed(1)}`).join('')}V${y}Z`;
    svg.set(rows[0], { d: shape((t) => arrives(t, 0), 134) });
    svg.set(rows[1], { d: shape((t) => arrives(t, widths()), 218) });
    svg.set(verdict, { class: `${clear() ? 'd' : 'c'} strong end` }, clear() ? 'can be told apart' : 'run together');
    for (const e of [grip, halo]) svg.set(e, { cx: X(far) });
  }
  const time = (s) => (s < 1e-9 ? `${say(s * 1e12, s < 1e-11 ? 1 : 0)} ps` : `${say(s * 1e9, s < 1e-7 ? 1 : 0)} ns`);
  stage.drawn(draw);
  stage.numbers(() => `[c:receiver] at ${say(far, far < 1 ? 2 : 1)} km | spread ≈ **${time(spread())}** | one bit: ${time(1 / RATES[rate])}`);
  const put = (v) => { far = limit(Number(v.toPrecision(2)), 0.1, 100); };
  stage.handle({
    at: () => [X(far), LINE], to: (x) => put(at(limit(x, 20, 336))), way: 'sideways',
    axes: [{ label: 'How far the receiver is', min: 0, max: 60, step: 1, get: () => Math.round((Math.log10(far) + 1) * 20), set: (v) => put(10 ** (v / 20 - 1)), say: () => `${say(far)} km` }],
  });
  stage.choice({ label: 'The fiber', options: KINDS.map(([k]) => k), get: () => kind, set: (i) => { kind = i; race(); } });
  stage.choice({ label: 'Bits each second', options: ['10 Mbit/s', '1 Gbit/s', '10 Gbit/s'], get: () => rate, set: (i) => { rate = i; } });
  const solve = (k, r, km) => () => { [kind, rate] = [k, r]; put(km); stage.update(); };
  return {
    checks: { lost: () => !clear(), graded: () => rate === 1 && far >= 5 && clear(), single: () => rate === 2 && far >= 20 && clear() },
    solve: { lost: solve(0, 0, 2), graded: solve(1, 1, 6.3), single: solve(2, 2, 25) },
  };
});
