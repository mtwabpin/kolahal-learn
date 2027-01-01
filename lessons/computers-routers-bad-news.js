// Three routers in a row behind Z. The line to Z breaks, and they tell each other numbers that only grow. The finger pulls the rounds and the number that counts as out of reach.
visual('computers-routers-bad-news', (stage) => {
  const LAST = 16, NAMES = ['A', 'B', 'C'], COLOR = ['a', 'b', 'd'];
  let now = 0, top = 16, quiet = 0; // top: from this number on, Z counts as out of reach. quiet: a router doesn't tell a way back to the one it has it from
  /** All rounds: in each, every router takes the least of what its neighbors said in the round before, and one more. In round 0 A has seen the break. */
  function rounds() {
    const out = [{ far: [top, 2, 3], by: [null, 0, 1] }];
    for (let k = 1; k <= LAST; k++) {
      const { far, by } = out.at(-1), next = { far: [], by: [] };
      for (let r = 0; r < 3; r++) {
        let best = top, from = null;
        for (const n of [r - 1, r + 1]) if (n >= 0 && n < 3 && !(quiet && by[n] === r) && far[n] + 1 < best) { best = far[n] + 1; from = n; }
        next.far.push(best);
        next.by.push(from);
      }
      out.push(next);
    }
    return out;
  }
  const over = () => rounds().findIndex((r) => r.far.every((f) => f >= top));
  const W = 360, H = 322, svg = stage.svg(W, H, 'Above, three routers in a row and their numbers. Below, how the numbers grow from round to round'), g = svg.group(), X = [46, 130, 214, 298];
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, 17], box: [30, 100, 330, 272], xStep: 2, yStep: 4 });
  svg.add('text', { x: 8, y: 92 }, 'steps to Z');
  const over_ = svg.group();
  const ceil = plot.inside.add('rect', { class: 'c area plain' });
  const shapes = NAMES.map((_, r) => plot.points([], `${COLOR[r]} heavy`));
  stage.drawn(() => {
    const all = rounds(), here = all[now];
    g.clear();
    over_.clear();
    g.add('line', { x1: X[1], x2: X[3], y1: 34, y2: 34, class: 'grid', style: 'stroke-width:7' });
    g.add('line', { x1: X[0], x2: X[1], y1: 34, y2: 34, class: 'c dashed bold' });
    g.add('path', { d: 'M81 27l14 14m0 -14l-14 14', class: 'c heavy' });
    [null, 0, 1, 2].forEach((r, k) => {
      const x = X[k], gone = r !== null && here.far[r] >= top, c = r === null ? 'f' : COLOR[r];
      g.add('circle', { cx: x, cy: 34, r: 18, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: x, cy: 34, r: 18, class: `${c} area bold` });
      g.add('text', { x, y: 39, class: 'middle strong', style: 'stroke:none' }, r === null ? 'Z' : NAMES[r]);
      if (r !== null) g.add('text', { x, y: 72, class: `middle ${gone ? 'c' : ''}`, style: 'font-weight:600;stroke:none' }, gone ? 'no way' : `${here.far[r]} steps`);
      if (r !== null && here.by[r] !== null) { const s = here.by[r] > r ? 1 : -1; g.arrow(`${c} bold`).to(x + s * 23, 34 - s * 6, X[here.by[r] + 1] - s * 23, 34 - s * 6, 9); }
    });
    // Equal numbers would hide each other, so the three steps lie a little apart.
    shapes.forEach((s, r) => s.redo(all.slice(0, now + 1).flatMap((v, k) => (k ? [[k, all[k - 1].far[r]], [k, v.far[r]]] : [[0, v.far[r]]])).map(([x, y]) => [x + (r - 1) * 0.12, y + (r - 1) * 0.24])));
    svg.set(ceil, { x: plot.left, y: plot.top - 2, width: plot.right - plot.left, height: plot.Y(top) - plot.top + 2 });
    over_.add('line', { x1: plot.left, x2: 340, y1: plot.Y(top), y2: plot.Y(top), class: 'c bold' });
    // On the side where the curves and the line of the round aren't.
    over_.add('text', { x: now > 8 ? 54 : 324, y: plot.Y(top) + (top < 15 ? -8 : 18), class: now > 8 ? 'c' : 'end c', style: 'font-weight:600;stroke:none' }, `${top} or more: out of reach`);
    over_.add('line', { x1: plot.X(now), x2: plot.X(now), y1: plot.top, y2: 292, class: 'e bold dashed' });
    for (const [x, y, c] of [[plot.X(now), 304, 'e'], [342, plot.Y(top), 'c']]) { over_.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); over_.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    over_.add('text', now > 10 ? { x: plot.X(now) - 22, y: 309, class: 'end' } : { x: plot.X(now) + 22, y: 309 }, now ? `round ${now}` : 'the line has broken');
  });
  const setNow = (v) => { now = limit(Math.round(v), 0, LAST); }, setTop = (v) => { top = limit(Math.round(v), 5, 16); };
  stage.handle({ at: () => [plot.X(now), 304], way: 'sideways', to: (x) => setNow(plot.xAt(x)), axes: [{ label: 'Round', min: 0, max: LAST, step: 1, get: () => now, set: setNow }] });
  stage.handle({ at: () => [342, plot.Y(top)], way: 'upright', to: (_, y) => setTop(plot.yAt(y)), axes: [{ label: 'From how many steps Z counts as out of reach', min: 5, max: 16, step: 1, get: () => top, set: setTop }] });
  stage.choice({ label: 'What a router tells', options: ['Tells all', 'Not back to its source'], get: () => quiet, set: (v) => { quiet = v; } });
  const put = (...v) => () => { [now, top, quiet] = v; stage.update(); }, done = () => !stage.held && now >= over();
  return {
    checks: { end: () => !quiet && top === 16 && done(), low: () => !quiet && top < 16 && done() && now <= 6, source: () => quiet === 1 && top === 16 && done() && now <= 6 },
    solve: { end: put(14, 16, 0), low: put(5, 6, 0), source: put(2, 16, 1) },
  };
});
