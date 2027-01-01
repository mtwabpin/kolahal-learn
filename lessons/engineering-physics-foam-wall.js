// A layer of foam on a wall. The air can't move at the wall itself, and moves most a quarter of a wavelength in front of it. So foam has to be thick to
// swallow a low tone. What it swallows is shown as the open window that would let out as much.
visual('engineering-physics-foam-wall', (stage) => {
  const W = 360, H = 290, WALL = 334, M = 300, MID = 102, TONES = [125, 250, 500, 1000, 2000], C = 343, RHO = 1.2, FLOW = 10000; // px for a meter; Pa s/m² for the foam
  let tone = 3, thick = 2; // cm
  // Complex numbers, as [real, imaginary].
  const times = ([a, b], [x, y]) => [a * x - b * y, a * y + b * x], over = ([a, b], [x, y]) => { const n = x * x + y * y; return [(a * x + b * y) / n, (b * x - a * y) / n]; };
  /** The part of the sound that foam of [d] meters on a hard wall swallows, straight on: the formulas of Delany and Bazley. */
  function swallowed(f, d) {
    const x = RHO * f / FLOW, air = RHO * C, w = TAU * f / C, z = [air * (1 + 0.0571 * x ** -0.754), -air * 0.087 * x ** -0.732];
    const p = w * (1 + 0.0978 * x ** -0.7) * d, q = -w * 0.189 * x ** -0.595 * d;
    const cot = over([Math.cos(p) * Math.cosh(q), -Math.sin(p) * Math.sinh(q)], [Math.sin(p) * Math.cosh(q), Math.cos(p) * Math.sinh(q)]);
    const s = times([0, -1], times(z, cot)), r = over([s[0] - air, s[1]], [s[0] + air, s[1]]);
    return limit(1 - r[0] ** 2 - r[1] ** 2, 0, 1);
  }
  const part = () => swallowed(TONES[tone], thick / 100);
  const svg = stage.svg(W, H, 'Sound comes from the left to a wall with a layer of foam. Below are ten square meters, and how much of them would be an open window');
  const moves = svg.add('path', { class: 'a area' }), foam = svg.add('rect', { y: 50, height: 104, class: 'd area bold' });
  svg.add('path', { d: `M34 ${MID}H${WALL}`, class: 'grid' });
  svg.add('rect', { x: WALL, y: 44, width: 16, height: 116, class: 'f solid plain' });
  const quarter = svg.add('path', { class: 'a dashed bold' }), far = svg.add('text', { y: 172, class: 'a middle' });
  const coming = svg.arrow('b'), back = svg.arrow('b');
  svg.add('text', { x: 20, y: 14, class: 'b' }, 'sound comes');
  const rest = svg.add('text', { x: 190, y: 14, class: 'b' });
  const halo = svg.add('circle', { cy: MID, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'e grip' });
  const TILE = 32, TX = 20, TY = 212;
  svg.add('text', { x: TX, y: TY - 9 }, '10 m² of this wall swallow as much as');
  const open = svg.add('rect', { x: TX, y: TY, height: 40, class: 'd solid plain' });
  for (let i = 0; i < 10; i++) svg.add('rect', { x: TX + i * TILE, y: TY, width: TILE, height: 40, class: 'f' });
  const windows = svg.add('text', { x: TX, y: TY + 61, class: 'd strong' });
  function draw() {
    const a = part(), k = TAU * TONES[tone] / C / M, edge = WALL - thick / 100 * M, first = C / TONES[tone] / 4 * M;
    const at = (s) => Array.from({ length: 151 }, (_, i) => `${i || s > 0 ? 'L' : 'M'}${WALL - (s > 0 ? 150 - i : i) * 2} ${round(MID + s * 46 * Math.abs(Math.sin(k * (s > 0 ? 150 - i : i) * 2)), 1)}`).join('');
    svg.set(moves, { d: `${at(-1)}${at(1)}Z`, style: 'fill-opacity:.16' });
    svg.set(foam, { x: edge, width: WALL - edge });
    svg.set(quarter, { d: `M${round(WALL - first, 1)} 48V156` });
    svg.set(far, { x: Math.min(WALL - first, 290) }, `${say(first / M * 100, first < 60 ? 1 : 0)} cm`);
    coming.to(20, 28, 150, 28, 14);
    back.to(320, 28, 190, 28, 14);
    svg.set(coming.line, { style: 'stroke-width:8;stroke-linecap:butt' });
    svg.set(back.line, { style: `stroke-width:${round(Math.max(0.8, 8 * (1 - a)), 1)};stroke-linecap:butt` });
    svg.set(rest, {}, `${say((1 - a) * 100, 0)}% comes back`);
    for (const e of [halo, grip]) svg.set(e, { cx: edge });
    svg.set(open, { width: 10 * TILE * a });
    svg.set(windows, {}, `${say(10 * a, 1)} m² of open window`);
  }
  const move = (v) => { thick = limit(Math.round(v), 1, 50); };
  stage.drawn(draw);
  stage.handle({
    at: () => [WALL - thick / 100 * M, MID], way: 'sideways', to: (x) => move((WALL - x) / M * 100),
    axes: [{ label: 'Thickness of the foam', min: 1, max: 50, step: 1, get: () => thick, set: move, say: (v) => `${v} cm` }],
  });
  stage.numbers(() => `Foam **${thick} cm** thick | α ≈ ${say(part())}`);
  stage.slider({ label: 'Tone', color: 'a', min: 0, max: 4, get: () => tone, set: (v) => { tone = v; }, say: (v) => `${TONES[v]} Hz` });
  const go = (f, d) => () => { tone = f; move(d); stage.update(); };
  return {
    checks: { high: () => tone === 3 && part() >= 0.85, bass: () => tone === 0 && thick <= 10, deep: () => tone === 0 && part() >= 0.6 },
    solve: { high: go(3, 6), bass: go(0, 6), deep: go(0, 20) },
  };
});
