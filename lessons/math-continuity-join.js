// A path in two pieces, with one point at the place where they should meet. The right piece and the point are pulled up and down.
// A level line lies across: a path that joins can't get past it without crossing, one with a jump can.
visual('math-continuity-join', (stage) => {
  const AT = 2, END = 4, MEET = 2.5, LEVEL = 3, GRAB = 3.3, LOW = 0.3, HIGH = 4.4, TOP = 5.6;
  const left = (x) => 0.7 + 0.45 * x * x, rise = (x) => { const t = (x - AT) / (END - AT); return 1.4 * t * t * (3 - 2 * t); };
  let start = 0.8, dot = 4.6; // the height where the right piece starts, and that of the point
  const right = (x) => start + rise(x);
  const meets = () => start === MEET, whole = () => meets() && dot === MEET;
  /** Where the path is at the level of the line: a list of x. The left piece stays below it. */
  const crossings = () => {
    const list = dot === LEVEL ? [AT] : [];
    if (start < LEVEL && right(END) > LEVEL) {
      let [a, b] = [AT, END];
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (right(m) < LEVEL) a = m; else b = m; }
      list.push(a);
    }
    return list;
  };

  const svg = stage.svg(360, 290, 'A curve in two pieces with one point between them, and a level line across at the height 3');
  const plot = stage.plot({ svg, x: [0, END], y: [0, TOP], box: [30, 10, 346, 264], xStep: 1, yStep: 1 });
  plot.points([[0, LEVEL], [END, LEVEL]], 'b bold');
  svg.add('text', { x: 40, y: plot.Y(LEVEL) - 8, class: 'b strong' }, 'height 3');
  plot.curve(left, 'e heavy', 0, AT);
  const piece = plot.curve(right, 'a heavy', AT, END), over = svg.group();
  const open = (y, color) => over.add('circle', { cx: plot.X(AT), cy: plot.Y(y), r: 6, class: `${color} bold`, style: 'fill:var(--card)' });

  function draw() {
    piece.redo(right, AT, END);
    over.clear();
    open(MEET, 'e');
    if (!meets()) open(start, 'a');
    for (const x of crossings()) over.add('circle', { cx: plot.X(x), cy: plot.Y(LEVEL), r: 10, class: 'b bold' });
    const gx = plot.X(GRAB), gy = plot.Y(right(GRAB)), dx = plot.X(AT), dy = plot.Y(dot);
    over.add('circle', { cx: gx, cy: gy, r: 14, class: 'a halo' });
    over.add('circle', { cx: gx, cy: gy, r: 8, class: 'a grip' });
    over.add('circle', { cx: dx, cy: dy, r: 14, class: 'd halo' });
    over.add('circle', { cx: dx, cy: dy, r: 7, class: 'd grip' });
    // Beside the point, or below or above it where the right piece would run through the name.
    const by = dot - start, close = by > -0.3 && by < 0.9;
    over.add('text', { x: dx + (close ? 12 : 19), y: dy + (!close ? 5 : by > 0.3 ? -14 : 27), class: 'd strong' }, 'f(2)');
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Left] → 2.5 | [a:Right] → ${say(start, 1)} | [d:f(2)] = ${say(dot, 1)} | ${whole() ? '**joined**' : meets() ? 'a hole' : 'a jump'}`);
  // Both go in steps of 0.1, so that they can meet exactly, and hold on a little there.
  const step = (v, most) => (Math.abs(v - MEET) < 0.12 ? MEET : limit(snap(v, 0.1), LOW, most));
  const setStart = (v) => { start = step(v, HIGH - 0.3); }, setDot = (v) => { dot = step(v, 5.2); };
  stage.handle({
    at: () => [plot.X(GRAB), plot.Y(right(GRAB))], way: 'upright', to: (x, y) => setStart(plot.yAt(y) - rise(GRAB)),
    axes: [{ label: 'Where the right piece starts', min: LOW, max: HIGH - 0.3, step: 0.1, get: () => start, set: setStart }],
  });
  stage.handle({
    at: () => [plot.X(AT), plot.Y(dot)], way: 'upright', to: (x, y) => setDot(plot.yAt(y)),
    axes: [{ label: 'The value at 2', min: LOW, max: 5.2, step: 0.1, get: () => dot, set: setDot }],
  });
  const go = (s, d) => () => { [start, dot] = [s, d]; stage.update(); };
  return {
    checks: { meet: meets, whole, past: () => right(END) > LEVEL && !crossings().length },
    solve: { meet: go(MEET, 4.6), whole: go(MEET, MEET), past: go(3.6, MEET) },
  };
});
