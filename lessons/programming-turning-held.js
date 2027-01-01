// Twenty seconds of a phone that is tilted back and forth. One sensor shakes, the other drifts, and a mix of both stays near the truth.
visual('programming-turning-held', (stage) => {
  const W = 360, H = 290, DT = 0.02, N = 1000, BOX = [34, 112, 350, 262], DRIFT = 1.5, SHAKE = 8, KEEP = 0.8;
  const TIMES = [0, 0.1, 0.2, 0.5, 1, 2, 5, 10, Infinity]; // for how many seconds the gyroscope is believed
  let long = 0, at = 5;

  // ---- The numbers: what the phone does, and what its two sensors say. All of it is made up, and the same each time ----
  const KEYS = [[0, 0], [2, 0], [3.5, 60], [6, 60], [7.5, 20], [10, 20], [11.5, 80], [14, 80], [16, 30], [20, 30]];
  const truth = (t) => { for (let i = 1; i < KEYS.length; i++) if (t <= KEYS[i][0]) { const [a, b] = [KEYS[i - 1], KEYS[i]], u = (t - a[0]) / (b[0] - a[0]); return a[1] + u * u * (3 - 2 * u) * (b[1] - a[1]); } return 30; };
  let seed = 7;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, bell = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(TAU * chance());
  const real = [], weight = [], gyro = [];
  for (let k = 0, c = 0; k <= N; k++) {
    const t = k * DT;
    c = KEEP * c + Math.sqrt(1 - KEEP * KEEP) * bell();
    real.push(truth(t)); weight.push(truth(t) + SHAKE * c); gyro.push((truth(t) - truth(t - DT)) / DT + DRIFT + 2 * bell());
  }
  /** Each step: turn on by what the gyroscope says, then go a small part of the way to what the weight says. */
  const mix = (seconds) => { const k = seconds === Infinity ? 1 : seconds / (seconds + DT), out = [0]; for (let i = 1; i <= N; i++) out.push(k * (out[i - 1] + gyro[i] * DT) + (1 - k) * weight[i]); return out; };
  const all = TIMES.map((s) => { const line = mix(s); return { line, off: line.reduce((t, v, i) => t + Math.abs(v - real[i]), 0) / (N + 1) }; });

  const svg = stage.svg(W, H, 'A curve over 20 seconds: how far a phone is tilted, and what it works out from its sensors. Above it two phones at one moment');
  const plot = stage.plot({ svg, x: [0, 20], y: [-20, 120], box: BOX, xStep: 5, yStep: 40, xSay: (v) => `${say(v)} s`, ySay: (v) => `${say(v)}°` });
  const X = (t) => BOX[0] + t / 20 * (BOX[2] - BOX[0]), Y = (v) => plot.Y(limit(v, -20, 120));
  const line = (list, step) => { let d = ''; for (let k = 0; k <= N; k += step) d += `${k ? 'L' : 'M'}${X(k * DT).toFixed(1)} ${Y(list[k]).toFixed(1)}`; return d; };
  svg.add('path', { class: 'd heavy', d: line(real, 10), style: 'stroke-opacity:.75' });
  const guess = svg.add('path', { class: 'a bold' });
  const now = svg.add('line', { y1: BOX[1] - 4, y2: BOX[3], class: 'e dashed' }), halo = svg.add('circle', { cy: BOX[1] - 10, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: BOX[1] - 10, r: 8, class: 'e grip' });
  // Two phones seen from the side: level is 0°, upright is 90°.
  const phones = [['d', 92, 'as it is held'], ['a', 262, 'as it is worked out']].map(([c, x, t]) => {
    svg.add('text', { x, y: 16, class: `${c} middle` }, t);
    svg.add('line', { x1: x - 40, x2: x + 40, y1: 80, y2: 80, class: 'grid', style: 'stroke-width:2' });
    return [svg.add('path', { class: `${c} solid`, style: 'stroke:none' }), x];
  });
  const values = [svg.add('text', { x: 142, y: 62, class: 'd strong' }), svg.add('text', { x: 312, y: 62, class: 'a strong' })];
  stage.drawn(() => {
    svg.set(guess, { d: line(all[long].line, 2) });
    const k = Math.round(at / DT), list = [real[k], all[long].line[k]];
    for (const e of [halo, grip]) svg.set(e, { cx: X(at) });
    svg.set(now, { x1: X(at), x2: X(at) });
    phones.forEach(([e, x], i) => {
      const g = list[i] * TAU / 360, c = Math.cos(g), s = Math.sin(g), p = (u, v) => `${(x - 14 + u * c - v * s).toFixed(1)} ${(74 - u * s - v * c).toFixed(1)}`;
      svg.set(e, { d: `M${p(0, -4)}L${p(50, -4)}L${p(50, 4)}L${p(0, 4)}Z` });
      svg.set(values[i], {}, `${say(round(list[i], 0))}°`);
    });
  });
  stage.handle({
    at: () => [X(at), BOX[1] - 10], way: 'sideways', to: (x) => { at = limit(snap((x - BOX[0]) / (BOX[2] - BOX[0]) * 20, 0.1), 0, 20); },
    axes: [{ label: 'The moment that is shown', min: 0, max: 20, step: 0.1, get: () => at, set: (v) => { at = v; }, say: (v) => `${round(v, 1)} seconds` }],
  });
  stage.slider({ label: 'Believe the gyroscope for', color: 'a', min: 0, max: TIMES.length - 1, step: 1, get: () => long, set: (v) => { long = v; }, say: (v) => (v === 0 ? '0 s' : v === TIMES.length - 1 ? 'always' : `${TIMES[v]} s`) });
  stage.numbers(() => `Off by **${round(all[long].off, 1)}°** on average`);
  const go = (v, t = at) => () => { long = v; at = t; stage.update(); };
  return {
    checks: { drift: () => !stage.held && long === TIMES.length - 1 && at >= 18, best: () => !stage.held && all[long].off < 1.6, slow: () => !stage.held && TIMES[long] === 5 },
    solve: { drift: go(TIMES.length - 1, 19), best: go(4), slow: go(6) },
  };
});
