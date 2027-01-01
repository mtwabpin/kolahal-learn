// From random squares to clouds: layers of noise, each twice as fine and weaker than the one before, and their sum beside them.
visual('programming-shape-noise', (stage) => {
  const W = 360, HIGH = 200, H = 312, MOST = 5, THUMB = 100, STEP = 41, SUM = 114;
  let count = 1, gain = 0.5, smooth = 0;
  const weight = (i) => 0.5 * gain ** i, total = () => Array.from({ length: count }, (_, i) => weight(i)).reduce((a, b) => a + b, 0);

  const svg = stage.svg(W, H, 'Five layers of noise, one finer than the other, beside them the sum of those that are used, and the code');
  const over = svg.group();
  const { number, write, glsl, pull } = stage.code(svg);
  const N = number('int(count)', 'How many layers', 'a', [1, MOST, 1, 26], () => count, (v) => { count = v; }, (v) => String(v));
  const G = number('gain', 'How much weaker each layer is', 'e', [0.3, 0.9, 0.1, 18], () => gain, (v) => { gain = v; });
  const rows = [['for (int i = 0; i < ', N, '; i++) {'], ['  sum += amp * noise(p * freq);'], ['  freq *= 2.0; amp *= ', G, '; }']];
  const paint = stage.shader({
    height: HIGH, values: { count, gain, smooth_: smooth, total: total(), a: 'a', card: 'card', ink: 'text' },
    code: `float hash(vec2 i) { vec3 q = fract(vec3(i.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  if (smooth_ < .5) return hash(i);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 color(vec2 p) {
  vec3 bright = dot(card, vec3(1)) > dot(ink, vec3(1)) ? card : ink, sky = mix(mix(card, a, .75), a * .55, .5);
  if (p.x < ${SUM}.) {
    float i = floor(p.y / ${STEP}.);
    if (p.x > ${THUMB}. || p.y - i * ${STEP}. > ${STEP - 5}.) return card;
    float v = noise((p + vec2(0, 7)) / 50. * exp2(i)) * pow(gain, i);
    return mix(sky, bright, v * (i < count ? 1. : .3));
  }
  p = (p - vec2(${SUM}, 0) + vec2(9, 3)) / 62.;
  float sum = 0., amp = .5, freq = 1.;
${glsl(rows)}
  return mix(sky, bright, smoothstep(.18, .82, sum / total));
}`,
  });
  const frames = Array.from({ length: MOST }, (_, i) => over.add('rect', { x: 0, y: i * STEP, width: THUMB, height: STEP - 5, rx: 2, class: 'a' }));
  const signs = Array.from({ length: MOST }, (_, i) => over.add('text', { x: 6, y: i * STEP + 23, class: 'strong', style: 'fill:var(--text)' }));

  function draw() {
    paint.set({ count, gain, smooth_: smooth, total: total() });
    frames.forEach((f, i) => svg.set(f, { class: i < count ? 'a bold' : 'f dashed' }));
    signs.forEach((t, i) => svg.set(t, {}, i < count ? `${i ? '+ ' : ''}${round(weight(i), weight(i) < 0.2 ? 3 : 2)}` : ''));
    write(222, rows, 34);
  }
  stage.drawn(draw);
  stage.tap((x, y) => { if (x < SUM && y < HIGH + 4) { count = limit(Math.floor(y / STEP) + 1, 1, MOST); stage.update(); } });
  stage.choice({ label: 'The noise', options: ['Squares', 'Smooth'], get: () => smooth, set: (i) => { smooth = i; } });
  return {
    checks: { smooth: () => smooth === 1, cloud: () => smooth === 1 && count >= 4, rough: () => smooth === 1 && count >= 4 && gain >= 0.7 },
    solve: {
      smooth: () => { smooth = 1; stage.update(); },
      cloud: () => { smooth = 1; count = 5; stage.update(); },
      rough: () => { smooth = 1; count = Math.max(4, count); gain = 0.8; stage.update(); },
    },
    film: { cloud: (film) => pull(film, N, 5), rough: (film) => pull(film, G, 0.8) },
  };
});
