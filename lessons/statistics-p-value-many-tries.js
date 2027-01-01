// Twenty tries, one hit: 40 researchers, a row for each, test things that have no effect at all. A curtain is pulled aside, one try after
// another. Each try has a chance of 5% to look like a find, so the more tries, the more rows have one. A stricter border makes up for it.
visual('statistics-p-value-many-tries', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 304, ROWS = 40, MOST = 20, LEFT = 12, CELL = 14.6, TOP = 26, HIGH = 5.5, FLOOR = TOP + ROWS * HIGH, PULL = FLOOR + 24, X = (k) => LEFT + k * CELL, SEED = 878;
  let tries = 1, strict = 0, hidden = 0;
  // Without an effect, every p-value between 0 and 1 is equally likely.
  const random = draws(SEED), table = Array.from({ length: ROWS }, () => Array.from({ length: MOST }, random));
  const border = () => 0.05 / (strict ? tries : 1), hit = (p) => p < border(), rows = () => table.filter((r) => r.slice(0, tries).some(hit)).length, finds = () => table.reduce((s, r) => s + r.slice(0, tries).filter(hit).length, 0);

  const svg = stage.svg(W, H, 'A table with a row for each of 40 researchers and a column for each try, and a mark at every row with a find');
  svg.add('rect', { x: LEFT - 3, y: TOP - 3, width: MOST * CELL + 6, height: ROWS * HIGH + 6, rx: 6, class: 'f area plain', style: 'fill-opacity:.1' });
  const misses = svg.add('path', { class: 'f', style: `stroke-width:3.6;stroke-opacity:.5;stroke-linecap:butt` }), hits = svg.add('path', { class: 'c', style: 'stroke-width:5.2;stroke-linecap:butt' }), marks = svg.add('path', { class: 'c', style: 'stroke-width:5' });
  const edge = svg.add('line', { y1: TOP - 6, y2: PULL, class: 'a bold' }), halo = svg.add('circle', { cy: PULL, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: PULL, r: 8, class: 'a grip' });
  svg.add('text', { x: LEFT, y: 14, class: 'a strong' }, 'tries');
  svg.add('text', { x: 352, y: 14, class: 'c strong end' }, 'has a find');
  const word = svg.add('text', { y: PULL + 5, class: 'a strong' });

  function draw() {
    const d = ['', '', ''];
    table.forEach((r, i) => {
      const y = round(TOP + (i + 0.5) * HIGH, 2), list = r.slice(0, tries);
      list.forEach((p, k) => { const on = hit(p); if (on || !hidden) d[on ? 1 : 0] += `M${round(X(k) + 1.5, 1)} ${y}h${round(CELL - 3, 1)}`; });
      if (list.some(hit)) d[2] += `M330 ${y}h0`;
    });
    [misses, hits, marks].forEach((e, i) => svg.set(e, { d: d[i] }));
    svg.set(edge, { x1: X(tries), x2: X(tries) });
    for (const c of [halo, grip]) svg.set(c, { cx: X(tries) });
    const left = tries > 10;
    svg.set(word, { x: X(tries) + (left ? -22 : 22), class: `a strong${left ? ' end' : ''}` }, `${tries} ${tries === 1 ? 'try' : 'tries'} each`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Rows with a find: [c:${rows()}] of ${ROWS} | expected: ${say((1 - (1 - border()) ** tries) * 100, 0)}% | border ${say(border(), 4)}`);
  const set = (v) => { tries = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [X(tries), PULL], way: 'sideways', to: (x) => set((x - LEFT) / CELL), axes: [{ label: 'Tries of each researcher', min: 1, max: MOST, step: 1, get: () => tries, set }] });
  stage.choice({ label: 'What is shown', options: ['All tries', 'Only the finds'], get: () => hidden, set: (v) => { hidden = v; } });
  stage.choice({ label: 'A find is p below', options: ['p < 0.05', 'p < 0.05 ÷ tries'], get: () => strict, set: (v) => { strict = v; } });
  const go = (...v) => () => { [tries, hidden, strict] = v; stage.update(); };
  return {
    checks: { half: () => !strict && rows() >= ROWS / 2, hide: () => !strict && tries === MOST && hidden === 1, strict: () => tries === MOST && strict === 1 },
    solve: { half: go(14, 0, 0), hide: go(20, 1, 0), strict: go(20, 0, 1) },
  };
});
