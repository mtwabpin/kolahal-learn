// A distance with a sign: a point in a field of distances to a circle, with lines of equal distance. Below 0 is inside.
visual('programming-shape-distance', (stage) => {
  const W = 360, HIGH = 200, H = 312, C = [180, 100];
  let radius = 60;
  const point = { x: 300, y: 55 }, away = () => Math.hypot(point.x - C[0], point.y - C[1]), d = () => away() - radius;

  const svg = stage.svg(W, H, 'A circle with lines of equal distance around it and in it, a point with its distance to the edge, and the code');
  const clip = svg.add('clipPath', { id: 'shape-distance-cut' }), cut = svg.group({ 'clip-path': 'url(#shape-distance-cut)' }), over = svg.group();
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: HIGH }));
  const { number, write, glsl, pull } = stage.code(svg);
  const R = number('radius', 'The number that is taken away', 'c', [20, 120, 5, 8], () => radius, (v) => { radius = v; });
  const rows = [['float d = length(p - c) - ', R, ';'], ['if (d < 0.0) return inside;'], ['return outside;']];
  const paint = stage.shader({
    height: HIGH, values: { radius, c: C, red: 'c', blue: 'a', card: 'card', ink: 'text' },
    code: `vec4 inside, outside;\nvec4 shade(vec2 p) {\n${glsl(rows)}\n}
vec3 color(vec2 p) {
  inside = vec4(mix(card, red, .55), 1.); outside = vec4(mix(card, blue, .3), 1.);
  // The lines: one for every 20 of distance, and a heavy one where it is 0.
  float d = length(p - c) - radius, line = abs(fract(d / 20. + .5) - .5) * 20.;
  return mix(mix(shade(p).rgb, ink, .3 * (1. - smoothstep(.4, 1.2, line))), ink, 1. - smoothstep(1.2, 2., abs(d)));
}`,
  });
  over.add('circle', { cx: C[0], cy: C[1], r: 3, class: 'dot' });
  const ring = cut.add('circle', { class: 'b dashed' }), arrow = over.arrow('b bold');
  const halo = over.add('circle', { r: 14, class: 'b halo' }), grip = over.add('circle', { r: 8, class: 'b grip' }), name = over.add('text', { class: 'strong' });

  function draw() {
    paint.set({ radius });
    const l = away(), [ux, uy] = l > 1e-6 ? [(point.x - C[0]) / l, (point.y - C[1]) / l] : [1, 0], near = [C[0] + ux * radius, C[1] + uy * radius];
    svg.set(ring, { cx: point.x, cy: point.y, r: Math.abs(d()) });
    arrow.to(point.x, point.y, ...near);
    for (const g of [halo, grip]) svg.set(g, { cx: point.x, cy: point.y });
    const right = point.x > 285;
    svg.set(name, { x: point.x + (right ? -18 : 18), y: limit(point.y + (point.y < 100 ? -10 : 22), 16, HIGH - 6), class: right ? 'strong end' : 'strong' }, `d ${is(d(), 1)}`);
    write(222, rows, 34);
  }
  stage.drawn(draw);
  /** A finger that is near the edge gets onto it exactly. */
  const settle = () => { const l = away(), k = radius / l; if (Math.abs(d()) < 3 && Math.abs((point.y - C[1]) * k) <= 95) [point.x, point.y] = C.map((c, i) => c + ([point.x, point.y][i] - c) * k); };
  const X = (v) => { point.x = limit(snap(v, 5), 5, W - 5); }, Y = (v) => { point.y = limit(snap(v, 5), 5, HIGH - 5); };
  stage.handle({ at: () => [point.x, point.y], to: (x, y) => { X(x); Y(y); settle(); },
    axes: [{ label: 'The point, from left to right', min: 5, max: W - 5, step: 5, get: () => point.x, set: X }, { label: 'The point, from top to bottom', min: 5, max: HIGH - 5, step: 5, get: () => point.y, set: Y }] });
  stage.numbers(() => `To the middle: ${say(away(), 1)} | minus [c:${radius}] | [b:d ${is(d(), 1)}]`);
  return {
    checks: { deep: () => away() < 1, edge: () => Math.abs(d()) < 0.05, grow: () => radius > 60 && Math.abs(d() + 30) < 0.05 },
    solve: {
      deep: () => { [point.x, point.y] = C; stage.update(); },
      edge: () => { Object.assign(point, { x: C[0] + radius, y: C[1] }); stage.update(); },
      grow: () => { Object.assign(point, { x: 240, y: 100 }); radius = 90; stage.update(); },
    },
    film: { grow: (film) => pull(film, R, 90) },
  };
});
