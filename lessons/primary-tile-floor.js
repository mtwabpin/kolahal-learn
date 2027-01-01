// Covering a floor: one tile is pulled out to a row, and the row is pulled down to cover the floor. So the count is row by row.
visual('primary-tile-floor', (stage) => {
  const WIDE = 6, HIGH = 4, U = 46, X = 26, Y = 22;
  let inRow = 1, rows = 1;
  const svg = stage.svg(360, 262, 'A floor of squares. A row of tiles is pulled out, and then the row is pulled down');
  let lines = '';
  for (let x = 1; x < WIDE; x++) lines += `M${X + x * U} ${Y}v${HIGH * U}`;
  for (let y = 1; y < HIGH; y++) lines += `M${X} ${Y + y * U}h${WIDE * U}`;
  svg.add('path', { d: lines, class: 'grid' });
  svg.add('rect', { x: X, y: Y, width: WIDE * U, height: HIGH * U, class: 'f bold' });
  const tiles = Array.from({ length: WIDE * HIGH }, (_, i) => {
    const c = i % WIDE, r = Math.floor(i / WIDE);
    return { c, r, e: svg.add('rect', { x: X + c * U + 2, y: Y + r * U + 2, width: U - 4, height: U - 4, rx: 6, class: r ? 'd area' : 'a area' }) };
  });
  // The last tile of a row says how many there are up to here.
  const counts = Array.from({ length: HIGH }, (_, r) => svg.add('text', { y: Y + (r + 0.5) * U + 5, class: `${r ? 'd' : 'a'} strong middle` }));
  const grip = (color, d) => { const g = svg.group(); g.add('circle', { r: 20, class: `${color} halo` }); g.add('circle', { r: 13, class: `${color} grip` }); g.add('path', { d, style: 'stroke:var(--card);stroke-width:2.5' }); return g; };
  const side = grip('a', 'M-6 0h12M2 -4l4 4l-4 4'), down = grip('d', 'M0 -6v12M-4 2l4 4l4 -4');
  const sideAt = () => [X + inRow * U + 22, Y + U / 2], downAt = () => [X + inRow * U / 2, Y + rows * U + 22];
  stage.drawn(() => {
    for (const { c, r, e } of tiles) svg.show(e, c < inRow && r < rows);
    counts.forEach((t, r) => { svg.show(t, r < rows); svg.set(t, { x: X + (inRow - 0.5) * U }, inRow * (r + 1)); });
    svg.set(side.root, { transform: `translate(${sideAt().join(' ')})` });
    svg.set(down.root, { transform: `translate(${downAt().join(' ')})` });
  });
  stage.numbers(() => `[a:${inRow}] in a row | [d:${rows}] ${rows === 1 ? 'row' : 'rows'} | ${inRow * rows} ${inRow * rows === 1 ? 'square' : 'squares'}`);
  const setRow = (v) => { inRow = limit(Math.round(v), 1, WIDE); }, setRows = (v) => { rows = limit(Math.round(v), 1, HIGH); };
  stage.handle({ at: sideAt, way: 'sideways', to: (x) => setRow((x - X - 22) / U), axes: [{ label: 'Tiles in a row', min: 1, max: WIDE, step: 1, get: () => inRow, set: setRow }] });
  stage.handle({ at: downAt, way: 'upright', to: (x, y) => setRows((y - Y - 22) / U), axes: [{ label: 'Rows', min: 1, max: HIGH, step: 1, get: () => rows, set: setRows }] });
  const go = (a, b) => () => { [inRow, rows] = [a, b]; stage.update(); };
  return {
    checks: { row: () => !stage.held && inRow === WIDE, floor: () => inRow === WIDE && rows === HIGH, twelve: () => !stage.held && inRow * rows === 12 },
    solve: { row: go(6, 1), floor: go(6, 4), twelve: go(4, 3) },
  };
});
