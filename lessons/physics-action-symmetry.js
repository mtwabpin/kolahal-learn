// A ball rolls in a land whose shape a slider changes, from a straight gutter to a round bowl. Below are three quantities over time: the one that belongs to a symmetry of the land is a level line.
visual('physics-action-symmetry', (stage) => {
  const W = 360, H = 316, K = 100, CX = 180, CY = 88, TOP = 8, LOW = 168, OM = 1.6, TIME = 6, FROM = [-1.2, 0.4], ARROW = 44, FAST = 1, N = 150;
  let round_ = 0, v = [0, 0.5], clock = TIME * 0.3;
  // ---- The numbers: 1 kg, and the energy of its place is ½ OM² (round · x² + y²) ----
  const way = (w, a, b) => (t) => (w < 1e-6 ? [a + b * t, b] : [a * Math.cos(w * t) + b / w * Math.sin(w * t), -a * w * Math.sin(w * t) + b * Math.cos(w * t)]);
  const ball = () => { const x = way(OM * Math.sqrt(round_), FROM[0], v[0]), y = way(OM, FROM[1], v[1]); return (t) => { const [a, p] = x(t), [b, q] = y(t); return { x: a, y: b, along: p, turn: a * q - b * p, energy: (p * p + q * q) / 2 + OM * OM * (round_ * a * a + b * b) / 2 }; }; };
  const all = () => { const f = ball(); return Array.from({ length: N + 1 }, (_, k) => f(TIME * k / N)); };
  const stays = (key) => { const l = all().map((s) => s[key]); return Math.max(...l) - Math.min(...l) < 1e-6; };
  const both = () => { const l = all().map((s) => s.turn); return Math.max(...l) > 0.05 && Math.min(...l) < -0.05; };

  const svg = stage.svg(W, H, 'A land seen from above with lines of equal height and the track of a ball, and below it momentum, angular momentum and energy over time');
  svg.add('clipPath', { id: 'action-land' }).append(svg.add('rect', { x: 8, y: TOP, width: 344, height: LOW - TOP, rx: 12 }));
  const land = svg.group({ 'clip-path': 'url(#action-land)' });
  land.add('rect', { x: 8, y: TOP, width: 344, height: LOW - TOP, class: 'b area plain', style: 'fill-opacity:.28' });
  const rings = Array.from({ length: 8 }, () => land.add('ellipse', { cx: CX, cy: CY, style: 'fill:var(--card);fill-opacity:.24;stroke:var(--muted);stroke-width:1;stroke-opacity:.6' }));
  const middle = land.add('path', { class: 'f', d: `M${CX - 4} ${CY}h8M${CX} ${CY - 4}v8` }), track = land.add('path', { class: 'a bold' });
  void middle;
  const runner = land.add('circle', { r: 7, class: 'a dot' }), arrow = svg.arrow('c heavy'), halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const LX = 142, RX = 350, rows = [['along', 'a', 'momentum →', 2.4], ['turn', 'e', 'angular mom. ↺', 1.8], ['energy', 'd', 'energy', 3]].map(([key, color, words, most], i) => {
    const y = 198 + i * 46;
    svg.add('path', { class: 'grid', d: `M${LX} ${y}H${RX}M${LX} ${y - 18}V${y + 18}` });
    svg.add('text', { x: 8, y: y - 2, class: color }, words);
    return { key, color, most, y, note: svg.add('text', { x: 8, y: y + 15 }), line: svg.add('path', { class: color }), dot: svg.add('circle', { r: 4.5, class: `${color} dot` }) };
  });
  const start = [CX + FROM[0] * K, CY - FROM[1] * K], tip = () => [start[0] + v[0] * ARROW, start[1] - v[1] * ARROW];
  stage.drawn(() => {
    rings.forEach((e, i) => { const c = (8 - i) * 0.1; svg.set(e, { rx: Math.min(4000, c * K / Math.sqrt(Math.max(round_, 1e-4))), ry: c * K }); });
    const list = all(), f = ball(), s = f(clock), at = (q) => `${(CX + q.x * K).toFixed(1)} ${(CY - q.y * K).toFixed(1)}`;
    svg.set(track, { d: `M${list.map(at).join('L')}` });
    svg.set(runner, { cx: CX + s.x * K, cy: CY - s.y * K });
    const [x, y] = tip();
    arrow.to(...start, x, y, 10);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    for (const r of rows) {
      const Y = (q) => r.y - limit(q / r.most, -1.1, 1.1) * 18, still = stays(r.key);
      svg.set(r.line, { class: `${r.color} ${still ? 'heavy' : ''}`, d: `M${list.map((q, k) => `${(LX + k / N * (RX - LX)).toFixed(1)} ${Y(q[r.key]).toFixed(1)}`).join('L')}` });
      svg.set(r.note, {}, still ? 'stays' : 'changes');
      svg.set(r.dot, { cx: LX + clock / TIME * (RX - LX), cy: Y(s[r.key]) });
    }
  });
  const put = (a, b) => { const l = Math.hypot(a, b), k = l > FAST ? FAST / l : 1; v = [a * k, b * k].map((n) => round(Math.round(n * 20) / 20, 2)); if (Math.hypot(...v) < 0.35) { const m = Math.hypot(...v); v = m ? v.map((n) => round(n / m * 0.35, 2)) : [0, 0.35]; } };
  stage.numbers(() => `${round_ === 0 ? 'A straight gutter' : round_ === 1 ? 'A round bowl' : 'A long bowl'} | [c:throw] ${say(Math.hypot(...v), 1)} m/s`);
  stage.handle({ at: tip, to: (x, y) => put((x - start[0]) / ARROW, (start[1] - y) / ARROW), axes: [
    { label: 'Throw to the right, in meters per second', min: -1, max: 1, step: 0.05, get: () => v[0], set: (x) => put(x, v[1]) }, { label: 'Throw upward on the map, in meters per second', min: -1, max: 1, step: 0.05, get: () => v[1], set: (y) => put(v[0], y) }] });
  stage.slider({ label: 'Gutter to round bowl', color: 'b', min: 0, max: 1, step: 0.05, get: () => round_, set: (x) => { round_ = x; }, say: (x) => (x === 0 ? 'gutter' : x === 1 ? 'round' : say(x, 2)) });
  stage.motion((s) => { clock = (clock + s) % TIME; stage.draw(); });
  const go = (r, a, b) => () => { round_ = r; if (a !== undefined) put(a, b); stage.update(); };
  return {
    checks: { gutter: () => !stage.held && round_ === 0 && v[0] >= 0.25, round: () => !stage.held && round_ === 1, neither: () => !stage.held && round_ > 0 && round_ < 1 && both() },
    solve: { gutter: go(0, 0.45, 0.5), round: go(1), neither: go(0.5) },
  };
});
