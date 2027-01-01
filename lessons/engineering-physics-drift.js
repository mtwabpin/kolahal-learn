// Electrons drift slowly: the zigzag way of one electron in copper, without a field and, with the same hits and the same new
// directions, in the field that a finger pulls. The two ends are apart by the drift.
visual('engineering-physics-drift', (stage) => {
  const W = 360, H = 276, X = 180, Y = 158, TOTAL = 600, MOST = 0.2, PULL = 600, HOP = 0.75, TOP = 30;
  // Charge over mass of an electron, for a field in V/m and a time in fs, in mm/s.
  const DRIFT = 1.602e-19 / 9.109e-31 * 1e-15 * 1e3, SHIFT = 76; // SHIFT: units of the drawing for 1 mm/s in the whole time
  let field = 0.1, free = 25;
  const speed = () => -DRIFT * free * field; // against the field: its charge is negative
  /** A direction for each flight, always the same ones. */
  let seed = 18033; // one whose way stays in the picture
  const turns = Array.from({ length: 60 }, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * TAU; });
  /** The corners of the way, and points between them: in a field each flight is bent a little. */
  function way(drift) {
    const flights = Math.round(TOTAL / free), by = drift * SHIFT / flights, out = [[X, Y]];
    let [x, y] = [X, Y];
    for (let i = 0; i < flights; i++) {
      const dx = Math.cos(turns[i]) * free * HOP, dy = Math.sin(turns[i]) * free * HOP;
      for (let k = 1; k <= 5; k++) out.push([x + dx * k / 5 + by * (k / 5) ** 2, y + dy * k / 5]);
      [x, y] = [x + dx + by, y + dy];
    }
    return out;
  }
  const line = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${round(p[0], 1)} ${round(p[1], 1)}`).join('');

  const svg = stage.svg(W, H, 'The zigzag way of an electron between the atoms of a wire, with and without a field');
  svg.add('rect', { x: 6, y: 58, width: W - 12, height: 200, rx: 14, class: 'f area plain', style: 'fill-opacity:.1' });
  for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) svg.add('circle', { cx: 28 + i * 38, cy: 78 + k * 40, r: 3, class: 'f solid plain', style: 'fill-opacity:.4' });
  const ends = [svg.add('text', { x: 11, y: 105, class: 'strong', style: 'font-size:22px' }), svg.add('text', { x: W - 11, y: 105, class: 'strong end', style: 'font-size:22px' })];
  const without = svg.add('path', { class: 'f' }), within = svg.add('path', { class: 'a', style: 'stroke-width:2' });
  const gray = svg.add('circle', { r: 5, class: 'f dot' }), blue = svg.add('circle', { r: 5, class: 'a dot' }), drift = svg.arrow('d heavy');
  svg.add('circle', { cx: X, cy: Y, r: 4, class: 'dot' });
  const runner = svg.add('g', {});
  for (const [tag, attributes] of [['circle', { r: 8, class: 'a dot' }], ['path', { d: 'M-4 0h8', style: 'stroke:var(--card);stroke-width:2' }]]) {
    const e = svg.add(tag, attributes);
    runner.append(e);
  }
  svg.add('line', { x1: X, x2: X, y1: TOP - 9, y2: TOP + 9, class: 'b bold' });
  const arrow = svg.arrow('b heavy'), halo = svg.add('circle', { cy: TOP, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: TOP, r: 8, class: 'b grip' });
  const name = svg.add('text', { y: TOP + 5, class: 'b strong' }, 'Field');
  let path = [], part = 1, last = '';
  const tip = () => X + field * PULL;
  function place() {
    const at = part * (path.length - 1), i = Math.min(Math.floor(at), path.length - 2), t = at - i;
    svg.set(runner, { transform: `translate(${[0, 1].map((k) => round(path[i][k] + (path[i + 1][k] - path[i][k]) * t, 1)).join(' ')})` });
    svg.show(runner, part < 1);
  }
  const run = stage.motion((s) => {
    part = Math.min(1, part + s / 5);
    if (part === 1) run.rest();
    place();
  }, { go: false });
  stage.drawn(() => {
    const still = way(0);
    path = way(speed());
    svg.set(without, { d: line(still) });
    svg.set(within, { d: line(path) });
    const [a, b] = [still.at(-1), path.at(-1)];
    svg.set(gray, { cx: a[0], cy: a[1] });
    svg.set(blue, { cx: b[0], cy: b[1] });
    drift.to(a[0], a[1], b[0], b[1], 12);
    arrow.to(X, TOP, tip() - Math.sign(field) * 8, TOP, 12);
    for (const e of [halo, grip]) svg.set(e, { cx: tip() });
    svg.set(name, { x: field > 0 ? X - 10 : X + 10, class: `b strong ${field > 0 ? 'end' : ''}` });
    ends.forEach((e, i) => svg.set(e, {}, field === 0 ? '' : (field > 0) === (i === 0) ? '+' : '−'));
    // After each change the electron runs its way once.
    const key = `${field} ${free}`;
    if (key !== last) { last = key; part = stage.calm ? 1 : 0; if (!stage.calm) run.go(); }
    place();
  });
  const pull = (v) => { field = limit(snap(v, 0.02), -MOST, MOST); };
  stage.numbers(() => { const v = speed(); return `[b:Field] ${say(Math.abs(field))} V/m | [d:Drift] ${Math.abs(v) < 0.001 ? '0 mm/s' : `≈ ${say(Math.abs(v))} mm/s to the ${v > 0 ? 'right' : 'left'}`}`; });
  stage.handle({
    at: () => [tip(), TOP], way: 'sideways', to: (x) => pull((x - X) / PULL),
    axes: [{ label: 'The field', min: -MOST, max: MOST, step: 0.02, get: () => field, set: pull, say: (v) => `${say(Math.abs(v))} volts per meter to the ${v < 0 ? 'left' : 'right'}` }],
  });
  stage.slider({ label: 'Time between two hits', color: 'a', min: 10, max: 50, step: 5, get: () => free, set: (v) => { free = v; }, say: (v) => `${v} fs` });
  const go = (f, t) => () => { [field, free] = [f, t]; stage.update(); };
  return {
    checks: {
      right: () => !stage.held && speed() > 0.5,
      cold: () => !stage.held && Math.abs(field) > MOST - 0.001 && free === 50,
      hot: () => !stage.held && Math.abs(field) > MOST - 0.001 && free === 10,
    },
    solve: { right: go(-0.16, 25), cold: go(-MOST, 50), hot: go(-MOST, 10) },
  };
});
