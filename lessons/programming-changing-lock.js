// Five transactions on lanes of time. With a lock, the next one for the same row waits. With a check at the end, all work at once, and who comes too late does it again. Both are worked out step by step.
visual('programming-changing-lock', (stage) => {
  const W = 360, H = 232, N = 5, X = (t) => 32 + t * 12.9, Y = (i) => 36 + i * 36, INK = 'stroke:none;fill:var(--text)';
  let long = 3, rows = 1, check = 0; // long: how long the first one works. rows: how many rows the five are spread over
  const row = (i) => i % rows, work = (i) => (i ? 3 : long);
  /** Lanes of parts [kind, from, to]: 'wait', 'lost' or 'work'. Transaction i comes at second i. */
  function run() {
    const lanes = Array.from({ length: N }, () => []);
    if (!check) {
      const free = {};
      for (let i = 0; i < N; i++) { const at = Math.max(i, free[row(i)] ?? 0); if (at > i) lanes[i].push(['wait', i, at]); lanes[i].push(['work', at, at + work(i)]); free[row(i)] = at + work(i); }
      return lanes;
    }
    const from = Array.from({ length: N }, (_, i) => i), done = {}; // done: for each row, when it was last changed
    for (let open = N; open;) {
      let i = -1;
      for (let k = 0; k < N; k++) if (from[k] !== null && (i < 0 || from[k] + work(k) < from[i] + work(i))) i = k;
      const a = from[i], b = a + work(i), late = (done[row(i)] ?? -1) > a;
      lanes[i].push([late ? 'lost' : 'work', a, b]);
      if (late) from[i] = b; else { done[row(i)] = b; from[i] = null; open--; }
    }
    return lanes;
  }
  const total = (kind) => run().flat().reduce((s, [k, a, b]) => s + (k === kind ? b - a : 0), 0), last = () => Math.max(...run().flat().map((p) => p[2]));
  const svg = stage.svg(W, H, 'Five transactions as bars along time: waiting, work that counts, and work that was for nothing'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    for (let t = 0; t <= 25; t += 5) { g.add('line', { x1: X(t), x2: X(t), y1: 16, y2: Y(N) - 20, class: 'grid' }); g.add('text', { x: X(t), y: Y(N) - 3, class: 'middle' }, t ? t : '0 s'); }
    run().forEach((parts, i) => {
      g.add('text', { x: 6, y: Y(i) + 5, class: 'strong' }, i + 1);
      for (const [kind, a, b] of parts) {
        if (kind === 'wait') { g.add('line', { x1: X(a) + 2, x2: X(b) - 3, y1: Y(i), y2: Y(i), class: 'b bold dashed' }); continue; }
        g.add('rect', { x: X(a) + 1, y: Y(i) - 12, width: X(b) - X(a) - 2, height: 24, rx: 6, style: 'fill:var(--card);stroke:none' });
        g.add('rect', { x: X(a) + 1, y: Y(i) - 12, width: X(b) - X(a) - 2, height: 24, rx: 6, class: kind === 'lost' ? 'c area dashed' : 'd area bold' });
      }
    });
    g.add('circle', { cx: X(long), cy: Y(0), r: 14, class: 'e halo' });
    g.add('circle', { cx: X(long), cy: Y(0), r: 8, class: 'e grip' });
  });
  const set = (v) => { long = limit(Math.round(v), 3, 8); };
  stage.handle({ at: () => [X(long), Y(0)], way: 'sideways', to: (x) => set((x - 32) / 12.9), axes: [{ label: 'How long the first one works', min: 3, max: 8, step: 1, get: () => long, set, say: (v) => `${say(v)} seconds` }] });
  stage.numbers(() => `[b:waiting]: **${total('wait')}** s | [c:for nothing]: **${total('lost')}** s | all done at ${last()} s`);
  stage.choice({ label: 'How a clash is avoided', options: ['Lock first', 'Check at the end'], get: () => check, set: (v) => { check = v; } });
  stage.stepper({ label: 'Different rows', min: 1, max: 5, get: () => rows, set: (v) => { rows = v; } });
  const go = (...v) => () => { [long, rows, check] = v; stage.update(); }, still = () => !stage.held;
  return {
    checks: { wait: () => still() && !check && rows === 1 && long === 8, again: () => still() && check === 1 && rows === 1 && long === 8, apart: () => still() && check === 1 && long === 8 && total('lost') === 0 },
    solve: { wait: go(8, 1, 0), again: go(8, 1, 1), apart: go(8, 5, 1) },
  };
});
