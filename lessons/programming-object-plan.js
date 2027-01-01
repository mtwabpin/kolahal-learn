// A class and two objects made of it: a finger pulls the houses, each with values of its own, and the height of a floor in the plan, which both follow.
visual('programming-object-plan', (stage) => {
  const W = 360, H = 296, GROUND = 238, WIDE = 18, TALL = 11, PLAN = 21; // units for one of width and for a meter of height in the houses, and for a meter in the plan
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const LEFT = [130, 256], NAMES = ['a', 'b'];
  let houses = [[3, 2], [2, 3]], floor = 3; // the width and the floors of each, and the meters of a floor in the plan
  const height = (i) => houses[i][1] * floor;
  const svg = stage.svg(W, H, 'On the left the plan of one floor, on the right the houses a and b that are made of it'), shapes = svg.group();
  const corner = (i) => [LEFT[i] + houses[i][0] * WIDE, GROUND - height(i) * TALL], top = () => [54, GROUND - floor * PLAN];
  const grip = ([x, y], c) => { shapes.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); shapes.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); };
  stage.drawn(() => {
    shapes.clear();
    const x0 = 4, code = shapes.add('text', { x: x0, y: 16, style: MONO }, 'def height(self):');
    const line = shapes.add('text', { x: x0, y: 36, style: MONO }, '    return self.floors * ');
    const end = x0 + line.getComputedTextLength();
    shapes.add('text', { x: end, y: 36, class: 'b', style: `${MONO};fill:var(--c);font-weight:700` }, floor);
    void code;
    shapes.add('path', { d: `M4 ${GROUND}H356`, class: 'axis' });
    // The plan: one floor, drawn larger than in the houses.
    const [px, py] = top();
    shapes.add('rect', { x: 14, y: py, width: 80, height: GROUND - py, class: 'b dashed bold' });
    for (const x of [27, 61]) shapes.add('rect', { x, y: py + (GROUND - py) * 0.42, width: 20, height: (GROUND - py) * 0.34, class: 'b dashed' });
    shapes.add('text', { x: px, y: GROUND + 20, class: 'b middle strong' }, 'class House');
    shapes.add('text', { x: px, y: GROUND + 38, class: 'middle' }, `a floor: ${floor} m`);
    houses.forEach(([w, n], i) => {
      const left = LEFT[i], c = i ? 'd' : 'a', wide = w * WIDE, [x, y] = corner(i), one = floor * TALL;
      shapes.add('path', { d: `M${left - 5} ${y}L${left + wide / 2} ${y - 17}L${x + 5} ${y}Z`, class: `${c} area` });
      shapes.add('rect', { x: left, y, width: wide, height: GROUND - y, class: `${c} area bold` });
      for (let f = 0; f < n; f++) {
        if (f) shapes.add('path', { d: `M${left} ${GROUND - f * one}H${x}`, class: c });
        for (let k = 0; k < w; k++) shapes.add('rect', { x: left + k * WIDE + 4.5, y: GROUND - (f + 1) * one + one * 0.3, width: 9, height: one * 0.42, class: c, style: 'fill:var(--card)' });
      }
      const mid = left + 32;
      shapes.add('text', { x: mid, y: GROUND + 20, class: `${c} middle strong` }, NAMES[i]);
      shapes.add('text', { x: mid, y: GROUND + 38, class: 'middle' }, `width ${w}`);
      shapes.add('text', { x: mid, y: GROUND + 54, class: 'middle' }, `floors ${n}`);
      grip([x, y], c);
    });
    grip(top(), 'b');
  });
  stage.numbers(() => `\`a.height()\` is [a:${height(0)} m] | \`b.height()\` is [d:${height(1)} m]`);
  const pull = (i, x, y) => { houses[i] = [limit(Math.round((x - LEFT[i]) / WIDE), 2, 4), limit(Math.round((GROUND - y) / TALL / floor), 1, 4)]; };
  NAMES.forEach((name, i) => stage.handle({
    at: () => corner(i), to: (x, y) => pull(i, x, y),
    axes: [
      { label: `Width of house ${name}`, min: 2, max: 4, step: 1, get: () => houses[i][0], set: (v) => { houses[i] = [v, houses[i][1]]; } },
      { label: `Floors of house ${name}`, min: 1, max: 4, step: 1, get: () => houses[i][1], set: (v) => { houses[i] = [houses[i][0], v]; } },
    ],
  }));
  stage.handle({
    at: top, way: 'upright', to: (x, y) => { floor = limit(Math.round((GROUND - y) / PLAN), 2, 4); },
    axes: [{ label: 'Height of a floor in the plan, in meters', min: 2, max: 4, step: 1, get: () => floor, set: (v) => { floor = v; } }],
  });
  const has = (i, w, n) => houses[i][0] === w && houses[i][1] === n;
  return {
    checks: { own: () => !stage.held && has(0, 4, 3), plan: () => !stage.held && floor === 4, equal: () => !stage.held && has(1, ...houses[0]) },
    solve: {
      own: () => { houses[0] = [4, 3]; stage.update(); }, plan: () => { floor = 4; stage.update(); }, equal: () => { houses[1] = [...houses[0]]; stage.update(); },
    },
  };
});
