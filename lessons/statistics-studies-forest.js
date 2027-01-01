// The picture with the diamond: a forest plot. A border takes in one invented study after another, and the diamond is the weighted average of those above it
// with its 95% interval. Each of the six touches 0. A seventh, larger one can be pulled, to see what would bring the diamond back to 0.
visual('statistics-studies-forest', (stage) => {
  const STUDIES = [[3, 50], [1.5, 128], [4.5, 32], [2.5, 98], [2, 162], [3, 72]], SPREAD = 10, LARGE = 200; // result, people in each of two groups
  let taken = 1, seventh = 3;
  const error = (n) => SPREAD * Math.sqrt(2 / n), all = () => [...STUDIES, [seventh, LARGE]];
  function together() {
    let w = 0, s = 0;
    for (const [v, n] of all().slice(0, taken)) { const k = 1 / error(n) ** 2; w += k; s += k * v; }
    const e = 1.96 / Math.sqrt(w);
    return [s / w, s / w - e, s / w + e];
  }

  const H = 300, X = (v) => 180 + v * 17, ROW = 28, Y = (i) => 36 + i * ROW, KNOB = 24, DIAMOND = 246, AXIS = 266;
  const svg = stage.svg(360, H, 'Seven studies as squares with lines over a scale of differences, and below them a diamond for their average');
  const shade = svg.add('rect', { x: 0, y: 20, width: 360, class: 'e area plain', style: 'fill-opacity:.08' });
  svg.add('text', { x: 44, y: 13 }, 'people');
  svg.add('path', { d: `M${X(0)} 20V${AXIS}`, class: 'bold', style: 'stroke:var(--text)' });
  const mid = svg.add('path', { class: 'e dashed' });
  const rows = all().map(([, n], i) => {
    const g = svg.group(), c = i === 6 ? 'b' : 'a', side = Math.sqrt(n / LARGE) * 17;
    g.add('text', { x: 44, y: Y(i) + 5, class: c }, n);
    return { g, c, side, line: g.add('path', { class: `${c} bold` }), box: g.add('rect', { width: side, height: side, y: Y(i) - side / 2, class: `${c} solid plain` }) };
  });
  const border = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { cx: KNOB, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: KNOB, r: 8, class: 'e grip' });
  const ring = svg.add('circle', { cy: Y(6), r: 14, class: 'b halo' }), point = svg.add('circle', { cy: Y(6), r: 8, class: 'b grip' });
  const diamond = svg.add('path', { class: 'e solid plain' });
  svg.add('path', { d: `M76 ${AXIS}H350`, class: 'axis' });
  for (const v of [-5, 0, 5, 10]) svg.add('text', { x: X(v), y: AXIS + 18, class: 'middle' }, v > 0 ? `+${v}` : say(v));
  svg.add('text', { x: 350, y: H - 2, class: 'end' }, 'more words with cards');
  const edge = () => Y(taken - 1) + ROW / 2;

  function draw() {
    const [m, low, high] = together();
    rows.forEach(({ g, side, line, box }, i) => {
      const [v, n] = all()[i], e = 1.96 * error(n);
      svg.set(g.root, { opacity: i < taken ? 1 : 0.3 });
      svg.set(line, { d: `M${round(X(v - e), 1)} ${Y(i)}H${round(X(v + e), 1)}` });
      svg.set(box, { x: X(v) - side / 2 });
    });
    svg.set(shade, { height: edge() - 20 });
    svg.set(border, { d: `M${KNOB} ${edge()}H356` });
    for (const e of [halo, grip]) svg.set(e, { cy: edge() });
    for (const e of [ring, point]) { svg.show(e, taken === 7); svg.set(e, { cx: X(seventh) }); }
    svg.set(diamond, { d: `M${round(X(low), 1)} ${DIAMOND}L${round(X(m), 1)} ${DIAMOND - 10}L${round(X(high), 1)} ${DIAMOND}L${round(X(m), 1)} ${DIAMOND + 10}Z` });
    svg.set(mid, { d: `M${round(X(m), 1)} 20V${DIAMOND - 10}` });
  }
  stage.drawn(draw);
  const signed = (v) => `${round(v, 1) > 0 ? '+' : ''}${say(v, 1)}`;
  stage.numbers(() => { const [m, low, high] = together(); return `${taken} ${taken === 1 ? 'study' : 'studies'} | average [e:${signed(m)}] | 95%: ${signed(low)} to ${signed(high)}`; });
  const set = (k) => { taken = limit(Math.round(k), 1, 7); pull?.show(taken === 7); }, shift = (v) => { seventh = limit(Math.round(v), -5, 8); };
  let pull = null;
  stage.handle({ at: () => [KNOB, edge()], way: 'upright', to: (_x, y) => set((y - ROW / 2 - Y(0)) / ROW + 1), axes: [{ label: 'Studies taken in', min: 1, max: 7, step: 1, get: () => taken, set, say: (v) => `${v} studies` }] });
  pull = stage.handle({ at: () => [X(seventh), Y(6)], way: 'sideways', to: (x) => shift((x - 180) / 17), axes: [{ label: 'Result of the seventh study', min: -5, max: 8, step: 1, get: () => seventh, set: shift, say: (v) => say(v) }] });
  pull.show(false);
  const go = (k, v) => () => { set(k); seventh = v; stage.update(); };
  return {
    checks: { clear: () => !stage.held && taken === 3, six: () => !stage.held && taken === 6, back: () => !stage.held && taken === 7 && together()[1] <= 0 },
    solve: { clear: go(3, 3), six: go(6, 3), back: go(7, -3) },
  };
});
