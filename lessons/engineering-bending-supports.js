// A beam with an even load on two supports that a finger moves inward, both alike. The side that is stretched is red, and below are V and M.
visual('engineering-bending-supports', (stage) => {
  // Meters, kN, kN·m. Each half carries its own half of the load, so the picture is the same from both ends.
  const LONG = 10, Q = 2, PUSH = Q * LONG / 2;
  let a = 0;
  const moment = (x) => { const s = Math.min(x, LONG - x); return -Q * s * s / 2 + (s > a ? PUSH * (s - a) : 0); };
  const over = () => moment(a), middle = () => moment(LONG / 2);
  /** The bent line: M added up twice, from the middle outward, and shifted so that it is zero at the supports. Times EI. */
  const N = 50, line = () => { const h = LONG / 2 / N, y = [0]; let slope = 0; for (let k = 0; k < N; k++) { const m = moment(LONG / 2 - (k + 0.5) * h); y.push(y[k] + slope * h + m * h * h / 2); slope += m * h; } const at = (LONG / 2 - a) / h, i = Math.min(N - 1, Math.floor(at)), base = y[i] + (y[i + 1] - y[i]) * (at - i); return y.map((v) => v - base); };

  const W = 360, H = 326, X = 40, M = 29, Y = 52, THICK = 7, BEND = 26 / (5 * Q * LONG ** 4 / 384), svg = stage.svg(W, H, 'A beam with an even load on two supports, its bent shape, and below it the shear force and the bending moment');
  const px = (v) => X + v * M;
  const loads = Array.from({ length: 11 }, () => svg.arrow('a')), top = svg.add('path', { d: `M${X} 20H${px(LONG)}`, class: 'a bold' });
  svg.add('text', { x: px(5), y: 14, class: 'a strong middle' }, '2 kN on each meter');
  const body = svg.add('path', { class: 'f area' }), tense = svg.group(), cells = Array.from({ length: 2 * N }, () => tense.add('path', { class: 'c heavy', style: 'stroke-linecap:round' }));
  const stands = [0, 1].map(() => svg.add('path', { class: 'd area' }));
  const plotV = stage.plot({ svg, x: [0, LONG], y: [-10, 10], box: [X, 146, px(LONG), 200], xStep: 1, yStep: 10, numbers: false });
  const plotM = stage.plot({ svg, x: [0, LONG], y: [-17, 26], box: [X, 222, px(LONG), 314], xStep: 1, yStep: 10, numbers: false });
  for (const [p, y, words] of [[plotV, 10, '10'], [plotV, -10, '−10'], [plotM, 25, '25'], [plotM, 0, '0'], [plotM, -16, '−16']]) svg.add('text', { x: X - 6, y: p.Y(y) + 4, class: 'end' }, words);
  svg.add('text', { x: px(LONG), y: 142, class: 'b end' }, 'V in kN');
  svg.add('text', { x: px(LONG), y: 218, class: 'b end' }, 'M in kN·m');
  plotM.curve((x) => Q * x * (LONG - x) / 2, 'f dashed');
  const area = plotM.points([[0, 0]], 'b area plain'), curve = plotM.points([[0, 0]], 'b bold'), jumps = plotV.points([[0, 0]], 'b bold');
  const marks = [0, 1, 2].map(() => svg.add('circle', { r: 5, class: 'c dot' })), grip = [svg.add('circle', { r: 8, class: 'd grip' }), svg.add('circle', { r: 14, class: 'd halo' })];
  function draw() {
    const half = line(), y = (k) => Y - half[Math.abs(N - k)] * BEND, spot = (k, side) => `${round(px(k * LONG / 2 / N), 1)} ${round(y(k) + side * THICK, 1)}`, all = Array.from({ length: 2 * N + 1 }, (_, k) => k);
    svg.set(body, { d: `M${all.map((k) => spot(k, -1)).join('L')}L${all.reverse().map((k) => spot(k, 1)).join('L')}Z` });
    cells.forEach((e, k) => { const m = moment((k + 0.5) * LONG / 2 / N), side = m > 0 ? 1 : -1; svg.set(e, { d: `M${spot(k, side)}L${spot(k + 1, side)}`, style: `stroke-linecap:butt;stroke-opacity:${round(Math.min(1, Math.sqrt(Math.abs(m) / 12)), 2)}` }); });
    loads.forEach((e, i) => e.to(px(i), 20, px(i), y(i * 2 * N / LONG) - THICK - 1, 7));
    stands.forEach((e, i) => svg.set(e, { d: `M${px(i ? LONG - a : a)} ${Y + THICK + 1}l-10 16h20Z` }));
    const list = Array.from({ length: 81 }, (_, k) => k * LONG / 80).concat([a, LONG - a]).sort((p, q) => p - q).map((x) => [x, moment(x)]);
    curve.redo(list);
    area.redo([[0, 0], ...list, [LONG, 0]]);
    jumps.redo([[0, 0], [a, -Q * a], [a, PUSH - Q * a], [LONG - a, Q * a - PUSH], [LONG - a, Q * a], [LONG, 0]]);
    [a, LONG / 2, LONG - a].forEach((v, i) => { svg.set(marks[i], { cx: px(v), cy: plotM.Y(moment(v)) }); svg.show(marks[i], i === 1 || a > 0.05); });
    for (const e of grip) svg.set(e, { cx: px(a), cy: 104 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:Supports] ${say(a, 1)} m from the ends | [b:M] over them ${say(over(), 1)}, in the middle ${say(middle(), 1)} kN·m`);
  // Near the best place the supports go there exactly: where M over them is as large as in the middle. A finger has a little more room than a key.
  const BEST = LONG * (Math.SQRT2 - 1) / 2, put = (v) => { a = limit(snap(v, 0.1), 0, 4); if (Math.abs(a - BEST) < 0.05) a = BEST; };
  stage.handle({ at: () => [px(a), 104], way: 'sideways', to: (x) => { const v = (x - X) / M; put(Math.abs(v - BEST) < 0.13 ? BEST : v); }, axes: [{ label: 'How far the supports stand in from the ends', min: 0, max: 4, step: 0.1, get: () => a, set: put, say: (v) => `${say(v, 1)} m` }] });
  const solve = (v) => () => { put(v); stage.update(); }, near = (v, room) => !stage.held && Math.abs(a - v) < room;
  return { checks: { over: () => near(1, 0.05), least: () => near(BEST, 0.01), top: () => !stage.held && a >= 2.49 }, solve: { over: solve(1), least: solve(BEST), top: solve(2.5) } };
});
