// A circle on a screen of any shape: a finger pulls the corner of the screen, and what the place is divided by decides whether the sun stays round.
visual('programming-shader-aspect', (stage) => {
  const W = 360, HIGH = 200, H = 298, CX = 180, CY = 100, SIDE = 0.4;
  let wide = 300, high = 140, way = 0; // the screen, and which of BY divides
  const BY = ['size', 'size.y', 'min(size.x, size.y)'];
  const by = () => [[wide, high], [high, high], Array(2).fill(Math.min(wide, high))][way];

  const svg = stage.svg(W, H, 'A screen with a sun on it, whose corner can be pulled, and below it the code that paints the sun');
  const over = svg.group(), frame = over.add('rect', { rx: 2, class: 'bold', style: 'stroke:var(--text)' });
  const axes = [over.add('line', { class: 'dashed', style: 'stroke:var(--text)' }), over.add('line', { class: 'dashed', style: 'stroke:var(--text)' })];
  const ends = [over.add('text', { class: 'end strong' }), over.add('text', { class: 'end strong' })];
  const halo = over.add('circle', { r: 14, class: 'e halo' }), grip = over.add('circle', { r: 8, class: 'e grip' });
  const { write, glsl } = stage.code(svg);
  const rows = () => [['float2 uv = (p - 0.5 * size)'], [`    / ${BY[way]};`], [`if (length(uv) < ${SIDE}) return gold;`]];
  const source = () => `vec4 gold;\nvec4 shade(vec2 p) {\n${glsl(rows())}\nreturn vec4(mix(card, a, .45), 1.);\n}
vec3 color(vec2 p) {
  gold = vec4(b / max(b.r, max(b.g, b.b)), 1.);
  p -= vec2(${CX}., ${CY}.) - .5 * size;
  if (any(lessThan(p, vec2(0))) || any(greaterThan(p, size))) return card;
  // Four places in each pixel, for a soft edge.
  vec2 e = vec2(px * .25, -px * .25);
  return (shade(p + e.xx) + shade(p + e.xy) + shade(p + e.yx) + shade(p + e.yy)).rgb / 4.;
}`;
  let shown = source();
  const paint = stage.shader({ height: HIGH, values: { size: [wide, high], a: 'a', b: 'b', card: 'card' }, code: shown });

  function draw() {
    const now = source();
    if (now !== shown) paint.code(shown = now);
    paint.set({ size: [wide, high] });
    const x = CX - wide / 2, y = CY - high / 2, [bx, by_] = by();
    svg.set(frame, { x, y, width: wide, height: high });
    svg.set(axes[0], { x1: x, x2: x + wide, y1: CY, y2: CY });
    svg.set(axes[1], { x1: CX, x2: CX, y1: y, y2: y + high });
    svg.set(ends[0], { x: x + wide - 6, y: CY - 6 }, round(wide / 2 / bx));
    svg.set(ends[1], { x: CX - 5, y: y + high - 7 }, round(high / 2 / by_));
    for (const g of [halo, grip]) svg.set(g, { cx: x + wide, cy: y + high });
    write(226, rows(), 29);
  }
  stage.drawn(draw);
  const setWide = (v) => { wide = limit(snap(v, 20), 80, 320); }, setHigh = (v) => { high = limit(snap(v, 20), 80, 180); };
  stage.handle({
    at: () => [CX + wide / 2, CY + high / 2],
    to: (x, y) => { setWide((x - CX) * 2); setHigh((y - CY) * 2); },
    axes: [{ label: 'Width of the screen', min: 80, max: 320, step: 20, get: () => wide, set: setWide }, { label: 'Height of the screen', min: 80, max: 180, step: 20, get: () => high, set: setHigh }],
  });
  const sun = () => by().map((v) => round(v * SIDE * 2));
  stage.numbers(() => `Screen: ${wide} × ${high} | [b:Sun:] ${sun()[0]} wide, ${sun()[1]} high`);
  stage.choice({ label: 'What the place is divided by', options: ['size', 'size.y', 'min'], get: () => way, set: (i) => { way = i; } });
  const isRound = () => sun()[0] === sun()[1];
  return {
    checks: {
      square: () => way === 0 && isRound(),
      wide: () => way > 0 && wide >= high * 2,
      narrow: () => way > 0 && high >= wide * 2 && sun()[0] <= wide,
    },
    solve: {
      square: () => { way = 0; wide = high = 140; stage.update(); },
      wide: () => { way = 1; wide = 300; high = 140; stage.update(); },
      narrow: () => { way = 2; wide = 80; high = 180; stage.update(); },
    },
  };
});
