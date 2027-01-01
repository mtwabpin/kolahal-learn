// Equations with the unknown in the exponent: on a scale by powers of ten, each × 2 is a step of the same height, so steps can be counted.
visual('math-growth-log-equations', (stage) => {
  const WIDE = 11, LOW = -2.35, HIGH = 3.35;
  const KINDS = [{ name: '× 2', b: 2, goal: 3, tex: '2', goals: '1000' }, { name: '× 3', b: 3, goal: 3, tex: '3', goals: '1000' }, { name: '× ½', b: 0.5, goal: -2, tex: '0.5', goals: '0.01' }];
  let kind = 0;
  const raw = [2, 2, 2]; // how many steps were made, for each kind
  const K = () => KINDS[kind], rise = () => Math.log10(K().b), answer = () => K().goal / rise(), most = () => Math.min(WIDE - 0.2, (rise() > 0 ? HIGH - 0.05 : LOW + 0.05) / rise());
  const x = () => (Math.abs(raw[kind] - answer()) < 0.06 ? answer() : raw[kind]), there = () => x() === answer();

  const svg = stage.svg(360, 300, 'Steps up or down a scale by powers of ten, from 1 to a dashed line');
  const plot = stage.plot({ svg, x: [0, WIDE], y: [LOW, HIGH], box: [44, 10, 348, 264], xStep: 1, yStep: 1, grid: false, numbers: false });
  for (let k = -2; k <= 3; k++) {
    if (k) plot.inside.add('line', { x1: plot.left, x2: plot.right, y1: plot.Y(k), y2: plot.Y(k), class: 'grid' });
    svg.add('text', { x: plot.left - 7, y: plot.Y(k) + 5, class: 'end' }, say(10 ** k));
  }
  for (let k = 0; k < WIDE; k++) svg.add('text', { x: plot.X(k), y: 281, class: 'middle' }, k);
  svg.add('text', { x: plot.right, y: 297, class: 'end' }, 'steps');
  const goal = svg.add('line', { x1: plot.left, x2: plot.right, class: 'c dashed bold' }), line = plot.points([], 'f');
  const stairs = plot.inside.add('path', { class: 'a bold' }), total = svg.add('line', { class: 'd heavy' }), down = svg.add('line', { class: 'e dashed' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const spot = () => [plot.X(x()), plot.Y(x() * rise())];
  stage.drawn(() => {
    const [px, py] = spot(), h = rise();
    svg.set(goal, { y1: plot.Y(K().goal), y2: plot.Y(K().goal) });
    line.redo([[0, 0], [most(), most() * h]]);
    let d = `M${plot.X(0)} ${plot.Y(0)}`;
    for (let k = 1; k <= x() + 1e-9; k++) d += `H${plot.X(k).toFixed(1)}V${plot.Y(k * h).toFixed(1)}`;
    svg.set(stairs, { d: `${d}H${px.toFixed(1)}V${py.toFixed(1)}` });
    svg.set(total, { x1: plot.X(0), x2: plot.X(0), y1: plot.Y(0), y2: py });
    svg.set(down, { x1: px, x2: px, y1: py, y2: plot.bottom });
    for (const c of [halo, grip]) svg.set(c, { cx: px, cy: py });
  });
  stage.numbers(() => {
    const v = K().b ** x(), far = x() * rise();
    return `$${K().tex}^{\\e{${round(x())}}} ${there() ? `\\approx ${K().goals}` : is(v, v < 1 ? 3 : 1).replace('≈', '\\approx')}$ | [a:each step ≈ ${say(rise(), 3)}] | [d:all together ${there() ? `= ${say(K().goal)}` : is(far)}]`;
  });
  stage.choice({ label: 'What a step does', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { kind = i; } });
  const go = (v) => { raw[kind] = limit(v, 0.5, most()); };
  stage.handle({ at: spot, to: (px) => go(plot.xAt(px)), way: 'sideways', axes: [{ label: 'The number of steps', min: 0.5, max: 10.8, step: 0.1, get: () => raw[kind], set: go, say: () => say(x()) }] });
  const set = (i) => () => { kind = i; raw[i] = answer(); stage.update(); };
  return {
    checks: { two: () => kind === 0 && there(), three: () => kind === 1 && there(), half: () => kind === 2 && there() },
    solve: { two: set(0), three: set(1), half: set(2) },
  };
});
