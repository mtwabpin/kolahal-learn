// A store that never changes a file: new entries collect in memory, go to the disk as one sorted file, and files that lie side by side are merged by pulling one onto the other.
visual('programming-inside-merge', (stage) => {
  const W = 360, H = 296, INK = 'stroke:none;fill:var(--text)', P = 86, TOP = 116, LINE = 21, MOST = 4, GRIP = [180, 66], SEEK = 'fig', GONE = '×';
  const BATCHES = [{ apple: 7, kiwi: GONE, lemon: 3, plum: 6 }, { date: 8, fig: 1, kiwi: 5, lime: GONE }, { apple: GONE, lemon: 9, pear: 4, plum: 2 }];
  let memory, files, batch, said, pull = null; // files: the newest first. pull: { k, x, y }, k −1 is the memory
  function start() {
    [memory, batch, said] = [{ ...BATCHES[0] }, 0, ''];
    files = [{ date: 4, fig: 9, lime: 6, plum: 1 }, { apple: 5, fig: 3, kiwi: 8, pear: 2 }];
  }
  start();
  function flush() {
    if (!memory) return;
    if (files.length === MOST) { said = 'merge two files first'; return; }
    files.unshift(memory);
    [memory, said] = [null, ''];
  }
  function more() {
    if (memory) { said = 'the memory is full'; return; }
    batch = (batch + 1) % BATCHES.length;
    [memory, said] = [{ ...BATCHES[batch] }, ''];
  }
  /** Merges file [k] with the next older one. A newer value wins, and a mark for "deleted" goes when nothing older is left. */
  function merge(k) {
    if (!files[k + 1]) return;
    const one = { ...files[k + 1], ...files[k] }, last = k + 2 === files.length;
    files.splice(k, 2, Object.fromEntries(Object.entries(one).filter(([, v]) => !(last && v === GONE)).sort(([a], [b]) => (a < b ? -1 : 1))));
    said = '';
  }
  /** Where the key is found: how many places are read, and which. 0 is the memory. */
  function look() {
    const places = [memory ?? {}, ...files], i = places.findIndex((p) => SEEK in p);
    return { read: i < 0 ? places.length : i + 1, at: i, value: places[i]?.[SEEK] };
  }
  const count = () => files.reduce((n, f) => n + Object.keys(f).length, 0), X = (k) => 8 + P * k;
  const svg = stage.svg(W, H, 'Four entries in memory, and sorted files on the disk from the newest to the oldest');
  const g = svg.group(), over = svg.group();
  const text = (on, x, y, words, c = '', style = null) => on.add('text', { x, y, class: c, style }, words);
  const grip = (on, x, y) => { on.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); on.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  const entry = (on, x, y, width, [key, value], c, hit, old) => {
    on.add('rect', { x, y, width, height: 19, rx: 4, style: 'fill:var(--card);stroke:none' });
    on.add('rect', { x, y, width, height: 19, rx: 4, class: hit ? 'e area bold' : old ? 'f dashed' : `${c} area` });
    text(on, x + 7, y + 14, key, '', old ? 'stroke:none' : INK);
    text(on, x + width - 7, y + 14, value, 'end', old ? 'stroke:none' : INK);
  };
  const place = (k) => (pull?.k === k && stage.held ? [pull.x, pull.y] : k < 0 ? GRIP : [X(k) + 40, TOP - 14]);
  stage.drawn(() => {
    if (pull && !stage.held) {
      const { k, x, y } = pull;
      pull = null;
      if (k < 0) { if (y > 100) flush(); } else {
        const to = limit(Math.round((x - 48) / P), 0, files.length - 1);
        if (Math.abs(to - k) === 1) merge(Math.min(k, to)); else if (to !== k) said = 'only neighbors can be merged';
      }
    }
    g.clear();
    over.clear();
    const seek = look(), moved = pull && pull.k < 0 ? pull.y - GRIP[1] : 0;
    text(g, 8, 14, memory ? 'In memory' : 'In memory: empty');
    for (let i = 0; i < 4; i++) g.add('rect', { x: X(i), y: 22, width: 82, height: 24, rx: 5, class: 'f dashed', style: 'stroke-opacity:.6' });
    text(g, 8, 84, files.length > 1 ? 'On the disk, newest first' : 'On the disk');
    const newer = new Set(Object.keys(memory ?? {}));
    files.forEach((f, k) => {
      const [x, y] = place(k), mine = pull?.k === k && stage.held, on = mine ? over : g;
      Object.entries(f).forEach((e, i) => entry(on, x - 40, y + 16 + i * LINE, 80, e, 'd', seek.at === k + 1 && e[0] === SEEK, newer.has(e[0])));
      if (k + 1 <= files.length && files.length > 1) grip(on, x, y);
      for (const key of Object.keys(f)) newer.add(key);
    });
    if (memory) {
      Object.entries(memory).forEach((e, i) => entry(over, X(i), 25 + moved, 82, e, 'a', seek.at === 0 && e[0] === SEEK, false));
      const [x, y] = place(-1);
      grip(over, x, y);
      over.add('path', { d: `M${x + 22} ${y - 4}l5 7l5 -7`, class: 'e bold' });
    }
  });
  const grips = [-1, 0, 1, 2, 3].map((k) => stage.handle(k < 0
    ? { at: () => place(-1), way: 'upright', to: (x, y) => { if (memory) pull = { k, x: 180, y: limit(y, GRIP[1], 190) }; },
      axes: [{ label: 'The entries in memory: 1 writes them to the disk', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) flush(); } }] }
    : { at: () => place(k), way: 'sideways', to: (x) => { if (files[k]) pull = { k, x: limit(x, 48, 312), y: TOP - 14 }; },
      axes: [{ label: `File ${k + 1}: 1 merges it with its neighbor`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) merge(Math.min(k, files.length - 2)); } }] }));
  const show = () => grips.forEach((h, i) => h.show(i ? files.length > 1 && !!files[i - 1] : !!memory));
  stage.again.push(show);
  show();
  stage.numbers(() => `On the disk: **${count()}** | ${SEEK} = **${look().value ?? 'none'}**, places read: **${look().read}**${said ? ` | ${said}` : ''}`);
  stage.buttons([['Write 4 more', more], ['Start again', start]]);
  const from = (...steps) => () => { start(); pull = null; for (const s of steps) s(); stage.update(); };
  const mark = () => files.some((f) => Object.values(f).includes(GONE));
  const slide = (film) => film.move([X(0) + 40, TOP - 14], [X(1) + 40, TOP - 14], 1.2);
  return {
    checks: { flush: () => !memory && files.length === 3, two: () => files.length === 2 && !memory && mark() && !('plum' in files[1]), one: () => files.length === 1 && !batch && count() === 7 },
    solve: { flush: from(flush), two: from(flush, () => merge(0)), one: from(flush, () => merge(0), () => merge(0)) },
    film: { flush: (film) => film.move(GRIP, [GRIP[0], 160], 1.3), two: slide, one: slide },
  };
});
