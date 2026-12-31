// The hyperbola by listening: stations send at the same moment, and a ship hears one later than another. All places with the
// same difference are on a hyperbola around the two stations. A third station gives a second one, and they cross at the ship.
visual('math-conic-two-signals', (stage) => {
  const W = 360, H = 316, S = 24, X = (x) => 180 + x * S, Y = (y) => 212 - y * S, A = [-5, 0], B = [5, 0], C = [0, 8];
  let ship = [2, 3], first = null; // first: the place found for the first task
  const far = (p, q = ship) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const later = () => far(A) - far(B), third = () => far(C) - far(B); // in units of 300 m, which a radio signal goes in 1 µs

  /** The places that are d closer to q than to p, as a path: one branch of a hyperbola, or the line halfway for 0. */
  function branch(p, q, d) {
    const half = far(p, q) / 2, a = d / 2, b = Math.sqrt(Math.max(0, half * half - a * a)), [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [ux, uy] = [(q[0] - mx) / half, (q[1] - my) / half];
    return Array.from({ length: 121 }, (_, i) => {
      const v = (i - 60) / 60 * 16, u = a * (b > 1e-6 ? Math.sqrt(1 + v * v / b / b) : 1); // v goes along the line halfway
      return `${i ? 'L' : 'M'}${X(mx + ux * u - uy * v).toFixed(1)} ${Y(my + uy * u + ux * v).toFixed(1)}`;
    }).join('');
  }
  const svg = stage.svg(W, H, 'The sea with three radio stations and a ship, and the curves of the places it can be at');
  const cut = svg.add('clipPath', { id: 'two-signals' });
  const frame = { x: 4, y: 2, width: 352, height: 312, rx: 14 };
  cut.append(svg.add('rect', frame));
  svg.add('rect', { ...frame, class: 'a area plain', style: 'fill-opacity:.09' });
  const sea = svg.group({ 'clip-path': 'url(#two-signals)' });
  // Rings around A and B, 2 apart: how far a signal is after each 2 µs.
  for (const p of [A, B]) for (let r = 2; r <= 12; r += 2) sea.add('circle', { cx: X(p[0]), cy: Y(p[1]), r: r * S, class: 'grid' });
  const guides = sea.add('path', { class: 'f dashed' }), other = sea.add('path', { class: 'd bold' }), mirror = sea.add('path', { class: 'e' }), main = sea.add('path', { class: 'e heavy' });
  const ways = ['a', 'b', 'd'].map((c) => svg.add('line', { class: `${c} bold` }));
  [[A, 'A', 'a'], [B, 'B', 'b'], [C, 'C', 'd']].forEach(([p, k, c]) => {
    svg.add('circle', { cx: X(p[0]), cy: Y(p[1]), r: 12, class: `${c} dot` });
    svg.add('text', { x: X(p[0]), y: Y(p[1]) + 5, class: 'middle on' }, k);
  });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const lengths = ['a', 'b'].map((c) => svg.add('text', { class: `${c} strong middle` }));

  function draw() {
    const d = later(), a = Math.abs(d) / 2, [sx, sy] = [X(ship[0]), Y(ship[1])];
    svg.set(main, { d: branch(A, B, d) });
    svg.set(mirror, { d: a > 0.05 ? branch(A, B, -d) : '' });
    svg.set(other, { d: branch(C, B, third()) });
    // The two lines through the middle that the branches come close to.
    const b = Math.sqrt(Math.max(0, 25 - a * a)), l = 16 / Math.hypot(a, b);
    svg.set(guides, { d: a > 0.05 ? [1, -1].map((s) => `M${X(-a * l)} ${Y(-s * b * l)}L${X(a * l)} ${Y(s * b * l)}`).join('') : '' });
    [A, B, C].forEach((p, i) => svg.set(ways[i], { x1: X(p[0]), y1: Y(p[1]), x2: sx, y2: sy }));
    [A, B].forEach((p, i) => svg.set(lengths[i], { x: (X(p[0]) + sx) / 2, y: (Y(p[1]) + sy) / 2 + 5 }, far(p) < 2.6 ? '' : say(far(p), 1)));
    for (const e of [halo, grip]) svg.set(e, { cx: sx, cy: sy });
  }
  stage.drawn(draw);
  const words = (d) => `${say(Math.abs(d), 1)} µs ${d < 0 ? 'before' : 'after'}`;
  stage.numbers(() => `Heard: [a:A] ${words(later())} [b:B] | [d:C] ${words(third())} [b:B]`);
  // It stays off the stations.
  const put = (x, y) => { const p = [limit(snap(x, 0.25), -6.75, 6.75), limit(snap(y, 0.25), -3.75, 8.25)]; if ([A, B, C].every((s) => far(s, p) >= 1)) ship = p; };
  stage.handle({
    at: () => [X(ship[0]), Y(ship[1])], to: (x, y) => put((x - 180) / S, (212 - y) / S),
    axes: [{ label: 'Ship: to the east', min: -6.75, max: 6.75, step: 0.25, get: () => ship[0], set: (v) => put(v, ship[1]) }, { label: 'Ship: to the north', min: -3.75, max: 8.25, step: 0.25, get: () => ship[1], set: (v) => put(ship[0], v) }],
  });
  const six = () => Math.abs(later() - 6) < 0.16, go = (...p) => () => { ship = p; stage.update(); };
  return {
    checks: {
      six: () => { if (six() && !first) first = [...ship]; return six(); },
      again: () => six() && first !== null && far(first) >= 3,
      place: () => six() && Math.abs(third() - 3) < 0.16,
    },
    solve: { six: go(3.25, -1.75), again: go(5, 5.25), place: go(3.75, 3) },
  };
});
