// A small SSD: four blocks of four pages, and six pieces of data. A tap on a letter writes its next version to a free page, and the old page stays used. A tap on a full block copies what is needed and clears it.
visual('computers-cells-blocks', (stage) => {
  const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'], BLOCKS = 4, PAGES = 4;
  let pages, version, asked, copied, cleared, best, note, fresh;
  // pages: for each block its pages, { name, v } or null. cleared: how often each block was. best: when no free page was left, a block was cleared that had the least to copy of all full ones. fresh: the pages of the last act.
  function start() {
    pages = Array.from({ length: BLOCKS }, () => Array(PAGES).fill(null));
    version = NAMES.map(() => 1);
    NAMES.forEach((_, i) => { pages[i >> 2][i % 4] = { name: i, v: 1 }; });
    [asked, copied, cleared, best, note, fresh] = [0, 0, Array(BLOCKS).fill(0), false, 'Tap a letter to change it', []];
  }
  start();
  const used = (b) => pages[b].filter(Boolean).length, isEmpty = (b) => !used(b), isFull = (b) => used(b) === PAGES, needed = (p) => p && p.v === version[p.name], valid = (b) => pages[b].filter(needed).length;
  const all = [0, 1, 2, 3], open = () => all.find((b) => !isEmpty(b) && !isFull(b));
  /** The next free page: in the block that is begun, or in an empty one. */
  function put(page, but) {
    const b = open() ?? all.find((k) => isEmpty(k) && k !== but), i = pages[b].indexOf(null);
    pages[b][i] = page;
    fresh.push(b * PAGES + i);
  }
  /** One empty block is kept back, to have a place for copies. */
  const room = () => open() !== undefined || all.filter(isEmpty).length > 1;
  function change(i) {
    if (!room()) { note = 'No free page, but for the **empty block** that is kept for copies. Tap a full block to clear it'; return; }
    fresh = [];
    version[i]++;
    asked++;
    put({ name: i, v: version[i] });
    note = `**${NAMES[i]}** is written to a free page. Its old page is of no use now`;
  }
  function clear(b) {
    if (!isFull(b)) { note = isEmpty(b) ? 'This block is empty' : 'This block still has free pages'; return; }
    const keep = pages[b].filter(needed), least = Math.min(...all.filter(isFull).map(valid));
    if (keep.length === PAGES) { note = 'All four pages of this block are needed: nothing would be won'; return; }
    fresh = [];
    if (!room() && keep.length === least) best = true;
    for (const p of keep) put(p, b);
    pages[b].fill(null);
    copied += keep.length;
    cleared[b]++;
    note = `${keep.length ? `${keep.length} ${keep.length === 1 ? 'page was' : 'pages were'} copied first` : 'Nothing had to be copied'}, then the whole block was cleared`;
  }

  const W = 360, H = 300, KEY = 59, KX = (i) => 4 + i * KEY, BX = (b) => 4 + b * 89, WIDE = 85, TOP = 88, TALL = 38, FOOT = TOP + PAGES * TALL + 30, INK = 'stroke:none;fill:var(--text)';
  const svg = stage.svg(W, H, 'Six letters to change, and four blocks with four pages each'), shapes = svg.group();
  stage.view.root.setAttribute('role', 'group');
  const act = (e, go) => e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); stage.update(); } });
  const key = (x, y, width, height, label, go) => { const e = svg.add('rect', { x, y, width, height, rx: 10, class: 'plain', role: 'button', tabindex: 0, 'aria-label': label, style: 'fill:none;pointer-events:all;cursor:pointer' }); act(e, go); return e; };
  NAMES.forEach((n, i) => key(KX(i), 2, KEY - 4, 52, `Change ${n}`, () => change(i)));
  const blocks = all.map((b) => key(BX(b), 62, WIDE, FOOT - 62, '', () => clear(b)));
  stage.tap((x, y) => {
    if (y < 57) change(limit(Math.floor((x - 2) / KEY), 0, 5)); else if (y > 60 && y < FOOT + 4) clear(limit(Math.floor((x - 2) / 89), 0, 3)); else return;
    stage.update();
  });
  stage.drawn(() => {
    shapes.clear();
    NAMES.forEach((n, i) => {
      shapes.add('rect', { x: KX(i), y: 4, width: KEY - 4, height: 48, rx: 12, class: 'a area' });
      shapes.add('text', { x: KX(i) + KEY / 2 - 2, y: 35, class: 'middle strong a', style: 'font-size:20px' }, n);
    });
    for (const b of all) {
      const x = BX(b), full = isFull(b);
      svg.set(blocks[b], { 'aria-label': `Block ${b + 1}: ${valid(b)} pages needed, ${used(b) - valid(b)} old, ${PAGES - used(b)} free. Clear it` });
      shapes.add('rect', { x, y: 62, width: WIDE, height: FOOT - 62, rx: 12, class: full ? 'f bold' : 'grid', style: 'fill:var(--card)' });
      shapes.add('text', { x: x + WIDE / 2, y: 80, class: 'middle', style: INK }, `block ${b + 1}`);
      pages[b].forEach((p, i) => {
        const y = TOP + i * TALL, on = needed(p), now = fresh.includes(b * PAGES + i);
        shapes.add('rect', { x: x + 6, y, width: WIDE - 12, height: TALL - 4, rx: 6, class: on ? `a ${now ? 'solid' : 'area'}` : p ? 'f area' : 'grid', style: p ? (on ? '' : 'fill-opacity:.25') : 'fill:none' });
        if (!p) return;
        shapes.add('text', { x: x + WIDE / 2, y: y + 23, class: `middle ${on ? `strong ${now ? 'on' : 'a'}` : ''}` }, on ? `${NAMES[p.name]} ${p.v}` : 'old');
      });
      shapes.add('text', { x: x + WIDE / 2, y: FOOT - 10, class: 'middle' }, cleared[b] ? `cleared ${cleared[b]}×` : isEmpty(b) ? 'empty' : '');
    }
    shapes.add('text', { x: 4, y: 290, style: INK }, `changes: ${asked}`);
    shapes.add('text', { x: 180, y: 290, class: 'middle', style: INK }, `pages written: ${asked + copied}`);
    shapes.add('text', { x: 356, y: 290, class: 'end strong e' }, asked ? `${is((asked + copied) / asked, 2).slice(2)} each` : '');
  });
  stage.numbers(() => note);
  stage.buttons([['Start again', start]]);
  const play = (list) => { for (const c of list) if (typeof c === 'string') change(NAMES.indexOf(c)); else clear(c); };
  /** The moves for 12 changes of B alone: a block is cleared when there is no room, the one with the least to copy. */
  const cheap = () => { while (asked < 12) { if (!room()) clear(leastOf()); else change(1); } };
  const leastOf = () => all.filter(isFull).sort((a, b) => valid(a) - valid(b))[0];
  const fill = () => { let k = 0; while (room()) change([1, 2, 1, 4, 1, 1][k++ % 6]); };
  return {
    checks: { change: () => version[1] >= 3, clear: () => best, cheap: () => asked >= 12 && copied <= 3 },
    solve: { change: () => { play(['B', 'B']); stage.update(); }, clear: () => { fill(); clear(leastOf()); stage.update(); }, cheap: () => { start(); cheap(); stage.update(); } },
    film: {
      change: async (film) => { for (let k = 0; k < 2; k++) { await film.tap(KX(1) + 27, 28); await film.wait(0.5); } },
      clear: async (film) => { for (const i of [2, 1, 4, 1, 1, 1]) if (room()) await film.tap(KX(i) + 27, 28); await film.wait(0.6); await film.tap(BX(leastOf()) + 40, 150); await film.wait(1); },
      cheap: async (film) => { start(); stage.update(); while (asked < 12) if (room()) await film.tap(KX(1) + 27, 28); else await film.tap(BX(leastOf()) + 40, 150); },
    },
  };
});
