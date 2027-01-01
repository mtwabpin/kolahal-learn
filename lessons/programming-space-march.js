// Walking along a ray: each step is as long as the distance to the nearest thing, drawn from the side. A strip shows what all rays of the screen find.
visual('programming-space-march', (stage) => {
  const W = 360, HIGH = 196, H = 308, EYE = [18, 92], STRIP = [44, 58], END = 340, MOST = 20, NEAR = 0.6;
  const BALLS = [[246, 78, 40], [136, 146, 26]], FLOOR = 182;
  let count = 1, aim = 74;
  const scene = ([x, y]) => Math.min(FLOOR - y, ...BALLS.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) - r));
  /** The places where a ray stops to look, each with its distance, until it is there, or out of the picture. */
  function walk(most = 60) {
    const l = Math.hypot(END - EYE[0], aim - EYE[1]), [dx, dy] = [(END - EYE[0]) / l, (aim - EYE[1]) / l], out = [{ at: EYE, d: scene(EYE) }];
    while (out.length <= most && out.at(-1).d >= NEAR && out.at(-1).at[0] < W && out.at(-1).at[1] > 0) { const { at: [x, y], d } = out.at(-1), at = [x + dx * d, y + dy * d]; out.push({ at, d: scene(at) }); }
    return out;
  }
  const arrives = (all) => all.at(-1).d < NEAR;

  const svg = stage.svg(W, H, 'From the side: an eye, a ray that goes to the right, and circles that show how far each step may go without meeting a ball or the floor');
  const clip = svg.add('clipPath', { id: 'space-march-cut' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: HIGH }));
  const cut = svg.group({ 'clip-path': 'url(#space-march-cut)' }), over = svg.group();
  const way = cut.add('path', { class: 'f dashed' }), path = cut.add('path', { class: 'c bold' });
  const rings = Array.from({ length: MOST + 1 }, () => cut.add('circle', { class: 'e' })), dots = Array.from({ length: MOST + 1 }, () => cut.add('circle', { class: 'c dot' }));
  over.add('circle', { cx: EYE[0], cy: EYE[1], r: 5, class: 'solid plain', style: 'fill:var(--text)' });
  over.add('text', { x: 4, y: EYE[1] - 14 }, 'eye');
  over.add('rect', { x: STRIP[0], y: 0.5, width: STRIP[1] - STRIP[0], height: HIGH - 1, class: 'bold', style: 'stroke:var(--text)' });
  over.add('text', { x: STRIP[1] + 5, y: 15 }, 'screen');
  const halo = over.add('circle', { cx: END, r: 14, class: 'c halo' }), grip = over.add('circle', { cx: END, r: 8, class: 'c grip' });
  const { number, write, glsl, pull } = stage.code(svg);
  const N = number('int(count)', 'How many steps', 'e', [1, MOST, 1, 9], () => count, (v) => { count = v; }, (v) => String(v));
  const rows = [['for (int i = 0; i < ', N, '; i++) {'], ['    float d = scene(at);'], ['    at += dir * d; }']];
  const paint = stage.shader({
    height: HIGH, values: { count, a: 'a', b: 'b', line: 'muted', card: 'card' },
    code: `const vec2 eye = vec2(${EYE});
float ball(vec2 p) { return min(length(p - vec2(${BALLS[0].slice(0, 2)})) - ${BALLS[0][2]}., length(p - vec2(${BALLS[1].slice(0, 2)})) - ${BALLS[1][2]}.); }
float scene(vec2 p) { return min(ball(p), ${FLOOR}. - p.y); }
vec3 color(vec2 p) {
  vec3 sky = mix(card, a, .14), balls = mix(card, b, .75), ground = mix(card, line, .7);
  if (p.x > ${STRIP[0]}. && p.x < ${STRIP[1]}.) {
    // The screen, from the side: this pixel sends its own ray, with the code that is shown.
    vec2 at = eye, dir = normalize(vec2(${(STRIP[0] + STRIP[1]) / 2}, p.y) - eye);\n${glsl(rows)}
    return scene(at) > 1. ? mix(card, a, .5) : ball(at) < 1. ? b : line;
  }
  float d = scene(p), rim = abs(fract(d / 20. + .5) - .5) * 20.;
  vec3 air = mix(sky, line, .25 * (1. - smoothstep(.3, 1.1, rim)));
  return mix(p.y > ${FLOOR - 1}. ? ground : balls, air, smoothstep(-px, px, d));
}`,
  });

  function draw() {
    paint.set({ count });
    const all = walk(), n = Math.min(count, all.length - 1), last = all[n].at;
    svg.set(way, { d: `M${EYE}L${END} ${aim}` });
    svg.set(path, { d: `M${EYE}L${last.map((v) => round(v, 1)).join(' ')}` });
    for (let i = 0; i <= MOST; i++) {
      svg.show(rings[i], i < n && all[i].d > 1.5);
      svg.show(dots[i], i <= n && i > 0);
      if (i < n) svg.set(rings[i], { cx: all[i].at[0], cy: all[i].at[1], r: all[i].d });
      if (i <= n) svg.set(dots[i], { cx: all[i].at[0], cy: all[i].at[1], r: i === n ? 5 : 3.5 });
    }
    for (const g of [halo, grip]) svg.set(g, { cy: aim });
    write(218, rows, 34);
  }
  stage.drawn(draw);
  const set = (v) => { aim = limit(Math.round(v), 14, HIGH - 24); };
  stage.handle({ at: () => [END, aim], to: (x, y) => set(y), way: 'upright', axes: [{ label: 'Where the ray goes', min: 14, max: HIGH - 24, step: 1, get: () => aim, set }] });
  stage.numbers(() => {
    const all = walk(), n = Math.min(count, all.length - 1), needs = all.length - 1;
    return n < needs ? `After ${n} step${n > 1 ? 's' : ''}: **d ${is(all[n].d, 1)}** | not there yet` : arrives(all) ? `There after **${needs} steps**` : `Out of the picture after **${needs} step${needs > 1 ? 's' : ''}**`;
  });
  const done = () => { const all = walk(); return count >= all.length - 1 ? all : null; };
  const aimFor = (good) => { for (let v = 14; v <= HIGH - 24; v++) { aim = v; if (good(walk())) return; } };
  return {
    checks: {
      there: () => { const all = done(); return !!all && arrives(all); },
      graze: () => count >= 11 && walk().length - 1 >= 11, // one that isn't there after the last step needs more than that
    },
    solve: {
      there: () => { count = walk().length - 1; stage.update(); },
      graze: () => { aimFor((all) => all.length - 1 >= 14 && all.length - 1 <= MOST); count = MOST; stage.update(); },
    },
    film: { there: (film) => pull(film, N, walk().length - 1) },
  };
});
