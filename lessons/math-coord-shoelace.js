// The area of a triangle from its corners: a board with pegs, and beside it the corners in a list, with the products
// that are taken crosswise, like the laces of a shoe.
visual('math-coord-shoelace', (stage) => {
  const W = 360, H = 250, S = 26, LEFT = 24, BOTTOM = 226, SIZE = 8, NAMES = ['A', 'B', 'C'];
  const at = [[1, 1], [6, 2], [3, 6]];
  const X = (x) => LEFT + x * S, Y = (y) => BOTTOM - y * S, next = (i) => (i + 1) % 3;
  const down = () => NAMES.map((_, i) => at[i][0] * at[next(i)][1]), up = () => NAMES.map((_, i) => at[i][1] * at[next(i)][0]);
  const sum = (list) => list.reduce((a, b) => a + b, 0), twice = () => sum(down()) - sum(up());

  const svg = stage.svg(W, H, 'A triangle on a board with pegs, and a list of its corners with crossing lines');
  svg.add('rect', { x: X(0), y: Y(SIZE), width: SIZE * S, height: SIZE * S, class: 'axis' });
  for (let x = 0; x <= SIZE; x++) for (let y = 0; y <= SIZE; y++) svg.add('circle', { cx: X(x), cy: Y(y), r: 1.6, class: 'f solid plain' });
  for (let v = 0; v <= SIZE; v += 2) {
    svg.add('text', { x: X(v), y: BOTTOM + 18, class: 'middle' }, v);
    if (v) svg.add('text', { x: LEFT - 8, y: Y(v) + 4, class: 'end' }, v);
  }
  const face = svg.add('polygon'), ways = NAMES.map(() => svg.arrow('e bold')), rims = NAMES.map(() => svg.add('line', { class: 'e bold' }));
  const spots = NAMES.map((k) => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' }), svg.add('text', { class: 'strong middle' }, k)]);
  // The list: A, B, C, and A once more.
  const row = (i) => 58 + i * 48, XX = 286, YY = 338;
  svg.add('text', { x: XX, y: 28, class: 'middle' }, 'x');
  svg.add('text', { x: YY, y: 28, class: 'middle' }, 'y');
  for (let i = 0; i < 3; i++) {
    svg.add('line', { x1: XX + 9, y1: row(i) + 3, x2: YY - 9, y2: row(i + 1) - 12, class: 'a bold' });
    svg.add('line', { x1: YY - 9, y1: row(i) + 3, x2: XX + 9, y2: row(i + 1) - 12, class: 'b bold' });
  }
  const list = [0, 1, 2, 0].map((c, i) => { svg.add('text', { x: 256, y: row(i), class: 'e strong middle' }, NAMES[c]); return [XX, YY].map((x) => svg.add('text', { x, y: row(i), class: 'strong middle' })); });

  function draw() {
    const points = at.map(([x, y]) => [X(x), Y(y)]), middle = [0, 1].map((k) => sum(points.map((q) => q[k])) / 3), sign = Math.sign(twice());
    svg.set(face, { points: points.map((q) => q.join(',')).join(' '), class: `${sign < 0 ? 'c' : 'd'} area plain` });
    points.forEach(([x, y], i) => {
      const [u, v] = points[next(i)], [mx, my] = [x + (u - x) * 0.56, y + (v - y) * 0.56];
      ways[i].to(x, y, mx, my);
      svg.set(rims[i], { x1: mx, y1: my, x2: u, y2: v });
      for (const e of spots[i].slice(0, 2)) svg.set(e, { cx: x, cy: y });
      // The name on the side away from the triangle's middle, or above for three on a line. Where the board ends, straight up or down.
      const [dx, dy] = sign ? [x - middle[0], y - middle[1]] : [0, -1], l = Math.hypot(dx, dy), fits = (v) => v > Y(SIZE) + 6 && v < BOTTOM - 4;
      let [nx, ny] = [x + dx / l * 23, y + dy / l * 23];
      if (!fits(ny) || nx < LEFT + 6 || nx > X(SIZE) - 6) [nx, ny] = [limit(x, LEFT + 8, X(SIZE) - 8), y + (fits(y + Math.sign(dy) * 23) ? Math.sign(dy) || -1 : fits(y - 23) ? -1 : 1) * 23];
      svg.set(spots[i][2], { x: nx, y: ny + 5 });
    });
    list.forEach(([a, b], i) => { svg.set(a, {}, at[i % 3][0]); svg.set(b, {}, at[i % 3][1]); });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${down().join(' + ')} = ${sum(down())}] | [b:${up().join(' + ')} = ${sum(up())}] | half of ${sum(down())} − ${sum(up())}: **${say(twice() / 2)}**`);
  // The corners stay 2 apart, so that a finger can always take each.
  const put = (i, x, y) => {
    const to = [x, y].map((v) => limit(Math.round(v), 0, SIZE));
    if (at.every((o, k) => k === i || Math.hypot(o[0] - to[0], o[1] - to[1]) >= 2)) at[i] = to;
  };
  NAMES.forEach((k, i) => stage.handle({
    at: () => [X(at[i][0]), Y(at[i][1])], to: (x, y) => put(i, (x - LEFT) / S, (BOTTOM - y) / S),
    axes: [{ label: `${k}: x`, min: 0, max: SIZE, step: 1, get: () => at[i][0], set: (v) => put(i, v, at[i][1]) }, { label: `${k}: y`, min: 0, max: SIZE, step: 1, get: () => at[i][1], set: (v) => put(i, at[i][0], v) }],
  }));
  const go = (...points) => () => { points.forEach((q, i) => { at[i] = q; }); stage.update(); };
  return {
    checks: { sixteen: () => Math.abs(twice()) === 32, line: () => twice() === 0, other: () => twice() < 0 },
    solve: { sixteen: go([0, 1], [8, 1], [3, 5]), line: go([0, 1], [8, 5], [4, 3]), other: go([0, 1], [3, 6], [7, 2]) },
  };
});
