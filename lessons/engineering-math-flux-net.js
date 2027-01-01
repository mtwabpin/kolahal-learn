// Flux as what goes through a net in one second. The stream is slow at its banks. A finger pulls both ends of the net, and the water that goes through is drawn as an area.
visual('engineering-math-flux-net', (stage) => {
  const W = 360, H = 250, U = 50, CY = 124, X0 = 24, LONG = 5; // 50 units are 1 m; the net is 1 m deep
  let ends = [[1.2, -1], [1.2, 0.6]]; // A and B, in meters: along the stream, and up from its middle

  // ---- The numbers: the speed is 1.5 (1 - y²/4) m/s, from bank to bank 4 m ----
  const speed = (y) => 1.5 * (1 - y * y / 4);
  const below = (y) => 1.5 * (y - y ** 3 / 12); // its integral over y
  /** What goes through to the right, seen from A to B: only the heights of the ends count, as the stream has one direction. */
  const flux = () => round(below(ends[1][1]) - below(ends[0][1]), 6);
  const length = () => Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]);
  /** A finger is caught by the banks and by the height of the other end, the arrow keys aren't. */
  const put = (i, x, y, finger = false) => {
    const p = [limit(snap(x, 0.1), 0, LONG), limit(snap(y, 0.1), -2, 2)], o = ends[1 - i];
    if (finger && Math.abs(p[1]) > 1.85) p[1] = 2 * Math.sign(p[1]);
    else if (finger && Math.abs(p[1] - o[1]) < 0.15) p[1] = o[1];
    if (Math.hypot(p[0] - o[0], p[1] - o[1]) >= 1.2) ends = ends.map((e, k) => (k === i ? p : e));
  };

  // ---- The drawing ----
  const at = ([x, y]) => [X0 + x * U, CY - y * U], path = (list) => `M${list.map((p) => at(p).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const svg = stage.svg(W, H, 'A stream from left to right between two banks, and a straight net with two ends that can be pulled');
  svg.add('rect', { x: 0, y: CY - 2 * U, width: W, height: 4 * U, class: 'a area plain', style: 'fill-opacity:.13' });
  for (const s of [-1, 1]) {
    let d = `M0 ${CY - s * 2 * U}H${W}`;
    for (let x = 6; x < W; x += 15) d += `M${x} ${CY - s * 2 * U}l7 ${-s * 9}`;
    svg.add('path', { d, class: 'f' });
  }
  for (let j = -3; j <= 3; j++) for (let i = 0; i < 4; i++) {
    const y = j * 0.5, x = 10 + i * 92 + (j % 2 ? 30 : 0);
    const a = svg.arrow('a');
    a.line.style.strokeOpacity = a.head.style.fillOpacity = a.head.style.strokeOpacity = '.6';
    a.to(x, CY - y * U, x + speed(y) * 34, CY - y * U, 7);
  }
  const through = svg.add('path', { class: 'area' }), net = svg.add('path', { class: 'heavy', style: 'stroke:var(--text)' }), knots = svg.add('path', { style: 'stroke:var(--text);stroke-width:1.5' });
  const way = svg.arrow('e bold');
  const names = ['A', 'B'].map((t) => svg.add('text', { class: 'strong middle' }, t));
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  function draw() {
    const [a, b] = ends, list = Array.from({ length: 31 }, (_, k) => [a[0] + (b[0] - a[0]) * k / 30, a[1] + (b[1] - a[1]) * k / 30]);
    svg.set(through, { d: `${path([...list, ...[...list].reverse().map(([x, y]) => [x + speed(y), y])])}Z`, class: `${flux() < 0 ? 'c' : 'd'} area`, style: 'fill-opacity:.45' });
    svg.show(through, flux());
    svg.set(net, { d: path([a, b]) });
    const [ax, ay] = at(a), [bx, by] = at(b), l = Math.hypot(bx - ax, by - ay), [tx, ty] = [(bx - ax) / l, (by - ay) / l], [nx, ny] = [-ty, tx]; // n: to the right, seen on the way from A to B
    let d = '';
    for (let s = 9; s < l - 4; s += 9) d += `M${(ax + tx * s - nx * 4).toFixed(1)} ${(ay + ty * s - ny * 4).toFixed(1)}l${(nx * 8).toFixed(1)} ${(ny * 8).toFixed(1)}`;
    svg.set(knots, { d });
    const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
    way.to(mx, my, mx + nx * 30, my + ny * 30);
    ends.forEach((p, i) => {
      const [x, y] = at(p), side = i ? 1 : -1;
      for (const e of grips[i]) svg.set(e, { cx: x, cy: y });
      svg.set(names[i], { x: limit(x + side * tx * 23, 10, W - 10), y: limit(y + side * ty * 23 + 5, CY - 2 * U - 9, CY + 2 * U + 21) });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Length of the net ${is(length(), 1)} m | [${flux() < 0 ? 'c' : 'd'}:Flux] ${is(flux())} m³/s`);
  ends.forEach((_, i) => stage.handle({
    at: () => at(ends[i]), to: (x, y) => put(i, (x - X0) / U, (CY - y) / U, true),
    axes: [0, 1].map((c) => ({ label: `End ${'AB'[i]}, ${c ? 'across the stream' : 'along the stream'}`, min: c ? -2 : 0, max: c ? 2 : LONG, step: 0.1, get: () => ends[i][c], set: (v) => { const p = [...ends[i]]; p[c] = v; put(i, ...p); }, say: () => `flux ${say(flux())} cubic meters per second` })),
  }));
  const go = (a, b) => () => { ends = [a, b]; stage.update(); };
  return {
    checks: { whole: () => !stage.held && flux() === 4, long: () => !stage.held && flux() === 4 && length() >= 5 - 1e-9, none: () => !stage.held && flux() === 0, back: () => !stage.held && flux() <= -1 },
    solve: { whole: go([1.2, -2], [1.2, 2]), long: go([0.5, -2], [3.8, 2]), none: go([0.5, 1], [3.8, 1]), back: go([0.5, 1], [3.8, -1]) },
  };
});
