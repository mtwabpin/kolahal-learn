// One ball in a room with one window, made of chalk, glossy paint or polished steel. On the right the room from above: a finger walks around the ball, and on the left is what one sees from there.
visual('pictures-shade-shine', (stage) => {
  const W = 360, SIZE = 216, H = 232, MID = [290, 108], R = 24, WALK = 52, OUT = 88, WINDOW = -60, DOT = 0, DEG = Math.PI / 180;
  let eye = 0, kind = 0; // where one stands, in degrees around the ball: 0 is in front, more is to the right
  const NAMES = ['Chalk', 'Glossy paint', 'Steel'];
  const shine = () => (WINDOW + eye) / 2; // a mirror throws the window to the eye where it faces half way between the two
  const at = (deg, r) => [MID[0] + r * Math.sin(deg * DEG), MID[1] + r * Math.cos(deg * DEG)], n = (p) => p.map((v) => round(v, 1)).join(' ');
  const svg = stage.svg(W, H, 'On the left a ball as it is seen, on the right the room from above with the ball, the window and you');
  const paint = stage.shader({
    x: 0, y: 8, width: SIZE, height: SIZE, values: { eye: 0, kind: 0, card: 'card' },
    code: `float box(vec2 a, vec2 half_, float soft) { vec2 d = smoothstep(half_ + soft, half_ - soft, abs(a)); return d.x * d.y; }
float turned(float a) { return mod(a + 3.14159265, 6.2831853) - 3.14159265; }
// What comes from the room out of a direction, seen through a mirror that is rough by soft.
vec3 room(vec3 d, float soft) {
  float az = turned(atan(d.x, d.z) - radians(${WINDOW}.)), el = asin(clamp(d.y, -1., 1.));
  vec3 wall = vec3(.17, .16, .2), floor_ = vec3(.36, .29, .23), c = mix(floor_, wall, smoothstep(-.32 - soft, -.28 + soft, el));
  c = mix(c, vec3(.5, .48, .5), smoothstep(.75 - soft, .8 + soft, el));
  c = mix(c, vec3(.2, .32, .42), box(vec2(turned(atan(d.x, d.z) - 1.9), el + .02), vec2(.2, .36), .01 + soft));
  float w = box(vec2(az, el), vec2(.3, .3), .012 + soft) * min(1., .09 / (soft * soft + .09));
  w *= 1. - (1. - smoothstep(.012, .03, min(abs(az), abs(el)))) * step(soft, .05);
  return c + vec3(1.5, 1.45, 1.3) * w;
}
vec3 color(vec2 p) {
  vec2 q = (p - ${SIZE / 2}.) * vec2(1., -1.) / 76.;
  float r = length(q), s = sin(eye), c = cos(eye);
  vec3 x = vec3(c, 0., -s), v = vec3(s, 0., c), light = vec3(sin(radians(${WINDOW}.)), 0., cos(radians(${WINDOW}.)));
  vec3 n = x * q.x + vec3(0., q.y, 0.) + v * sqrt(max(0., 1. - r * r)), m = reflect(-v, n);
  float k = dot(n, light), day = pow(clamp((k + .12) / 1.12, 0., 1.), 1.1);
  vec3 dull = vec3(.93, .9, .85) * (.9 * day + .07 + .05 * (1. - n.y)), b;
  if (kind < .5) b = dull; else if (kind < 1.5) b = dull * vec3(.3, .55, .62) + room(m, .1) * .42; else b = room(m, 0.) * .92;
  // The red dot is painted on the ball, a little below its middle.
  vec3 dot_ = vec3(sin(radians(${DOT}.)) * .88, -.47, cos(radians(${DOT}.)) * .88);
  b = mix(b, vec3(.75, .12, .16) * (.35 + .65 * day), smoothstep(.085, .07, length(n - normalize(dot_))));
  vec3 back = vec3(.13, .12, .16) * (1.25 - length(q) * .25);
  b = mix(b, back, smoothstep(-px, px, (r - 1.) * 76.));
  b = pow(clamp(b, 0., 1.), vec3(.72));
  vec2 e = abs(p - ${SIZE / 2}.) - ${SIZE / 2 - 14}.;
  return mix(b, card, smoothstep(-px, px, length(max(e, 0.)) - 14.));
}`,
  });
  svg.add('circle', { cx: MID[0], cy: MID[1], r: WALK, class: 'f dashed' });
  const [w1, w2] = [WINDOW - 13, WINDOW + 13].map((d) => at(d, OUT));
  const beam = svg.add('path', { class: 'b bold' }), sight = svg.add('path', { class: 'e bold' });
  svg.add('circle', { cx: MID[0], cy: MID[1], r: R, class: 'f area' });
  svg.add('path', { d: `M${n(w1)}L${n(w2)}`, class: 'b', style: 'stroke-width:7' });
  const faces = svg.add('circle', { r: 4.5, class: 'b dot' }), spot = svg.add('circle', { r: 4.5, class: 'e dot' }), [dx, dy] = at(DOT, R);
  svg.add('circle', { cx: dx, cy: dy, r: 4, class: 'c dot' });
  svg.add('text', { x: 222, y: 216, class: 'b' }, 'window');
  const halo = svg.add('circle', { r: 15, class: 'a halo' }), grip = svg.add('circle', { r: 9, class: 'a grip' }), you = svg.add('text', { class: 'a strong middle' }, 'you');
  function draw() {
    paint.set({ eye: eye * DEG, kind });
    const p = at(eye, WALK), m = at(shine(), R), w = at(WINDOW, OUT), f = at(WINDOW, R);
    for (const e of [halo, grip]) svg.set(e, { cx: p[0], cy: p[1] });
    svg.set(you, { x: p[0], y: p[1] + 30 });
    svg.set(beam, { d: `M${n(w)}L${n(kind ? m : f)}` });
    svg.set(sight, { d: `M${n(m)}L${n(p)}` });
    svg.show(sight, kind > 0); svg.show(spot, kind > 0); svg.show(faces, kind < 2);
    svg.set(faces, { cx: f[0], cy: f[1] });
    svg.set(spot, { cx: m[0], cy: m[1] });
  }
  stage.drawn(draw);
  const put = (v) => { eye = limit(snap(v, 2), -56, 120); };
  stage.handle({ at: () => at(eye, WALK), to: (x, y) => { const d = Math.atan2(x - MID[0], y - MID[1]) / DEG; put(d < -148 ? 120 : d); }, axes: [{ label: 'Where you stand, around the ball', min: -56, max: 120, step: 2, get: () => eye, set: put, say: (v) => `${say(v)} degrees` }] });
  stage.numbers(() => `[a:You walked]: ${Math.abs(eye)}° | ${kind ? `[e:the highlight moved]: ${say(Math.abs(eye) / 2)}°` : '[b:the bright side moved]: 0°'}`);
  stage.choice({ label: 'What the ball is made of', options: NAMES, get: () => kind, set: (v) => { kind = v; } });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: {
      chalk: () => !stage.held && kind === 0 && eye >= 40 && eye <= 66,
      dot: () => !stage.held && kind === 1 && Math.abs(shine() - DOT) <= 4,
      steel: () => !stage.held && kind === 2 && eye >= 76,
    },
    solve: { chalk: go(() => { kind = 0; eye = 50; }), dot: go(() => { kind = 1; eye = 60; }), steel: go(() => { kind = 2; eye = 84; }) },
  };
});
