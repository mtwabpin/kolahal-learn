// Plus and minus chips in a tray. Pairs worth 0 come in from the left, and chips are pulled out on the right, so what isn't there can be taken away.
visual('math-below-zero-chips', (stage) => {
  const START = 2, WALL = 190, STEP = 25, R = 11, PLUS = 76, MINUS = 142, PAIRS = 4, OUT = 5;
  let pairs = 0, plus = 0, minus = 0; // pairs brought in, and the chips taken away of each kind
  const value = () => START - plus + minus;
  const setPairs = (v) => { pairs = limit(Math.round(v), Math.max(minus, plus - START), PAIRS); };
  const setPlus = (v) => { plus = limit(Math.round(v), 0, Math.min(START + pairs, OUT)); };
  const setMinus = (v) => { minus = limit(Math.round(v), 0, pairs); };
  // Places are counted from the wall: first the pairs, then the two chips of the start.
  const inside = (i) => WALL - 14 - i * STEP, outside = (i, out) => WALL - 10 + (out - i) * STEP, edge = () => WALL - 2 - (START + pairs) * STEP, pull = (out) => WALL + 20 + out * STEP;

  const svg = stage.svg(360, 192, 'A tray with two plus chips. Pairs of a plus and a minus chip can be brought in on the left, and chips taken out on the right');
  svg.add('text', { x: WALL - 4, y: 30, class: 'end' }, 'in the tray');
  svg.add('text', { x: WALL + 24, y: 30 }, 'taken away');
  const tray = svg.add('rect', { y: 46, height: 126, rx: 10, class: 'area', style: 'fill-opacity:.12' }), all = svg.group();
  const chip = (x, y, up) => {
    all.add('circle', { cx: x, cy: y, r: R, class: `${up ? 'a' : 'c'} solid plain` });
    all.add('path', { d: `M${x - 5} ${y}h10${up ? `M${x} ${y - 5}v10` : ''}`, style: 'stroke:var(--card);stroke-width:2.5' });
  };
  const row = (y, up, count, out) => {
    all.add('line', { x1: WALL + 4, x2: pull(out), y1: y, y2: y, class: `${up ? 'a' : 'c'}`, style: 'stroke-opacity:.5' });
    for (let i = 0; i < count; i++) {
      if (i < out) all.add('circle', { cx: inside(i), cy: y, r: R - 1, class: 'f dashed' });
      chip(i < out ? outside(i, out) : inside(i), y, up);
    }
    all.add('circle', { cx: pull(out), cy: y, r: 14, class: `${up ? 'a' : 'c'} halo` });
    all.add('circle', { cx: pull(out), cy: y, r: 8, class: `${up ? 'a' : 'c'} grip` });
  };
  stage.drawn(() => {
    all.clear();
    svg.set(tray, { x: edge(), width: WALL - edge() });
    for (let i = 0; i < pairs; i++) all.add('line', { x1: inside(i), x2: inside(i), y1: PLUS + R, y2: MINUS - R, class: 'f bold', style: 'stroke-opacity:.6' });
    row(PLUS, true, START + pairs, plus);
    row(MINUS, false, pairs, minus);
    all.add('circle', { cx: edge(), cy: (PLUS + MINUS) / 2, r: 14, class: 'e halo' });
    all.add('circle', { cx: edge(), cy: (PLUS + MINUS) / 2, r: 8, class: 'e grip' });
  });
  stage.numbers(() => `${plus + minus ? START : 'Value'}${plus ? ` − [a:${plus}]` : ''}${minus ? ` − [c:(−${minus})]` : ''}${plus + minus ? ' =' : ''} **${say(value())}** | ${pairs === 1 ? '1 pair' : `${pairs} pairs`} added, worth 0`);
  stage.handle({ at: () => [edge(), (PLUS + MINUS) / 2], to: (x) => setPairs((WALL - 2 - x) / STEP - START), way: 'sideways',
    axes: [{ label: 'Pairs of a plus and a minus chip', min: 0, max: PAIRS, step: 1, get: () => pairs, set: setPairs }] });
  stage.handle({ at: () => [pull(minus), MINUS], to: (x) => setMinus((x - pull(0)) / STEP), way: 'sideways',
    axes: [{ label: 'Minus chips taken away', min: 0, max: PAIRS, step: 1, get: () => minus, set: setMinus }] });
  stage.handle({ at: () => [pull(plus), PLUS], to: (x) => setPlus((x - pull(0)) / STEP), way: 'sideways',
    axes: [{ label: 'Plus chips taken away', min: 0, max: OUT, step: 1, get: () => plus, set: setPlus }] });
  const set = (k, m, n) => () => { [pairs, minus, plus] = [k, m, n]; stage.update(); };
  return {
    checks: { pairs: () => !stage.held && pairs === 3, minus: () => !stage.held && minus === 3 && plus === 0, plus: () => !stage.held && plus === 5 && minus === 0 },
    solve: { pairs: set(3, 0, 0), minus: set(3, 3, 0), plus: set(3, 0, 5) },
  };
});
