// Two alternating voltages of the same frequency in a row. Each is an arrow that turns, and their sum is the arrow from the start of the first to the tip of the second.
visual('engineering-alternating-arrows', (stage) => {
  // Peak values in V. The height of a tip is the voltage at that moment.
  const ONE = 3, TWO = 4, ROUND = 2; // seconds for one turn here
  let shift = 50, turn = 0, idle = 0;
  const rad = (deg) => deg * Math.PI / 180;
  const sum = () => [ONE + TWO * Math.cos(rad(shift)), TWO * Math.sin(rad(shift))], peak = () => Math.hypot(...sum()), ahead = () => Math.atan2(sum()[1], sum()[0]);

  const W = 360, H = 232, X = 112, Y = 116, PX = 14.6, svg = stage.svg(W, H, 'Two arrows, one put to the tip of the other, and their sum. Beside them the three waves that the tips draw while the arrows turn');
  const ring = svg.add('circle', { cx: X, cy: Y, class: 'e dashed' });
  svg.add('path', { d: `M6 ${Y}H218M${X} 8V224`, class: 'grid' });
  const plot = stage.plot({ svg, x: [0, 1], y: [-7.4, 7.4], box: [228, Y - 7.4 * PX, 352, Y + 7.4 * PX], xStep: 0.25, yStep: 20, numbers: false });
  svg.add('text', { x: 352, y: Y + 17, class: 'end' }, 'time');
  const wave = (p, angle) => (t) => p * Math.sin(TAU * t + angle);
  const lines = [plot.curve(wave(ONE, 0), 'a bold'), plot.curve(() => 0, 'b bold'), plot.curve(() => 0, 'e heavy')];
  const level = svg.add('path', { class: 'e dashed' });
  const arrows = ['a heavy', 'b heavy', 'e heavy'].map((c) => svg.arrow(c)), names = ['a', 'b', 'e'].map((c) => svg.add('text', { class: `${c} strong middle` }));
  const grip = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 7, class: 'b grip' })];
  const dots = ['a', 'b', 'e'].map((c) => svg.add('circle', { r: 4.5, class: `${c} dot` }));
  const spin = ([x, y]) => [X + PX * (x * Math.cos(turn) - y * Math.sin(turn)), Y - PX * (x * Math.sin(turn) + y * Math.cos(turn))];

  /** Only what turns. */
  function move() {
    const o = [X, Y], one = spin([ONE, 0]), tip = spin(sum()), p = peak(), flat = Math.abs(sum()[1]) < 0.01, side = shift ? -7 : 7;
    // All three in one line: the sum is drawn beside the others, so that they are seen.
    const off = flat ? [-side * Math.sin(turn), -side * Math.cos(turn)] : [0, 0], [from, to] = [o, tip].map((q) => [q[0] + off[0], q[1] + off[1]]);
    arrows[0].to(...o, ...one, 13);
    arrows[1].to(...one, ...tip, 13);
    arrows[2].to(...from, ...to, 15);
    // Each name beside the middle of its arrow, away from the third corner.
    const beside = (e, a, b, c, text) => {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      if (n[0] * (c[0] - m[0]) + n[1] * (c[1] - m[1]) > 1e-6) n = n.map((v) => -v);
      svg.set(e, { x: m[0] + n[0] * 17, y: m[1] + n[1] * 17 + 5 }, text);
    };
    beside(names[0], o, one, tip, '3 V');
    beside(names[1], one, tip, o, '4 V');
    beside(names[2], flat && !shift ? to : from, flat && !shift ? from : to, one, `${say(p, 1)} V`);
    svg.show(names[2], p > 1.6 || flat);
    for (const g of grip) svg.set(g, { cx: tip[0], cy: tip[1] });
    svg.set(level, { d: `M${round(tip[0], 1)} ${round(tip[1], 1)}H${plot.X(turn / TAU)}` });
    const at = turn / TAU;
    [wave(ONE, 0), wave(TWO, rad(shift)), wave(p, ahead())].forEach((f, k) => svg.set(dots[k], { cx: plot.X(at), cy: plot.Y(f(at)) }));
  }
  function draw() {
    svg.set(ring, { r: peak() * PX });
    lines[1].redo(wave(TWO, rad(shift)));
    lines[2].redo(wave(peak(), ahead()));
    move();
  }
  stage.drawn(draw);
  // After each change the arrows turn once, and rest.
  const time = stage.motion((s) => {
    if (idle < 0.35) { idle += s; return; }
    turn += s * TAU / ROUND;
    if (turn >= TAU) { turn = 0; time.rest(); }
    move();
    stage.update();
  }, { go: false });
  stage.numbers(() => `[b:4 V] is ${!shift ? 'in phase with' : shift < 0 ? `${-shift}° behind` : `${shift}° ahead of`} [a:3 V] | [e:Sum] ${is(peak(), 1)} V peak`);
  const put = (deg) => { shift = Math.round(limit(deg, -180, 180) / 5) * 5; idle = 0; if (!stage.calm) time.go(); };
  stage.handle({
    at: () => spin(sum()),
    to: (x, y) => { const one = spin([ONE, 0]); let a = (Math.atan2(one[1] - y, x - one[0]) - turn) * 180 / Math.PI; while (a > 180) a -= 360; while (a < -180) a += 360; put(a); },
    axes: [{ label: 'How far the second voltage is ahead, in degrees', min: -180, max: 180, step: 5, get: () => shift, set: put, say: (n) => `${n}°` }],
  });
  const solve = (deg) => () => { put(deg); stage.update(); }, show = (deg) => async (film) => { await film.set(0, deg); await film.wait(ROUND + 0.4); };
  return {
    checks: { most: () => shift === 0, five: () => Math.abs(shift) === 90, least: () => Math.abs(shift) === 180 },
    solve: { most: solve(0), five: solve(90), least: solve(180) },
    film: { most: show(0), five: show(90), least: show(180) },
  };
});
