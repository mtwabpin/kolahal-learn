// A rod of steel in a testing machine. A finger pulls at it and lets go, and the curve of stress against strain is drawn on the way.
visual('engineering-strength-steel-pull', (stage) => {
  // A usual structural steel, rounded: stiffness in MPa for each percent, yield and tensile strength in MPa, strain at the end in percent.
  const E = 2100, YIELD = 235, TOP = 360, FLAT = 2, NECK = 18, BREAK = 26;
  /** The stress at which it gives way for good, once it has been stretched to [e] percent. */
  const flow = (e) => (e <= FLAT ? YIELD : e <= NECK ? TOP - (TOP - YIELD) * (1 - (e - FLAT) / (NECK - FLAT)) ** 2.2 : TOP - 80 * ((e - NECK) / (BREAK - NECK)) ** 1.6);
  // Strain as a place from 0 to 1: the first 0.4% take nearly half of the axis, or nothing of them could be seen.
  const KNOTS = [[0, 0], [0.4, 0.46], [1, 0.54], [BREAK, 1]];
  const map = (v, i, k) => { const at = KNOTS.findIndex((p, n) => n && v <= p[i] + 1e-9), n = at < 0 ? 3 : at, [a, b] = [KNOTS[n - 1], KNOTS[n]]; return a[k] + (v - a[i]) / (b[i] - a[i]) * (b[k] - a[k]); };
  const toPlace = (e) => map(e, 0, 1), toStrain = (u) => map(u, 1, 0);
  let strain, stays, stress, broken, free, most, path, drawn = false;
  function fresh() { [strain, stays, stress, broken, free, most, path] = [0, 0, 0, false, true, 0, [[0, 0]]]; }
  /** One small step of the strain: springy up to the stress where it gives way, and what goes beyond stays. */
  function step(e) {
    strain = Math.max(e, stays);
    stress = E * (strain - stays);
    if (stress > flow(strain)) { stress = flow(strain); stays = strain - stress / E; }
    most = Math.max(most, strain);
    path.push([toPlace(strain), stress]);
  }
  /** Goes to a place on the axis in small steps, so that the curve is right however far a finger jumps. */
  function go(u) {
    if (broken) return;
    free = false;
    const from = toPlace(strain), to = limit(u, toPlace(stays), 1), n = Math.max(1, Math.ceil(Math.abs(to - from) / 0.004));
    for (let k = 1; k <= n && !broken; k++) { step(toStrain(from + (to - from) * k / n)); if (strain >= BREAK - 1e-6) { broken = true; stress = 0; path.push([1, 0]); } }
    if (path.length > 900) path = path.filter((_, i) => i % 2 === 0 || i > 800);
  }
  fresh();
  go(toPlace(0.05)); // a little pulled at the start, so that the curve has begun
  function release() {
    drawn = false;
    if (broken || free) return;
    if (stage.calm) { go(toPlace(stays)); free = true; } else back.go();
  }

  const W = 360, H = 316, LEFT = 40, REST = 190, Y = 50, svg = stage.svg(W, H, 'A steel rod that is pulled, and below it the curve of its stress against its strain');
  svg.add('path', { d: 'M8 24H30V42H44V58H30V76H8Z', class: 'f area' });
  const rods = [0, 1].map(() => svg.add('path', { class: 'f area bold' })), jaw = svg.add('path', { class: 'f area' }), pull = svg.arrow('a heavy');
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  const plot = stage.plot({ svg, x: [0, 1.03], y: [0, 400], box: [44, 112, 348, 284], xStep: 1, yStep: 100, numbers: false });
  svg.add('text', { x: 44, y: 104 }, 'stress in MPa');
  svg.add('text', { x: 348, y: 104, class: 'end' }, 'against strain');
  for (const v of [100, 200, 300, 400]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [0.1, 0.2, 0.3, 0.4, 10, 20]) { const x = plot.X(toPlace(v)); svg.add('path', { d: `M${x} 284v5`, class: 'axis' }); svg.add('text', { x, y: 302, class: 'middle' }, `${v}${v > 0.3 ? '%' : ''}`); }
  // The axis is broken here: from now on the same width is much more strain.
  const cut = plot.X(0.5);
  svg.add('path', { d: `M${cut - 4} 284h8`, style: 'stroke:var(--card);stroke-width:4' });
  svg.add('path', { d: `M${cut - 7} 291l6 -14M${cut + 1} 291l6 -14`, class: 'f' });
  const trace = plot.points([[0, 0]], 'b bold'), dot = plot.inside.add('circle', { r: 5, class: 'b dot' }), left = plot.inside.add('path', { class: 'c heavy' });

  // The names of the two heights, once they have been reached.
  const yields = plot.over.add('text', { x: plot.X(0.2), y: plot.Y(YIELD) - 8, class: 'b' }, 'yields'), best = plot.over.add('text', { x: plot.X(toPlace(NECK)), y: plot.Y(TOP) - 9, class: 'b middle' }, 'most it bears');
  const end = () => REST + 104 * toPlace(strain);
  function draw() {
    if (drawn && !stage.held) release();
    const x = end(), half = 11 - Math.min(strain, 20) * 0.1, neck = limit((strain - NECK) / (BREAK - NECK), 0, 1) * 5.5, mid = LEFT + (x - LEFT) * 0.55;
    const side = (s, from, to) => Array.from({ length: 21 }, (_, k) => { const q = from + (to - from) * k / 20; return `${round(q, 1)} ${round(Y + s * (half - neck * Math.exp(-(((q - mid) / 15) ** 2))), 1)}`; });
    const shape = (from, to) => `M${side(-1, from, to).join('L')}L${side(1, to, from).join('L')}Z`;
    svg.set(rods[0], { d: shape(44, broken ? mid : x) });
    svg.show(rods[1], broken);
    if (broken) svg.set(rods[1], { d: shape(mid, x), transform: 'translate(9 0)' });
    const j = x + (broken ? 9 : 0);
    svg.set(jaw, { d: `M${j} ${Y - 8}H${j + 12}V${Y - 24}H${j + 26}V${Y + 24}H${j + 12}V${Y + 8}H${j}Z` });
    const l = 14 + stress * 0.06;
    if (stress > 2) pull.to(j + 36, Y - 14, j + 36 + l, Y - 14, 12); else pull.show(false);
    for (const e of grip) svg.set(e, { cx: j + 19, cy: Y });
    trace.redo(path);
    svg.set(dot, { cx: plot.X(toPlace(strain)), cy: plot.Y(stress) });
    svg.show(yields, stays > 0.02);
    svg.show(best, most > NECK);
    // What stays when it is let go.
    svg.show(left, free && stays > 0.001);
    svg.set(left, { d: `M${plot.X(0)} 283H${plot.X(toPlace(stays))}` });
  }
  const back = stage.motion((s) => {
    const to = toPlace(stays), from = toPlace(strain);
    go(Math.max(to, from - 1.2 * s));
    if (from - 1.2 * s <= to) { free = true; back.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  const percent = (e) => `${say(e, e < 1 ? 2 : 1)}%`;
  stage.numbers(() => (broken ? 'Broken | tensile strength ≈ 360 MPa' : free && most ? `Let go | ${stays > 0.001 ? `[c:${percent(stays)} longer]` : '[d:as long as before]'}` : `[b:Stress] ${say(stress, 0)} MPa | strain ${percent(strain)}`));
  stage.handle({
    at: () => [end() + (broken ? 28 : 19), Y], way: 'sideways', to: (x) => { back.rest(); drawn = true; go((x - 19 - REST) / 104); },
    axes: [{ label: 'How far the rod is pulled', min: 0, max: 1, step: 0.01, get: () => toPlace(strain), set: (u) => { back.rest(); go(u); }, say: (u) => `${percent(toStrain(u))} strain` }],
  });
  stage.buttons([['Let go', release], ['New rod', () => { back.rest(); fresh(); }]]);
  const done = () => free && most > 0, solve = (e) => () => { back.rest(); if (broken) fresh(); go(toPlace(e)); if (e < 1) { go(toPlace(stays)); free = true; } stage.update(); };
  const show = (e) => async (film) => { await film.set(0, toPlace(e)); await film.press('Let go', 0.5); };
  return {
    checks: { springs: () => done() && most > 0.08 && stays < 1e-6, stays: () => done() && stays > 0.05, breaks: () => broken },
    solve: { springs: solve(0.09), stays: solve(0.3), breaks: solve(BREAK) },
    film: { springs: show(0.09), stays: show(0.3), breaks: async (film) => { await film.set(0, 1); } },
  };
});
