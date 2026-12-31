// Two equations at once: a point is moved over the plane, and each equation says whether the two numbers fit it. The places
// that fit leave a mark. After three of them the line is drawn.
visual('math-two-equations', (stage) => {
  const FIRST = { left: 'x + y', value: (x, y) => x + y, want: 6, line: (x) => 6 - x };
  const SECOND = [
    { left: 'y - x', value: (x, y) => y - x, want: 2, line: (x) => x + 2 },
    { left: '2x + 2y', value: (x, y) => 2 * x + 2 * y, want: 6, line: (x) => 3 - x },
    { left: '2x + 2y', value: (x, y) => 2 * x + 2 * y, want: 12, line: (x) => 6 - x },
  ];
  let x = 5, y = 4, which = 0, lines = false, found = [new Map(), new Map()];
  const pair = () => [FIRST, SECOND[which]], fits = (e) => e.value(x, y) === e.want;
  const svg = stage.svg(360, 318, 'A grid with a point that can be moved');
  const plot = stage.plot({ svg, x: [-1, 7], y: [-1, 7], box: [28, 10, 324, 306], xStep: 1, yStep: 1, xName: 'x', yName: 'y' });
  const { X, Y } = plot;
  const drawn = [plot.curve(FIRST.line, 'a heavy'), plot.curve(SECOND[0].line, 'b heavy')], marks = svg.group();
  const point = svg.group(), rings = [svg.add('circle', { r: 19, class: 'a heavy' }), svg.add('circle', { r: 25, class: 'b heavy' })];
  point.add('circle', { r: 14, class: 'e halo' });
  point.add('circle', { r: 8, class: 'e grip' });
  const name = svg.add('text', { class: 'e strong' });
  const shown = (i) => lines || found[i].size >= 3;
  stage.drawn(() => {
    // Found places are kept here, so that every way to move the point counts.
    pair().forEach((e, i) => { if (fits(e)) found[i].set(`${x} ${y}`, [x, y]); });
    marks.clear();
    drawn[1].redo(SECOND[which].line);
    // One line on the other: the upper one has gaps, so that both are seen.
    svg.set(drawn[1].e, { style: which === 2 ? 'stroke-dasharray:8 12' : null });
    found.forEach((places, i) => {
      svg.show(drawn[i].e, shown(i));
      for (const [px, py] of places.values()) marks.add('circle', { cx: X(px), cy: Y(py), r: i ? 4 : 5.5, class: `${i ? 'b' : 'a'} dot` });
      svg.set(rings[i], { cx: X(x), cy: Y(y) });
      svg.show(rings[i], fits(pair()[i]));
    });
    point.set(point.root, { transform: `translate(${X(x)} ${Y(y)})` });
    // Below the axis it stands under the numbers there.
    const left = x > 4;
    svg.set(name, { x: X(x) + (left ? -30 : 30), y: y < 0 ? 312 : Y(y) + (y > 6 ? 24 : -14), class: `e strong ${left ? 'end' : ''}` }, `(${say(x)}, ${say(y)})`);
  });
  const half = (v) => limit(Math.round(v * 2) / 2, -1, 7);
  stage.handle({
    at: () => [X(x), Y(y)], to: (px, py) => { x = half(plot.xAt(px)); y = half(plot.yAt(py)); },
    axes: [{ label: 'x', min: -1, max: 7, step: 0.5, get: () => x, set: (v) => { x = v; } }, { label: 'y', min: -1, max: 7, step: 0.5, get: () => y, set: (v) => { y = v; } }],
  });
  stage.numbers(() => pair().map((e, i) => {
    const color = i ? 'b' : 'a', v = e.value(x, y);
    return `$\\${color}{${e.left}} = {${v}}$${v === e.want ? ', fits' : `, not ${e.want}`}`;
  }).join(' | '));
  const choose = (v) => { if (v === which) return; which = v; lines = true; found[1] = new Map(); };
  stage.choice({ label: 'The second equation', options: SECOND.map((e) => `$${e.left} = ${e.want}$`), get: () => which, set: choose });
  return {
    film: { three: async (film) => { await film.set(0, 5, 1); await film.set(0, 3, 3); } },
    checks: { three: () => found[0].size >= 3, both: () => which === 0 && pair().every(fits), none: () => which === 1, all: () => which === 2 },
    solve: {
      three: () => { for (const at of [[5, 1], [4.5, 1.5], [3, 3]]) { [x, y] = at; stage.update(); } },
      both: () => { [x, y] = [2, 4]; stage.update(); },
      none: () => { choose(1); stage.update(); },
      all: () => { choose(2); stage.update(); },
    },
  };
});
