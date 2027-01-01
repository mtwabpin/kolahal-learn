// Apples and pears: fourteen invented studies in a plane. A border divides them into two groups, each with a weighted average of its own. By age they fall
// into two kinds. By the first letter of the town, which means nothing, a border with a clear difference is found as well.
visual('statistics-studies-apples', (stage) => {
  const STUDIES = [ // age of those who learned, place in the alphabet of the town's first letter, result, standard error
    [7, 9, 7, 1.6], [8, 11, 6, 1.2], [9, 7, 5, 1.4], [10, 20, 6.5, 2], [10, 5, 5.5, 1.2], [11, 24, 7.5, 1.8], [12, 1, 5, 1.5],
    [19, 15, 0.5, 1.3], [21, 3, -1, 1.6], [23, 26, 1.5, 1.5], [25, 16, 0, 1.2], [28, 22, -0.5, 1.8], [30, 13, 1, 1.4], [34, 18, -1.5, 2]];
  const RANGE = [[5, 36], [0, 27]], KINDS = [[5, 10, 15, 20, 25, 30, 35], [1, 7, 13, 19, 26]];
  let by = 0, border = [5.5, 0.5];
  const groups = () => [0, 1].map((side) => STUDIES.filter((s) => (s[by] > border[by]) === Boolean(side)));
  const mean = (list) => { let w = 0, s = 0; for (const [, , v, e] of list) { w += 1 / e ** 2; s += v / e ** 2; } return list.length ? [s / w, 1.96 / Math.sqrt(w)] : null; };
  const gap = () => { const [a, b] = groups().map(mean); return a && b ? a[0] - b[0] : 0; }, fair = () => groups().every((g) => g.length >= 3);

  const H = 310, L = 40, R = 350, TOP = 14, BOTTOM = 232, KNOB = 274, X = (v) => L + (v - RANGE[by][0]) / (RANGE[by][1] - RANGE[by][0]) * (R - L), Y = (v) => BOTTOM - (v + 6) / 18 * (BOTTOM - TOP);
  const svg = stage.svg(360, H, 'Fourteen studies as dots with lines, a border between two groups, and a band for the average of each group');
  const bands = ['a', 'b'].map((c) => [svg.add('rect', { class: `${c} area plain` }), svg.add('line', { class: `${c} heavy` })]);
  for (const v of [-5, 0, 5, 10]) {
    svg.add('path', { d: `M${L} ${Y(v)}H${R}`, class: v ? 'grid' : 'axis' });
    svg.add('text', { x: L - 8, y: Y(v) + 4, class: 'end' }, v > 0 ? `+${v}` : say(v));
  }
  const scale = svg.group(), lines = ['a', 'b'].map((c) => svg.add('path', { class: c })), dots = ['a', 'b'].map((c) => svg.add('path', { class: c, style: 'stroke-width:9;stroke-linecap:round' }));
  const wall = svg.add('path', { class: 'e bold dashed' }), halo = svg.add('circle', { cy: KNOB, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: KNOB, r: 8, class: 'e grip' });
  let shown = -1;

  function draw() {
    const [low] = RANGE[by], at = X(border[by]);
    if (shown !== by) {
      shown = by;
      scale.clear();
      for (const v of KINDS[by]) scale.add('text', { x: X(v), y: BOTTOM + 18, class: 'middle' }, by ? String.fromCharCode(64 + v) : v);
      scale.add('text', { x: R, y: H - 4, class: 'end' }, by ? 'first letter of the town' : 'age in years');
    }
    groups().forEach((list, i) => {
      const m = mean(list), [band, line] = bands[i], [from, to] = i ? [at, R] : [X(low), at];
      for (const e of [band, line]) svg.show(e, Boolean(m));
      if (m) { svg.set(band, { x: from, width: to - from, y: Y(m[0] + m[1]), height: Y(m[0] - m[1]) - Y(m[0] + m[1]) }); svg.set(line, { x1: from, x2: to, y1: Y(m[0]), y2: Y(m[0]) }); }
      svg.set(lines[i], { d: list.map((s) => `M${round(X(s[by]), 1)} ${round(Y(s[2] - 1.96 * s[3]), 1)}V${round(Y(s[2] + 1.96 * s[3]), 1)}`).join('') });
      svg.set(dots[i], { d: list.map((s) => `M${round(X(s[by]), 1)} ${round(Y(s[2]), 1)}h0`).join('') });
    });
    svg.set(wall, { d: `M${round(at, 1)} ${TOP}V${BOTTOM + 3}` });
    for (const e of [halo, grip]) svg.set(e, { cx: at });
  }
  stage.drawn(draw);
  const signed = (v) => `${round(v, 1) > 0 ? '+' : ''}${say(v, 1)}`;
  stage.numbers(() => {
    const [a, b] = groups().map(mean), [n, m] = groups().map((g) => g.length);
    return a && b ? `[a:${n}: ${signed(a[0])}] | [b:${m}: ${signed(b[0])}] | difference ${say(Math.abs(gap()), 1)}` : `All ${n + m} studies: ${signed((a ?? b)[0])}`;
  });
  const set = (v) => { border[by] = limit(Math.round(v - 0.5), by ? 0 : 5, by ? 26 : 35) + 0.5; };
  stage.handle({
    at: () => [X(border[by]), KNOB], way: 'sideways', to: (x) => set(RANGE[by][0] + (x - L) / (R - L) * (RANGE[by][1] - RANGE[by][0])),
    axes: [{ label: 'The border', min: 0.5, max: 35.5, step: 1, get: () => border[by], set, say: (v) => (by ? `after letter ${Math.floor(v)}` : `between ${Math.floor(v)} and ${Math.ceil(v)} years`) }],
  });
  stage.choice({ label: 'What the studies are divided by', options: ['By age', 'By first letter'], get: () => by, set: (i) => { by = i; } });
  const go = (i, v) => () => { by = i; border[i] = v; stage.update(); }, still = () => !stage.held && fair();
  return {
    checks: { age: () => still() && by === 0 && Math.abs(gap()) >= 5.5, letter: () => still() && by === 1 && Math.abs(gap()) >= 3 },
    solve: { age: go(0, 15.5), letter: go(1, 12.5) },
    film: {
      letter: async (film) => { await film.set(1, 1); await film.wait(1.2); await film.move([X(border[1]), KNOB], [X(12.5), KNOB], 1.5); },
    },
  };
});
