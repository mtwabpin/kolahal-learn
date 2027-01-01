// A ray for every pixel: on the left the picture, on the right the same from the side, with the eye, the screen and the ray of one pixel.
visual('programming-space-ray', (stage) => {
  const W = 360, SIDE = 156, H = 272, EYE = [176, 78], UNIT = 36, FAR = 4; // a ball of radius 1, FAR in front of the eye, on a floor that is 1 below
  let lens = 1.5, uv = -0.2; // uv: the pixel, in the middle column
  const long = () => Math.hypot(uv, lens), dir = () => [uv / long(), lens / long()]; // down, and ahead
  const meets = (v) => { const l = Math.hypot(v, lens), b = FAR * lens / l, c = b * b - FAR * FAR + 1; return c >= 0 ? b - Math.sqrt(c) : null; };
  /** What the ray meets first, and how far away. */
  const hit = () => { const ball = meets(uv); return ball !== null ? ['ball', ball] : uv > 0 ? ['floor', 1 / dir()[0]] : ['sky', 0]; };

  const svg = stage.svg(W, H, 'On the left a picture of a ball, on the right the same from the side: an eye, a small screen, and a ray through one pixel to the ball');
  const clip = svg.add('clipPath', { id: 'space-ray-cut' }), side = svg.group(), cut = svg.group({ 'clip-path': 'url(#space-ray-cut)' }), over = svg.group();
  clip.append(svg.add('rect', { x: SIDE + 8, y: 0, width: W - SIDE - 8, height: SIDE }));
  const Z = (z) => EYE[0] + z * UNIT, Y = (y) => EYE[1] + y * UNIT;
  cut.add('rect', { x: SIDE + 8, y: 0, width: W - SIDE - 8, height: SIDE, class: 'a plain', style: 'fill:var(--c);fill-opacity:.1' });
  cut.add('rect', { x: SIDE + 8, y: Y(1), width: W, height: 90, class: 'f area plain' });
  cut.add('circle', { cx: Z(FAR), cy: Y(0), r: UNIT, class: 'b area bold' });
  const cone = cut.add('path', { class: 'f dashed' }), ray = cut.add('path', { class: 'c bold' }), end = cut.add('circle', { r: 5, class: 'c dot' });
  const screen = side.add('line', { class: 'heavy', style: 'stroke:var(--text)' }), spot = over.add('circle', { r: 4.5, class: 'c dot' });
  over.add('circle', { cx: EYE[0], cy: EYE[1], r: 5, class: 'solid plain', style: 'fill:var(--text)' });
  over.add('text', { x: EYE[0] - 6, y: EYE[1] - 12 }, 'eye');
  const name = over.add('text', { class: 'middle' }, 'screen');
  over.add('text', { x: 6, y: 16, style: 'fill:var(--text)' }, 'Picture');
  over.add('text', { x: SIDE + 14, y: 16, style: 'fill:var(--text)' }, 'From the side');
  over.add('line', { x1: SIDE / 2, x2: SIDE / 2, y1: 24, y2: SIDE - 2, class: 'dashed', style: 'stroke:var(--text);stroke-opacity:.6' });
  const halo = over.add('circle', { cx: SIDE / 2, r: 14, class: 'c halo' }), grip = over.add('circle', { cx: SIDE / 2, r: 8, class: 'c grip' });
  const { number, write, glsl, pull } = stage.code(svg);
  const L = number('lens', 'How far the screen is from the eye', 'e', [0.5, 2.5, 0.25, 18], () => lens, (v) => { lens = v; }, (v) => v.toFixed(2));
  const rows = [['float3 dir = float3(uv, ', L, ');'], ['dir = normalize(dir);'], ['float t = hit(eye, dir);']];
  const paint = stage.shader({
    width: SIDE, height: SIDE, values: { lens, a: 'a', b: 'b', card: 'card', ink: 'text' },
    code: `// How far a ray goes until it meets the ball or the floor, worked out at once. Less than 0: neither.
bool ball;
float hit(vec3 eye, vec3 dir) {
  float b = dir.z * ${FAR}., c = b * b - ${FAR * FAR - 1}.;
  ball = c > 0.;
  return ball ? b - sqrt(c) : dir.y > 0. ? 1. / dir.y : -1.;
}
vec3 shade(vec2 uv) {
  vec3 eye = vec3(0), sky = mix(card, a, .35);\n${glsl(rows)}
  vec3 at = eye + dir * t;
  if (ball) return b / max(b.r, max(b.g, b.b)) * mix(.45, 1.1, .5 + .5 * dot(at - vec3(0, 0, ${FAR}), normalize(vec3(-.5, -.8, -.5))));
  if (t < 0.) return sky;
  vec2 tile = floor(at.xz);
  float shadow = smoothstep(.3, 1.3, length(at.xz - vec2(.3, ${FAR}.2)));
  return mix(mix(mix(card, ink, .12 + .22 * mod(tile.x + tile.y, 2.)), ink * .3, .5 * (1. - shadow)), sky, smoothstep(4., 16., t));
}
vec3 color(vec2 p) {
  vec2 uv = p / ${SIDE}. - .5, e = vec2(.25, -.25) * px / ${SIDE}.; // four rays for each pixel, for soft edges
  return (shade(uv + e.xx) + shade(uv + e.xy) + shade(uv + e.yx) + shade(uv + e.yy)) / 4.;
}`,
  });

  function draw() {
    paint.set({ lens });
    const [dy, dz] = dir(), [what, t] = hit(), far = what === 'sky' ? 9 : t, x = Z(lens), high = UNIT / 2, edge = Math.hypot(0.5, lens);
    for (const g of [halo, grip]) svg.set(g, { cy: (uv + 0.5) * SIDE });
    svg.set(screen, { x1: x, x2: x, y1: EYE[1] - high, y2: EYE[1] + high });
    svg.set(name, { x, y: EYE[1] + high + 15 });
    svg.set(spot, { cx: x, cy: Y(uv) });
    svg.set(ray, { d: `M${EYE[0]} ${EYE[1]}L${Z(dz * far)} ${Y(dy * far)}` });
    svg.set(cone, { d: [-0.5, 0.5].map((v) => `M${EYE[0]} ${EYE[1]}L${Z(lens / edge * 9)} ${Y(v / edge * 9)}`).join('') });
    svg.show(end, what !== 'sky');
    svg.set(end, { cx: Z(dz * far), cy: Y(dy * far) });
    write(182, rows, 34);
  }
  stage.drawn(draw);
  const set = (v) => { uv = limit(snap(v, 0.02), -0.5, 0.5); };
  stage.handle({ at: () => [SIDE / 2, (uv + 0.5) * SIDE], to: (x, y) => set(y / SIDE - 0.5), way: 'upright', axes: [{ label: 'The pixel, from top to bottom', min: -0.5, max: 0.5, step: 0.02, get: () => uv, set }] });
  stage.numbers(() => { const [dy, dz] = dir(), [what, t] = hit(); return `uv = (0, ${say(uv)}) | dir ≈ (0, ${say(dy)}, ${say(dz)}) | ${what === 'sky' ? 'Meets nothing: sky' : `**${what}**, t ${is(t, 1)}`}`; });
  return {
    checks: { top: () => uv < 0 && meets(uv) !== null && meets(uv - 0.02) === null, small: () => lens === 0.75 },
    solve: {
      top: () => { uv = 0; while (meets(snap(uv - 0.02, 0.02)) !== null) uv = snap(uv - 0.02, 0.02); stage.update(); },
      small: () => { lens = 0.75; stage.update(); },
    },
    film: { small: async (film) => { await pull(film, L, 0.75); await film.wait(0.8); } },
  };
});
