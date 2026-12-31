// Conditional probability: 20 tiles in a bag, round or square, blue or yellow. What is known about the tile cuts away all that
// don't fit, and what is left becomes the whole: the bar below is always as long as everything that is left.
visual('math-what-is-left', (stage) => {
  const ROUND = 8, SQUARE = 12, STEP = 27.5, LEFT = 15, ROWS = [40, 122], BAR = 226;
  const blue = [6, 3], sizes = [ROUND, SQUARE]; // how many of the round and of the square tiles are blue
  let known = 0;
  const before = () => (blue[0] + blue[1]) / (ROUND + SQUARE);
  /** What is asked for, out of what is left: [how many, of how many]. */
  const left = () => (known === 0 ? [blue[0] + blue[1], ROUND + SQUARE] : known === 1 ? [blue[0], ROUND] : [blue[0], blue[0] + blue[1]]);

  const svg = stage.svg(360, 282, 'A row of round tiles and a row of square tiles, some blue and some yellow, and a bar of those that are left');
  const tiles = svg.group(), bar = svg.group(), grips = svg.group();
  const edge = (row) => LEFT + blue[row] * STEP;

  function draw() {
    for (const g of [tiles, bar, grips]) g.clear();
    ROWS.forEach((y, row) => {
      for (let i = 0; i < sizes[row]; i++) {
        const isBlue = i < blue[row], stays = known === 0 || (known === 1 ? row === 0 : isBlue), x = LEFT + (i + 0.5) * STEP;
        const look = { class: `${isBlue ? 'a' : 'b'} ${stays ? 'area' : 'dashed'}`, style: stays ? `fill-opacity:${isBlue ? 0.75 : 0.3}` : 'stroke-opacity:.45' };
        if (row === 0) tiles.add('circle', { cx: x, cy: y, r: 11, ...look }); else tiles.add('rect', { x: x - 11, y: y - 11, width: 22, height: 22, rx: 3, ...look });
      }
      const x = edge(row);
      grips.add('line', { x1: x, x2: x, y1: y - 18, y2: y + 24, class: 'e' });
      grips.add('circle', { cx: x, cy: y + 32, r: 14, class: 'e halo' });
      grips.add('circle', { cx: x, cy: y + 32, r: 8, class: 'e grip' });
    });
    const [k, n] = left(), full = 330, wide = full * k / n, second = known === 2 ? ['a', 'Square', 0.3] : ['b', 'Yellow', 0.3];
    bar.add('text', { x: LEFT, y: BAR - 14, class: 'strong' }, `What is left: ${n} tile${n > 1 ? 's' : ''}`);
    bar.add('rect', { x: LEFT, y: BAR, width: wide, height: 28, class: 'a area', style: 'fill-opacity:.75' });
    bar.add('rect', { x: LEFT + wide, y: BAR, width: full - wide, height: 28, class: `${second[0]} area`, style: `fill-opacity:${second[2]}` });
    // One piece for each tile that is left.
    for (let i = 1; i < n; i++) bar.add('line', { x1: LEFT + full * i / n, x2: LEFT + full * i / n, y1: BAR + 1, y2: BAR + 27, style: 'stroke:var(--card);stroke-width:1.5' });
    bar.add('text', { x: LEFT, y: BAR + 46, class: 'a strong' }, `${known === 2 ? 'Round' : 'Blue'} ${k}`);
    bar.add('text', { x: LEFT + full, y: BAR + 46, class: `${second[0]} strong end` }, `${second[1]} ${n - k}`);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [k, n] = left(), share = `$\\frac{${k}}{${n}}$ ${is(k / n)}`;
    return known === 0 ? `Chance of [a:blue] = ${share}` : known === 1 ? `Chance of [a:blue] if round = ${share} | before ${is(before()).replace('= ', '')}` : `Chance of round if [a:blue] = ${share}`;
  });
  ROWS.forEach((y, row) => {
    const set = (v) => { blue[row] = limit(Math.round(v), 1, sizes[row] - 1); };
    stage.handle({
      at: () => [edge(row), y + 32], way: 'sideways', to: (x) => set((x - LEFT) / STEP),
      axes: [{ label: `Blue among the ${row ? 'square' : 'round'} tiles`, min: 1, max: sizes[row] - 1, step: 1, get: () => blue[row], set }],
    });
  });
  stage.choice({ label: 'What is known', options: ['Any tile', 'It is round', 'It is blue'], get: () => known, set: (i) => { known = i; } });
  const go = (k, r, s) => () => { known = k; [blue[0], blue[1]] = [r, s]; stage.update(); };
  return {
    checks: { round: () => known === 1, same: () => known === 1 && blue[0] * SQUARE === blue[1] * ROUND, turned: () => known === 2 && blue[0] > blue[1] },
    solve: { round: go(1, 6, 3), same: go(1, 6, 9), turned: go(2, 6, 3) },
  };
});
