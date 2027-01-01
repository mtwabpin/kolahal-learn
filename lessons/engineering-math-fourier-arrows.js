// A chain of turning arrows: the height of its tip, drawn over the turn of the first one, is a sum of sines. The finger turns the first arrow, and more are hung on.
visual('engineering-math-fourier-arrows', (stage) => {
  // Each shape: how often the k-th arrow turns while the first turns once, how long it is, and the curve that it is on the way to.
  const MOST = 6, KINDS = [
    { name: 'Square wave', turns: (k) => 2 * k - 1, long: (n) => 4 / (Math.PI * n), goal: [[0, 0], [0, 1], [180, 1], [180, -1], [360, -1], [360, 0]] },
    { name: 'Sawtooth', turns: (k) => k, long: (n) => 2 / (Math.PI * n), goal: [[0, 0], [0, 1], [360, -1], [360, 0]] },
  ];
  let kind = 0, count = 1, angle = 40;
  const arrows = (c = count) => Array.from({ length: c }, (_, i) => { const n = KINDS[kind].turns(i + 1); return { n, r: KINDS[kind].long(n) }; });
  /** The height of the tip when the first arrow stands at [deg]. */
  const sum = (deg, c) => arrows(c).reduce((s, { n, r }) => s + r * Math.sin(n * deg * Math.PI / 180), 0);

  const W = 360, H = 152, ONE = 40, X = 99, Y = 74, svg = stage.svg(W, H, 'Arrows that turn, each at the tip of the one before, and beside them the height of the last tip as a curve');
  const plot = stage.plot({ svg, x: [0, 360], y: [-1.5, 1.5], box: [212, Y - 1.5 * ONE, 352, Y + 1.5 * ONE], xStep: 180, yStep: 1, xSay: (v) => (v ? `${v}°` : ''), ySay: () => '' });
  for (const v of [1, -1]) svg.add('text', { x: 207, y: Y - v * ONE + 4, class: 'end' }, say(v));
  const goal = plot.points([[0, 0]], 'f dashed'), curve = plot.curve(() => 0, 'e'), done = plot.curve(() => 0, 'e heavy');
  const level = svg.add('line', { class: 'f dashed' });
  const chain = Array.from({ length: MOST }, (_, i) => ({ round: svg.add('circle', { class: 'grid' }), arrow: svg.arrow(`${i ? 'b' : 'a'} bold`) }));
  svg.add('circle', { cx: X, cy: Y, r: 4, class: 'f dot' });
  const tip = svg.add('circle', { r: 5, class: 'e dot' }), dot = svg.add('circle', { r: 5, class: 'e dot' });
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  const first = () => { const r = arrows(1)[0].r * ONE, a = angle * Math.PI / 180; return [X + r * Math.cos(a), Y - r * Math.sin(a)]; };

  stage.drawn(() => {
    let [x, y] = [X, Y];
    const all = arrows();
    chain.forEach(({ round: ring, arrow }, i) => {
      const on = i < all.length;
      svg.show(ring, on);
      if (!on) { arrow.show(false); return; }
      const r = all[i].r * ONE, a = all[i].n * angle * Math.PI / 180, to = [x + r * Math.cos(a), y - r * Math.sin(a)];
      svg.set(ring, { cx: x, cy: y, r });
      arrow.to(x, y, to[0], to[1], 9);
      [x, y] = to;
    });
    svg.set(tip, { cx: x, cy: y });
    svg.set(dot, { cx: plot.X(angle), cy: y });
    svg.set(level, { x1: x, y1: y, x2: plot.X(angle), y2: y });
    const [gx, gy] = first();
    for (const e of grip) svg.set(e, { cx: gx, cy: gy });
    goal.redo(KINDS[kind].goal);
    curve.redo((d) => sum(d));
    done.redo((d) => sum(d), 0, Math.max(angle, 0.5));
  });
  /** At the end of a turn all arrows lie in one line. With another chain it goes back to where they can be told apart. */
  const hang = (c) => { count = c; if (angle >= 355) angle = 20; };
  const run = stage.motion((s) => { angle = Math.min(360, angle + s * 180); if (angle >= 360) run.rest(); stage.update(); }, { go: false });
  stage.numbers(() => `Turns: ${arrows().map(({ n }, i) => `[${i ? 'b' : 'a'}:${n}]`).join(', ')} | [e:height] ≈ ${say(sum(angle))}`);
  const turn = (deg) => { run.rest(); angle = Math.round(limit(deg, 0, 360)); };
  stage.handle({
    at: first,
    // The turn goes on past a half without a jump, and stops at its two ends.
    to: (x, y) => { const a = Math.atan2(Y - y, x - X) * 180 / Math.PI; turn(angle + ((a - angle + 540) % 360 + 360) % 360 - 180); },
    axes: [{ label: 'How far the first arrow is turned', min: 0, max: 360, step: 5, get: () => angle, set: turn, say: (n) => `${n}°` }],
  });
  stage.choice({ label: 'The shape', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { if (i !== kind) { kind = i; hang(1); } } });
  stage.stepper({ label: 'Arrows', color: 'b', min: 1, max: MOST, get: () => count, set: hang });
  stage.buttons([['Turn once', () => { if (stage.calm) angle = 360; else { angle = 0; run.go(); } }]]);
  return {
    checks: { turn: () => count === 1 && angle >= 355, square: () => kind === 0 && count === MOST, saw: () => kind === 1 && count === MOST },
    solve: {
      turn: () => { run.rest(); kind = 0; count = 1; angle = 360; stage.update(); },
      square: () => { kind = 0; hang(MOST); stage.update(); },
      saw: () => { kind = 1; hang(MOST); stage.update(); },
    },
    film: {
      turn: (film) => film.press('Turn once', 2.1),
      square: async (film) => { await film.set(2, MOST); await film.press('Turn once', 2); },
    },
  };
});
