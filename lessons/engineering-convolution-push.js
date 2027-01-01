// Three boxes that answer a short push. Two pushes go in, the second where the finger puts it. Below is what comes, and what would come if each push were
// answered as the first one is: moved, scaled and added. One box does so always, one is cut off at the top, and one gets weaker with time.
visual('engineering-convolution-push', (stage) => {
  const H = [0.5, 1, 0.7, 0.4, 0.2, 0.1], LAST = 12, TOP = 1.5, FADE = 0.85;
  let box = 0, when = 6, size = 1;

  // ---- The numbers ----
  const h = (n) => H[n] ?? 0, due = (n) => h(n) + size * h(n - when);
  const real = (n) => (box === 0 ? due(n) : box === 1 ? Math.min(TOP, due(n)) : h(n) + size * FADE ** when * h(n - when));
  const all = Array.from({ length: LAST + 1 }, (_, n) => n), off = () => all.filter((n) => Math.abs(real(n) - due(n)) > 1e-9).length;

  const svg = stage.svg(360, 306, 'Above two pushes, below the bars that a box answers with');
  const plot = stage.plot({ svg, x: [-0.7, LAST + 0.6], y: [0, 3.05], box: [30, 128, 354, 284], xStep: 2, yStep: 1, ySay: () => '' });
  for (const v of [1, 2, 3]) svg.add('text', { x: 22, y: plot.Y(v) + 4, class: 'end' }, v);
  const X = plot.X, IN = 104, UP = 40, Y = (v) => IN - v * UP;
  svg.add('path', { d: `M30 ${IN}H354`, class: 'axis' });
  svg.add('text', { x: 354, y: 20, class: 'b end strong' }, 'pushes');
  svg.add('text', { x: 354, y: 146, class: 'a end strong' }, 'answer');
  const first = svg.arrow('b heavy'), second = svg.add('path', { class: 'b heavy' });
  first.to(X(0) - 7, IN, X(0) - 7, Y(1));
  const bars = all.map(() => plot.inside.add('rect', { width: 15 })), caps = all.map(() => plot.inside.add('path', { class: 'e heavy' }));
  const grips = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })], at = () => [X(when) + 7, Y(size)];

  stage.drawn(() => {
    svg.set(second, { d: `M${at()[0]} ${IN}V${at()[1]}` });
    for (const g of grips) svg.set(g, { cx: at()[0], cy: at()[1] });
    for (const n of all) {
      const v = real(n), y = plot.Y(v);
      svg.set(bars[n], { x: X(n) - 7.5, y, height: plot.Y(0) - y, class: `${Math.abs(v - due(n)) > 1e-9 ? 'c' : 'a'} area` });
      svg.show(bars[n], v > 0.001);
      svg.show(caps[n], due(n) > 0.001);
      svg.set(caps[n], { d: `M${X(n) - 10} ${plot.Y(due(n))}h20` });
    }
  });
  stage.numbers(() => `Second push: ${say(size)} at time ${when} | ${off() ? `[c:${off()} ${off() > 1 ? 'bars are' : 'bar is'} not as expected]` : 'all bars as expected'}`);
  const time = (v) => { when = limit(Math.round(v), 0, 6); }, strong = (v) => { size = snap(limit(v, 0.5, 2), 0.5); };
  stage.handle({ at, to: (x, y) => { time(plot.xAt(x - 7)); strong((IN - y) / UP); }, axes: [
    { label: 'When the second push comes', min: 0, max: 6, step: 1, get: () => when, set: time }, { label: 'How strong it is', min: 0.5, max: 2, step: 0.5, get: () => size, set: strong }] });
  const choose = (i) => { if (i !== box) [box, when, size] = [i, 6, 1]; };
  stage.choice({ label: 'The box', options: ['Box A', 'Box B', 'Box C'], get: () => box, set: choose });
  const go = (b, w, s) => () => { choose(b); [when, size] = [w, s]; stage.update(); };
  return {
    checks: {
      two: () => !stage.held && box === 0 && Math.abs(Math.max(...all.map(real)) - 2) < 1e-9,
      cut: () => !stage.held && box === 1 && off() > 0,
      late: () => !stage.held && box === 2 && !off(),
    },
    solve: { two: go(0, 6, 2), cut: go(1, 1, 1), late: go(2, 0, 1) },
  };
});
