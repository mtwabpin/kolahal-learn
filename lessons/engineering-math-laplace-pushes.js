// Six pushes, one each second, and what comes of them: each has the same answer, moved and scaled, and all are added up.
visual('engineering-math-laplace-pushes', (stage) => {
  // What a push brings falls to half in each second.
  const push = [1, 0, 0, 0, 0, 0], END = 6, answer = (t) => (t < 0 ? 0 : 2 ** -t);
  const sum = (t) => push.reduce((s, p, i) => s + p * answer(t - i), 0);

  const svg = stage.svg(360, 322, 'Arrows for pushes at six times, and below the level that they make');
  const into = stage.plot({ svg, x: [-0.3, END], y: [0, 2.3], box: [26, 8, 352, 108], xStep: 1, yStep: 1, xSay: () => '' });
  const out = stage.plot({ svg, x: [-0.3, END], y: [0, 4.2], box: [26, 128, 352, 300], xStep: 1, yStep: 1, xSay: (v) => (v === END ? '6 s' : v) });
  svg.add('text', { x: 350, y: 20, class: 'b end strong' }, 'pushes');
  svg.add('text', { x: 350, y: 144, class: 'e end strong' }, 'answer');
  const fill = out.points([[0, 0]], 'e area plain'), parts = push.map(() => out.points([[0, 0]], 'b')), whole = out.points([[0, 0]], 'e heavy');
  const arrows = push.map(() => svg.arrow('b heavy')), grips = push.map(() => [svg.add('circle', { r: 8, class: 'b grip' }), svg.add('circle', { r: 14, class: 'b halo' })]);
  const at = (i) => [into.X(i), into.Y(push[i])];

  stage.drawn(() => {
    // At each push the level jumps, so a point just before it and one at it.
    const line = [[-0.3, 0]];
    push.forEach((_, i) => { line.push([i, sum(i - 1e-9)]); for (let k = 0; k <= 16; k++) line.push([i + k / 16 * 0.9999, sum(i + k / 16 * 0.9999)]); });
    whole.redo(line);
    fill.redo([...line, [END, 0]]);
    push.forEach((p, i) => {
      svg.show(parts[i].e, p > 0);
      if (p) parts[i].redo([[i, 0], ...Array.from({ length: 31 }, (_, k) => { const t = i + (END - i) * k / 30; return [t, p * answer(t - i)]; })]);
      arrows[i].to(...[into.X(i), into.Y(0)], ...at(i), 10);
      for (const e of grips[i]) svg.set(e, { cx: at(i)[0], cy: at(i)[1] });
    });
  });
  stage.numbers(() => `[e:Level] ${push.map((_, i) => say(sum(i))).join(', ')}`);
  push.forEach((_, i) => {
    const set = (v) => { push[i] = snap(limit(v, 0, 2), 0.5); };
    stage.handle({ at: () => at(i), way: 'upright', to: (_, y) => set(into.yAt(y)), axes: [{ label: `The push at ${i} s`, min: 0, max: 2, step: 0.5, get: () => push[i], set }] });
  });
  const all = (list) => { list.forEach((v, i) => { push[i] = v; }); };
  stage.buttons([['One push', () => all([1, 0, 0, 0, 0, 0])], ['One each second', () => all([1, 1, 1, 1, 1, 1])]]);
  const solve = (...list) => () => { all(list); stage.update(); };
  return {
    checks: {
      two: () => { const on = push.filter((p) => p); return on.length === 2 && on[0] === on[1]; },
      step: () => push.every((p) => p === 1),
      hold: () => push.every((p, i) => p === (i ? 1 : 2)),
    },
    solve: { two: solve(1, 0, 0, 1, 0, 0), step: solve(1, 1, 1, 1, 1, 1), hold: solve(2, 1, 1, 1, 1, 1) },
    film: { step: (film) => film.press('One each second', 1.2) },
  };
});
