// Odd numbers make a square: rows of 1, 3, 5, … stones. Each row bends in its middle, and bent by a quarter turn they lie in each other as a square
// that stands on its corner. The end of the last row is pulled.
visual('math-picture-odd', (stage) => {
  const W = 360, H = 286, TOP = 24, QUARTER = Math.PI / 4;
  let rows = 4, bend = 0; // bend: how far each half is lifted, from 0 to 45°
  const size = (n = rows) => Math.min(326 / (2 * n - 1), 42);
  const gap = (b = bend) => 1 / Math.cos(b); // so neighboring rows stay one stone apart at every angle
  /** A stone: row k from 1, place j from the middle, side -1 or 1. */
  const stone = (k, j, side, b = bend, s = size()) => [W / 2 + side * j * s * Math.cos(b), TOP + (k - 1) * s * gap(b) - j * s * Math.sin(b) + s / 2];
  const flat = () => bend === 0, square = () => bend === QUARTER;
  const last = (b = bend) => stone(rows, rows - 1, 1, b);
  /** The bend for which the end of the last row is nearest to the finger. */
  function pull(x, y) {
    let best = [Infinity, 0];
    for (let d = 0; d <= 45; d += 0.5) { const b = d / 180 * Math.PI, [u, v] = last(b), l = Math.hypot(u - x, v - y); if (l < best[0]) best = [l, d]; }
    setBend(best[1]);
  }
  const setBend = (d) => { bend = d < 4 ? 0 : d > 41 ? QUARTER : d / 180 * Math.PI; };

  const svg = stage.svg(W, H, 'Rows of 1, 3, 5 and more stones, which bend in the middle');
  const frame = svg.add('path', { class: 'dashed', style: 'stroke:var(--muted);stroke-width:1.5', 'stroke-linejoin': 'round' }), stones = svg.group(), marks = svg.group();
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const s = size(), r = s * 0.43, [x, y] = last(Math.PI / 4), top = TOP + s / 2;
    stones.clear(); marks.clear();
    for (let k = 1; k <= rows; k++) for (let j = 0; j < k; j++) for (const side of j ? [-1, 1] : [1]) {
      const [cx, cy] = stone(k, j, side);
      stones.add('circle', { cx: round(cx, 1), cy: round(cy, 1), r: round(r, 1), class: `${k % 2 ? 'a' : 'b'} ${j === k - 1 && k > 1 ? 'area bold' : 'solid plain'}` });
    }
    // The square that the rows will fill: its corners are half a stone beyond the corner stones.
    const d = s / 2 * Math.SQRT2, low = TOP + (rows - 1) * s * Math.SQRT2 + s / 2;
    svg.set(frame, { d: `M${W / 2} ${top - d}L${x + d} ${y}L${W / 2} ${low + d}L${2 * (W / 2) - x - d} ${y}Z`, 'stroke-opacity': square() ? 1 : 0.5, class: square() ? '' : 'dashed' });
    if (flat()) for (let k = 1; k <= rows; k++) { const [cx, cy] = stone(k, k - 1, 1); if (k < rows) marks.add('text', { x: cx + s / 2 + 8, y: cy + 5, class: `${k % 2 ? 'a' : 'b'} strong` }, 2 * k - 1); }
    svg.set(grip.root, { transform: `translate(${last().map((v) => round(v, 1)).join(' ')})` });
  });
  const odds = () => Array.from({ length: rows }, (_, k) => 2 * k + 1).join(' + ');
  stage.numbers(() => `${odds()} = **${rows * rows}** | ${square() ? `**${rows} · ${rows}**` : `${rows} rows`}`);
  stage.handle({ at: () => last(), to: pull, axes: [{ label: 'How far the rows are bent', min: 0, max: 45, step: 1, get: () => bend / Math.PI * 180, set: setBend, say: (v) => `${round(v, 0)}°` }] });
  stage.stepper({ label: 'Rows', min: 3, max: 7, get: () => rows, set: (v) => { rows = v; } });
  return {
    checks: { closed: () => !stage.held && square(), six: () => !stage.held && square() && rows === 6, seven: () => !stage.held && flat() && rows === 7 },
    solve: {
      closed: () => { bend = QUARTER; stage.update(); }, six: () => { bend = QUARTER; rows = 6; stage.update(); }, seven: () => { bend = 0; rows = 7; stage.update(); },
    },
  };
});
