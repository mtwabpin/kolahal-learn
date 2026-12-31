// y = x² + bx + c, moved up and down at the place where it crosses the y axis. The stretch between its zeros is √D long, so the
// square on that stretch has the area D = b² − 4c. Both axes have the same scale, so it is a real square.
visual('math-discriminant-square', (stage) => {
  const B = 5, LOW = -4, HIGH = 6;
  let b = 2, c = -3;
  const D = () => b * b - 4 * c;
  const svg = stage.svg(360, 314, 'A parabola, the axis it is symmetrical about, and a square on the stretch between its zeros');
  const plot = stage.plot({ svg, x: [-6.2, 6.2], y: [-4.4, 6.6], box: [10, 4, 350, 305.6], xStep: 2, yStep: 2 });
  const area = plot.inside.add('rect', { class: 'd area plain' }), edge = plot.inside.add('rect', { class: 'd' });
  const middle = plot.inside.add('line', { y1: plot.top, y2: plot.bottom, class: 'b bold dashed' });
  const curve = plot.curve(() => 0, 'e bold');
  const stretch = svg.add('line', { y1: plot.Y(0), y2: plot.Y(0), class: 'd heavy' });
  const dots = [0, 1].map(() => svg.add('circle', { cy: plot.Y(0), r: 6, class: 'd dot' }));
  const name = svg.add('text', { class: 'd strong middle' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const letter = svg.add('text', { class: 'e strong' }, 'c');

  stage.drawn(() => {
    const d = D(), mid = -b / 2, arm = d >= 0 ? Math.sqrt(d) / 2 : 0, left = plot.X(mid - arm), right = plot.X(mid + arm), wide = right - left;
    curve.redo((x) => x * x + b * x + c);
    svg.set(middle, { x1: plot.X(mid), x2: plot.X(mid) });
    for (const e of [area, edge]) { svg.set(e, { x: left, y: plot.Y(0) - wide, width: wide, height: wide }); svg.show(e, d > 0); }
    svg.set(stretch, { x1: left, x2: right });
    dots.forEach((e, i) => { svg.set(e, { cx: i ? right : left }); svg.show(e, d >= 0); });
    // In the wider half of the square, away from the y axis and its numbers.
    svg.set(name, { x: plot.X(mid) + (mid >= 0 ? 1 : -1) * wide / 4, y: plot.Y(0) - wide / 2 + 5 }, wide > 105 ? `D = ${d}` : d);
    svg.show(name, wide > 60);
    svg.set(grip.root, { transform: `translate(${plot.X(0)} ${plot.Y(c)})` });
    svg.set(letter, { x: plot.X(0) + 20, y: plot.Y(c) + 5 });
  });
  const inside = (n) => (n < 0 ? `(${n})` : n);
  const zeros = () => {
    const d = D(), arm = Math.sqrt(d) / 2;
    if (d < 0) return 'No zeros';
    return d ? `Zeros ${exact(arm) ? '' : '≈ '}${say(-b / 2 - arm)} and ${say(-b / 2 + arm)}` : `One zero: ${say(-b / 2)}`;
  };
  stage.numbers(() => `$\\d{D} = ${inside(b)}^2 - 4 \\cdot ${inside(c)} = \\d{${D()}}$ | ${zeros()}`);
  const setC = (v) => { c = limit(Math.round(v), LOW, HIGH); };
  stage.handle({
    at: () => [plot.X(0), plot.Y(c)], to: (x, y) => setC(plot.yAt(y)), way: 'upright',
    axes: [{ label: 'c', min: LOW, max: HIGH, step: 1, get: () => c, set: setC }],
  });
  stage.slider({ letter: 'b', label: 'moves the axis of symmetry', color: 'b', min: -B, max: B, get: () => b, set: (v) => { b = v; } });
  const set = (...to) => () => { [b, c] = to; stage.update(); };
  return {
    checks: { one: () => D() === 0, none: () => D() < 0, five: () => D() === 25 },
    solve: { one: set(2, 1), none: set(2, 3), five: set(-3, -4) },
  };
});
