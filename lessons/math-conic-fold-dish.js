// The parabola by folding: Q on the lower edge of a paper is folded onto the focus F. The crease is as far from Q as from F,
// and it touches the curve at P, right above Q. Taken as a mirror, it sends the ray that comes straight down to F.
visual('math-conic-fold-dish', (stage) => {
  const W = 360, H = 318, S = 22, CX = 180, EDGE = 290, SIDE = 7;
  let q = -3, f = 2, from = -7, to = -3; // the place of Q, the height of the focus over the vertex, and where it was folded
  // Heights are counted from the edge. The vertex is at f, and the focus at 2f.
  const high = (x) => x * x / (4 * f) + f, X = (x) => CX + x * S, Y = (y) => EDGE - y * S;

  const svg = stage.svg(W, H, 'A sheet of paper with a point F, its creases, and the curve that they touch');
  const cut = svg.add('clipPath', { id: 'fold-dish' });
  cut.append(svg.add('rect', { x: 6, y: 4, width: 348, height: EDGE - 4 }));
  svg.add('rect', { x: 6, y: 4, width: 348, height: EDGE - 4, class: 'f area plain', style: 'fill-opacity:.09' });
  const inside = svg.group({ 'clip-path': 'url(#fold-dish)' }), folds = inside.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.55' });
  svg.add('line', { x1: 6, x2: 354, y1: EDGE, y2: EDGE, class: 'b heavy' });
  const curve = inside.add('path', { class: 'e heavy' }), crease = inside.add('line', { class: 'd bold' });
  const ray = inside.add('line', { class: 'b bold dashed' }), down = svg.add('line', { class: 'b bold' }), back = svg.add('line', { class: 'a bold' });
  const arcs = svg.add('path', { class: 'd' }), dot = svg.add('circle', { r: 6, class: 'e dot' });
  const spots = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` }), svg.add('text', { class: `${c} strong middle` }, c === 'a' ? 'F' : 'Q')]);
  const name = svg.add('text', { class: 'e strong middle' }, 'P');

  /** The crease for Q at x, as a long line: it has the slope x / 2f, and touches the curve there. */
  const fold = (x) => { const m = x / 2 / f, y = high(x); return [X(-9), Y(y + m * (-9 - x)), X(9), Y(y + m * (9 - x))]; };
  function draw() {
    const y = high(q), [px, py] = [X(q), Y(y)];
    let d = '';
    for (let x = from; x <= to + 1e-9; x += 0.5) { const [a, b, c, e] = fold(x); d += `M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${e.toFixed(1)}`; }
    svg.set(folds, { d });
    svg.set(curve, { d: Array.from({ length: 81 }, (_, i) => { const x = from + (to - from) * i / 80; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(high(x)).toFixed(1)}`; }).join('') });
    const [x1, y1, x2, y2] = fold(q);
    svg.set(crease, { x1, y1, x2, y2 });
    svg.set(ray, { x1: px, y1: 4, x2: px, y2: py });
    svg.set(down, { x1: px, y1: py, x2: px, y2: EDGE });
    svg.set(back, { x1: px, y1: py, x2: CX, y2: Y(2 * f) });
    svg.set(dot, { cx: px, cy: py });
    // The angle between the ray and the crease, and the same one between the crease and the way to F.
    const slant = Math.atan2(q / 2 / f, 1), side = q < 0 ? 1 : -1, R = 26, dir = (v) => `${(px + R * Math.cos(v)).toFixed(1)} ${(py - R * Math.sin(v)).toFixed(1)}`;
    const upper = q < 0 ? slant + Math.PI : slant, lower = q < 0 ? slant : slant + Math.PI, toF = Math.atan2(2 * f - y, -q);
    svg.set(arcs, { d: Math.abs(q) < 1 ? '' : `M${dir(Math.PI / 2)}A${R} ${R} 0 0 ${side > 0 ? 0 : 1} ${dir(upper)}M${dir(lower)}A${R} ${R} 0 0 ${side > 0 ? 0 : 1} ${dir(toF)}` });
    [[CX, Y(2 * f)], [px, EDGE]].forEach(([a, b], i) => { for (const e of spots[i].slice(0, 2)) svg.set(e, { cx: a, cy: b }); });
    svg.set(spots[0][2], { x: CX + (q > 0 ? -24 : 24), y: Y(2 * f) + 5 });
    svg.set(spots[1][2], { x: px + 24, y: EDGE + 19 });
    svg.set(name, { x: px + (q < 0 ? -18 : 18), y: py + 16 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:P to F] ${is(high(q))} | [b:P to the edge] ${is(high(q))} | f = ${say(f)}`);
  const set = (v) => { q = limit(snap(v, 0.5), -SIDE, SIDE); from = Math.min(from, q); to = Math.max(to, q); }, setF = (v) => { f = limit(snap(v, 0.25), 1.5, 3.5); };
  stage.handle({ at: () => [X(q), EDGE], to: (x) => set((x - CX) / S), way: 'sideways', axes: [{ label: 'Q along the edge', min: -SIDE, max: SIDE, step: 0.5, get: () => q, set }] });
  stage.handle({ at: () => [CX, Y(2 * f)], to: (x, y) => setF((EDGE - y) / S / 2), way: 'upright', axes: [{ label: 'Focal length f', min: 1.5, max: 3.5, step: 0.25, get: () => f, set: setF }] });
  const go = (x, y) => () => { set(-SIDE); set(SIDE); set(x); f = y; stage.update(); };
  return {
    checks: { sweep: () => from <= -SIDE && to >= SIDE, level: () => Math.abs(q) === 2 * f, flatter: () => Math.abs(q) === 6 && f === 3 },
    solve: { sweep: go(7, 2), level: go(4, 2), flatter: go(6, 3) },
  };
});
