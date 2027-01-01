// A sheet of 10 by 8 squares that loses a strip on the right and one at the top. Their corner is counted in both, so it has to be added back once.
visual('math-below-zero-corner', (stage) => {
  const LEFT = 64, TOP = 24, U = 26, W = 10, H = 8, MOST = 5;
  let right = 0, top = 0;
  const X = (v) => LEFT + v * U, Y = (v) => TOP + v * U, rest = () => (W - right) * (H - top);
  const setRight = (v) => { right = limit(Math.round(v), 0, MOST); }, setTop = (v) => { top = limit(Math.round(v), 0, MOST); };

  const svg = stage.svg(360, 262, 'A sheet of 10 by 8 squares. A strip on its right side and a strip at its top can be taken away, and they share a corner');
  const left = svg.add('rect', { class: 'a area plain' });
  const strips = { c: svg.add('rect', { y: TOP, height: H * U, class: 'c area plain' }), b: svg.add('rect', { x: LEFT, y: TOP, width: W * U, class: 'b area plain' }) };
  for (let v = 0; v <= W; v++) svg.add('line', { x1: X(v), x2: X(v), y1: TOP, y2: Y(H), class: 'grid' });
  for (let v = 0; v <= H; v++) svg.add('line', { x1: LEFT, x2: X(W), y1: Y(v), y2: Y(v), class: 'grid' });
  const border = svg.add('path', { class: 'a bold' }), corner = svg.add('rect', { y: TOP, class: 'd heavy' });
  const value = (color, size = 15) => svg.add('text', { class: `${color} strong middle`, style: `font-size:${size}px` });
  const texts = { a: value('a', 22), b: value('b'), c: value('c'), d: value('d') };
  const wide = svg.add('text', { y: Y(H) + 21, class: 'middle' }), high = svg.add('text', { x: LEFT - 12, class: 'end' });
  const grips = ['c', 'b'].map((color) => { const g = svg.group(); g.add('circle', { r: 14, class: `${color} halo` }); g.add('circle', { r: 8, class: `${color} grip` }); return g; });
  const holdRight = () => [X(W - right), Y((H + top) / 2)], holdTop = () => [X((W - right) / 2), Y(top)];
  stage.drawn(() => {
    svg.set(left, { x: LEFT, y: Y(top), width: (W - right) * U, height: (H - top) * U });
    svg.set(border, { d: `M${LEFT} ${Y(top)}H${X(W - right)}V${Y(H)}H${LEFT}Z` });
    svg.set(strips.c, { x: X(W - right), width: right * U });
    svg.set(strips.b, { height: top * U });
    svg.set(corner, { x: X(W - right), width: right * U, height: top * U });
    svg.show(corner, right * top > 0);
    for (const [name, on, x, y, text] of [
      ['a', true, X((W - right) / 2), Y((H + top) / 2) + 8, rest()],
      ['b', top > 0, X(0) + 24, Y(top / 2) + 5, `−${W * top}`],
      ['c', right > 0, X(W - right / 2), Y(H) - 7, `−${H * right}`],
      ['d', right * top > 0, X(W - right / 2), Y(top / 2) + 5, `+${right * top}`],
    ]) { svg.show(texts[name], on); svg.set(texts[name], { x, y }, text); }
    svg.set(wide, { x: X((W - right) / 2) }, right ? `${W} − ${right}` : W);
    svg.set(high, { y: Y((H + top) / 2) + 5 }, top ? `${H} − ${top}` : H);
    [holdRight(), holdTop()].forEach(([x, y], i) => svg.set(grips[i].root, { transform: `translate(${x} ${y})` }));
  });
  stage.numbers(() => (right + top === 0 ? `**[a:${W * H}]** squares` : `${W * H}${right ? ` [c:− ${H * right}]` : ''}${top ? ` [b:− ${W * top}]` : ''}${right * top ? ` [d:+ ${right * top}]` : ''} = **[a:${rest()}]**`));
  stage.handle({ at: holdRight, to: (x) => setRight(W - (x - LEFT) / U), way: 'sideways',
    axes: [{ label: 'Columns taken away on the right', min: 0, max: MOST, step: 1, get: () => right, set: setRight }] });
  stage.handle({ at: holdTop, to: (x, y) => setTop((y - TOP) / U), way: 'upright',
    axes: [{ label: 'Rows taken away at the top', min: 0, max: MOST, step: 1, get: () => top, set: setTop }] });
  const set = (r, t) => () => { [right, top] = [r, t]; stage.update(); };
  return {
    checks: { strip: () => !stage.held && right === 3 && top === 0, both: () => !stage.held && right === 3 && top === 2, twelve: () => !stage.held && right * top === 12 },
    solve: { strip: set(3, 0), both: set(3, 2), twelve: set(3, 4) },
  };
});
