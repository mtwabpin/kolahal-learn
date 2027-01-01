// A program that multiplies by adding again and again. A finger pulls the goal of its jump, and beside the lines the way of the counter through them is drawn, step by step.
visual('computers-small-jump-zero', (stage) => {
  const SEEN = 90, LINES = (goal) => ['LOAD 14', `JUMPZ ${goal}`, 'SUB 15', 'STORE 14', 'LOAD 12', 'ADD 13', 'STORE 12', 'JUMP 0', 'STOP'];
  let goal = 2, number = 6, count = 4, shown = null;
  /** Runs the program until it stops, or until everything is as it was once before: then it goes on forever. */
  function run() {
    const program = LINES(goal).map((l) => l.split(' ')), cells = { 12: 0, 13: number, 14: count, 15: 1 }, been = new Map(), path = [];
    let at = 0, a = 0;
    for (;;) {
      const now = [at, a, cells[12], cells[14]].join();
      if (been.has(now)) return { stops: false, path, from: been.get(now) };
      been.set(now, path.length);
      path.push(at);
      const [word, to] = program[at];
      at++;
      if (word === 'STOP') return { stops: true, path, result: cells[12] };
      if (word === 'LOAD') a = cells[to];
      if (word === 'ADD') a = (a + cells[to]) & 255;
      if (word === 'SUB') a = (a - cells[to]) & 255;
      if (word === 'STORE') cells[to] = a;
      if (word === 'JUMP' || (word === 'JUMPZ' && a === 0)) at = Number(to);
    }
  }
  const W = 360, H = 306, TOP = 22, TALL = 25, Y = (i) => TOP + i * TALL + TALL / 2, LEFT = 176, STEP = 1.95, X = (n) => LEFT + n * STEP, FOOT = TOP + 9 * TALL;
  const MONO = 'font-family:var(--mono);font-size:14px;stroke:none', svg = stage.svg(W, H, 'The nine lines of a program, and beside them the way of the counter from line to line');
  svg.add('text', { x: 62, y: 14 }, 'the program');
  svg.add('text', { x: LEFT, y: 14 }, 'where the counter is');
  const shapes = svg.group(), jump = svg.arrow('b bold'), top = svg.group();
  stage.drawn(() => {
    const r = run();
    shown = r;
    shapes.clear();
    top.clear();
    LINES(goal).forEach((line, i) => {
      const y = Y(i), c = i === 1 ? 'b' : i === 8 ? (r.stops ? 'd' : '') : '';
      shapes.add('rect', { x: 56, y: y - 11, width: 106, height: 22, rx: 6, class: c ? `${c} area` : 'grid', style: c ? '' : 'fill:none' });
      shapes.add('text', { x: 64, y: y + 5, class: c ? `strong ${c}` : '', style: `${MONO}${c ? '' : ';fill:var(--text)'}` }, `${i} ${line}`);
      shapes.add('path', { d: `M${LEFT} ${y}H${W - 8}`, class: 'grid' });
    });
    // The way back of JUMP 0, which stays as it is.
    shapes.add('path', { d: `M56 ${Y(7)}H10V${Y(0)}H52`, class: 'f bold', style: 'fill:none' });
    shapes.add('path', { d: `M54 ${Y(0)}l-9 -5v10Z`, class: 'f solid' });
    shapes.add('path', { d: `M56 ${Y(1)}H32V${Y(goal)}`, class: 'b bold', style: 'fill:none' });
    if (goal === 1) jump.show(false); else jump.to(32, Y(goal), 55, Y(goal), 9);
    const path = r.path.slice(0, SEEN);
    while (!r.stops && path.length < SEEN) path.push(nextOf(r, path.length));
    shapes.add('path', { d: path.map((l, n) => `${n ? 'L' : 'M'}${round(X(n), 1)} ${Y(l)}`).join(''), class: `${r.stops ? 'e' : 'c'} bold`, style: 'fill:none;stroke-linejoin:round' });
    if (r.stops) shapes.add('circle', { cx: X(path.length - 1), cy: Y(8), r: 5, class: 'd solid' });
    else shapes.add('text', { x: W - 8, y: Y(8) + 5, class: 'end c strong', style: 'paint-order:stroke;stroke:var(--card);stroke-width:5' }, 'goes on forever');
    shapes.add('text', { x: 62, y: FOOT + 24, style: 'stroke:none;fill:var(--text)' }, 'result, in cell 12');
    shapes.add('text', { x: 62, y: FOOT + 48, class: `strong ${r.stops ? 'd' : 'c'}`, style: 'font-size:22px' }, r.stops ? `${number} · ${count} = ${r.result}` : 'none');
    shapes.add('text', { x: LEFT + 14, y: FOOT + 24, style: 'stroke:none;fill:var(--text)' }, 'steps');
    shapes.add('text', { x: LEFT + 14, y: FOOT + 48, class: 'strong e', style: 'font-size:22px' }, r.stops ? r.path.length : 'without end');
    top.add('circle', { cx: 32, cy: Y(goal), r: 14, class: 'b halo' });
    top.add('circle', { cx: 32, cy: Y(goal), r: 8, class: 'b grip' });
  });
  /** A run that goes around forever: what comes after the part that is known. */
  function nextOf(r, n) { const last = r.path.length; return r.path[n < last ? n : r.from + (n - last) % (last - r.from)]; }
  const put = (v) => { goal = limit(Math.round(v), 0, 8); };
  stage.handle({ at: () => [32, Y(goal)], to: (x, y) => put((y - TOP) / TALL - 0.5), way: 'upright', axes: [{ label: 'JUMPZ goes to line', min: 0, max: 8, step: 1, get: () => goal, set: put }] });
  stage.stepper({ label: 'Number, cell 13', min: 0, max: 12, get: () => number, set: (v) => { number = v; } });
  stage.stepper({ label: 'Count, cell 14', min: 0, max: 10, get: () => count, set: (v) => { count = v; } });
  const good = () => !stage.held && shown?.stops, go = (n, c) => () => { [goal, number, count] = [8, n, c]; stage.update(); };
  return {
    checks: { stop: () => good() && count > 0, few: () => good() && number === 9 && count === 3, zero: () => good() && count === 0 && number > 0 },
    solve: { stop: go(6, 4), few: go(9, 3), zero: go(9, 0) },
  };
});
