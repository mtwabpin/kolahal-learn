// sin(α + β) as a height made of two pieces: one below the second triangle, and one beside it.
visual('math-trig-angle-sum', (stage) => {
  const W = 360, H = 304, X = 74, Y = 284, R = 236, BAR = 40;
  let alpha = 35, beta = 25;
  const rad = (d) => d * Math.PI / 180, sin = (d) => Math.sin(rad(d)), cos = (d) => Math.cos(rad(d));
  const lower = () => sin(alpha) * cos(beta), upper = () => cos(alpha) * sin(beta);
  const setAlpha = (v) => { alpha = limit(Math.round(v), 10, 90 - beta); };
  const setBeta = (v) => { beta = limit(Math.round(v), 14, Math.min(76, 90 - alpha)); };
  // Q is the foot of the second triangle, on the arm of α. P is its tip, at the distance 1.
  const Q = () => [X + R * cos(beta) * cos(alpha), Y - R * lower()], P = () => [X + R * cos(alpha + beta), Y - R * sin(alpha + beta)];

  const svg = stage.svg(W, H, 'Two right triangles on each other, with the angles alpha and beta, and the height of the tip in two pieces');
  svg.add('path', { d: `M${X + R} ${Y}A${R} ${R} 0 0 0 ${X} ${Y - R}`, class: 'grid' });
  svg.add('line', { x1: BAR - 8, x2: 352, y1: Y, y2: Y, class: 'axis' });
  const first = svg.add('path', { class: 'c area plain' }), second = svg.add('path', { class: 'e area plain' });
  const guides = [0, 1].map(() => svg.add('line', { x1: BAR, class: 'f dashed' }));
  const arms = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const squares = svg.add('path', { class: 'f' });
  const parts = ['c', 'a'].map((c) => ({ on: svg.add('line', { class: `${c} heavy` }), bar: svg.add('rect', { x: BAR - 5, width: 10, class: `${c} area` }), text: svg.add('text', { x: BAR - 10, class: `${c} strong end` }) }));
  const bows = [['d', 'α', 40], ['b', 'β', 54]].map(([c, name, r]) => ({ r, arc: svg.add('path', { class: `${c} bold` }), text: svg.add('text', { class: `${c} strong middle` }, name) }));
  const words = ['1', 'cos β', 'sin β'].map((t) => svg.add('text', { class: 'strong middle' }, t));
  const dots = ['d', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  function draw() {
    const q = Q(), p = P(), sum = alpha + beta;
    svg.set(first, { d: `M${X} ${Y}L${q.join(' ')}V${Y}Z` });
    svg.set(second, { d: `M${X} ${Y}L${q.join(' ')}L${p.join(' ')}Z` });
    svg.set(arms, { d: `M${X} ${Y}L${q.join(' ')}L${p.join(' ')}Z` });
    [q, p].forEach((at, i) => svg.set(guides[i], { x2: at[0], y1: at[1], y2: at[1] }));
    // The right angles: at the foot on the ground, and at Q, between the arm of α and the way to P.
    const u = [-cos(alpha), sin(alpha)], v = [-sin(alpha), -cos(alpha)], k = 11;
    svg.set(squares, { d: `M${q[0] - k} ${Y}v${-k}h${k}M${q[0] + u[0] * k} ${q[1] + u[1] * k}l${v[0] * k} ${v[1] * k}l${-u[0] * k} ${-u[1] * k}` });
    [[q[0], Y, q[1], lower()], [p[0], q[1], p[1], upper()]].forEach(([x, from, to, value], i) => {
      svg.set(parts[i].on, { x1: x, x2: x, y1: from, y2: to });
      svg.set(parts[i].bar, { y: to, height: from - to });
      svg.set(parts[i].text, { y: (from + to) / 2 + 5 }, say(value));
      svg.show(parts[i].text, from - to > 18);
    });
    [[0, alpha], [alpha, sum]].forEach(([from, to], i) => {
      const { r, arc, text } = bows[i], mid = (from + to) / 2;
      svg.set(arc, { d: `M${X + r * cos(from)} ${Y - r * sin(from)}A${r} ${r} 0 0 0 ${X + r * cos(to)} ${Y - r * sin(to)}` });
      svg.set(text, { x: X + (r + 14) * cos(mid), y: Y - (r + 14) * sin(mid) + 5 });
    });
    const beside = (a, b, t, way) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: a[0] + (b[0] - a[0]) * t + way * (b[1] - a[1]) / l * 20, y: a[1] + (b[1] - a[1]) * t - way * (b[0] - a[0]) / l * 14 + 5 }; };
    svg.set(words[0], beside([X, Y], p, 0.6, 1));
    svg.set(words[1], beside([X, Y], q, 0.62, -1));
    svg.show(words[1], cos(beta) * R > 130); // no room beside α on a short arm
    svg.set(words[2], beside(q, p, 0.5, -1.2));
    [q, p].forEach((at, i) => dots[i].forEach((c) => svg.set(c, { cx: at[0], cy: at[1] })));
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:α = ${alpha}°] | [b:β = ${beta}°] | sin ${alpha + beta}° ${exact(lower()) && exact(upper()) ? '=' : '≈'} [c:${say(lower())}] + [a:${say(upper())}] ${is(sin(alpha + beta))}`);
  const angleAt = (x, y) => Math.atan2(Y - y, x - X) * 180 / Math.PI;
  stage.handle({ at: Q, to: (x, y) => setAlpha(angleAt(x, y)), axes: [{ label: 'The angle alpha', min: 10, max: 76, step: 1, get: () => alpha, set: setAlpha, say: (v) => `${v}°` }] });
  stage.handle({ at: P, to: (x, y) => setBeta(angleAt(x, y) - alpha), axes: [{ label: 'The angle beta', min: 14, max: 76, step: 1, get: () => beta, set: setBeta, say: (v) => `${v}°` }] });
  const set = (a, b) => () => { [alpha, beta] = [a, b]; stage.update(); };
  return {
    checks: { thirty: () => alpha === 30 && beta === 30, ninety: () => alpha + beta === 90 && alpha !== beta, twice: () => alpha === 45 && beta === 45 },
    solve: { thirty: set(30, 30), ninety: set(60, 30), twice: set(45, 45) },
  };
});
