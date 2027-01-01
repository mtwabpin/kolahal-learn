// Two transistors above that conduct at 0, two below that conduct at 1. Each pair is wired side by side or in series, and the table says what the output does for each input.
visual('engineering-fet-gate', (stage) => {
  let upper = 0, lower = 0, row = 2; // 0 side by side, 1 in series. Row: A and B as two digits.
  const both = (way, a, b) => (way ? a && b : a || b), ROWS = [0, 1, 2, 3].map((n) => [n >> 1, n & 1]);
  /** What the output has: 1, 0, 'short' if both pairs conduct, and 'open' if none does. */
  function out(n) { const [a, b] = ROWS[n], up = both(upper, !a, !b), down = both(lower, !!a, !!b); return up && down ? 'short' : up ? 1 : down ? 0 : 'open'; }
  const all = () => ROWS.map((_, n) => out(n)).join();

  const W = 360, H = 330, CX = 92, MID = 162, svg = stage.svg(W, H, 'Four transistors between plus and ground, and a table of what their output does');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group(), ROW = (n) => 46 + n * 62, WORDS = { short: 'short', open: 'open' };
  ROWS.forEach((r, n) => {
    const key = svg.add('rect', { x: 206, y: ROW(n), width: 148, height: 56, rx: 12, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `A is ${r[0]}, B is ${r[1]}`, style: 'pointer-events:all;cursor:pointer;fill:none' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row = n; stage.update(); } });
  });
  stage.tap((x, y) => { const n = Math.floor((y - 43) / 62); if (x > 200 && n >= 0 && n < 4) { row = n; stage.update(); } });

  /** A transistor at (x, y), 44 high: its gate on the left with the input's letter, and a circle there if it conducts at 0. */
  function one(x, y, name, value, p, hot) {
    const on = p ? !value : !!value, c = on ? hot : 'f', line = (d, k = c) => shapes.add('path', { d, class: `${k} bold`, style: `fill:none${on || k === 'b' ? '' : ';stroke-opacity:.6'}` });
    line(`M${x} ${y - 24}V${y - 12}H${x - 9}M${x} ${y + 24}V${y + 12}H${x - 9}`);
    if (on) shapes.add('path', { d: `M${x - 9} ${y - 14}V${y + 14}`, class: `${c} heavy` });
    else line(`M${x - 9} ${y - 15}V${y - 8}M${x - 9} ${y - 3}V${y + 3}M${x - 9} ${y + 8}V${y + 15}`);
    line(`M${x - 16} ${y - 12}V${y + 12}M${x - (p ? 24 : 16)} ${y}H${x - 28}`, 'b');
    if (p) shapes.add('circle', { cx: x - 20, cy: y, r: 4, class: 'b bold', style: 'fill:none' });
    shapes.add('text', { x: x - 31, y: y + 5, class: 'end strong b' }, name);
  }
  /** A pair between two heights, and the wires that join it. */
  function pair(way, y1, y2, p, hot) {
    const [a, b] = ROWS[row], on = both(way, p ? !a : !!a, p ? !b : !!b), middle = (y1 + y2) / 2;
    const wire = (d, lit) => shapes.add('path', { d, class: `${lit ? hot : 'f'} bold`, style: `fill:none${lit ? '' : ';stroke-opacity:.6'}` });
    if (way) { one(CX, y1 + 28, 'A', a, p, hot); one(CX, y2 - 28, 'B', b, p, hot); wire(`M${CX} ${y1}v6M${CX} ${y2}v-6M${CX} ${y1 + 50}V${y2 - 50}`, on); return; }
    [[CX - 32, 'A', a], [CX + 50, 'B', b]].forEach(([x, name, v]) => {
      one(x, middle, name, v, p, hot);
      wire(`M${CX} ${y1}v14H${x}V${middle - 24}M${CX} ${y2}v-14H${x}V${middle + 24}`, p ? !v : !!v);
    });
  }
  stage.drawn(() => {
    shapes.clear();
    const now = out(row), hot = now === 'short' ? 'c' : null;
    shapes.add('path', { d: `M${CX - 40} 20H${CX + 40}M${CX} 20V26`, class: 'f bold' });
    shapes.add('text', { x: CX + 46, y: 25, class: 'strong' }, '+');
    shapes.add('path', { d: `M${CX} 302V308M${CX - 16} 308H${CX + 16}M${CX - 10} 314H${CX + 10}M${CX - 4} 320H${CX + 4}`, class: 'f bold' });
    pair(upper, 26, MID, true, hot ?? 'd');
    pair(lower, MID, 302, false, hot ?? 'a');
    const color = { short: 'c', open: 'f', 1: 'd', 0: 'a' };
    shapes.add('path', { d: `M${CX} ${MID}H172`, class: `${color[now]} heavy` });
    shapes.add('circle', { cx: CX, cy: MID, r: 4, class: `${color[now]} solid` });
    shapes.add('text', { x: 158, y: MID - 9, class: 'middle' }, 'out');
    shapes.add('text', { x: 226, y: 34, class: 'middle strong b' }, 'A');
    shapes.add('text', { x: 256, y: 34, class: 'middle strong b' }, 'B');
    shapes.add('text', { x: 316, y: 34, class: 'middle strong' }, 'out');
    ROWS.forEach(([a, b], n) => {
      const y = ROW(n), o = out(n), word = WORDS[o] ?? o;
      shapes.add('rect', { x: 206, y, width: 148, height: 56, rx: 12, class: n === row ? 'e area' : 'grid', style: n === row ? '' : 'fill:none' });
      shapes.add('text', { x: 226, y: y + 34, class: 'middle', style: 'font-size:17px' }, a);
      shapes.add('text', { x: 256, y: y + 34, class: 'middle', style: 'font-size:17px' }, b);
      shapes.add('text', { x: 316, y: y + 34, class: `middle strong ${color[o]}`, style: typeof o === 'number' ? 'font-size:20px' : '' }, word);
    });
  });
  stage.choice({ label: 'The upper pair', options: ['Upper: side by side', 'Upper: in series'], get: () => upper, set: (i) => { upper = i; } });
  stage.choice({ label: 'The lower pair', options: ['Lower: side by side', 'Lower: in series'], get: () => lower, set: (i) => { lower = i; } });
  const solve = (u, l, r) => () => { [upper, lower, row] = [u, l, r]; stage.update(); };
  return {
    checks: { nand: () => all() === '1,1,1,0', nor: () => all() === '1,0,0,0', open: () => out(row) === 'open' },
    solve: { nand: solve(0, 1, 2), nor: solve(1, 0, 2), open: solve(1, 1, 1) },
    film: { open: async (film) => { await film.set(1, 1); await film.tap(280, ROW(1) + 28); await film.wait(1.5); } },
  };
});
