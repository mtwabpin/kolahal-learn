// Two hikers walk toward the same place from both sides, always equally far from it. A gauge at each edge says how high each is.
// What the land does at the place itself decides whether they end at one height, at two, or at none.
visual('math-limit-from-two-sides', (stage) => {
  const W = 360, TOP = 26, GROUND = 236, MIDDLE = W / 2, UNIT = 42, WIDE = 3, LEAST = 0.02, START = 2;
  const LIST = [
    { name: 'Step', low: 0, high: 5, f: (x) => (x < 0 ? 1 + 0.12 * x * x : 3 + 0.12 * x * x) },
    { name: 'Kink', low: 0, high: 5, f: (x) => (x < 0 ? 3 + 0.8 * x : 3 - x / 4) },
    { name: '1/x²', low: 0, high: 5, f: (x) => 1 / (x * x) },
    { name: '1/x', low: -5, high: 5, f: (x) => 1 / x },
  ];
  let which = 0, d = START; // the land, and how far both are from the place
  const f = (x) => LIST[which].f(x);
  const X = (x) => MIDDLE + x * UNIT, Y = (y) => { const { low, high } = LIST[which]; return GROUND - (y - low) / (high - low) * (GROUND - TOP); };

  const svg = stage.svg(W, 286, 'Land seen from the side, with two hikers who walk toward the same place, and a gauge for the height of each');
  const land = svg.group();
  // The land goes on above the picture, so it fades out there instead of ending in a flat top.
  const fade = svg.add('linearGradient', { id: 'two-sides-fade', x1: 0, y1: 0, x2: 0, y2: 1 });
  for (const [at, strength] of [[0, 1], [0.3, 1], [1, 0]]) svg.set(fade.appendChild(document.createElementNS(SVG, 'stop')), { offset: at, style: `stop-color:var(--card);stop-opacity:${strength}` });
  svg.add('rect', { x: X(-WIDE), y: TOP - 9, width: 2 * WIDE * UNIT, height: 44, class: 'plain', style: 'fill:url(#two-sides-fade)' });
  const over = svg.group();

  /** The land from one x to another, as a filled shape down to the ground. */
  function ground(from, to) {
    const top = Array.from({ length: 121 }, (_, i) => from + (to - from) * i / 120).map((x) => `${X(x).toFixed(1)} ${limit(Y(f(x)), TOP - 6, GROUND).toFixed(1)}`);
    land.add('path', { d: `M${X(from)} ${GROUND}L${top.join('L')}L${X(to)} ${GROUND}Z`, class: 'f area plain' });
    // The surface only where it is in the picture.
    const seen = top.filter((p) => { const y = Number(p.split(' ')[1]); return y > TOP - 6 && y < GROUND; });
    if (seen.length > 1) land.add('path', { d: `M${seen.join('L')}`, class: 'f bold' });
  }
  function hiker(x, color, edge) {
    const h = f(x), px = X(x), py = Y(h), up = py < TOP, down = py > GROUND, there = !up && !down, y = limit(py, TOP, GROUND), out = edge < MIDDLE ? 1 : -1;
    // The gauge.
    over.add('line', { x1: edge, x2: edge, y1: TOP, y2: GROUND, class: 'grid', style: 'stroke-width:6' });
    over.add('line', { x1: edge, x2: edge, y1: Y(0), y2: y, class: color, style: 'stroke-width:6' });
    over.add('text', { x: edge - out * 10, y: limit(y + (h < 0 ? 20 : -9), 14, GROUND + 18), class: `${color} strong ${out > 0 ? '' : 'end'}` }, say(h, 1));
    if (there) {
      over.add('line', { x1: edge + out * 5, x2: px - out * 9, y1: py, y2: py, class: `${color} dashed` });
      over.add('path', { d: `M${px - 4} ${py}L${px} ${py - 9}L${px + 4} ${py}M${px} ${py - 9}V${py - 18}M${px - 5} ${py - 12}L${px} ${py - 16}L${px + 5} ${py - 12}`, class: `${color} bold` });
      over.add('circle', { cx: px, cy: py - 23, r: 5, class: `${color} solid` });
    } else {
      // Out of the picture: an arrow says which way.
      const s = up ? -1 : 1, tip = up ? TOP - 12 : GROUND + 8;
      over.add('path', { d: `M${px} ${tip - s * 22}V${tip}M${px - 5} ${tip - s * 6}L${px} ${tip}L${px + 5} ${tip - s * 6}`, class: `${color} bold` });
    }
    over.add('line', { x1: px, x2: px, y1: there ? py + 2 : GROUND, y2: 252, class: `${color} dashed` });
  }
  function draw() {
    land.clear();
    over.clear();
    ground(-WIDE, -1e-3);
    ground(1e-3, WIDE);
    over.add('line', { x1: X(-WIDE), x2: X(WIDE), y1: Y(0), y2: Y(0), class: 'axis' });
    over.add('line', { x1: MIDDLE, x2: MIDDLE, y1: TOP - 6, y2: 252, class: 'e dashed' });
    over.add('text', { x: MIDDLE, y: 281, class: 'e strong middle' }, 'x = 0');
    hiker(-d, 'a', 18);
    hiker(d, 'b', W - 18);
    over.add('circle', { cx: X(-d), cy: 252, r: 14, class: 'a halo' });
    over.add('circle', { cx: X(-d), cy: 252, r: 8, class: 'a grip' });
    over.add('circle', { cx: X(d), cy: 252, r: 4, class: 'b solid' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:From the left] ${is(f(-d))} | [b:From the right] ${is(f(d))}`);
  const near = (v) => { d = limit(snap(v, 0.02), LEAST, WIDE); };
  stage.handle({
    at: () => [X(-d), 252], way: 'sideways', to: (x) => near((MIDDLE - x) / UNIT),
    axes: [{ label: 'How far both are from the place', min: LEAST, max: WIDE, step: 0.02, get: () => d, set: near }],
  });
  stage.choice({ label: 'The land', options: LIST.map((l) => l.name), get: () => which, set: (i) => { which = i; d = START; } });
  const go = (i) => () => { which = i; d = 0.06; stage.update(); }, close = (i) => () => which === i && d < 0.11;
  return {
    checks: { step: close(0), kink: close(1), both: () => which === 2 && f(d) > 100 + 1e-9, apart: close(3) },
    solve: { step: go(0), kink: go(1), both: go(2), apart: go(3) },
  };
});
