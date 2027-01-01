// What a picture costs: a scene beside a map of how many steps each of its pixels took, and a bar of how long that lasts on an example of a phone.
visual('programming-space-cost', (stage) => {
  const W = 360, HIGH = 150, HALF = 176, H = 286, STEP = 0.6, RATES = [60, 30, 15], LEFT = 2, WIDE = 356; // STEP: ms for one step of all pixels of a full picture
  let count = 40, part = 0, rate = 0; // part: 0 is every pixel, 1 half as many across and down, 2 a quarter
  const takes = () => STEP * count / 4 ** part, has = () => 1000 / RATES[rate];

  const svg = stage.svg(W, H, 'Two round shapes on a floor, beside them how many steps each pixel took, and a bar with the time for one picture');
  const over = svg.group();
  over.add('text', { x: 8, y: 18, style: 'fill:var(--text)' }, 'Picture');
  over.add('text', { x: W - HALF + 8, y: 18, style: 'fill:var(--text)' }, 'Steps of each pixel');
  over.add('text', { x: 8 + W - HALF, y: HIGH - 8, class: 'a strong' }, 'few');
  over.add('text', { x: W - 8, y: HIGH - 8, class: 'c strong end' }, 'many');
  const BAR = 176, used = over.add('rect', { x: LEFT, y: BAR, height: 24, class: 'solid plain' }), frame = over.add('rect', { x: LEFT, y: BAR, height: 24, class: 'bold', style: 'stroke:var(--text)' });
  const needs = over.add('text', { y: BAR + 17, style: 'stroke:none;font-weight:600' }), time = over.add('text', { y: BAR - 7, class: 'end', style: 'fill:var(--text)' });
  const { number, write, glsl, pull } = stage.code(svg);
  const N = number('int(count)', 'How many steps', 'e', [5, 40, 1, 5], () => count, (v) => { count = v; }, (v) => String(v));
  const rows = [['for (int i = 0; i < ', N, '; i++) {'], ['    float d = scene(eye + dir * t);'], ['    if (d < 0.01) break; t += d; }']];
  const paint = stage.shader({
    height: HIGH, values: { count, block: 1, a: 'a', b: 'b', c: 'c', card: 'card', ink: 'text' },
    code: `float scene(vec3 p) {
  float one = length(p - vec3(-.55, .1, 4)) - .9, two = length(p - vec3(.85, .45, 3.7)) - .55, h = max(.5 - abs(one - two), 0.);
  return min(min(one, two) - h * h / 2., 1. - p.y);
}
vec3 color(vec2 p) {
  p = (floor(p / (px * block)) + .5) * px * block; // fewer pixels are larger ones
  bool map = p.x > ${W - HALF}.;
  if (abs(p.x - ${W / 2}.) < ${W / 2 - HALF}.) return card;
  vec2 uv = (p - vec2(map ? ${W - HALF / 2}. : ${HALF / 2}., ${HIGH / 2}.)) / ${HIGH}.;
  vec3 eye = vec3(0, -1.6, -1), dir = normalize(vec3(uv.x, uv.y + .4, 1.3)), sky = mix(card, a, .4);
  float t = 0., took = 0.;
${glsl(rows).replace('if (d <', 'took += 1.; if (d <').replace('t += d;', 't += d; if (t > 30.) break;')}
  if (map) return mix(mix(card, a, .5), c, smoothstep(0., 1., took / 32.));
  vec3 at = eye + dir * t;
  float d = scene(at);
  if (t > 30. || d > .1) return sky;
  vec2 e = vec2(.01, 0);
  vec3 n = normalize(vec3(scene(at + e.xyy), scene(at + e.yxy), scene(at + e.yyx)) - d);
  float light = .3 + .8 * max(dot(n, normalize(vec3(-.5, -.8, -.5))), 0.);
  bool ground = 1. - at.y < d + .001;
  float open = clamp(scene(at - vec3(0, .4, 0)) / .4, .35, 1.); // darker where something stands over the floor
  return mix(ground ? mix(card, ink, .25) * open : b / max(b.r, max(b.g, b.b)) * light, sky, ground ? smoothstep(6., 28., t) : 0.);
}`,
  });

  function draw() {
    paint.set({ count, block: 2 ** part });
    const scale = WIDE / Math.max(has(), takes()), fits = takes() <= has() + 1e-9;
    svg.set(used, { width: takes() * scale, class: `${fits ? 'd' : 'c'} solid plain`, 'fill-opacity': fits ? 0.75 : 0.9 });
    svg.set(frame, { width: has() * scale });
    const words = `needs ${say(takes(), 1)} ms`, inside = takes() * scale > 110;
    svg.set(needs, { x: inside ? LEFT + 8 : LEFT + takes() * scale + 7, style: `stroke:none;font-weight:600;fill:var(--${inside ? 'card' : 'text'})` }, words);
    svg.set(time, { x: LEFT + has() * scale }, `time for one picture: ${say(has(), 1)} ms`);
    write(226, rows, 27);
  }
  stage.drawn(draw);
  stage.numbers(() => { const busy = takes() / has() * 100; return busy > 100 ? '[c:Too slow:] the pictures stutter' : `[d:In time.] The chip is busy **${say(busy, 0)}%** of the time`; });
  stage.choice({ label: 'How many of the pixels are worked out', options: ['All pixels', 'Half', 'Quarter'], get: () => part, set: (i) => { part = i; } });
  stage.choice({ label: 'Pictures a second', options: RATES.map((r) => `${r} / s`), get: () => rate, set: (i) => { rate = i; } });
  return {
    checks: {
      fewer: () => part === 0 && rate === 0 && takes() <= has(),
      half: () => count === 40 && part === 1 && takes() <= has(),
      rest: () => count === 40 && takes() / has() <= 0.2,
    },
    solve: {
      fewer: () => { count = 20; part = rate = 0; stage.update(); },
      half: () => { count = 40; part = 1; stage.update(); },
      rest: () => { count = 40; part = Math.max(1, part); rate = 1; stage.update(); },
    },
    film: {
      fewer: (film) => pull(film, N, 20),
      half: async (film) => { await pull(film, N, 40); await film.press('Half', 0.4); },
      rest: (film) => film.press('30 / s', 0.5),
    },
  };
});
