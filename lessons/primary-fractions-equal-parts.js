// Equal parts: a cake is cut in four from one point. The point is moved until all four pieces have the same number of small squares.
visual('primary-fractions-equal-parts', (stage) => {
  const W = 12, H = 8, U = 26, X0 = 24, Y0 = 12, COLORS = ['a', 'b', 'd', 'c'];
  let straight = false, px = 3, py = 2; // where the cuts meet, in small squares
  const start = (i) => { [straight, px, py] = i ? [true, 9, 3] : [false, 3, 2]; };
  /** The four pieces: their corners, and how many squares they have. Clockwise from the top, or from the top left. */
  const pieces = () => (straight
    ? [[[0, 0], [px, 0], [px, py], [0, py]], [[px, 0], [W, 0], [W, py], [px, py]], [[px, py], [W, py], [W, H], [px, H]], [[0, py], [px, py], [px, H], [0, H]]]
    : [[[0, 0], [W, 0], [px, py]], [[W, 0], [W, H], [px, py]], [[W, H], [0, H], [px, py]], [[0, H], [0, 0], [px, py]]]);
  /** The area of a shape from its corners. */
  const size = (list) => Math.abs(list.reduce((sum, [x, y], i) => { const [u, v] = list[(i + 1) % list.length]; return sum + x * v - u * y; }, 0)) / 2;
  const equal = () => pieces().every((p) => size(p) === W * H / 4);

  const svg = stage.svg(360, 232, 'A cake with small squares, cut into four pieces from one point');
  const cake = svg.group(), grip = svg.group();
  grip.add('circle', { r: 15, class: 'e halo', style: 'fill:var(--card);fill-opacity:.7' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const X = (x) => X0 + x * U, Y = (y) => Y0 + y * U;
  stage.drawn(() => {
    cake.clear();
    const all = pieces();
    all.forEach((p, i) => cake.add('path', { d: `M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}Z`, class: `${COLORS[i]} area plain` }));
    for (let x = 1; x < W; x++) cake.add('line', { x1: X(x), x2: X(x), y1: Y(0), y2: Y(H), class: 'grid' });
    for (let y = 1; y < H; y++) cake.add('line', { x1: X(0), x2: X(W), y1: Y(y), y2: Y(y), class: 'grid' });
    all.forEach((p, i) => {
      cake.add('path', { d: `M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}Z`, style: 'stroke:var(--text);stroke-width:2.5' });
      const [cx, cy] = [0, 1].map((k) => p.reduce((sum, c) => sum + c[k], 0) / p.length);
      cake.add('text', { x: X(cx), y: Y(cy) + 7, class: `${COLORS[i]} strong middle`, style: 'font-size:20px' }, size(p));
    });
    svg.set(grip.root, { transform: `translate(${X(px)} ${Y(py)})` });
  });
  stage.numbers(() => (equal() ? `All the same: each piece is $\\frac{1}{4}$` : 'Not the same size: no quarters'));
  stage.handle({
    at: () => [X(px), Y(py)], to: (x, y) => { px = limit(Math.round((x - X0) / U), 2, W - 2); py = limit(Math.round((y - Y0) / U), 2, H - 2); },
    axes: [
      { label: 'The point, from left to right', min: 2, max: W - 2, step: 1, get: () => px, set: (v) => { px = limit(Math.round(v), 2, W - 2); } },
      { label: 'The point, from top to bottom', min: 2, max: H - 2, step: 1, get: () => py, set: (v) => { py = limit(Math.round(v), 2, H - 2); } },
    ],
  });
  stage.choice({ label: 'How it is cut', options: ['Cut to the corners', 'Cut straight'], get: () => Number(straight), set: start });
  const to = (i, x, y) => () => { start(i); [px, py] = [x, y]; stage.update(); };
  return {
    checks: { two: () => !straight && py === H / 2, four: () => !straight && equal(), straight: () => straight && equal() },
    solve: { two: to(0, 3, 4), four: to(0, 6, 4), straight: to(1, 6, 4) },
  };
});
