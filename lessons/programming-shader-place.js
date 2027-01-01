// The place becomes a color: what stands behind red, green and blue is pulled to another one, and a point says what one pixel works out.
visual('programming-shader-place', (stage) => {
  const W = 360, HIGH = 150, H = 320, CODE = 179, ROW = 58, WAYS = ['0.0', 'uv.x', '1.0 - uv.x', 'uv.y', '1.0 - uv.y', '1.0'];
  const light = [1, 3, 0], point = { x: 0.3, y: 0.4 }; // for each of the three lamps of a pixel, which of WAYS it has; the point's uv
  const values = () => { const { x, y } = point; return light.map((k) => [0, x, 1 - x, y, 1 - y, 1][k]); };

  const svg = stage.svg(W, H, 'A picture whose colors come from the place of each pixel, and below it the three lines of code that say how');
  const over = svg.group();
  const { number, write, glsl, pull } = stage.code(svg);
  const NAMES = ['red', 'green', 'blue'];
  const slots = NAMES.map((name, i) => number(`slot${i}`, `What ${name} is`, 'cda'[i], [0, WAYS.length - 1, 1, 26], () => light[i], (v) => { light[i] = v; }, (v) => WAYS[v]));
  for (const s of slots) s.chars = 10;
  const rows = NAMES.map((name, i) => [`half ${name}${' '.repeat(6 - name.length)}= `, slots[i], ';']);
  // What is in a slot is code, not a value, so the shader is made anew with it.
  const source = () => `vec4 shade(vec2 p) {\nvec2 uv = p / size;\n${glsl(rows.map(([a, s, b]) => [a, WAYS[s.get()], b]))}\nreturn vec4(red, green, blue, 1.);\n}\nvec3 color(vec2 p) { return shade(p).rgb; }`;
  let shown = source();
  const paint = stage.shader({ height: HIGH, values: { size: [W, HIGH] }, code: shown });
  const grip = over.add('circle', { r: 11, style: 'stroke:#000;stroke-width:5' }), inner = over.add('circle', { r: 11, style: 'stroke:#fff;stroke-width:2.5' });
  const bars = NAMES.map((_, i) => over.add('rect', { x: 262, y: CODE - 9 + i * ROW, height: 18, rx: 4, class: `${'cda'[i]} solid plain` }));
  const rails = NAMES.map((_, i) => over.add('rect', { x: 262, y: CODE - 9 + i * ROW, width: 60, height: 18, rx: 4, class: `${'cda'[i]}` }));
  const marks = NAMES.map((_, i) => over.add('text', { x: 355, y: CODE + 5 + i * ROW, class: 'end' }));

  function draw() {
    const now = source();
    if (now !== shown) paint.code(shown = now);
    for (const c of [grip, inner]) svg.set(c, { cx: point.x * W, cy: point.y * HIGH });
    values().forEach((v, i) => { svg.set(bars[i], { width: 60 * v }); svg.set(marks[i], {}, v.toFixed(1)); });
    write(CODE, rows, ROW);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [point.x * W, point.y * HIGH],
    to: (x, y) => { point.x = limit(snap(x / W, 0.1), 0, 1); point.y = limit(snap(y / HIGH, 0.1), 0, 1); },
    axes: [{ label: 'The pixel, from left to right', min: 0, max: 1, step: 0.1, get: () => point.x, set: (v) => { point.x = v; } }, { label: 'The pixel, from top to bottom', min: 0, max: 1, step: 0.1, get: () => point.y, set: (v) => { point.y = v; } }],
  });
  stage.numbers(() => `uv = (${point.x.toFixed(1)}, ${point.y.toFixed(1)}) | color (${values().map((v) => v.toFixed(1)).join(', ')})`);
  const put = (...list) => { list.forEach((v, i) => { light[i] = v; }); };
  const same = (...list) => list.every((v, i) => light[i] === v);
  return {
    checks: {
      yellow: () => { const [r, g, b] = values(); return r >= 0.9 && g >= 0.9 && b <= 0.1; },
      gray: () => light[0] === light[1] && light[1] === light[2] && light[0] >= 1 && light[0] <= 4,
      two: () => same(1, 0, 2),
    },
    solve: {
      yellow: () => { Object.assign(point, { x: 1, y: 1 }); stage.update(); },
      gray: () => { put(1, 1, 1); stage.update(); },
      two: () => { put(1, 0, 2); stage.update(); },
    },
    film: {
      yellow: async (film) => { await film.move([point.x * W, point.y * HIGH], [W - 2, HIGH - 2], 1.3); },
      gray: async (film) => { await pull(film, slots[1], 1); await pull(film, slots[2], 1); },
      two: async (film) => { await pull(film, slots[1], 0); await pull(film, slots[2], 2); },
    },
  };
});
