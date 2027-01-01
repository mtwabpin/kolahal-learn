// Two people's incomes as one point on a map: Ana's across, Ben's up. On the steep line the ratio stays 3, on the flat one the gap stays 20. Between the two lines the gap is wider
// and the ratio is smaller, so two measures of inequality say opposite things.
visual('economy-inequality-gap', (stage) => {
  const A = 10, B = 30, FAR = 40, TALL = 80, MOST = 76, BOX = [36, 20, 244, 276], COLS = [284, 328];
  let ana = A, ben = B;
  const svg = stage.svg(360, 322, 'A map with the income of Ana across and that of Ben upward, with two lines through the start, and beside it both incomes as columns');
  const plot = stage.plot({ svg, x: [0, FAR], y: [0, TALL], box: BOX, xStep: 10, yStep: 20 }), { X, Y } = plot;
  plot.inside.add('path', { d: `M${X(A)} ${Y(B)}L${X(TALL / 3)} ${Y(TALL)}H${X(FAR)}V${Y(FAR + B - A)}Z`, class: 'b area plain', style: 'fill-opacity:.25' });
  plot.inside.add('path', { d: `M${X(0)} ${Y(0)}L${X(TALL / 3)} ${Y(TALL)}`, class: 'd bold' });
  plot.inside.add('path', { d: `M${X(0)} ${Y(B - A)}L${X(FAR)} ${Y(FAR + B - A)}`, class: 'e bold' });
  svg.add('text', { x: X(TALL / 3), y: 13, class: 'middle strong d' }, 'same ratio');
  const flat = svg.add('text', { x: X(FAR) - 2, y: Y(44), class: 'end strong e' }, 'same gap');
  svg.add('text', { x: X(FAR), y: 312, class: 'end' }, 'Ana has');
  svg.add('text', { x: 4, y: 10 }, 'Ben has');
  const guide = svg.add('path', { class: 'f dashed' }), cols = ['c', 'a'].map((c) => svg.add('rect', { width: 30, rx: 2, class: `${c} area`, style: 'fill-opacity:.55' }));
  const gap = svg.add('path', { class: 'e bold' }), gapName = svg.add('text', { x: COLS[0], class: 'middle strong e' });
  ['Ana', 'Ben'].forEach((t, i) => svg.add('text', { x: COLS[i], y: 292, class: `middle strong ${'ca'[i]}` }, t));
  const values = ['c', 'a'].map((c, i) => svg.add('text', { x: COLS[i], y: 311, class: `middle ${c}` }));
  svg.add('line', { x1: 264, x2: 350, y1: 276, y2: 276, class: 'axis' });
  svg.add('circle', { cx: X(A), cy: Y(B), r: 5, class: 'f dot' });
  const way = svg.arrow('f bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  stage.drawn(() => {
    const [x, y] = [X(ana), Y(ben)], far = Math.hypot(x - X(A), y - Y(B));
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    if (far > 24) way.to(X(A), Y(B), x - (x - X(A)) / far * 15, y - (y - Y(B)) / far * 15, 9); else way.show(false);
    svg.show(flat, Math.hypot(x - X(FAR) + 34, y - Y(44) + 5) > 48);
    svg.set(guide, { d: `M${x + 15} ${y}H${COLS[1] - 15}` });
    [ana, ben].forEach((v, i) => { svg.set(cols[i], { x: COLS[i] - 15, y: Y(v), height: Y(0) - Y(v) }); svg.set(values[i], {}, String(v)); });
    const [low, high] = [Y(Math.min(ana, ben)), Y(Math.max(ana, ben))], over = ben >= ana;
    svg.set(gap, { d: low - high > 1 ? `M${COLS[over ? 0 : 1]} ${low}V${high}` : '' });
    svg.set(gapName, { x: COLS[over ? 0 : 1], y: (low + high) / 2 + 5 }, low - high > 20 ? String(Math.abs(ben - ana)) : '');
  });
  const word = (v, was, more, less) => (Math.abs(v - was) < 1e-9 ? 'as before' : v > was ? more : less);
  stage.numbers(() => `[e:gap ${say(ben - ana)}]: ${word(ben - ana, B - A, 'wider', 'smaller')} | [d:ratio ${say(ben / ana, 1)}]: ${word(ben / ana, B / A, 'larger', 'smaller')}`);
  const setA = (v) => { ana = limit(snap(v, 2), 4, FAR); ben = Math.max(ben, ana); }, setB = (v) => { ben = limit(snap(v, 2), ana, MOST); };
  stage.handle({
    at: () => [X(ana), Y(ben)], to: (x, y) => { ana = limit(snap(plot.xAt(x), 2), 4, FAR); setB(plot.yAt(y)); },
    axes: [{ label: 'Ana has', min: 4, max: FAR, step: 2, get: () => ana, set: setA }, { label: 'Ben has', min: 4, max: MOST, step: 2, get: () => ben, set: setB }],
  });
  const go = (a, b) => () => { [ana, ben] = [a, b]; stage.update(); }, free = () => !stage.held;
  return {
    checks: { twice: () => free() && ana === 20 && ben === 60, more: () => free() && ana === 20 && ben === 40, both: () => free() && ben - ana > 20 && ben / ana < 3 },
    solve: { twice: go(20, 60), more: go(20, 40), both: go(30, 60) },
  };
});
