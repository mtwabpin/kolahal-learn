// A range of cells, pulled at two corners. The sum, the mean and a question under it follow at once.
visual('programming-sheet-range', (stage) => {
  const W = 360, TOP = 22, ROW = 25, X = [28, 84, 172], BAR = 192, UNIT = 3.9, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const minutes = [20, 30, null, 10, 40, 5, 15]; // null is an empty cell
  let from = 2, to = 5;
  const numbers = () => minutes.slice(from - 2, to - 1).filter((m) => m !== null);
  const sum = () => numbers().reduce((s, m) => s + m, 0), mean = () => (numbers().length ? sum() / numbers().length : null), reached = () => sum() >= 120;
  const top = (r) => TOP + (r - 1) * ROW;

  const svg = stage.svg(W, 316, 'Minutes of reading for the seven days of a week, a frame around some of them, and three formulas below');
  ['A', 'B'].forEach((n, i) => svg.add('text', { x: (X[i] + X[i + 1]) / 2, y: TOP - 7, class: 'f middle' }, n));
  const text = (x, y, words, c = '', more = '') => svg.add('text', { x, y, class: c, style: `stroke:none;fill:var(--text);${more}` }, words);
  const mono = 'font-family:var(--mono);font-variant-ligatures:none;fill:var(--muted)';
  const wash = svg.add('rect', { x: X[1], width: X[2] - X[1], class: 'a area plain' });
  for (let r = 1; r <= 11; r++) {
    svg.add('text', { x: 14, y: top(r) + 17, class: 'f middle' }, r);
    for (const i of [0, 1]) svg.add('rect', { x: X[i], y: top(r), width: X[i + 1] - X[i], height: ROW, class: 'grid' });
  }
  ['day', 'minutes'].forEach((t, i) => text(i ? 128 : X[0] + 8, top(1) + 17, t, i ? 'middle' : '', 'font-weight:600;fill:var(--muted)'));
  const rows = minutes.map((_, i) => {
    const r = i + 2;
    text(X[0] + 8, top(r) + 17, DAYS[i]);
    return { bar: svg.add('rect', { x: BAR, y: top(r) + 5, height: ROW - 10, rx: 4 }), none: svg.add('line', { x1: BAR, x2: BAR, y1: top(r) + 5, y2: top(r) + ROW - 5, class: 'a bold' }), text: text(128, top(r) + 17, '', 'middle') };
  });
  const results = ['sum', 'mean', 'goal'].map((t, i) => {
    text(X[0] + 8, top(9 + i) + 17, t, '', 'font-weight:600;fill:var(--muted)');
    return [text(128, top(9 + i) + 17, '', 'middle', 'font-weight:700'), text(196, top(9 + i) + 17, '', '', mono)];
  });
  const line = svg.add('line', { class: 'd bold' }), flag = svg.add('text', { class: 'd middle', style: 'stroke-width:5px' }, 'mean');
  const frame = svg.add('rect', { x: X[1], width: X[2] - X[1], rx: 3, class: 'a bold', style: 'stroke-width:3' });
  const ends = [X[1], X[2]].map((cx) => [svg.add('circle', { cx, r: 14, class: 'a halo' }), svg.add('circle', { cx, r: 8, class: 'a grip' })]);
  stage.drawn(() => {
    for (const e of [wash, frame]) svg.set(e, { y: top(from), height: (to - from + 1) * ROW });
    rows.forEach((e, i) => {
      const m = minutes[i], on = i + 2 >= from && i + 2 <= to;
      svg.set(e.bar, { width: (m ?? 0) * UNIT, class: on ? 'a area' : 'grid' });
      svg.show(e.bar, m > 0); svg.show(e.none, m === 0 && on);
      svg.set(e.text, {}, m ?? '');
    });
    const at = mean();
    svg.show(line, at !== null); svg.show(flag, at !== null);
    svg.set(line, { x1: BAR + at * UNIT, x2: BAR + at * UNIT, y1: top(from), y2: top(to + 1) });
    svg.set(flag, { x: Math.min(BAR + at * UNIT, 340), y: top(from) - 5 });
    svg.set(results[0][0], {}, sum()); svg.set(results[0][1], {}, `=SUM(B${from}:B${to})`);
    svg.set(results[1][0], {}, at === null ? '#DIV/0!' : say(at, 1)); svg.set(results[1][1], {}, `=AVERAGE(B${from}:B${to})`);
    svg.set(results[2][0], {}, reached() ? 'yes' : 'no'); svg.set(results[2][1], {}, '=IF(B9>=120,"yes","no")');
    [top(from), top(to + 1)].forEach((cy, i) => ends[i].forEach((e) => svg.set(e, { cy })));
  });
  const start = (v) => { from = limit(Math.round(v), 2, to); }, stop = (v) => { to = limit(Math.round(v), from, 8); };
  stage.handle({ at: () => [X[1], top(from)], way: 'upright', to: (_, y) => start((y - TOP) / ROW + 1), axes: [{ label: 'First row of the range', min: 2, max: 8, step: 1, get: () => from, set: start }] });
  stage.handle({ at: () => [X[2], top(to + 1)], way: 'upright', to: (_, y) => stop((y - TOP) / ROW), axes: [{ label: 'Last row of the range', min: 2, max: 8, step: 1, get: () => to, set: stop }] });
  stage.choice({ label: 'Wednesday, in B4', options: ['Wed: empty', 'Wed: 0'], get: () => (minutes[2] === null ? 0 : 1), set: (i) => { minutes[2] = i ? 0 : null; } });
  const at = (a, b) => !stage.held && from === a && to === b, set = (a, b, w) => () => { [from, to, minutes[2]] = [a, b, w]; stage.update(); };
  return {
    checks: { week: () => at(2, 8) && minutes[2] === null, zero: () => at(2, 8) && minutes[2] === 0, weekend: () => at(7, 8) },
    solve: { week: set(2, 8, null), zero: set(2, 8, 0), weekend: () => { from = 7; to = 8; stage.update(); } },
  };
});
