// A house with its corner toward us, on a sheet of paper, and its two vanishing points, which may lie beside the sheet. Pull them: the house turns, or one comes nearer.
visual('pictures-draw-two-points', (stage) => {
  const W = 360, H = 252, MID = 180, SKY = 138, S = 20, EYE = 1.6, HIGH = 6, LONG = 6; // the near corner is 20 units for each meter
  const far = [92, 128]; // how far the left and the right point are from the middle
  /** The eye's distance from the paper, in units: the two points are seen at a right angle from it. */
  const view = () => Math.sqrt(far[0] * far[1]);
  /** A place on a wall: [side] 0 is the left one, [along] meters from the corner, [y] meters high. */
  function on(side, along, y) {
    const f = view(), l = Math.hypot(far[side], f), D = f / S, across = along * far[side] / l, depth = D + along * f / l;
    return [MID + (side ? 1 : -1) * f * across / depth, SKY + f * (EYE - y) / depth].map((v) => round(v, 1));
  }
  const shape = (side, a, b, low, high) => `M${[on(side, a, low), on(side, a, high), on(side, b, high), on(side, b, low)].join('L')}Z`;
  const svg = stage.svg(W, H, 'A sheet with a house whose corner is in front. Its left and right walls run to two points on the horizon, which can be pulled');
  svg.add('rect', { x: 82, y: 8, width: 196, height: 212, rx: 4, style: 'fill:color-mix(in srgb, var(--text) 5%, var(--card));stroke:var(--muted);stroke-opacity:.6' });
  svg.add('line', { x1: 4, x2: W - 4, y1: SKY, y2: SKY, class: 'e' });
  const walls = [['info', 34], ['warn', 24]].map(([c, part]) => svg.add('path', { style: `fill:color-mix(in srgb, var(--${c}) ${part}%, var(--card));stroke:var(--text)` }));
  const holes = [0, 1].map(() => svg.add('path', { style: 'fill:color-mix(in srgb, var(--text) 45%, var(--card));stroke:none' }));
  const guides = ['a', 'b'].map((k) => svg.add('path', { class: k, style: 'stroke-dasharray:5 5' }));
  const corner = svg.add('line', { x1: MID, x2: MID, y1: SKY - (HIGH - EYE) * S, y2: SKY + EYE * S, style: 'stroke:var(--text);stroke-width:3' });
  const halos = ['a', 'b'].map((k) => svg.add('circle', { r: 14, cy: SKY, class: `${k} halo` })), grips = ['a', 'b'].map((k) => svg.add('circle', { r: 8, cy: SKY, class: `${k} grip` }));
  svg.add('text', { x: MID, y: 240, class: 'middle' }, 'your sheet on the table');
  /** The angle that the two upper edges make on the paper, at the near corner. */
  const sharp = () => far.reduce((sum, v) => sum + Math.atan(v / ((HIGH - EYE) * S)), 0) * 360 / TAU;
  const at = (i) => [MID + (i ? far[1] : -far[0]), SKY];
  function draw() {
    [0, 1].forEach((i) => {
      svg.set(walls[i], { d: shape(i, 0, LONG, 0, HIGH) });
      let d = i ? '' : shape(0, 2.5, 3.5, 0.05, 2.1);
      for (const [a, b] of [[0.7, 1.7], [2.5, 3.5], [4.3, 5.3]]) d += shape(i, a, b, 3.7, 5) + (a === 2.5 && !i ? '' : shape(i, a, b, 0.9, 2.1));
      svg.set(holes[i], { d });
      const [x, y] = at(i);
      svg.set(guides[i], { d: [HIGH, 0].map((v) => `M${on(i, 0, v)}L${x} ${y}`).join('') });
      for (const e of [halos[i], grips[i]]) svg.set(e, { cx: x });
    });
    svg.set(corner, {});
  }
  stage.drawn(draw);
  const put = (i, v) => { far[i] = limit(snap(v, 2), 40, 166); };
  ['left', 'right'].forEach((name, i) => stage.handle({ at: () => at(i), way: 'sideways', to: (x) => put(i, i ? x - MID : MID - x), axes: [{ label: `How far out the ${name} point is`, min: 40, max: 166, step: 2, get: () => far[i], set: (v) => put(i, v) }] }));
  stage.numbers(() => `You stand ${is(view() / S, 1).replace('= ', '')} m from the corner | The corner at the roof: ${is(sharp(), 0).replace('= ', '')}°`);
  const go = (a, b) => () => { put(0, a); put(1, b); stage.update(); };
  return {
    checks: { near: () => !stage.held && far[0] <= 64 && far[1] <= 64, apart: () => !stage.held && far[0] >= 150 && far[1] >= 150, turn: () => !stage.held && far[0] >= 150 && far[1] <= 64 },
    solve: { near: go(48, 48), apart: go(166, 166), turn: go(166, 50) },
  };
});
