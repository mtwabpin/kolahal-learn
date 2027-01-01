// Counting in sixteens: a byte is a place in a square of 16 by 16. The first digit counts full rows, the second the rest. Three bytes make a color.
visual('programming-number-hex', (stage) => {
  const W = 360, H = 270, CELL = 14.5, LEFT = 30, TOP = 32, SIDE = 16 * CELL, RIGHT = 314, INK = 'stroke:none;fill:var(--text)';
  const MONO = `font-family:var(--mono);font-variant-ligatures:none;${INK}`, HUES = ['c', 'd', 'a'], NAMES = ['Red', 'Green', 'Blue'];
  const bytes = [0x13, 0x5f, 0xa0];
  let which = 0;
  const hex = (v, n = 2) => v.toString(16).toUpperCase().padStart(n, '0'), bits = (v) => v.toString(2).padStart(4, '0');
  const now = () => bytes[which], row = () => now() >> 4, column = () => now() & 15, color = () => `#${bytes.map((b) => hex(b)).join('')}`;
  const set = (r, c) => { bytes[which] = limit(Math.round(r), 0, 15) * 16 + limit(Math.round(c), 0, 15); };
  const at = () => [LEFT + (column() + 0.5) * CELL, TOP + (row() + 0.5) * CELL];
  const svg = stage.svg(W, H, 'A square of 16 rows with 16 cells each, filled up to a point, and the color made of three such numbers');
  const g = svg.group(), text = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  let lines = '';
  for (let i = 0; i <= 16; i++) lines += `M${LEFT + i * CELL} ${TOP}v${SIDE}M${LEFT} ${TOP + i * CELL}h${SIDE}`;
  stage.drawn(() => {
    g.clear();
    const r = row(), c = column(), hue = HUES[which], fill = { class: `${hue} area plain`, style: 'fill-opacity:.55' };
    if (r) g.add('rect', { x: LEFT, y: TOP, width: SIDE, height: r * CELL, ...fill });
    if (c) g.add('rect', { x: LEFT, y: TOP + r * CELL, width: c * CELL, height: CELL, ...fill });
    g.add('path', { d: lines, class: 'grid' });
    for (let i = 0; i < 16; i++) {
      // The digits at the edges: all would be crowded, so the chosen one and each fourth.
      const label = (on, x, y) => { if (on || i % 4 === 0 || i === 15) text(x, y, hex(i, 1), 'middle', `font-family:var(--mono);stroke:none;fill:var(${on ? '--text' : '--muted'});font-size:${on ? 16 : 13}px;font-weight:${on ? 700 : 400}`); };
      if (i === r || Math.abs(i - r) > 1) label(i === r, LEFT - 20, TOP + (i + 0.5) * CELL + 5);
      if (i === c || Math.abs(i - c) > 1) label(i === c, LEFT + (i + 0.5) * CELL, TOP - 16);
    }
    const [x, y] = at();
    g.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' });
    text(RIGHT, 50, hex(now()), 'middle', `${MONO};font-size:38px;font-weight:700`);
    text(RIGHT, 72, `${bits(r)} ${bits(c)}`, 'middle', `${MONO};font-size:14px`);
    g.add('rect', { x: RIGHT - 42, y: 92, width: 84, height: 70, rx: 12, style: `fill:${color()};stroke:var(--muted)` });
    text(RIGHT, 184, color(), 'middle', `${MONO};font-size:16px;font-weight:600`);
    bytes.forEach((b, i) => text(RIGHT, 208 + i * 20, `${NAMES[i]} ${hex(b)}`, `middle ${i === which ? `strong ${HUES[i]}` : ''}`));
  });
  stage.handle({
    at, to: (x, y) => set(Math.floor((y - TOP) / CELL), Math.floor((x - LEFT) / CELL)),
    axes: [
      { label: 'First digit', min: 0, max: 15, step: 1, get: row, set: (v) => set(v, column()), say: (v) => hex(v, 1) },
      { label: 'Second digit', min: 0, max: 15, step: 1, get: column, set: (v) => set(row(), v), say: (v) => hex(v, 1) },
    ],
  });
  stage.numbers(() => `Filled: ${row()} ${row() === 1 ? 'row' : 'rows'} of 16, and ${column()} more = **${now()}**`);
  stage.choice({ label: 'Color', options: NAMES.map((n, i) => `[${HUES[i]}:■] ${n}`), get: () => which, set: (i) => { which = i; } });
  const go = (i, v) => () => { which = i; bytes[i] = v; stage.update(); };
  return {
    checks: { rows: () => now() === 32, most: () => now() === 255, orange: () => color() === '#FF8000' },
    solve: { rows: go(0, 32), most: go(0, 255), orange: () => { bytes.splice(0, 3, 255, 128, 0); which = 2; stage.update(); } },
    film: {
      orange: async (film) => { await film.press('■ Green', 0.2); await film.set(0, 8, 0); await film.press('■ Blue', 0.2); await film.set(0, 0, 0); await film.wait(0.5); },
    },
  };
});
