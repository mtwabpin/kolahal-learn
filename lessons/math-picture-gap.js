// A square that seems to grow: cut into four pieces and laid as a rectangle, 8 · 8 becomes 5 · 13. A strong lens over the slanted line shows the gap that the
// thick outlines hide. With other sizes the pieces lie on each other instead.
visual('math-picture-gap', (stage) => {
  const W = 360, H = 318, TOP = 8, ROOM = 190, SIZES = [[1, 2, 3], [2, 3, 5], [3, 5, 8], [5, 8, 13]], LENS = { x: 14, y: 224, w: 332, h: 88 };
  let size = 2, t = 0, eyes = null; // t: 0 is the square, 1 the rectangle. eyes: where the lens looks in each of the two, in units of the figure
  const n = () => SIZES[size], unit = () => ROOM / n()[2];
  const wide = () => { const [, b, c] = n(); return t < 0.5 ? c : b + c; }, tall = () => { const [, b, c] = n(); return t < 0.5 ? c : b; };
  // At first the lens looks at a place where two pieces meet without a gap.
  const fresh = () => { const [a, b, c] = n(); eyes = [[c / 2, a / 2], [b, b - a / 2]]; };
  fresh();
  const eye = () => eyes[t < 0.5 ? 0 : 1];
  /** The four pieces in the square, and the turn and shift that bring each to its place in the rectangle. A piece is the list of its corners. */
  function pieces() {
    const [a, b, c] = n();
    return [
      // Two triangles, a high and c long, from the strip on top. They are only shifted.
      { at: [[c, 0], [0, 0], [c, a]], to: [[c, 0], [0, 0], [c, a]], color: 'a' },
      { at: [[0, a], [c, a], [0, 0]], to: [[b, b], [b + c, b], [b, b - a]], color: 'b' },
      // Two pieces b high, whose upright cut slants: b wide at one end and a at the other. They are turned by a quarter.
      { at: [[0, a], [b, a], [a, c], [0, c]], to: [[0, b], [0, 0], [b, b - a], [b, b]], color: 'c' },
      { at: [[c, c], [a, c], [b, a], [c, a]], to: [[b + c, 0], [b + c, b], [c, a], [c, 0]], color: 'd' },
    ];
  }
  /** A piece on its way: turned about its middle and shifted, never stretched. The list "to" says where the corners go. */
  function placed({ at, to }) {
    const mid = (l) => [0, 1].map((k) => l.reduce((s, p) => s + p[k], 0) / l.length), [m, q] = [mid(at), mid(to)];
    const dir = (l) => Math.atan2(l[1][1] - l[0][1], l[1][0] - l[0][0]);
    let w = dir(to) - dir(at);
    w -= Math.round(w / TAU) * TAU;
    const [s, c] = [Math.sin(w * t), Math.cos(w * t)];
    return at.map(([x, y]) => [m[0] + (q[0] - m[0]) * t + (x - m[0]) * c - (y - m[1]) * s, m[1] + (q[1] - m[1]) * t + (x - m[0]) * s + (y - m[1]) * c]);
  }
  /** The thin shape between the pieces in the rectangle: a gap, or where they lie on each other. */
  const sliver = () => { const [a, b, c] = n(); return [[0, 0], [b, b - a], [b + c, b], [c, a]]; };
  const over = () => size % 2 === 1, left = () => (W - wide() * unit()) / 2, low = () => TOP + (ROOM - tall() * unit()) / 2;
  /** The two edges of the gap at x: the lower edge of the pieces above it, and the upper edge of those below. */
  const edges = (x) => { const [a, b, c] = n(); return [x < c ? x * a / c : a + (x - c) * (b - a) / b, x < b ? x * (b - a) / b : b - a + (x - b) * a / c]; };
  const svg = stage.svg(W, H, 'A square cut into four pieces, which also make a rectangle, and a lens');
  const clip = svg.add('clipPath', { id: 'picture-gap-lens' });
  clip.append(svg.add('rect', { x: LENS.x, y: LENS.y, width: LENS.w, height: LENS.h, rx: 14 }));
  const back = svg.add('path', { style: 'fill:var(--text);stroke:var(--text);stroke-width:2.5' }), plain = svg.group(), lines = svg.group(), twice = svg.add('path', { style: 'fill:var(--text);stroke:none' });
  svg.add('rect', { x: LENS.x, y: LENS.y, width: LENS.w, height: LENS.h, rx: 14, style: 'fill:var(--card)' });
  const seen = svg.group({ 'clip-path': 'url(#picture-gap-lens)' });
  svg.add('rect', { x: LENS.x, y: LENS.y, width: LENS.w, height: LENS.h, rx: 14, class: 'e bold' });
  const ring = svg.group();
  ring.add('circle', { r: 17, style: 'fill:transparent', class: 'e bold' });
  ring.add('path', { d: 'M12 12l9 9', class: 'e heavy', 'stroke-linecap': 'round' });
  const MORE = 9; // how many times larger the lens shows it
  const shape = (list, f) => `M${list.map((p) => f(p).map((v) => round(v, 2)).join(' ')).join('L')}Z`, VARS = { a: 'info', b: 'warn', c: 'bad', d: 'good' };
  const fill = (c, much) => `fill:color-mix(in srgb, var(--${VARS[c]}) ${much}%, var(--card))`;
  const spot = (p) => [left() + p[0] * unit(), low() + p[1] * unit()], inLens = (p) => [LENS.x + LENS.w / 2 + (p[0] - eye()[0]) * unit() * MORE, LENS.y + LENS.h / 2 + (p[1] - eye()[1]) * unit() * MORE];
  stage.drawn(() => {
    const u = unit(), all = pieces().map((p) => ({ ...p, now: placed(p) })), rest = t === 0 || t === 1;
    const box = [[0, 0], [wide(), 0], [wide(), tall()], [0, tall()]];
    svg.show(back, rest);
    svg.set(back, { d: shape(box, spot) });
    plain.clear(); lines.clear(); seen.clear();
    // On its way, a piece is drawn from the middle of the square to the middle of the rectangle.
    const [b, c] = [n()[1], n()[2]], from = [(W - c * u) / 2, TOP], goal = [(W - (b + c) * u) / 2, TOP + (ROOM - b * u) / 2], way = (p) => [from[0] + (goal[0] - from[0]) * t + p[0] * u, from[1] + (goal[1] - from[1]) * t + p[1] * u];
    for (const p of all) plain.add('path', { d: shape(p.now, way), style: `${fill(p.color, 42)};stroke:var(--text);stroke-width:2.5`, 'stroke-linejoin': 'round' });
    if (rest) for (let i = 1; i < Math.max(wide(), tall()); i++) {
      if (i < wide()) lines.add('line', { x1: spot([i, 0])[0], x2: spot([i, 0])[0], y1: spot([0, 0])[1], y2: spot([0, tall()])[1], style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.18' });
      if (i < tall()) lines.add('line', { y1: spot([0, i])[1], y2: spot([0, i])[1], x1: spot([0, 0])[0], x2: spot([wide(), 0])[0], style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.18' });
    }
    const odd = t === 1 && over();
    svg.show(twice, odd);
    svg.set(twice, { d: shape(sliver(), spot) });
    if (rest) {
      seen.add('path', { d: shape(box, inLens), style: 'fill:var(--text);stroke:none' });
      for (const p of all) seen.add('path', { d: shape(p.now, inLens), style: `${fill(p.color, 42)};stroke:var(--text);stroke-width:1.5` });
      // The lines between the small squares, as in the figure.
      for (let i = 1; i < wide(); i++) { const [x] = inLens([i, 0]); if (x > LENS.x && x < LENS.x + LENS.w) seen.add('line', { x1: x, x2: x, y1: LENS.y, y2: LENS.y + LENS.h, style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.3' }); }
      for (let i = 1; i < tall(); i++) { const [, y] = inLens([0, i]); if (y > LENS.y && y < LENS.y + LENS.h) seen.add('line', { y1: y, y2: y, x1: LENS.x, x2: LENS.x + LENS.w, style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.3' }); }
      if (odd) seen.add('path', { d: shape(sliver(), inLens), style: 'fill:var(--text);fill-opacity:.55;stroke:var(--text)' });
    }
    svg.show(ring, rest);
    svg.set(ring.root, { transform: `translate(${spot(eye()).map((v) => round(v, 1)).join(' ')})` });
  });
  stage.numbers(() => { const [, b, c] = n(); return `square: ${c} · ${c} = **${c * c}** | ${t === 1 ? `rectangle: ${b} · ${b + c} = **${b * (b + c)}**` : t ? 'on the way' : 'four pieces'}`; });
  const hand = stage.handle({
    at: () => spot(eye()), to: (x, y) => { eyes[t < 0.5 ? 0 : 1] = [limit((x - left()) / unit(), 0, wide()), limit((y - low()) / unit(), 0, tall())]; },
    axes: [0, 1].map((k) => ({ label: `The lens, ${['across', 'down'][k]}`, min: 0, max: 100, step: 2, get: () => eye()[k] / [wide(), tall()][k] * 100, set: (v) => { eye()[k] = v / 100 * [wide(), tall()][k]; }, say: (v) => `${round(v, 0)}%` })),
  });
  stage.again.push(() => hand.show(t === 0 || t === 1));
  const setT = (v) => { t = v < 0.06 ? 0 : v > 0.94 ? 1 : v; };
  stage.slider({ label: 'Move the pieces', min: 0, max: 1, step: 0.02, get: () => t, set: setT, say: (v) => (v === 0 ? 'square' : v === 1 ? 'rectangle' : '') });
  stage.choice({ label: 'Side of the square', options: SIZES.map((s) => `${s[2]}`), get: () => size, set: (i) => { size = i; fresh(); } });
  /** The lens sees the gap well when the gap is thick there and near the middle of the lens. */
  const sees = () => { const [x, y] = eyes[1], [up, down] = edges(x); return Math.abs(up - down) > 0.06 && Math.abs(y - (up + down) / 2) * unit() * MORE < LENS.h / 2 - 8; };
  return {
    checks: { rectangle: () => t === 1 && size === 2, gap: () => !stage.held && t === 1 && size === 2 && sees(), three: () => t === 1 && size === 0 },
    solve: {
      rectangle: () => { size = 2; t = 1; stage.update(); }, gap: () => { size = 2; t = 1; eyes = [[4, 1.5], [6.5, 2.5]]; stage.update(); }, three: () => { size = 0; t = 1; fresh(); stage.update(); },
    },
  };
});
