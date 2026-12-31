// A loop in a loop lays tiles, row after row. A finger pulls the corner of the pattern, and two numbers say how each tile is turned.
visual('programming-tile-loops', (stage) => {
  const W = 360, H = 330, TILE = 33, LEFT = 8, TOP = 3, MOST = [10, 5];
  let columns = 6, rows = 4, byX = 1, byY = 2, share = 1; // share: how much of the program has run, from 0 to 1

  const all = () => columns * rows, laid = () => Math.round(share * all());
  /** Quarter turns of the tile at x, y. */
  const turned = (x, y) => (x * byX + y * byY) % 4;

  const svg = stage.svg(W, H, 'A pattern of square tiles, and below it the two loops that lay them');
  for (let x = 0; x < MOST[0]; x++) for (let y = 0; y < MOST[1]; y++) svg.add('circle', { cx: LEFT + (x + 0.5) * TILE, cy: TOP + (y + 0.5) * TILE, r: 1.5, class: 'f solid plain', style: 'fill-opacity:.5' });
  const floor = svg.group(), pin = svg.group(), code = svg.group();
  const frame = pin.add('rect', { x: LEFT, y: TOP, rx: 3, class: 'e bold' }), halo = pin.add('circle', { r: 14, class: 'e halo' }), grip = pin.add('circle', { r: 8, class: 'e grip' });

  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const ruler = code.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
  ruler.remove();
  const written = []; // what puts each number of the code anew
  let pulled = null; // what the number under a finger was before
  /** A line of code at [y]. A part is a text, or a number to pull sideways: { color, label, min, max, step, px, get, set }, a step for each px. */
  function line(y, ...parts) {
    let x = 10;
    for (const part of parts) {
      if (typeof part === 'string') {
        const blank = part.length - part.trimStart().length;
        code.add('text', { x: x + blank * CHAR, y: y + 5, style: MONO }, part.trim());
        x += part.length * CHAR;
        continue;
      }
      const at = part.at = [x + 26, y], { min, max, step = 1, px = 8, get, set } = part;
      code.add('rect', { x: x + 2, y: y - 15, width: 48, height: 30, rx: 10, class: `${part.color} area` });
      code.add('path', { d: `M${x + 9} ${y - 3}l-3 3l3 3M${x + 43} ${y - 3}l3 3l-3 3`, class: part.color });
      const text = code.add('text', { x: x + 26, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` });
      written.push(() => svg.set(text, {}, get()));
      stage.handle({
        at: () => at, way: 'sideways',
        to: (to) => { pulled ??= get(); set(limit(pulled + Math.round((to - at[0]) / px) * step, min, max)); },
        axes: [{ label: part.label, min, max, step, get, set }],
      });
      x += 52;
    }
  }
  /** For the film: a finger pulls a number of the code to [goal]. */
  const pull = (film, { at: [x, y], step = 1, px = 8, get }, goal) => film.move([x, y], [x + (goal - get()) / step * px, y], 1);
  const number = (label, color, min, max, get, set, px) => ({ label, color, min, max, px, get, set: (v) => { set(v); share = 1; } });
  const R = number('Rows', 'd', 1, MOST[1], () => rows, (v) => { rows = v; }, 14), C = number('Tiles in a row', 'a', 1, MOST[0], () => columns, (v) => { columns = v; }, 14);
  const A = number('Quarter turns for each step in x', 'f', 0, 3, () => byX, (v) => { byX = v; }, 18), B = number('Quarter turns for each step in y', 'f', 0, 3, () => byY, (v) => { byY = v; }, 18);
  line(214, 'for y in range(', R, '):');
  line(250, '    for x in range(', C, '):');
  line(295, '        turn = x * ', A, ' + y * ', B);
  line(320, '        tile(x, y, turn)');

  function draw() {
    if (!stage.held) pulled = null;
    for (const write of written) write();
    floor.clear();
    const count = laid();
    for (let i = 0; i < count; i++) {
      const x = i % columns, y = Math.floor(i / columns), h = TILE / 2;
      const tile = floor.group({ transform: `translate(${LEFT + (x + 0.5) * TILE} ${TOP + (y + 0.5) * TILE}) rotate(${turned(x, y) * 90})` });
      tile.add('rect', { x: -h, y: -h, width: TILE, height: TILE, class: 'a plain', style: 'fill:var(--c);fill-opacity:.22' });
      tile.add('path', { d: `M${-h} ${-h}H${h}A${TILE} ${TILE} 0 0 1 ${-h} ${h}Z`, class: 'c solid plain' });
      tile.add('path', { d: `M${-h} ${-h}H${0}A${h} ${h} 0 0 1 ${-h} 0Z`, class: 'b solid plain' });
      if (i === count - 1 && count < all()) tile.add('rect', { x: -h + 1, y: -h + 1, width: TILE - 2, height: TILE - 2, style: 'stroke:var(--text);stroke-width:2.5' });
    }
    const x = LEFT + columns * TILE, y = TOP + rows * TILE;
    svg.set(frame, { width: columns * TILE, height: rows * TILE });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const size = (c, r) => { columns = limit(Math.round(c), 1, MOST[0]); rows = limit(Math.round(r), 1, MOST[1]); share = 1; };
  stage.handle({
    at: () => [LEFT + columns * TILE, TOP + rows * TILE], to: (x, y) => size((x - LEFT) / TILE, (y - TOP) / TILE),
    axes: [{ label: 'Tiles in a row', min: 1, max: MOST[0], step: 1, get: () => columns, set: (v) => size(v, rows) }, { label: 'Rows', min: 1, max: MOST[1], step: 1, get: () => rows, set: (v) => size(columns, v) }],
  });
  const CORNER = stage.parts.length - 1;
  stage.numbers(() => {
    const n = laid();
    if (!n) return 'No tile yet';
    const text = `[d:y is ${Math.floor((n - 1) / columns)}], [a:x is ${(n - 1) % columns}]`;
    return n === all() ? `[d:${rows}] × [a:${columns}] = **${n}** tiles` : `${text} | **${n}** of ${all()} tiles`;
  });
  stage.slider({ label: 'Run the program', color: 'e', min: 0, max: 100, get: () => share * 100, set: (v) => { share = v / 100; }, say: () => (laid() === all() ? 'at its end' : `tile ${laid()}`) });
  const solve = (more) => () => { share = 1; more(); stage.update(); };
  return {
    checks: {
      size: () => columns === 8 && rows === 5 && share === 1,
      three: () => rows > 3 && laid() === 3 * columns,
      same: () => byX === 0 && byY > 0 && rows > 1 && laid() === all(),
    },
    solve: { size: solve(() => size(8, 5)), three: solve(() => { share = 3 / rows; }), same: solve(() => { byX = 0; byY = 1; }) },
    film: {
      size: (film) => film.set(CORNER, 8, 5),
      three: (film) => film.set(CORNER + 1, 60),
      same: async (film) => { await film.set(CORNER + 1, 100); await pull(film, A, 0); await pull(film, B, 1); },
    },
  };
});
