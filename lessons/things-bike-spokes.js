// A wheel with 32 tight spokes, and the weight of a rider on its hub. How hard each spoke pulls is calculated for the whole wheel at once.
visual('things-bike-spokes', (stage) => {
  // Meters and newtons: the radius, how stiff a steel spoke of 2 mm is, and how stiff the rim is against bending and along itself.
  const N = 32, R = 0.3, SPOKE = 2.1e6, BENDS = 150, ALONG = 8e6, MOST = 1200;
  let load = 0, tight = 1000, now;
  const nodes = Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return [Math.sin(a), -Math.cos(a)]; }); // from the lowest spoke round, y up

  /**
   * The wheel as 32 short beams in a ring, each corner held by its spoke, which can only pull. The road presses up at the lowest corner and a little beside it.
   * Gives how far each corner moves, and the pull of each spoke. A spoke that would have to push is taken out, and all is calculated again.
   */
  function wheel(P, T0) {
    const n = 3 * N;
    let slack = [], u, pull;
    for (let round_ = 0; round_ < 12; round_++) {
      const A = Array.from({ length: n }, () => new Float64Array(n + 1));
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, [x1, y1] = nodes[i], [x2, y2] = nodes[j], l = R * Math.hypot(x2 - x1, y2 - y1), c = R * (x2 - x1) / l, s = R * (y2 - y1) / l;
        const a = ALONG / l, b = 12 * BENDS / l ** 3, d = 6 * BENDS / l ** 2, e = 4 * BENDS / l, f = 2 * BENDS / l, at = [3 * i, 3 * i + 1, 3 * i + 2, 3 * j, 3 * j + 1, 3 * j + 2];
        const k = [[a, 0, 0, -a, 0, 0], [0, b, d, 0, -b, d], [0, d, e, 0, -d, f], [-a, 0, 0, a, 0, 0], [0, -b, -d, 0, b, -d], [0, d, f, 0, -d, e]];
        const t = [[c, s, 0, 0, 0, 0], [-s, c, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, c, s, 0], [0, 0, 0, -s, c, 0], [0, 0, 0, 0, 0, 1]];
        for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) for (let m = 0; m < 6; m++) for (let o = 0; o < 6; o++) A[at[p]][at[q]] += t[m][p] * k[m][o] * t[o][q];
      }
      nodes.forEach(([x, y], i) => {
        if (slack.includes(i)) { A[3 * i][n] += T0 * x; A[3 * i + 1][n] += T0 * y; return; }
        const g = T0 / R; // a tight spoke also holds a little against a push to the side
        A[3 * i][3 * i] += SPOKE * x * x + g * y * y;
        A[3 * i + 1][3 * i + 1] += SPOKE * y * y + g * x * x;
        A[3 * i][3 * i + 1] += (SPOKE - g) * x * y;
        A[3 * i + 1][3 * i] += (SPOKE - g) * x * y;
      });
      for (const [i, part] of [[0, 0.5], [1, 0.25], [N - 1, 0.25]]) A[3 * i + 1][n] += P * part;
      for (let c = 0; c < n; c++) for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (f) for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
      u = new Float64Array(n);
      for (let r = n - 1; r >= 0; r--) { let v = A[r][n]; for (let k = r + 1; k < n; k++) v -= A[r][k] * u[k]; u[r] = v / A[r][r]; }
      pull = nodes.map(([x, y], i) => T0 + SPOKE * (u[3 * i] * x + u[3 * i + 1] * y));
      const next = pull.flatMap((t, i) => (t < 0 ? [i] : []));
      if (next.join() === slack.join()) break;
      slack = next;
    }
    pull = pull.map((t) => Math.max(0, t));
    let up = 0, down = 0;
    nodes.forEach(([, y], i) => { const v = pull[i] * y; if (v > 0) up += v; else down -= v; });
    return { u, pull, up, down, slack: slack.length };
  }
  const settle = () => { now = wheel(load, tight); };
  settle();

  const W = 360, H = 326, X = 148, ROAD = 304, RIM = 122, Y = ROAD - RIM - 11, LARGE = 60e3; // units for a meter that the rim gives way: about 150 times as large as life
  const svg = stage.svg(W, H, 'A bicycle wheel from the side, standing on the road, with 32 spokes and a load on its hub');
  svg.add('path', { d: `M4 ${ROAD}H356`, class: 'axis' });
  const tire = svg.add('path', { class: 'f', style: 'stroke-width:11;stroke-opacity:.4' }), rim = svg.add('path', { class: 'f', style: 'stroke-width:4' });
  const spokes = nodes.map(() => svg.add('path', { class: 'd' }));
  const spring = svg.add('path', { class: 'e bold' }), axle = svg.add('circle', { cx: X, r: 8, class: 'f dot' }), hub = svg.add('circle', { cx: X, r: 15, class: 'e halo' }), grip = svg.add('circle', { cx: X, r: 9, class: 'e grip' });
  const loadText = svg.add('text', { class: 'e strong', x: X + 20 });
  const names = [0, 1].map((k) => svg.add('text', { x: 352, class: `${k ? 'c' : 'd'} strong end` })), under = [0, 1].map(() => svg.add('text', { x: 352, class: 'end' }));
  /** A spring stands on the hub, and the finger presses it together. */
  const above = () => 96 - load / MOST * 60, hand = () => Y + sink() - above();
  const bent = (i) => [X + RIM * nodes[i][0] + now.u[3 * i] * LARGE, Y - RIM * nodes[i][1] - now.u[3 * i + 1] * LARGE + sink()];
  /** The road holds the lowest place of the rim, so the hub comes down to it. */
  const sink = () => Math.min(...nodes.map(([, y], i) => RIM * (1 + y) + now.u[3 * i + 1] * LARGE));
  function draw() {
    const pts = nodes.map((_, i) => bent(i)), h = [X, Y + sink()];
    // A smooth ring through the corners.
    const d = pts.map((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], c = pts[(i + 2) % N], q = pts[i], e = (v) => round(v, 1); return `${i ? '' : `M${e(q[0])} ${e(q[1])}`}C${e(q[0] + (b[0] - a[0]) / 6)} ${e(q[1] + (b[1] - a[1]) / 6)} ${e(b[0] - (c[0] - q[0]) / 6)} ${e(b[1] - (c[1] - q[1]) / 6)} ${e(b[0])} ${e(b[1])}`; }).join('');
    svg.set(rim, { d: `${d}Z` });
    svg.set(tire, { d: `${d}Z`, transform: `translate(${X} ${Y + sink()}) scale(1.05) translate(${-X} ${-Y - sink()})` });
    now.pull.forEach((t, i) => {
      const less = t < tight * 0.9, [x, y] = pts[i], mx = (x + h[0]) / 2, my = (y + h[1]) / 2, nx = -(y - h[1]) / RIM, ny = (x - h[0]) / RIM, s = t < 1 ? (i % 2 ? 7 : -7) : 0;
      svg.set(spokes[i], { d: `M${h[0]} ${round(h[1], 1)}Q${round(mx + nx * s, 1)} ${round(my + ny * s, 1)} ${round(x, 1)} ${round(y, 1)}`, class: t < 1 ? 'c dashed' : less ? 'c' : 'd', style: `stroke-width:${round(t < 1 ? 1.3 : 0.7 + t / 290, 2)}` });
    });
    const top = hand(), coils = 9, high = above() - 18;
    for (const e of [hub, grip]) svg.set(e, { cy: round(top, 1) });
    svg.set(axle, { cy: round(h[1], 1) });
    svg.set(spring, { d: `M${X} ${round(top + 9, 1)}${Array.from({ length: coils }, (_, k) => `L${X + (k % 2 ? 9 : -9)} ${round(top + 10 + high * (k + 0.5) / coils, 1)}`).join('')}L${X} ${round(h[1] - 8, 1)}` });
    svg.set(loadText, { y: round(top + 5, 1) }, load ? `${say(load)} N` : 'push');
    svg.set(names[0], { y: 26 }, `top: ${say(now.pull[N / 2], 0)} N`);
    svg.set(under[0], { y: 44 }, 'pulls the hub up');
    svg.set(names[1], { y: ROAD - 30 }, now.pull[0] < 1 ? 'slack' : `${say(now.pull[0], 0)} N`);
    svg.set(under[1], { y: ROAD - 12 }, 'lowest spoke');
  }
  stage.drawn(draw);
  stage.numbers(() => `Pull [d:up]: ${say(now.up, 0)} N | Pull [c:down]: ${say(now.up - load, 0)} N | More up than down: **${say(load)} N**`);
  const setLoad = (v) => { const next = limit(snap(v, 50), 0, MOST); if (next !== load) { load = next; settle(); } };
  stage.handle({ at: () => [X, hand()], way: 'upright', to: (_, y) => setLoad((y - Y + 96) / 60 * MOST), axes: [{ label: 'The load on the hub', min: 0, max: MOST, step: 50, get: () => load, set: setLoad, say: (v) => `${say(v)} newtons` }] });
  stage.slider({ label: 'Pull of each spoke without a load', color: 'd', min: 200, max: 1200, step: 100, get: () => tight, set: (v) => { tight = v; settle(); }, say: (v) => `${v} N` });
  const go = (p, t) => () => { [load, tight] = [p, t]; settle(); stage.update(); };
  return {
    checks: {
      sits: () => !stage.held && tight === 1000 && load >= 550 && load <= 700,
      slack: () => !stage.held && load >= 600 && now.slack > 0,
      holds: () => load === MOST && !now.slack && tight === 500,
    },
    solve: { sits: go(600, 1000), slack: go(700, 200), holds: go(MOST, 500) },
  };
});
