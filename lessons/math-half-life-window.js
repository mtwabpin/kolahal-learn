// y' = k · y: a window of time is moved along a curve. The same width always changes the height by the same factor, wherever it
// starts. Tea that cools (its difference to the room halves), and yeast that grows (it doubles).
visual('math-half-life-window', (stage) => {
  const KINDS = [
    { name: 'Tea', from: 60, by: 0.5, every: 10, end: 40, least: 7, step: 0.5, base: 20, x: 'min', y: '°C', ticks: [10, 20], top: 88 },
    { name: 'Yeast', from: 50, by: 2, every: 2, end: 6, least: 1, step: 0.1, base: 0, x: 'h', y: 'cells', ticks: [1, 100], top: 440 },
  ];
  let which = 0, start = 0, wide = 7;
  const kind = () => KINDS[which];
  /** What grows or shrinks, how fast it does (k · y), and by what factor in the window. */
  const amount = (t, q = kind()) => q.from * q.by ** (t / q.every);
  const speed = (t) => amount(t) * Math.log(kind().by) / kind().every;
  const factor = () => amount(start + wide) / amount(start);

  const svg = stage.svg(360, 312, 'A curve over time, and a window with the height at its start and at its end');
  const scenes = KINDS.map((q) => {
    const g = svg.group(), plot = stage.plot({ svg: g, x: [0, q.end], y: [0, q.top], box: [38, 10, 344, 256], xStep: q.ticks[0], yStep: q.ticks[1], xName: q.x, yName: q.y });
    const band = plot.inside.add('rect', { y: plot.top, height: plot.bottom - plot.top, class: 'e area plain', style: 'fill-opacity:.12' });
    plot.curve((t) => q.base + amount(t, q), 'f bold');
    if (q.base) {
      plot.inside.add('line', { x1: plot.left, x2: plot.right, y1: plot.Y(q.base), y2: plot.Y(q.base), class: 'd bold dashed' });
      g.add('text', { x: plot.right - 2, y: plot.Y(q.base) + 18, class: 'd end' }, 'the room');
    }
    return { g, plot, band };
  });
  // The cup shows the tea at the start of the window.
  const cup = scenes[0].g.group({ transform: 'translate(272 40)' });
  cup.add('path', { d: 'M4 26h44v18a16 16 0 0 1-16 16h-12a16 16 0 0 1-16-16z', class: 'a area' });
  cup.add('path', { d: 'M48 32h5a8 8 0 0 1 0 16h-6M-2 64h56', class: 'f bold' });
  const steam = cup.add('path', { d: 'M16 18c-6-7 6-9 0-17M26 18c-6-7 6-9 0-17M36 18c-6-7 6-9 0-17', class: 'f bold' });
  const warm = cup.add('text', { x: 26, y: 83, class: 'a strong middle' });

  const ends = ['a', 'b'].map((c) => ({
    bar: svg.add('line', { class: `${c} heavy` }), slope: svg.add('line', { class: 'c bold' }),
    halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }), name: svg.add('text', { class: `${c} strong` }),
  }));
  const width = svg.add('path', { class: 'e bold' }), words = svg.add('text', { y: 306, class: 'e strong middle' });
  const at = (i) => { const { plot } = scenes[which], t = start + i * wide; return [plot.X(t), plot.Y(kind().base + amount(t))]; };

  stage.drawn(() => {
    const q = kind(), { plot, band } = scenes[which];
    scenes.forEach((s, i) => svg.show(s.g, i === which));
    svg.set(band, { x: plot.X(start), width: plot.X(start + wide) - plot.X(start) });
    ends.forEach((e, i) => {
      const [x, y] = at(i), m = speed(start + i * wide) * (plot.Y(0) - plot.Y(1)) / (plot.X(1) - plot.X(0)), k = 30 / Math.hypot(1, m);
      svg.set(e.bar, { x1: x, x2: x, y1: plot.Y(q.base), y2: y });
      svg.set(e.slope, { x1: x - k, x2: x + k, y1: y + m * k, y2: y - m * k });
      for (const c of [e.halo, e.grip]) svg.set(c, { cx: x, cy: y });
      // On the side of the curve where nothing else is.
      const edge = x > 325; // no room at the right of it
      svg.set(e.name, { x: x + (edge ? (which ? -34 : -5) : which ? 16 : 26), y: y + (edge ? (which ? 5 : -20) : which ? 18 : -2) }, 'AB'[i]);
    });
    const [x1, x2] = [at(0)[0], at(1)[0]];
    svg.set(width, { d: `M${x1} 279v8M${x1} 283H${x2}M${x2} 279v8` });
    svg.set(words, { x: limit((x1 + x2) / 2, 80, 280) }, `${say(wide)} ${q.x}: ${exact(factor()) ? '' : '≈ '}× ${say(factor())}`);
    svg.set(steam, { 'stroke-opacity': 0.1 + amount(start) / 70 });
    svg.set(warm, {}, `${say(q.base + amount(start), 0)} °C`);
  });
  const near = (n, digits) => `${exact(n, digits) ? '' : '≈ '}${say(n, digits)}`;
  const about = (i) => {
    const t = start + i * wide, v = Math.abs(speed(t)), name = `[${'ab'[i]}:${'AB'[i]}]`;
    return which ? `${name} ${near(amount(t), 0)} cells, [c:grows by ${near(v, 1)} an hour]` : `${name} ${near(amount(t), 1)} °C above, [c:falls ${near(v, 1)} °C/min]`;
  };
  stage.numbers(() => `${about(0)} | ${about(1)}`);
  const move = (t) => { start = limit(snap(t, kind().step), 0, kind().end - wide); };
  const widen = (w) => { wide = limit(snap(w, kind().step), kind().least, kind().end - start); };
  const time = (px) => scenes[which].plot.xAt(px);
  stage.handle({ at: () => at(0), to: (px) => move(time(px)), way: 'sideways', axes: [{ label: 'Where the window starts, in percent of the time shown', min: 0, max: 100, step: 1, get: () => start / kind().end * 100, set: (v) => move(v * kind().end / 100), say: () => `${say(start)} ${kind().x}` }] });
  stage.handle({ at: () => at(1), to: (px) => widen(time(px) - start), way: 'sideways', axes: [{ label: 'How wide the window is, in percent of the time shown', min: 0, max: 100, step: 1, get: () => wide / kind().end * 100, set: (v) => widen(v * kind().end / 100), say: () => `${say(wide)} ${kind().x}` }] });
  const choose = (i) => { if (i === which) return; which = i; start = 0; wide = i ? 3 : 7; };
  stage.choice({ label: 'What changes', options: KINDS.map((q) => q.name), get: () => which, set: choose });
  const go = (i, s, w) => () => { choose(i); [start, wide] = [s, w]; stage.update(); };
  const is2 = (i, f) => which === i && Math.abs(factor() / f - 1) < 0.02;
  return {
    checks: { half: () => is2(0, 0.5), later: () => is2(0, 0.5) && start >= 15, double: () => is2(1, 2) },
    solve: { half: go(0, 0, 10), later: go(0, 20, 10), double: go(1, 0, 2) },
  };
});
