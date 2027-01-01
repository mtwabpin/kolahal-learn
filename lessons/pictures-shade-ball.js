// A ball on a table and a lamp that a finger carries around it. A ring slides across the ball, and below stands how bright it is on the way from the lamp's side to the far one.
visual('pictures-shade-ball', (stage) => {
  const W = 360, HIGH = 222, H = 320, C = [180, 128], R = 62, ARC = 108, FRONT = 45, TILT = 20 * Math.PI / 180; // the table is seen from 20° above
  const LEFT = 30, RIGHT = 330, FOOT = 300, TALL = 56, SKY = 0.06, KEY = 0.82, FAR = 0.96;
  let a = 135, s = 0.1, black = 0; // the lamp's angle over the ball, the ring's place from -1 (the lamp's side) to 1, and the table
  const rad = () => a * Math.PI / 180, dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0);
  /** From a place in the picture (right, up, toward the eye) to the room: right, up from the table, toward us. */
  const room = (x, y, z) => [x, y * Math.cos(TILT) + z * Math.sin(TILT), z * Math.cos(TILT) - y * Math.sin(TILT)];
  const SPAN = Math.hypot(ARC, FRONT), lamp = () => room(ARC * Math.cos(rad()) / SPAN, ARC * Math.sin(rad()) / SPAN, FRONT / SPAN);
  const sent = () => (black ? 0.03 : 0.8) * KEY * Math.max(0, lamp()[1]) * 0.62; // what the table sends up
  /** At the place p of the way across: what comes from the lamp itself, and how bright it is with all light together. */
  function light(p) {
    const n = room(-p * Math.cos(rad()), -p * Math.sin(rad()), Math.sqrt(1 - p * p)), direct = Math.max(0, dot(n, lamp()));
    return { direct, all: KEY * direct + SKY + sent() * (1 - n[1]) / 2 };
  }
  const BORDER = FRONT / SPAN; // where the lamp's own light ends on the way across
  const zone = () => { const { direct } = light(s); return direct > 0.86 ? 'light' : direct > 0.03 ? 'half-tone' : black ? 'shadow' : s < BORDER + 0.2 ? 'core shadow' : 'reflected light'; };
  const svg = stage.svg(W, H, 'A ball on a table with a lamp, and a curve of how bright the ball is from the lamp\'s side to the far side');
  const paint = stage.shader({
    height: HIGH, values: { lamp: lamp(), sent: sent(), black, card: 'card' },
    code: `float open(vec3 q, vec3 l) { float t = -dot(q, l); return t < 0. ? 1. : smoothstep(.94, 1.06, length(q + l * t)); }
vec3 color(vec2 p) {
  vec2 q = vec2(p.x - ${C[0]}., ${C[1]}. - p.y) / ${R}.;
  vec3 up = vec3(0., ${Math.cos(TILT)}, ${-Math.sin(TILT)}), eye = vec3(0., ${Math.sin(TILT)}, ${Math.cos(TILT)});
  float r = length(q);
  vec3 o = vec3(q.x, 0., 0.) + up * q.y, g = o - eye * (o.y + 1.) / eye.y; // g: the table there
  float near = exp(-dot(g.xz, g.xz) * 1.1); // the ball keeps light from the table close to where it stands
  float ground = mix(.8, .05, black) * (${KEY} * max(0., lamp.y) * open(g, normalize(lamp * 9. - g)) + .2 * (1. - .9 * near));
  vec3 n = o + eye * sqrt(max(0., 1. - r * r));
  float ball = ${KEY} * max(0., dot(n, lamp)) + ${SKY} + sent * (1. - n.y) * .5;
  float b = mix(ball, ground, smoothstep(-px, px, (r - 1.) * ${R}.));
  vec3 c = mix(vec3(.04, .035, .06), vec3(1., .965, .9), pow(clamp(b, 0., 1.), .62));
  vec2 e = abs(p - vec2(180., ${HIGH / 2}.)) - vec2(166., ${HIGH / 2 - 14}.);
  return mix(c, card, smoothstep(-px, px, length(max(e, 0.)) - 14.));
}`,
  });
  const way = svg.add('path', { style: 'stroke:#fff;stroke-opacity:.45;stroke-dasharray:2 5' });
  const rays = svg.add('path', { class: 'b bold', style: 'stroke:#f6c177' }), bulb = svg.add('circle', { r: 9, style: 'fill:#f6c177;stroke:#3a2a10' });
  const ring = svg.add('circle', { r: 9, style: 'stroke:#14111f;stroke-width:5' }), inner = svg.add('circle', { r: 9, style: 'stroke:#ffb3c4;stroke-width:2.5' });
  // The curve below
  const X = (p) => LEFT + (p + 1) / 2 * (RIGHT - LEFT), Y = (v) => FOOT - v * TALL;
  const under = svg.add('path', { class: 'plain', style: 'fill:var(--accent);fill-opacity:.14' }), curve = svg.add('path', { class: 'e bold' });
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: FOOT, y2: FOOT, class: 'axis' });
  svg.add('text', { x: LEFT, y: FOOT + 16 }, 'the lamp\'s side');
  svg.add('text', { x: RIGHT, y: FOOT + 16, class: 'end' }, 'the far side');
  const mark = svg.add('line', { class: 'c dashed', y2: FOOT }), spot = svg.add('circle', { r: 5, class: 'c dot' });
  const at = (p) => [C[0] - p * R * Math.cos(rad()), C[1] + p * R * Math.sin(rad())], held = () => [C[0] + ARC * Math.cos(rad()), C[1] - ARC * Math.sin(rad())];
  function draw() {
    paint.set({ lamp: lamp(), sent: sent(), black });
    const [x, y] = held(), [u, v] = at(s), one = at(-FAR), two = at(FAR);
    svg.set(way, { d: `M${one.map((n) => round(n, 1)).join(' ')}L${two.map((n) => round(n, 1)).join(' ')}` });
    svg.set(bulb, { cx: x, cy: y });
    svg.set(rays, { d: Array.from({ length: 8 }, (_, k) => { const t = k / 8 * TAU, p = (r) => `${round(x + r * Math.cos(t), 1)} ${round(y + r * Math.sin(t), 1)}`; return `M${p(13)}L${p(17)}`; }).join('') });
    for (const e of [ring, inner]) svg.set(e, { cx: u, cy: v });
    const line = Array.from({ length: 61 }, (_, k) => { const p = -FAR + k / 60 * 2 * FAR; return `${round(X(p), 1)} ${round(Y(light(p).all), 1)}`; }).join('L');
    svg.set(curve, { d: `M${line}` });
    svg.set(under, { d: `M${X(-FAR)} ${FOOT}L${line}L${X(FAR)} ${FOOT}Z` });
    svg.set(mark, { x1: X(s), x2: X(s), y1: Y(light(s).all) });
    svg.set(spot, { cx: X(s), cy: Y(light(s).all) });
  }
  stage.drawn(draw);
  const turn = (v) => { a = limit(Math.round(v), 25, 155); }, slide = (v) => { s = limit(snap(v, 0.02), -FAR, FAR); };
  stage.handle({ at: () => at(s), to: (x, y) => slide(((C[0] - x) * Math.cos(rad()) + (y - C[1]) * Math.sin(rad())) / R),
    axes: [{ label: 'The ring, from the lamp\'s side to the far side', min: -FAR, max: FAR, step: 0.02, get: () => s, set: slide, say: () => `${zone()}, brightness ${Math.round(light(s).all * 100)}` }] });
  stage.handle({ at: held, to: (x, y) => { const t = Math.atan2(C[1] - y, x - C[0]) * 180 / Math.PI; turn(t < -90 ? 180 : t); },
    axes: [{ label: 'The lamp, around the ball', min: 25, max: 155, step: 2, get: () => a, set: turn, say: (v) => `${v} degrees` }] });
  stage.numbers(() => `[c:At the ring]: ${zone()} | brightness **${Math.round(light(s).all * 100)}** of 100`);
  stage.choice({ label: 'The table', options: ['White table', 'Black table'], get: () => black, set: (v) => { black = v; } });
  /** The darkest and the brightest place on the way across. */
  const all = () => Array.from({ length: 97 }, (_, k) => light(-FAR + k * 0.02).all), now = () => light(s).all, go = (act) => () => { act(); stage.update(); };
  return {
    checks: {
      bright: () => !stage.held && now() > Math.max(...all()) - 0.012,
      dark: () => !stage.held && !black && now() < Math.min(...all()) + 0.016,
      black: () => !stage.held && black === 1 && s > 0.8,
      left: () => !stage.held && a <= 70,
    },
    solve: { bright: go(() => { s = -0.9; }), dark: go(() => { black = 0; s = 0.38; }), black: go(() => { black = 1; s = 0.94; }), left: go(() => { a = 50; }) },
  };
});
