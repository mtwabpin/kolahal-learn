// An interval for the truth: 1500 worlds, each a cap with a true share of its own and 20 throws with it. A finger pulls a slit over them. Upright it keeps
// the worlds in which one's own result came out, and the interval holds 95% of their true shares. Level, it fixes the truth, and the results scatter.
// In the column of one's own result a mark stays for each truth that was tried: full where this result is usual. The full ones are the confidence interval.
visual('statistics-evidence-slit', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const N = 20, WORLDS = 1500, STARTS = [[1, 1], [10, 10]], LEFT = 44, RIGHT = 322, TOP = 10, FLOOR = 262, EACH = (RIGHT - LEFT) / (N + 1), HIGH = 0.025, GRID = 2000;
  let mode = 0, start = 0, hits = 8, truth = 0.5;
  const tried = new Set(); // the truths the level slit was at, in percent
  /** A share from the belief at the start: the value in the middle when a + b − 1 even random numbers stand in a row, which is a beta(a, b). */
  const sets = STARTS.map(([a, b], s) => {
    const random = draws(31 + s);
    return Array.from({ length: WORLDS }, () => {
      const p = Array.from({ length: a + b - 1 }, random).sort((v, w) => v - w)[a - 1];
      let k = 0;
      for (let i = 0; i < N; i++) if (random() < p) k++;
      return { p, k, x: LEFT + (k + 0.5 + (random() - 0.5) * 0.76) * EACH };
    });
  });
  /** The middle 95% of the true share, given the hits: the belief at the start times the chance of the hits, added up in small steps. */
  function between() {
    const a = STARTS[start][0] + hits - 1, b = STARTS[start][1] + N - hits - 1, at = (i) => (i + 0.5) / GRID;
    const list = Array.from({ length: GRID }, (_, i) => at(i) ** a * (1 - at(i)) ** b), sum = list.reduce((s, v) => s + v, 0);
    const find = (q) => { let s = 0; for (let i = 0; i < GRID; i++) { s += list[i] / sum; if (s >= q) return at(i); } return 1; };
    return [find(0.025), find(0.975)];
  }
  const ways = (k) => { let w = 1; for (let i = 1; i <= k; i++) w = w * (N - k + i) / i; return w; };
  /** The usual results if the truth is known: at each end at most 2.5% are left out. */
  function usual(p = truth) {
    const chance = Array.from({ length: N + 1 }, (_, k) => ways(k) * p ** k * (1 - p) ** (N - k));
    let low = 0, high = N, s = chance[0];
    while (s <= 0.025) s += chance[++low];
    s = chance[N];
    while (s <= 0.025) s += chance[--high];
    return [low, high];
  }
  /** Is one's own result among the usual ones, if this is the truth? */
  const fits = (p = truth) => { const [low, high] = usual(p); return hits >= low && hits <= high; };

  const X = (k) => LEFT + (k + 0.5) * EACH, Y = (p) => FLOOR - p * (FLOOR - TOP);
  const svg = stage.svg(360, 330, 'Many dots, each a world: to the right how many of 20 throws landed open, upward the true share. A slit lies over them');
  for (const v of [0, 0.5, 1]) { svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: LEFT - 6, y: Y(v) + 5, class: 'end' }, v * 100); }
  for (let k = 0; k <= N; k += 5) svg.add('text', { x: X(k), y: FLOOR + 18, class: 'middle' }, k);
  svg.add('text', { x: 176, y: 327, class: 'middle' }, 'open in 20 throws');
  svg.add('text', { x: LEFT + 6, y: TOP + 15 }, 'true share in %');
  const slit = svg.add('rect', { rx: 4, class: 'e area', style: 'fill-opacity:.14' });
  const others = svg.add('path', { class: 'f', style: 'stroke-width:3;stroke-opacity:.6' }), out = svg.add('path', { class: 'c', style: 'stroke-width:5' }), inside = svg.add('path', { class: 'a', style: 'stroke-width:5' });
  const own = [svg.add('path', { class: 'b dashed' }), svg.add('path', { class: 'f', style: 'stroke-width:6' }), svg.add('path', { class: 'b', style: 'stroke-width:10' }), svg.add('text', { y: FLOOR + 41, class: 'b strong middle' })];
  const bar = svg.add('path', { class: 'd heavy' }), ends = [0, 1].map(() => svg.add('text', { class: 'd strong', style: 'paint-order:stroke;stroke:var(--card);stroke-width:4;stroke-linejoin:round' }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const held = () => (mode ? [RIGHT + 20, Y(truth)] : [X(hits), FLOOR + 35]);
  const caught = () => sets[start].filter((w) => (mode ? Math.abs(w.p - truth) <= HIGH : w.k === hits));

  function draw() {
    const d = (list) => list.map((w) => `M${round(w.x, 1)} ${round(Y(w.p), 1)}h0`).join('') || null, list = new Set(caught()), range = mode ? usual() : between();
    const good = (w) => (mode ? w.k >= range[0] && w.k <= range[1] : w.p >= range[0] && w.p <= range[1]);
    svg.set(others, { d: d(sets[start].filter((w) => !list.has(w))) });
    svg.set(inside, { d: d([...list].filter(good)) });
    svg.set(out, { d: d([...list].filter((w) => !good(w))) });
    if (mode) {
      const y = Y(truth) + (truth > 0.5 ? 22 : -22), [x1, x2] = [X(range[0]) - EACH / 2, X(range[1]) + EACH / 2];
      svg.set(slit, { x: LEFT, y: Y(truth + HIGH), width: RIGHT - LEFT, height: Y(0) - Y(2 * HIGH) });
      svg.set(bar, { d: `M${x1} ${y - 5}v10M${x1} ${y}H${x2}M${x2} ${y - 5}v10` });
      ends.forEach((e, i) => svg.set(e, { x: i ? x2 : x1, y: y + (truth > 0.5 ? 21 : -12), class: 'd strong middle' }, range[i]));
    } else {
      const right = hits < N / 2, x = X(hits) + (right ? 16 : -16), [y1, y2] = range.map(Y);
      svg.set(slit, { x: X(hits) - EACH / 2, y: TOP, width: EACH, height: FLOOR - TOP });
      svg.set(bar, { d: `M${x - 5} ${y1}h10M${x} ${y1}V${y2}M${x - 5} ${y2}h10` });
      ends.forEach((e, i) => svg.set(e, { x: x + (right ? 11 : -11), y: limit([y1, y2][i] + 5, TOP + 10, FLOOR - 2), class: `d strong${right ? '' : ' end'}` }, `${say(range[i] * 100, 0)}%`));
    }
    own.forEach((e) => svg.show(e, !!mode));
    if (mode) {
      const marks = (on) => [...tried].filter((v) => fits(v / 100) === on).map((v) => `M${round(X(hits), 1)} ${round(Y(v / 100), 1)}h0`).join('') || null;
      svg.set(own[0], { d: `M${X(hits)} ${TOP}V${FLOOR}` });
      svg.set(own[1], { d: marks(false) });
      svg.set(own[2], { d: marks(true) });
      svg.set(own[3], { x: X(hits) }, `yours: ${hits}`);
    }
    const [x, y] = held();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [low, high] = mode ? usual() : between();
    return mode ? `If the truth is [e:${say(truth * 100, 0)}%]: | at least 95% of results are [d:${low}] to [d:${high}] | yours, [b:${hits}], is ${fits() ? 'usual' : '[c:not usual]'}` : `[e:${hits}] of 20 open: | the truth, with 95%: [d:${say(low * 100, 0)}%] to [d:${say(high * 100, 0)}%]`;
  });
  const setHits = (v) => { hits = limit(Math.round(v), 0, N); }, setTruth = (v) => {
    const to = limit(snap(v, 0.05), 0.05, 0.95), [low, high] = [truth, to].map((p) => Math.round(p * 20)).sort((a, b) => a - b);
    for (let k = low; k <= high; k++) tried.add(k * 5); // a quick finger leaves none out
    truth = to;
  };
  const across = stage.handle({ at: () => [X(hits), FLOOR + 35], way: 'sideways', to: (x) => setHits((x - LEFT) / EACH - 0.5), axes: [{ label: 'Your result: open in 20 throws', min: 0, max: N, step: 1, get: () => hits, set: setHits }] });
  const up = stage.handle({ at: () => [RIGHT + 20, Y(truth)], way: 'upright', to: (x, y) => setTruth((FLOOR - y) / (FLOOR - TOP)), axes: [{ label: 'The true share', min: 0.05, max: 0.95, step: 0.05, get: () => truth, set: setTruth, say: (v) => `${say(v * 100, 0)}%` }] });
  const turn = (v) => { mode = v; across.show(!v); up.show(!!v); if (v) setTruth(truth); };
  turn(0);
  stage.choice({ label: 'What is known', options: ['Result is known', 'Truth is known'], get: () => mode, set: turn });
  stage.choice({ label: 'The belief at the start', options: ['Start: all equal', 'Start: near half'], get: () => start, set: (v) => { start = v; } });
  return {
    checks: { result: () => !mode && !start && hits === 14, truth: () => !!mode && !start && truth === 0.7, usual: () => !!mode && hits === 14 && [45, 50, 85, 90].every((v) => tried.has(v)), start: () => !mode && start === 1 && hits === 14 },
    solve: {
      result: () => { turn(0); start = 0; hits = 14; stage.update(); },
      truth: () => { start = 0; turn(1); setTruth(0.7); stage.update(); },
      usual: () => { hits = 14; start = 0; turn(1); setTruth(0.45); setTruth(0.9); stage.update(); },
      start: () => { turn(0); start = 1; hits = 14; stage.update(); },
    },
    film: { usual: async (film) => { if (start) await film.set(3, 0); if (!mode) await film.set(2, 1); await film.set(1, 0.45); await film.set(1, 0.9); } },
  };
});
