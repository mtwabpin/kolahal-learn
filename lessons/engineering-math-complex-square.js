// A square in the plane of z that a finger carries, and its image under a magnifying glass that always fills the glass. For z² the image of a small square is a square,
// turned and stretched by 2z. For x³/3 + iy it is a rectangle, and a square only where x is 1 or −1: there the Cauchy-Riemann equations hold.
visual('engineering-math-complex-square', (stage) => {
  const S = 168, TOP = 24, LX = 4, MID = S / 2, FAR = 2.2, GX = 272, GY = TOP + MID, GLASS = 82, N = 16;
  const KINDS = [
    { f: (x, y) => [x * x - y * y, 2 * x * y], d: (x, y) => [[2 * x, -2 * y], [2 * y, 2 * x]] },
    { f: (x, y) => [x ** 3 / 3, y], d: (x) => [[x * x, 0], [0, 1]] },
  ];
  let which = 0, z = [1, 0.6], side = 1.2;
  const kind = () => KINDS[which];
  const edges = () => { // the four sides from the corner down left on, counterclockwise
    const h = side / 2, c = [[-h, -h], [h, -h], [h, h], [-h, h]];
    return c.map((p, i) => Array.from({ length: N + 1 }, (_, k) => [0, 1].map((j) => p[j] + (c[(i + 1) % 4][j] - p[j]) * k / N)));
  };
  /** The place of the image, from the image of the middle. */
  const image = ([a, b]) => { const [p, q] = [kind().f(z[0] + a, z[1] + b), kind().f(...z)]; return [p[0] - q[0], p[1] - q[1]]; };
  /** How long the two sides of a tiny square become. */
  const sizes = () => { const [[a, b], [c, d]] = kind().d(...z); return [Math.hypot(a, c), Math.hypot(b, d)]; };
  const zero = () => !which && Math.hypot(...z) < 1e-6;
  /** How far the corners of the image are at most from those of the turned and stretched square 2z · h, as a part of its half diagonal: |h²| / |2zh|. */
  const off = () => (zero() ? 1 : side / Math.SQRT2 / (2 * Math.hypot(...z)));

  const svg = stage.svg(360, 198, 'On the left a square in the plane of z, on the right its image in a round magnifying glass');
  svg.add('rect', { x: LX, y: TOP, width: S, height: S, rx: 10, class: 'f area plain', style: 'fill-opacity:.1' });
  const X = (x) => LX + MID + x / FAR * MID, Y = (y) => TOP + MID - y / FAR * MID;
  for (const v of [-2, -1, 1, 2]) svg.add('path', { d: `M${X(v)} ${TOP}v${S}M${LX} ${Y(v)}h${S}`, class: 'grid' });
  svg.add('path', { d: `M${LX} ${Y(0)}h${S}M${X(0)} ${TOP}v${S}`, class: 'axis' });
  for (const v of [-2, -1, 1, 2]) svg.add('text', { x: X(v), y: Y(0) + 15, class: 'middle' }, say(v));
  svg.add('text', { x: LX + MID, y: 15, class: 'strong middle' }, 'z');
  svg.add('text', { x: GX, y: 15, class: 'strong middle' }, 'w, enlarged');
  svg.add('circle', { cx: GX, cy: GY, r: GLASS, class: 'f area', style: 'fill-opacity:.1' });
  const shape = () => ({ fill: svg.add('path', { class: 'e area plain' }), sides: ['a', 'b', 'a', 'b'].map((c) => svg.add('path', { class: `${c} bold` })), corner: svg.add('circle', { r: 4, class: 'e dot' }) });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), left = shape(), right = shape(), grip = svg.add('circle', { r: 5, class: 'e grip' }), center = svg.add('circle', { cx: GX, cy: GY, r: 3.5, class: 'e dot' });
  const lines = (into, list) => {
    const d = list.map((side_) => side_.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'));
    svg.set(into.fill, { d: `M${d.join('L')}Z` });
    d.forEach((s, i) => svg.set(into.sides[i], { d: `M${s}` }));
    svg.set(into.corner, { cx: list[1][N][0], cy: list[1][N][1] }); // up right
  };
  stage.drawn(() => {
    const own = edges(), there = own.map((e) => e.map(image)), most = Math.max(1e-12, ...there.flat().map((p) => Math.hypot(...p))), k = 68 / most;
    lines(left, own.map((e) => e.map(([a, b]) => [X(z[0] + a), Y(z[1] + b)])));
    lines(right, there.map((e) => e.map(([a, b]) => [GX + a * k, GY - b * k])));
    for (const g of [halo, grip]) svg.set(g, { cx: X(z[0]), cy: Y(z[1]) });
  });
  const turned = () => Math.round(Math.atan2(z[1], z[0]) * 360 / TAU);
  stage.numbers(() => {
    const [a, b] = sizes();
    if (which) return `[a:blue] sides × ${say(a)} | [b:yellow] sides × ${say(b)}`;
    return zero() ? '$2z$ = 0: no stretch and no angle' : `stretched × ${say(a)} | turned by ${say(turned())}° | ${off() < 0.05 ? '[d:' : '[c:'}off by ${say(off() * 100, 0)}%]`;
  });
  const put = (x, y) => {
    z = [x, y].map((v) => snap(limit(v, -2, 2), 0.05));
    const to = which ? Math.sign(x) : 0; // it catches where the image is turned by 90°, or is a square
    if (Math.abs(x - to) < 0.2) z[0] = to;
  };
  stage.choice({ label: 'The function', options: ['$w = z^2$', '$w = \\frac{x^3}{3} + iy$'], get: () => which, set: (i) => { if (i !== which) z = i ? [1.6, 0.6] : [1, 0.6]; which = i; } });
  stage.handle({ at: () => [X(z[0]), Y(z[1])], to: (x, y) => put((x - LX - MID) / MID * FAR, (TOP + MID - y) / MID * FAR), axes: ['to the right', 'up'].map((name, i) => ({
    label: `The square, ${name}`, min: -2, max: 2, step: 0.05, get: () => z[i], set: (v) => put(...(i ? [z[0], v] : [v, z[1]])) })) });
  stage.slider({ label: 'side of the square', min: 0.04, max: 1.2, step: 0.02, get: () => side, set: (v) => { side = round(v); } });
  const go = (i, at, s) => () => { which = i; z = at; side = s; stage.update(); };
  return {
    checks: {
      small: () => !stage.held && !which && off() < 0.05,
      quarter: () => !stage.held && !which && off() < 0.1 && Math.abs(turned() - 90) <= 4,
      place: () => !stage.held && which === 1 && side <= 0.2 && Math.abs(Math.abs(z[0]) - 1) < 0.026,
    },
    solve: { small: go(0, [1, 0.6], 0.08), quarter: go(0, [0, 1.4], 0.08), place: go(1, [1, 0.6], 0.08) },
    film: { place: async (f) => { if (!which) await f.set(0, 1); await f.set(2, 0.08); await f.set(1, 1, 0.6); await f.wait(0.5); } },
  };
});
