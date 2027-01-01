// A fraction with a row of threes above and one below. Pairs cancel, and what is left over, above or below, is the exponent.
visual('math-powers-down-to-zero', (stage) => {
  const X = 22, PITCH = 44, TILE = 38, UP = 24, LINE = 82, DOWN = 102, MOST = 6, AXIS = 190, MID = 180, STEP = 26;
  let above = 5, below = 2;
  const left = () => above - below, pairs = () => Math.min(above, below), power = (n) => (n < 0 ? `$\\frac{1}{${3 ** -n}}$` : String(3 ** n));
  const color = (n) => (n > 0 ? 'a' : n < 0 ? 'b' : 'd'), minus = (n) => String(n).replace('-', '−');

  const svg = stage.svg(360, 236, 'A fraction with factors of 3 above and below its line, and a scale for the exponent');
  const tiles = svg.group();
  svg.add('line', { x1: X - 8, x2: 318, y1: LINE, y2: LINE, class: 'bold', style: 'stroke:var(--text)' });
  const scale = svg.group(), jump = svg.arrow('e bold');
  for (let n = -MOST; n <= MOST; n++) scale.add('line', { x1: MID + n * STEP, x2: MID + n * STEP, y1: AXIS - 5, y2: AXIS + 5, class: 'axis' });
  scale.add('line', { x1: MID - MOST * STEP - 8, x2: MID + MOST * STEP + 8, y1: AXIS, y2: AXIS, class: 'axis' });
  const names = Array.from({ length: 2 * MOST + 1 }, (_, i) => scale.add('text', { x: MID + (i - MOST) * STEP, y: AXIS + 24 }, minus(i - MOST)));
  svg.add('text', { x: MID, y: 232, class: 'middle' }, 'exponent');
  const dot = svg.add('circle', { cy: AXIS, r: 7 });
  const grips = [[UP, 'a'], [DOWN, 'b']].map(([y, c]) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return [y, g]; });
  const end = (n) => X + n * PITCH + (n ? 16 : 36); // beside the 1 when there is no factor
  stage.drawn(() => {
    tiles.clear();
    for (let i = 0; i < pairs(); i++) tiles.add('rect', { x: X + i * PITCH - 3, y: UP - 5, width: TILE + 6, height: DOWN + TILE + 10 - UP, rx: 8, class: 'f dashed', style: 'stroke-opacity:.8' });
    for (const [n, y, c] of [[above, UP, 'a'], [below, DOWN, 'b']]) {
      for (let i = 0; i < n; i++) {
        const gone = i < pairs(), x = X + i * PITCH;
        tiles.add('rect', { x, y, width: TILE, height: TILE, rx: 6, class: gone ? 'f' : `${c} area bold`, style: gone ? 'stroke-opacity:.5;stroke-width:1' : null });
        tiles.add('text', { x: x + TILE / 2, y: y + TILE / 2 + 7, class: `${gone ? 'f' : c} middle`, style: `font-size:20px;font-weight:600${gone ? ';fill-opacity:.6' : ''}` }, 3);
        if (gone) tiles.add('line', { x1: x + 9, y1: y + TILE - 8, x2: x + TILE - 9, y2: y + 8, class: 'c bold' });
      }
      // No factor left to write: a product without factors is 1.
      if (!n) tiles.add('text', { x: X + 2, y: y + TILE / 2 + 7, style: 'font-size:20px;font-weight:600;fill:var(--text)' }, 1);
    }
    const now = left(), x = MID + now * STEP;
    names.forEach((t, i) => svg.set(t, { class: `${i - MOST === now ? `${color(now)} strong` : ''} middle` }));
    jump.to(MID, AXIS - 20, x, AXIS - 20, 9);
    svg.set(jump.line, { class: `${color(now)} bold` });
    svg.set(jump.head, { class: `${color(now)} bold solid` });
    svg.set(dot, { cx: x, class: `${color(now)} dot` });
    grips.forEach(([y, g], k) => svg.set(g.root, { transform: `translate(${end(k ? below : above)} ${y + TILE / 2})` }));
  });
  stage.numbers(() => `$\\frac{\\a{${above ? `3^{${above}}` : 1}}}{\\b{${below ? `3^{${below}}` : 1}}} = 3^{${above} - ${below}} = \\${color(left())}{3^{${left()}}}$ | = ${power(left())}`);
  const setAbove = (v) => { above = limit(Math.round(v), 0, MOST); }, setBelow = (v) => { below = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => [end(above), UP + TILE / 2], to: (x) => setAbove((x - X - 16) / PITCH), way: 'sideways', axes: [{ label: 'Threes above the line', min: 0, max: MOST, step: 1, get: () => above, set: setAbove }] });
  stage.handle({ at: () => [end(below), DOWN + TILE / 2], to: (x) => setBelow((x - X - 16) / PITCH), way: 'sideways', axes: [{ label: 'Threes below the line', min: 0, max: MOST, step: 1, get: () => below, set: setBelow }] });
  const go = (m, n) => () => { above = m; below = n; stage.update(); }, still = () => !stage.held;
  return {
    checks: { zero: () => still() && above > 0 && left() === 0, two: () => still() && left() === -2, bare: () => still() && above === 0 && below === 3 },
    solve: { zero: go(4, 4), two: go(4, 6), bare: go(0, 3) },
  };
});
