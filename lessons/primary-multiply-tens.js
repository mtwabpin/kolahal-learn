// The same rows, of ones, of tens or of hundreds: one block is pulled from a cube to a bar of ten, then to a plate of a hundred, and all others follow.
visual('primary-multiply-tens', (stage) => {
  const U = 7.4, CELL = 84, X = 14, Y = 8, DOWN = 14;
  // A block is w cubes wide and h high. It gets higher only once it is ten wide.
  let rows = 3, wide = 4, w = 1, h = 1;
  const svg = stage.svg(360, 268, 'Rows of blocks. Each block is one cube, a bar of ten, or a plate of a hundred');
  const blocks = [], room = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    // As large as a block can get.
    room.push([r, c, svg.add('rect', { x: X + c * CELL, y: Y + r * CELL, width: 10 * U, height: 10 * U, rx: 3, class: 'grid' })]);
    const g = svg.group({ transform: `translate(${X + c * CELL} ${Y + r * CELL})` });
    blocks.push([r, c, g, g.add('rect', { rx: 1.5 }), g.add('path', { style: 'stroke:var(--card);stroke-width:1' }), g.add('rect', { rx: 1.5 })]);
  }
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  const color = () => (w * h === 1 ? 'b' : w * h === 10 ? 'a' : w * h === 100 ? 'd' : 'f');
  stage.drawn(() => {
    let d = '';
    for (let i = 1; i < w; i++) d += `M${round(i * U, 1)} 0V${round(h * U, 1)}`;
    for (let i = 1; i < h; i++) d += `M0 ${round(i * U, 1)}H${round(w * U, 1)}`;
    for (const [r, c, box] of room) svg.show(box, r < rows && c < wide);
    for (const [r, c, g, face, lines, edge] of blocks) {
      svg.show(g, r < rows && c < wide);
      svg.set(face, { width: w * U, height: h * U, class: `${color()} area plain`, style: 'fill-opacity:.55' });
      svg.set(lines, { d });
      svg.set(edge, { width: w * U, height: h * U, class: color() });
    }
    svg.set(grip.root, { transform: `translate(${X + w * U} ${Y + h * U + DOWN})` });
  });
  const setW = (v) => { w = limit(Math.round(v), 1, 10); if (w < 10) h = 1; }, setH = (v) => { h = w < 10 ? 1 : limit(Math.round(v), 1, 10); };
  stage.handle({
    at: () => [X + w * U, Y + h * U + DOWN], to: (x, y) => { setW((x - X) / U); setH((y - DOWN - Y) / U); },
    axes: [{ label: 'Width of a block', min: 1, max: 10, step: 1, get: () => w, set: setW }, { label: 'Height of a block', min: 1, max: 10, step: 1, get: () => h, set: setH }],
  });
  stage.numbers(() => {
    const n = rows * wide, one = w * h, name = { 1: 'one', 10: 'ten', 100: 'hundred' }[one];
    if (!name) return `${n} blocks of ${one}`;
    return `[${color()}:${n} ${name}${n === 1 ? '' : 's'}] | $${rows} \\times \\${color()}{${wide * one}} = \\${color()}{${n * one}}$`;
  });
  stage.stepper({ label: 'Rows', min: 1, max: 3, get: () => rows, set: (v) => { rows = v; } });
  stage.stepper({ label: 'In a row', min: 1, max: 4, get: () => wide, set: (v) => { wide = v; } });
  const set = (...to) => () => { [rows, wide, w, h] = to; stage.update(); };
  return {
    checks: { tens: () => rows * wide === 12 && w === 10 && h === 1, hundreds: () => rows * wide === 12 && h === 10, sixty: () => rows === 2 && wide === 3 && w === 10 && h === 1 },
    solve: { tens: set(3, 4, 10, 1), hundreds: set(3, 4, 10, 10), sixty: set(2, 3, 10, 1) },
  };
});
