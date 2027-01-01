// Light on a ball: a finger takes the sun around it. The arrows are the normals, and the brightness of a point is its normal times the way to the sun.
visual('programming-space-normal', (stage) => {
  const W = 360, HIGH = 200, H = 312, C = [180, 100], R = 72, TURN = 180 / 170; // degrees for each unit that the sun is away from the middle
  const NORMAL = [0.6, 0, -0.8], MARK = [C[0] + R * NORMAL[0], C[1]]; // z goes away from you, into the picture
  const sun = { x: -80, y: -60 };
  let least = 0;
  const angle = () => Math.min(180, Math.hypot(sun.x, sun.y) * TURN), way = () => { const a = angle() * Math.PI / 180, l = Math.hypot(sun.x, sun.y) || 1; return [Math.sin(a) * sun.x / l, Math.sin(a) * sun.y / l, -Math.cos(a)]; };
  const dot = () => way().reduce((s, v, i) => s + v * NORMAL[i], 0);

  const svg = stage.svg(W, H, 'A ball with small arrows that stand on it, lit by a sun that can be moved around it, and the code for the light');
  const over = svg.group();
  for (let k = 0; k < 10; k++) { const a = (k + 0.5) / 10 * TAU, [x, y] = [Math.cos(a), Math.sin(a)]; over.arrow('f').to(C[0] + R * x, C[1] + R * y, C[0] + (R + 18) * x, C[1] + (R + 18) * y, 7); }
  const n = over.arrow('d bold');
  n.to(...MARK, MARK[0] + 34, MARK[1]);
  over.add('circle', { cx: MARK[0], cy: MARK[1], r: 5, class: 'd dot' });
  over.add('text', { x: MARK[0] + 40, y: MARK[1] + 5, class: 'd strong' }, 'n');
  const rays = over.add('path', { class: 'b bold' }), halo = over.add('circle', { r: 15, class: 'b halo' }), disc = over.add('circle', { r: 9, class: 'b grip' }), where = over.add('text', { class: 'middle', style: 'fill:#fff;stroke:#0008' });
  const { number, write, glsl, pull } = stage.code(svg);
  const A = number('least', 'The least light', 'a', [0, 0.5, 0.05, 14], () => least, (v) => { least = v; }, (v) => v.toFixed(2));
  const rows = [['half light = dot(n, sun);'], ['light = max(light, ', A, ');'], ['return half4(gold * light, 1.0);']];
  const paint = stage.shader({
    height: HIGH, values: { sun: way(), least, b: 'b', card: 'card', ink: 'text' },
    code: `vec4 shade(vec3 n, vec3 gold) {\n${glsl(rows)}\n}
vec3 color(vec2 p) {
  vec3 night = (dot(card, vec3(1)) < dot(ink, vec3(1)) ? card : ink) * .6;
  vec2 q = (p - vec2(${C})) / ${R}.;
  // On a ball, the normal is the way from its middle to the place.
  vec3 n = vec3(q, -sqrt(max(0., 1. - dot(q, q))));
  return mix(shade(n, b / max(b.r, max(b.g, b.b))).rgb, night, smoothstep(-px, px, (length(q) - 1.) * ${R}.));
}`,
  });

  function draw() {
    paint.set({ sun: way(), least });
    const x = C[0] + sun.x, y = C[1] + sun.y, back = angle() > 90;
    svg.set(rays, { d: Array.from({ length: 8 }, (_, k) => { const a = k / 8 * TAU, p = (r) => `${round(x + r * Math.cos(a), 1)} ${round(y + r * Math.sin(a), 1)}`; return `M${p(13)}L${p(19)}`; }).join(''), 'stroke-dasharray': null });
    for (const g of [halo, disc]) svg.set(g, { cx: x, cy: y });
    svg.set(disc, { 'fill-opacity': back ? 0.25 : 1 });
    svg.set(where, { x: limit(x, 40, W - 40), y: y > 160 ? y - 24 : y + 34 }, angle() < 4 ? 'beside you' : back ? 'behind it' : 'in front');
    write(222, rows, 34);
  }
  stage.drawn(draw);
  const X = (v) => { sun.x = limit(snap(v, 5), -165, 165); }, Y = (v) => { sun.y = limit(snap(v, 5), -85, 85); };
  stage.handle({ at: () => [C[0] + sun.x, C[1] + sun.y], to: (x, y) => { X(x - C[0]); Y(y - C[1]); },
    axes: [{ label: 'The sun, from left to right', min: -165, max: 165, step: 5, get: () => sun.x, set: X }, { label: 'The sun, up and down', min: -85, max: 85, step: 5, get: () => sun.y, set: Y }] });
  const at = (v) => say(v, 2);
  stage.numbers(() => { const [x, , z] = way(); return `[d:n] · [b:sun] ≈ 0.6 · ${x < -0.005 ? `(${at(x)})` : at(x)} ${z > 0.005 ? '−' : '+'} 0.8 · ${at(Math.abs(z))} ≈ **${at(dot())}**`; });
  const put = (x, y = 0) => { Object.assign(sun, { x, y }); };
  return {
    checks: {
      half: () => Math.abs(angle() - 90) <= 6,
      full: () => dot() >= 0.995,
      back: () => angle() >= 140 && least >= 0.2,
    },
    solve: { half: () => { put(-85); stage.update(); }, full: () => { put(35); stage.update(); }, back: () => { put(160); least = 0.3; stage.update(); } },
    film: {
      back: async (film) => { await film.move([C[0] + sun.x, C[1] + sun.y], [C[0] + 160, C[1]], 1); await pull(film, A, 0.3); },
    },
  };
});
