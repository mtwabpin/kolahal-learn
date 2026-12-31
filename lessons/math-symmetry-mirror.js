// A mirror on squared paper: a finger moves its two ends, and the picture behind it follows. A boot has to land on two marked places, and a rectangle on itself.
visual('math-symmetry-mirror', (stage) => {
  const S = 24, X0 = 12, Y0 = 276, WIDE = 14, HIGH = 11; // squares
  const BOOT = [[2, 6], [3, 6], [3, 3], [5, 3], [5, 2], [2, 2]], BOX = [[4, 7], [10, 7], [10, 3], [4, 3]];
  let kind = 0, ends = [[6, 0], [8, 11]];
  const shape = () => (kind ? BOX : BOOT);
  /** The picture of p behind the line through a and b: as far behind it as p is before it. */
  function mirrored([x, y], [a, b] = ends) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]], t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy);
    return [2 * (a[0] + t * dx) - x, 2 * (a[1] + t * dy) - y];
  }
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05;
  /** Whether two shapes lie on each other, whatever corner comes first. */
  const same = (one, two) => one.every((p) => two.some((q) => near(p, q)));
  const UPRIGHT = [[7, 0], [7, 11]], SLANTED = [[1, 11], [12, 0]], PLACES = [UPRIGHT, SLANTED].map((line) => BOOT.map((p) => mirrored(p, line)));
  const picture = () => shape().map((p) => mirrored(p));
  const on = (p) => near(p, mirrored(p));
  const distance = (p) => { const q = mirrored(p); return Math.hypot(p[0] - q[0], p[1] - q[1]) / 2; };

  const px = ([x, y]) => [X0 + x * S, Y0 - y * S], path = (list) => `M${list.map((p) => px(p).map((v) => round(v, 1)).join(' ')).join('L')}Z`;
  const svg = stage.svg(360, 290, 'A shape on squared paper, a mirror line, and the mirror image of the shape');
  const cut = svg.add('clipPath', { id: 'symmetry-mirror' });
  cut.append(svg.add('rect', { x: X0, y: Y0 - HIGH * S, width: WIDE * S, height: HIGH * S }));
  let grid = '';
  for (let x = 0; x <= WIDE; x++) grid += `M${X0 + x * S} ${Y0}v${-HIGH * S}`;
  for (let y = 0; y <= HIGH; y++) grid += `M${X0} ${Y0 - y * S}h${WIDE * S}`;
  svg.add('path', { d: grid, class: 'grid' });
  const marks = svg.group(), inside = svg.group({ 'clip-path': 'url(#symmetry-mirror)' });
  for (const [i, place] of PLACES.entries()) {
    marks.add('path', { d: path(place), class: 'd dashed bold' });
    const [x, y] = px(i ? [6.5, 7.5] : [11.5, 5.4]);
    marks.add('text', { x, y: y + 5, class: 'd strong middle' }, i + 1);
  }
  const image = inside.add('path', { class: 'b area bold' }), own = svg.add('path', { class: 'a area bold' });
  const way = inside.add('path', { class: 'c bold' }), corner = inside.add('path', { class: 'c' });
  const line = svg.add('line', { class: 'e heavy' });
  const dots = [svg.add('circle', { r: 5, class: 'a dot' }), inside.add('circle', { r: 5, class: 'b dot' })];
  const names = [svg.add('text', { class: 'a strong middle' }, 'K'), inside.add('text', { class: 'b strong middle' }, 'K′')];
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; });
  stage.drawn(() => {
    svg.show(marks, !kind);
    svg.set(own, { d: path(shape()) });
    svg.set(image, { d: path(picture()) });
    const k = shape()[0], q = mirrored(k), [p1, p2] = [px(k), px(q)], long = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    svg.set(way, { d: `M${p1}L${p2}` });
    // The small square where the way crosses the mirror.
    const u = [(p2[0] - p1[0]) / (long || 1) * 9, (p2[1] - p1[1]) / (long || 1) * 9], m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    svg.set(corner, { d: long > 30 ? `M${m[0] + u[0]} ${m[1] + u[1]}l${-u[1]} ${u[0]}l${-u[0]} ${-u[1]}` : '' });
    [p1, p2].forEach((p, i) => {
      svg.set(dots[i], { cx: p[0], cy: p[1] });
      // The letter on the side away from the other one.
      const side = i ? 1 : -1, [dx, dy] = long > 30 ? [u[0] / 9 * side, u[1] / 9 * side] : [side * 0.7, -0.7];
      svg.set(names[i], { x: p[0] + dx * 18, y: p[1] + dy * 18 + 5 });
    });
    const [a, b] = ends.map(px);
    svg.set(line, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${[a, b][i].join(' ')})` }));
  });
  stage.numbers(() => { const d = distance(shape()[0]); return d < 0.01 ? 'K lies on the mirror, so it is its own image' : `[a:K] to the mirror ${is(d, 1)} | mirror to [b:K′] ${is(d, 1)}`; });
  const move = (i, x, y) => {
    const next = [limit(Math.round(x), 0, WIDE), limit(Math.round(y), 0, HIGH)], other = ends[1 - i];
    if (Math.hypot(next[0] - other[0], next[1] - other[1]) >= 3) ends[i] = next; // so that both ends can be held
  };
  for (const i of [0, 1]) {
    stage.handle({
      at: () => px(ends[i]), to: (x, y) => move(i, (x - X0) / S, (Y0 - y) / S),
      axes: [{ label: `End ${i + 1} of the mirror, to the side`, min: 0, max: WIDE, step: 1, get: () => ends[i][0], set: (v) => move(i, v, ends[i][1]) },
        { label: `End ${i + 1} of the mirror, up`, min: 0, max: HIGH, step: 1, get: () => ends[i][1], set: (v) => move(i, ends[i][0], v) }],
    });
  }
  stage.choice({ label: 'The shape', options: ['Boot', 'Rectangle'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; ends = i ? [[2, 0], [5, 11]] : [[6, 0], [8, 11]]; } } });
  const set = (k, a, b) => () => { kind = k; ends = [[...a], [...b]]; stage.update(); };
  return {
    checks: {
      upright: () => !kind && same(picture(), PLACES[0]), slanted: () => !kind && same(picture(), PLACES[1]),
      diagonal: () => kind === 1 && ((on(BOX[0]) && on(BOX[2])) || (on(BOX[1]) && on(BOX[3]))), itself: () => kind === 1 && same(picture(), BOX),
    },
    solve: { upright: set(0, ...UPRIGHT), slanted: set(0, ...SLANTED), diagonal: set(1, [1, 1], [13, 9]), itself: set(1, [7, 0], [7, 11]) },
  };
});
