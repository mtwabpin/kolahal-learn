// A glass cube of 10 cm that is filled layer by layer, and a narrow glass with the same water.
visual('primary-measuring-liter', (stage) => {
  const CM = 11, CX = 104, FOOT = 266, GX = 296, RADIUS = 4; // units for a centimeter, the front corner of the cube, the glass and its radius in cm
  const C = Math.cos(TAU / 12), S = 0.5;
  let layers = 4;
  const ml = () => layers * 100, inGlass = () => ml() / (Math.PI * RADIUS * RADIUS); // how high it stands in the glass, in cm
  const put = (v) => { layers = limit(Math.round(v), 0, 10); };
  /** A point of the cube: a and b cm along the two lower edges from the front corner, and c cm up. */
  const P = (a, b, c) => `${round(CX + (b - a) * C * CM, 1)} ${round(FOOT - ((a + b) * S + c) * CM, 1)}`;

  const svg = stage.svg(360, 286, 'A glass cube with water in it, and a narrow glass with the same water');
  svg.add('path', { d: `M${P(10, 0, 0)}L${P(10, 10, 0)}L${P(0, 10, 0)}M${P(10, 10, 0)}L${P(10, 10, 10)}`, class: 'f dashed' });
  const walls = svg.group(), top = svg.add('path', { class: 'a area bold' }), tiles = svg.add('path', { class: 'a', style: 'stroke-width:.8' });
  svg.add('path', { d: `M${P(0, 0, 0)}L${P(10, 0, 0)}L${P(10, 0, 10)}L${P(0, 0, 10)}ZL${P(0, 10, 0)}L${P(0, 10, 10)}L${P(0, 0, 10)}M${P(10, 0, 10)}L${P(10, 10, 10)}L${P(0, 10, 10)}`, class: 'f bold' });
  svg.add('text', { x: 50, y: 262, class: 'middle' }, '10 cm');
  svg.add('text', { x: 158, y: 262, class: 'middle' }, '10 cm');
  // The glass: 8 cm wide, 20 cm tall, in the same size as the cube.
  const r = RADIUS * CM, level = (v) => FOOT - v / (Math.PI * RADIUS * RADIUS) * CM;
  const body = svg.add('path', { class: 'a area plain' }), face = svg.add('ellipse', { cx: GX, rx: r, ry: 9, class: 'a area bold' });
  svg.add('path', { d: `M${GX - r} 30V${FOOT}A${r} 9 0 0 0 ${GX + r} ${FOOT}V30`, class: 'f bold' });
  svg.add('ellipse', { cx: GX, cy: 30, rx: r, ry: 9, class: 'f bold' });
  for (let v = 200; v <= 1000; v += 200) {
    svg.add('path', { d: `M${GX - r} ${level(v)}h13`, style: 'stroke:var(--text);stroke-width:2' });
    svg.add('text', { x: GX - r - 6, y: level(v) + 5, class: 'end strong' }, v);
  }
  for (let v = 100; v < 1000; v += 200) svg.add('path', { d: `M${GX - r} ${level(v)}h8`, style: 'stroke:var(--text)' });
  svg.add('text', { x: GX - r - 6, y: 27, class: 'end strong' }, 'mL');
  const grip = svg.group();
  grip.add('circle', { r: 15, class: 'e halo', style: 'fill:var(--card);fill-opacity:.5' });
  grip.add('circle', { r: 10, class: 'e grip' });
  grip.add('path', { d: 'M-4 -2L0 -6L4 -2M-4 2L0 6L4 2', style: 'stroke:var(--card);stroke-width:2' });
  const many = svg.add('text', { x: CX, y: 24, class: 'strong middle' });
  stage.drawn(() => {
    walls.clear();
    // Each layer is 1 cm high. Two shades, so that they can be counted.
    for (let c = 0; c < layers; c++) walls.add('path', { d: `M${P(10, 0, c)}L${P(0, 0, c)}L${P(0, 10, c)}L${P(0, 10, c + 1)}L${P(0, 0, c + 1)}L${P(10, 0, c + 1)}Z`, class: 'a solid', style: `stroke:var(--card);stroke-width:1;fill-opacity:${c % 2 ? 0.45 : 0.65}` });
    svg.set(top, { d: `M${P(0, 0, layers)}L${P(10, 0, layers)}L${P(10, 10, layers)}L${P(0, 10, layers)}Z` });
    let d = '';
    for (let n = 1; n < 10; n++) d += `M${P(n, 0, layers)}L${P(n, 10, layers)}M${P(0, n, layers)}L${P(10, n, layers)}`;
    svg.set(tiles, { d });
    for (const e of [top, tiles, body, face]) svg.show(e, layers > 0);
    const y = FOOT - inGlass() * CM;
    svg.set(body, { d: `M${GX - r} ${y}V${FOOT}A${r} 9 0 0 0 ${GX + r} ${FOOT}V${y}Z` });
    svg.set(face, { cy: y });
    svg.set(grip.root, { transform: `translate(${CX} ${FOOT - layers * CM})` });
    svg.set(many, {}, layers === 10 ? '1 liter' : `${layers} ${layers === 1 ? 'layer' : 'layers'}`);
  });
  stage.numbers(() => `[a:${layers}] × 100 = **${ml()} mL**${layers === 10 ? ' = **1 L**' : ''}`);
  stage.handle({
    at: () => [CX, FOOT - layers * CM], to: (_, y) => put((FOOT - y) / CM), way: 'upright',
    axes: [{ label: 'Layers of water', min: 0, max: 10, step: 1, get: () => layers, set: put, say: (v) => `${v} layers, ${v * 100} milliliters` }],
  });
  const set = (v) => () => { put(v); stage.update(); };
  return { checks: { one: () => !stage.held && layers === 1, half: () => !stage.held && layers === 5, full: () => !stage.held && layers === 10 }, solve: { one: set(1), half: set(5), full: set(10) } };
});
