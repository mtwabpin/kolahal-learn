// The shortest way from you to the river and on to the camp: with the camp mirrored at the bank, it is a straight line.
visual('math-way-by-the-bank', (stage) => {
  const U = 36, X0 = 36, BANK = 190, YOU = [0, 4.5], DEG = 180 / Math.PI; // 1 unit is 10 m
  let camp = [8, 1.5], p = 2, mirror = 0;
  const px = ([x, y]) => [X0 + x * U, BANK - y * U], apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ways = () => [apart(YOU, [p, 0]), apart([p, 0], camp)], all = () => ways()[0] + ways()[1];
  /** Where the line to the mirrored camp crosses the bank. */
  const best = () => YOU[0] + (camp[0] - YOU[0]) * YOU[1] / (YOU[1] + camp[1]);
  const straight = () => Math.abs(p - best()) < 0.001;

  const svg = stage.svg(360, 320, 'You and a camp on one side of a river, and a way that touches the bank');
  svg.add('rect', { x: 4, y: BANK, width: 352, height: 126, class: 'a area plain', style: 'fill-opacity:.16' });
  svg.add('line', { x1: 4, x2: 356, y1: BANK, y2: BANK, class: 'a bold' });
  svg.add('text', { x: 14, y: BANK + 22, class: 'a' }, 'River');
  const level = svg.add('line', { class: 'f dashed' }), image = svg.add('line', { class: 'c bold dashed' }), line = svg.add('line', { class: 'f dashed' });
  const corners = ['d', 'd'].map((c) => svg.add('path', { class: `${c} area` }));
  const go = svg.add('line', { class: 'b heavy' }), on = svg.add('line', { class: 'c heavy' });
  const degrees = [0, 1].map(() => svg.add('text', { class: 'd strong middle' }));
  svg.add('circle', { cx: X0, cy: px(YOU)[1], r: 7, class: 'b dot' });
  svg.add('text', { x: X0 + 14, y: px(YOU)[1] - 4, class: 'b strong' }, 'You');
  const campDot = svg.add('circle', { r: 7, class: 'c dot' });
  const copy = svg.add('circle', { r: 7, class: 'c bold', style: 'fill:var(--card)' }), copyName = svg.add('text', { class: 'c strong end' }, 'Mirrored camp');
  const grips = ['c', 'a'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const campName = svg.add('text', { class: 'c strong middle' }, 'Camp');
  let campHandle; // the camp can be pulled once its image is there
  stage.drawn(() => {
    const A = px(YOU), P = px([p, 0]), B = px(camp), M = px([camp[0], -camp[1]]), put = (e, a, b) => svg.set(e, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
    put(go, A, P);
    put(on, P, B);
    put(image, P, M);
    put(line, A, M);
    put(level, B, M);
    svg.set(copy, { cx: M[0], cy: M[1] });
    svg.set(copyName, M[1] > 280 ? { x: M[0] - 14, y: M[1] + 8 } : { x: limit(M[0] + 46, 120, 350), y: M[1] + 25 });
    for (const e of [image, line, level, copy, copyName]) svg.show(e, mirror === 1);
    svg.set(campName, { x: B[0], y: B[1] - 21 });
    svg.set(campDot, { cx: B[0], cy: B[1] });
    svg.show(grips[0], mirror === 1);
    campHandle?.show(mirror === 1);
    [B, P].forEach((q, i) => svg.set(grips[i].root, { transform: `translate(${q[0]} ${q[1]})` }));
    // The angles between the way and the bank, once they can be compared.
    [[A, -1], [B, 1]].forEach(([q, side], i) => {
      const a = Math.atan2(P[1] - q[1], side * (q[0] - P[0])), show = mirror === 1 && a > 0.15 && a < 1.5, e = (d, r) => [P[0] + side * r * Math.cos(d), P[1] - r * Math.sin(d)], n = (v) => v.map((w) => round(w, 1)).join(' ');
      svg.show(corners[i], show);
      svg.show(degrees[i], show);
      svg.set(corners[i], { d: `M${n(P)}L${n(e(0, 30))}A30 30 0 0 ${side < 0 ? 1 : 0} ${n(e(a, 30))}Z` });
      const [x, y] = e(a / 2, 50);
      svg.set(degrees[i], { x, y: y + 4 }, `${Math.round(a * DEG)}°`);
    });
  });
  stage.numbers(() => `[b:${say(ways()[0] * 10, 1)} m] + [c:${say(ways()[1] * 10, 1)} m] ${is(all() * 10, 1).replace(/^(.) (.*)$/, '$1 **$2 m**')}`);
  // Steps of 1 m. With the image in sight it catches where the way is straight.
  const setP = (v) => { p = limit(Math.round(v * 10) / 10, 0, 8.5); if (mirror && Math.abs(p - best()) < 0.06) p = best(); };
  const setCamp = (x, y) => { camp = [limit(Math.round(x * 2) / 2, 4, 8), limit(Math.round(y * 2) / 2, 1.5, 3)]; };
  campHandle = stage.handle({ at: () => px(camp), to: (x, y) => setCamp((x - X0) / U, (BANK - y) / U),
    axes: [
      { label: 'The camp, along the river', min: 4, max: 8, step: 0.5, get: () => camp[0], set: (v) => setCamp(v, camp[1]), say: (v) => `${v * 10} meters` },
      { label: 'The camp, away from the river', min: 1.5, max: 3, step: 0.5, get: () => camp[1], set: (v) => setCamp(camp[0], v), say: (v) => `${v * 10} meters` },
    ] });  campHandle.show(false);

  stage.handle({ at: () => px([p, 0]), to: (x) => setP((x - X0) / U), way: 'sideways',
    // An arrow key always leaves the place that catches.
    axes: [{ label: 'Where you reach the river', min: 0, max: 8.5, step: 0.1, get: () => p, set: (v) => { const was = p; setP(v); if (p === was) p = v; }, say: () => `${round(all() * 10, 1)} meters in all` }] });
  stage.choice({ label: 'The mirrored camp', options: ['Without a mirror', 'Mirror the camp'], get: () => mirror, set: (i) => { mirror = i; } });
  return {
    checks: { short: () => all() < 10.1 && all() < apart(YOU, [camp[0], -camp[1]]) + 0.1, mirrored: () => mirror === 1 && straight(), moved: () => mirror === 1 && apart(camp, [8, 1.5]) >= 1 && straight() },
    solve: {
      short: () => { p = 5; stage.update(); },
      mirrored: () => { mirror = 1; p = best(); stage.update(); },
      moved: () => { camp = [6, 3]; p = best(); stage.update(); },
    },
    film: { moved: async (film) => { await film.set(0, [6, 3]); await film.set(1, 3.6); await film.wait(0.3); } },
  };
});
