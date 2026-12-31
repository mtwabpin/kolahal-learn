// A function as a bent wire: light from above gives the domain on the x axis, light from the side the range on the y axis.
// An upright line goes from an x up to the wire and across to its y. Where the wire is bent back, it meets the wire more than once.
visual('math-function-wire', (stage) => {
  const W = 360, H = 292, GRIP = 272, APART = 50, XS = [0, 8], YS = [0.5, 6];
  let wire = [[1, 2], [2.5, 5], [5, 1], [6.5, 3]], probe = 3.5;

  /** The slope at each point so that a curve through them never goes past a point: the shadows end exactly at points. */
  function slopes(v) {
    const d = v.slice(1).map((n, i) => n - v[i]);
    return v.map((_, i) => (i === 0 ? d[0] : i === v.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  }
  /** Many points along the wire, from one end to the other. */
  function along(points) {
    const ways = [0, 1].map((k) => { const v = points.map((p) => p[k]); return [v, slopes(v)]; }), out = [];
    for (let i = 0; i < points.length - 1; i++) {
      for (let j = i ? 1 : 0; j <= 40; j++) {
        const t = j / 40, u = 1 - t;
        out.push(ways.map(([v, m]) => v[i] * (1 + 2 * t) * u * u + m[i] * t * u * u + v[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * t * t * u));
      }
    }
    return out;
  }
  /** Every y that the wire has at x. */
  function meets(x) {
    const list = along(wire), out = [];
    list.slice(1).forEach(([bx, by], i) => {
      const [ax, ay] = list[i];
      if ((ax - x) * (bx - x) > 0) return;
      for (const y of ax === bx ? [ay, by] : [ay + (by - ay) * (x - ax) / (bx - ax)]) if (!out.some((o) => Math.abs(o - y) < 0.03)) out.push(y);
    });
    return out.sort((a, b) => a - b);
  }
  const ends = (k) => { const v = wire.map((p) => p[k]); return [Math.min(...v), Math.max(...v)]; };

  const svg = stage.svg(W, H, 'A bent wire over two axes, with its shadow on each of them');
  const { X, Y, xAt, yAt } = stage.plot({ svg, x: [0, 8], y: [0, 6], box: [32, 10, 336, 238], xStep: 1, yStep: 1, yName: 'y' });
  svg.add('text', { x: 354, y: Y(0) + 5, class: 'end' }, 'x');
  const edges = ['a', 'a', 'c', 'c'].map((c) => svg.add('line', { class: `${c} dashed` }));
  const shadows = ['a', 'c'].map((c) => svg.add('line', { class: c, style: 'stroke-width:9;stroke-opacity:.6' }));
  const up = svg.add('line', { y1: GRIP - 8, class: 'a bold' }), across = svg.group();
  const line = svg.add('path', { class: 'e heavy' });
  const dots = svg.group(), knobs = wire.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const foot = [svg.add('circle', { cy: GRIP, r: 14, class: 'a halo' }), svg.add('circle', { cy: GRIP, r: 8, class: 'a grip' })];

  function draw() {
    svg.set(line, { d: `M${along(wire).map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}` });
    const [dx, dy] = [ends(0), ends(1)];
    svg.set(shadows[0], { x1: X(dx[0]), x2: X(dx[1]), y1: Y(0), y2: Y(0) });
    svg.set(shadows[1], { x1: X(0), x2: X(0), y1: Y(dy[0]), y2: Y(dy[1]) });
    // From the outermost points of the wire to the ends of its shadows.
    dx.forEach((x, i) => svg.set(edges[i], { x1: X(x), x2: X(x), y1: Y(0), y2: Y(wire.find((p) => p[0] === x)[1]) }));
    dy.forEach((y, i) => svg.set(edges[i + 2], { y1: Y(y), y2: Y(y), x1: X(0), x2: X(wire.find((p) => p[1] === y)[0]) }));
    wire.forEach(([x, y], i) => { for (const c of knobs[i]) svg.set(c, { cx: X(x), cy: Y(y) }); });
    const all = meets(probe);
    for (const c of foot) svg.set(c, { cx: X(probe) });
    svg.set(up, { x1: X(probe), x2: X(probe), y2: all.length > 1 ? Y(6) : Y(all[0] ?? 0) });
    across.clear();
    dots.clear();
    for (const y of all.length > 3 ? [all[0], all.at(-1)] : all) {
      across.add('line', { x1: X(probe), x2: X(0), y1: Y(y), y2: Y(y), class: 'c bold' });
      dots.add('circle', { cx: X(probe), cy: Y(y), r: 6, class: 'c dot' });
    }
  }
  stage.drawn(draw);
  const values = (all) => (!all.length ? 'no y here' : all.length > 3 ? 'many y at once' : all.length > 1 ? `y: ${all.slice(0, -1).map((y) => say(y, 1)).join(', ')} and ${say(all.at(-1), 1)}` : `y ${is(all[0], 1)}`);
  stage.numbers(() => `[a:x = ${say(probe)}] | [c:${values(meets(probe))}] | [a:domain ${ends(0).map((v) => say(v)).join(' to ')}] | [c:range ${ends(1).map((v) => say(v)).join(' to ')}]`);

  const pull = (i, x, y) => {
    const p = [limit(snap(x, 0.5), ...XS), limit(snap(y, 0.5), ...YS)];
    // Two points too near each other couldn't be told apart by a finger.
    if (wire.every((q, k) => k === i || Math.hypot(X(q[0]) - X(p[0]), Y(q[1]) - Y(p[1])) >= APART)) wire = wire.map((q, k) => (k === i ? p : q));
  };
  wire.forEach((_, i) => stage.handle({
    at: () => [X(wire[i][0]), Y(wire[i][1])], to: (px, py) => pull(i, xAt(px), yAt(py)),
    axes: [['sideways', XS], ['up and down', YS]].map(([way, [min, max]], k) => ({
      label: `Point ${i + 1} of the wire, ${way}`, min, max, step: 0.5, get: () => wire[i][k], set: (v) => pull(i, k ? wire[i][0] : v, k ? v : wire[i][1]),
    })),
  }));
  const go = (v) => { probe = limit(snap(v, 0.1), 0, 8); };
  stage.handle({ at: () => [X(probe), GRIP], to: (px) => go(xAt(px)), way: 'sideways', axes: [{ label: 'x', min: 0, max: 8, step: 0.1, get: () => probe, set: go }] });
  const set = (x, ...points) => () => { probe = x; wire = points; stage.update(); };
  return {
    checks: {
      domain: () => ends(0)[0] === 0 && ends(0)[1] === 8,
      range: () => ends(1)[0] === 2 && ends(1)[1] === 4,
      twice: () => meets(probe).length > 1,
    },
    solve: {
      domain: set(3.5, [0, 2], [2.5, 5], [5, 1], [8, 3]),
      range: set(3.5, [0, 2], [2.5, 4], [5, 2], [8, 3]),
      twice: set(4, [0, 2], [5.5, 2], [2.5, 4], [8, 3.5]),
    },
  };
});
