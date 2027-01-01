// A quantity goes from a start to an end. Its weighed average is s·Y(s): the start value and the transform of the change. The finger pulls start and end.
visual('engineering-math-laplace-level', (stage) => {
  const END = 6, CELLS = 48;
  let from = 1, to = 3, power = 0; // s is 10 to this power
  const s = () => 10 ** power, y = (t) => to + (from - to) * Math.exp(-t);
  /** s times the transform of y, and the transform of y': both from 1/(s + 1), the transform of e^-t. */
  const level = () => to + (from - to) * s() / (s() + 1), change = () => (to - from) / (s() + 1);

  const svg = stage.svg(360, 252, 'A curve from a start to an end, a level line for its weighed average, and two arrows that lead to that level');
  const plot = stage.plot({ svg, x: [0, END], y: [0, 4.3], box: [30, 10, 276, 196], xStep: 1, yStep: 1, xSay: (v) => (v === END ? '6 s' : v) });
  const shade = Array.from({ length: CELLS }, (_, i) => svg.add('rect', { x: plot.X(i * END / CELLS), width: (plot.right - plot.left) / CELLS + 0.3, y: 220, height: 12, class: 'f solid plain' }));
  svg.add('text', { x: 30, y: 248 }, 'the stronger the color, the more it counts');
  const goal = svg.add('line', { x1: plot.left, x2: plot.right, class: 'f dashed' }), curve = plot.curve(y, 'a bold');
  const line = svg.add('line', { x1: plot.left, x2: 312, class: 'd bold' }), name = svg.add('text', { x: 318, class: 'd strong' }, 's · Y');
  const first = svg.arrow('b heavy'), then = svg.arrow('c heavy');
  const words = [svg.add('text', { x: 308, class: 'b' }, 'start'), svg.add('text', { x: 308, class: 'c' }, 'change')];
  const grips = ['b', 'a'].map((c) => [svg.add('circle', { r: 8, class: `${c} grip` }), svg.add('circle', { r: 14, class: `${c} halo` })]);
  const at = [() => [plot.X(0), plot.Y(from)], () => [plot.X(END), plot.Y(to)]];

  stage.drawn(() => {
    const l = level(), x = 298, Y = plot.Y;
    shade.forEach((r, i) => svg.set(r, { style: `fill-opacity:${round(Math.exp(-s() * i * END / CELLS), 3)}` }));
    svg.set(goal, { y1: Y(to), y2: Y(to) });
    curve.redo(y);
    svg.set(line, { y1: Y(l), y2: Y(l) });
    svg.set(name, { y: Y(l) + 5 });
    // A change downward lies beside the start, not on it.
    const falls = l < from;
    first.to(falls ? x - 9 : x, Y(0), falls ? x - 9 : x, Y(from));
    then.to(x, Y(from), x, Y(l));
    // A word is left out where its arrow is too short for it, or the level's own name is there.
    const put = (e, a, b, m = (Y(a) + Y(b)) / 2 + 4) => { svg.show(e, Math.abs(Y(a) - Y(b)) > 16 && Math.abs(m - Y(l) - 5) > 16); svg.set(e, { y: m }); };
    put(words[0], 0, from, falls ? Y(from) - 4 : undefined);
    put(words[1], from, l);
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: at[i]()[0], cy: at[i]()[1] }); });
  });
  stage.numbers(() => `[d:s · Y] ${is(level())} = [b:${say(from)}] ${change() < 0 ? '−' : '+'} [c:${say(Math.abs(change()))}]`);
  const pull = [['The start', () => from, (v) => { from = v; }], ['The end', () => to, (v) => { to = v; }]];
  pull.forEach(([label, get, put], i) => {
    const set = (v) => put(snap(limit(v, 0, 4), 0.5));
    stage.handle({ at: at[i], way: 'upright', to: (_, py) => set(plot.yAt(py)), axes: [{ label, min: 0, max: 4, step: 0.5, get, set }] });
  });
  stage.slider({ label: 'How fast the weight falls', letter: 's', color: 'd', min: -1, max: 1, step: 0.05, get: () => power, set: (v) => { power = round(v, 2); }, say: () => `${say(s(), s() < 1 ? 2 : 1)} per second` });
  return {
    checks: { zero: () => from === 0 && to >= 1, early: () => power >= 0.94, late: () => power <= -0.94 },
    solve: {
      zero: () => { from = 0; if (to < 1) to = 3; stage.update(); },
      early: () => { power = 1; stage.update(); },
      late: () => { power = -1; stage.update(); },
    },
  };
});
