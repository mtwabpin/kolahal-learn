// Is the coin fair? A result of 20 tosses is set, and under it lie the results of 400 fair coins. Those as far from 10 as yours,
// to either side, light up: their share is about the p-value, which is worked out exactly.
visual('math-sample-fair-coins', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 318, N = 20, COINS = 400, X = (k) => 20 + 16 * k, FLOOR = 268, PULL = 82;
  let heads = 12, start = 3, results;
  function toss() {
    const random = draws(start);
    results = Array(N + 1).fill(0);
    for (let c = 0; c < COINS; c++) { let k = 0; for (let i = 0; i < N; i++) if (random() < 0.5) k++; results[k]++; }
  }
  toss();
  const chance = Array.from({ length: N + 1 }, (_, k) => { let ways = 1; for (let i = 1; i <= k; i++) ways = ways * (N - k + i) / i; return ways / 2 ** N; });
  const far = (k) => Math.abs(k - N / 2) >= Math.abs(heads - N / 2);
  const p = () => chance.reduce((s, v, k) => s + (far(k) ? v : 0), 0), found = () => results.reduce((s, v, k) => s + (far(k) ? v : 0), 0);

  const svg = stage.svg(W, H, 'A row of 20 coins, some heads and some tails, and below it how many heads each of 400 fair coins had');
  const coins = Array.from({ length: N }, (_, i) => svg.add('circle', { cx: 28 + 16 * i, cy: 38, r: 7 }));
  const names = ['heads', 'tails'].map((t, i) => svg.add('text', { y: 18, class: i ? '' : 'b strong' }, t));
  const sides = [0, 1].map(() => svg.add('line', { y2: FLOOR, class: 'c dashed' }));
  svg.add('line', { x1: 8, x2: 352, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (let k = 0; k <= N; k += 5) svg.add('text', { x: X(k), y: FLOOR + 19, class: 'middle' }, k);
  svg.add('text', { x: W / 2, y: H - 8, class: 'middle' }, 'heads in 20 tosses, for each of 400 fair coins');
  const dots = svg.group();
  const stem = svg.add('line', { y1: 26, y2: PULL, class: 'b bold' }), halo = svg.add('circle', { cy: PULL, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: PULL, r: 8, class: 'b grip' });

  function draw() {
    coins.forEach((c, i) => svg.set(c, { class: i < heads ? 'b solid' : 'f' }));
    svg.set(names[0], { x: 14 });
    svg.set(names[1], { x: 346, class: 'end' });
    svg.show(names[0], heads > 0);
    svg.show(names[1], heads < N);
    [heads, N - heads].forEach((k, i) => svg.set(sides[i], { x1: X(k), x2: X(k), y1: i ? 120 : PULL + 14 }));
    for (const e of [halo, grip]) svg.set(e, { cx: X(heads) });
    svg.set(stem, { x1: X(heads), x2: X(heads) });
    dots.clear();
    // One path for each number of heads, three dots side by side.
    results.forEach((n, k) => {
      if (n) dots.add('path', { d: Array.from({ length: n }, (_, i) => `M${X(k) + (i % 3 - 1) * 5} ${FLOOR - 5 - Math.floor(i / 3) * 5.4}h0`).join(''), class: far(k) ? 'c' : 'f', style: `stroke-width:4.2${far(k) ? '' : ';stroke-opacity:.55'}` });
    });
  }
  stage.drawn(draw);
  const words = () => { const v = p(); return v > 0.9999 ? '= 1' : v < 0.0001 ? '< 0.0001' : `≈ ${say(v, v < 0.01 ? 4 : 3)}`; };
  stage.numbers(() => `[b:${heads} heads] of ${N} | [c:p ${words()}] | as far off: [c:${found()}] of ${COINS}`);
  const set = (v) => { heads = limit(Math.round(v), 0, N); };
  stage.handle({ at: () => [X(heads), PULL], way: 'sideways', to: (x) => set((x - 20) / 16), axes: [{ label: 'Heads of your coin', min: 0, max: N, step: 1, get: () => heads, set }] });
  stage.buttons([['Toss 400 other fair coins', () => { start++; toss(); }]]);
  const go = (k) => () => { heads = k; stage.update(); };
  return {
    checks: { rare: () => heads === 15, twin: () => heads === 5, none: () => found() === 0 },
    solve: { rare: go(15), twin: go(5), none: () => { heads = 15; while (found() && heads < N) heads++; stage.update(); } },
  };
});
