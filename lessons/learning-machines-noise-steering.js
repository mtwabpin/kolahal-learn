// Each line is a picture on its way from noise to its end, and only its brightness is drawn. A word pulls the lines: at each step the guess with the word is
// compared with the one without it, and the difference is taken several times.
visual('learning-machines-noise-steering', (stage) => {
  const LEFT = 30, RIGHT = 268, MID = 150, SCALE = 37, STEPS = 60, SPREAD = 0.45, MIDDLES = [-1, 1], FAR = 1.9; // FAR: how far up and down the thick line can start, not further out than the thin ones · the examples: night around −1, day around +1, as many of each
  const WORDS = ['No word', 'Night', 'Day'];
  const Z = [-1.96, -1.44, -1.15, -0.93, -0.76, -0.6, -0.45, -0.32, -0.19, -0.06]; // the middles of 20 equal parts of a bell curve
  const quantiles = [...Z, ...Z.map((v) => -v).reverse()], examples = MIDDLES.flatMap((m, k) => quantiles.map((z) => [m + SPREAD * z, k])), DARK = Math.min(...examples.map(([v]) => v)), LIGHT = -DARK;
  let word = 0, strength = 1, own = -0.5;
  /** The best guess of the brightness without noise, from x with the share a of a picture and b of noise. k: only night (0) or day (1), or null for all examples. */
  function guess(x, a, b, k) {
    const v = a * a * SPREAD * SPREAD + b * b, parts = MIDDLES.map((m, i) => (k !== null && k !== i ? 0 : Math.exp(-((x - a * m) ** 2) / 2 / v))), sum = parts[0] + parts[1];
    return parts.reduce((s, p, i) => s + p * (MIDDLES[i] + a * SPREAD * SPREAD / v * (x - a * MIDDLES[i])), 0) / sum;
  }
  function way(x) {
    const out = [x];
    for (let i = 0; i < STEPS; i++) {
      const [t, u] = [i, i + 1].map((j) => TAU / 4 * (1 - j / STEPS)), [a, b] = [Math.cos(t), Math.sin(t)], free = guess(x, a, b, null);
      const g = word ? free + strength * (guess(x, a, b, word - 1) - free) : free;
      x = Math.cos(u) * g + Math.sin(u) * (x - a * g) / b;
      out.push(x);
    }
    return out;
  }
  const ends = () => quantiles.map((z) => way(z).at(-1)), beyond = (list = ends()) => list.filter((v) => (word === 2 ? v > LIGHT : v < DARK)).length;

  const svg = stage.svg(360, 300, 'Lines that lead from noise on the left to pictures on the right, dark ones below and bright ones above');
  const Y = (v) => MID - v * SCALE, X = (i) => LEFT + i / STEPS * (RIGHT - LEFT);
  svg.add('text', { x: LEFT - 22, y: 12 }, 'noise');
  svg.add('text', { x: 356, y: 12, class: 'end' }, 'finished pictures');
  svg.add('line', { x1: LEFT, x2: LEFT, y1: 20, y2: 290, class: 'grid' });
  const shade = Array.from({ length: 27 }, (_, i) => i);
  for (const i of shade) { const c = Math.round(20 + (26 - i) / 26 * 225); svg.add('rect', { x: 338, y: 20 + i * 10, width: 18, height: 10.4, class: 'plain', style: `fill:rgb(${c},${c},${c})` }); }
  svg.add('rect', { x: 338, y: 20, width: 18, height: 270, rx: 3 });
  // The examples, each a short stroke, night and day side by side.
  for (const [v, k] of examples) svg.add('line', { x1: k ? 306 : 290, x2: k ? 318 : 302, y1: Y(v), y2: Y(v), class: k ? 'b' : 'a' });
  svg.add('text', { x: 304, y: Y(1.95) - 6, class: 'b middle' }, 'day');
  svg.add('text', { x: 304, y: Y(-1.95) + 15, class: 'a middle' }, 'night');
  const lines = quantiles.map(() => svg.add('path', { class: 'f' })), dots = quantiles.map(() => svg.add('circle', { r: 3.5 }));
  const line = svg.add('path', { class: 'e heavy' }), end = svg.add('circle', { r: 6, class: 'e dot' });
  const halo = svg.add('circle', { cx: LEFT, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: LEFT, r: 8, class: 'e grip' });
  const d = (list) => list.map((v, i) => (i % 2 ? '' : `${i ? 'L' : 'M'}${round(X(i), 1)} ${round(Y(limit(v, -3.65, 3.65)), 1)}`)).join('');
  stage.drawn(() => {
    quantiles.forEach((z, i) => { const w = way(z), e = w.at(-1); svg.set(lines[i], { d: d(w) }); svg.set(dots[i], { cx: RIGHT, cy: Y(e), class: `${e > 0 ? 'b' : 'a'} solid plain` }); });
    const w = way(own);
    svg.set(line, { d: d(w) });
    svg.set(end, { cx: RIGHT, cy: Y(w.at(-1)) });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(own) });
  });
  const put = (v) => { own = limit(snap(v, 0.1), -FAR, FAR); };
  stage.handle({
    at: () => [LEFT, Y(own)], way: 'upright', to: (x, y) => put((MID - y) / SCALE),
    axes: [{ label: 'The start of the thick line', min: -FAR, max: FAR, step: 0.1, get: () => own, set: put }],
  });
  stage.numbers(() => { const n = ends().filter((v) => v < 0).length, b = beyond(); return `thin lines: [a:night ${n}], [b:day ${20 - n}]${word ? ` | ${word === 2 ? 'brighter' : 'darker'} than any example: **${b}**` : ''}`; });
  stage.choice({ label: 'The word', options: WORDS, get: () => word, set: (v) => { word = v; } });
  const slider = stage.slider({ label: 'Strength of the word', min: 0, max: 6, step: 0.5, get: () => strength, set: (v) => { strength = v; } });
  const again = () => slider.show(word > 0);
  stage.again.push(again);
  again();
  const mine = () => way(own).at(-1), still = (test) => () => !stage.held && test();
  const set = (w, n, v = own) => () => { [word, strength, own] = [w, n, v]; stage.update(); };
  return {
    checks: { day: still(() => word === 0 && mine() > 0.3), night: still(() => word === 1 && own > 0 && mine() < 0), over: still(() => word === 1 && beyond() >= 6) },
    solve: { day: set(0, 1, 0.7), night: set(1, 1, 0.7), over: set(1, 6) },
  };
});
