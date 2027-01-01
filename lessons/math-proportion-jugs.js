// Two jugs of syrup and water, in glasses. Between them a taste of both, half and half: the seam goes away when the quotient is the same.
visual('math-proportion-jugs', (stage) => {
  const UNIT = 16.4, FLOOR = 280, A = [30, 96], B = [232, 312], SYRUP = 4, WATER = 12, CX = 164, CY = 92, R = 36;
  const first = { syrup: 1, water: 3 }, second = { syrup: 1, water: 3 };
  const strength = (j) => j.syrup / (j.syrup + j.water), Y = (glasses) => FLOOR - glasses * UNIT;
  /** Above 0 when B is the stronger one: whole numbers, so that equal is equal. */
  const stronger = () => Math.sign(second.syrup * first.water - first.syrup * second.water);
  const setSyrup = (v) => { second.syrup = limit(Math.round(v), 1, SYRUP); }, setWater = (v) => { second.water = limit(Math.round(v), 1, WATER); };

  const svg = stage.svg(360, 308, 'Two jugs, A and B, with glasses of syrup below and glasses of water above, and between them a taste of both');
  const jug = ([left, right], name) => {
    const all = svg.group();
    svg.add('path', { d: `M${left} 14V${FLOOR}H${right}V14`, class: 'bold' });
    svg.add('text', { x: (left + right) / 2, y: FLOOR + 21, class: 'strong middle' }, name);
    return (j) => {
      const full = j.syrup + j.water, x = (left + right) / 2;
      all.clear();
      all.add('rect', { x: left, y: Y(j.syrup), width: right - left, height: j.syrup * UNIT, class: 'c area plain', style: 'fill-opacity:.75' });
      all.add('rect', { x: left, y: Y(full), width: right - left, height: j.water * UNIT, class: 'a area plain' });
      for (let g = 1; g <= full; g++) all.add('path', { d: g === j.syrup || g === full ? `M${left} ${Y(g)}H${right}` : `M${left} ${Y(g)}h18M${right} ${Y(g)}h-18`, class: g === j.syrup || g === full ? '' : 'f' });
      // Short marks at the sides count the glasses, and the numbers stand free in the middle.
      all.add('text', { x, y: Y(j.syrup / 2) + 5, class: 'strong middle' }, j.syrup);
      all.add('text', { x, y: Y(j.syrup + j.water / 2) + 5, class: 'a strong middle' }, j.water);
    };
  };
  const draw = [jug(A, 'A'), jug(B, 'B')];
  const half = (sweep) => svg.add('path', { d: `M${CX} ${CY - R}A${R} ${R} 0 0 ${sweep} ${CX} ${CY + R}Z`, class: 'c solid plain' });
  const halves = [half(0), half(1)];
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'bold' });
  svg.add('text', { x: CX - R / 2, y: CY - R - 9, class: 'middle' }, 'A');
  svg.add('text', { x: CX + R / 2, y: CY - R - 9, class: 'middle' }, 'B');
  const words = [CY + R + 24, CY + R + 42].map((y) => svg.add('text', { x: CX, y, class: 'strong middle' }));
  const grips = ['c', 'a'].map((color) => { const g = svg.group(); g.add('circle', { r: 14, class: `${color} halo` }); g.add('circle', { r: 8, class: `${color} grip` }); return g; });
  const holdSyrup = () => [B[0], Y(second.syrup)], holdTop = () => [B[1], Y(second.syrup + second.water)];
  stage.drawn(() => {
    draw[0](first);
    draw[1](second);
    [first, second].forEach((j, i) => svg.set(halves[i], { style: `fill-opacity:${round(Math.min(1, strength(j) * 2), 3)}` }));
    const s = stronger();
    svg.set(words[0], null, s ? 'B tastes' : 'the same');
    svg.set(words[1], null, s > 0 ? 'stronger' : s < 0 ? 'weaker' : 'taste');
    [holdSyrup(), holdTop()].forEach(([x, y], i) => svg.set(grips[i].root, { transform: `translate(${x} ${y})` }));
  });
  const each = (j) => `${is(j.water / j.syrup, 1).replace('= ', '')} [a:water] for 1 [c:syrup]`;
  stage.numbers(() => `A: ${each(first)} | B: ${each(second)}`);
  stage.handle({ at: holdSyrup, to: (x, y) => setSyrup((FLOOR - y) / UNIT), way: 'upright',
    axes: [{ label: 'Glasses of syrup in B', min: 1, max: SYRUP, step: 1, get: () => second.syrup, set: setSyrup }] });
  stage.handle({ at: holdTop, to: (x, y) => setWater((FLOOR - y) / UNIT - second.syrup), way: 'upright',
    axes: [{ label: 'Glasses of water in B', min: 1, max: WATER, step: 1, get: () => second.water, set: setWater }] });
  const set = (s, w) => () => { [second.syrup, second.water] = [s, w]; stage.update(); };
  return {
    checks: { more: () => !stage.held && second.syrup === 2 && second.water === 4, same: () => !stage.held && second.syrup === 3 && second.water === 9, weaker: () => !stage.held && second.syrup > 1 && stronger() < 0 },
    solve: { more: set(2, 4), same: set(3, 9), weaker: set(2, 8) },
  };
});
