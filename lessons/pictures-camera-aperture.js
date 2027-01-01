// An evening picture with leaves in front, a child, and lamps far behind. A finger opens the blades of the aperture and moves the distance that is sharp.
// How wide each point gets on the sensor is calculated for a lens of 85 mm and a sensor 36 mm wide. The time follows, so that the brightness stays the same.
visual('pictures-camera-aperture', (stage) => {
  const F = 85, SENSOR = 36, NAMES = ['2', '2.8', '4', '5.6', '8', '11', '16', '22'], TIMES = [500, 250, 125, 60, 30, 15, 8, 4], THINGS = [1.2, 2, 20], NEAR = 1, FAR = 30, LIMIT = 0.17;
  let stop = 4, focus = 2; // which of NAMES, and the distance that is sharp in meters
  const number = (k = stop) => 2 ** ((k + 2) / 2), wide = () => F / number(); // 2, 2.83, 4, 5.66, …: each passes half the light of the one before
  /** How wide a point at [d] meters gets on the sensor, in mm. */
  const blur = (d) => wide() * Math.abs(d - focus) / d * F / (focus * 1000 - F);

  const W = 360, H = 322, LEFT = 8, TOP = 2, WIDE = 344, TALL = 178, U = WIDE / SENSOR, CX = 60, CY = 252, R = 46, LINE = 268, X0 = 140, X1 = 344;
  const svg = stage.svg(W, H, 'A picture of a child behind leaves with lamps far away, the blades of an aperture, and a line with the distances that are sharp');
  const along = (d) => X0 + (X1 - X0) * Math.log(d / NEAR) / Math.log(FAR / NEAR), from = (x) => NEAR * (FAR / NEAR) ** ((x - X0) / (X1 - X0));
  // Each leaf: its middle, and the cosine and sine of its angle.
  const LEAVES = Array.from({ length: 11 }, (_, k) => { const a = -1.1 + 0.42 * (k * 2.7 % 5), m = k < 6 ? [6 + k * 15, 172 - 13 * (k * 1.7 % 4)] : [262 + (k - 6) * 20, 166 - 17 * (k * 2.3 % 3)]; return `vec4(${[...m, Math.cos(a), Math.sin(a)].map((v) => v.toFixed(4)).join(', ')})`; });
  const paint = stage.shader({
    x: LEFT, y: TOP, width: WIDE, height: TALL, values: { near: 1, mid: 1, far: 1 },
    code: `const vec4 LEAF[11] = vec4[11](${LEAVES.join(', ')});
vec3 back(vec2 p) {
  vec3 c = mix(vec3(.02, .03, .1), vec3(.3, .13, .12), smoothstep(0., 120., p.y));
  float soft = far + 1.;
  c = mix(c, vec3(.008, .014, .03), smoothstep(-soft, soft, p.y - 104. - 12. * sin(p.x * .03) - 5. * sin(p.x * .11)));
  for (int i = 0; i < 15; i++) { // lamps: each spreads the same light over its spot, so a large spot is paler
    float k = float(i), h = fract(sin(k * 12.9898) * 43758.5453);
    vec2 d = p - vec2(12. + k * 23.2, 84. + 40. * h - 14. * mod(k, 2.));
    float a = atan(d.y, d.x), e = 6.28319 / 7., r = length(d) * mix(1., cos(mod(a, e) - e / 2.) * 1.05, .7); // seven blades
    float size = max(far, 1.3);
    vec3 tint = mix(vec3(1., .5, .14), vec3(1., .8, .45), fract(h * 7.));
    c += tint * min(70. / (size * size), 9.) * (1. - smoothstep(size - .7, size + .7, r));
  }
  return c;
}
vec4 over(vec4 a, vec3 c, float on) { return mix(a, vec4(c, 1.), on); }
float oval(vec2 p, vec2 c, vec2 r) { return step(length((p - c) / r), 1.); }
vec4 child(vec2 p) {
  p -= vec2(172., 0.);
  vec4 c = vec4(0.);
  float body = oval(p, vec2(0., 190.), vec2(62., 62.));
  c = over(c, mod(p.y, 14.) < 7. ? vec3(.75, .7, .6) : vec3(.1, .28, .5), body);
  c = over(c, vec3(.42, .2, .11), step(abs(p.x), 11.) * step(100., p.y) * step(p.y, 138.));
  c = over(c, vec3(.03, .018, .014), oval(p, vec2(0., 76.), vec2(45., 49.)));
  c = over(c, vec3(.55, .28, .16), oval(p, vec2(0., 86.), vec2(35., 40.)));
  c = over(c, vec3(.03, .018, .014), oval(p, vec2(-6., 50.), vec2(37., 17.)));
  for (int i = 0; i < 2; i++) { float s = float(i) * 2. - 1.;
    c = over(c, vec3(.8), oval(p, vec2(s * 14., 84.), vec2(7., 5.)));
    c = over(c, vec3(.02), oval(p, vec2(s * 14., 84.), vec2(3.8, 4.6)));
    c = over(c, vec3(.03), oval(p, vec2(s * 14., 73.), vec2(8., 1.6))); }
  c = over(c, vec3(.35, .05, .06), oval(p, vec2(0., 106.), vec2(12., 5.)) * step(105., p.y));
  c = over(c, vec3(.35, .15, .08), oval(p, vec2(0., 95.), vec2(3.5, 2.2)));
  return c;
}
vec4 leaves(vec2 p) {
  vec4 c = vec4(0.);
  for (int i = 0; i < 11; i++) {
    vec4 l = LEAF[i];
    vec2 q = p - l.xy;
    if (dot(q, q) > 790.) continue;
    q = vec2(dot(q, l.zw), q.y * l.z - q.x * l.w);
    float w = 11. * (1. - q.x * q.x / 784.);
    float on = step(abs(q.x), 28.) * step(abs(q.y), w);
    c = over(c, mix(vec3(.04, .2, .05), vec3(.12, .36, .07), fract(float(i) * .37)) * (abs(q.y) < .9 ? 1.9 : 1.), on);
  }
  return c;
}
vec3 color(vec2 p) {
  vec4 m = vec4(0.), n = vec4(0.);
  float u = max(mid, .45), v = max(near, .45);
  // Far from the child and the leaves their light can't get here, and most of the work is saved.
  bool some = abs(p.x - 172.) < 63. + u && p.y > 26. - u, more = p.y > 103. - v;
  // A pixel gets light through every point of the opening. What is nearly sharp needs fewer of them.
  int a = some ? (u < 1.5 ? 16 : 56) : 0, b = more ? (v < 1.5 ? 16 : 56) : 0;
  vec2 o = vec2(1., 0.);
  for (int i = 0; i < max(a, b); i++) {
    float k = float(i) + .5;
    if (i < a) m += child(p + o * sqrt(k / float(a)) * u);
    if (i < b) n += leaves(p + o * sqrt(k / float(b)) * v);
    o = vec2(o.x * -.737369 - o.y * .675490, o.x * .675490 - o.y * .737369); // on by the golden angle
  }
  m /= float(max(a, 1)); n /= float(max(b, 1));
  vec3 c = back(p) * (1. - m.a) + m.rgb;
  c = c * (1. - n.a) + n.rgb;
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}`,
  });
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: TALL, rx: 2, class: 'f' });
  // The aperture: seven blades that swing in over the lens.
  svg.add('circle', { cx: CX, cy: CY, r: R + 8, class: 'f solid plain', style: 'fill-opacity:.35' });
  const opening = svg.add('path', { class: 'b area', style: 'fill-opacity:.55' }), blades = Array.from({ length: 7 }, () => svg.add('path', { class: 'f', style: 'fill:color-mix(in srgb, var(--muted) 45%, var(--card));stroke:var(--card);stroke-width:1' }));
  svg.add('circle', { cx: CX, cy: CY, r: R + 7, class: 'f heavy' });
  const grip = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  // The distances.
  svg.add('path', { d: `M${X0 - 8} ${LINE}H${X1 + 8}`, class: 'axis' });
  const zone = svg.add('path', { class: 'd heavy', style: 'stroke-width:10;stroke-opacity:.5;stroke-linecap:butt' });
  ['leaves', 'child', 'lamps'].forEach((n, i) => { const x = along(THINGS[i]); svg.add('path', { d: `M${x} ${LINE - 9}V${LINE + 9}`, class: 'f bold' }); svg.add('text', { x: x + [-8, 0, 0][i], y: LINE - 18 - (i === 1 ? 18 : 0), class: 'middle' }, n); });
  svg.add('path', { d: `M${along(2)} ${LINE - 31}V${LINE - 11}`, class: 'f' });
  const meters = svg.add('text', { y: LINE + 42, class: 'd strong middle' }), pull = [svg.add('circle', { cy: LINE, r: 14, class: 'd halo' }), svg.add('circle', { cy: LINE, r: 8, class: 'd grip' })];
  /** How far out the handle sits: on the edge of the opening. */
  const out = (k = stop) => 7 + (R - 7) * (7 - k) / 7, edge = () => R * number(0) / number();

  function draw() {
    const r = edge(), corner = (k, q) => { const a = k / 7 * TAU - 0.5; return `${round(CX + q * Math.cos(a), 1)} ${round(CY + q * Math.sin(a), 1)}`; };
    svg.set(opening, { d: `M${Array.from({ length: 7 }, (_, k) => corner(k, r)).join('L')}Z` });
    blades.forEach((b, k) => svg.set(b, { d: `M${corner(k, r)}L${corner(k + 1, r)}L${corner(k + 1.75, R + 5)}L${corner(k + 1.1, R + 5)}L${corner(k + 0.6, R + 5)}Z` }));
    const gx = CX + Math.cos(-0.6) * out(), gy = CY + Math.sin(-0.6) * out();
    for (const e of grip) svg.set(e, { cx: gx, cy: gy });
    const [near, mid, far] = THINGS.map((d) => blur(d) * U / 2);
    paint.set({ near, mid, far });
    // From where to where a point stays smaller than LIMIT on the sensor.
    const k = LIMIT * (focus * 1000 - F) / (wide() * F), a = focus / (1 + k), b = k >= 1 ? 1e6 : focus / (1 - k);
    svg.set(zone, { d: `M${along(Math.max(a, NEAR)) - (a < NEAR ? 8 : 0)} ${LINE}H${Math.max(along(Math.min(b, FAR)) + (b > FAR ? 8 : 0), along(Math.max(a, NEAR)) + 2)}` });
    for (const e of pull) svg.set(e, { cx: along(focus) });
    svg.set(meters, { x: limit(along(focus), 160, 336) }, `${say(focus, focus < 4 ? 1 : 0)} m`);
  }
  const turn = (v) => { stop = limit(Math.round(v), 0, 7); }, aim = (v) => { focus = limit(v < 4 ? snap(v, 0.1) : Math.round(v), 1, 30); };
  stage.drawn(draw);
  stage.numbers(() => `[b:Aperture] f/${NAMES[stop]} | Open for 1/${TIMES[stop]} s`);
  const C = Math.cos(-0.6), S = Math.sin(-0.6);
  stage.handle({ at: () => [CX + C * out(), CY + S * out()], to: (x, y) => turn(7 - ((x - CX) * C + (y - CY) * S - 7) / (R - 7) * 7), axes: [{ label: 'Close the aperture', min: 0, max: 7, step: 1, get: () => stop, set: turn, say: (v) => `f/${NAMES[v]}` }] });
  stage.handle({ at: () => [along(focus), LINE], way: 'sideways', to: (x) => { const v = from(x); aim(THINGS.find((d) => Math.abs(along(d) - x) < 6) ?? v); }, axes: [{ label: 'The distance that is sharp', min: 1, max: 30, step: 0.1, get: () => focus, set: aim, say: (v) => `${say(v, 1)} meters` }] });
  const go = (s, f) => () => { stop = s; focus = f ?? focus; stage.update(); };
  return {
    checks: { melt: () => !stage.held && stop === 0 && blur(2) < 0.2, front: () => !stage.held && stop === 0 && blur(1.2) < 0.15, all: () => !stage.held && THINGS.every((d) => blur(d) <= LIMIT) },
    solve: { melt: go(0, 2), front: go(0, 1.2), all: go(7, 2) },
    film: { all: async (f) => { await f.set(1, 2); await f.set(0, 7); } },
  };
});
