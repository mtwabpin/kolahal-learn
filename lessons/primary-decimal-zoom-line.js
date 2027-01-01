// Zoom in between two numbers: a piece of the line, drawn ten times as large, has ten steps again. And a piece of that one too.
visual('primary-decimal-zoom-line', (stage) => {
  const X0 = 26, STEP = 30.8, ROWS = [48, 148, 248], HALF = 14;
  let at = [6, 2, 5]; // the piece on the first line, the piece on the second, and the point on the third
  const X = (k) => X0 + k * STEP, set = (row, v) => { at[row] = limit(Math.round(v), row === 2 ? 1 : 0, 9); };
  const grip = (row) => [X(at[row] + (row === 2 ? 0 : 0.5)), ROWS[row]];
  const tail = (n, digits) => n.toFixed(digits);

  const svg = stage.svg(360, 276, 'A line from 0 to 1, a piece of it drawn ten times as large, and a piece of that drawn ten times as large again');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    const [i, j, k] = at, starts = [0, i / 10, i / 10 + j / 100], colors = ['a', 'b', 'c'];
    // What is in a frame is the whole next line.
    for (const row of [0, 1]) {
      const a = X(at[row]), b = X(at[row] + 1), y = ROWS[row] + HALF, top = ROWS[row + 1] - 38, foot = ROWS[row + 1] + 20;
      g.add('path', { d: `M${a} ${y}L8 ${top}V${foot}H352V${top}L${b} ${y}Z`, class: `${colors[row]} area plain`, style: 'fill-opacity:.13' });
      g.add('path', { d: `M${a} ${y}L8 ${top}M${b} ${y}L352 ${top}`, class: colors[row], style: 'stroke-opacity:.6' });
    }
    ROWS.forEach((y, row) => {
      g.add('line', { x1: X(0), x2: X(10), y1: y, y2: y, class: 'bold', style: 'stroke:var(--text)' });
      for (let n = 0; n <= 10; n++) {
        const end = n % 10 === 0, near = row < 2 ? n === at[row] || n === at[row] + 1 : false;
        g.add('line', { x1: X(n), x2: X(n), y1: y - (end ? 10 : 7), y2: y + (end ? 10 : 7), style: 'stroke:var(--text)' });
        // The third line has room for its ends and for the point only.
        if (row === 2 && (!end || Math.abs(n - k) < 2)) continue;
        g.add('text', { x: X(n), y: y - 21, class: `${near ? colors[row] : ''} ${near || end ? 'strong' : ''} middle`, style: 'font-size:13px' }, row || n % 10 ? tail(starts[row] + n / 10 ** (row + 1), row + 1) : n / 10);
      }
      if (row < 2) g.add('rect', { x: X(at[row]), y: y - HALF, width: STEP, height: 2 * HALF, rx: 6, class: `${colors[row]} area bold` });
      const [x] = grip(row);
      if (row === 2) g.add('text', { x, y: y - 21, class: 'c strong middle', style: 'font-size:17px' }, tail(starts[2] + k / 1000, 3));
      g.add('circle', { cx: x, cy: y, r: row === 2 ? 14 : 11, class: `${colors[row]} halo` });
      g.add('circle', { cx: x, cy: y, r: row === 2 ? 8 : 6, class: `${colors[row]} grip` });
    });
  });
  const line = stage.numbers(() => `0.[a:${at[0]}][b:${at[1]}][c:${at[2]}]`);
  line.style.cssText += 'font-size:26px;line-height:36px';
  ['The frame on the first line, in tenths', 'The frame on the second line, in hundredths', 'The point on the third line, in thousandths'].forEach((label, row) => stage.handle({
    at: () => grip(row), to: (x) => set(row, (x - X0) / STEP - (row === 2 ? 0 : 0.5)), way: 'sideways',
    axes: [{ label, min: row === 2 ? 1 : 0, max: 9, step: 1, get: () => at[row], set: (v) => set(row, v), say: () => (row === 2 ? `0.${at.join('')}` : `from 0.${at.slice(0, row + 1).join('')}`) }],
  }));
  const go = (...to) => () => { at = to; stage.update(); };
  return {
    checks: { tenth: () => at[0] === 3, hundredth: () => at[0] === 3 && at[1] === 4, point: () => at.join('') === '347' },
    solve: { tenth: () => go(3, at[1], at[2])(), hundredth: () => go(3, 4, at[2])(), point: go(3, 4, 7) },
  };
});
