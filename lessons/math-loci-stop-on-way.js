// From home over a stop to school. The two ways are laid end to end below, so that one sees their sum. Places with a sum of exactly 10 keep a mark, and they lie on an ellipse.
visual('math-loci-stop-on-way', (stage) => {
  const W = 360, H = 322, S = 27, CX = 180, CY = 128, F = 4, GOAL = 10, BAR = 284, X0 = 24; // 27 units are 100 m. Home and school are 800 m apart
  let p = [-1.5, 3.75], seen = new Map();
  const ways = ([x, y] = p) => [Math.hypot(x + F, y), Math.hypot(x - F, y)], sum = (q = p) => { const [a, b] = ways(q); return a + b; };
  const X = (x) => CX + x * S, Y = (y) => CY - y * S;
  /** The place with the sum `s` in the same direction as q, seen on the ellipse through q: its two foci are home and school. */
  const onto = (q, s) => { const a = sum(q) / 2, b = Math.sqrt(Math.max(1e-6, a * a - F * F)), v = Math.atan2(q[1] / b, q[0] / a); return [s / 2 * Math.cos(v), Math.sqrt(s * s / 4 - F * F) * Math.sin(v)]; };
  const ten = () => Math.abs(sum() - GOAL) < 1e-6, straight = () => Math.abs(sum() - 2 * F) < 1e-6;
  function go(x, y) {
    p = [limit(x, -6.2, 6.2), limit(y, -4.2, 4.2)];
    if (Math.abs(p[1]) < 0.22 && Math.abs(p[0]) <= F) p[1] = 0; // it catches on the straight line,
    else if (Math.abs(sum() - GOAL) < 0.22) p = onto(p, GOAL); // and where the sum is 10
    if (Math.abs(p[0]) < 0.12 && ten()) p = [0, Math.sign(p[1]) * 3]; // and at the top of it
    if (ten()) seen.set(Math.round(Math.atan2(p[1] / 3, p[0] / 5) / TAU * 48), [...p]);
  }
  /** The finger can be quick: every place on its way from one picture to the next counts. */
  function glide(x, y) { const [u, v] = p, n = Math.ceil(Math.hypot(x - u, y - v) / 0.15); for (let k = 1; k < n; k++) go(u + (x - u) * k / n, v + (y - v) * k / n); go(x, y); }
  /** In how many quarters around the middle a place was found. */
  const quarters = () => new Set([...seen.values()].filter(([x, y]) => x && y).map(([x, y]) => `${x > 0} ${y > 0}`)).size;

  const svg = stage.svg(W, H, 'Home and school with a stop between them, and both ways laid end to end as a bar');
  const inside = svg.add('ellipse', { cx: CX, cy: CY, rx: 5 * S, ry: 3 * S, class: 'e area plain', style: 'fill-opacity:.12' }), oval = svg.add('ellipse', { cx: CX, cy: CY, rx: 5 * S, ry: 3 * S, class: 'e bold' });
  svg.add('line', { x1: X(-F), x2: X(F), y1: CY, y2: CY, class: 'f dashed' });
  const to = svg.add('line', { x1: X(-F), y1: CY, class: 'a heavy' }), on = svg.add('line', { x1: X(F), y1: CY, class: 'b heavy' }), dots = svg.group();
  const names = [[-F, 'Home', 'a'], [F, 'School', 'b']].map(([x, name, c]) => {
    svg.add('circle', { cx: X(x), cy: CY, r: 8, class: `${c} dot` });
    return svg.add('text', { x: X(x), class: `${c} strong middle`, style: 'paint-order:stroke;stroke:var(--card);stroke-width:4px' }, name);
  });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The bar: both ways end to end, with a mark at 800 m and one at 1000 m.
  const B = (v) => X0 + v * 20;
  svg.add('line', { x1: X0, x2: B(15.8), y1: BAR, y2: BAR, class: 'grid', style: 'stroke-width:12' });
  const first = svg.add('line', { x1: X0, y1: BAR, y2: BAR, class: 'a', style: 'stroke-width:12' }), second = svg.add('line', { y1: BAR, y2: BAR, class: 'b', style: 'stroke-width:12' });
  for (const [v, name] of [[8, '800 m'], [GOAL, '1000 m']]) { svg.add('path', { d: `M${B(v)} ${BAR - 13}v26`, class: v === GOAL ? 'e bold' : 'f bold' }); svg.add('text', { x: B(v) + (v === 8 ? -4 : 4), y: BAR + 29, class: `${v === GOAL ? 'e ' : ''}middle` }, name); }
  stage.drawn(() => {
    const [a, b] = ways(), [x, y] = [X(p[0]), Y(p[1])], all = quarters() === 4;
    svg.set(to, { x2: x, y2: y });
    svg.set(on, { x2: x, y2: y });
    for (const e of names) svg.set(e, { y: p[1] < -0.01 ? CY - 15 : CY + 26 }); // on the other side of the line than the stop
    svg.show(oval, all);
    svg.show(inside, all);
    svg.set(first, { x2: B(a) });
    svg.set(second, { x1: B(a), x2: B(a + b) });
    dots.clear();
    for (const [u, v] of seen.values()) dots.add('circle', { cx: X(u), cy: Y(v), r: 4, class: 'e dot', style: 'stroke-width:1.5' });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const m = (v) => round(v * 100, 0);
  stage.numbers(() => { const [a, b] = ways(), s = m(sum()); return `[a:${m(a)} m] + [b:${s - m(a)} m] ${ten() || straight() ? '=' : '≈'} **${s} m**`; });
  stage.handle({
    at: () => [X(p[0]), Y(p[1])], to: (x, y) => glide((x - CX) / S, (CY - y) / S),
    axes: [
      { label: 'The stop, from left to right', min: -6.2, max: 6.2, step: 0.05, get: () => round(p[0], 2), set: (v) => go(v, p[1]), say: () => `the whole way is ${m(sum())} meters` },
      { label: 'The stop, up and down', min: -4.2, max: 4.2, step: 0.05, get: () => round(p[1], 2), set: (v) => go(p[0], v), say: () => `the whole way is ${m(sum())} meters` },
    ],
  });
  const put = (v) => go(5 * Math.cos(rad(v)), 3 * Math.sin(rad(v))), rad = (v) => v * Math.PI / 180;
  return {
    checks: { short: () => straight() && Math.abs(p[0]) >= 1 && !stage.held, four: () => quarters() === 4 && !stage.held, top: () => ten() && Math.abs(p[0]) < 0.01 && !stage.held },
    solve: { short: () => { go(2, 0); stage.update(); }, four: () => { for (let v = 20; v <= 340; v += 8) put(v); stage.update(); }, top: () => { go(0, 3); stage.update(); } },
    film: {
      four: async (film) => { for (const v of [40, 140, 220, 320]) await film.set(0, 5 * Math.cos(rad(v)), 3 * Math.sin(rad(v))); },
    },
  };
});
