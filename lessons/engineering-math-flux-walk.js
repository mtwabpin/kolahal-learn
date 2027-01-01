// Green's theorem as a way to measure an area: a walker goes along the shore of a lake, and a string from a post sweeps over the ground.
// What it sweeps to the left counts plus, what it sweeps back counts minus. Once round, the area of the lake is left.
visual('engineering-math-flux-walk', (stage) => {
  const W = 360, H = 244, CX = 182, CY = 104, U = 3.7, FULL = 3000, B = (FULL / Math.PI - 24) / 38; // 3.7 units are 1 m, and B makes the lake 3000 m²
  let t = 0, post = 0; // how many times round, counterclockwise, and which post

  // ---- The numbers ----
  /** The shore: convex, with its area by the same theorem π (38 B + 2 · 4 · 3). */
  const shore = (k) => { const a = k * TAU - Math.PI / 2; return [38 * Math.cos(a) + 4 * Math.cos(2 * a), B * Math.sin(a) + 3 * Math.sin(2 * a)]; };
  // The outer post stands on the tangent at the start. So the string first sweeps one way only, and then the other way only.
  const START = shore(0), next = shore(1e-5), q = Math.hypot(next[0] - START[0], next[1] - START[1]), ALONG = [(next[0] - START[0]) / q, (next[1] - START[1]) / q];
  const POSTS = [[START[0] - 36 * ALONG[0], START[1] - 36 * ALONG[1]], [-8, 3]];
  /** The area swept from the post until the place k: the sum of thin triangles, half of x dy - y dx each. */
  function swept(k = t, o = POSTS[post]) {
    if (Math.abs(k) === 1) return k * FULL;
    const n = 400;
    let sum = 0, [x, y] = [START[0] - o[0], START[1] - o[1]];
    for (let i = 1; i <= n; i++) { const p = shore(k * i / n), a = p[0] - o[0], b = p[1] - o[1]; sum += (x * b - y * a) / 2; [x, y] = [a, b]; }
    return sum;
  }
  let MOST = 0;
  for (let k = 0; k <= 1; k += 0.01) if (swept(k, POSTS[0]) > swept(MOST, POSTS[0])) MOST = k;
  const put = (v) => { t = limit(round(v, 4), -1, 1); if (Math.abs(t) > 0.985) t = Math.sign(t); if (Math.abs(t) < 0.012) t = 0; };

  // ---- The drawing ----
  const at = ([x, y]) => [CX + x * U, CY - y * U], path = (list) => `M${list.map((p) => at(p).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const svg = stage.svg(W, H, 'A lake seen from above, a post, and a walker on the shore who holds the end of a string from the post');
  const lake = Array.from({ length: 73 }, (_, k) => shore(k / 72));
  svg.add('path', { d: `${path(lake)}Z`, class: 'a area', style: 'fill-opacity:.22' });
  const over = svg.add('path', { class: 'area plain' }), gone = svg.add('path', { class: 'bold' }), string = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' });
  const [sx, sy] = at(START);
  svg.add('path', { d: `M${sx} ${sy - 7}V${sy + 7}`, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('text', { x: sx, y: sy + 32, class: 'middle' }, 'start');
  svg.add('text', { x: CX + 40, y: CY + 4, class: 'a middle' }, 'lake');
  const stake = svg.add('rect', { width: 12, height: 12, rx: 2, style: 'fill:var(--text);stroke:var(--card)' }), word = svg.add('text', { class: 'middle' }, 'post');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const o = POSTS[post], n = Math.max(2, Math.ceil(Math.abs(t) * 90)), list = Array.from({ length: n + 1 }, (_, k) => shore(t * k / n)), c = t < 0 ? 'c' : 'd';
    svg.set(over, { d: `${path([o, ...list])}Z`, class: `${c} area plain`, style: 'fill-opacity:.4' });
    svg.set(gone, { d: path(list), class: `${c} heavy` });
    svg.set(string, { d: path([o, shore(t)]) });
    const [x, y] = at(o), [gx, gy] = at(shore(t));
    svg.set(stake, { x: x - 6, y: y - 6 });
    svg.show(word, !post);
    svg.set(word, { x, y: y + 24 });
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  stage.drawn(draw);
  stage.numbers(() => `Walked ${is(100 * Math.abs(t), 0)}%${t < 0 ? ' clockwise' : ''} | [${t < 0 ? 'c' : 'd'}:Swept] ${is(swept(), 0)} m²`);
  stage.handle({
    at: () => at(shore(t)),
    // The walker stays on the shore, and goes to the place on it that is nearest to the finger, but doesn't cut across the lake.
    to: (x, y) => {
      let best = t, least = Infinity;
      for (let k = -0.2; k <= 0.2; k += 0.0025) { const v = limit(t + k, -1, 1), [a, b] = at(shore(v)), d = Math.hypot(a - x, b - y); if (d < least - 1e-9) { least = d; best = v; } }
      put(best);
    },
    axes: [{ label: 'The walker, rounds counterclockwise', min: -1, max: 1, step: 0.02, get: () => t, set: put, say: () => `${say(Math.abs(t))} of a round ${t < 0 ? 'clockwise' : 'counterclockwise'}, swept ${say(swept(), 0)} square meters` }],
  });
  stage.choice({ label: 'Where the post stands', options: ['Post on land', 'Post in the lake'], get: () => post, set: (k) => { if (k !== post) { post = k; t = 0; } } });
  const go = (k, v) => () => { if (k !== null) post = k; t = v; stage.update(); };
  return {
    checks: {
      most: () => !stage.held && !post && swept() > swept(MOST) - 12, round: () => !stage.held && !post && t === 1,
      back: () => !stage.held && t === -1, other: () => !stage.held && post === 1 && t === 1,
    },
    solve: { most: go(0, MOST), round: go(0, 1), back: go(0, -1), other: go(1, 1) },
  };
});
