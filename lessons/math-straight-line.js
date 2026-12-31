// A straight line: pulled at its start it moves up and down, pulled at the second point it turns around its start.
// Stairs along it show the slope: always 1 to the right, then m up or down.
visual('math-straight-line', (stage) => {
  const AT = 2, RINGS = [[-2, 4], [4, 1]];
  let m = 0.5, c = 1;
  const y = (x) => m * x + c;
  const svg = stage.svg(360, 326, 'A straight line on a grid, with steps along it');
  const plot = stage.plot({ svg, x: [-2, 6], y: [-3, 5], box: [28, 10, 332, 314], xStep: 1, yStep: 1, xName: 'x', yName: 'y' });
  const { X, Y } = plot;
  const stairs = plot.inside.add('path', { class: 'c bold' });
  const line = plot.curve(y, 'a heavy');
  for (const [px, py] of RINGS) svg.add('circle', { cx: X(px), cy: Y(py), r: 9, class: 'd bold' });
  const one = svg.add('text', { class: 'c middle' }, '1'), up = svg.add('text', { class: 'c strong' });
  const grips = [svg.group(), svg.group()];
  grips.forEach((g, i) => { g.add('circle', { r: 14, class: `${i ? 'c' : 'b'} halo` }); g.add('circle', { r: 8, class: `${i ? 'c' : 'b'} grip` }); });
  stage.drawn(() => {
    line.redo(y);
    let d = `M${X(0)} ${Y(c)}`;
    for (let i = 0; i < 4; i++) d += `H${X(i + 1)}V${Y(y(i + 1))}`;
    svg.set(stairs, { d });
    // The words stand by the third step, away from both points.
    svg.show(one, m !== 0);
    svg.show(up, m !== 0);
    const seen = y(3) < 4.8 && y(3) > -2.8;
    svg.set(one, { x: X(2.55), y: Y(y(2)) + (m > 0 ? 17 : -8) });
    svg.set(up, { x: X(3) + 7, y: Y(y(2.5)) + 5 }, say(m));
    if (!seen) { svg.show(one, false); svg.show(up, false); }
    [[0, c], [AT, y(AT)]].forEach(([px, py], i) => grips[i].set(grips[i].root, { transform: `translate(${X(px)} ${Y(py)})` }));
  });
  // Both points stay on the grid that is shown.
  const start = (v) => { c = limit(Math.round(v), Math.max(-3, -3 - AT * m), Math.min(5, 5 - AT * m)); };
  const slope = (v) => { m = limit(Math.round(v * 2) / 2, (-3 - c) / AT, (5 - c) / AT); };
  stage.handle({ at: () => [X(0), Y(c)], to: (_, py) => start(plot.yAt(py)), way: 'upright', axes: [{ label: 'Start, c', min: -3, max: 5, step: 1, get: () => c, set: start }] });
  stage.handle({ at: () => [X(AT), Y(y(AT))], to: (_, py) => slope((plot.yAt(py) - c) / AT), way: 'upright', axes: [{ label: 'Slope, m', min: -4, max: 4, step: 0.5, get: () => m, set: slope }] });
  stage.numbers(() => `$y = \\c{${round(m)}} \\cdot x ${c < 0 ? '-' : '+'} \\b{${Math.abs(c)}}$ | [c:slope] ${say(m)} | [b:start] ${say(c)}`);
  const set = (...to) => () => { [m, c] = to; stage.update(); };
  return {
    checks: { down: () => m === -1, given: () => m === 2 && c === -1, rings: () => RINGS.every(([px, py]) => Math.abs(y(px) - py) < 1e-9) },
    solve: { down: set(-1, 1), given: set(2, -1), rings: set(-0.5, 3) },
  };
});
