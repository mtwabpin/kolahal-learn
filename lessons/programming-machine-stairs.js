// Brackets as stairs: one that opens goes a step up, one that closes a step down. A machine has a circle for each height, and no more than that: higher stairs hit its ceiling.
visual('programming-machine-stairs', (stage) => {
  const W = 360, H = 318, X0 = 62, STEP = 16, FLOOR = 250, UP = 25, MOST = 8, LX = 24, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-weight:600';
  let open = 2, close = 0, circles = 5;
  const top = () => circles - 1, X = (i) => X0 + i * STEP, Y = (h) => FLOOR - h * UP;
  /** The heights after each bracket, as they really are and as the machine has them. They stop where a bracket closes that none has opened. */
  function walk() {
    const real = [0], seen = [0];
    for (let i = 0; i < open + close; i++) {
      const d = i < open ? 1 : -1;
      if (real.at(-1) !== null) real.push(real.at(-1) + d < 0 ? null : real.at(-1) + d);
      if (seen.at(-1) !== null) seen.push(seen.at(-1) + d < 0 ? null : Math.min(seen.at(-1) + d, top()));
    }
    return { real, seen };
  }
  const fits = () => { const { seen } = walk(); return seen.at(-1) === 0; }, good = () => open === close;
  const svg = stage.svg(W, H, 'A ladder of circles on the left, and beside it the brackets of a text as stairs that go up and down');
  const g = svg.group();
  const line = (list, dy) => list.map((h, i) => (h === null ? '' : `${i ? 'L' : 'M'}${X(i)} ${Y(h) + dy}`)).join('');
  function draw() {
    g.clear();
    const { real, seen } = walk(), now = seen.at(-1), high = Y(top());
    g.add('rect', { x: X0 - 6, y: high, width: W - X0, height: FLOOR - high, rx: 4, class: 'a area plain', style: 'fill-opacity:.12' });
    for (let h = 0; h <= MOST; h++) g.add('line', { x1: X0 - 6, x2: W - 6, y1: Y(h), y2: Y(h), class: 'grid' });
    g.add('line', { x1: X0 - 6, x2: W - 6, y1: high, y2: high, class: 'a bold dashed' });
    for (let h = 0; h < circles; h++) {
      g.add('circle', { cx: LX, cy: Y(h), r: 10, class: h ? 'f' : 'd bold', style: 'fill:var(--card)' });
      if (!h) g.add('circle', { cx: LX, cy: Y(h), r: 7.5, class: 'd' });
      if (h === now) g.add('circle', { cx: LX, cy: Y(h), r: 5, class: 'a solid' });
      if (h) g.add('path', { d: `M${LX - 3} ${Y(h - 1) - 11}V${Y(h) + 11}M${LX + 3} ${Y(h - 1) - 11}V${Y(h) + 11}`, class: 'f' });
    }
    g.add('path', { d: `M${LX - 7} ${high - 8}C${LX - 18} ${high - 28} ${LX + 18} ${high - 28} ${LX + 7} ${high - 8}`, class: 'f' }); // the last circle keeps every bracket more that opens
    g.add('path', { d: `M${LX + 5} ${high - 6}l-1 -11l9 5Z`, class: 'f solid' });
    g.add('path', { d: line(real, 0), class: 'b bold dashed' });
    g.add('path', { d: line(seen, 0), class: 'a heavy' });
    const stop = seen.indexOf(null); // the bracket for which the machine has no arrow
    if (stop > 0) g.add('path', { d: `M${X(stop) - 11} ${FLOOR - 6}l12 12m0 -12l-12 12`, class: 'c bold' });
    for (let i = 0; i < open + close; i++) g.add('text', { x: X(i) + STEP / 2, y: 294, class: 'middle', style: `${MONO};font-size:17px` }, i < open ? '(' : ')');
    for (const [[x, y], c] of [[peak(), 'b'], [tail(), 'e']]) { g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    g.add('text', { x: W - 6, y: 16, class: 'b end' }, 'brackets still open');
    g.add('text', { x: W - 6, y: 33, class: 'a end' }, 'as the machine has it');
  }
  const peak = () => [X(open), Y(open) - 2], tail = () => [X(open + close) + 14, 289];
  stage.drawn(draw);
  stage.handle({
    at: peak, to: (x, y) => { open = limit(Math.round(((x - X0) / STEP + (FLOOR - y) / UP) / 2), 1, MOST); },
    axes: [{ label: 'Brackets that open', min: 1, max: MOST, step: 1, get: () => open, set: (v) => { open = Math.round(v); } }],
  });
  stage.handle({
    at: tail, way: 'sideways', to: (x) => { close = limit(Math.round((x - 14 - X(open)) / STEP), 0, MOST); },
    axes: [{ label: 'Brackets that close', min: 0, max: MOST, step: 1, get: () => close, set: (v) => { close = Math.round(v); } }],
  });
  stage.numbers(() => `The machine: ${fits() ? '**it fits**' : '**it doesn\'t fit**'} | in truth: ${good() ? '**it fits**' : '**it doesn\'t fit**'}${fits() === good() ? '' : ' | [c:a mistake]'}`);
  stage.stepper({ label: 'Circles', min: 3, max: 8, get: () => circles, set: (v) => { circles = v; } });
  const put = (o, c, n = circles) => () => { [open, close, circles] = [o, c, n]; stage.update(); };
  return {
    checks: { three: () => !stage.held && open === 3 && fits() && good(), fooled: () => !stage.held && fits() && !good(), again: () => !stage.held && circles === 7 && fits() && !good() },
    solve: { three: put(3, 3), fooled: put(6, 4, 5), again: put(8, 6, 7) },
  };
});
