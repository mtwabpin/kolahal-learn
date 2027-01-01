// The integral of x(s) · h(t - s) as an overlap. Above: x stays, h is turned round and slides with its front edge at t. Below: the area of the product, drawn at t.
visual('engineering-convolution-slide', (stage) => {
  const LONG = 2;
  let mode = 0, t = -0.3;

  // ---- The numbers ----
  const h = (s) => (s < 0 || s > LONG ? 0 : mode ? 1 - s / LONG : 1), x = (s) => (s >= 0 && s <= LONG ? 1 : 0);
  /** The sliding shape at the place s: h turned round, or as it is, between t - 2 and t. */
  const sliding = (s, at = t) => (mode === 2 ? h(s - at + LONG) : h(at - s));
  /** x is 1 and the sliding shape is a straight line, so the middle of the overlap gives the area exactly. */
  const area = (at) => { const from = Math.max(0, at - LONG), to = Math.min(LONG, at); return to > from ? (to - from) * sliding((from + to) / 2, at) : 0; };

  const svg = stage.svg(360, 326, 'Above a shape slides over another, below a curve of how much they overlap');
  const WIDE = [-2.5, 4.6], up = stage.plot({ svg, x: WIDE, y: [0, 1.15], box: [8, 44, 352, 132], xStep: 1, yStep: 9, numbers: false, grid: false });
  const low = stage.plot({ svg, x: WIDE, y: [0, 2.2], box: [8, 186, 352, 306], xStep: 1, yStep: 1, xSay: (v) => (v < 0 ? '' : v) });
  const fixed = up.inside.add('rect', { x: up.X(0), y: up.Y(1), width: up.X(LONG) - up.X(0), height: up.Y(0) - up.Y(1), class: 'a area' });
  const both = up.inside.add('path', { class: 'd area plain', style: 'fill-opacity:.75' }), slides = up.inside.add('path', { class: 'b area bold' });
  const drop = svg.add('path', { class: 'b dashed bold' }), trail = low.points([[0, 0]], 'd heavy'), dot = svg.add('circle', { r: 6, class: 'd dot' });
  svg.add('text', { x: up.X(0) + 9, y: 38, class: 'a strong' }, 'x');
  // h as it is, small, in the corner.
  const small = svg.add('path', { class: 'b area' }), SX = 296, SY = 34;
  svg.add('path', { d: `M${SX - 8} ${SY}H352`, class: 'axis' });
  svg.add('text', { x: SX - 16, y: SY - 4, class: 'b strong end' }, 'h');
  svg.add('text', { x: 12, y: 202, class: 'd strong' }, 'area');
  const grips = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })], BAR = 156, at = () => [up.X(t), BAR];
  const shape = (from, to) => (to <= from ? '' : `M${up.X(from)} ${up.Y(0)}L${up.X(from)} ${up.Y(sliding(from + 1e-9))}L${up.X(to)} ${up.Y(sliding(to - 1e-9))}L${up.X(to)} ${up.Y(0)}Z`);

  stage.drawn(() => {
    svg.set(small, { d: `M${SX} ${SY}v-24L${SX + 44} ${SY - (mode ? 0 : 24)}V${SY}Z` });
    svg.set(slides, { d: shape(t - LONG, t) });
    svg.set(both, { d: shape(Math.max(0, t - LONG), Math.min(LONG, t)) });
    svg.set(drop, { d: `M${up.X(t)} ${up.Y(0)}V${low.Y(0)}` });
    const list = [[WIDE[0], 0]];
    for (let k = 0; k <= 90; k++) { const v = k / 90 * 4; if (v < t) list.push([v, area(v)]); }
    list.push([t, area(t)]);
    trail.redo(list);
    svg.set(dot, { cx: low.X(t), cy: low.Y(area(t)) });
    for (const g of grips) svg.set(g, { cx: at()[0], cy: BAR });
  });
  stage.numbers(() => `[b:t] = ${say(t)} | [d:area] ${is(area(t))}`);
  const set = (v) => { t = snap(limit(v, -0.4, 4.4), 0.1); };
  stage.handle({ at, way: 'sideways', to: (px) => set(up.xAt(px)), axes: [{ label: 'The time t', min: -0.4, max: 4.4, step: 0.1, get: () => t, set }] });
  const choose = (i) => { if (i !== mode) { mode = i; t = -0.3; } };
  stage.choice({ label: 'The shape h', options: ['Box', 'Ramp', 'Unturned'], get: () => mode, set: choose });
  const go = (m, v) => () => { choose(m); t = v; stage.update(); };
  return {
    checks: {
      through: () => !stage.held && mode === 0 && t >= 4,
      part: () => !stage.held && mode === 1 && Math.abs(t - 1) < 1e-6,
      wrong: () => !stage.held && mode === 2 && t >= 2,
    },
    solve: { through: go(0, 4.2), part: go(1, 1), wrong: go(2, 2.5) },
  };
});
