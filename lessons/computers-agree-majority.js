// Machines that each have one vote, pulled up to one plan or down to the other. In the middle are those that haven't answered. When is it decided?
visual('computers-agree-majority', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', Y = { 1: 78, 0: 160, '-1': 238 }, MOST = 6;
  let n = 5;
  const vote = [1, 0, 0, 0, -1, 0], X = (i) => 180 + (i - (n - 1) / 2) * 59; // 1: for A, -1: for B, 0: no answer yet
  let drag = null;
  const count = (v) => vote.slice(0, n).filter((w) => w === v).length, need = () => Math.floor(n / 2) + 1;
  const winner = () => (count(1) >= need() ? 1 : count(-1) >= need() ? -1 : 0);
  /** Whether a plan could still get enough, if all who are silent were for it. */
  const open = () => !winner() && [1, -1].some((v) => count(v) + count(0) >= need());
  const svg = stage.svg(360, 306, 'Machines in a row. Each can be pulled up to plan A or down to plan B'), g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    if (drag && !stage.held) { vote[drag.i] = drag.y < 119 ? 1 : drag.y > 199 ? -1 : 0; drag = null; }
    g.clear();
    for (const [v, name, c, y, line] of [[1, 'Plan A: Tuesday', 'a', 44, 22], [-1, 'Plan B: Friday', 'b', 204, 292]]) {
      const k = count(v), won = winner() === v;
      g.add('rect', { x: 2, y, width: 356, height: 68, rx: 16, class: `${c} area ${won ? 'heavy' : 'plain'}`, style: won ? null : 'fill-opacity:.13' });
      text(6, line, name, `${c} strong`);
      // One box for each vote there can be, and a mark behind those that it takes.
      const left = 354 - n * 16;
      for (let i = 0; i < n; i++) g.add('rect', { x: left + i * 16 + 2, y: line - 12, width: 12, height: 14, rx: 3, class: `${c} ${i < k ? 'solid' : ''}` });
      const m = left + (n / 2) * 16;
      g.add('line', { x1: m, x2: m, y1: line - 18, y2: line + 8, class: 'd bold' });
      text(left - 10, line, won ? 'decided' : `${k} of ${n}`, `end ${won ? 'd strong' : ''}`, won ? null : INK);
    }
    if (!drag) text(180, 131, 'No answer yet', 'middle'); // a machine on its way would cover it
    for (let i = 0; i < n; i++) {
      const y = drag?.i === i ? drag.y : Y[vote[i]], v = drag?.i === i ? 0 : vote[i], c = v > 0 ? 'a' : v < 0 ? 'b' : 'f';
      g.add('circle', { cx: X(i), cy: y, r: 21, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: X(i), cy: y, r: 21, class: `${c} area bold` });
      text(X(i), y + 5, i + 1, `${c} middle strong`);
    }
  });
  const hold = Array.from({ length: MOST }, (_, i) => stage.handle({
    at: () => [X(i), drag?.i === i ? drag.y : Y[vote[i]]], way: 'upright', to: (x, y) => { drag = { i, y: limit(y, Y[1], Y[-1]) }; },
    axes: [{ label: `Vote of machine ${i + 1}`, min: -1, max: 1, step: 1, get: () => vote[i], set: (v) => { vote[i] = Math.round(v); }, say: (v) => (v > 0 ? 'plan A' : v < 0 ? 'plan B' : 'no answer yet') }],
  }));
  const shown = () => hold.forEach((h, i) => h.show(i < n));
  stage.again.push(shown);
  shown();
  stage.numbers(() => (winner() ? `Decided: **plan ${winner() > 0 ? 'A' : 'B'}**` : open() ? 'Still **open**' : '**Split**: neither can win any more'));
  stage.stepper({ label: 'Machines', min: 3, max: MOST, get: () => n, set: (v) => { n = v; } });
  const go = (m, ...v) => () => { n = m; v.forEach((w, i) => { vote[i] = w; }); stage.update(); };
  return {
    checks: {
      ahead: () => !stage.held && count(1) > count(-1) && !winner(),
      few: () => !stage.held && winner() === 1 && count(1) === need(),
      half: () => !stage.held && n === 6 && !count(0) && count(1) === 3,
      silent: () => !stage.held && n === 6 && winner() === 1 && count(0) === 2,
    },
    solve: { ahead: go(5, 1, 1, 0, 0, -1), few: go(5, 1, 1, 1, 0, -1), half: go(6, 1, 1, 1, -1, -1, -1), silent: go(6, 1, 1, 1, 1, 0, 0) },
  };
});
