// A checkerboard with a post and its shadow. A dark tile in the sun (A) and a light tile in the shadow (B) send the same light to the eye. A finger lays a piece with the gray of A over B, or pushes the post down so that the shadow goes.
visual('people-eye-shadow', (stage) => {
  // The board is seen from above at a slant, without perspective, so that all tiles have one shape. Its directions in the drawing: U to the right, V to the front.
  const W = 360, H = 240, X0 = 120, Y0 = 34, ACROSS = 5, U = [46, 12], V = [-22, 26], at = (u, v) => [X0 + u * U[0] + v * V[0], Y0 + u * U[1] + v * V[1]];
  const POST = [4.3, 1.6], R = 1.05, HIGH = 88, REACH = 4.6, TO = [-0.6878, 0.7259]; // the post, its radius in tiles, its height in the drawing, how far its shadow reaches, and where to
  // The share of the light that a tile throws back. The sky alone gives SKY of the light of sun and sky, so that DARK · 1 and LIGHT · SKY are the same.
  const DARK = 0.16, LIGHT = 0.66, SKY = DARK / LIGHT;
  const A = [1.5, 1.5], B = [2.5, 3.5], [homeX, homeY] = at(...A), [bx, by] = at(...B);
  let high = 1, x = homeX, y = homeY; // the post from 0 to 1, and the middle of the piece
  const soft = (a, b, v) => { const t = limit((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /** How much of the sun reaches a place on the board: the strip of shadow behind the post, with an edge that gets softer away from it. */
  const sun = (u, v) => {
    const p = [u - POST[0], v - POST[1]], along = p[0] * TO[0] + p[1] * TO[1], side = Math.abs(p[0] * TO[1] - p[1] * TO[0]), edge = 0.03 + 0.04 * Math.max(along, 0), end = REACH * high;
    if (high < 0.02) return 1;
    return 1 - soft(edge, -edge, side - R) * soft(0.12, -0.12, along - end) * (along > 0 ? 1 : 0);
  };
  const light = ([u, v]) => ((Math.floor(u) + Math.floor(v)) % 2 ? LIGHT : DARK) * (SKY + (1 - SKY) * sun(u, v)), shown = (l) => l ** (1 / 2.2), percent = (p) => say(light(p) * 100, 0);
  const svg = stage.svg(W, H, 'A checkerboard with a round post whose shadow falls over it. Tile A is dark and lies in the sun, tile B is light and lies in the shadow');
  const f = (v) => v.toFixed(3); // a number as the shader writes it
  const paint = stage.shader({
    height: 236, values: { high: 1, card: 'card' },
    code: `float sun(vec2 b) {
  vec2 p = b - vec2(${POST[0].toFixed(2)}, ${POST[1].toFixed(2)}), to = vec2(${TO[0]}, ${TO[1]});
  if (high < .02) return 1.;
  float along = dot(p, to), side = abs(p.x * to.y - p.y * to.x), e = .03 + .04 * max(along, 0.);
  return 1. - (1. - smoothstep(-e, e, side - ${R})) * (1. - smoothstep(-.12, .12, along - ${REACH} * high)) * step(0., along);
}
vec3 gray(float l) { return vec3(pow(l, 1. / 2.2)); }
vec2 board(vec2 p) { p -= vec2(${X0}., ${Y0}.); return vec2(p.x * ${f(V[1])} - p.y * (${f(V[0])}), p.y * ${f(U[0])} - p.x * ${f(U[1])}) / ${f(U[0] * V[1] - U[1] * V[0])}; }
vec3 color(vec2 p) {
  vec2 b = board(p); vec3 c = card;
  float w = px * .03, in_ = min(min(b.x, ${ACROSS}. - b.x), min(b.y, ${ACROSS}. - b.y));
  vec2 f = abs(fract(b + .5) - .5); // to the nearest edge of a tile
  float odd = mod(floor(b.x) + floor(b.y), 2.), t = mix(.5, odd, smoothstep(0., w, min(f.x, f.y)));
  // The front of the board, and the tiles over it.
  vec2 q = board(p - vec2(0., 10.)); float front = min(min(q.x, ${ACROSS}. - q.x), min(q.y, ${ACROSS}. - q.y));
  c = mix(c, gray(.10), smoothstep(-w, w, front));
  c = mix(c, gray(mix(${DARK}, ${LIGHT}, t) * mix(${SKY.toFixed(5)}, 1., sun(b))), smoothstep(-w, w, in_));
  // The post: all places that its round foot sweeps on the way up.
  float h = ${HIGH}. * high, best = -9., x = 0.; vec2 foot = vec2(${POST[0].toFixed(2)}, ${POST[1].toFixed(2)});
  vec2 mid = vec2(${X0}., ${Y0}.) + foot.x * vec2(${f(U[0])}, ${f(U[1])}) + foot.y * vec2(${f(V[0])}, ${f(V[1])});
  for (float i = 0.; i <= 40.; i++) best = max(best, ${R} - length(board(p + vec2(0., h * i / 40.)) - foot));
  x = (p.x - mid.x) / ${(R * Math.hypot(U[0], V[0])).toFixed(1)};
  if (high > .01) {
    float s = clamp(x * .75 + .25, -1., 1.), lit = .22 + .55 * smoothstep(-.35, 1., s);
    c = mix(c, pow(vec3(.34, .52, .36) * lit * 1.1, vec3(1. / 2.2)), smoothstep(-w, w, best));
    c = mix(c, pow(vec3(.34, .50, .36), vec3(1. / 2.2)), smoothstep(-w, w, ${R} - length(board(p + vec2(0., h)) - foot)));
  }
  return c;
}`,
  });
  const tile = (cx, cy) => { const c = ([a, b]) => `${round(cx + a * U[0] / 2 + b * V[0] / 2, 2)} ${round(cy + a * U[1] / 2 + b * V[1] / 2, 2)}`; return `M${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(c).join('L')}Z`; };
  const piece = svg.add('path', { class: 'plain', style: `fill:rgb(${[0, 0, 0].map(() => Math.round(shown(DARK) * 255)).join(' ')})` });
  const letter = (p, t) => { const [a, b] = at(...p); return svg.add('text', { x: a, y: b + 5, class: 'middle', style: 'stroke:none;fill:#fff;font-size:15px;font-weight:700' }, t); };
  letter(A, 'A'); const b = letter(B, 'B');
  const stem = svg.add('path', { class: 'b bold' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const [px, foot] = at(...POST), top = () => foot - HIGH * high, tops = [svg.add('circle', { cx: px, r: 14, class: 'a halo' }), svg.add('circle', { cx: px, r: 8, class: 'a grip' })];
  const ASIDE = [-62, 42]; // the grip is beside the piece, so that no finger covers the tiles
  /** How far the piece is from tile B, in tiles along the board. */
  const apart = () => { const p = [x - bx, y - by], det = U[0] * V[1] - U[1] * V[0]; return Math.max(Math.abs(p[0] * V[1] - p[1] * V[0]), Math.abs(p[1] * U[0] - p[0] * U[1])) / det; };
  stage.drawn(() => {
    paint.set({ high });
    svg.set(piece, { d: tile(x, y) });
    svg.show(b, apart() > 0.35); // not where the piece covers the tile
    svg.set(stem, { d: `M${x - 28} ${y + 19}L${x + ASIDE[0] + 11.5} ${y + ASIDE[1] - 8}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x + ASIDE[0], cy: y + ASIDE[1] });
    for (const e of tops) svg.set(e, { cy: top() });
  });
  stage.numbers(() => `Light from the screen: A **${percent(A)}%** | B **${percent(B)}%**`);
  const go = (a, b_) => { x = limit(a, 80, 226); y = limit(b_, 50, 190); }, sink = (v) => { high = limit(snap(v, 0.05), 0, 1); };
  stage.handle({ at: () => [x + ASIDE[0], y + ASIDE[1]], to: (a, b_) => go(a - ASIDE[0], b_ - ASIDE[1]), axes: [
    { label: 'The gray piece, sideways', min: 80, max: 226, step: 2, get: () => x, set: (v) => go(v, y) }, { label: 'The gray piece, up and down', min: 50, max: 190, step: 2, get: () => y, set: (v) => go(x, v) }] });
  stage.handle({ at: () => [px, top()], way: 'upright', to: (_, y_) => sink((foot - y_) / HIGH), axes: [{ label: 'Height of the post', min: 0, max: 1, step: 0.05, get: () => high, set: sink, say: (v) => `${say(v * 100, 0)}%` }] });
  const lit = () => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, c]) => sun(Math.floor(B[0]) + a, Math.floor(B[1]) + c) > 0.98); // the whole tile
  const put = (act) => () => { act(); stage.update(); };
  return {
    // Half over B: the piece and the tile are seen side by side.
    checks: { same: () => !stage.held && high === 1 && apart() < 0.85 && apart() > 0.2, sun: () => !stage.held && lit() },
    solve: { same: put(() => { high = 1; go(bx - U[0] * 0.5, by - U[1] * 0.5); }), sun: put(() => { go(homeX, homeY); high = 0; }) },
  };
});
