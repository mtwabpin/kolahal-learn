// Parallel and at a right angle: a slope triangle on one line, and the same triangle, turned, on another.
// After a quarter turn the run stands upright and the rise lies level, so the slope is upside down and has a minus.
visual('math-coord-quarter-turn', (stage) => {
  const W = 360, H = 292, S = 27, X0 = 180, Y0 = 146, ONE = [-5, -4], TWO = [2, -1]; // where the two triangles start
  let run = 3, rise = 2, turn = 35;
  const X = (x) => X0 + x * S, Y = (y) => Y0 - y * S, rad = () => turn * Math.PI / 180;
  const turned = (x, y) => { const c = Math.cos(rad()), s = Math.sin(rad()); return [x * c - y * s, x * s + y * c]; };
  const first = () => rise / run, second = () => { const [x, y] = turned(run, rise); return Math.abs(x) < 1e-9 ? null : y / x; };

  const svg = stage.svg(W, H, 'Two lines, each with a slope triangle. The second triangle is the first one, turned');
  const cut = svg.add('clipPath', { id: 'coord-turn' });
  cut.append(svg.add('rect', { x: X(-6.5), y: Y(5.3), width: 13 * S, height: 10.6 * S }));
  for (let x = -6; x <= 6; x++) svg.add('line', { x1: X(x), x2: X(x), y1: Y(5.3), y2: Y(-5.3), class: 'grid' });
  for (let y = -5; y <= 5; y++) svg.add('line', { x1: X(-6.5), x2: X(6.5), y1: Y(y), y2: Y(y), class: 'grid' });
  const lines = svg.group({ 'clip-path': 'url(#coord-turn)' }), corner = svg.add('path', { class: 'bold' });
  const make = (c) => ({
    long: lines.add('line', { class: `${c} bold` }), face: svg.add('polygon', { class: 'f area plain' }),
    run: svg.add('line', { class: 'a heavy' }), rise: svg.add('line', { class: 'b heavy' }), foot: svg.add('circle', { r: 5, class: `${c} dot` }),
    halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }),
    texts: ['a', 'b'].map((k) => svg.add('text', { class: `${k} strong middle` })),
  });
  const parts = [make('d'), make('c')];

  function put(part, [x, y], [ux, uy], [vx, vy]) {
    const at = [[x, y], [x + ux, y + uy], [x + ux + vx, y + uy + vy]].map(([a, b]) => [X(a), Y(b)]), [p, q, r] = at, k = 20;
    const far = [r[0] - p[0], r[1] - p[1]];
    svg.set(part.long, { x1: p[0] - far[0] * k, y1: p[1] - far[1] * k, x2: p[0] + far[0] * k, y2: p[1] + far[1] * k });
    svg.set(part.face, { points: at.map((a) => a.join(',')).join(' ') });
    svg.set(part.run, { x1: p[0], y1: p[1], x2: q[0], y2: q[1] });
    svg.set(part.rise, { x1: q[0], y1: q[1], x2: r[0], y2: r[1] });
    svg.set(part.foot, { cx: p[0], cy: p[1] });
    for (const e of [part.halo, part.grip]) svg.set(e, { cx: r[0], cy: r[1] });
    // Each number outside of the triangle: below the run, and right of the rise, turned with them.
    const [c, s] = [ux / run, uy / run], side = rise > 1 ? 14 : 21; // a rise of 1 is close to the ring
    svg.set(part.texts[0], { x: (p[0] + q[0]) / 2 + s * 15, y: (p[1] + q[1]) / 2 + c * 15 + 5 }, run);
    svg.set(part.texts[1], { x: (q[0] + r[0]) / 2 + c * side, y: (q[1] + r[1]) / 2 - s * side + 5 }, rise);
  }
  function draw() {
    put(parts[0], ONE, [run, 0], [0, rise]);
    put(parts[1], TWO, turned(run, 0), turned(0, rise));
    // The small square where they cross at a right angle.
    if (turn === 90) {
      const [dx, dy] = [TWO[0] - ONE[0], TWO[1] - ONE[1]], l = Math.hypot(run, rise), t = (dx * run + dy * rise) / l / l, u = [run / l * 13, -rise / l * 13], v = [-rise / l * 13, -run / l * 13];
      const [x, y] = [X(ONE[0] + t * run), Y(ONE[1] + t * rise)];
      svg.set(corner, { d: `M${x - u[0]} ${y - u[1]}l${v[0]} ${v[1]}l${u[0]} ${u[1]}` });
    } else svg.set(corner, { d: '' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const m = second();
    return `[d:m₁] = ${rise}/${run} ${is(first())} | ${m === null ? '[c:m₂]: none, it is upright' : `[c:m₂] ${is(m)}`} | ${m === null ? 'no product' : `[d:m₁] · [c:m₂] ${is(first() * m)}`}`;
  });
  const setRun = (v) => { run = limit(Math.round(v), 1, 3); }, setRise = (v) => { rise = limit(Math.round(v), 1, 3); }, setTurn = (v) => { turn = limit(snap(v, 5), -30, 110); };
  stage.handle({
    at: () => [X(ONE[0] + run), Y(ONE[1] + rise)], to: (x, y) => { setRun((x - X0) / S - ONE[0]); setRise((Y0 - y) / S - ONE[1]); },
    axes: [{ label: 'Run', min: 1, max: 3, step: 1, get: () => run, set: setRun }, { label: 'Rise', min: 1, max: 3, step: 1, get: () => rise, set: setRise }],
  });
  stage.handle({
    at: () => { const [x, y] = turned(run, rise); return [X(TWO[0] + x), Y(TWO[1] + y)]; },
    to: (x, y) => { let v = (Math.atan2((Y0 - y) / S - TWO[1], (x - X0) / S - TWO[0]) - Math.atan2(rise, run)) * 180 / Math.PI; if (v < -125) v += 360; setTurn(v); },
    axes: [{ label: 'Turn of the second triangle, in degrees', min: -30, max: 110, step: 5, get: () => turn, set: setTurn }],
  });
  const go = (...v) => () => { [run, rise, turn] = v; stage.update(); };
  return {
    checks: { parallel: () => turn === 0, right: () => turn === 90, steep: () => turn === 90 && run === 2 * rise },
    solve: { parallel: go(3, 2, 0), right: go(3, 2, 90), steep: go(2, 1, 90) },
  };
});
