// A string is shaken at its left end, and a weight pulls it tight over a wheel. It swings wide only at some frequencies.
visual('physics-stand-string', (stage) => {
  // 1 m of string with 1 g for each meter. The weights pull with 0.4 N, 0.9 N and 1.6 N, so the waves run at 20, 30 and 40 m/s.
  const WEIGHTS = [[40, 20], [90, 30], [160, 40]], LOW = 5, TOP = 65, LOSS = 0.16, SHAKE = 4.5;
  let kind = 0, f = 14, clock = 0;
  const seen = WEIGHTS.map(() => null); // from which to which frequency each weight was tried
  const speed = () => WEIGHTS[kind][1], first = () => speed() / 2;
  /** The size of sin(z) for z = a + i · LOSS: how the end that is held answers, with what the string loses. */
  const size = (a, b) => Math.hypot(Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b));
  const swing = (v, c) => SHAKE / size(Math.PI * v / (c / 2), LOSS);
  /** The string at x (0 to 1): [with the shaking, a quarter of a swing later]. y = SHAKE · sin(k(1 − x)) / sin(k). */
  const string = (x) => {
    const k = Math.PI * f / first(), [a, b] = [k * (1 - x), LOSS * (1 - x)], [p, q] = [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)], [r, s] = [Math.sin(k) * Math.cosh(LOSS), Math.cos(k) * Math.sinh(LOSS)], n = r * r + s * s;
    return [SHAKE * (p * r + q * s) / n, SHAKE * (q * r - p * s) / n];
  };
  const loops = () => { const n = f / first(); return Math.abs(n - Math.round(n)) < 0.01 ? Math.round(n) : 0; };

  const L = 40, R = 306, Y = 52, FOOT = 262, UNIT = 2.5, X = (v) => 34 + (v - LOW) * 5.1, UP = (v) => FOOT - 7 - v * UNIT, svg = stage.svg(360, 292, 'A string between a shaker and a wheel, with a weight on it. Below, how wide it swings at each frequency');
  const shaker = svg.add('rect', { x: L - 26, width: 26, height: 20, rx: 5, class: 'b area bold' });
  const body = svg.add('path', { class: 'e area plain' }), now = svg.add('path', { class: 'e heavy' });
  svg.add('circle', { cx: R, cy: Y + 12, r: 12, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: `M${R + 12} ${Y + 12}V88`, class: 'e bold' });
  const load = svg.add('rect', { class: 'd area bold', rx: 4 }), grams = svg.add('text', { x: R + 12, class: 'd strong middle' });
  svg.add('line', { x1: 34, x2: 346, y1: FOOT, y2: FOOT, class: 'axis' });
  svg.add('text', { x: 34, y: 160 }, 'how wide it swings');
  for (let v = 10; v <= 60; v += 10) { svg.add('line', { x1: X(v), x2: X(v), y1: FOOT, y2: FOOT + 5, class: 'axis' }); svg.add('text', { x: X(v), y: FOOT + 25, class: 'middle' }, v === 60 ? '60 Hz' : v); }
  const trace = svg.add('path', { class: 'a bold' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const points = Array.from({ length: 61 }, (_, i) => i / 60), px = (x) => round(L + (R - L) * x, 1);
  function wave() {
    const all = points.map(string), w = clock, at = all.map(([c, s]) => c * Math.cos(w) + s * Math.sin(w)), edge = all.map(([c, s]) => Math.hypot(c, s));
    const line = (list, sign = 1) => list.map((v, i) => `${i ? 'L' : 'M'}${px(points[i])} ${round(Y - sign * v, 1)}`).join('');
    svg.set(now, { d: line(at) });
    svg.set(body, { d: `${line(edge)}${points.map((x, i) => `L${px(points[60 - i])} ${round(Y + edge[60 - i], 1)}`).join('')}Z` });
    svg.set(shaker, { y: Y - 10 - at[0] });
  }
  /** At rest the string is shown where it is farthest out. */
  const far = () => { const [c, s] = points.map(string).reduce((m, v) => (Math.hypot(...v) > Math.hypot(...m) ? v : m)); return Math.atan2(s, c); };
  stage.drawn(() => {
    const [g] = WEIGHTS[kind], tall = [24, 32, 44][kind], range = (seen[kind] ??= [f, f]);
    [range[0], range[1]] = [Math.min(range[0], f), Math.max(range[1], f)];
    svg.set(load, { x: R + 12 - tall / 2, y: 88, width: tall, height: tall });
    svg.set(grams, { y: 88 + tall + 17 }, `${g} g`);
    let d = '';
    for (let v = range[0]; v <= range[1] + 1e-9; v += 0.25) d += `${d ? 'L' : 'M'}${round(X(v), 1)} ${round(UP(swing(v, speed())), 1)}`;
    svg.set(trace, { d });
    for (const e of [halo, grip]) svg.set(e, { cx: X(f), cy: UP(swing(f, speed())) });
    if (stage.calm) clock = far();
    wave();
  });
  stage.motion((s) => { clock += s * (4 + f / 12); wave(); }, { held: false });
  stage.numbers(() => `**${say(f, 1)} Hz** | A wave is ${say(100 * speed() / f, 0)} cm long | ${loops() ? `**${loops()} loop${loops() > 1 ? 's' : ''}**` : 'No clear loops'}`);
  // Near a wide swing the last bit goes by itself.
  const put = (v) => { v = snap(limit(v, LOW, TOP), 0.5); const near = Math.round(v / first()) * first(); f = near >= LOW && near <= TOP && Math.abs(v - near) <= 0.8 ? near : v; };
  stage.handle({ at: () => [X(f), UP(swing(f, speed()))], way: 'sideways', to: (x) => put(LOW + (x - 34) / 5.1), axes: [{ label: 'How many times it is shaken in a second', min: LOW, max: TOP, step: 1, get: () => f, set: put, say: (v) => `${say(v, 1)} hertz` }] });
  stage.choice({ label: 'The weight on the string', options: WEIGHTS.map(([g]) => `${g} g`), get: () => kind, set: (i) => { kind = i; } });
  const go = (k, v) => () => { kind = k; f = v; stage.update(); }, is = (k, v) => () => !stage.held && kind === k && f === v;
  return { checks: { three: is(0, 30), two: is(1, 30), one: is(2, 20) }, solve: { three: go(0, 30), two: go(1, 30), one: go(2, 20) } };
});
