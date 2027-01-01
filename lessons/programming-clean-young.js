// Generations: 48 things, each a bar from when it is made to when nobody needs it any more. A collection comes after every so many, and only what lives then costs work.
visual('programming-clean-young', (stage) => {
  const W = 360, H = 286, N = 48, L = 8, R = 352, TOP = 48, ROW = 4.5, FOOT = TOP + N * ROW + 4, GRIP = 30, LEAST = 4, MOST = 20, X = (t) => L + t / N * (R - L);
  // How long each one is needed, in things made meanwhile. Invented: most go quickly, and a few stay.
  const LONG = { 2: 100, 7: 11, 10: 100, 16: 5, 20: 14, 26: 100, 31: 5, 34: 10, 39: 100 }, SHORT = [1, 1.6, 0.8, 1, 2.2, 0.8, 1.4, 1, 0.8, 1.8, 1, 1.2, 2.6];
  const LIFE = Array.from({ length: N }, (_, i) => LONG[i] ?? SHORT[i % 13]);
  const dies = (i) => i + 0.5 + LIFE[i];
  let every = 6, all = 0;
  /** What happens with a collection after every [every] things: for each thing the lines at which it was moved, and when its place is free again (Infinity: not by the end). */
  function run() {
    const lines = [];
    for (let t = every; t < N; t += every) lines.push(t);
    const each = LIFE.map((_, i) => {
      const met = lines.filter((t) => t > i), lived = met.filter((t) => t < dies(i));
      if (all) return { work: lived, free: met.find((t) => t > dies(i)) ?? Infinity, old: false };
      return { work: lived.slice(0, 1), free: lived.length ? Infinity : met[0] ?? Infinity, old: lived.length > 0 };
    });
    return { lines, each, work: each.reduce((n, e) => n + e.work.length, 0), stuck: each.filter((e, i) => e.old && dies(i) < N).length };
  }
  const svg = stage.svg(W, H, '48 bars, one under the other: how long each thing is needed. Upright lines are the collections'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const { lines, each } = run();
    for (const t of lines) g.add('line', { x1: X(t), x2: X(t), y1: TOP - 2, y2: FOOT, class: t === every ? 'e bold' : 'e', style: t === every ? null : 'stroke-opacity:.55' });
    each.forEach((e, i) => {
      const y = TOP + 3 + i * ROW, end = Math.min(dies(i), N), bar = (from, to, kind, wide) => g.add('line', { x1: X(from), x2: X(to), y1: y, y2: y, class: kind, style: `stroke-width:${wide};stroke-linecap:butt` });
      if (dies(i) < N) bar(end, Math.min(e.free, N), e.old ? 'c' : 'f', e.old ? 2.4 : 1);
      const from = all ? Infinity : e.work[0] ?? Infinity;
      bar(i + 0.1, Math.min(end, from), 'a', 3.8);
      if (from < end) bar(from, end, 'd', 3.8);
      for (const t of e.work) g.add('circle', { cx: X(t), cy: y, r: 4, class: 'b solid' });
    });
    g.add('path', { d: `M${X(LEAST)} ${GRIP}H${X(MOST)}`, class: 'grid', style: 'stroke-width:5' });
    g.add('circle', { cx: X(every), cy: GRIP, r: 14, class: 'e halo' });
    g.add('circle', { cx: X(every), cy: GRIP, r: 8, class: 'e grip' });
    g.add('text', { x: R, y: 20, class: 'end' }, `after every ${every} things`);
    g.add('text', { x: L, y: FOOT + 15 }, 'start');
    g.add('text', { x: R, y: FOOT + 15, class: 'end' }, 'later →');
  });
  const set = (v) => { every = limit(Math.round(v), LEAST, MOST); };
  stage.handle({
    at: () => [X(every), GRIP], way: 'sideways', to: (x) => set((x - L) / (R - L) * N),
    axes: [{ label: 'Things made before each collection', min: LEAST, max: MOST, step: 1, get: () => every, set }],
  });
  stage.numbers(() => { const r = run(); return `collections: **${r.lines.length}** | [b:work: **${r.work}**] | ${all ? '' : `[c:dead among the old: **${r.stuck}**]`}`.replace(/ \| $/, ''); });
  stage.choice({ label: 'What is collected', options: ['Only the young', 'Everything'], get: () => all, set: (v) => { all = v; } });
  const go = (a, v) => () => { [all, every] = [a, v]; stage.update(); };
  return {
    checks: {
      few: () => !stage.held && !all && run().work <= 9,
      all: () => !stage.held && all === 1 && run().work >= 40,
      stuck: () => !stage.held && !all && run().stuck <= 5,
    },
    solve: { few: go(0, 13), all: go(1, 5), stuck: go(0, 20) },
  };
});
