// The log: a board that stays in the water, a line with knots, and a glass that runs 28 seconds. The knots that run out in this time are the sea miles of an hour,
// because both are the same part: 14.4 m are to 28 s what 1852 m are to 3600 s.
visual('people-sea-log', (stage) => {
  const W = 360, H = 312, GLASS = 28, MILE = 1852, KNOT = MILE / 3600 * GLASS, X0 = 34, STEP = 26; // STEP: units from knot to knot
  let wind = 3, t = 0; // wind: how many knots the ship makes, and nobody says so. t: seconds
  const out = () => wind * t / GLASS, full = () => t === GLASS;
  const svg = stage.svg(W, H, 'A sailing ship pulls a line with knots from a board that floats in the water, beside a sandglass. Below, the way the ship goes in an hour');
  const SEA = 164;
  svg.add('path', { d: `M4 ${SEA}H356V202H4Z`, class: 'a area plain' });
  svg.add('path', { d: `M4 ${SEA}H356`, class: 'a bold' });
  // The board of the log: a quarter of a circle, with lead at its round side, so that it stands upright
  svg.add('path', { d: `M${X0} ${SEA - 9}L${X0 - 15} ${SEA + 12}A26 26 0 0 0 ${X0 + 15} ${SEA + 12}Z`, class: 'd area bold' });
  svg.add('text', { x: X0, y: SEA + 32, class: 'd middle' }, 'log');
  const line = svg.add('path', { class: 'd bold' }), knots = Array.from({ length: 9 }, () => svg.add('circle', { r: 5, class: 'd dot' }));
  const ship = svg.group();
  ship.add('path', { d: 'M0 -14L4 8Q6 14 14 14H54Q64 8 68 -14L50 -8H10Z', class: 'e area bold' });
  ship.add('path', { d: 'M36 -9V-74M36 -70Q54 -52 38 -34ZM36 -32Q58 -22 38 -12ZM18 -9V-52M18 -50Q32 -38 19 -26Z', class: 'e' });
  ship.add('circle', { cx: 34, cy: 2, r: 15, class: 'e halo' });
  ship.add('circle', { cx: 34, cy: 2, r: 10, class: 'e grip' });
  // The sandglass
  const GX = 326, GY = 42;
  svg.add('path', { d: `M${GX - 17} ${GY - 32}H${GX + 17}M${GX - 17} ${GY + 32}H${GX + 17}M${GX - 13} ${GY - 32}V${GY - 20}L${GX - 2} ${GY}L${GX - 13} ${GY + 20}V${GY + 32}M${GX + 13} ${GY - 32}V${GY - 20}L${GX + 2} ${GY}L${GX + 13} ${GY + 20}V${GY + 32}`, class: 'f bold' });
  const over = svg.add('path', { class: 'b solid plain' }), under = svg.add('path', { class: 'b solid plain' }), secs = svg.add('text', { x: GX - 24, y: GY + 5, class: 'b strong end' });
  // The hour
  const Y = 264;
  svg.add('text', { x: X0, y: Y - 26, class: 'strong' }, 'The same ship after one hour');
  svg.add('path', { d: `M${X0} ${Y}H${X0 + 10 * STEP}` + Array.from({ length: 11 }, (_, i) => `M${X0 + i * STEP} ${Y - 6}v12`).join(''), class: 'f' });
  for (const i of [0, 2, 4, 6, 8]) svg.add('text', { x: X0 + i * STEP, y: Y + 24, class: 'middle' }, i);
  svg.add('text', { x: X0 + 9 * STEP - 8, y: Y + 24 }, 'sea miles');
  const way = svg.add('path', { class: 'e heavy' }), dot = svg.add('circle', { cy: Y, r: 7, class: 'e dot' });

  function draw() {
    const stern = X0 + out() * STEP;
    svg.set(ship.root, { transform: `translate(${round(stern)} ${SEA - 12})` });
    const y0 = SEA - 9, y1 = SEA - 24, y = (x) => (stern > X0 ? y0 + (y1 - y0) * ((x - X0) / (stern - X0)) ** 2 : y0);
    svg.set(line, { d: `M${[0, .2, .4, .6, .8, 1].map((k) => { const x = X0 + k * (stern - X0); return `${round(x, 1)} ${round(k === 1 ? y1 : y(x), 1)}`; }).join('L')}` });
    knots.forEach((e, i) => { const x = X0 + (i + 1) * STEP, on = out() >= i + 1 - 1e-6; svg.show(e, on); if (on) svg.set(e, { cx: x, cy: y(x) }); });
    const left = 1 - t / GLASS, a = 11 * left, b = 11 * (1 - left);
    svg.set(over, { d: left > 0.01 ? `M${GX} ${GY - 1}L${GX - a} ${GY - 1 - 20 * left}H${GX + a}Z` : '' });
    svg.set(under, { d: left < 0.99 ? `M${GX - 12} ${GY + 31}H${GX + 12}V${GY + 31 - b * 0.7}L${GX} ${GY + 31 - b * 1.6}L${GX - 12} ${GY + 31 - b * 0.7}Z` : '' });
    svg.set(secs, {}, `${Math.round(t)} s`);
    for (const e of [way, dot]) svg.show(e, full());
    svg.set(way, { d: `M${X0} ${Y}H${X0 + wind * STEP}` });
    svg.set(dot, { cx: X0 + wind * STEP });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:line] ${Math.round(out() * KNOT)} m | [d:knots] ${Math.floor(out() + 1e-6)}${full() ? ` | [e:${wind} sea miles in an hour]` : ''}`);
  stage.slider({ label: 'Wind', color: 'a', min: 2, max: 9, get: () => wind, set: (v) => { if (v !== wind) { wind = v; t = 0; } }, say: (v) => ['a breath', 'light', 'gentle', 'moderate', 'fresh', 'strong', 'very strong', 'nearly a gale'][v - 2] });
  const pull = (x) => { const s = limit((x - 34 - X0) / STEP / wind * GLASS, 0, GLASS); t = GLASS - s < 1.2 ? GLASS : s; };
  stage.handle({
    at: () => [X0 + out() * STEP + 34, SEA - 10], to: pull, way: 'sideways',
    axes: [{ label: 'Seconds since the log was thrown', min: 0, max: GLASS, step: 1, get: () => t, set: (v) => { t = v; }, say: (v) => `${Math.round(v)} seconds` }],
  });
  const go = (w) => () => { wind = w; t = GLASS; stage.update(); }, end = (ok) => () => !stage.held && full() && ok(wind);
  return {
    checks: { first: end((w) => w === 3), more: end((w) => w >= 7), six: end((w) => w === 6) }, solve: { first: go(3), more: go(8), six: go(6) },
    film: {
      more: async (film) => { await film.set(0, 8); await film.set(1, GLASS); },
      six: async (film) => { await film.set(0, 6); await film.set(1, GLASS); },
    },
  };
});
