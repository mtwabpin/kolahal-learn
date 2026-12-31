// An index: three small lists, each a closer look at one place of the one above, lead to a row among 8000. Without it, a finger goes through the pages.
visual('programming-db-index', (stage) => {
  const W = 360, H = 306, SIZE = 20, WANT = 5374, LEFT = 10, CELL = 17, Y = [54, 146, 238], TALL = 28, PAGE = 268, PAGES = 400;
  const COLORS = ['a', 'b', 'd'], WORTH = [400, 20, 1]; // how many numbers a cell of each list stands for
  let mode = 0, at = [4, 12, 6], read = 40; // read: how many pages were read without the index
  const number = () => at.reduce((s, v, i) => s + v * WORTH[i], 0);
  const start = (i) => at.slice(0, i).reduce((s, v, k) => s + v * WORTH[k], 0); // the first number of list i
  const holds = (i) => Math.floor(WANT / WORTH[i]) === Math.floor((start(i) + at[i] * WORTH[i]) / WORTH[i]);
  const svg = stage.svg(W, H, 'Three lists of twenty entries. Each shows one entry of the list above in more detail');
  const shapes = svg.group();
  const text = (x, y, words, c = '', more = '') => shapes.add('text', { x, y, class: c, style: more || null }, words);
  function lists() {
    text(LEFT, 14, `Wanted: book ${WANT}`, 'strong');
    at.forEach((v, i) => {
      const y = Y[i], c = COLORS[i], from = start(i) + v * WORTH[i], x = LEFT + v * CELL, good = holds(i);
      // What the chosen entry stands for is spread out below it.
      if (i < 2) shapes.add('path', { d: `M${x} ${y + TALL}L${LEFT} ${Y[i + 1]}H${LEFT + SIZE * CELL}L${x + CELL} ${y + TALL}Z`, class: `${c} area plain`, style: 'fill-opacity:.16' });
      let lines = '';
      for (let k = 1; k < SIZE; k++) lines += `M${LEFT + k * CELL} ${y + 5}v${TALL - 10}`;
      shapes.add('rect', { x: LEFT, y, width: SIZE * CELL, height: TALL, rx: 6, class: c, style: 'fill:var(--card)' });
      shapes.add('path', { d: lines, class: 'grid' });
      shapes.add('rect', { x, y: y - 3, width: CELL, height: TALL + 6, rx: 5, class: `${c} area bold` });
      const words = i === 2 ? `book ${from}` : `${from} to ${from + WORTH[i] - 1}`;
      text(limit(x + CELL / 2, 62, W - 62), y - 12, words, `${good ? c : 'f'} strong middle`);
      shapes.add('circle', { cx: x + CELL / 2, cy: y + TALL / 2, r: 7, class: `${c} grip` });
    });
    const hit = number() === WANT;
    text(LEFT, H - 14, hit ? 'Row found: 5374, Night Bus, shelf C' : 'Each entry of the last list leads to one row', hit ? 'd strong' : 'f', 'stroke:none');
  }
  function pages() {
    text(LEFT, 14, `Wanted: book ${WANT}`, 'strong');
    text(LEFT, 34, '400 pages, 20 books on each, in no order');
    const cell = (p) => [LEFT + p % SIZE * CELL, 46 + Math.floor(p / SIZE) * 12];
    let done = '', rest = '';
    for (let p = 0; p < PAGES; p++) { const [x, y] = cell(p), d = `M${x + 1} ${y + 1}h${CELL - 3}v9h${3 - CELL}Z`; if (p < read) done += d; else rest += d; }
    shapes.add('path', { d: rest, class: 'grid' });
    shapes.add('path', { d: done, class: 'c area plain', style: 'fill-opacity:.55' });
    if (read >= PAGE) { const [x, y] = cell(PAGE - 1); shapes.add('rect', { x, y, width: CELL - 1, height: 11, rx: 2, class: 'd solid' }); }
    const [x, y] = cell(read - 1);
    shapes.add('circle', { cx: x + CELL / 2, cy: y + 6, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x + CELL / 2, cy: y + 6, r: 8, class: 'e grip' });
  }
  stage.drawn(() => { shapes.clear(); if (mode) pages(); else lists(); });
  const handles = at.map((_, i) => stage.handle({
    at: () => [LEFT + (at[i] + 0.5) * CELL, Y[i] + TALL / 2], way: 'sideways', to: (x) => { at[i] = limit(Math.floor((x - LEFT) / CELL), 0, SIZE - 1); },
    axes: [{ label: `Entry of list ${i + 1}`, min: 0, max: SIZE - 1, step: 1, get: () => at[i], set: (v) => { at[i] = v; }, say: () => `from ${start(i) + at[i] * WORTH[i]}` }],
  }));
  // Down a row is 20 pages, across is one. The reading stops at the page with the book.
  const go = (n) => { read = limit(Math.round(n), 1, PAGE); };
  const front = stage.handle({
    at: () => [LEFT + ((read - 1) % SIZE + 0.5) * CELL, 52 + Math.floor((read - 1) / SIZE) * 12],
    to: (x, y) => go(limit(Math.floor((y - 46) / 12), 0, 19) * SIZE + limit(Math.floor((x - LEFT) / CELL), 0, SIZE - 1) + 1),
    axes: [{ label: 'Pages read', min: 1, max: PAGE, step: 1, get: () => read, set: go }],
  });
  const show = () => { handles.forEach((h) => h.show(!mode)); front.show(mode === 1); };
  stage.again.push(show);
  show();
  stage.numbers(() => (mode ? `**${read}** ${read === 1 ? 'page' : 'pages'} read${read === PAGE ? ' | [d:here it is]' : ''}` : `**3** pages of the index, **1** of the table`));
  stage.choice({ label: 'How to search', options: ['With an index', 'Without'], get: () => mode, set: (i) => { mode = i; } });
  return {
    checks: { found: () => !mode && number() === WANT, pages: () => mode === 1 && read === PAGE },
    solve: { found: () => { mode = 0; at = [13, 8, 14]; stage.update(); }, pages: () => { mode = 1; read = PAGE; stage.update(); } },
  };
});
