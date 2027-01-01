// A hair between two glass plates: the wedge of air under yellow light has stripes. They are counted under a loupe, and the hair is moved along.
visual('engineering-physics-interference-hair', (stage) => {
  // In millimeters: the light of a sodium lamp, and the two hairs.
  // The stripes are yellow in every theme, as that light is.
  const WAVE = 589e-6, HAIRS = [['A fine hair', 0.0589], ['A thick hair', 0.08835]], NEAR = 20, FAR = 60, SHOWN = 4;
  let hair = 0, far = 30, mark = 3;
  /** From one dark stripe to the next: there the air gets half a wave thicker. */
  const step = () => WAVE * far / (2 * HAIRS[hair][1]);
  const most = () => Math.floor(SHOWN / step() + 1e-6);

  const W = 360, H = 306, LEFT = 20, MM = 80, PLATE = 104, EDGE = 24, LONG = 4.9, X = (mm) => LEFT + mm * MM;
  const svg = stage.svg(W, H, 'Two glass plates from the side, held apart at one end by a hair, and below the stripes near the edge where they touch');
  const beams = [0, 1, 2].map(() => svg.arrow('b'));
  svg.add('text', { x: EDGE, y: 16, class: 'b' }, 'yellow light, 589 nm');
  const upper = svg.add('path', { class: 'a area' });
  svg.add('rect', { x: EDGE - 6, y: PLATE, width: W - EDGE - 2, height: 12, rx: 2, class: 'a area' });
  const round_ = svg.add('circle', { class: 'e dot' }), halo = svg.add('circle', { class: 'e halo' });
  // The stripes: one that repeats, as wide as the step.
  const TOP = 172, FOOT = 248, shade = svg.add('linearGradient', { id: 'hair-stripes', gradientUnits: 'userSpaceOnUse', spreadMethod: 'repeat', x1: LEFT, y1: 0, y2: 0 });
  for (let i = 0; i <= 12; i++) shade.append(svg.add('stop', { offset: i / 12, style: 'stop-color:#ffc53d', 'stop-opacity': round(Math.sin(Math.PI * i / 12) ** 2, 3) }));
  svg.add('path', { d: `M${EDGE} ${PLATE + 14}L${LEFT} ${TOP - 20}M${EDGE + 14} ${PLATE + 14}L${X(SHOWN)} ${TOP - 20}`, class: 'f dashed' });
  for (const fill of ['#000', 'url(#hair-stripes)']) svg.add('rect', { x: LEFT, y: TOP, width: SHOWN * MM, height: FOOT - TOP, style: `fill:${fill};stroke:none` });
  for (let i = 0; i <= SHOWN * 10; i++) svg.add('line', { x1: X(i / 10), x2: X(i / 10), y1: TOP - 3, y2: TOP - (i % 10 ? i % 5 ? 7 : 10 : 13), class: 'f' });
  for (let i = 1; i <= SHOWN; i++) svg.add('text', { x: X(i) + (i === SHOWN ? 8 : 0), y: TOP - 17, class: i === SHOWN ? 'end' : 'middle' }, i === SHOWN ? '4 mm' : i);
  const line = svg.add('line', { y1: TOP - 13, y2: FOOT + 16, class: 'c bold' }), HOLD = FOOT + 26;
  const grip = [svg.add('circle', { cy: HOLD, r: 8, class: 'c grip' }), svg.add('circle', { cy: HOLD, r: 14, class: 'c halo' })];
  const name = svg.add('text', { y: HOLD + 5, class: 'c strong' });

  const place = () => { const r = hair ? 15 : 10; return [EDGE + far * LONG, PLATE - r, r]; };
  function draw() {
    const [x, y, r] = place(), rise = (y - r - PLATE) / (x - EDGE), end = W - 8, on = (px) => PLATE + rise * (px - EDGE);
    svg.set(upper, { d: `M${EDGE - 6} ${PLATE}L${end} ${round(on(end), 1)}v-12L${EDGE - 6} ${PLATE - 12}Z` });
    beams.forEach((b, i) => { const at = EDGE + 50 + i * 26; b.to(at, 24, at, on(at) - 16); });
    svg.set(round_, { cx: x, cy: y, r });
    svg.set(halo, { cx: x, cy: y, r: r + 6 });
    svg.set(shade, { x2: LEFT + step() * MM });
    const m = X(mark * step()), left = m > 250;
    svg.set(line, { x1: m, x2: m });
    for (const e of grip) svg.set(e, { cx: m });
    svg.set(name, { x: m + (left ? -22 : 22), class: `c strong ${left ? 'end' : ''}` }, `dark stripe ${mark}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:Stripe ${mark}] at ${say(mark * step())} mm | [e:Hair] at ${far} mm`);
  const keep = () => { mark = limit(mark, 0, most()); };
  const slide = (mm) => { far = Math.round(limit(mm, NEAR, FAR)); keep(); }, count = (n) => { mark = Math.round(n); keep(); };
  stage.handle({
    at: () => place().slice(0, 2), way: 'sideways', to: (x) => slide((x - EDGE) / LONG),
    axes: [{ label: 'The hair, from the edge where the plates touch', min: NEAR, max: FAR, step: 1, get: () => far, set: slide, say: (n) => `${n} mm` }],
  });
  stage.handle({
    at: () => [X(mark * step()), HOLD], way: 'sideways', to: (x) => count((x - LEFT) / MM / step()),
    axes: [{ label: 'The dark stripe', min: 0, max: 60, step: 1, get: () => mark, set: count }],
  });
  stage.choice({ label: 'The hair', options: HAIRS.map(([n]) => n), get: () => hair, set: (i) => { hair = i; keep(); } });
  const solve = (k, mm) => () => { hair = k; slide(mm); count(10); stage.update(); };
  return {
    checks: { tenth: () => hair === 0 && mark === 10, slide: () => hair === 0 && mark === 10 && far === FAR, thick: () => hair === 1 && mark === 10 && far === FAR },
    solve: { tenth: () => { hair = 0; count(10); stage.update(); }, slide: solve(0, FAR), thick: solve(1, FAR) },
  };
});
