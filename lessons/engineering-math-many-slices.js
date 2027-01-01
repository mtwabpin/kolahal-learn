// A double integral: half a dome is filled with thin walls, across x, across y, or in rings around the middle. A finger pulls the wall through.
// Below, the area of the wall over its place: what lies under that curve so far is the volume so far.
visual('engineering-math-many-slices', (stage) => {
  const W = 360, H = 326, CX = 200, CY = 128, PX = 62, PSX = 28, PSY = 34, PZ = 26, R = 2;
  const { PI } = Math;
  // The dome is z = 4 - x² - y² over the half disk with y ≥ 0. Each way has its range, the area of a wall and the volume up to it.
  const WAYS = [
    { name: 'x', from: -2, to: 2, wall: (s) => 2 / 3 * Math.max(0, 4 - s * s) ** 1.5 },
    { name: 'y', from: 0, to: 2, wall: (s) => 4 / 3 * Math.max(0, 4 - s * s) ** 1.5 },
    { name: 'r', from: 0, to: 2, wall: (s) => PI * s * (4 - s * s) },
  ];
  const TOP = 2 / Math.sqrt(3); // the ring with the largest wall
  let which = 0, s = -1.3;

  // ---- The numbers ----
  /** The area under the curve of the walls so far, by Simpson's rule. */
  function volume(to = s) {
    const { from, wall } = WAYS[which], n = 80, h = (to - from) / n;
    let sum = wall(from) + wall(to);
    for (let k = 1; k < n; k++) sum += wall(from + k * h) * (k % 2 ? 4 : 2);
    return sum * h / 3;
  }
  const put = (v, near) => {
    const { from, to } = WAYS[which];
    s = limit(round(v, 4), from, to);
    for (const a of which === 2 ? [TOP] : [0]) if (Math.abs(s - a) < near) s = a;
  };

  // ---- The drawing: x to the right, y toward the viewer, z up ----
  const at = (x, y, z) => [CX + x * PX - y * PSX, CY + y * PSY - z * PZ], path = (list) => `M${list.map((p) => at(...p).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const dome = (x, y) => Math.max(0, 4 - x * x - y * y), line = (n, g) => Array.from({ length: n + 1 }, (_, k) => g(k / n));
  /** The outline of a wall: along the ground, and back over the dome. */
  function wall(v) {
    const e = Math.sqrt(Math.max(0, 4 - v * v)), ground = which === 0 ? line(10, (t) => [v, e * t]) : which === 1 ? line(16, (t) => [e * (2 * t - 1), v]) : line(20, (t) => [v * Math.cos(t * PI), v * Math.sin(t * PI)]);
    return `${path(ground.map(([x, y]) => [x, y, 0]))}L${path([...ground].reverse().map(([x, y]) => [x, y, dome(x, y)])).slice(1)}Z`;
  }
  const svg = stage.svg(W, H, 'Half a dome that is filled with thin walls, and under it a curve of the area of each wall');
  svg.add('path', { d: `${path(line(24, (t) => [2 * Math.cos(t * PI), 2 * Math.sin(t * PI), 0]))}Z`, class: 'f area', style: 'fill-opacity:.2' });
  svg.add('path', { d: path(line(24, (t) => { const x = 4 * t - 2; return [x, 0, dome(x, 0)]; })), class: 'f' });
  svg.add('path', { d: [-1, 0, 1].map((k) => { const a = PI / 2 + k * PI / 4; return path(line(12, (t) => { const q = 2 * t; return [q * Math.cos(a), q * Math.sin(a), 4 - q * q]; })); }).join(''), class: 'f dashed' });
  const rail = svg.add('path', { class: 'f' }), walls = svg.group(), now = svg.add('path', { class: 'c bold', style: 'fill:var(--c);fill-opacity:.55' });
  const thread = svg.add('path', { class: 'e dashed' });
  const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), name = svg.add('text', { class: 'e strong middle' });
  const all = Array.from({ length: 21 }, () => walls.add('path', { class: 'a', style: 'fill:color-mix(in srgb, var(--c) 30%, var(--card));stroke-width:1' }));
  // The curve below, over the whole width for each of the three ways.
  const [L, T, Q, B] = [40, 226, 320, 306], px = (v) => L + (v - WAYS[which].from) / (WAYS[which].to - WAYS[which].from) * (Q - L), py = (v) => B - v / 11 * (B - T);
  const sum = svg.add('path', { class: 'a area plain' });
  svg.add('path', { d: `M${L} ${B}H${Q}M${L} ${T - 6}V${B}`, class: 'axis' });
  const curve = svg.add('path', { class: 'c bold' }), stem = svg.add('path', { class: 'c heavy' });
  const ends = ['', '', 'strong e'].map((c) => svg.add('text', { class: `middle ${c}` }));
  svg.add('text', { x: Q, y: T + 4, class: 'c end' }, 'area of the wall');
  const foot = () => (which === 0 ? at(s, 2.2, 0) : which === 1 ? at(2.35, s, 0) : at(s, 0, 0));
  const under = (to) => line(40, (t) => { const v = WAYS[which].from + (to - WAYS[which].from) * t; return `${px(v).toFixed(1)} ${py(WAYS[which].wall(v)).toFixed(1)}`; }).join('L');
  let shown = -1;
  function draw() {
    const { from, to, name: letter, wall: area } = WAYS[which];
    if (shown !== which) {
      shown = which;
      svg.set(curve, { d: `M${under(to)}` });
      svg.set(rail, { d: which === 0 ? path([[-2, 2.2, 0], [2, 2.2, 0]]) : which === 1 ? path([[2.35, 0, 0], [2.35, 2, 0]]) : path([[0, 0, 0], [2, 0, 0]]) });
      svg.set(ends[0], { x: px(from), y: B + 16 }, say(from));
      svg.set(ends[1], { x: px(to), y: B + 16 }, say(to));
      svg.set(ends[2], { x: Q + 22, y: B + 5 }, letter);
    }
    const step = (to - from) / 20;
    all.forEach((e, k) => { const v = from + k * step; svg.show(e, v < s - 1e-6); if (v < s - 1e-6) svg.set(e, { d: wall(v) }); });
    svg.set(now, { d: wall(s) });
    const [fx, fy] = foot(), reach = Math.sqrt(Math.max(0, 4 - s * s));
    for (const e of [grip, halo]) svg.set(e, { cx: fx, cy: fy });
    svg.show(thread, which < 2);
    svg.set(thread, { d: which === 0 ? `${path([[s, reach, 0]])}L${fx} ${fy}` : `${path([[reach, s, 0]])}L${fx} ${fy}` });
    svg.set(name, { x: fx + [22, 0, 24][which], y: fy + [11, -20, 6][which] }, letter);
    svg.set(sum, { d: `M${L} ${B}L${under(s)}L${px(s)} ${B}Z` });
    svg.set(stem, { d: `M${px(s)} ${B}V${py(area(s))}` });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:${WAYS[which].name}] ${is(s)} | [c:Wall] ${is(WAYS[which].wall(s), 1)} | [a:Volume so far] ≈ ${say(volume())}`);
  const part = () => (s - WAYS[which].from) / (WAYS[which].to - WAYS[which].from);
  stage.handle({
    at: foot,
    to: (x, y) => put(which === 0 ? (x - CX + 2.2 * PSX) / PX : which === 1 ? (y - CY) / PSY : (x - CX) / PX, 0.06),
    axes: [{ label: 'The wall, from one end to the other', min: 0, max: 1, step: 0.05, get: part, set: (t) => put(WAYS[which].from + t * (WAYS[which].to - WAYS[which].from), which === 2 ? 0.05 : 0.012), say: () => `${WAYS[which].name} = ${say(s)}, volume so far ${say(volume())}` }],
  });
  const choose = (k) => { if (k !== which) { which = k; s = WAYS[k].from + 0.15 * (WAYS[k].to - WAYS[k].from); } };
  stage.choice({ label: 'Which way the walls stand', options: ['Across x', 'Across y', 'Rings'], get: () => which, set: choose });
  const go = (k, v) => () => { choose(k); s = v; stage.update(); };
  return {
    checks: { half: () => !stage.held && which === 0 && s === 0, whole: () => !stage.held && which === 1 && s === 2, ring: () => !stage.held && which === 2 && Math.abs(s - TOP) < 0.03 },
    solve: { half: go(0, 0), whole: go(1, 2), ring: go(2, TOP) },
  };
});
