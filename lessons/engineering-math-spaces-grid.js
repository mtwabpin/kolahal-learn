// A point that stays, and a grid that is pulled by its two arrows. The point's coordinates count the steps on the grid, so they change with it.
visual('engineering-math-spaces-grid', (stage) => {
  const W = 360, H = 316, U = 42, CX = 134, CY = 216, P = [4, 2];
  let b = [[1, 0], [0, 1]], rest = b;
  const det = () => b[0][0] * b[1][1] - b[1][0] * b[0][1];
  /** The coordinates of P on this grid: how much of each arrow. Without a grid there are none. */
  const coords = () => { const d = det(); return d ? [(P[0] * b[1][1] - b[1][0] * P[1]) / d, (b[0][0] * P[1] - P[0] * b[0][1]) / d] : null; };
  const isAt = (p, q) => { const c = coords(); return !!c && Math.abs(c[0] - p) < 1e-9 && Math.abs(c[1] - q) < 1e-9; };
  /** The whole point nearest to a place, not the start, and one that fits. */
  function near([x, y], fits = () => true) {
    let best = null;
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 3; j++) {
      if ((!i && !j) || !fits([i, j])) continue;
      const d = (i - x) ** 2 + (j - y) ** 2;
      if (!best || d < best.d) best = { d, at: [i, j] };
    }
    return best.at;
  }
  /** An arrow ends on a whole point. One that is in its way makes room, so that a finger can hold each, and goes back when the way is free again. */
  function put(k, x, y) {
    const at = near([x, y]), was = (stage.fingers?.size > 1 ? b : rest)[1 - k], apart = (v) => Math.hypot(v[0] - at[0], v[1] - at[1]) >= 1.4;
    const other = apart(was) ? was : near(was, (v) => apart(v) && v[0] * at[1] !== v[1] * at[0]);
    b = k ? [other, at] : [at, other];
  }

  const see = ([x, y]) => [CX + x * U, CY - y * U];
  const line = (p, v, far = 14) => `M${see([p[0] - v[0] * far, p[1] - v[1] * far]).map((n) => n.toFixed(1)).join(' ')}L${see([p[0] + v[0] * far, p[1] + v[1] * far]).map((n) => n.toFixed(1)).join(' ')}`;
  const svg = stage.svg(W, H, 'A point P that stays, and a slanted grid made by two arrows');
  const cut = svg.add('clipPath', { id: 'spaces-grid' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#spaces-grid)' });
  const lines = [0, 1].map(() => inside.add('path', { class: 'f', style: 'stroke-opacity:.45' })), main = [0, 1].map((k) => inside.add('path', { class: 'ab'[k], style: 'stroke-opacity:.8' }));
  const steps = [0, 1].map((k) => svg.add('path', { class: `${'ab'[k]} dashed`, style: 'stroke-width:4' }));
  const arrows = [svg.arrow('a heavy'), svg.arrow('b heavy')];
  const halos = [0, 1].map((k) => [svg.add('circle', { r: 14, class: `${'ab'[k]} halo` }), svg.add('circle', { r: 8, class: `${'ab'[k]} grip` })]);
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  const [px, py] = see(P);
  svg.add('circle', { cx: px, cy: py, r: 8, class: 'd solid' });
  svg.add('text', { class: 'd strong middle', x: px, y: py - 16 }, 'P');
  const names = [0, 1].map((k) => svg.add('text', { class: `${'ab'[k]} strong middle` }, ['b₁', 'b₂'][k]));
  function draw() {
    const c = coords();
    if (!stage.held) rest = b;
    b.forEach((v, k) => {
      const w = b[1 - k], l = Math.hypot(...v), unit = v.map((n) => n / l), all = [];
      // Far enough that the lines fill the picture, also when they stand close.
      const apart = Math.abs(det()) / l, many = apart ? Math.ceil(9 / apart) : 0;
      for (let i = -many; i <= many; i++) all.push(line([w[0] * i, w[1] * i], unit));
      svg.set(lines[k], { d: all.join('') });
      svg.set(main[k], { d: line([0, 0], unit) });
      arrows[k].to(CX, CY, ...see(v));
      const [cx, cy] = see(v);
      for (const e of halos[k]) svg.set(e, { cx, cy });
      // The name on the side away from the other arrow.
      const turn = (v[0] * w[1] - v[1] * w[0]) > 0 ? 1 : -1;
      const places = [...[turn, -turn].map((t) => [cx + v[0] / l * 12 + v[1] / l * 22 * t, cy - v[1] / l * 12 + v[0] / l * 22 * t + 5]), [cx + 24, cy + 5], [cx, cy - 16], [cx, cy + 28]];
      // And not on a tip, and not on P.
      const [x, y] = places.find(([p, q]) => p > 13 && p < W - 13 && q > 15 && q < H - 5 && [[cx, cy], see(w), [px, py]].every(([ox, oy]) => Math.abs(p - ox) > 20 || Math.abs(q - 5 - oy) > 17)) ?? places[0];
      svg.set(names[k], { x, y });
      svg.show(steps[k], !!c);
    });
    if (c) {
      const first = b[0].map((n) => n * c[0]);
      svg.set(steps[0], { d: `M${CX} ${CY}L${see(first).join(' ')}` });
      svg.set(steps[1], { d: `M${see(first).join(' ')}L${px} ${py}` });
    }
  }
  stage.drawn(draw);
  const list = (v) => `(${v.map((n) => say(n)).join(', ')})`;
  stage.numbers(() => {
    const c = coords();
    return `[a:b₁] = ${list(b[0])} | [b:b₂] = ${list(b[1])} | ${c ? `[d:P] = [a:${say(c[0])}] · [a:b₁] ${c[1] < 0 ? '−' : '+'} [b:${say(Math.abs(c[1]))}] · [b:b₂]` : '**no grid, no coordinates**'}`;
  });
  [0, 1].forEach((k) => stage.handle({
    at: () => see(b[k]), to: (x, y) => put(k, (x - CX) / U, (CY - y) / U),
    axes: [[-3, 3], [-2, 3]].map(([min, max], i) => ({ label: `Arrow b${k + 1}, ${i ? 'up' : 'to the side'}`, min, max, step: 1, get: () => b[k][i],
      // Past a place it can't have, in the way it goes.
      set: (v) => { const way = Math.sign(v - b[k][i]) || 1, to = [...b[k]], other = b[1 - k]; for (let n = v; n >= min && n <= max; n += way) { to[i] = n; if (to.some((m) => m) && Math.hypot(to[0] - other[0], to[1] - other[1]) >= 1.4) { b = b.map((o, j) => (j === k ? to : o)); return; } } } })),
  }));
  const go = (p, q) => () => { b = [p, q]; stage.update(); };
  return {
    checks: { two: () => !stage.held && isAt(2, 1), along: () => !stage.held && isAt(2, 0), flat: () => !stage.held && det() === 0 },
    solve: { two: go([1, 0], [2, 2]), along: go([2, 1], [-1, 1]), flat: go([2, 1], [-2, -1]) },
  };
});
