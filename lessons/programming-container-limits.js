// How much a container gets. Memory: a program that takes more and more, with or without a fence. Time: how long it may run in each tenth of a second.
visual('programming-container-limits', (stage) => {
  const W = 360, H = 224, INK = 'stroke:none;fill:var(--text)', LEFT = 20, CELL = 16, MB = 50;
  const SYSTEM = 2, DATA = 10, MINE = SYSTEM + DATA, MOST = 20 - MINE; // in cells of 50 MB, of a computer with 1000 MB
  const WORK = 100, PERIOD = 100;
  let part = 0, used = 2, fence = MOST, end = '', may = 100; // fence: MOST is no limit. end: 'alone' or 'full' when something was stopped. may: ms in each period
  const X = (c) => LEFT + CELL * c;
  const again = () => { [used, fence, end] = [2, MOST, '']; };
  function want(n) {
    if (end) return;
    if (fence < MOST && n > fence) { [used, end] = [fence, 'alone']; return; }
    used = limit(n, 1, MOST);
    if (used === MOST) end = 'full';
  }
  const narrow = (n) => { if (!end) fence = limit(n, Math.max(2, used), MOST); };
  /** When a job of WORK ms is done, if it may run for [q] ms at the start of each period. */
  const done = (q) => { const whole = Math.ceil(WORK / q) - 1; return whole * PERIOD + WORK - whole * q; };
  const svg = stage.svg(W, H, 'The memory of a computer with three programs in it, or the time of a processor cut into tenths of a second');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const grip = (x, y, c) => { g.add('circle', { cx: x, cy: y, r: 13, class: `${c} halo` }); g.add('circle', { cx: x, cy: y, r: 7, class: `${c} grip` }); };
  function memory() {
    const Y = 52, T = 52, bar = (from, n, c, gone) => { for (let i = 0; i < n; i++) g.add('rect', { x: X(from + i) + 1, y: Y, width: CELL - 2, height: T, rx: 3, class: gone ? `${c} dashed` : `${c} area` }); };
    text(LEFT, 16, 'Memory: 1000 MB');
    for (let i = 0; i < 20; i++) g.add('rect', { x: X(i) + 1, y: Y, width: CELL - 2, height: T, rx: 3, class: 'f dashed', style: 'stroke-opacity:.5' });
    bar(0, SYSTEM, 'f');
    bar(SYSTEM, DATA, 'b', end === 'full');
    bar(MINE, used, 'a', end === 'alone');
    text(X(SYSTEM) + 2, 42, end === 'full' ? 'Database: stopped' : 'Database', '', INK);
    text(340, 42, end === 'alone' ? 'Shop: stopped' : 'Shop', 'end', INK);
    if (fence < MOST) {
      g.add('line', { x1: X(MINE + fence), x2: X(MINE + fence), y1: Y - 4, y2: 164, class: 'e heavy' });
      text(X(MINE + fence) - 20, 170, `limit ${fence * MB} MB`, 'end', INK);
    } else {
      g.add('line', { x1: X(20), x2: X(20), y1: Y + T + 6, y2: 164, class: 'e dashed' });
      text(X(20) - 20, 170, 'no limit', 'end', INK);
    }
    grip(X(MINE + fence), 166, 'e');
    if (!end) grip(X(MINE + used), Y + 26, 'a');
    text(LEFT, 206, end === 'full' ? 'Full. The kernel stopped the largest program' : end === 'alone' ? 'It wanted more than its limit' : 'The shop has a leak: pull it larger', '', INK);
  }
  const P = (ms) => LEFT + ms * 3.2, Q = (ms) => LEFT + ms * 0.64;
  function time() {
    text(LEFT, 16, 'One period of 100 ms, larger');
    g.add('rect', { x: P(0), y: 28, width: 320, height: 40, rx: 4, class: 'f dashed' });
    g.add('rect', { x: P(0), y: 28, width: may * 3.2, height: 40, rx: 4, class: 'a area' });
    text(P(may / 2), 53, 'runs', 'middle', INK);
    if (may <= 75) text(P((may + 100) / 2) + 6, 53, 'waits', 'middle');
    g.add('line', { x1: P(may), x2: P(may), y1: 24, y2: 72, class: 'e heavy' });
    grip(P(may), 48, 'e');
    text(LEFT, 112, 'A job with 100 ms of work', '', INK);
    let left = WORK;
    for (let k = 0; k < 5; k++) {
      const runs = Math.min(left, may);
      g.add('rect', { x: Q(k * 100), y: 124, width: 64, height: 32, class: 'f dashed' });
      if (runs > 0) g.add('rect', { x: Q(k * 100), y: 124, width: runs * 0.64, height: 32, rx: 2, class: 'a area bold' });
      left = Math.max(0, left - may);
    }
    for (let k = 0; k <= 5; k++) text(Q(k * 100), 174, k * 100, 'middle');
    const x = Q(done(may));
    g.add('line', { x1: x, x2: x, y1: 118, y2: 186, class: 'd bold' });
    text(limit(x, 60, 300), 204, `done after ${done(may)} ms`, 'middle', INK);
  }
  stage.drawn(() => { g.clear(); (part ? time : memory)(); });
  const size = stage.handle({
    at: () => [X(MINE + used), 78], way: 'sideways', to: (x) => want(Math.round((x - X(MINE)) / CELL)),
    axes: [{ label: 'Memory of the shop', min: 1, max: MOST, step: 1, get: () => used, set: want, say: (v) => `${v * MB} MB` }],
  });
  const wall = stage.handle({
    at: () => [X(MINE + fence), 166], way: 'sideways', to: (x) => narrow(Math.round((x - X(MINE)) / CELL)),
    axes: [{ label: 'Limit for the memory of the shop', min: 2, max: MOST, step: 1, get: () => fence, set: narrow, say: (v) => (v === MOST ? 'none' : `${v * MB} MB`) }],
  });
  const share = stage.handle({
    at: () => [P(may), 48], way: 'sideways', to: (x) => { may = limit(snap((x - LEFT) / 3.2, 5), 20, 100); },
    axes: [{ label: 'Time in each period', min: 20, max: 100, step: 5, get: () => may, set: (v) => { may = v; }, say: (v) => `${v} ms` }],
  });
  stage.numbers(() => (part ? `\`cpu.max\`: **${may === 100 ? '100000' : may * 1000} 100000**` : `\`memory.max\`: **${fence === MOST ? 'max' : `${fence * MB}M`}** | the shop has **${end === 'alone' ? 0 : used * MB} MB**`));
  stage.choice({ label: 'What is limited', options: ['Memory', 'Time'], get: () => part, set: (v) => { part = v; } });
  const row = stage.buttons([['Start again', again]]);
  const show = () => { size.show(!part && !end); wall.show(!part && !end); share.show(!!part); row.show(!part); };
  stage.again.push(show);
  show();
  const from = (f, n) => () => { part = 0; again(); fence = f; want(n); stage.update(); };
  return {
    checks: { full: () => !part && end === 'full', fence: () => !part && end === 'alone', time: () => part === 1 && done(may) === 325 },
    solve: { full: from(MOST, MOST), fence: from(5, 6), time: () => { [part, may] = [1, 25]; stage.update(); } },
    film: {
      full: (film) => film.move([X(MINE + used), 78], [X(20), 78], 1.6),
      fence: async (film) => {
        if (end || used > 4) await film.press('Start again', 0.2);
        await film.move([X(MINE + fence), 166], [X(MINE + 5), 166], 1);
        await film.move([X(MINE + used), 78], [X(MINE + 6.2), 78], 1.2);
      },
      time: async (film) => { await film.press('Time', 0.3); await film.move([P(may), 48], [P(25), 48], 1.6); },
    },
  };
});
