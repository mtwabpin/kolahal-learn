// Brackets as an area: a rectangle of unit squares, cut in two. The cut and the corner are pulled.
visual('math-brackets-as-area', (stage) => {
  const U = 23, X = 40, Y = 48, WIDE = 13, HIGH = 8;
  let a = 4, b = 5, wide = 9;
  const svg = stage.svg(360, 252, 'A rectangle of small squares, cut in two parts from top to bottom');
  const left = svg.add('rect', { x: X, y: Y, class: 'a area' }), right = svg.add('rect', { y: Y, class: 'b area' });
  const lines = svg.add('path', { style: 'stroke:var(--card);stroke-width:1' });
  const edges = [svg.add('rect', { x: X, y: Y, class: 'a bold' }), svg.add('rect', { y: Y, class: 'b bold' })];
  const text = (color) => svg.add('text', { class: `${color} strong middle` });
  const nameA = text('d'), nameB = text('a'), nameC = text('b'), areaB = text('a'), areaC = text('b');
  const cut = svg.add('line', { y1: Y, class: 'e bold' });
  const point = () => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; };
  const cutGrip = point(), corner = point();
  const move = (g, x, y) => g.set(g.root, { transform: `translate(${x} ${y})` });
  stage.drawn(() => {
    const c = wide - b, mid = X + b * U, end = X + wide * U, foot = Y + a * U;
    for (const e of [left, edges[0]]) svg.set(e, { width: b * U, height: a * U });
    for (const e of [right, edges[1]]) svg.set(e, { x: mid, width: c * U, height: a * U });
    let d = '';
    for (let i = 1; i < wide; i++) d += `M${X + i * U} ${Y}V${foot}`;
    for (let i = 1; i < a; i++) d += `M${X} ${Y + i * U}H${end}`;
    svg.set(lines, { d });
    svg.set(cut, { x1: mid, x2: mid, y2: foot });
    svg.set(nameA, { x: X - 20, y: Y + a * U / 2 + 5 }, a);
    svg.set(nameB, { x: X + b * U / 2, y: Y - 22 }, b);
    svg.set(nameC, { x: mid + c * U / 2, y: Y - 22 }, c);
    svg.set(areaB, { x: X + b * U / 2, y: Y + a * U / 2 + 5 }, a * b);
    svg.set(areaC, { x: mid + c * U / 2, y: Y + a * U / 2 + 5 }, a * c);
    move(cutGrip, mid, Y);
    move(corner, end, foot);
  });
  const setCut = (v) => { b = limit(Math.round(v), 1, wide - 1); };
  // A narrower rectangle pushes the cut along.
  const setWide = (v) => { wide = limit(Math.round(v), 3, WIDE); setCut(b); };
  const setHigh = (v) => { a = limit(Math.round(v), 3, HIGH); };
  stage.handle({
    at: () => [X + b * U, Y], to: (x) => setCut((x - X) / U), way: 'sideways',
    axes: [{ label: 'Place of the cut', min: 1, max: WIDE - 1, step: 1, get: () => b, set: setCut }],
  });
  stage.handle({
    at: () => [X + wide * U, Y + a * U], to: (x, y) => { setWide((x - X) / U); setHigh((y - Y) / U); },
    axes: [{ label: 'Width', min: 3, max: WIDE, step: 1, get: () => wide, set: setWide }, { label: 'Height', min: 3, max: HIGH, step: 1, get: () => a, set: setHigh }],
  });
  stage.numbers(() => `$\\d{${a}} \\cdot (\\a{${b}} + \\b{${wide - b}}) = \\a{${a * b}} + \\b{${a * (wide - b)}} = ${a * wide}$`);
  const set = (...to) => () => { [a, b, wide] = to; stage.update(); };
  return {
    checks: { twelve: () => a === 4 && wide === 9 && b === 3, head: () => a === 7 && wide === 12 && b === 10 },
    solve: { twelve: set(4, 3, 9), head: set(7, 10, 12) },
  };
});
