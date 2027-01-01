// Two arrows of length 1 at a right angle, turned together by one finger, and their images under a matrix. The images are at a right angle only in one
// position: there one of them is the longest that any arrow of length 1 can get, and the other the shortest.
visual('engineering-math-singular-cross', (stage) => {
  const W = 360, H = 300, L = [84, 150], R = [264, 150], BIG = 66, SMALL = 20;
  // By rows, with the angles in degrees where the first arrow is caught: an eigenvector, and the longest and shortest directions.
  const ALL = [
    { name: 'A', m: [[3, 0], [4, 5]], mark: [45, 90, 135] },
    { name: 'B', m: [[2, 4], [1, 2]], mark: [Math.atan2(2, 1) * 360 / TAU, Math.atan2(2, 1) * 360 / TAU + 90] },
  ];
  let which = 0, turn = 12;

  // ---- The numbers ----
  const arrow = (deg) => [Math.cos(deg * TAU / 360), Math.sin(deg * TAU / 360)];
  const image = ([x, y]) => ALL[which].m.map(([p, q]) => p * x + q * y);
  const size = (v) => Math.hypot(...v);
  const both = () => [image(arrow(turn)), image(arrow(turn + 90))];
  /** The angle between the two images, 0 to 180, or null when one of them has no length. */
  const between = () => { const [p, q] = both(), l = size(p) * size(q); return l < 1e-9 ? null : Math.acos(limit((p[0] * q[0] + p[1] * q[1]) / l, -1, 1)) * 360 / TAU; };
  function put(deg, near) {
    turn = ((deg % 360) + 360) % 360;
    for (const a of ALL[which].mark) for (const b of [a, a + 180]) if (Math.abs(((turn - b) % 360 + 540) % 360 - 180) < near) { turn = b % 360; return; }
    turn = Math.round(turn) % 360;
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Two arrows at a right angle on a circle, and their images on an ellipse');
  svg.add('path', { d: `M4 ${L[1]}H164M${L[0]} 62V238M180 ${R[1]}H${W - 4}M${R[0]} 10V${H - 10}`, class: 'grid' });
  svg.add('circle', { cx: L[0], cy: L[1], r: BIG, class: 'f' });
  svg.add('circle', { cx: R[0], cy: R[1], r: SMALL, class: 'f dashed' });
  svg.add('text', { x: L[0], y: 38, class: 'middle' }, 'Length 1');
  svg.add('text', { x: 182, y: 16 }, 'Images');
  const ring = svg.add('path', { class: 'e area', style: 'fill-opacity:.15' });
  const corner = [0, 1].map(() => svg.add('path', { class: 'f' }));
  const arms = ['a', 'b'].map((c) => ({ from: svg.arrow(`${c} heavy`), to: svg.arrow(`${c} heavy`), dot: svg.add('circle', { r: 5, class: `${c} dot` }), names: [0, 1].map(() => svg.add('text', { class: `${c} strong middle` })) }));
  const halo = svg.add('circle', { r: 14, class: 'a halo' });
  const beside = ([cx, cy], [x, y], k, more) => { const l = Math.hypot(x, y) || 1; return { x: limit(cx + x * k + x / l * more, 14, W - 16), y: limit(cy - y * k - y / l * more + 5, 14, H - 4) }; };
  const angle = (mid, p, q, r = 12) => { const u = p.map((v) => v / size(p) * r), v = q.map((w) => w / size(q) * r); return `M${mid[0] + u[0]} ${mid[1] - u[1]}L${mid[0] + u[0] + v[0]} ${mid[1] - u[1] - v[1]}L${mid[0] + v[0]} ${mid[1] - v[1]}`; };
  let shown = -1;
  function draw() {
    if (shown !== which) {
      shown = which;
      svg.set(ring, { d: `M${Array.from({ length: 73 }, (_, i) => { const [x, y] = image(arrow(i * 5)); return `${(R[0] + x * SMALL).toFixed(1)} ${(R[1] - y * SMALL).toFixed(1)}`; }).join('L')}Z` });
    }
    const start = [arrow(turn), arrow(turn + 90)], end = both(), a = between();
    arms.forEach(({ from, to, dot, names }, i) => {
      from.to(...L, L[0] + start[i][0] * BIG, L[1] - start[i][1] * BIG);
      to.to(...R, R[0] + end[i][0] * SMALL, R[1] - end[i][1] * SMALL);
      const none = size(end[i]) < 1e-6;
      svg.show(dot, none);
      svg.set(dot, { cx: R[0], cy: R[1] });
      svg.set(names[0], beside(L, start[i], BIG, 23), i ? 'b' : 'a');
      // The name stands at the tip's outer side. When the other image is close by, it goes to the far side of it.
      const p = beside(R, none ? arrow(125) : end[i], SMALL, 17);
      if (a !== null && Math.abs(90 - a) > 62) { const q = end[1 - i], side = Math.sign(end[i][0] * q[1] - end[i][1] * q[0]) || (i ? 1 : -1), l = size(end[i]); Object.assign(p, { x: limit(p.x + side * end[i][1] / l * 12, 190, W - 16), y: limit(p.y + side * end[i][0] / l * 12, 30, H - 4) }); }
      // Both images of B lie on one line: a's name stays above it and b's below.
      if (which === 1) Object.assign(p, { x: limit(R[0] + end[i][0] * SMALL + (i ? 8 : -8), 196, W - 16), y: limit(R[1] - end[i][1] * SMALL + (i ? 21 : -11), 30, H - 4) });
      svg.set(names[1], p, `${ALL[which].name}${i ? 'b' : 'a'}`);
    });
    svg.set(corner[0], { d: angle(L, ...start) });
    const right = a !== null && Math.abs(a - 90) < 0.5;
    svg.show(corner[1], right);
    if (right) svg.set(corner[1], { d: angle(R, ...end), class: 'd bold' });
    svg.set(halo, { cx: L[0] + start[0][0] * BIG, cy: L[1] - start[0][1] * BIG });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [p, q] = both(), n = ALL[which].name, a = between();
    return `[a:|${n}a|] ${is(size(p), 2)} | [b:|${n}b|] ${is(size(q), 2)} | ${a === null ? 'one is crushed' : `angle ${say(a, 0)}°`}`;
  });
  stage.handle({
    at: () => [L[0] + arrow(turn)[0] * BIG, L[1] - arrow(turn)[1] * BIG],
    to: (x, y) => put(Math.atan2(L[1] - y, x - L[0]) * 360 / TAU, 3),
    axes: [{ label: 'The direction of arrow a', min: 0, max: 360, step: 1, get: () => turn, set: (v) => put(Math.min(v, 359.9), 0.6), say: (v) => `${say(v, 0)}°, its image is ${say(size(both()[0]), 2)} long` }],
  });
  stage.choice({ label: 'The matrix', options: ['$A = \\matrix{3 & 0 \\\\ 4 & 5}$', '$B = \\matrix{2 & 4 \\\\ 1 & 2}$'], get: () => which, set: (k) => { if (k !== which) { which = k; put(turn, 0); } } });
  const go = (k, deg) => () => { which = k; put(deg, 1); stage.update(); };
  const at = (k, f) => () => !stage.held && which === k && f(size(both()[0]));
  return {
    checks: {
      up: at(0, () => Math.abs(arrow(turn)[0]) < 0.01),
      longest: at(0, (l) => l > 6.707),
      crushed: at(1, (l) => l < 0.01),
    },
    solve: { up: go(0, 90), longest: go(0, 45), crushed: go(1, 153.4) },
  };
});
