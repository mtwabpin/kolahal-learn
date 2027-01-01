// Four bars with a pen on a plate that is fixed to the middle one. The curve that the pen draws in one turn of the crank changes with the place of the pen.
visual('engineering-mechanisms-curves', (stage) => {
  // The crank is 1 long, the ground 2, the two other bars 2.5. The pen is u along the middle bar from the crank's pin, and v beside it, to the left.
  const CRANK = 1, GROUND = 2, BAR = 2.5, UNIT = 37, OX = 121, OY = 216, STEPS = 120;
  let turn = 50, u = 1.5, v = 1;
  const X = (x) => OX + x * UNIT, Y = (y) => OY - y * UNIT;
  function bars(deg) {
    const t = deg * TAU / 360, b = [CRANK * Math.cos(t), CRANK * Math.sin(t)], dx = GROUND - b[0], dy = -b[1], l = Math.hypot(dx, dy), h = Math.sqrt(BAR * BAR - l * l / 4);
    const c = [b[0] + dx / 2 - dy / l * h, b[1] + dy / 2 + dx / l * h], e = [(c[0] - b[0]) / BAR, (c[1] - b[1]) / BAR];
    return { b, c, e, pen: [b[0] + e[0] * u - e[1] * v, b[1] + e[1] * u + e[0] * v] };
  }
  /** On the pin of the swinging bar the pen goes to and fro on a piece of a circle, and crosses nothing. */
  const onPin = () => Math.abs(u - BAR) < 0.01 && Math.abs(v) < 0.01;
  let key = '', found;
  function curve() {
    const k = `${u} ${v}`;
    if (k !== key) { key = k; const p = Array.from({ length: STEPS }, (_, i) => bars(i * 360 / STEPS).pen); found = { p, straight: straight(p), crosses: !onPin() && crosses(p) }; }
    return found;
  }
  /** The straightest half turn: how wide the curve is there, as a part of its length, and where it begins. */
  function straight(p) {
    let best = { off: 9, from: 0 };
    for (let s = 0; s < STEPS; s += 2) {
      const a = p[s], b = p[(s + STEPS / 2) % STEPS], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1) continue;
      let low = 0, high = 0;
      for (let k = 2; k < STEPS / 2; k += 2) { const q = p[(s + k) % STEPS], w = ((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / l; low = Math.min(low, w); high = Math.max(high, w); }
      if ((high - low) / l < best.off) best = { off: (high - low) / l, from: s };
    }
    return best;
  }
  function crosses(all) {
    const p = all.filter((_, i) => i % 2 === 0), n = p.length, side = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, d] = [p[i], p[i + 1], p[j], p[(j + 1) % n]];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
    }
    return false;
  }

  const svg = stage.svg(360, 304, 'Four bars with a pen on the middle one, and the closed curve that the pen draws');
  svg.add('circle', { cx: OX, cy: OY, r: UNIT, class: 'f dashed' });
  svg.add('path', { d: `M${X(0)} ${Y(0)}H${X(GROUND)}`, class: 'f' });
  for (const x of [0, GROUND]) svg.add('path', { d: `M${X(x) - 10} ${OY + 15}L${X(x)} ${OY}L${X(x) + 10} ${OY + 15}Z`, class: 'f area' });
  const plate = svg.add('path', { class: 'a area' }), path = svg.add('path', { class: 'c bold' }), flat = svg.add('path', { class: 'd', style: 'stroke-width:5;stroke-linecap:round' });
  const lines = ['e', 'a', 'f'].map((c) => svg.add('path', { class: c, style: 'stroke-width:7;stroke-linecap:round' })), dots = [0, 1, 2, 3].map(() => svg.add('circle', { r: 4.5, class: 'f dot' }));
  const grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];
  const d = (list, shut = '') => list.map((p, i) => `${i ? 'L' : 'M'}${round(X(p[0]), 1)} ${round(Y(p[1]), 1)}`).join('') + shut;

  function draw() {
    const { b, c, pen } = bars(turn), { p, straight: s } = curve(), even = s.off < 0.012;
    svg.set(plate, { d: d([b, c, pen], 'Z') });
    svg.set(path, { d: d(p, 'Z') });
    svg.show(flat, even);
    if (even) svg.set(flat, { d: d(Array.from({ length: STEPS / 2 + 1 }, (_, i) => p[(s.from + i) % STEPS])) });
    [[[0, 0], b], [b, c], [[GROUND, 0], c]].forEach((l, i) => svg.set(lines[i], { d: d(l) }));
    [[0, 0], [GROUND, 0], b, c].forEach((q, i) => svg.set(dots[i], { cx: X(q[0]), cy: Y(q[1]) }));
    for (const g of grip) svg.set(g, { cx: X(pen[0]), cy: Y(pen[1]) });
  }
  stage.drawn(draw);
  stage.numbers(() => `The [c:curve] ${curve().straight.off < 0.012 ? '[d:is nearly straight] for half a turn' : curve().crosses ? 'crosses itself' : onPin() ? 'is a piece of a circle' : 'is one closed bow'}`);
  const setU = (w) => { u = limit(snap(w, 0.1), -1, 5.4); }, setV = (w) => { v = limit(snap(w, 0.1), -1.6, 1.4); };
  stage.handle({
    at: () => { const { pen } = bars(turn); return [X(pen[0]), Y(pen[1])]; },
    to: (x, y) => { const { b, e } = bars(turn), p = [(x - OX) / UNIT - b[0], (OY - y) / UNIT - b[1]]; setU(p[0] * e[0] + p[1] * e[1]); setV(p[1] * e[0] - p[0] * e[1]); },
    axes: [
      { label: 'Pen along the middle bar', min: -1, max: 5.4, step: 0.1, get: () => u, set: setU, say: (w) => say(w, 1) },
      { label: 'Pen beside the middle bar', min: -1.6, max: 1.4, step: 0.1, get: () => v, set: setV, say: (w) => say(w, 1) },
    ],
  });
  stage.slider({ label: 'Turn the crank', color: 'e', min: 0, max: 360, step: 5, get: () => turn, set: (w) => { turn = w; }, say: (w) => `${w}°` });
  const put = (a, b, t) => () => { u = a; v = b; turn = t ?? turn; stage.update(); };
  return {
    checks: { turn: () => turn >= 230, cross: () => !stage.held && curve().crosses, straight: () => !stage.held && curve().straight.off < 0.012 },
    solve: { turn: put(1.5, 1, 260), cross: put(0.5, -1.4), straight: put(5, 0) },
  };
});
