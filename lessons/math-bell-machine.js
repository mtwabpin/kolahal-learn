// Where to set the machine: jars of jam should hold 300 g, and the machine scatters. The mean is pulled sideways, and the width of the bell at its side.
// Above are 25 jars as such a machine fills them, from the emptiest to the fullest: each stands for 4% of all. The rim of the scale is the 300 g line.
visual('math-bell-machine', (stage) => {
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(TAU);
  const below = (z) => { if (z < -7) return 0; if (z > 7) return 1; let sum = 0, t = z; for (let i = 0; i < 150; i++) { sum += t; t *= z * z / (2 * i + 3); } return 0.5 + phi(z) * sum; };
  /** The z below which the share p lies, by halving. */
  const back = (p) => { let [a, b] = [-6, 6]; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (below(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const JARS = 25, AT = Array.from({ length: JARS }, (_, i) => back((i + 0.5) / JARS));
  const FULL = 300, FROM = 286, TO = 320, FLOOR = 250, HOLD = 292, LINE = 52, MARK = 2;
  let mean = 300, sd = 5;
  const X = (g) => 14 + (g - FROM) / (TO - FROM) * 334, Y = (g) => FLOOR - phi((g - mean) / sd) / sd * 560;
  const svg = stage.svg(360, 316, 'A row of 25 jars, some filled below the line of 300 g, and under it the bell curve of the weights');
  const glasses = AT.map((_, i) => ({ jam: svg.add('rect', { x: 9 + i * 13.8, width: 11, rx: 2 }), glass: svg.add('path', { d: `M${9 + i * 13.8} 16v62q0 3 3 3h5q3 0 3 -3v-62`, class: 'f', style: 'stroke-opacity:.7' }) }));
  svg.add('line', { x1: 4, x2: 356, y1: LINE, y2: LINE, class: 'dashed', style: '--c:var(--text)' });
  const good = svg.add('path', { class: 'd area plain' }), less = svg.add('path', { class: 'c area plain', style: 'fill-opacity:.6' }), bell = svg.add('path', { class: 'f bold' });
  svg.add('line', { x1: X(FROM), x2: X(TO), y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (const g of [290, 300, 310, 320]) {
    svg.add('line', { x1: X(g), x2: X(g), y1: FLOOR - 3, y2: FLOOR + 4, class: 'axis' });
    svg.add('text', { x: g === 320 ? 354 : X(g), y: FLOOR + 17, class: g === 320 ? 'end' : 'middle' }, g === 320 ? '320 g' : g);
  }
  svg.add('line', { x1: X(FULL), x2: X(FULL), y1: 92, y2: FLOOR, class: 'dashed bold', style: '--c:var(--text)' });
  const stem = svg.add('line', { y1: FLOOR + 22, y2: HOLD, class: 'e bold' }), up = svg.add('line', { y2: FLOOR, class: 'e dashed' }), width = svg.add('line', { class: 'b bold' });
  const grips = ['e', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const curve = (from, to) => Array.from({ length: 81 }, (_, i) => { const g = from + (to - from) * i / 80; return `${round(X(g), 1)} ${round(Y(g), 1)}`; }).join('L');
  function draw() {
    glasses.forEach(({ jam }, i) => {
      const g = mean + AT[i] * sd, y = limit(LINE - (g - FULL) * MARK, 18, 79);
      svg.set(jam, { y, height: 81 - y, class: `${g < FULL ? 'c' : 'd'} solid plain`, style: 'fill-opacity:.75' });
    });
    svg.set(less, { d: `M${X(FROM)} ${FLOOR}L${curve(FROM, FULL)}L${X(FULL)} ${FLOOR}Z` });
    svg.set(good, { d: `M${X(FULL)} ${FLOOR}L${curve(FULL, TO)}L${X(TO)} ${FLOOR}Z` });
    svg.set(bell, { d: `M${curve(FROM, TO)}` });
    const x = X(mean), y = Y(mean + sd);
    svg.set(stem, { x1: x, x2: x });
    svg.set(up, { x1: x, x2: x, y1: Y(mean) });
    svg.set(width, { x1: x, x2: X(mean + sd), y1: y, y2: y });
    for (const g of grips[0]) svg.set(g, { cx: x, cy: HOLD });
    for (const g of grips[1]) svg.set(g, { cx: X(mean + sd), cy: y });
  }
  stage.drawn(draw);
  const short = () => below((FULL - mean) / sd) * 100;
  stage.numbers(() => `[e:mean ${say(mean, 1)} g] | [b:σ = ${say(sd, 1)} g] | [c:below 300 g: ${short() < 0.01 ? '< 0.01' : `≈ ${say(short(), short() < 1 ? 2 : 1)}`}%]`);
  const setMean = (v) => { mean = limit(snap(v, 0.5), 298, 314); }, setSd = (v) => { sd = limit(snap(v, 0.1), 1.5, 5); };
  stage.handle({ at: () => [X(mean), HOLD], way: 'sideways', to: (x) => setMean(FROM + (x - 14) / 334 * (TO - FROM)), axes: [{ label: 'Mean weight', min: 298, max: 314, step: 0.5, get: () => mean, set: setMean, say: (v) => `${say(v)} g` }] });
  // Without a way: the point climbs the curve as it is pulled, and a finger that follows it must not scroll the page.
  stage.handle({ at: () => [X(mean + sd), Y(mean + sd)], to: (x) => setSd(FROM + (x - 14) / 334 * (TO - FROM) - mean), axes: [{ label: 'Standard deviation', min: 1.5, max: 5, step: 0.1, get: () => sd, set: setSd, say: (v) => `${say(v)} g` }] });
  const go = (m, s) => () => { [mean, sd] = [m, s]; stage.update(); };
  return {
    checks: { up: () => !stage.held && sd >= 4.9 && short() <= 2.5, even: () => !stage.held && mean <= 304 && short() <= 2.5, three: () => !stage.held && sd >= 2.95 && short() <= 0.2 },
    solve: { up: go(310, 5), even: go(304, 1.8), three: go(309, 3) },
  };
});
