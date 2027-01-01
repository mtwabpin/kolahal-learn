// One tile, many times: floor says which tile a pixel is in, fract where in it, and a hash gives each tile a number of its own.
visual('programming-shape-repeat', (stage) => {
  const W = 360, HIGH = 200, H = 312;
  let tile = 60, own = 0;
  const point = { x: 75, y: 100 };
  const id = () => [Math.floor(point.x / tile), Math.floor(point.y / tile)], q = () => [point.x / tile - id()[0], point.y / tile - id()[1]];
  // Whole numbers only, so that the page and the graphics chip get the same: each chip rounds a sine a little differently.
  const hash = ([x, y]) => { const h = (x * 17 + y * 43 + 11) % 101; return (h * h + 29 * h) % 101 / 101; };

  const svg = stage.svg(W, H, 'A floor of tiles with a dot in each, a point in one of them, and the code');
  const over = svg.group(), frame = over.add('rect', { class: 'e heavy' });
  const halo = over.add('circle', { r: 14, class: 'e halo' }), grip = over.add('circle', { r: 8, class: 'e grip' });
  const { number, write, glsl, pull } = stage.code(svg);
  const T = number('size', 'How large a tile is', 'a', [30, 120, 10, 14], () => tile, (v) => { tile = v; });
  const rows = [['float tile = ', T, ';'], ['float2 id = floor(p / tile);'], ['float2 q = fract(p / tile);']];
  const paint = stage.shader({
    height: HIGH, values: { size: tile, own, a: 'a', c: 'c', card: 'card', line: 'muted' },
    code: `float hash(vec2 i) { float h = mod(i.x * 17. + i.y * 43. + 11., 101.); return mod(h * h + 29. * h, 101.) / 101.; }
vec3 color(vec2 p) {\n${glsl(rows)}
  float n = own > .5 ? hash(id) : .5, d = (length(q - .5) - mix(.08, .44, n)) * tile;
  vec2 rim = min(q, 1. - q) * tile;
  vec3 ground = mix(mix(card, a, .12), line, .5 * (1. - smoothstep(.3, 1.1, min(rim.x, rim.y))));
  return mix(mix(a, c, own > .5 ? n : 0.), ground, smoothstep(-px, px, d));
}`,
  });

  function draw() {
    paint.set({ size: tile, own });
    const [i, j] = id();
    svg.set(frame, { x: i * tile + 1, y: j * tile + 1, width: tile - 2, height: Math.min(tile - 2, HIGH - j * tile - 2) });
    for (const g of [halo, grip]) svg.set(g, { cx: point.x, cy: point.y });
    write(222, rows, 34);
  }
  stage.drawn(draw);
  const X = (v) => { point.x = limit(snap(v, 5), 5, W - 5); }, Y = (v) => { point.y = limit(snap(v, 5), 5, HIGH - 5); };
  stage.handle({ at: () => [point.x, point.y], to: (x, y) => { X(x); Y(y); },
    axes: [{ label: 'The point across', min: 5, max: W - 5, step: 5, get: () => point.x, set: X }, { label: 'The point down', min: 5, max: HIGH - 5, step: 5, get: () => point.y, set: Y }] });
  stage.numbers(() => `p = (${point.x}, ${point.y}) | id = (${id().join(', ')}) | q = (${q().map((v) => v.toFixed(2)).join(', ')})${own ? ` | n ${is(hash(id()))}` : ''}`);
  stage.choice({ label: 'The dots', options: ['All alike', 'A number each'], get: () => own, set: (i) => { own = i; } });
  /** The tiles whose middle is seen, the one with the largest number first. */
  const seen = () => { const out = []; for (let y = 0; (y + 0.5) * tile < HIGH; y++) for (let x = 0; (x + 0.5) * tile < W; x++) out.push([x, y]); return out.sort((a, b) => hash(b) - hash(a)); };
  const put = ([x, y]) => { X((x + 0.5) * tile); Y((y + 0.5) * tile); };
  return {
    checks: {
      four: () => tile === 90,
      middle: () => id().join() === '3,1' && q().every((v) => Math.abs(v - 0.5) < 0.08),
      large: () => own === 1 && hash(id()) >= hash(seen()[0]) - 0.03,
    },
    solve: {
      four: () => { tile = 90; stage.update(); },
      middle: () => { tile = 90; put([3, 1]); stage.update(); },
      large: () => { own = 1; put(seen()[0]); stage.update(); },
    },
    film: { four: (film) => pull(film, T, 90) },
  };
});
