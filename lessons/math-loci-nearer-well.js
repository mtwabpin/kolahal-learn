// Two or three wells on a flat field. Wherever the finger goes, the ground is colored by the nearest well, and a place that is equally far from two or three of them keeps a mark.
visual('math-loci-nearer-well', (stage) => {
  const W = 360, H = 316, GAP = 12, BRUSH = 30, M = 18; // GAP: between the dots of the ground, M: units for 10 m
  const WELLS = [[104, 190, 'a', 'A'], [256, 150, 'b', 'B'], [196, 268, 'd', 'C']];
  let three = false, p = [60, 84], paint = new Map(), marks = new Map();
  const far = (k, q = p) => Math.hypot(q[0] - WELLS[k][0], q[1] - WELLS[k][1]), count = () => (three ? 3 : 2);
  const nearest = (q) => { let n = 0; for (let k = 1; k < count(); k++) if (far(k, q) < far(n, q)) n = k; return n; };

  // ---- The places as far from one as from another: a line for each pair ----
  /** The foot of q on the line of all places equally far from wells i and j, and how far along it that is from the middle between them. */
  function onLine(i, j, q) {
    const [ax, ay] = WELLS[i], [bx, by] = WELLS[j], l = Math.hypot(bx - ax, by - ay), [ux, uy] = [-(by - ay) / l, (bx - ax) / l], m = [(ax + bx) / 2, (ay + by) / 2];
    const along = (q[0] - m[0]) * ux + (q[1] - m[1]) * uy;
    return { at: [m[0] + along * ux, m[1] + along * uy], along, off: Math.hypot(q[0] - m[0] - along * ux, q[1] - m[1] - along * uy) };
  }
  /** The one place that is equally far from all three: where the line of A and B meets that of B and C. */
  const CENTER = (() => {
    const [[ax, ay], [bx, by], [cx, cy]] = WELLS, d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), s = (x, y) => x * x + y * y;
    return [(s(ax, ay) * (by - cy) + s(bx, by) * (cy - ay) + s(cx, cy) * (ay - by)) / d, (s(ax, ay) * (cx - bx) + s(bx, by) * (ax - cx) + s(cx, cy) * (bx - ax)) / d];
  })();
  const PAIRS = [[0, 1, 'e'], [1, 2, 'e'], [0, 2, 'e']], pairs = () => (three ? PAIRS : PAIRS.slice(0, 1));
  /** Whether p is equally far from wells i and j. */
  const even = (i, j) => Math.abs(far(i) - far(j)) < 0.01;
  const all = () => three && even(0, 1) && even(1, 2);

  function go(x, y) {
    p = [limit(x, 10, W - 10), limit(y, 10, H - 10)];
    // It catches: at the place for all three first, then on a line.
    if (three && Math.hypot(p[0] - CENTER[0], p[1] - CENTER[1]) < 9) p = [...CENTER];
    else for (const [i, j] of pairs()) { const o = onLine(i, j, p); if (o.off < 5 && o.at[1] >= 8 && o.at[1] <= H - 8) { p = o.at; break; } }
    for (let x0 = GAP / 2; x0 < W; x0 += GAP) for (let y0 = GAP / 2; y0 < H; y0 += GAP) if (Math.hypot(x0 - p[0], y0 - p[1]) < BRUSH) paint.set(`${x0} ${y0}`, nearest([x0, y0]));
    for (const [i, j] of pairs()) if (even(i, j)) { const a = Math.round(onLine(i, j, p).along / 11); marks.set(`${i}${j} ${a}`, [...p, i, j, a]); }
  }
  /** The finger can be quick: every place on its way from one picture to the next counts. */
  function glide(x, y) { const [u, v] = p, n = Math.ceil(Math.hypot(x - u, y - v) / 5); for (let k = 1; k < n; k++) go(u + (x - u) * k / n, v + (y - v) * k / n); go(x, y); }
  /** How many places on the line between A and B were found, and how far the outer ones are from each other. */
  const places = () => { const a = [...marks.values()].filter((m) => m[2] === 0 && m[3] === 1).map((m) => m[4]); return a.length ? (Math.max(...a) - Math.min(...a)) * 11 : 0; };
  const line = () => marks.size > 3 && places() >= 120;

  const svg = stage.svg(W, H, 'A field with wells, a person who walks on it, and the distance to each well');
  const ground = ['a', 'b', 'd', 'f'].map((c) => svg.add('path', { class: `${c}`, style: `stroke-width:${c === 'f' ? 2.5 : 11};stroke-linecap:${c === 'f' ? 'round' : 'butt'};stroke-opacity:${c === 'f' ? 0.45 : 0.3}` }));
  const border = svg.add('path', { class: 'e bold' }), ring = svg.add('circle', { class: 'e dashed' });
  const ways = WELLS.map(([, , c]) => svg.add('line', { class: `${c} bold` })), dots = svg.group();
  const wells = WELLS.map(([x, y, c, name]) => { const g = svg.group(); g.add('circle', { cx: x, cy: y, r: 8, class: `${c} dot` }); g.add('text', { x, y: y + 25, class: `${c} strong middle`, style: 'paint-order:stroke;stroke:var(--card);stroke-width:4px' }, name); return g; });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const ends = (i, j) => { // the whole line, as far as the drawing goes
    const o = onLine(i, j, p), [ax, ay] = WELLS[i], [bx, by] = WELLS[j], l = Math.hypot(bx - ax, by - ay), at = (d) => [o.at[0] - (by - ay) / l * d, o.at[1] + (bx - ax) / l * d];
    let [from, to] = [0, 0];
    const inside = ([x, y]) => x > 4 && x < W - 4 && y > 4 && y < H - 4;
    while (inside(at(from - 2))) from -= 2;
    while (inside(at(to + 2))) to += 2;
    return [at(from), at(to)];
  };
  stage.drawn(() => {
    const d = ['', '', '', ''];
    for (let x = GAP / 2; x < W; x += GAP) for (let y = GAP / 2; y < H; y += GAP) { const k = paint.get(`${x} ${y}`); d[k ?? 3] += k === undefined ? `M${x} ${y}h.01` : `M${x - 5.5} ${y}h11`; }
    ground.forEach((e, k) => svg.set(e, { d: d[k] }));
    svg.show(wells[2], three);
    WELLS.forEach(([, y], k) => svg.set(wells[k].root.lastChild, { y: p[1] > y ? y - 15 : y + 25 })); // away from the walker
    WELLS.forEach(([x, y], k) => { svg.show(ways[k], k < count()); svg.set(ways[k], { x1: p[0], y1: p[1], x2: x, y2: y }); });
    svg.show(border, !three && line());
    if (!three && line()) { const [a, b] = ends(0, 1); svg.set(border, { d: `M${round(a[0], 1)} ${round(a[1], 1)}L${round(b[0], 1)} ${round(b[1], 1)}` }); }
    svg.show(ring, all());
    svg.set(ring, { cx: p[0], cy: p[1], r: far(0) });
    dots.clear();
    for (const [x, y] of marks.values()) dots.add('circle', { cx: x, cy: y, r: 4, class: 'e dot', style: 'stroke-width:1.5' });
    for (const e of [halo, grip]) svg.set(e, { cx: p[0], cy: p[1] });
  });
  stage.numbers(() => WELLS.slice(0, count()).map(([, , c, name], k) => `[${c}:to ${name}: ${say(far(k) / M * 10, 0)} m]`).join(' | '));
  stage.handle({
    at: () => p, to: glide,
    axes: [
      { label: 'You, from left to right', min: 10, max: W - 10, step: 1, get: () => Math.round(p[0]), set: (v) => go(v, p[1]) },
      { label: 'You, from top to bottom', min: 10, max: H - 10, step: 1, get: () => Math.round(p[1]), set: (v) => go(p[0], v) },
    ],
  });
  stage.choice({ label: 'Wells', options: ['2 wells', '3 wells'], get: () => Number(three), set: (v) => { if (!!v !== three) { three = !!v; paint = new Map(); marks = new Map(); go(...p); } } });
  const middle = (a) => { const l = Math.hypot(152, -40); return [180 + 40 / l * a, 170 + 152 / l * a]; }; // on the line between A and B
  go(...p);
  /** A third place on the same line, where the third well is the nearest. */
  const behind = () => three && even(0, 1) && far(2) < far(0) - 4;
  return {
    checks: { line: () => !three && line() && !stage.held, three: () => all() && !stage.held, behind: () => behind() && !stage.held },
    solve: {
      line: () => { for (let a = -130; a <= 110; a += 11) go(...middle(a)); stage.update(); },
      three: () => { three = true; paint = new Map(); marks = new Map(); go(...CENTER); stage.update(); },
      behind: () => { go(...middle(130)); stage.update(); },
    },
    film: {
      line: async (film) => { await film.set(0, 152, 62); await film.set(0, 206, 269); },
    },
  };
});
