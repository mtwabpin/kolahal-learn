// Out of order, back in order: six lines go from waiting to working, done and handed in. A finger pulls the clock, and says how many lines the processor looks at.
visual('computers-fast-out-of-order', (stage) => {
  const W = 360, ROW = 37, TOP = 30, FOOT = TOP + 6 * ROW, TRACK = FOOT + 30, H = TRACK + 22, LEFT = 22, COLUMN = 84, CARD = 78, UNITS = 2, INK = 'stroke:none;fill:var(--text)';
  const LINES = [ // takes: cycles. a isn't in the cache, b is
    { text: 'load a', takes: 9, needs: [] }, { text: 'x = a + 1', takes: 1, needs: [0] }, { text: 'load b', takes: 2, needs: [] },
    { text: 'y = b · 3', takes: 3, needs: [2] }, { text: 'z = y + 2', takes: 1, needs: [3] }, { text: 'w = x + z', takes: 1, needs: [1, 4] },
  ];
  const COLUMNS = ['waits', 'works', 'done', 'handed in'], COLORS = ['f', 'b', 'a', 'd'];
  let look = 6, time = 0; // look: how many lines the processor looks at, from the oldest one that isn't handed in

  // ---- The processor ----

  /** When each line begins, is done and is handed in. At most two work at once. Handing in goes by the order of the program, two in a cycle at most, in the cycle after a line is done. */
  function run(many) {
    const begin = LINES.map(() => Infinity), done = [...begin], given = [...begin];
    for (let t = 0; given.some((v) => v === Infinity); t++) {
      let old = 0;
      while (given[old] <= t) old++;
      let busy = begin.filter((b, i) => b < t && done[i] > t).length;
      for (let i = old; i < Math.min(LINES.length, old + many); i++) {
        if (begin[i] === Infinity && busy < UNITS && LINES[i].needs.every((n) => done[n] <= t)) { begin[i] = t; done[i] = t + LINES[i].takes; busy++; }
      }
      for (let i = old; i < old + 2 && done[i] <= t; i++) given[i] = t + 1;
    }
    return { begin, done, given, all: Math.max(...given) };
  }
  const state = (r, i) => (time >= r.given[i] ? 3 : time >= r.done[i] ? 2 : time >= r.begin[i] ? 1 : 0);
  const MOST = run(1).all, FULL = run(6).all;

  // ---- The picture ----

  const X = (column) => LEFT + column * COLUMN, Y = (i) => TOP + i * ROW, T = (t) => LEFT + 8 + t / MOST * (W - 2 * LEFT - 16);
  const svg = stage.svg(W, H, 'Six lines of a program in four columns: waits, works, done, handed in. Below them a clock to pull');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    const r = run(look), at = LINES.map((_, i) => state(r, i)), old = at.findIndex((s) => s < 3), to = old < 0 ? 0 : Math.min(LINES.length, old + look);
    COLUMNS.forEach((name, c) => {
      g.add('text', { x: X(c) + CARD / 2, y: 18, class: `${COLORS[c]} middle`, style: 'font-weight:600' }, name);
      g.add('rect', { x: X(c) - 1, y: TOP - 4, width: CARD + 2, height: FOOT - TOP + 4, rx: 10, class: `${COLORS[c]} area plain`, style: 'fill-opacity:.07' });
    });
    if (old >= 0) g.add('path', { d: `M${LEFT - 6} ${Y(old) + 1}h-6V${Y(to) - 5}h6`, class: 'e heavy' });
    LINES.forEach(({ text, takes }, i) => {
      const s = at[i], x = X(s), y = Y(i);
      if (s) g.add('path', { d: `M${X(0) + 6} ${y + 15}H${x - 3}`, class: 'grid' });
      g.add('rect', { x, y, width: CARD, height: ROW - 7, rx: 8, class: `${COLORS[s]} area ${s ? 'bold' : ''}`, style: i >= to && !s ? 'fill-opacity:.1;stroke-opacity:.4' : null });
      if (s === 1) g.add('rect', { x: x + 4, y: y + ROW - 13, width: (CARD - 8) * (time - r.begin[i] + 1) / (takes + 1), height: 3, rx: 1.5, class: 'b solid plain' });
      g.add('text', { x: x + CARD / 2, y: y + 19, class: 'middle', style: INK }, text);
    });
    g.add('path', { d: `M${T(0)} ${TRACK}H${T(MOST)}`, class: 'grid', style: 'stroke-width:6' });
    g.add('path', { d: `M${T(0)} ${TRACK}H${T(r.all)}`, class: 'e', style: 'stroke-width:6;stroke-opacity:.5' });
    g.add('path', { d: `M${T(r.all)} ${TRACK - 9}v18`, class: 'd heavy' });
    g.add('circle', { cx: T(time), cy: TRACK, r: 14, class: 'e halo' });
    g.add('circle', { cx: T(time), cy: TRACK, r: 8, class: 'e grip' });
  });
  const set = (v) => { time = limit(Math.round(v), 0, MOST); };
  stage.handle({
    at: () => [T(time), TRACK], way: 'sideways', to: (x) => set((x - T(0)) / (T(1) - T(0))),
    axes: [{ label: 'The clock, in cycles', min: 0, max: MOST, step: 1, get: () => time, set }],
  });
  stage.numbers(() => `cycle ${time} | all handed in after **${run(look).all} cycles**`);
  stage.stepper({ label: 'Lines it looks at', color: 'e', min: 1, max: 6, get: () => look, set: (v) => { look = v; } });
  const ready = () => { const r = run(look); return LINES.filter((_, i) => state(r, i) === 2).length; };
  const go = (l, t) => () => { look = l; time = t; stage.update(); };
  let seen = false; // all six lines were looked at, or one, before the smallest number is asked for
  return {
    checks: {
      early: () => !stage.held && state(run(look), 0) < 2 && ready() === 3,
      one: () => !stage.held && look === 1 && time >= MOST,
      least: () => { seen ||= look === 1; return !stage.held && seen && run(look).all === FULL && run(look - 1).all > FULL; },
    },
    solve: { early: go(6, 7), one: go(1, MOST), least: () => { seen = true; go(4, FULL)(); } },
    film: {
      one: async (film) => { await film.set(1, 1); await film.set(0, MOST); },
      least: async (film) => { await film.set(1, 4); await film.set(0, FULL); },
    },
  };
});
