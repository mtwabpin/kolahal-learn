// Two bags as two strips of balls, the red ones first. A finger stretches the short strip until both are equally long, and then the red parts can be compared.
visual('primary-chance-two-bags', (stage) => {
  const LEFT = 20, CELL = 40, HIGH = 46, TOP = [44, 176], N = [4, 8];
  let wide = CELL, red = [3, 5]; // wide: how wide a cell of bag A is
  const cell = (i) => (i ? CELL : wide), edge = (i) => LEFT + red[i] * cell(i), end = () => LEFT + N[0] * wide;
  const svg = stage.svg(360, 262, 'Two bags with red and blue balls, each as a strip with the red balls first');
  const sack = (x, y) => { svg.add('path', { d: `M${x - 5} ${y - 11}h10M${x - 4} ${y - 10}Q${x - 14} ${y + 1} ${x - 10} ${y + 6}H${x + 10}Q${x + 14} ${y + 1} ${x + 4} ${y - 10}`, class: 'b area bold' }); };
  const names = TOP.map((y, i) => { sack(LEFT + 13, y - 15); svg.add('text', { x: LEFT + 34, y: y - 11, class: 'strong' }, `Bag ${'AB'[i]}`); return svg.add('text', { x: 104, y: y - 11, class: 'c strong' }); });
  const strips = svg.group(), guide = svg.add('path', { class: 'c dashed bold' });
  const grip = (color) => { const g = svg.group(); g.add('path', { d: 'M0 -20V-8', class: `${color} bold` }); g.add('circle', { r: 14, class: `${color} halo` }); g.add('circle', { r: 8, class: `${color} grip` }); return g; };
  const grips = [grip('e'), grip('c')], places = [() => [end(), TOP[0] + HIGH + 22], () => [edge(1), TOP[1] + HIGH + 22]];
  stage.drawn(() => {
    strips.clear();
    for (const i of [0, 1]) for (let k = 0; k < N[i]; k++) {
      const c = k < red[i] ? 'c' : 'a', w = cell(i), x = LEFT + k * w;
      strips.add('rect', { x: x + 1, y: TOP[i], width: w - 2, height: HIGH, rx: 6, class: `${c} area` });
      strips.add('ellipse', { cx: x + w / 2, cy: TOP[i] + HIGH / 2, rx: w * 0.34, ry: 13.6, class: `${c} solid plain` });
    }
    // From the end of the red in bag A down to bag B.
    svg.set(guide, { d: `M${edge(0)} ${TOP[0] - 4}V${TOP[1] + HIGH + 4}` });
    svg.show(guide, wide === 2 * CELL);
    names.forEach((t, i) => svg.set(t, {}, `${red[i]} of ${N[i]} are red`));
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${places[i]().join(' ')})` }));
  });
  const stretch = (v) => { wide = limit(Math.round(v), CELL, 2 * CELL); if (wide > 2 * CELL - 3) wide = 2 * CELL; };
  stage.handle({
    at: places[0], way: 'sideways', to: (x) => stretch((x - LEFT) / N[0]),
    axes: [{ label: 'How long the strip of bag A is', min: CELL, max: 2 * CELL, step: 5, get: () => wide, set: stretch, say: (v) => (v === 2 * CELL ? 'as long as the strip of bag B' : `${say(v / CELL / 2 * 100, 0)}% of the strip of bag B`) }],
  });
  stage.handle({
    at: places[1], way: 'sideways', to: (x) => { red[1] = limit(Math.round((x - LEFT) / CELL), 0, N[1]); },
    axes: [{ label: 'Red balls in bag B', min: 0, max: N[1], step: 1, get: () => red[1], set: (v) => { red[1] = v; } }],
  });
  const put = (n) => () => { red[1] = n; stage.update(); };
  return {
    checks: { stretch: () => !stage.held && wide === 2 * CELL, equal: () => !stage.held && red[1] === 6, same: () => !stage.held && red[1] === 3 },
    solve: { stretch: () => { wide = 2 * CELL; stage.update(); }, equal: put(6), same: put(3) },
  };
});
