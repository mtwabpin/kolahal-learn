// What grows and what stays: a flower bed with tiles around it. Its corner is pulled, and the two ends of the path move out as they are,
// while each flower more in a row brings two tiles.
visual('primary-patterns-grow-and-stay', (stage) => {
  const CELL = 32, X = 20, Y = 8, LONG = 8, DEEP = 3;
  let cols = 2, rows = 1;
  const ends = () => 2 * (rows + 2), sides = (c = cols) => 2 * c, tiles = (c = cols) => sides(c) + ends();

  const svg = stage.svg(360, 200, 'A bed of flowers with square tiles all around it');
  const shapes = svg.group();
  function flower(x, y) {
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - TAU / 4; shapes.add('circle', { cx: x + 5.6 * Math.cos(a), cy: y + 5.6 * Math.sin(a), r: 4.6, class: 'c solid plain' }); }
    shapes.add('circle', { cx: x, cy: y, r: 3.6, class: 'plain', style: 'fill:var(--card)' });
  }
  function draw() {
    shapes.clear();
    shapes.add('rect', { x: X + CELL, y: Y + CELL, width: cols * CELL, height: rows * CELL, class: 'd area plain' });
    for (let c = 0; c < cols + 2; c++) {
      for (let r = 0; r < rows + 2; r++) {
        const x = X + c * CELL, y = Y + r * CELL, end = c === 0 || c === cols + 1;
        if (end || r === 0 || r === rows + 1) shapes.add('rect', { x: x + 1.5, y: y + 1.5, width: CELL - 3, height: CELL - 3, rx: 4, class: `${end ? 'b' : 'a'} area bold` });
        else flower(x + CELL / 2, y + CELL / 2);
      }
    }
    // Under each flower of a row: how many tiles there are when the bed ends with it.
    const foot = Y + (rows + 2) * CELL + 20;
    for (let c = 1; c <= cols; c++) shapes.add('text', { x: X + (c + 0.5) * CELL, y: foot, class: `middle ${c === cols ? 'strong' : ''}` }, tiles(c));
    shapes.add('text', { x: X + CELL / 2, y: foot, class: 'middle' }, 'tiles');
    const [x, y] = corner();
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  }
  const corner = () => [X + (cols + 1) * CELL, Y + (rows + 1) * CELL];
  stage.drawn(draw);
  const long = (n) => { cols = limit(Math.round(n), 1, LONG); }, deep = (n) => { rows = limit(Math.round(n), 1, DEEP); };
  stage.handle({
    at: corner, to: (x, y) => { long((x - X) / CELL - 1); deep((y - Y) / CELL - 1); },
    axes: [{ label: 'Flowers in a row', min: 1, max: LONG, step: 1, get: () => cols, set: long }, { label: 'Rows of flowers', min: 1, max: DEEP, step: 1, get: () => rows, set: deep }],
  });
  stage.numbers(() => `$\\a{2 \\times ${cols}} + \\b{${ends()}} = ${tiles()}$ | tiles`);
  const set = (...to) => () => { [cols, rows] = to; stage.update(); };
  return {
    checks: { four: () => rows === 1 && cols === 4 && !stage.held, twenty: () => rows === 1 && cols === 7 && !stage.held, deep: () => rows === 2 && cols === 6 && !stage.held },
    solve: { four: set(4, 1), twenty: set(7, 1), deep: set(6, 2) },
  };
});
