// A Q of three outlines. A ray goes out from a point, and each outline that it crosses counts +1 or −1, by its direction. The sum says whether there is ink.
visual('programming-letter-inside', (stage) => {
  const W = 360, H = 250, O = [150, 118], END = 348, SIDES = 72;
  const point = { x: 60, y: 117 };
  let odd = 0, turned = 0;
  /** A round outline in short straight lines. way 1 goes clockwise on the screen, −1 the other way round. */
  const ring = (rx, ry, way) => Array.from({ length: SIDES }, (_, i) => { const a = way * i / SIDES * TAU; return [O[0] + rx * Math.cos(a), O[1] + ry * Math.sin(a)]; });
  const TAIL = [[172, 142], [202, 128], [270, 218], [232, 232]];
  const outlines = () => [ring(106, 104, 1), ring(70, 68, turned ? 1 : -1), TAIL];
  /** Where the ray to the right from x, y meets an outline: the place, and +1 when the outline goes down there, −1 when it goes up. */
  const crossings = (x, y) => outlines().flatMap((p, k) => p.flatMap((a, i) => {
    const b = p[(i + 1) % p.length];
    if (a[1] <= y === b[1] <= y) return [];
    const at = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
    return at > x ? [{ x: at, sign: b[1] > a[1] ? 1 : -1, k }] : [];
  })).sort((a, b) => a.x - b.x);
  const sum = (list) => list.reduce((n, c) => n + c.sign, 0);
  const ink = (list) => (odd ? list.length % 2 === 1 : sum(list) !== 0);
  const within = (p, x, y) => p.reduce((n, a, i) => { const b = p[(i + 1) % p.length]; return n ^ (a[1] <= y !== b[1] <= y && a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) > x); }, 0) === 1;
  const where = () => outlines().map((p) => within(p, point.x, point.y));
  const hole = () => { const [, inner, tail] = where(); return inner && !tail; }, overlap = () => { const [outer, inner, tail] = where(); return outer && !inner && tail; };

  const svg = stage.svg(W, H, 'The letter Q from three outlines with arrows for their directions, and a ray from a point to the right');
  const letter = svg.add('path', { class: 'plain', style: 'fill:var(--muted);fill-opacity:.38' });
  const COLORS = ['a', 'b', 'e'], edges = COLORS.map((k) => svg.add('path', { class: `${k} bold` })), heads = COLORS.map((k) => [0, 1].map(() => svg.add('path', { class: `${k} solid` })));
  const ray = svg.arrow('bold'), marks = Array.from({ length: 8 }, () => [svg.add('circle', { r: 9, class: 'dot' }), svg.add('path', { style: 'stroke:var(--card);stroke-width:2.5' })]);
  ray.line.style.stroke = ray.head.style.stroke = ray.head.style.fill = 'var(--text)';
  const halo = svg.add('circle', { r: 14, class: 'halo' }), grip = svg.add('circle', { r: 8, class: 'grip' });

  function draw() {
    const all = outlines(), d = all.map((p) => `M${p.map((q) => q.map((v) => round(v, 1))).join('L')}Z`);
    svg.set(letter, { d: d.join(''), 'fill-rule': odd ? 'evenodd' : 'nonzero' });
    edges.forEach((e, k) => svg.set(e, { d: d[k] }));
    // Two arrowheads on each outline, at the top and bottom of the rings and on the long sides of the tail.
    all.forEach((p, k) => [0, 1].forEach((n) => {
      const i = k < 2 ? Math.round(SIDES * (n ? 0.25 : 0.75)) : n * 2 + 1, a = p[i % p.length], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const [x, y] = k < 2 ? a : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      svg.set(heads[k][n], { d: `M${x + u * 8} ${y + v * 8}L${x - u * 6 - v * 7} ${y - v * 6 + u * 7}L${x - u * 6 + v * 7} ${y - v * 6 - u * 7}Z` });
    }));
    const list = crossings(point.x, point.y);
    ray.to(point.x, point.y, END, point.y);
    let last = -99, up = 1;
    marks.forEach(([dot, sign], i) => {
      const c = list[i];
      svg.show(dot, !!c);
      svg.show(sign, !!c);
      if (!c) return;
      // Two that are close to each other stand over and under the ray.
      const close = c.x - last < 19 || (list[i + 1] && list[i + 1].x - c.x < 19);
      up = close ? -up : 1;
      const y = point.y + (close ? up * 10 : 0);
      last = c.x;
      svg.set(dot, { cx: c.x, cy: y, class: `${c.sign > 0 ? 'd' : 'c'} dot` });
      svg.set(sign, { d: `M${c.x - 4.5} ${y}h9${c.sign > 0 ? `M${c.x} ${y - 4.5}v9` : ''}` });
    });
    for (const g of [halo, grip]) svg.set(g, { cx: point.x, cy: point.y });
  }
  stage.drawn(draw);
  const X = (v) => { point.x = limit(snap(v, 3), 18, 300); }, Y = (v) => { point.y = limit(snap(v, 3), 12, H - 12); };
  stage.handle({ at: () => [point.x, point.y], to: (x, y) => { X(x); Y(y); },
    axes: [{ label: 'The point, from left to right', min: 18, max: 300, step: 3, get: () => point.x, set: X }, { label: 'The point, from top to bottom', min: 12, max: H - 12, step: 3, get: () => point.y, set: Y }] });
  stage.choice({ label: 'The rule', options: ['Ink if not 0', 'Ink if odd'], get: () => odd, set: (v) => { odd = v; } });
  stage.choice({ label: 'The direction of the inner outline', options: ['Inner turns left', 'Inner turns right'], get: () => turned, set: (v) => { turned = v; } });
  stage.numbers(() => {
    const list = crossings(point.x, point.y), n = list.length;
    return odd ? `Crossings: ${n}, ${n % 2 ? 'odd' : 'even'} | **${ink(list) ? 'ink' : 'no ink'}**`
      : `${n ? `${list.map((c) => (c.sign > 0 ? '+1' : '−1')).join(' ')} = ` : 'No crossing: '}${say(sum(list))} | **${ink(list) ? 'ink' : 'no ink'}**`;
  });
  const go = (x, y, rule, way) => () => { Object.assign(point, { x, y }); odd = rule; turned = way; stage.update(); };
  return {
    checks: {
      hole: () => !stage.held && hole() && !turned && !odd,
      overlap: () => !stage.held && overlap() && !odd,
      odd: () => !stage.held && overlap() && odd === 1,
      turned: () => !stage.held && hole() && turned === 1 && !odd,
    },
    solve: { hole: go(132, 105, 0, 0), overlap: go(213, 177, 0, 0), odd: go(213, 177, 1, 0), turned: go(132, 105, 0, 1) },
  };
});
