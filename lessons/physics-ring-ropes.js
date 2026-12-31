// Adding forces: two or three ropes pull at a ring, each by its end, and one arrow shows what they do together.
visual('physics-ring-ropes', (stage) => {
  // Each pull in newtons, to the right and up.
  const ropes = [{ name: 'A', color: 'a', x: 3, y: 2 }, { name: 'B', color: 'b', x: -2, y: 3 }, { name: 'C', color: 'd', x: 1, y: -4 }], MOST = 5;
  let count = 2;
  const used = () => ropes.slice(0, count), size = ({ x, y }) => Math.hypot(x, y);
  const sum = (list) => list.reduce((s, r) => ({ x: s.x + r.x, y: s.y + r.y }), { x: 0, y: 0 });
  const inLine = (p, q) => p.x * q.y === p.y * q.x;

  const W = 360, H = 288, N = 22, X = (x) => W / 2 + x * N, Y = (y) => H / 2 - y * N;
  const svg = stage.svg(W, H, 'A ring in the middle, pulled by ropes. An arrow shows all pulls together');
  for (let k = -8; k <= 8; k++) svg.add('line', { x1: X(k), x2: X(k), y1: 1, y2: H - 1, class: 'grid' });
  for (let k = -6; k <= 6; k++) svg.add('line', { x1: 1, x2: W - 1, y1: Y(k), y2: Y(k), class: 'grid' });
  // Three ropes can pull together farther than the picture goes: that is cut off at its edge.
  const cut = svg.add('clipPath', { id: 'ring-edge' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#ring-edge)' });
  const chain = inside.add('path', { class: 'e dashed' }), all = inside.add('path', { class: 'e heavy', style: 'stroke-width:7' });
  const arrow = (from, to, wide) => {
    const [x1, y1, x2, y2] = [X(from.x), Y(from.y), X(to.x), Y(to.y)], l = Math.hypot(x2 - x1, y2 - y1);
    if (l < 1) return '';
    const h = Math.min(wide, l * 0.6), [ux, uy] = [(x2 - x1) / l * h, (y2 - y1) / l * h];
    return `M${x1} ${y1}L${x2} ${y2}M${round(x2 - ux - uy * 0.6)} ${round(y2 - uy + ux * 0.6)}L${x2} ${y2}L${round(x2 - ux + uy * 0.6)} ${round(y2 - uy - ux * 0.6)}`;
  };
  const shapes = ropes.map(({ color }) => {
    const g = svg.group();
    return { g, line: g.add('line', { x1: X(0), y1: Y(0), class: `${color} heavy` }), halo: g.add('circle', { r: 14, class: `${color} halo` }), grip: g.add('circle', { r: 8, class: `${color} grip` }), text: g.add('text', { class: `${color} strong middle` }) };
  });
  svg.add('circle', { cx: X(0), cy: Y(0), r: 11, class: 'f heavy', style: 'fill:var(--card)' });
  svg.add('circle', { cx: X(0), cy: Y(0), r: 3, class: 'f solid' });
  let third;

  function draw() {
    const total = sum(used()), names = [];
    shapes.forEach((s, i) => {
      const r = ropes[i], l = size(r) || 1, cx = X(r.x), cy = Y(r.y);
      svg.show(s.g, i < count);
      svg.set(s.line, { x2: cx, y2: cy });
      for (const e of [s.halo, s.grip]) svg.set(e, { cx, cy });
      // Its name beyond its end, as seen from the ring.
      const x = limit(cx + r.x / l * 50, 34, W - 34);
      let y = limit(cy - r.y / l * 26 + 5, 14, H - 6);
      // Two ropes that pull nearly the same way: one name under the other, toward the middle.
      const way = y < H / 2 ? 17 : -17;
      while (i < count && names.some(([u, v]) => Math.abs(u - x) < 66 && Math.abs(v - y) < 17)) y += way;
      if (i < count) names.push([x, y]);
      svg.set(s.text, { x, y }, `${r.name} ${is(size(r), 1).replace('= ', '')} N`);
    });
    // Rope after rope, each put at the end of the one before. For two ropes also the other way round.
    const path = (list) => list.map((_, k) => sum(list.slice(0, k + 1))).map((p, k) => `${k ? 'L' : 'M'}${X(p.x)} ${Y(p.y)}`).join('');
    svg.set(chain, { d: path(used()) + (count === 2 ? path(used().reverse()) : '') });
    svg.set(all, { d: arrow({ x: 0, y: 0 }, total, 18) });
    third?.show(count > 2);
  }
  stage.drawn(draw);
  stage.numbers(() => { const l = size(sum(used())); return l ? `[e:Left over] ${is(l, 1)} N | One square is 1 N` : '**Nothing is left over** | One square is 1 N'; });
  const handles = ropes.map((r) => {
    const to = (x, y) => {
      [x, y] = [Math.round(x), Math.round(y)];
      const l = Math.hypot(x, y);
      // Not into the ring, and not longer than a rope can be: then toward the ring, square by square.
      if (l > MOST) [x, y] = [Math.trunc(x / l * MOST), Math.trunc(y / l * MOST)];
      if (x || y) [r.x, r.y] = [x, y];
    };
    const side = (label, get, set) => ({ label: `Rope ${r.name}, ${label}`, min: -MOST, max: MOST, step: 1, get, set, say: (n) => `${say(n)} N` });
    return stage.handle({ at: () => [X(r.x), Y(r.y)], to: (px, py) => to((px - X(0)) / N, (Y(0) - py) / N), axes: [side('to the right', () => r.x, (n) => to(n, r.y)), side('up', () => r.y, (n) => to(r.x, n))] });
  });
  third = handles[2];
  stage.choice({ label: 'How many ropes', options: ['2 ropes', '3 ropes'], get: () => count - 2, set: (i) => { count = i + 2; } });
  third.show(false);
  const set = (n, ...pulls) => () => { count = n; pulls.forEach(([x, y], i) => Object.assign(ropes[i], { x, y })); stage.update(); };
  const still = () => size(sum(used())) === 0;
  return {
    checks: {
      corner: () => count === 2 && ropes[0].x === 4 && ropes[0].y === 0 && ropes[1].x === 0 && ropes[1].y === 3,
      two: () => count === 2 && still(),
      three: () => count === 3 && still() && !inLine(ropes[0], ropes[1]),
    },
    solve: { corner: set(2, [4, 0], [0, 3]), two: set(2, [4, 0], [-4, 0]), three: set(3, [3, 2], [-3, 2], [0, -4]) },
  };
});
