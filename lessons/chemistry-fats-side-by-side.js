// Why butter is solid and oil is liquid: a finger pushes five fatty acids together. Straight ones come close along all of their length,
// bent ones don't, and so they hold on to each other less and melt at a lower temperature.
visual('chemistry-fats-side-by-side', (stage) => {
  // All have 18 carbons. bends: how far the chain leans from upright in each part, in degrees. double: the carbons with a double bond.
  const ACIDS = [
    { name: 'Straight', says: 'stearic acid', melts: 69, lean: () => 0, double: [] },
    { name: '1 bend', says: 'oleic acid', melts: 13, lean: (i) => (i < 9 ? -13 : i > 9 ? 13 : 0), double: [9] },
    { name: '2 bends', says: 'linoleic acid', melts: -5, lean: (i) => (i < 9 ? -18 : i === 9 ? -9 : i < 12 ? 0 : i === 12 ? 9 : 18), double: [9, 12] },
    { name: 'Trans', says: 'elaidic acid', melts: 45, lean: (i) => (i < 9 ? -3 : 3), double: [9], trans: true },
  ];
  const COUNT = 5, CARBONS = 18, BOND = 11, CLOSE = 23, TOP = 46, WALL = 10, FAR = 336, A = Math.PI / 180;
  let kind = 0, wall = FAR;

  // ---- The chains ----

  /** A trans bond keeps the zigzag going. At a cis bond the chain goes on at the same side, so there the zigzag starts anew the other way round. */
  const side = (k, i) => (ACIDS[k].trans ? 1 : (-1) ** ACIDS[k].double.filter((d) => d <= i).length);
  /** The carbons of one chain as [x, y] about its own middle. Every second chain is a mirror image. */
  function chain(k, mirror) {
    const p = [[0, 0]];
    for (let i = 1; i < CARBONS; i++) { const w = ACIDS[k].lean(i) * A, [x, y] = p[i - 1]; p.push([x + Math.sin(w) * BOND, y + Math.cos(w) * BOND]); }
    const out = p.map(([x, y], i) => { const w = ACIDS[k].lean(i || 1) * A, z = (i % 2 ? 3.6 : -3.6) * side(k, i); return [x + Math.cos(w) * z, y - Math.sin(w) * z]; });
    const xs = out.map((q) => q[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    return out.map(([x, y]) => [(x - mid) * (mirror ? -1 : 1), y]);
  }
  const shapes = ACIDS.map((_, k) => Array.from({ length: COUNT }, (_, n) => chain(k, n % 2 === 1)));
  const wide = (k) => Math.max(...shapes[k][0].map((q) => Math.abs(q[0])));
  /** How far the chain at height y is from its middle. */
  const at = (c, y) => { const i = c.findIndex((q) => q[1] >= y); if (i <= 0) return c.at(i ? -1 : 0)[0]; const [a, b] = [c[i - 1], c[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
  const LINES = Array.from({ length: 14 }, (_, i) => 6 + i * 12.5), ends = (c) => c.at(-1)[1];
  /** The least distance between the middles of two neighbors: nowhere may they be closer than CLOSE. */
  const least = ACIDS.map((_, k) => Array.from({ length: COUNT - 1 }, (_, n) => {
    const [a, b] = [shapes[k][n], shapes[k][n + 1]];
    return Math.max(...LINES.filter((y) => y <= ends(a)).map((y) => at(a, y) - at(b, y))) + CLOSE;
  }));
  const packed = (k) => WALL + 2 * wide(k) + 22 + least[k].reduce((s, v) => s + v, 0);
  const tight = () => wall - packed(kind) < 1;
  function middles() {
    const spare = (wall - packed(kind)) / (COUNT - 1);
    return least[kind].reduce((all, v) => [...all, all.at(-1) + v + spare], [WALL + 11 + wide(kind)]);
  }
  /** Places where neighbors are close enough to hold on to each other: pairs of points. */
  function holds() {
    const mid = middles(), out = [];
    for (let n = 0; n < COUNT - 1; n++) {
      const [a, b] = [shapes[kind][n], shapes[kind][n + 1]];
      for (const y of LINES) if (y <= ends(a)) { const x1 = mid[n] + at(a, y), x2 = mid[n + 1] + at(b, y); if (x2 - x1 < CLOSE + 11) out.push([x1, x2, y]); }
    }
    return out;
  }

  // ---- The drawing ----

  const svg = stage.svg(360, 272, 'Five fatty acids side by side between two walls');
  svg.add('path', { d: `M${WALL - 3} 22V252`, class: 'heavy', style: 'stroke:var(--muted)' });
  const links = svg.group(), chains = svg.group(), right = svg.add('path', { class: 'heavy', style: 'stroke:var(--accent)' });
  const halo = svg.add('circle', { cy: 140, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 140, r: 8, class: 'e grip' });
  const line = (points) => `M${points.map((q) => q.map((v) => round(v, 1)).join(' ')).join('L')}`;
  function draw() {
    const mid = middles();
    links.clear();
    chains.clear();
    for (const [x1, x2, y] of holds()) links.add('path', { d: `M${x1 + 5} ${TOP + y}H${x2 - 5}`, class: 'a', style: 'stroke-width:2.5;stroke-dasharray:.1 5' });
    shapes[kind].forEach((c, n) => {
      const p = c.map(([x, y]) => [mid[n] + x, TOP + y]);
      chains.add('path', { d: line(p), class: 'b bold' });
      for (const d of ACIDS[kind].double) chains.add('path', { d: line([p[d - 1], p[d]]), class: 'd', style: 'stroke-width:7' });
      // The acid group at the top of each.
      chains.add('path', { d: line([p[0], [p[0][0], TOP - 9]]), class: 'c bold' });
      chains.add('circle', { cx: p[0][0], cy: TOP - 14, r: 7.5, class: 'c dot' });
    });
    svg.set(right, { d: `M${wall + 3} 22V252` });
    for (const e of [halo, grip]) svg.set(e, { cx: wall + 3 });
    if (ACIDS[kind].double.length) chains.add('text', { x: mid[0], y: 268, class: 'd' }, kind === 3 ? 'trans double bond' : 'cis double bond');
  }
  const push = (x) => { wall = limit(x, packed(kind), FAR); if (wall - packed(kind) < 5) wall = packed(kind); };
  stage.drawn(draw);
  stage.handle({ at: () => [wall + 3, 140], to: (x) => push(x - 3), way: 'sideways', axes: [{ label: 'Push the chains together', min: 0, max: 100, step: 10, get: () => (FAR - wall) / (FAR - packed(kind)) * 100, set: (v) => push(FAR - v / 100 * (FAR - packed(kind))), say: (v) => `${say(v, 0)}%` }] });
  stage.numbers(() => `${ACIDS[kind].says} | close places: [a:**${holds().length}**] | ${tight() ? `melts at **${say(ACIDS[kind].melts)} °C**` : 'there is room left'}`);
  stage.choice({ label: 'The fatty acid', options: ACIDS.map((a) => a.name), get: () => kind, set: (v) => { kind = v; wall = FAR; } });
  const go = (k) => () => { kind = k; wall = packed(k); stage.update(); }, has = (k) => () => kind === k && tight();
  return {
    checks: { straight: has(0), bend: has(1), trans: has(3) },
    solve: { straight: go(0), bend: go(1), trans: go(3) },
    film: Object.fromEntries([['straight', 0], ['bend', 1], ['trans', 3]].map(([name, k]) => [name, async (film) => { if (k) await film.set(1, k); await film.set(0, 100); await film.wait(0.4); }])),
  };
});
