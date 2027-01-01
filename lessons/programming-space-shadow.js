// Shadows, seen from above: each place of the floor walks toward the lamp, and what it passes closely takes light away. So columns throw soft shadows.
visual('programming-space-shadow', (stage) => {
  const W = 360, HIGH = 200, H = 312, MOST = 40;
  const COLUMNS = [[120, 62, 15], [206, 122, 21], [262, 44, 12], [66, 140, 13]];
  const lamp = { x: 110, y: 110 }, point = { x: 310, y: 146 };
  let sharp = 16;
  const scene = (x, y) => Math.min(...COLUMNS.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) - r));
  /** The walk from the point to the lamp, as the shader does it: the places, and how much light is left. */
  function walk() {
    const far = Math.hypot(lamp.x - point.x, lamp.y - point.y) || 1, [dx, dy] = [(lamp.x - point.x) / far, (lamp.y - point.y) / far], stops = [];
    let light = 1, t = 1;
    for (let i = 0; i < MOST; i++) {
      const at = [point.x + dx * t, point.y + dy * t], d = scene(...at);
      light = Math.min(light, sharp * d / t);
      stops.push({ at, d });
      t += Math.max(0.5 * d, 0.5);
      if (t > far || light <= 0) break;
    }
    return { stops, light: limit(light, 0, 1), there: t > far };
  }
  const svg = stage.svg(W, H, 'A floor from above with four columns and a lamp. The columns throw shadows. A dotted line goes from a point to the lamp');
  const clip = svg.add('clipPath', { id: 'space-shadow-cut' }), cut = svg.group({ 'clip-path': 'url(#space-shadow-cut)' }), over = svg.group(), line = over.add('path', { class: 'c bold' }), rings = Array.from({ length: MOST }, () => cut.add('circle', { class: 'c', style: 'stroke-opacity:.6' }));
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: HIGH }));
  const shine = over.add('circle', { r: 15, class: 'b halo' }), bulb = over.add('circle', { r: 9, class: 'b grip' });
  const halo = over.add('circle', { r: 14, class: 'c halo' }), grip = over.add('circle', { r: 8, class: 'c grip' });
  const names = [['b', 'lamp'], ['c', 'point']].map(([c, t]) => over.add('text', { class: `${c} middle strong` }, t));
  const { number, write, glsl, pull } = stage.code(svg);
  const K = number('sharp', 'How sharp the shadows are', 'e', [2, 32, 2, 11], () => sharp, (v) => { sharp = v; });
  const rows = [['float d = scene(p + dir * t);'], ['light = min(light, ', K, ' * d / t);'], ['t += 0.5 * d;']];
  const paint = stage.shader({
    height: HIGH, values: { lamp: [lamp.x, lamp.y], sharp, a: 'a', b: 'b', card: 'card', ink: 'text' },
    code: `float scene(vec2 p) {
  float d = 1e5;\n${COLUMNS.map(([x, y, r]) => `  d = min(d, length(p - vec2(${x}, ${y})) - ${r}.);`).join('\n')}\n  return d;
}
vec3 color(vec2 p) {
  vec3 dark = dot(card, vec3(1)) < dot(ink, vec3(1)) ? card : ink, warm = b / max(b.r, max(b.g, b.b));
  float far = length(lamp - p), light = 1., t = 1.;
  vec2 dir = (lamp - p) / far;
  for (int i = 0; i < ${MOST}; i++) {\n${glsl(rows).replace('t += 0.5 * d;', 't += max(0.5 * d, .5);')}
    if (t > far || light <= 0.) break; // at the lamp, or in full shadow
  }
  light = clamp(light, 0., 1.) / (1. + far * far / 26000.);
  vec3 floor_ = mix(dark * .55, mix(warm, vec3(1), .25), light * .85);
  return mix(mix(dark, a, .6), floor_, smoothstep(-px, px, scene(p)));
}`,
  });

  function draw() {
    paint.set({ lamp: [lamp.x, lamp.y], sharp });
    const { stops } = walk(), last = stops.at(-1).at;
    rings.forEach((r, i) => { const s = stops[i]; svg.show(r, !!s && s.d > 1); if (s) svg.set(r, { cx: s.at[0], cy: s.at[1], r: Math.max(0, s.d) }); });
    svg.set(line, { d: `M${point.x} ${point.y}L${walk().there ? `${lamp.x} ${lamp.y}` : last.map((v) => round(v, 1)).join(' ')}` });
    for (const g of [shine, bulb]) svg.set(g, { cx: lamp.x, cy: lamp.y });
    for (const g of [halo, grip]) svg.set(g, { cx: point.x, cy: point.y });
    [lamp, point].forEach(({ x, y }, i) => svg.set(names[i], { x: limit(x, 22, W - 22), y: y > 160 ? y - 20 : y + 29 }));
    write(222, rows, 34);
  }
  stage.drawn(draw);
  /** Neither goes into a column: there is no light in one. */
  const free = (thing, x, y) => { x = limit(snap(x, 5), 10, W - 10); y = limit(snap(y, 5), 10, HIGH - 10); if (scene(x, y) > 1) Object.assign(thing, { x, y }); };
  for (const [thing, name] of [[lamp, 'The lamp'], [point, 'The point']]) {
    stage.handle({ at: () => [thing.x, thing.y], to: (x, y) => free(thing, x, y),
      axes: [{ label: `${name}, from left to right`, min: 10, max: W - 10, step: 5, get: () => thing.x, set: (v) => free(thing, v, thing.y) }, { label: `${name}, up and down`, min: 10, max: HIGH - 10, step: 5, get: () => thing.y, set: (v) => free(thing, thing.x, v) }] });
  }
  stage.numbers(() => { const { light, stops } = walk(); return `The [c:point] gets **${say(light * 100, 0)}%** of the light | ${stops.length} step${stops.length > 1 ? 's' : ''}`; });
  const put = (x, y) => Object.assign(lamp, { x, y });
  return {
    checks: { lit: () => walk().light >= 0.95, soft: () => sharp <= 4, part: () => { const { light } = walk(); return light >= 0.3 && light <= 0.7; } },
    solve: {
      lit: () => { put(300, 75); sharp = 16; stage.update(); },
      soft: () => { sharp = 4; stage.update(); },
      part: () => { sharp = 4; for (let x = 300; x > 10; x -= 5) { free(lamp, x, 75); const { light } = walk(); if (light >= 0.4 && light <= 0.6) break; } stage.update(); },
    },
    film: { soft: (film) => pull(film, K, 4) },
  };
});
