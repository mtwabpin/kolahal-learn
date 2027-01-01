// How long a step? One weight: the slope of a line through four purchases. On the left the line, pulled by a finger; on the right its error for each weight, a
// parabola, and the ten steps that gradient descent takes from where the line is.
visual('learning-machines-step', (stage) => {
  const W = 360, H = 276, BOUGHT = [[1, 1.5], [1, 2.5], [3, 5.4], [3, 6.6]], STEPS = 10, BEST = 2, TOP = 4;
  let w = 0.5, size = 0.02;
  const error = (v) => BOUGHT.reduce((s, [x, y]) => s + (v * x - y) ** 2, 0) / BOUGHT.length;
  const slope = (v) => BOUGHT.reduce((s, [x, y]) => s + 2 * (v * x - y) * x, 0) / BOUGHT.length;
  const way = () => { const list = [w]; for (let k = 0; k < STEPS; k++) list.push(list[k] - size * slope(list[k])); return list; };

  const svg = stage.svg(W, H, 'On the left four points and a line from 0, on the right a valley with the error for each slope of the line, and the steps on it');
  const left = stage.plot({ svg, x: [0, 4], y: [0, 9], box: [24, 28, 168, H - 30], xStep: 1, yStep: 2, grid: false });
  const right = stage.plot({ svg, x: [0, 4], y: [0, 45], box: [206, 28, W - 8, H - 30], xStep: 1, yStep: 50, grid: false });
  svg.add('text', { x: 6, y: 16, class: 'strong' }, 'coins');
  svg.add('text', { x: 168, y: H - 2, class: 'end' }, 'kilograms');
  svg.add('text', { x: 206, y: 16, class: 'c strong' }, 'error');
  svg.add('text', { x: W - 8, y: H - 2, class: 'e end' }, 'coins for 1 kg: w');
  const ghosts = Array.from({ length: STEPS }, () => left.inside.add('line', { class: 'b', style: 'stroke-width:1.5;stroke-opacity:.45' }));
  const offs = BOUGHT.map(() => left.inside.add('line', { class: 'c bold' })), line = left.inside.add('line', { class: 'e heavy' });
  for (const [x, y] of BOUGHT) svg.add('circle', { cx: left.X(x), cy: left.Y(y), r: 5, class: 'a dot' });
  right.curve(error, 'c bold');
  const tangent = right.inside.add('line', { class: 'e dashed bold' }), route = right.inside.add('path', { class: 'b bold' }), marks = right.inside.add('path', { class: 'b', style: 'stroke-width:7' });
  const ball = svg.add('circle', { r: 7, class: 'e dot' });
  const halo = svg.add('circle', { cx: left.X(2), r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: left.X(2), r: 8, class: 'e grip' });
  stage.drawn(() => {
    const list = way(), far = (v) => limit(v, -400, 400), on = (v) => `${round(right.X(far(v)), 1)} ${round(right.Y(Math.min(error(v), 900)), 1)}`;
    svg.set(line, { x1: left.X(0), y1: left.Y(0), x2: left.X(4), y2: left.Y(4 * w) });
    BOUGHT.forEach(([x, y], i) => svg.set(offs[i], { x1: left.X(x), x2: left.X(x), y1: left.Y(y), y2: left.Y(w * x) }));
    ghosts.forEach((g, k) => svg.set(g, { x1: left.X(0), y1: left.Y(0), x2: left.X(4), y2: left.Y(limit(4 * list[k + 1], -900, 900)) }));
    const s = slope(w), e = error(w);
    svg.set(tangent, { x1: right.X(w - 1), y1: right.Y(e - s), x2: right.X(w + 1), y2: right.Y(e + s) });
    svg.set(route, { d: `M${list.map(on).join('L')}` });
    svg.set(marks, { d: list.slice(1).map((v) => `M${on(v)}h.01`).join('') });
    svg.set(ball, { cx: right.X(w), cy: right.Y(e) });
    for (const c of [halo, grip]) svg.set(c, { cy: left.Y(2 * w) });
  });
  const set = (v) => { w = Math.abs(v - BEST) < 0.09 ? BEST : limit(snap(v, 0.05), 0, TOP); }; // it catches at the bottom, where a finger wants it
  stage.handle({ at: () => [left.X(2), left.Y(2 * w)], way: 'upright', to: (x, y) => set(left.yAt(y) / 2), axes: [{ label: 'The line: coins for 1 kilogram', min: 0, max: TOP, step: 0.1, get: () => w, set }] });
  stage.numbers(() => `[e:w] = ${say(w)} | slope of the error ${is(slope(w), 1)} | after 1 step ${is(way()[1])} | after 10 ${Math.abs(way()[STEPS]) > 999 ? 'far off' : is(way()[STEPS])}`);
  stage.slider({ label: 'step size', color: 'b', min: 0.01, max: 0.25, step: 0.01, get: () => size, set: (v) => { size = snap(v, 0.01); } });
  const go = (a, b) => () => { [w, size] = [a, b]; stage.update(); }, off = () => Math.abs(w - BEST);
  return {
    checks: { level: () => !stage.held && off() < 0.01, one: () => !stage.held && off() >= 0.5 && Math.abs(size - 0.1) < 1e-6, out: () => !stage.held && off() >= 0.05 && size > 0.205 },
    solve: { level: go(2, 0.02), one: go(1, 0.1), out: go(1, 0.22) },
  };
});
