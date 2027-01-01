// A soap film in a ring, thin at the top and thicker below, in its real colors. A point is moved over it, and beside it is a cut through the film there.
// Real colors are the point here, so the film doesn't take them from the theme. Each light has its name beside it.
visual('engineering-physics-interference-soap', (stage) => {
  const N = 1.33, MOST = 600, GREEN = 540, LIGHTS = [['red', 650, '#ff3b30'], ['green', GREEN, '#22c14a'], ['blue', 450, '#3478ff']];
  let thick = 450;
  /** How much of a light comes back, 0 to 1: the wave from the front is turned over, the one from the back goes 2·n·d farther. */
  const back = (d, wave) => Math.sin(TAU * N * d / wave) ** 2;

  // What the eye makes of it: the color matching functions of the CIE as sums of bell curves (Wyman and others, 2013), then the colors of a screen.
  const bell = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);
  const eye = (w) => [
    1.056 * bell(w, 599.8, 37.9, 31) + 0.362 * bell(w, 442, 16, 26.7) - 0.065 * bell(w, 501.1, 20.4, 26.2),
    0.821 * bell(w, 568.8, 46.9, 40.5) + 0.286 * bell(w, 530.9, 16.3, 31.1),
    1.217 * bell(w, 437, 11.8, 36) + 0.681 * bell(w, 459, 26, 13.8),
  ];
  const SEEN = Array.from({ length: 35 }, (_, i) => 380 + i * 10).map((w) => [w, eye(w)]);
  const screen = (f) => {
    const [x, y, z] = SEEN.reduce((s, [w, e]) => s.map((v, i) => v + e[i] * f(w)), [0, 0, 0]);
    return [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
  };
  const white = screen(() => 1);
  const color = (d) => `rgb(${screen((w) => back(d, w)).map((v, i) => { const u = limit(v / white[i], 0, 1); return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055)); }).join(' ')})`;

  const W = 360, H = 312, TOP = 14, FOOT = 298, MID = 66, Y = (d) => TOP + d / MOST * (FOOT - TOP), svg = stage.svg(W, H, 'A soap film with bands of color. Beside it a cut through the film, with the two waves that come back from it');
  const fill = svg.add('linearGradient', { id: 'soap-colors', x1: 0, x2: 0, y1: 0, y2: 1 });
  for (let i = 0; i <= 60; i++) fill.append(svg.add('stop', { offset: i / 60, 'stop-color': color(i / 60 * MOST) }));
  svg.add('rect', { x: 14, y: TOP, width: 104, height: FOOT - TOP, rx: 10, class: 'f heavy', style: 'fill:url(#soap-colors)' });
  const line = svg.add('path', { style: 'stroke:#fff;stroke-width:1.5' });
  const grip = [svg.add('circle', { cx: MID, r: 8, style: 'fill:#fff;stroke:#000;stroke-width:3' }), svg.add('circle', { cx: MID, r: 14, style: 'stroke:#fff' })];
  // The cut: the film's front stays, its back goes with the thickness.
  const FRONT = 258, NM = 0.14, LEFT = 146, ROWS = [50, 104, 164], A = 9.5, film = svg.add('rect', { x: FRONT, y: 24, height: 100, class: 'a area' });
  svg.add('path', { d: `M${FRONT} 24V176`, class: 'f dashed' });
  const size = svg.add('text', { y: 16, class: 'middle' });
  const parts = [['front, turned over', 'c', 31], ['back', 'b', 85], ['both together', 'd', 139]].map(([words, c, y]) => { svg.add('text', { x: LEFT, y, class: c }, words); return svg.add('path', { class: `${c} bold` }); });
  const bars = LIGHTS.map(([name, , c], i) => {
    const x = 172 + i * 62;
    svg.add('rect', { x, y: 212, width: 34, height: 70, rx: 4, class: 'f' });
    svg.add('text', { x: x + 17, y: 299, class: 'middle' }, name);
    return svg.add('rect', { x, width: 34, rx: 4, style: `fill:${c};stroke:none` });
  });
  svg.add('text', { x: LEFT, y: 203 }, 'how much comes back');

  /** The green wave, held still at one moment. s is the way since the front, in waves. */
  const swing = (s) => Math.cos(TAU * s - 0.8);
  function path(f, y, a, b) {
    let d = '';
    for (let x = a; x < b + 2; x += 2) { const at = Math.min(x, b); d += `${d ? 'L' : 'M'}${round(at, 1)} ${round(y - A * f(at), 1)}`; }
    return d;
  }
  function draw() {
    const y = Y(thick), end = FRONT + Math.max(thick * NM, 1.5), way = (x) => (FRONT - x) / NM / GREEN, round2 = 2 * N * thick / GREEN;
    svg.set(line, { d: `M16 ${y}H${MID - 14}M${MID + 14} ${y}H116` });
    for (const e of grip) svg.set(e, { cy: y });
    svg.set(film, { width: end - FRONT });
    svg.set(size, { x: limit((FRONT + end) / 2, 250, 318) }, `film, ${thick} nm`);
    const first = (x) => -swing(way(x)), second = (x) => swing(x < FRONT ? way(x) + round2 : N * (2 * thick - (x - FRONT) / NM) / GREEN);
    svg.set(parts[0], { d: path(first, ROWS[0], LEFT, FRONT) });
    svg.set(parts[1], { d: path(second, ROWS[1], LEFT, end) });
    svg.set(parts[2], { d: path((x) => first(x) + second(x), ROWS[2], LEFT, FRONT) });
    bars.forEach((b, i) => { const h = Math.max(70 * back(thick, LIGHTS[i][1]), 1); svg.set(b, { y: 282 - h, height: h }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `Film **${thick} nm** thick | [d:green] comes back: ${say(back(thick, GREEN) * 100, 0)}%`);
  const move = (d) => { thick = snap(limit(d, 0, MOST), 5); };
  stage.handle({
    at: () => [MID, Y(thick)], way: 'upright', to: (x, y) => move((y - TOP) / (FOOT - TOP) * MOST),
    axes: [{ label: 'How thick the film is at the point', min: 0, max: MOST, step: 5, get: () => thick, set: move, say: (n) => `${n} nm` }],
  });
  const solve = (d) => () => { move(d); stage.update(); };
  const near = (d) => () => !stage.held && Math.abs(thick - d) <= 11;
  return {
    checks: { black: () => !stage.held && thick <= 20, first: near(GREEN / 4 / N), second: near(3 * GREEN / 4 / N) },
    solve: { black: solve(10), first: solve(100), second: solve(305) },
  };
});
