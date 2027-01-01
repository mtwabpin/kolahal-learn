// Pages made of many parts, a row for each page. The finger pulls how many parts a page has, and the page is as slow as its slowest part.
visual('computers-queue-slowest', (stage) => {
  const W = 360, H = 300, LEFT = 46, CELL = 3, TOP = 24, ROW = 9.4, PAGES = 25, MOST = 100, FOOT = TOP + PAGES * ROW;
  const from = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chance = from(6912), other = from(1); // 6912 is a start that comes near to the rule at every width
  const slow = Array.from({ length: PAGES }, () => Array.from({ length: MOST }, () => chance() < 0.01)), second = slow.map((row) => row.map(() => other() < 0.01));
  let parts = 1, twice = 0;
  /** What part k of a page takes, in ms. A second server is asked after 20 ms, and the first answer counts. */
  const ms = (page, k) => { const one = slow[page][k] ? 1000 : 10; return twice ? Math.min(one, 20 + (second[page][k] ? 1000 : 10)) : one; };
  const page = (p) => { let most = 0; for (let k = 0; k < parts; k++) most = Math.max(most, ms(p, k)); return most; };
  const late = () => slow.filter((_, p) => page(p) >= 1000).length;

  const edge = () => LEFT + parts * CELL, svg = stage.svg(W, H, '25 pages as rows, each made of many parts, a few of them slow'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    g.add('text', { x: LEFT - 32, y: 15, class: 'strong' }, '25 pages');
    g.add('text', { x: W - 14, y: 15, class: 'end' }, parts === 1 ? 'of 1 part each' : `of ${parts} parts each`);
    let quiet = '', rest = '';
    slow.forEach((row, p) => {
      const y = TOP + p * ROW, t = page(p), c = t >= 1000 ? 'c' : t > 10 ? 'b' : 'd';
      g.add('rect', { x: LEFT - 32, y, width: 24, height: ROW - 2, rx: 2, class: `${c} solid plain` });
      g.add('rect', { x: LEFT, y, width: parts * CELL, height: ROW - 2, class: `${c} area plain` });
      row.forEach((s, k) => { if (s) { const d = `M${LEFT + k * CELL} ${round(y, 1)}h${CELL}v${ROW - 2}h-${CELL}z`; if (k < parts) quiet += d; else rest += d; } });
    });
    g.add('path', { d: rest, class: 'f solid plain', style: 'fill-opacity:.45' });
    g.add('path', { d: quiet, class: `${twice ? 'b' : 'c'} solid plain` });
    g.add('path', { d: `M${edge()} ${TOP - 3}V${FOOT + 10}`, class: 'e bold' });
    g.add('circle', { cx: edge(), cy: FOOT + 18, r: 14, class: 'e halo' });
    g.add('circle', { cx: edge(), cy: FOOT + 18, r: 8, class: 'e grip' });
  });
  const set = (v) => { parts = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [edge(), FOOT + 18], way: 'sideways', to: (x) => set((x - LEFT) / CELL), axes: [{ label: 'Parts in each page', min: 1, max: MOST, step: 1, get: () => parts, set }] });
  const waits = () => twice && slow.some((row) => row.some((s, k) => s && k < parts));
  stage.numbers(() => `[c:1 second]: **${late()}** of 25 pages${twice ? '' : ` | by the rule **${say((1 - 0.99 ** parts) * 100, 0)}%**`} | all others: **${waits() ? '30 ms or less' : '10 ms'}**`);
  stage.choice({ label: 'How often a part is asked for', options: ['Ask once', 'Ask again after 20 ms'], get: () => twice, set: (v) => { twice = v; } });
  const go = (n, t) => () => { parts = n; twice = t; stage.update(); }, half = () => late() === 12 || late() === 13;
  return {
    checks: { half: () => !stage.held && !twice && half(), again: () => !stage.held && twice === 1 && parts === MOST },
    solve: { half: go(69, 0), again: go(MOST, 1) },
  };
});
