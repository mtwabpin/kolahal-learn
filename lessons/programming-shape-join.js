// Two drops and one distance: min, max, one cut out of the other, and a smooth minimum that melts them together.
visual('programming-shape-join', (stage) => {
  const W = 360, HIGH = 200, H = 308, R = 48;
  const drops = [{ x: 125, y: 100 }, { x: 245, y: 100 }];
  let way = 0, k = 20;
  const to = ({ x, y }, [px, py]) => Math.hypot(px - x, py - y) - R, join = (a, b) => [Math.min(a, b), Math.max(a, b), Math.max(a, -b), Math.min(a, b) - Math.max(k - Math.abs(a - b), 0) ** 2 / (4 * k)][way];
  const gap = () => Math.hypot(drops[0].x - drops[1].x, drops[0].y - drops[1].y), middle = () => [(drops[0].x + drops[1].x) / 2, (drops[0].y + drops[1].y) / 2];

  const svg = stage.svg(W, H, 'Two round drops that are joined in one of four ways, and the code that joins them');
  const over = svg.group();
  const { number, write, glsl, pull } = stage.code(svg);
  const K = number('k', 'How far apart they begin to melt', 'e', [10, 120, 10, 12], () => k, (v) => { k = v; });
  const rows = () => [[['float d = min(a, b);']], [['float d = max(a, b);']], [['float d = max(a, -b);']],
    [['float k = ', K, ';'], ['float h = max(k - abs(a - b), 0.0);'], ['float d = min(a, b) - h*h / (4.0*k);']]][way];
  const source = () => `float join_(float a, float b) {\n${glsl(rows()).replace('float k = k;', 'float k = k_;')}\nreturn d; }
vec3 color(vec2 p) {
  float d = join_(length(p - one) - ${R}., length(p - two) - ${R}.), line = abs(fract(d / 16. + .5) - .5) * 16.;
  vec3 out_ = mix(mix(card, a, .14), ink, d > 0. ? .16 * (1. - smoothstep(.3, 1.1, line)) : 0.);
  return mix(mix(card, a, .8), out_, smoothstep(-px, px, d));
}`;
  let shown = source();
  const values = () => ({ one: [drops[0].x, drops[0].y], two: [drops[1].x, drops[1].y], k_: k });
  const paint = stage.shader({ height: HIGH, values: { ...values(), a: 'a', card: 'card', ink: 'text' }, code: shown });
  const rims = drops.map((_, i) => over.add('circle', { r: R, class: `${'bc'[i]} dashed` })), dot = over.add('circle', { r: 5, class: 'e dot' });
  const grips = drops.map((_, i) => [over.add('circle', { r: 14, class: `${'bc'[i]} halo` }), over.add('circle', { r: 8, class: `${'bc'[i]} grip` })]);
  const names = drops.map((_, i) => over.add('text', { class: `${'bc'[i]} middle strong` }, 'ab'[i]));

  function draw() {
    const now = source();
    if (now !== shown) paint.code(shown = now);
    paint.set(values());
    drops.forEach(({ x, y }, i) => {
      for (const g of [rims[i], ...grips[i]]) svg.set(g, { cx: x, cy: y });
      svg.set(names[i], { x, y: y < 40 ? y + 31 : y - 20 });
    });
    const [x, y] = middle();
    svg.set(dot, { cx: x, cy: y });
    write(222, rows(), 34);
  }
  stage.drawn(draw);
  drops.forEach((p, i) => {
    const X = (v) => { p.x = limit(snap(v, 5), 15, W - 15); }, Y = (v) => { p.y = limit(snap(v, 5), 15, HIGH - 15); };
    stage.handle({ at: () => [p.x, p.y], to: (x, y) => { X(x); Y(y); }, axes: [{ label: `Drop ${'ab'[i]} across`, min: 15, max: W - 15, step: 5, get: () => p.x, set: X }, { label: `Drop ${'ab'[i]} down`, min: 15, max: HIGH - 15, step: 5, get: () => p.y, set: Y }] });
  });
  const at = () => { const m = middle(); return drops.map((p) => to(p, m)); };
  stage.numbers(() => { const [a, b] = at(); return `At the [e:dot]: [b:a ${is(a, 1)}] | [c:b ${is(b, 1)}] | **d ${is(join(a, b), 1)}**`; });
  stage.choice({ label: 'How they are joined', options: ['min', 'max', 'cut', 'melt'], get: () => way, set: (i) => { way = i; } });
  return {
    checks: {
      lens: () => way === 1 && gap() < R * 1.6,
      moon: () => way === 2 && gap() >= 15 && gap() <= R * 1.6,
      melt: () => way === 3 && at()[0] >= 5 && join(...at()) < -1,
    },
    solve: {
      lens: () => { way = 1; Object.assign(drops[1], { x: 180, y: 100 }); stage.update(); },
      moon: () => { way = 2; Object.assign(drops[1], { x: 165, y: 90 }); stage.update(); },
      melt: () => { way = 3; Object.assign(drops[1], { x: 245, y: 100 }); k = 90; stage.update(); },
    },
    film: {
      lens: async (film) => { await film.press('max', 0.2); await film.move([245, 100], [180, 100], 1); },
      moon: (film) => film.press('cut', 1),
      melt: async (film) => { await film.press('melt', 0.1); await film.move([180, 100], [245, 100], 0.9); await pull(film, K, 90); },
    },
  };
});
