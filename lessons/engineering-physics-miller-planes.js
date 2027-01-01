// Naming planes: a finger drags where a plane cuts the three edges of a cube, and its Miller indices follow. The cube is seen
// from the front and above, with the origin at the back.
visual('engineering-physics-miller-planes', (stage) => {
  const O = [152, 158], E3 = [[-82, 60], [128, 20], [0, -104]], NAMES = ['x', 'y', 'z'], COLORS = ['a', 'b', 'd'];
  // Where an axis can be cut, in edges, and what that is turned over. The last place stands for never.
  const CUTS = [1 / 3, 1 / 2, 1, 1.38], INDEX = [3, 2, 1, 0], WORDS = ['1/3', '1/2', '1', 'never'];
  let cut = [2, 3, 3];
  const at = (p) => [0, 1].map((i) => O[i] + p.reduce((s, v, k) => s + v * E3[k][i], 0));
  const on = (k, t) => at([0, 0, 0].map((_, i) => (i === k ? t : 0)));
  const indices = () => cut.map((c) => INDEX[c]);
  const CORNERS = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z])));
  const EDGES = CORNERS.flatMap((p, i) => CORNERS.slice(i + 1).filter((q) => p.filter((v, k) => v !== q[k]).length === 1).map((q) => [p, q]));
  /** The corners of the piece of the plane h·x + k·y + l·z = 1 that is in the cube, in order around it. */
  function piece(n) {
    const found = [], far = (p) => p.reduce((s, v, i) => s + v * n[i], -1);
    const add = (p) => { if (!found.some((q) => q.every((v, i) => Math.abs(v - p[i]) < 1e-6))) found.push(p); };
    for (const [p, q] of EDGES) {
      const a = far(p), b = far(q);
      if (Math.abs(a) < 1e-9) add(p);
      if (Math.abs(b) < 1e-9) add(q);
      if (a * b < -1e-9) add(p.map((v, i) => v + (q[i] - v) * a / (a - b)));
    }
    const mid = found.reduce((s, p) => s.map((v, i) => v + p[i] / found.length), [0, 0, 0]), [mx, my] = at(mid);
    const angle = (p) => { const [x, y] = at(p); return Math.atan2(y - my, x - mx); };
    return found.sort((p, q) => angle(p) - angle(q));
  }

  const svg = stage.svg(360, 256, 'A cube with its three axes, and a plane that cuts them');
  const path = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${at(p).map((v) => round(v, 1)).join(' ')}`).join('');
  for (const [p, q] of EDGES) svg.add('path', { d: path([p, q]), class: 'f', style: 'stroke-opacity:.7' });
  E3.forEach((_, k) => {
    svg.add('path', { d: `M${O.join(' ')}L${on(k, 1.38).join(' ')}`, class: `${COLORS[k]} bold` });
    for (const t of CUTS.slice(0, 3)) { const [x, y] = on(k, t); svg.add('circle', { cx: x, cy: y, r: 3, class: `${COLORS[k]} dot`, style: 'stroke-width:0' }); }
  });
  for (const p of CORNERS) { const [x, y] = at(p); svg.add('circle', { cx: x, cy: y, r: 5, class: 'f dot' }); }
  const plane = svg.add('path', { class: 'e area bold' });
  const grips = E3.map((_, k) => [svg.add('circle', { r: 14, class: `${COLORS[k]} halo` }), svg.add('circle', { r: 8, class: `${COLORS[k]} grip` }), svg.add('text', { class: `${COLORS[k]} strong` })]);
  const ASIDE = [[-20, -12, 'end'], [2, -20, 'middle'], [-20, 0, 'end']];
  stage.drawn(() => {
    const n = indices();
    svg.set(plane, { d: n.some(Boolean) ? `${path(piece(n))}Z` : '' });
    grips.forEach(([halo, grip, text], k) => {
      const [x, y] = on(k, CUTS[cut[k]]), [dx, dy, side] = k === 0 && INDEX[cut[k]] === 0 ? [20, 6, ''] : ASIDE[k]; // at its far end there is no room left of x
      for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
      svg.set(text, { x: x + dx, y: y + dy, class: `${COLORS[k]} strong ${side}` }, `${NAMES[k]}: ${WORDS[cut[k]]}`);
    });
  });
  stage.numbers(() => (indices().some(Boolean) ? `Turned over: ${cut.map((c, k) => `[${COLORS[k]}:${INDEX[c]}]`).join(', ')} | Plane **(${indices().join(' ')})**` : 'It cuts **no axis**, so it isn\'t a plane'));
  E3.forEach((e, k) => stage.handle({
    at: () => on(k, CUTS[cut[k]]),
    to: (x, y) => {
      const t = ((x - O[0]) * e[0] + (y - O[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2);
      cut[k] = CUTS.reduce((m, c, i) => (Math.abs(c - t) < Math.abs(CUTS[m] - t) ? i : m), 0);
    },
    axes: [{ label: `Where the plane cuts ${NAMES[k]}`, min: 0, max: 3, step: 1, get: () => cut[k], set: (v) => { cut[k] = limit(Math.round(v), 0, 3); }, say: (v) => WORDS[v] }],
  }));
  const is = (...n) => () => !stage.held && indices().every((v, i) => v === n[i]), go = (...n) => () => { cut = n.map((v) => INDEX.indexOf(v)); stage.update(); };
  return { checks: { all: is(1, 1, 1), two: is(1, 1, 0), half: is(2, 0, 1) }, solve: { all: go(1, 1, 1), two: go(1, 1, 0), half: go(2, 0, 1) } };
});
