// Ten seconds of rush: requests pour into a waiting room faster than the server takes them out. The finger sets how many may wait, and three heaps show what became of all of them.
visual('computers-queue-limit', (stage) => {
  const W = 360, H = 326, LEFT = 40, RIGHT = 128, TOP = 44, FOOT = 280, MOST = 300, PATIENCE = 1;
  const chance = ((s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(2743); // a start that gives 1500 requests in 10 s
  const requests = [];
  for (let t = -Math.log(1 - chance()) / 150; t <= 10; t += -Math.log(1 - chance()) / 150) requests.push({ t, work: -Math.log(1 - chance()) / 100 }); // 150 a second come, 100 a second are possible
  /** Each request in turn: told no if [room] are waiting already, else worked on, even if the person has given up by then. */
  function rush(room) {
    const line = [], out = { good: 0, late: 0, no: 0 };
    let free = 0;
    for (const { t, work } of requests) {
      while (line.length && line[0] <= t) line.shift();
      if (free > t && line.length >= room) { out.no++; continue; }
      const start = Math.max(t, free);
      free = start + work;
      if (start > t) line.push(start);
      if (free - t <= PATIENCE) out.good++; else out.late++;
    }
    return out;
  }
  let room = 10, got = rush(room);

  const Y = (n) => FOOT - n / MOST * (FOOT - TOP), svg = stage.svg(W, H, 'A tank for waiting requests with a limit that can be pulled, and three heaps: in time, too late, told no');
  svg.add('path', { d: `M${LEFT} ${TOP - 8}V${FOOT}H${RIGHT}V${TOP - 8}`, class: 'f bold' });
  const fine = svg.add('rect', { x: LEFT + 2, width: RIGHT - LEFT - 4, class: 'd area plain' }), bad = svg.add('rect', { x: LEFT + 2, width: RIGHT - LEFT - 4, class: 'c area plain' });
  for (const s of [1, 2, 3]) {
    svg.add('text', { x: LEFT - 6, y: Y(s * 100) + 5, class: 'end' }, `${s} s`);
    svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(s * 100), y2: Y(s * 100), class: s === 1 ? 'c bold dashed' : 'grid' });
  }
  svg.add('text', { x: LEFT - 32, y: 14 }, '150 a second come');
  svg.arrow('a bold').to(84, 20, 84, 40);
  svg.add('text', { x: LEFT - 32, y: H - 6 }, '100 a second done');
  svg.arrow('d bold').to(84, FOOT + 3, 84, FOOT + 26);
  const g = svg.group(), HEAPS = [['good', 'd', 'in time', 198], ['late', 'c', 'too late', 260], ['no', 'f', 'told no', 322]];
  const line = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { cx: RIGHT, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: RIGHT, r: 8, class: 'e grip' });
  stage.drawn(() => {
    g.clear();
    const y = Y(room), mark = Y(100);
    svg.set(fine, { y: Math.max(y, mark), height: FOOT - 2 - Math.max(y, mark) });
    svg.set(bad, { y, height: Math.max(0, mark - y) });
    svg.set(line, { d: `M${LEFT} ${y}H${RIGHT}` });
    for (const c of [halo, grip]) svg.set(c, { cy: y });
    for (const [name, c, word, x] of HEAPS) {
      // A dot for each 10 requests, five in a row, from the floor up.
      let d = '';
      for (let k = 0; k < Math.round(got[name] / 10); k++) { const a = x - 20 + (k % 5) * 10, b = FOOT - 5 - Math.floor(k / 5) * 9.4; d += `M${a - 3.6} ${round(b, 1)}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0`; }
      g.add('path', { d, class: `${c} solid plain` });
      g.add('line', { x1: x - 27, x2: x + 27, y1: FOOT + 1, y2: FOOT + 1, class: 'axis' });
      g.add('text', { x, y: FOOT + 19, class: `${c} middle strong` }, got[name]);
      g.add('text', { x, y: FOOT + 36, class: 'middle' }, word);
    }
  });
  const set = (v) => { const n = limit(snap(v, 5), 5, MOST); if (n !== room) { room = n; got = rush(n); } };
  stage.handle({ at: () => [RIGHT, Y(room)], way: 'upright', to: (x, y) => set((FOOT - y) / (FOOT - TOP) * MOST), axes: [{ label: 'How many requests may wait', min: 5, max: MOST, step: 5, get: () => room, set }] });
  stage.numbers(() => `Room for **${room}** | the last in line waits **about ${say(room / 100, 2)} s** | one dot: 10 requests`);
  const go = (n) => () => { set(n); stage.update(); };
  return {
    checks: { most: () => !stage.held && got.good >= 1060, all: () => !stage.held && room >= 200 },
    solve: { most: go(80), all: go(250) },
  };
});
