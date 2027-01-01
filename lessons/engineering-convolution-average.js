// A moving average: a signal with a step, a hum of 50 Hz and some noise, and a window whose average is written at its middle. 500 readings a second.
visual('engineering-convolution-average', (stage) => {
  const N = 120, MS = 2, WAVE = 10, HUM = 1.1;
  let wide = 1, mid = 40; // in readings

  // ---- The numbers ----
  // Noise from a fixed start, so that the picture is the same each time. The sum of four even draws is close to a bell.
  let seed = 7;
  const draw1 = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  const signal = Array.from({ length: N }, (_, n) => (n < 60 ? 2 : 6) + HUM * Math.sin(2 * Math.PI * n / WAVE) + 0.3 * (draw1() + draw1() + draw1() + draw1()) * Math.sqrt(3));
  /** The average of [wide] readings from number [from] on. */
  const mean = (from) => { let s = 0; for (let n = from; n < from + wide; n++) s += signal[n]; return s / wide; };
  const left = () => Math.abs(Math.sin(Math.PI * wide / WAVE) / (wide * Math.sin(Math.PI / WAVE)));
  const start = () => limit(Math.round(mid - (wide - 1) / 2), 0, N - wide), center = () => start() + (wide - 1) / 2;

  const svg = stage.svg(360, 310, 'A shaking signal with a step, a window over it, and the smoother curve of averages');
  const plot = stage.plot({ svg, x: [0, N - 1], y: [-0.2, 8.6], box: [14, 30, 350, 254], xStep: 25, yStep: 2, numbers: false });
  for (const v of [0, 50, 100, 150, 200]) svg.add('text', { x: plot.X(v / MS), y: 272, class: 'middle' }, v === 200 ? '200 ms' : v);
  const pane = svg.add('rect', { y: 30, height: 224, class: 'b area' });
  plot.points(signal.map((v, n) => [n, v]), 'a');
  const smooth = plot.points([[0, 0]], 'e heavy'), dot = svg.add('circle', { r: 6, class: 'e dot' });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]), rail = svg.add('path', { class: 'b bold' });
  const edges = () => [plot.X(start() - 0.5), plot.X(start() + wide - 0.5)], at = (i) => (i ? [edges()[1], 18] : [plot.X(center()), 292]);

  stage.drawn(() => {
    const [x0, x1] = edges(), list = [];
    for (let n = 0; n + wide <= N; n++) list.push([n + (wide - 1) / 2, mean(n)]);
    smooth.redo(list);
    svg.set(pane, { x: x0, width: x1 - x0 });
    svg.set(rail, { d: `M${x0} 18H${x1}M${x0} 12v12` });
    svg.set(dot, { cx: plot.X(center()), cy: plot.Y(mean(start())) });
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: at(i)[0], cy: at(i)[1] }); });
  });
  stage.numbers(() => `[b:Window] = ${wide * MS} ms, ${wide} ${wide > 1 ? 'readings' : 'reading'} | [a:hum] left: ${left() < 1e-9 || wide === 1 ? '' : '≈ '}${say(left() * 100, 0)}%`);
  const move = (v) => { mid = limit(v, (wide - 1) / 2, N - 1 - (wide - 1) / 2); }, widen = (v) => { wide = limit(Math.round(v), 1, 32); };
  stage.handle({ at: () => at(0), way: 'sideways', to: (x) => move(plot.xAt(x)), axes: [{ label: 'Where the window is', min: 0, max: N - 1, step: 1, get: () => mid, set: move, say: (v) => `${say(v * MS)} ms` }] });
  // The left edge stays where it is while the right one is pulled.
  const pull = (v) => { const from = start(); widen(v); mid = from + (wide - 1) / 2; };
  stage.handle({ at: () => at(1), way: 'sideways', to: (x) => pull(plot.xAt(x) + 0.5 - start()), axes: [{ label: 'How wide the window is', min: 1, max: 32, step: 1, get: () => wide, set: pull, say: (v) => `${v * MS} ms` }] });
  const go = (w) => () => { pull(w); stage.update(); };
  return {
    checks: { half: () => !stage.held && left() < 0.5, gone: () => !stage.held && wide === WAVE, again: () => !stage.held && wide === 2 * WAVE },
    solve: { half: go(7), gone: go(10), again: go(20) },
  };
});
