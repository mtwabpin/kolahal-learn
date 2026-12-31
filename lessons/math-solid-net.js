// A net of six squares that folds up as a finger pulls its end. One of the squares can be moved to another side, and then the net closes or it doesn't.
visual('math-solid-net', (stage) => {
  const W = 360, H = 286, U = 68, YAW = 18 * TAU / 360, TILT = 47 * TAU / 360;
  // Five squares stay: a row of four, and one behind the second of them, which lies on the table all the time. The sixth can be at seven places.
  const FIXED = [[1, 0], [0, 0], [2, 0], [3, 0], [1, 1]], PLACES = [[0, -1], [1, -1], [2, -1], [3, -1], [3, 1], [2, 1], [0, 1]];
  let fold = 0, place = 1; // fold goes from 0, flat, to 1, all corners at 90°

  /** Where a point of the flat net is when the square [cell] is folded: first about its own edge, then about each edge on the way to the middle. */
  function folded([c, r], [x, y], t = fold) {
    const co = Math.cos(t * TAU / 4), si = Math.sin(t * TAU / 4);
    let z = 0;
    if (r) { const edge = r > 0 ? 1 : 0, d = Math.abs(y - edge); y = edge + r * d * co; z = d * si; }
    for (let edge = c; edge > 1; edge--) { const d = x - edge; [x, z] = [edge + d * co - z * si, d * si + z * co]; }
    if (c < 1) { const d = 1 - x; [x, z] = [1 - d * co + z * si, d * si + z * co]; }
    return [x, y, z];
  }
  const corners = ([c, r]) => [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]];
  const middle = (cell, t) => folded(cell, [cell[0] + 0.5, cell[1] + 0.5], t);
  const cells = () => [...FIXED, PLACES[place]];
  const side = (cell) => middle(cell, 1).map((v) => round(v, 1)).join();
  /** The square of the five that ends on the same side of the cube as the sixth, or null: then the net makes a whole cube. */
  const covered = () => FIXED.find((cell) => side(cell) === side(PLACES[place])) ?? null;

  // Seen from the front and above: x goes right, y away, z up.
  const near = ([x, y, z]) => -(x * Math.sin(YAW) + y * Math.cos(YAW)) * Math.cos(TILT) + z * Math.sin(TILT);
  const flat = ([x, y, z]) => [x * Math.cos(YAW) - y * Math.sin(YAW), -(x * Math.sin(YAW) + y * Math.cos(YAW)) * Math.sin(TILT) - z * Math.cos(TILT)];
  /** On the screen. The more it is folded the less room it needs, so the picture comes closer. */
  const see = (p, t = fold) => { const k = U * (1 + 0.8 * t), [x, y] = flat(p), [cx, cy] = flat([2 - 0.5 * t, 0.5, 0.5 * t]); return [W / 2 + k * (x - cx), H / 2 + 8 * (1 - t) + k * (y - cy)]; };
  const points = (list) => list.map((p) => see(p).map((v) => v.toFixed(1)).join()).join(' ');
  /** The outlines of squares on the table, each line only once. */
  const lines = (list) => [...new Set(list.flatMap((cell) => corners(cell).map((p, i, all) => [p, all[(i + 1) % 4]].sort((q, r) => q[0] - r[0] || q[1] - r[1]).join())))]
    .map((l) => l.split(',').map(Number)).map(([a, b, c, d]) => `M${see([a, b, 0]).map((v) => v.toFixed(1)).join(' ')}L${see([c, d, 0]).map((v) => v.toFixed(1)).join(' ')}`).join('');

  const svg = stage.svg(W, H, 'Six squares on a table that fold up to a cube');
  const table = svg.group(), faces = svg.group(), over = svg.group();
  const tip = (t = fold) => see(folded([3, 0], [4, 0.5], t), t);
  function draw() {
    for (const g of [table, faces, over]) g.clear();
    // Where the yellow square can go, and once it folds, where the net lay.
    if (!fold) table.add('path', { d: lines(PLACES), class: 'b dashed' });
    else if (fold < 1) table.add('path', { d: lines(cells()), class: 'grid', style: `stroke-opacity:${round(1 - fold)}` });
    const twice = fold === 1 && covered();
    const all = cells().map((cell, i) => ({ cell, i, list: corners(cell).map((p) => folded(cell, p)) }));
    all.sort((p, q) => near(p.list[0].map((v, k) => v + p.list[2][k])) - near(q.list[0].map((v, k) => v + q.list[2][k])));
    for (const { cell, i, list } of all) {
      // Lighter on top and darker at the side, so that it looks solid.
      const [p, q, r] = list, up = Math.abs((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]));
      const both = twice && (i === 5 || cell === twice), color = both ? 'c' : i === 5 ? 'b' : 'a';
      faces.add('polygon', { points: points(list), class: `${color} bold`, style: `fill:color-mix(in srgb,var(--c) ${Math.round(30 + 26 * up)}%,var(--card));fill-opacity:${twice && !both ? 0.35 : 0.9}` });
    }
    const grip = ([cx, cy], color) => { over.add('circle', { cx, cy, r: 14, class: `${color} halo` }); over.add('circle', { cx, cy, r: 8, class: `${color} grip` }); };
    if (!fold) grip(see([...PLACES[place].map((v) => v + 0.5), 0]), 'b');
    grip(tip(), 'e');
  }
  const setFold = (v) => { fold = v > 0.95 ? 1 : v < 0.05 ? 0 : round(v, 3); };
  stage.handle({
    at: tip,
    // The place on the way of the end that is closest to the finger. Only close by, as the way comes back over itself.
    to: (x, y) => {
      let best = fold, least = Infinity;
      for (let t = Math.max(0, fold - 0.3); t <= Math.min(1, fold + 0.3) + 1e-9; t += 0.01) { const [a, b] = tip(t), d = Math.hypot(a - x, b - y); if (d < least) [best, least] = [t, d]; }
      setFold(best);
    },
    axes: [{ label: 'How far the net is folded', min: 0, max: 1, step: 0.1, get: () => fold, set: setFold, say: (v) => `${Math.round(v * 90)}°` }],
  });
  const other = stage.handle({
    at: () => see([...PLACES[place].map((v) => v + 0.5), 0]),
    to: (x, y) => { const far = PLACES.map((p) => { const [a, b] = see([p[0] + 0.5, p[1] + 0.5, 0]); return Math.hypot(a - x, b - y); }); place = far.indexOf(Math.min(...far)); },
    axes: [{ label: 'Place of the yellow square', min: 0, max: PLACES.length - 1, step: 1, get: () => place, set: (v) => { place = v; }, say: (v) => `${v + 1} of ${PLACES.length}` }],
  });
  stage.drawn(() => { other.show(!fold); draw(); });
  stage.numbers(() => (fold === 1 ? (covered() ? '[c:One side twice, one side open]' : '**A closed cube**') : fold ? `folded by ${Math.round(fold * 90)}°` : 'flat'));
  const go = (p) => () => { place = p; fold = 1; stage.update(); };
  // The yellow square can only be moved while the net is flat.
  const film = (p) => async (hand) => { await hand.set(0, 0); await hand.set(1, p); await hand.set(0, 1); };
  return {
    checks: { closed: () => fold === 1 && !covered(), other: () => fold === 1 && !covered() && place !== 1, open: () => fold === 1 && covered() !== null },
    solve: { closed: go(1), other: go(3), open: go(5) },
    film: { other: film(3), open: film(5) },
  };
});
