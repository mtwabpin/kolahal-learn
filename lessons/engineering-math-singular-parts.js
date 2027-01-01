// A matrix taken apart: turn, stretch along the axes, turn again. Four small pictures show a disc after each part, and the finger works each part
// in its own picture. The goal in the last one is what the matrix itself makes of the disc.
visual('engineering-math-singular-parts', (stage) => {
  const W = 360, H = 328, U = 36, LEVER = 52;
  // Two matrices by rows. Both stretch by 2 and 0.5. For A the first turn is -36.87° and the last 53.13°, for B they are -45° and 45°.
  const ALL = [
    { name: 'A', m: [[1.2, 0.4], [1.1, 1.2]], first: -Math.atan2(3, 4) * 360 / TAU, last: Math.atan2(4, 3) * 360 / TAU },
    { name: 'B', m: [[1.25, 0.75], [0.75, 1.25]], first: -45, last: 45 },
  ];
  const now = { which: 0, first: 20, s: [1.4, 1], last: 0 };
  const F = [[-0.34, -0.56], [-0.34, 0.6], [0.44, 0.6], [0.44, 0.36], [-0.08, 0.36], [-0.08, 0.12], [0.26, 0.12], [0.26, -0.12], [-0.08, -0.12], [-0.08, -0.56]];

  // ---- The numbers ----
  const times = (p, q) => p.map((r) => [0, 1].map((j) => r[0] * q[0][j] + r[1] * q[1][j]));
  const turn = (deg) => { const a = deg * TAU / 360; return [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]]; };
  const on = (m, [x, y]) => m.map(([p, q]) => p * x + q * y);
  /** The matrix after 0, 1, 2 or 3 of the parts. */
  const after = (k) => { let m = [[1, 0], [0, 1]]; if (k > 0) m = turn(now.first); if (k > 1) m = times([[now.s[0], 0], [0, now.s[1]]], m); if (k > 2) m = times(turn(now.last), m); return m; };
  const far = (p, q) => Math.max(...p.flatMap((r, i) => r.map((v, j) => Math.abs(v - q[i][j]))));
  const square = (m) => times(m, [[m[0][0], m[1][0]], [m[0][1], m[1][1]]]); // M times its transpose: the same for two matrices that give the same ellipse
  const goal = () => ALL[now.which].m;
  const shapeFits = () => far(square(after(3)), square(goal())) < 0.12;
  const allFits = () => far(after(3), goal()) < 0.06;
  const clean = (deg) => ((deg + 180) % 360 + 360) % 360 - 180;
  /** A whole number of degrees, or exactly the goal's turn when that is near, or half a turn from it. */
  const snapTo = (deg, want, near) => { for (const w of [want, want + 180]) if (Math.abs(clean(deg - w)) < near) return clean(w); return clean(Math.round(deg)); };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A disc with the letter F in four pictures: as it is, turned, stretched, and turned again');
  const MID = [[90, 84], [270, 84], [90, 246], [270, 246]], NAMES = ['1  The disc', '2  Turned', '3  Stretched', '4  Turned again'];
  svg.add('path', { d: `M180 4V${H - 4}M4 164H${W - 4}`, class: 'grid' });
  const path = (k, m, list) => `M${list.map((p) => { const [x, y] = on(m, p); return `${(MID[k][0] + x * U).toFixed(1)} ${(MID[k][1] - y * U).toFixed(1)}`; }).join('L')}Z`;
  const ROUND = Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * TAU), Math.sin(i / 48 * TAU)]);
  const goalShape = [svg.add('path', { class: 'd bold dashed' }), svg.add('path', { class: 'd bold dashed' })];
  const cells = MID.map(([x, y], k) => {
    svg.add('path', { d: `M${x - 80} ${y}H${x + 80}M${x} ${y - 66}V${y + 74}`, class: 'grid' });
    const lever = k === 1 || k === 3 ? svg.add('path', { class: 'f dashed' }) : null;
    const disc = svg.add('path', { class: 'e area' }), letter = svg.add('path', { class: 'e area', style: 'fill-opacity:.6' });
    const arms = [svg.arrow('a bold'), svg.arrow('b bold')];
    svg.add('text', { x: x - 84, y: y - 66 }, NAMES[k]);
    return { disc, letter, lever, arms };
  });
  const grips = ['f', 'a', 'b', 'f'].map((c) => [svg.add('circle', { r: 13, class: `${c} halo` }), svg.add('circle', { r: 7, class: `${c} grip` })]);
  const spot = (k, deg, r = LEVER) => [MID[k][0] + r * Math.cos(deg * TAU / 360), MID[k][1] - r * Math.sin(deg * TAU / 360)];
  const places = () => [spot(1, now.first), [MID[2][0] + now.s[0] * U + 9, MID[2][1]], [MID[2][0], MID[2][1] - now.s[1] * U - 24], spot(3, now.last)];
  function draw() {
    // The two arrows that the first turn brings onto the axes: where they come from in the first picture, and where they go.
    const back = turn(-now.first), pair = [[back[0][0], back[1][0]], [back[0][1], back[1][1]]];
    cells.forEach(({ disc, letter, lever, arms }, k) => {
      const m = after(k);
      svg.set(disc, { d: path(k, m, ROUND) });
      svg.set(letter, { d: path(k, m, F) });
      pair.forEach((p, i) => { const [x, y] = on(m, p); arms[i].to(...MID[k], MID[k][0] + x * U, MID[k][1] - y * U, 9); });
      if (lever) { const [x, y] = spot(k, k === 1 ? now.first : now.last); svg.set(lever, { d: `M${MID[k][0]} ${MID[k][1]}L${x} ${y}` }); }
    });
    [ROUND, F].forEach((list, i) => svg.set(goalShape[i], { d: path(3, goal(), list) }));
    places().forEach(([x, y], i) => grips[i].forEach((c) => svg.set(c, { cx: x, cy: y })));
  }
  stage.drawn(draw);
  const deg = (v) => `${say(v, 0)}°`;
  stage.numbers(() => `turn by ${deg(now.first)} | stretch × [a:${say(now.s[0], 1)}] and × [b:${say(now.s[1], 1)}] | turn by ${deg(now.last)}`);
  const angle = (k, x, y) => Math.atan2(MID[k][1] - y, x - MID[k][0]) * 360 / TAU;
  const turner = (i, k, key, label) => stage.handle({
    at: () => places()[i], to: (x, y) => { now[key] = snapTo(angle(k, x, y), ALL[now.which][key], 4); },
    axes: [{ label, min: -180, max: 180, step: 1, get: () => now[key], set: (v) => { now[key] = snapTo(v, ALL[now.which][key], 0.6); }, say: deg }],
  });
  const stretch = (i, label, [min, max], from) => stage.handle({
    at: () => places()[i + 1], way: i ? 'upright' : 'sideways', to: (x, y) => { now.s[i] = limit(round(from(x, y), 1), min, max); },
    axes: [{ label, min, max, step: 0.1, get: () => now.s[i], set: (v) => { now.s[i] = round(v, 1); }, say: (v) => `times ${say(v, 1)}` }],
  });
  turner(0, 1, 'first', 'The first turn');
  stretch(0, 'Stretch sideways', [1, 2.1], (x) => (x - MID[2][0] - 9) / U);
  stretch(1, 'Stretch upright', [0.3, 1.1], (x, y) => (MID[2][1] - 24 - y) / U);
  turner(3, 3, 'last', 'The second turn');
  stage.choice({ label: 'The matrix', options: ['Matrix A', 'Matrix B'], get: () => now.which, set: (k) => { now.which = k; } });
  const go = (which, all) => () => { const t = ALL[which]; Object.assign(now, { which, s: [2, 0.5], last: t.last }, all ? { first: t.first } : {}); stage.update(); };
  return {
    checks: {
      outline: () => !stage.held && now.which === 0 && shapeFits(),
      letter: () => !stage.held && now.which === 0 && allFits(),
      mirror: () => !stage.held && now.which === 1 && allFits(),
    },
    solve: { outline: go(0, false), letter: go(0, true), mirror: go(1, true) },
  };
});
