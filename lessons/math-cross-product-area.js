// Two arrows on a floor span a parallelogram, and their cross product stands on it, as long as the area is large. It turns
// over when the way from a to b goes round the other way. Seen from above at a slant, without perspective.
visual('math-cross-product-area', (stage) => {
  const U = 38, FLAT = 0.52, TALL = 0.85, CX = 180, CY = 154, EDGE = 3, PART = 4, NEAR = 2;
  let a = [3, 0], b = [1, 2], view = 35;
  /** The part of the cross product that stands on the floor. The other two are 0, as both arrows lie on it. */
  const cross = () => a[0] * b[1] - a[1] * b[0];
  const turn = () => [Math.cos(view * TAU / 360), Math.sin(view * TAU / 360)];
  const see = (x, y, z = 0) => { const [c, s] = turn(); return [CX + (y * c - x * s) * U, CY + ((x * c + y * s) * FLAT - z * TALL) * U]; };
  const ground = (px, py) => { const [c, s] = turn(), u = (px - CX) / U, v = (py - CY) / U / FLAT; return [v * c - u * s, u * c + v * s]; };
  const path = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;

  const svg = stage.svg(360, 308, 'Two arrows on a floor, the parallelogram between them and the arrow that stands on it');
  const g = svg.group();
  // A long parallelogram can reach over the edge of the drawing. It is cut off there.
  svg.add('clipPath', { id: 'cross-product-cut' }).append(svg.add('rect', { x: 0, y: 0, width: 360, height: 308 }));
  function arrow([x1, y1], [x2, y2], name, wide = 2.5) {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], h = Math.min(13, l), [bx, by] = [x2 - ux * h, y2 - uy * h];
    g.add('line', { x1, y1, x2: bx, y2: by, class: name, style: `stroke-width:${wide}` });
    g.add('path', { d: `M${x2} ${y2}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z`, class: `${name} solid plain` });
  }
  function draw() {
    g.clear();
    const n = cross(), O = see(0, 0), named = (v) => { const p = see(...v), l = Math.hypot(p[0] - O[0], p[1] - O[1]) || 1; return [p[0] + (p[0] - O[0]) / l * 24, p[1] + (p[1] - O[1]) / l * 22 + 5]; }, top = see(0, 0, n / PART), stand = () => {
      if (!n) return;
      arrow(O, top, 'd', 4);
      // At the right of its tip, or at the left when a or b has its name there.
      const y = top[1] + (n > 0 ? 8 : 4), left = [a, b].some((v) => { const [u, w] = named(v); return u > top[0] && u < top[0] + 62 && Math.abs(w - y) < 18; });
      g.add('text', { x: top[0] + (left ? -12 : 12), y, class: `d strong ${left ? 'end' : ''}` }, 'a × b');
    };
    // Below the floor it is seen through it.
    if (n < 0) stand();
    g.add('path', { d: `${path([[-EDGE, -EDGE], [EDGE, -EDGE], [EDGE, EDGE], [-EDGE, EDGE]].map((p) => see(...p)))}Z`, class: 'f plain', style: 'fill:color-mix(in srgb, var(--muted) 14%, transparent)' });
    for (let k = -EDGE; k <= EDGE; k++) for (const [p, q] of [[[k, -EDGE], [k, EDGE]], [[-EDGE, k], [EDGE, k]]]) g.add('path', { d: path([see(...p), see(...q)]), class: 'grid' });
    g.add('path', { d: `${path([O, see(...a), see(a[0] + b[0], a[1] + b[1]), see(...b)])}Z`, class: 'd area', 'clip-path': 'url(#cross-product-cut)' });
    // The turn from a to b, the short way.
    const from = Math.atan2(a[1], a[0]), by = Math.atan2(n, a[0] * b[0] + a[1] * b[1]), R = 0.8;
    if (n) {
      const arc = Array.from({ length: 25 }, (_, i) => see(R * Math.cos(from + by * i / 24), R * Math.sin(from + by * i / 24)));
      g.add('path', { d: path(arc), class: 'e bold' });
      const [x2, y2] = arc[24], [x1, y1] = arc[20], l = Math.hypot(x2 - x1, y2 - y1) || 1, [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
      g.add('path', { d: path([[x2 - ux * 8 - uy * 5, y2 - uy * 8 + ux * 5], [x2, y2], [x2 - ux * 8 + uy * 5, y2 - uy * 8 - ux * 5]]), class: 'e bold' });
    }
    for (const [v, name] of [[a, 'a'], [b, 'b']]) {
      const p = see(...v), [x, y] = named(v);
      g.add('circle', { cx: p[0], cy: p[1], r: 14, class: `${name} area`, style: 'stroke-opacity:.5' });
      arrow(O, p, name);
      g.add('text', { x, y, class: `${name} strong middle` }, name);
    }
    if (n > 0) stand();
    g.add('circle', { cx: O[0], cy: O[1], r: 4, class: 'dot' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = cross(), col = (v) => `\\matrix{${v[0]} \\\\ ${v[1]} \\\\ ${v[2] ?? 0}}`;
    return `$\\a{${col(a)}} \\times \\b{${col(b)}} = \\d{${col([0, 0, n])}}$ | [d:Area] = ${say(Math.abs(n))}`;
  });
  const put = (p, other) => {
    const v = p.map((k) => limit(Math.round(k), -EDGE, EDGE) + 0);
    return Math.hypot(...v) >= 1 && Math.hypot(v[0] - other[0], v[1] - other[1]) >= NEAR ? v : null;
  };
  const setA = (p) => { a = put(p, b) ?? a; }, setB = (p) => { b = put(p, a) ?? b; };
  for (const [name, get, set] of [['a', () => a, setA], ['b', () => b, setB]]) {
    stage.handle({
      at: () => see(...get()), to: (x, y) => set(ground(x, y)),
      axes: ['x', 'y'].map((way, i) => ({ label: `${name}, ${way}`, min: -EDGE, max: EDGE, step: 1, get: () => get()[i], set: (v) => { const p = [...get()]; p[i] = v; set(p); } })),
    });
  }
  stage.slider({ label: 'Walk around it', min: -145, max: 215, step: 5, get: () => view, set: (v) => { view = v; }, say: (v) => `${say(v - 35)}°` });
  const go = (v, w) => () => { [a, b] = [v, w]; stage.update(); };
  return {
    checks: { eight: () => cross() === 8, down: () => cross() < 0, none: () => cross() === 0 },
    solve: { eight: go([3, 1], [1, 3]), down: go([3, 1], [1, -2]), none: go([3, 0], [-2, 0]) },
  };
});
