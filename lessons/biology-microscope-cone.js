// What decides how fine a microscope sees: the cone of light that its front lens takes in. A finger opens the cone, and another enlarges the picture by its
// scale bar. The picture is calculated: a pattern of rows comes through a lens only if its rows are at least a wavelength / (2 NA) apart, and fainter near that limit.
visual('biology-microscope-cone', (stage) => {
  const WAVE = 0.55, ROWS = [0.53, 0.25], OIL = 1.515; // all in µm: green light, and how far apart the rows of the two shells are
  let side = 0.25, oil = 0, zoom = 6; // the sine of half the cone's angle; units of the drawing for 1 µm
  const na = () => (oil ? OIL : 1) * side, finest = () => WAVE / (2 * na()), times = () => zoom / 6 * 1000;
  /** How much contrast of rows that far apart is left in the picture, 0 to 1: the modulation transfer of a perfect lens with a light from all sides. */
  const left = (apart) => { const v = finest() / apart; return v >= 1 ? 0 : 2 / Math.PI * (Math.acos(v) - v * Math.sqrt(1 - v * v)); };

  const W = 360, H = 326, MID = 180, SPOT = 136, R = 108, TOP = 166, TALL = 116, LOW = 303, LEFT = 24, BAR = 5;
  const svg = stage.svg(W, H, 'A cone of light from a point on the slide into the front lens, and the calculated picture of two shells with rows of holes');
  const drop = svg.add('path', { class: 'b area plain' }), cone = svg.add('path', { class: 'e area plain' });
  const edges = [svg.add('path', { class: 'e bold' }), svg.add('path', { class: 'e bold' })];
  svg.add('path', { d: `M${MID - R} ${SPOT}A${R} ${R} 0 0 1 ${MID + R} ${SPOT}`, class: 'f dashed' });
  const lens = svg.add('path', { class: 'f area bold' });
  svg.add('rect', { x: 10, y: SPOT, width: 340, height: 6, rx: 3, class: 'f area' });
  svg.add('circle', { cx: MID, cy: SPOT, r: 4, class: 'e solid plain' });
  svg.add('text', { x: 12, y: SPOT - 8 }, 'slide');
  const between = svg.add('text', { x: 348, y: SPOT - 8, class: 'end' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  const paint = stage.shader({
    x: 10, y: TOP, width: 340, height: TALL,
    values: { zoom: 6, blur: 1, coarse: 0, coarser: 0, fine: 0, card: 'card', text: 'text' },
    code: `float shell(vec2 m, float mid) { // 1 inside a shell with round ends, soft at its edge as the lens leaves it
  vec2 q = vec2(abs(m.x - mid) - 8.5, m.y);
  float d = length(vec2(max(q.x, 0.), q.y)) - 3.6;
  return 1. - smoothstep(-blur * .6 - .05, blur * .6 + .05, d);
}
vec3 color(vec2 p) {
  vec2 m = (p - vec2(170., ${TALL / 2}.)) / zoom;
  float a = shell(m, -12.9), b = shell(m, 12.9), k = 6.28319 / ${ROWS[0]}, pixel = px / zoom;
  float c = cos(k * m.y) + cos(k * (.5 * m.y + .866025 * m.x)) + cos(k * (.5 * m.y - .866025 * m.x));
  float second = cos(k * 1.73205 * m.x) + cos(k * (.866025 * m.x + 1.5 * m.y)) + cos(k * (.866025 * m.x - 1.5 * m.y));
  float seen = 1. - smoothstep(.35, .5, pixel / ${ROWS[1]});
  float holes = .34 * coarse * c + .16 * coarser * second, lines = .8 * fine * seen * cos(6.28319 / ${ROWS[1]} * (m.x * .98 + m.y * .2));
  float ink = .1 + a * (.42 - .36 * holes) + b * (.42 - .36 * lines);
  return mix(card, text, clamp(ink, 0., 1.));
}`,
  });
  svg.add('rect', { x: 10, y: TOP, width: 340, height: TALL, rx: 2, class: 'f' });
  const bar = svg.add('path', { class: 'd heavy', style: 'stroke-linecap:butt' }), barName = svg.add('text', { class: 'd strong' }, `${BAR} µm`);
  const pull = [svg.add('circle', { cy: LOW, r: 14, class: 'd halo' }), svg.add('circle', { cy: LOW, r: 8, class: 'd grip' })];

  const edge = () => [MID + R * side, SPOT - R * Math.sqrt(1 - side * side)];
  function draw() {
    const [x, y] = edge(), other = 2 * MID - x, up = 12 + 14 * side;
    svg.set(cone, { d: `M${MID} ${SPOT}L${x} ${y}L${other} ${y}Z` });
    svg.set(edges[0], { d: `M${MID} ${SPOT}L${x} ${y}` });
    svg.set(edges[1], { d: `M${MID} ${SPOT}L${other} ${y}` });
    svg.set(lens, { d: `M${other} ${y}H${x}Q${MID} ${y - 2 * up} ${other} ${y}Z` });
    svg.show(drop, Boolean(oil));
    svg.set(drop, { d: `M${other - 6} ${y}H${x + 6}Q${x + 10} ${SPOT} ${x + 26} ${SPOT}H${other - 26}Q${other - 10} ${SPOT} ${other - 6} ${y}Z` });
    svg.set(between, { class: oil ? 'b strong end' : 'end' }, oil ? 'oil' : 'air');
    for (const g of grip) svg.set(g, { cx: x, cy: y });
    // The contrast is raised, as a camera does, so that faint rows can be seen.
    paint.set({ zoom, blur: finest(), coarse: Math.sqrt(left(ROWS[0])), coarser: Math.sqrt(left(ROWS[0] / Math.sqrt(3))), fine: Math.sqrt(left(ROWS[1])) });
    const end = LEFT + BAR * zoom;
    svg.set(bar, { d: `M${LEFT} ${LOW}H${end}M${LEFT} ${LOW - 6}v12` });
    svg.set(barName, { x: end + 20, y: LOW + 5 });
    for (const g of pull) svg.set(g, { cx: end });
  }
  stage.drawn(draw);
  const micro = (v) => `${v < 1 ? round(v, 2) : round(v, 1)} µm`;
  stage.numbers(() => `[e:Opening] NA **${say(na(), 2)}** | finest rows **${micro(finest())}** apart | enlarged about **${say(Math.round(times() / 100) * 100)}** times`);
  const open = (v) => { side = limit(snap(v, 0.01), 0.1, 0.95); }, enlarge = (v) => { zoom = limit(snap(v, 0.5), 6, 24); };
  stage.handle({ at: edge, to: (x) => open((x - MID) / R), way: 'sideways', axes: [{ label: 'The edge of the cone of light', min: 0.1, max: 0.95, step: 0.01, get: () => side, set: open, say: () => `NA ${say(na())}` }] });
  stage.handle({ at: () => [LEFT + BAR * zoom, LOW], to: (x) => enlarge((x - LEFT) / BAR), way: 'sideways', axes: [{ label: 'How much the picture is enlarged', min: 6, max: 24, step: 0.5, get: () => zoom, set: enlarge, say: () => `${say(Math.round(times() / 100) * 100)} times` }] });
  stage.choice({ label: 'Between the slide and the lens', options: ['Air', 'Oil'], get: () => oil, set: (i) => { oil = i; } });
  const go = (...to) => () => { [side, oil, zoom] = to; stage.update(); };
  return {
    checks: { large: () => !stage.held && zoom >= 23 && finest() > ROWS[0], coarse: () => !stage.held && left(ROWS[0]) > 0.1, fine: () => !stage.held && left(ROWS[1]) > 0.06 },
    solve: { large: go(0.25, 0, 24), coarse: go(0.75, 0, 24), fine: go(0.93, 1, 24) },
  };
});
