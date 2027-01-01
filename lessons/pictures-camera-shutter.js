// A ball thrown in front of a wall, and the picture that a camera takes of it. A finger pulls the ball along its path and sets how long the shutter is open.
// The picture is calculated: each of its points gets the ball's light for as long as the ball was there, and the wall's light for the rest.
visual('pictures-camera-shutter', (stage) => {
  // The throw lasts a second: 2.8 m to the side, and up with 4.9 m/s. 1 m is 100 units.
  const G = 9.81, SIDE = 2.8, UP = G / 2, M = 100, BALL = 0.24, OPEN = [500, 250, 125, 60, 30, 15, 8, 4, 2, 1], HOLE = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22', '32'];
  let at = 0.2, stop = 5; // the middle of the time that is open, and which of OPEN
  const long = () => 1 / OPEN[stop], start = () => at - long() / 2;
  const speed = (t) => Math.hypot(SIDE, UP - G * t);
  /** How far the ball gets while the shutter is open, in meters along its path. */
  const way = () => { let s = 0; for (let k = 0; k < 100; k++) s += speed(start() + (k + 0.5) / 100 * long()) * long() / 100; return s; };

  const W = 360, H = 318, LEFT = 6, TOP = 2, WIDE = 348, TALL = 200, X0 = 40, FLOOR = 176, LINE = 262, L0 = 20, L1 = 250;
  const place = (t) => [X0 + SIDE * M * t, FLOOR - (UP * t - G * t * t / 2) * M];
  const svg = stage.svg(W, H, 'A picture of a ball in flight in front of a brick wall, and below it a line of time with the part during which the shutter is open');
  const paint = stage.shader({
    x: LEFT, y: TOP, width: WIDE, height: TALL, values: { from: 0, open: 0.1 },
    code: `vec3 wall(vec2 p) {
  if (p.y > 184.) return mix(vec3(.16, .3, .07), vec3(.1, .2, .05), (p.y - 184.) / 20.);
  float row = floor(p.y / 15.);
  vec2 q = vec2(p.x + mod(row, 2.) * 17., p.y), in_ = vec2(mod(q.x, 34.), mod(q.y, 15.));
  float h = fract(sin(dot(vec2(floor(q.x / 34.), row), vec2(12.9898, 78.233))) * 43758.5453);
  return in_.x < 1.6 || in_.y < 1.6 ? vec3(.34, .32, .3) : mix(vec3(.17, .09, .075), vec3(.24, .13, .1), h);
}
vec3 color(vec2 p) {
  const int N = 200;
  float here = 0.; vec3 light = vec3(0.);
  float edge = max(px, length(vec2(280., 490.)) * open / float(N)); // as soft as one step is long, so that no steps are seen
  // Only the moments when the ball can be over this pixel: it goes 280 units to the side in a second.
  vec2 near = ((p.x - ${X0 - LEFT}. + (12. + edge) * vec2(-1., 1.)) / 280. - from) / open * float(N);
  int first = int(clamp(floor(near.x), 0., float(N))), last = int(clamp(ceil(near.y) + 1., 0., float(N)));
  for (int i = first; i < last; i++) {
    float t = from + open * (float(i) + .5) / float(N);
    vec2 d = p - vec2(${X0 - LEFT}. + 280. * t, ${FLOOR - TOP}. - 490.5 * (t - t * t));
    float on = clamp((12. - length(d)) / edge + .5, 0., 1.), r = length(d) / 12.;
    here += on;
    light += on * mix(vec3(.95, .5, .08), vec3(.6, .2, .02), smoothstep(.2, 1.1, length(d + vec2(3.5, 4.)) / 13.)) * (abs(d.x + d.y * .4) < 1. || abs(r - .62) < .06 && d.x > 0. ? .35 : 1.);
  }
  vec3 c = wall(p) * (1. - here / float(N)) + light / float(N);
  return pow(c, vec3(1. / 2.2));
}`,
  });
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: TALL, rx: 2, class: 'f' });
  const path = Array.from({ length: 31 }, (_, k) => place(k / 30).map((v) => round(v, 1)).join(' ')).join('L');
  svg.add('path', { d: `M${path}`, style: 'fill:none;stroke:#fff;stroke-width:1.5;stroke-dasharray:2 7;stroke-opacity:.75' });
  const ring = svg.add('circle', { r: 19, style: 'fill:none;stroke:#fff;stroke-width:2;stroke-opacity:.9' });
  // The second of the throw, and the part of it that gets into the picture.
  svg.add('text', { x: L0 - 12, y: 226 }, 'open');
  svg.add('path', { d: `M${L0} ${LINE}H${L1}${Array.from({ length: 11 }, (_, k) => `M${L0 + (L1 - L0) * k / 10} ${LINE}v${k % 5 ? 5 : 9}`).join('')}`, class: 'axis' });
  ['0', '0.5', '1 s'].forEach((t, k) => svg.add('text', { x: L0 + (L1 - L0) * k / 2, y: LINE + 25, class: 'middle' }, t));
  const part = svg.add('rect', { y: LINE - 22, height: 22, class: 'b solid plain' });
  // The opening that lets in the same light in that time.
  const CX = 308, CY = 262, R = 30;
  svg.add('circle', { cx: CX, cy: CY, r: R + 5, class: 'f solid plain', style: 'fill-opacity:.35' });
  const iris = svg.add('circle', { cx: CX, cy: CY, class: 'b area', style: 'fill-opacity:.7' });
  svg.add('text', { x: CX, y: 220, class: 'middle' }, 'aperture');

  function draw() {
    const [x, y] = place(at), t = start(), X = (v) => L0 + (L1 - L0) * limit(v, -0.03, 1.03);
    paint.set({ from: t, open: long() });
    svg.set(ring, { cx: x, cy: y });
    svg.set(part, { x: X(t), width: Math.max(X(t + long()) - X(t), 1.5) });
    svg.set(iris, { r: Math.max(R * 2 ** (-stop / 2), 1.2) });
  }
  // The shutter opens after the throw and closes before the ball lands, so the time that is open stays inside the second.
  const move = (v) => { const half = Math.max(long() / 2, 0.06); at = limit(snap(v, 0.02), half, 1 - half); };
  stage.drawn(draw);
  stage.numbers(() => `Open for ${stop === 9 ? '1' : `1/${OPEN[stop]}`} s | The ball moves ${way() < 1 ? `${say(way() * 100, way() < 0.1 ? 1 : 0)} cm` : `${say(way(), 1)} m`} | f/${HOLE[stop]}`);
  stage.handle({
    at: () => place(at), way: 'sideways', to: (x) => move((x - X0) / (SIDE * M)),
    axes: [{ label: 'The moment of the picture', min: 0.06, max: 0.94, step: 0.02, get: () => at, set: move, say: (v) => `${say(v)} seconds after the throw` }],
  });
  stage.slider({ label: 'How long the shutter is open', color: 'b', min: 0, max: 9, step: 1, get: () => stop, set: (v) => { stop = v; move(at); }, say: (v) => (v === 9 ? '1 s' : `1/${OPEN[v]} s`) });
  const go = (t, s) => () => { at = t ?? at; stop = s; stage.update(); };
  return {
    checks: { freeze: () => !stage.held && way() <= 0.025, whole: () => !stage.held && stop === 9, top: () => !stage.held && stop === 3 && Math.abs(at - 0.5) <= 0.04 },
    solve: { freeze: go(null, 1), whole: go(0.5, 9), top: go(0.5, 3) },
    film: { whole: async (f) => { await f.set(1, 9); } },
  };
});
