// A small triangle and a large one whose top a finger moves. Three ratios, one for each pair of sides, become one number as soon as two angles agree.
visual('math-similar-angles', (stage) => {
  const CM = 15, LEFT = 40, BASE = 268, UP = 70, AT = 40; // units for a centimeter, and where both shapes stand
  const SIDES = [6, 4, 5]; // below, right, left: the small triangle
  const TOP = [(25 + 36 - 16) / 12, 0]; TOP[1] = Math.sqrt(25 - TOP[0] ** 2); // where its top is, in centimeters
  const SMALL = [6, 4], DEG = 180 / Math.PI;
  let four = false, base = 9, top = [6.4, 9], wide = 9, high = 9;
  /** The three sides of the large triangle, in the order of SIDES, and its angles at the left, at the right and at the top. */
  const sides = () => [base, Math.hypot(base - top[0], top[1]), Math.hypot(...top)];
  const angles = (b, t) => { const l = Math.atan2(t[1], t[0]) * DEG, r = Math.atan2(t[1], b - t[0]) * DEG; return [l, r, 180 - l - r]; };
  const same = () => { const [l, r] = angles(base, top), [L, R] = angles(6, TOP); return Math.abs(l - L) < 0.01 && Math.abs(r - R) < 0.01; };
  /** The top stays far enough from the lower right corner that a finger can hold either of them. */
  function apart() { const [x, y] = [top[0] - base, top[1]], l = Math.hypot(x, y); if (l < 3.99) top = [base + x / l * 4, y / l * 4]; }
  function setTop(x, y) {
    top = [limit(x, -1, 20), limit(y, 3, 9.5)];
    apart();
    const k = base / 6;
    const [dx, dy] = [Math.abs(top[0] - TOP[0] * k), Math.abs(top[1] - TOP[1] * k)];
    if (stage.held ? Math.hypot(dx, dy) < 0.45 : Math.max(dx, dy) < 0.124) top = [TOP[0] * k, TOP[1] * k]; // it catches where both angles are right. With the arrow keys less, so that each step leads away again
  }
  function setBase(v) { const next = limit(Math.round(v / 1.5) * 1.5, 6, 18); top = [limit(top[0] * next / base, -1, 20), limit(top[1] * next / base, 2, 10)]; base = next; apart(); } // the shape stays, whatever it is
  function setCorner(x, y) {
    wide = limit(Math.round(x * 2) / 2, 6, 18); high = limit(Math.round(y * 2) / 2, 4, 10.5);
    const k = (wide / 6 + high / 4) / 2;
    if (stage.held && Math.abs(wide / 6 - high / 4) < 0.14) { const s = limit(Math.round(k * 4) / 4, 1, 2.5); wide = 6 * s; high = 4 * s; }
  }
  const ratios = () => (four ? [wide / 6, high / 4] : sides().map((s, i) => s / SIDES[i]));

  const svg = stage.svg(360, 304, 'A small shape, and a large one below it that can be pulled');
  const COLORS = ['a', 'b', 'd'];
  const fills = [0, 1].map(() => svg.add('path', { class: 'f area plain' })), lines = [0, 1].map(() => COLORS.map((c) => svg.add('line', { class: `${c} heavy` })));
  const arcs = [0, 1].map(() => [0, 1, 2, 3].map(() => svg.add('path', { class: 'f bold' }))), names = [0, 1].map(() => [0, 1, 2].map(() => svg.add('text', { class: 'middle strong' })));
  const lengths = COLORS.map((c) => svg.add('text', { class: `${c} strong middle` }));
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; });
  const note = svg.add('text', { x: 180, y: 24 }), note2 = svg.add('text', { x: 180, y: 42 });
  /** Draws one shape from its corners, in order around: below left, below right, top (or the two upper ones). */
  function shape(n, corners, deg) {
    svg.set(fills[n], { d: `M${corners.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    const [a, b, c, d] = corners, pairs = four ? [[a, b], [b, c], null] : [[a, b], [b, c], [c, a]];
    lines[n].forEach((l, i) => { svg.show(l, Boolean(pairs[i])); if (pairs[i]) svg.set(l, { x1: pairs[i][0][0], y1: pairs[i][0][1], x2: pairs[i][1][0], y2: pairs[i][1][1] }); });
    const r = n ? 20 : 12;
    arcs[n].forEach((e, i) => {
      svg.show(e, i < corners.length);
      if (i >= corners.length) return;
      const p = corners[i], q = corners[(i + 1) % corners.length], o = corners[(i + corners.length - 1) % corners.length], to = (w) => { const l = Math.hypot(w[0] - p[0], w[1] - p[1]); return [p[0] + (w[0] - p[0]) / l * r, p[1] + (w[1] - p[1]) / l * r]; };
      const [s, t] = [to(q), to(o)];
      svg.set(e, { d: four ? `M${s}L${s[0] + t[0] - p[0]} ${s[1] + t[1] - p[1]}L${t}` : `M${s}A${r} ${r} 0 0 0 ${t}` });
      if (i > 2) return;
      svg.show(names[n][i], !four);
      if (four) return;
      // The number of degrees stands outside of its corner.
      const far = i === 2 ? [0, n ? -22 : -9] : [i ? 4 : -4, n && i ? 29 : 17];
      svg.set(names[n][i], { x: limit(p[0] + far[0], 18, 342), y: p[1] + far[1] }, `${say(deg[i], 0)}°`);
    });
  }
  stage.drawn(() => {
    const [ux, uy] = [AT, UP], X = (x) => LEFT + x * CM, Y = (y) => BASE - y * CM, sx = (x) => ux + x * CM, sy = (y) => uy - y * CM;
    if (four) {
      shape(0, [[sx(0), sy(0)], [sx(6), sy(0)], [sx(6), sy(4)], [sx(0), sy(4)]]);
      shape(1, [[X(0), Y(0)], [X(wide), Y(0)], [X(wide), Y(high)], [X(0), Y(high)]]);
    } else {
      shape(0, [[sx(0), sy(0)], [sx(6), sy(0)], [sx(TOP[0]), sy(TOP[1])]], angles(6, TOP));
      shape(1, [[X(0), Y(0)], [X(base), Y(0)], [X(top[0]), Y(top[1])]], angles(base, top));
    }
    svg.set(note, null, four ? 'Both have four' : 'Large ÷ small,');
    svg.set(note2, null, four ? 'angles of 90°.' : 'side by side:');
    lengths.forEach((t, i) => { const r = ratios()[i]; svg.show(t, r !== undefined); if (r !== undefined) svg.set(t, { x: 214 + i * 50, y: 70 }, say(r)); });
    svg.show(grips[1].root, !four);
    svg.set(grips[0].root, { transform: four ? `translate(${X(wide)} ${Y(high)})` : `translate(${X(top[0])} ${Y(top[1])})` });
    svg.set(grips[1].root, { transform: `translate(${X(base)} ${BASE})` });
  });
  stage.numbers(() => (four ? `[a:below] ${say(wide)} ÷ 6 ${is(wide / 6)} | [b:right] ${say(high)} ÷ 4 ${is(high / 4)}`
    : ['[a:below]', '[b:right]', '[d:left]'].map((n, i) => `${n} ${say(sides()[i], 1)} ÷ ${SIDES[i]}`).join(' | ')));
  stage.handle({
    at: () => (four ? [LEFT + wide * CM, BASE - high * CM] : [LEFT + top[0] * CM, BASE - top[1] * CM]),
    to: (x, y) => (four ? setCorner : setTop)((x - LEFT) / CM, (BASE - y) / CM),
    axes: [
      { label: 'The upper corner, sideways, in centimeters', min: -1, max: 20, step: 0.25, get: () => (four ? wide : top[0]), set: (v) => (four ? setCorner(wide + Math.sign(v - wide) * Math.max(0.5, Math.abs(v - wide)), high) : setTop(v, top[1])) },
      { label: 'The upper corner, up and down, in centimeters', min: 3, max: 10.5, step: 0.25, get: () => (four ? high : top[1]), set: (v) => (four ? setCorner(wide, high + Math.sign(v - high) * Math.max(0.5, Math.abs(v - high))) : setTop(top[0], v)) },
    ],
  });
  const side = stage.handle({ at: () => [LEFT + base * CM, BASE], to: (x) => setBase((x - LEFT) / CM), way: 'sideways', axes: [{ label: 'The side below, in centimeters', min: 6, max: 18, step: 1.5, get: () => base, set: setBase }] });
  stage.choice({ label: 'Shape', options: ['Triangle', 'Rectangle'], get: () => Number(four), set: (v) => { four = Boolean(v); side.show(!four); } });
  const go = (...to) => () => { [four, base] = to; top = [TOP[0] * base / 6, TOP[1] * base / 6]; side.show(!four); stage.update(); };
  return {
    checks: { match: () => !stage.held && !four && same(), twice: () => !stage.held && !four && same() && base === 12, rectangle: () => !stage.held && four && Math.abs(wide / 6 - high / 4) < 1e-6 },
    solve: { match: go(false, 9), twice: go(false, 12), rectangle: () => { go(true, 12)(); [wide, high] = [12, 8]; stage.update(); } },
  };
});
