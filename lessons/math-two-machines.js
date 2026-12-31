// A number goes through two machines. Beside them are their graphs: P is on the graph of the first, Q on that of the second.
// When the second undoes the first, Q is always the mirror image of P.
visual('math-two-machines', (stage) => {
  const F = [['× 2', (x) => 2 * x], ['+ 3', (x) => x + 3], ['x²', (x) => x * x]];
  const G = [['+ 3', (x) => x + 3], ['− 3', (x) => x - 3], ['÷ 2', (x) => x / 2], ['√x', (x) => Math.sqrt(x)]];
  const BACK = [2, 1, 3]; // for each f, the g that undoes it
  let f = 0, g = 0, swapped = false, x = 2;
  /** The two machines in their order, and the numbers before, between and after them. */
  const order = () => { const two = [{ name: 'f', color: 'a', does: F[f] }, { name: 'g', color: 'b', does: G[g] }]; return swapped ? two.reverse() : two; };
  const numbers = () => { const [p, q] = order(), mid = p.does[1](x); return [x, mid, q.does[1](mid)]; };

  const svg = stage.svg(360, 282, 'Two machines, one under the other, and their graphs with the line y = x');
  const MID = 54, BOXES = [62, 162];
  svg.add('path', { d: `M${MID} 36V58M${MID - 5} 52l5 6l5 -6M${MID} 110V120M${MID} 144V158M${MID - 5} 152l5 6l5 -6M${MID} 210V232M${MID - 5} 226l5 6l5 -6`, class: 'f' });
  const boxes = BOXES.map((y) => svg.add('rect', { x: 8, y, width: 92, height: 46, rx: 12 }));
  const names = BOXES.map((y) => svg.add('text', { x: MID, y: y + 28 }));
  const values = [28, 137, 253].map((y) => svg.add('text', { x: MID, y, class: 'strong middle' }));
  const plot = stage.plot({ svg, x: [-3, 10], y: [-3, 10], box: [116, 14, 352, 250], xStep: 1, yStep: 1, numbers: false, xName: 'x', yName: 'y' }), { X, Y } = plot;
  for (const v of [5, 10]) svg.add('text', { x: X(0) - 6, y: Y(v) + 5, class: 'end' }, v);
  for (const v of [5, 9]) svg.add('text', { x: X(v), y: Y(0) + 17, class: 'middle' }, v);
  plot.points([[-3, -3], [10, 10]], 'f bold dashed');
  svg.add('text', { x: X(9.3), y: Y(8) + 5, class: 'middle' }, 'y = x');
  const lines = [plot.curve(F[f][1], 'a heavy'), plot.curve(G[g][1], 'b heavy')];
  const stem = svg.add('line', { class: 'f dashed' }), fold = svg.add('line', { class: 'e dashed' });
  const ring = svg.add('circle', { r: 10, class: 'e bold' }), P = svg.add('circle', { r: 6 }), Q = svg.add('circle', { r: 6 });
  const pText = svg.add('text', { class: 'strong' }, 'P'), qText = svg.add('text', { class: 'strong' }, 'Q');
  const knob = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  const inside = (a, b) => Math.min(a, b) >= -3 && Math.max(a, b) <= 10;
  stage.drawn(() => {
    const two = order(), [a, mid, end] = numbers();
    two.forEach((m, i) => {
      svg.set(boxes[i], { class: `${m.color} area` });
      svg.set(names[i], { class: `${m.color} strong middle` }, `${m.name}:  ${m.does[0]}`);
    });
    [a, mid, end].forEach((v, i) => svg.set(values[i], {}, `${exact(v) ? '' : '≈ '}${say(v)}`));
    lines[0].redo(F[f][1]);
    lines[1].redo(G[g][1]);
    svg.set(stem, { x1: X(a), x2: X(a), y1: Y(0), y2: Y(limit(mid, -3, 10)) });
    for (const c of knob) svg.set(c, { cx: X(a), cy: Y(0) });
    for (const [e, on] of [[P, inside(a, mid)], [pText, inside(a, mid)], [ring, inside(a, mid)], [fold, inside(a, mid)], [Q, inside(mid, end)], [qText, inside(mid, end)]]) svg.show(e, on);
    svg.set(P, { cx: X(a), cy: Y(mid), class: `${two[0].color} dot` });
    svg.set(Q, { cx: X(mid), cy: Y(end), class: `${two[1].color} dot` });
    // Each letter on the outer side of the mirror line, unless the two points are on each other or close: then the letters go apart.
    const left = mid >= a, close = Math.hypot(X(a) - X(mid), Y(mid) - Y(end)) < 24, below = close ? left : mid >= end;
    svg.set(pText, { x: X(a) + (left ? -11 : 11), y: Y(mid) + (left ? -5 : 15), class: `${two[0].color} strong ${left ? 'end' : ''}` });
    svg.set(qText, { x: Math.min(X(mid) + (below ? 13 : -13), 346), y: Math.max(Y(end) + (below ? 17 : -7), 27), class: `${two[1].color} strong ${below ? '' : 'end'}` });
    svg.set(ring, { cx: X(mid), cy: Y(a) });
    svg.set(fold, { x1: X(a), y1: Y(mid), x2: X(mid), y2: Y(a) });
  });
  stage.numbers(() => { const end = numbers()[2]; return `$${swapped ? '\\a{f}(\\b{g}(' : '\\b{g}(\\a{f}('}${say(x)}))$ ${is(end)}`; });
  const go = (v) => { x = limit(snap(v, 0.5), 0, 5); };
  stage.handle({ at: () => [X(x), Y(0)], to: (px) => go(plot.xAt(px)), way: 'sideways', axes: [{ label: 'The number that goes in', min: 0, max: 5, step: 0.5, get: () => x, set: go }] });
  stage.choice({ label: 'Machine f', options: F.map(([n]) => `f: ${n}`), get: () => f, set: (i) => { f = i; } });
  stage.choice({ label: 'Machine g', options: G.map(([n]) => `g: ${n}`), get: () => g, set: (i) => { g = i; } });
  stage.buttons([['Swap the machines', () => { swapped = !swapped; }]]);
  const undone = (k) => f === k && g === BACK[k] && !swapped;
  const set = (...to) => () => { [f, g, swapped, x] = to; stage.update(); };
  return {
    checks: { ten: () => x === 2 && numbers()[2] === 10, back: () => undone(0), square: () => undone(2) && x > 1 },
    solve: { ten: set(0, 0, true, 2), back: set(0, 2, false, 2), square: set(2, 3, false, 3) },
  };
});
