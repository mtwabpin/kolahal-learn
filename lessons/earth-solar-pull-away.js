// The solar system at true scale: a planet is pulled away from the Sun, and the picture shrinks so that both still fit. Sizes and distances always have the same scale.
// The Sun is 1.393 million km wide. Distances are the mean ones.
visual('earth-solar-pull-away', (stage) => {
  // Name, distance in widths of the Sun, width in widths of the Sun, color, place in the row of sizes.
  const SUN = 1.3927e6, GOALS = [['Earth', 149.6e6, 12742, '#5b9be0'], ['Jupiter', 778.5e6, 139820, '#d9a878'], ['Neptune', 4498e6, 49244, '#5f7fe8'], ['Next star', 4.0114e13, 0.154 * SUN, '#e0664a']].map(([name, far, wide, color]) => ({ name, far: far / SUN, wide: wide / SUN, color }));
  const OTHERS = [57.9e6, 108.2e6, 149.6e6, 227.9e6, 778.5e6, 1434e6, 2871e6, 4498e6].map((a) => a / SUN);
  let goal = 0, far = 3; // which one is pulled, and how far it is now, in widths of the Sun
  const ORANGE = 8; // the Sun as an orange, in cm

  const W = 360, SX = 26, LINE = 76, X1 = 126, X2 = 334, MIN = 2, MAX = 4.5e7, step = Math.log(MAX / MIN) / (X2 - X1);
  const X = () => X1 + Math.log(far / MIN) / step, unit = () => (X() - SX) / far; // how wide the Sun is now
  const svg = stage.svg(W, 318, 'The Sun and a planet, sizes and distance at the same scale. Below, how large the planets are beside the Sun');
  const cut = svg.add('clipPath', { id: 'solar-space' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: 318, rx: 12 }));
  const scene = svg.group({ 'clip-path': 'url(#solar-space)' });
  scene.add('rect', { x: 0, y: 0, width: W, height: 318, style: 'fill:#10132a;stroke:none' });
  scene.add('rect', { x: 0, y: 156, width: W, height: 170, style: 'fill:#1b2040;stroke:none' });
  const WHITE = 'stroke:none;fill:#e8ebfa', path = scene.add('path', { style: 'stroke:#aab2dc;stroke-dasharray:3 5' }), sun = scene.add('circle', { cx: SX, cy: LINE, style: 'fill:#ffcf4d;stroke:none' });
  const sunAt = scene.add('path', { style: 'stroke:#ffcf4d;stroke-width:1.5' }), sunName = scene.add('text', { y: LINE + 50, style: 'stroke:none;fill:#ffcf4d' }, 'Sun');
  const ticks = scene.add('path', { style: 'stroke:#e8ebfa;stroke-width:1.5' });
  const dot = scene.add('circle', { cy: LINE, style: 'stroke:none' }), ring = scene.add('circle', { cy: LINE, r: 14, style: 'stroke:#fff;stroke-width:2' }), name = scene.add('text', { y: LINE - 24, class: 'strong', style: WHITE });
  const gap = scene.add('text', { y: LINE + 50, class: 'middle', style: WHITE }), tip = scene.add('path', { style: 'stroke:#fff;stroke-width:1.5' });
  const there = scene.add('text', { y: 22, x: 12, style: 'stroke:none;fill:#a6e3b0' });

  // ---- Sizes: the edge of the Sun and the planets beside it, at one scale ----
  const BIG = 300;
  scene.add('circle', { cx: -40, cy: 340, r: BIG / 2, style: 'fill:#ffcf4d;stroke:none' });
  scene.add('text', { x: 12, y: 300, style: 'stroke:none;fill:#3a2c00;font-weight:600' }, 'Sun');
  scene.add('text', { x: 12, y: 176, style: WHITE }, 'how large they are beside it');
  const ROW = 244, sizes = [[121, 4879, '#b9b3ab'], [134, 12104, '#e6cf9a'], [148, 12742, '#5b9be0', 0], [161, 6779, '#d8714a'], [189, 139820, '#d9a878', 1], [240, 116460, '#e2cb92'], [280, 50724, '#9fdbe0'], [298, 49244, '#5f7fe8', 2], [332, 0.154 * SUN, '#e0664a', 3]];
  scene.add('ellipse', { cx: 240, cy: ROW, rx: 136.8 / 116.46 * 2 * 116460 / SUN * BIG / 2, ry: 7, style: 'stroke:#cdb98a;stroke-width:4;stroke-opacity:.8' });
  for (const [x, wide, color] of sizes) scene.add('circle', { cx: x, cy: ROW, r: wide / SUN * BIG / 2, style: `fill:${color};stroke:none` });
  const here = scene.add('path', { style: 'stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round' }), hereName = scene.add('text', { y: 304, class: 'middle', style: WHITE });

  /** A length in cm in words, rounded to two digits. */
  const length = (cm) => { const two = (v) => say(Number(v.toPrecision(2))); return cm < 1 ? `${two(cm * 10)} mm` : cm < 100 ? `${two(cm)} cm` : cm < 1e5 ? `${two(cm / 100)} m` : `${two(cm / 1e5)} km`; };
  const times = (v) => (v < 10 ? say(v, 1) : v < 1e4 ? say(Number(v.toPrecision(3))) : v < 1e6 ? `${say(v / 1e3, 0)} thousand` : `${say(v / 1e6, 0)} million`);
  const reached = () => Math.abs(far / GOALS[goal].far - 1) < 0.001;
  function draw() {
    const g = GOALS[goal], x = X(), u = unit();
    svg.set(path, { d: `M${SX + u / 2} ${LINE}H${x - 15}` });
    svg.set(sun, { r: Math.max(u / 2, 0.9) });
    svg.set(sunAt, { d: u < 12 ? `M${SX} ${LINE + 12}V${LINE + 32}M${SX - 4} ${LINE + 17}L${SX} ${LINE + 12}L${SX + 4} ${LINE + 17}` : '' });
    svg.set(sunName, { x: 12 });
    svg.set(ticks, { d: OTHERS.filter((a) => a < far * 0.97 && a * u > 3).map((a) => `M${SX + a * u} ${LINE - 4}v8`).join('') });
    svg.set(dot, { cx: x, r: Math.max(g.wide * u / 2, 0.9), style: `fill:${g.color};stroke:none` });
    svg.set(ring, { cx: x });
    svg.set(name, { x: Math.min(x, W - 12), 'text-anchor': x > 290 ? 'end' : 'middle' }, g.name);
    svg.set(gap, { x: limit((SX + x) / 2 + 20, 150, 200) }, `${times(far)} Suns side by side`);
    svg.set(tip, { d: '' });
    svg.set(there, {}, reached() ? 'its true distance' : far < g.far ? 'not far enough yet' : 'too far');
    svg.set(there, { style: `stroke:none;fill:${reached() ? '#a6e3b0' : '#aab2dc'}` });
    const s = sizes.find((r) => r[3] === goal), r = Math.max(s[1] / SUN * BIG / 2, 3) + 5;
    svg.set(here, { d: `M${s[0]} ${ROW + r + 16}V${ROW + r}M${s[0] - 4} ${ROW + r + 5}L${s[0]} ${ROW + r}L${s[0] + 4} ${ROW + r + 5}` });
    svg.set(hereName, { x: limit(s[0], 40, 326) }, g.name);
  }
  stage.drawn(draw);
  stage.numbers(() => `With the Sun as an orange: | ${GOALS[goal].name} ${length(GOALS[goal].wide * ORANGE)} wide, ${length(far * ORANGE)} away`);
  const put = (v) => { const true_ = GOALS[goal].far; far = limit(v, MIN, MAX); if (Math.abs(Math.log(far / true_)) < 0.1) far = true_; };
  stage.handle({
    at: () => [X(), LINE], way: 'sideways', to: (x) => put(MIN * Math.exp((limit(x, X1, X2) - X1) * step)),
    axes: [{ label: 'Distance from the Sun', min: 0, max: 100, step: 0.5, get: () => Math.log(far / MIN) / Math.log(MAX / MIN) * 100, set: (v) => put(MIN * (MAX / MIN) ** (v / 100)), say: () => `${times(far)} widths of the Sun` }],
  });
  stage.choice({ label: 'What is pulled', options: GOALS.map((g) => g.name.replace('Next star', 'Star')), get: () => goal, set: (i) => { goal = i; put(far); } });
  const solve = (i) => () => { goal = i; far = GOALS[i].far; stage.update(); }, at = (i) => () => goal === i && reached() && !stage.held;
  return { checks: { earth: at(0), neptune: at(2), star: at(3) }, solve: { earth: solve(0), neptune: solve(2), star: solve(3) } };
});
