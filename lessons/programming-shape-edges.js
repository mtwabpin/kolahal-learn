// Edge, ring and glow from one distance: the picture, and under it how bright it is along its middle line.
visual('programming-shape-edges', (stage) => {
  const W = 360, HIGH = 130, H = 326, LOW = 208, TOP = 146, C = [180, 65], R = 38;
  let ring = 0, glow = 0, half = 5, soft = 2, far = 15;
  /** How bright it is at the distance d. */
  const bright = (d) => {
    if (ring) d = Math.abs(d) - half;
    if (glow) return Math.min(1, Math.exp(-d / far));
    const u = limit(d / soft, 0, 1);
    return 1 - u * u * (3 - 2 * u);
  };
  const svg = stage.svg(W, H, 'A shape of light, under it a curve of how bright it is along the middle, and the code');
  const back = svg.group(), curve = svg.add('path', { class: 'b area' }), over = svg.group();
  back.add('line', { x1: 0, x2: W, y1: LOW, y2: LOW, class: 'axis' });
  back.add('line', { x1: 0, x2: W, y1: TOP, y2: TOP, class: 'grid' });
  over.add('text', { x: 2, y: TOP + 14 }, 'b = 1');
  over.add('text', { x: 2, y: LOW - 5 }, 'b = 0');
  over.add('line', { x1: 0, x2: W, y1: C[1], y2: C[1], class: 'dashed', style: 'stroke:#fff;stroke-opacity:.45' });
  for (const x of [C[0] - R, C[0] + R]) {
    back.add('line', { x1: x, x2: x, y1: HIGH, y2: LOW, class: 'dashed' });
    over.add('text', { x, y: LOW + 14, class: 'middle' }, 'd = 0');
  }
  const { number, write, glsl, pull } = stage.code(svg);
  const HALF = number('ring', 'Half of the ring\'s width', 'c', [1, 20, 1, 10], () => half, (v) => { half = v; });
  const SOFT = number('soft', 'How wide the edge is', 'e', [1, 40, 1, 7], () => soft, (v) => { soft = v; });
  const FAR = number('far', 'How far the glow goes', 'd', [5, 60, 5, 12], () => far, (v) => { far = v; });
  const rows = () => [...(ring ? [['d = abs(d) - ', HALF, ';']] : []),
    ...(glow ? [['float b = exp(-d / ', FAR, ');'], ['b = min(b, 1.0);']] : [['float e = smoothstep(0.0, ', SOFT, ', d);'], ['float b = 1.0 - e;']])];
  const source = () => `vec3 color(vec2 p) {\nfloat d = length(p - vec2(${C})) - ${R}.;\n${glsl(rows())}
vec3 night = (dot(card, vec3(1)) < dot(ink, vec3(1)) ? card : ink) * .6;
return mix(night, light / max(light.r, max(light.g, light.b)), b); }`;
  let shown = source();
  const values = () => ({ ring: half, soft, far });
  const paint = stage.shader({ height: HIGH, values: { ...values(), card: 'card', ink: 'text', light: 'b' }, code: shown });

  function draw() {
    const now = source();
    if (now !== shown) paint.code(shown = now);
    paint.set(values());
    let d = `M0 ${LOW}`;
    for (let x = 0; x <= W; x += 1.5) d += `L${x} ${(LOW + (TOP - LOW) * bright(Math.abs(x - C[0]) - R)).toFixed(1)}`;
    svg.set(curve, { d: `${d}V${LOW}Z` });
    write(240, rows(), 35);
  }
  stage.drawn(draw);
  stage.choice({ label: 'The shape', options: ['Disc', 'Ring'], get: () => ring, set: (i) => { ring = i; } });
  stage.choice({ label: 'How it ends', options: ['Edge', 'Glow'], get: () => glow, set: (i) => { glow = i; } });
  return {
    checks: { ring: () => ring === 1 && half === 10, glow: () => ring === 1 && glow === 1, far: () => glow === 1 && far === 45 },
    solve: {
      ring: () => { ring = 1; half = 10; stage.update(); },
      glow: () => { ring = glow = 1; stage.update(); },
      far: () => { glow = 1; far = 45; stage.update(); },
    },
    film: {
      ring: async (film) => { await film.press('Ring', 0.2); await pull(film, HALF, 10); },
      glow: (film) => film.press('Glow', 0.8),
      far: (film) => pull(film, FAR, 45),
    },
  };
});
