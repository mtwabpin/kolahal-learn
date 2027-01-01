// A ring as large as a disc: a stroke of fixed length touches the inner circle and is led around it. It sweeps the ring. The same strokes, all moved to
// start at one point, fill a disc. Both areas are the same at every moment, however large the hole is.
visual('math-picture-tangent', (stage) => {
  const W = 360, H = 226, U = 10, LONG = 6, LEFT = [106, 113], RIGHT = [290, 113], STEP = 5 * Math.PI / 180;
  let hole = 5, turn = 50 / 180 * Math.PI, hold = null; // the radius of the inner circle, and how far the stroke has gone
  const rim = () => Math.hypot(hole, LONG), full = () => turn === TAU;
  // The stroke after a turn of w: it touches the circle at the angle w, and points ahead.
  const touch = (w) => [LEFT[0] + hole * U * Math.sin(w), LEFT[1] - hole * U * Math.cos(w)], ahead = (w) => [LONG * U * Math.cos(w), LONG * U * Math.sin(w)];
  const tip = (w = turn) => { const [x, y] = touch(w), [u, v] = ahead(w); return [x + u, y + v]; }, tip2 = (w) => { const [u, v] = ahead(w); return [RIGHT[0] + u, RIGHT[1] + v]; };
  const angle = (x, y) => Math.atan2(x - LEFT[0], LEFT[1] - y);
  const setTurn = (v) => { turn = v > TAU - 0.07 ? TAU : Math.max(v, 0); };
  function pull(x, y) {
    if (Math.hypot(x - LEFT[0], y - LEFT[1]) < 8) return;
    const now = angle(x, y);
    if (!hold) { const [tx, ty] = tip(); hold = { at: angle(tx, ty), sum: turn }; }
    let step = now - hold.at;
    step -= Math.round(step / TAU) * TAU;
    hold = { at: now, sum: limit(hold.sum + step, -0.6, TAU + 0.6) };
    setTurn(hold.sum);
  }
  const svg = stage.svg(W, H, 'A stroke led around a circle sweeps a ring, and the same strokes from one point fill a disc');
  const swept = [svg.add('path', { class: 'a area plain' }), svg.add('path', { class: 'a area plain' })], strokes = svg.group();
  const outer = svg.add('circle', { cx: LEFT[0], cy: LEFT[1], class: 'f dashed' }), inner = svg.add('circle', { cx: LEFT[0], cy: LEFT[1], class: 'bold', style: 'stroke:var(--text)' });
  svg.add('circle', { cx: RIGHT[0], cy: RIGHT[1], r: LONG * U, class: 'f dashed' });
  const spoke = svg.add('line', { x1: LEFT[0], y1: LEFT[1], class: 'f dashed' }), now = [0, 1].map(() => svg.add('line', { class: 'a heavy', 'stroke-linecap': 'round' }));
  const dots = [svg.add('circle', { r: 5, class: 'dot' }), svg.add('circle', { cx: RIGHT[0], cy: RIGHT[1], r: 5, class: 'dot' })];
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const t = (q) => q.map((v) => round(v, 2)).join(' ');
  stage.drawn(() => {
    if (!stage.held) hold = null;
    const r = hole * U, R = rim() * U, list = [];
    for (let w = 0; w < turn - 1e-9; w += STEP) list.push(w);
    strokes.clear();
    for (const w of list) {
      const [x1, y1] = touch(w), [x2, y2] = tip(w), [u, v] = tip2(w);
      strokes.add('line', { x1, y1, x2, y2, class: 'a', 'stroke-opacity': 0.75, style: 'stroke-width:1' });
      strokes.add('line', { x1: RIGHT[0], y1: RIGHT[1], x2: u, y2: v, class: 'a', 'stroke-opacity': 0.75, style: 'stroke-width:1' });
    }
    // Out along the first stroke, along the outer circle, back along the last one, and home along the inner circle.
    const big = turn > Math.PI ? 1 : 0, back = r > 0.01 ? `A${r} ${r} 0 ${big} 0 ${t(touch(0))}` : '';
    svg.set(swept[0], { d: full() ? `M${LEFT[0] - R} ${LEFT[1]}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0${r > 0.01 ? `M${LEFT[0] - r} ${LEFT[1]}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0` : ''}Z` : `M${t(touch(0))}L${t(tip(0))}A${round(R, 2)} ${round(R, 2)} 0 ${big} 1 ${t(tip())}L${t(touch(turn))}${back}Z`, 'fill-rule': 'evenodd' });
    const L = LONG * U;
    svg.set(swept[1], { d: full() ? `M${RIGHT[0] - L} ${RIGHT[1]}a${L} ${L} 0 1 0 ${2 * L} 0a${L} ${L} 0 1 0 ${-2 * L} 0Z` : `M${t(RIGHT)}L${t(tip2(0))}A${L} ${L} 0 ${big} 1 ${t(tip2(turn))}Z` });
    svg.set(outer, { r: R });
    svg.set(inner, { r });
    const [x1, y1] = touch(turn), [x2, y2] = tip(), [u, v] = tip2(turn);
    svg.set(spoke, { x2: x1, y2: y1 });
    svg.set(now[0], { x1, y1, x2, y2 });
    svg.set(now[1], { x1: RIGHT[0], y1: RIGHT[1], x2: u, y2: v });
    svg.set(dots[0], { cx: x1, cy: y1 });
    svg.set(grip.root, { transform: `translate(${t([x2, y2])})` });
  });
  // Each of the two areas is worked out on its own.
  const ring = () => turn / 2 * (rim() ** 2 - hole ** 2), disc = () => turn / TAU * Math.PI * LONG ** 2;
  stage.numbers(() => `ring so far: [a:${ring().toFixed(1)}] | disc so far: [a:${disc().toFixed(1)}] | outer radius ${is(rim(), 1)}`);
  stage.handle({ at: () => tip(), to: pull, axes: [{ label: 'The stroke, around the circle', min: 0, max: 360, step: 10, get: () => round(turn / TAU * 360, 1), set: (v) => setTurn(v / 360 * TAU), say: (v) => `${round(v, 0)}°` }] });
  stage.slider({ label: 'Radius of the hole', min: 0, max: 8, step: 0.5, get: () => hole, set: (v) => { hole = v; } });
  return {
    checks: { around: () => !stage.held && full(), disc: () => full() && hole === 0, ten: () => full() && hole === 8 },
    solve: { around: () => { turn = TAU; stage.update(); }, disc: () => { turn = TAU; hole = 0; stage.update(); }, ten: () => { turn = TAU; hole = 8; stage.update(); } },
  };
});
