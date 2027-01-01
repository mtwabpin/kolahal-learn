// How large games are: a scale on which each step is ten times as much. Speed, time and the number of computers are three bars, one on top of the other, and together they reach for a game.
visual('math-wins-ladder', (stage) => {
  const W = 360, H = 328, YEAR = 31557600, SPEED = 9;
  const TIMES = [['1 second', 1], ['1 minute', 60], ['1 hour', 3600], ['1 day', 86400], ['1 month', YEAR / 12], ['1 year', YEAR], ['10 years', 10 * YEAR], ['100 years', 100 * YEAR], ['1000 years', 1000 * YEAR], ['100\u00a0000 years', 1e5 * YEAR], ['10 million years', 1e7 * YEAR], ['1 billion years', 1e9 * YEAR], ['age of the Universe', 13.8e9 * YEAR]];
  const COUNT = ['1', '10', '100', '1000', '10\u00a0000', '100\u00a0000', '1 million', '10 million', '100 million', '1 billion'];
  const GAMES = [['tic-tac-toe', 5478, '5478'], ['connect four', 4531985219092, '4.5 · 10¹²'], ['checkers', 5e20, '5 · 10²⁰'], ['chess', 4.8e44, '4.8 · 10⁴⁴']];
  const long = TIMES.map(([, s]) => Math.log10(s)), size = GAMES.map(([, n]) => Math.log10(n));
  let time = 0, many = 0;
  const reach = () => SPEED + long[time] + many, Y = (v) => 312 - v * 6.5;
  const svg = stage.svg(W, H, 'A scale on which each step is ten times as much. Three bars stand on each other like stairs, and four games are marked beside it');
  for (let v = 0; v <= 46; v++) svg.add('line', { x1: 8, x2: v % 5 ? 13 : 20, y1: Y(v), y2: Y(v), class: 'axis' });
  svg.add('line', { x1: 8, x2: 8, y1: Y(0), y2: Y(46), class: 'axis' });
  for (const [v, t] of [[0, '1'], [10, '10¹⁰'], [20, '10²⁰'], [30, '10³⁰'], [40, '10⁴⁰']]) svg.add('text', { x: 24, y: Y(v) + 4 }, t);
  const COL = [84, 146, 208], bars = ['f', 'b', 'e'].map((c, i) => svg.add('rect', { x: COL[i] - 18, width: 36, rx: 5, class: `${c} area` }));
  const steps = [0, 1].map(() => svg.add('path', { class: 'f dashed' }));
  ['speed', 'time', 'computers'].forEach((t, i) => svg.add('text', { x: COL[i], y: 326, class: 'middle' }, t));
  const line = svg.add('line', { x2: 352, class: 'd bold' });
  const marks = GAMES.map(([name, , t], i) => {
    const y = Y(size[i]), style = 'paint-order:stroke;stroke:var(--card);stroke-width:5;stroke-linejoin:round'; // the line runs behind the words
    return [svg.add('circle', { cx: 340, cy: y, r: 6 }), svg.add('text', { x: 328, y: y - 2, class: 'end', style }, name), svg.add('text', { x: 328, y: y + 13, class: 'end', style }, t)];
  });
  const knobs = [1, 2].map((i) => [svg.add('circle', { r: 14, class: 'halo ' + 'fbe'[i] }), svg.add('circle', { r: 8, class: 'grip ' + 'fbe'[i] })]);
  const top = (i) => [SPEED, SPEED + long[time], reach()][i];
  stage.drawn(() => {
    bars.forEach((b, i) => { const low = i ? top(i - 1) : 0; svg.set(b, { y: Y(top(i)), height: Math.max(1, Y(low) - Y(top(i))) }); });
    steps.forEach((s, i) => svg.set(s, { d: `M${COL[i] + 18} ${Y(top(i))}H${COL[i + 1] - 18}` }));
    svg.set(line, { x1: COL[2] + 18, y1: Y(reach()), y2: Y(reach()) });
    marks.forEach(([dot, name, t], i) => { const on = reach() >= size[i]; svg.set(dot, { class: on ? 'd solid plain' : 'f' }); svg.set(name, { class: `end strong ${on ? 'd' : ''}` }); });
    knobs.forEach((k, i) => k.forEach((e) => svg.set(e, { cx: COL[i + 1], cy: Y(top(i + 1)) })));
  });
  const close = (v) => long.reduce((best, l, i) => (Math.abs(l - v) < Math.abs(long[best] - v) ? i : best), 0), up = (y) => (312 - y) / 6.5;
  stage.handle({ at: () => [COL[1], Y(top(1))], way: 'upright', to: (x, y) => { time = close(up(y) - SPEED); },
    axes: [{ label: 'Time', min: 0, max: TIMES.length - 1, step: 1, get: () => time, set: (v) => { time = Math.round(v); }, say: (v) => TIMES[Math.round(v)][0] }] });
  stage.handle({ at: () => [COL[2], Y(top(2))], way: 'upright', to: (x, y) => { many = limit(Math.round(up(y) - top(1)), 0, 9); },
    axes: [{ label: 'Computers', min: 0, max: 9, step: 1, get: () => many, set: (v) => { many = Math.round(v); }, say: (v) => COUNT[Math.round(v)] }] });
  stage.numbers(() => `[b:${TIMES[time][0]}] | [e:${COUNT[many]} ${many ? 'computers' : 'computer'}]`);
  const go = (t, m) => () => { [time, many] = [t, m]; stage.update(); };
  return {
    checks: { four: () => !stage.held && reach() >= size[1], checkers: () => !stage.held && reach() >= size[2] && time <= 7, chess: () => !stage.held && time === TIMES.length - 1 && many === 9 },
    solve: { four: go(3, 0), checkers: go(7, 3), chess: go(TIMES.length - 1, 9) },
  };
});
