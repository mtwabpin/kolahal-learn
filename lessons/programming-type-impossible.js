// Eight parcels that three values can describe, of which three make sense. A finger pulls a frame over them. Written as "one of three", the others are gone.
visual('programming-type-impossible', (stage) => {
  const W = 360, H = 306, COLS = [[0, 0], [1, 0], [1, 1], [0, 1]], CX = (c) => 4 + c * 89, CY = (r) => 190 + r * 58, WIDE = 85, TALL = 54;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  const CLASSES = { '0,0': 'Waiting', '1,0': 'OnTheWay', '2,1': 'Arrived' }; // the cells, by column and row, that make sense
  const SAYS = [['It waits in the shop.', 'Still in the shop, and came at 14:05?'], ['It is on its way.', 'On its way, and came at 14:05?'], ['It arrived. Nobody noted when.', 'It arrived at 14:05.'], ['It arrived, and was never sent?', 'It arrived at 14:05, and was never sent?']];
  let mode = 0, cell = [2, 0], seen = {}, pull = null;
  const sense = ([c, r]) => `${c},${r}` in CLASSES, grip = ([c, r]) => [CX(c) + 66, CY(r) + 37];
  const visit = () => { seen[cell.join()] = true; };
  function nearest(x, y) {
    let best = null, far = Infinity;
    for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) {
      const [a, b] = grip([c, r]), d = Math.hypot(a - x, b - y);
      if ((!mode || sense([c, r])) && d < far) [best, far] = [[c, r], d];
    }
    return best;
  }
  const svg = stage.svg(W, H, 'A parcel between a shop and a house, and below it a table of all parcels that can be described'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { pull = null; visit(); }
    shapes.clear();
    const [c, r] = cell, [sent, arrived] = COLS[c], good = sense(cell), tone = good ? 'd' : 'c';
    // The shop, the road and the house, and the parcel where the values have it.
    shapes.add('path', { d: 'M8 92H352', class: 'axis' });
    shapes.add('path', { d: 'M14 92V48H78V92M10 48L18 32H74L82 48Z', class: 'f bold area' });
    shapes.add('path', { d: 'M284 92V54H346V92M278 56L315 28L352 56', class: 'f bold area' });
    shapes.add('text', { x: 46, y: 110, class: 'middle' }, sent ? 'sent' : 'not sent');
    shapes.add('text', { x: 315, y: 110, class: 'middle' }, r ? '14:05' : 'no time');
    const x = arrived ? 258 : sent ? 172 : 104;
    if (sent && !arrived) {
      shapes.add('path', { d: 'M146 82H196V62H212L222 74V82Z', class: 'f bold', style: 'fill:var(--tile)' });
      for (const w of [160, 208]) shapes.add('circle', { cx: w, cy: 85, r: 6.5, class: 'f bold', style: 'fill:var(--card)' });
    }
    const y = sent && !arrived ? 82 : 92;
    shapes.add('rect', { x: x - 15, y: y - 26, width: 30, height: 26, rx: 3, class: 'b bold', style: 'fill:color-mix(in srgb, var(--c) 40%, var(--card))' });
    shapes.add('path', { d: `M${x} ${y - 26}V${y}M${x - 15} ${y - 15}H${x + 15}`, class: 'b' });
    shapes.add('text', { x: W / 2, y: 134, class: `${tone} middle strong` }, SAYS[c][r]);
    COLS.forEach(([s, a], i) => {
      if (!mode) {
        shapes.add('text', { x: CX(i) + WIDE / 2, y: 160, class: 'middle', style: 'font-size:14px' }, s ? 'sent' : 'not sent');
        shapes.add('text', { x: CX(i) + WIDE / 2, y: 178, class: 'middle', style: 'font-size:14px' }, a ? 'arrived' : 'not arrived');
      }
      for (let k = 0; k < 2; k++) {
        const on = sense([i, k]), here = c === i && r === k, known = seen[`${i},${k}`];
        if (mode && !on) { shapes.add('rect', { x: CX(i), y: CY(k), width: WIDE, height: TALL, rx: 10, class: 'f dashed', style: 'stroke-opacity:.35' }); continue; }
        shapes.add('rect', { x: CX(i), y: CY(k), width: WIDE, height: TALL, rx: 10, class: here ? 'e heavy' : mode || known ? (on ? 'd area' : 'c area') : 'f', style: here ? `fill:color-mix(in srgb, var(--${good ? 'good' : 'bad'}) 24%, var(--card))` : null });
        shapes.add('text', { x: CX(i) + 7, y: CY(k) + 18, style: mode ? `${MONO};font-weight:700` : 'font-size:14px;stroke:none;fill:var(--text)' }, mode ? CLASSES[`${i},${k}`] : k ? '14:05' : 'no time');
        if (mode && i === 2) shapes.add('text', { x: CX(i) + 7, y: CY(k) + 42, style: MONO }, '14:05');
        if (!mode && known) shapes.add('path', { d: on ? `M${CX(i) + 9} ${CY(k) + 38}l4 4l8 -9` : `M${CX(i) + 9} ${CY(k) + 32}l9 9m0 -9l-9 9`, class: `${on ? 'd' : 'c'} bold` });
      }
    });
    const [gx, gy] = pull ?? grip(cell);
    shapes.add('circle', { cx: gx, cy: gy, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: gx, cy: gy, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => pull ?? grip(cell), to: (x, y) => { pull = [limit(x, 40, W - 12), limit(y, CY(0) + 16, H - 14)]; cell = nearest(...pull); },
    axes: [
      { label: 'Column of the table', min: 0, max: 3, step: 1, get: () => cell[0], set: (v) => { const c = Math.round(v); cell = mode ? [Math.min(c, 2), c > 1 ? 1 : 0] : [c, cell[1]]; visit(); } },
      { label: 'Row of the table', min: 0, max: 1, step: 1, get: () => cell[1], set: (v) => { const r = Math.round(v); cell = mode ? (r ? [2, 1] : [Math.min(cell[0], 1), 0]) : [cell[0], r]; visit(); }, say: (v) => (v ? '14:05' : 'no time') },
    ],
  });
  const found = () => Object.keys(CLASSES).filter((k) => seen[k]).length;
  stage.numbers(() => (mode ? 'can be built: [d:3] | can\'t be built: 5' : `can be built: 8 | found that make sense: [d:${found()}]`));
  stage.choice({ label: 'How a parcel is described', options: ['Three values', 'One of three'], get: () => mode, set: (v) => { mode = v; if (mode && (cell[0] === 2 || !sense(cell))) cell = [1, 0]; } });
  const go = (...cells) => () => { mode = 0; for (const c of cells) { cell = c; visit(); } stage.update(); };
  const to = (film, c) => film.move(grip(cell), grip(c), 0.9);
  return {
    checks: { odd: () => !stage.held && !mode && cell[0] === 3, three: () => !stage.held && !mode && found() === 3, one: () => !stage.held && mode === 1 && cell[0] === 2 },
    solve: { odd: go([3, 0]), three: go([0, 0], [1, 0], [2, 1]), one: () => { mode = 1; cell = [2, 1]; visit(); stage.update(); } },
    film: {
      odd: (film) => to(film, [3, 0]),
      three: async (film) => { for (const c of [[2, 1], [1, 0], [0, 0]]) { await to(film, c); await film.wait(0.25); } },
      one: async (film) => { await film.press('One of three', 0.6); await to(film, [2, 1]); },
    },
  };
});
