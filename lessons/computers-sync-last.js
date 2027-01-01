// One entry of a calendar on two phones. Both change it while they are offline, at moments that a finger sets. Each change gets a stamp from the phone's own clock, and the later stamp wins.
visual('computers-sync-last', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', X = (m) => 78 + 4.3 * m, Y = [48, 110], C = ['a', 'b'], OLD = ['Café', '18:00'], LOW = 5, HIGH = 55;
  const at = [20, 40]; // real minutes after 12 when Ana and Ben change it
  let off = 0, parts = 0, same = 0; // how wrong Ben's clock is. parts: each part has a stamp of its own. same: Ben changes the place too
  const stamp = (p) => at[p] + (p ? off : 0), clock = (m) => `${m < 0 ? 11 : 12 + Math.floor(m / 60)}:${String(((m % 60) + 60) % 60).padStart(2, '0')}`;
  /** Whose change is later by the stamps. With equal ones Ben's counts, on both phones: any fixed rule will do. */
  const later = () => (stamp(0) > stamp(1) ? 0 : 1);
  /** What each wrote, as [words, whose]. */
  const wrote = () => [[['Park', 0], [OLD[1], null]], same ? [['Beach', 1], [OLD[1], null]] : [[OLD[0], null], ['19:00', 1]]];
  const result = () => {
    const w = wrote(), win = later();
    if (!parts) return w[win];
    return [0, 1].map((k) => { const by = [0, 1].filter((p) => w[p][k][1] !== null); return by.length ? w[by.length > 1 ? win : by[0]][k] : w[0][k]; });
  };
  const lost = () => { const kept = result().map((r) => r[1]); return [0, 1].filter((p) => !kept.includes(p)); };
  const svg = stage.svg(360, 292, 'Two lines through time, Ana\'s phone and Ben\'s, each with a change, and below the entry as both wrote it and as it ends'), g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const card = (x, title, rows, c, bad) => {
    const w = 108;
    text(x + w / 2, 188, title, `${c} middle strong`);
    g.add('rect', { x, y: 198, width: w, height: 84, rx: 12, class: `${bad ? 'f dashed' : `${c} bold`}` });
    text(x + w / 2, 220, 'Dinner', 'middle');
    rows.forEach(([words, by], k) => {
      const y = 244 + 24 * k;
      if (by !== null) g.add('rect', { x: x + 10, y: y - 15, width: w - 20, height: 21, rx: 6, class: `${C[by]} area plain` });
      text(x + w / 2, y, words, 'middle strong', INK);
      if (bad && by !== null) g.add('line', { x1: x + 16, x2: x + w - 16, y1: y - 5, y2: y - 5, class: 'c bold' });
    });
  };
  stage.drawn(() => {
    g.clear();
    const gone = lost();
    for (const m of [0, 30, 60]) { g.add('line', { x1: X(m), x2: X(m), y1: 10, y2: 132, class: 'grid' }); text(X(m), 150, clock(m), m === 60 ? 'end' : 'middle'); }
    text(6, 150, 'Really');
    [0, 1].forEach((p) => {
      const x = X(at[p]), dead = gone.includes(p);
      text(6, Y[p] + 5, ['Ana', 'Ben'][p], `${C[p]} strong`);
      g.add('line', { x1: X(0) - 20, x2: X(60), y1: Y[p], y2: Y[p], class: `${C[p]} bold` });
      g.add('circle', { cx: x, cy: Y[p], r: 14, class: `${C[p]} halo` });
      g.add('circle', { cx: x, cy: Y[p], r: 8, class: `${C[p]} grip` });
      text(x, Y[p] - 21, `stamp ${clock(stamp(p))}`, `${dead ? 'f' : C[p]} middle strong`);
    });
    const w = wrote();
    card(4, 'Ana wrote', w[0], 'a', gone.includes(0));
    card(126, 'Both end with', result(), 'd', false);
    card(248, 'Ben wrote', w[1], 'b', gone.includes(1));
  });
  [0, 1].forEach((p) => stage.handle({
    at: () => [X(at[p]), Y[p]], way: 'sideways', to: (x) => { at[p] = limit(snap((x - 78) / 4.3, 5), LOW, HIGH); },
    axes: [{ label: `When ${['Ana', 'Ben'][p]} changes it`, min: LOW, max: HIGH, step: 5, get: () => at[p], set: (v) => { at[p] = v; }, say: clock }],
  }));
  stage.slider({ label: 'Ben\'s clock is', color: 'b', min: -30, max: 30, step: 5, get: () => off, set: (v) => { off = v; }, say: (v) => (v ? `${Math.abs(v)} min ${v > 0 ? 'fast' : 'slow'}` : 'right') });
  stage.choice({ label: 'What is compared', options: ['Whole entry', 'Each part'], get: () => parts, set: (v) => { parts = v; } });
  stage.choice({ label: 'What Ben changes', options: ['Ben: the hour', 'Ben: the place'], get: () => same, set: (v) => { same = v; } });
  const go = (...v) => () => { [at[0], at[1], off, parts, same] = v; stage.update(); };
  return {
    checks: {
      ana: () => !stage.held && !parts && later() === 0,
      wrong: () => !stage.held && !parts && off !== 0 && at[0] !== at[1] && (at[0] > at[1] ? 1 : 0) === later(),
      parts: () => !stage.held && parts === 1 && !same,
      same: () => !stage.held && parts === 1 && same === 1,
    },
    solve: { ana: go(50, 40, 0, 0, 0), wrong: go(50, 40, 20, 0, 0), parts: go(50, 40, 20, 1, 0), same: go(50, 40, 20, 1, 1) },
  };
});
