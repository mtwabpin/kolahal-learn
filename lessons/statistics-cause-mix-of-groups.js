// Simpson's paradox: two clinics with two kinds of cases. What a clinic reaches in total lies on a line between its two rates, and how far along
// depends on the share of severe cases. Below, a field for each clinic: as wide as its cases, filled as high as they recover. Invented clinics.
visual('statistics-cause-mix-of-groups', (stage) => {
  const CLINICS = [{ name: 'A', color: 'a', mild: 90, severe: 50 }, { name: 'B', color: 'b', mild: 80, severe: 30 }];
  let severe = [40, 50]; // in 100 patients of each
  const total = (i) => (CLINICS[i].mild * (100 - severe[i]) + CLINICS[i].severe * severe[i]) / 100;

  const svg = stage.svg(360, 330, 'A falling line for each clinic: the more severe cases it has, the fewer patients recover in total. Below, the cases of each clinic');
  const plot = stage.plot({ svg, x: [0, 100], y: [20, 100], box: [40, 22, 322, 186], xStep: 25, yStep: 20, xSay: () => '', ySay: (v) => `${v}%` });
  svg.add('text', { x: 4, y: 12 }, 'recovered');
  const ROWS = [218, 272], HIGH = 36;
  const shown = CLINICS.map((c, i) => {
    plot.inside.add('line', { x1: plot.X(0), y1: plot.Y(c.mild), x2: plot.X(100), y2: plot.Y(c.severe), class: `${c.color} bold` });
    svg.add('text', { x: 327, y: plot.Y(c.severe) + 5, class: `${c.color} strong` }, c.name);
    svg.add('text', { x: 30, y: ROWS[i] + 24, class: `${c.color} strong end` }, c.name);
    const y = ROWS[i], frame = { y, height: HIGH, class: c.color };
    return {
      down: svg.add('line', { class: `${c.color} dashed` }), level: svg.add('line', { class: `${c.color} dashed` }),
      bad: svg.add('rect', { ...frame, style: 'stroke-opacity:.7' }), good: svg.add('rect', { ...frame, style: 'stroke-opacity:.7' }),
      badFill: svg.add('rect', { class: `${c.color} area plain`, style: 'fill-opacity:.75' }), goodFill: svg.add('rect', { class: `${c.color} area plain`, style: 'fill-opacity:.4' }),
      point: svg.add('circle', { r: 7, class: `${c.color} dot` }), value: svg.add('text', { class: `${c.color} strong` }),
      halo: svg.add('circle', { r: 14, class: `${c.color} halo` }), grip: svg.add('circle', { r: 8, class: `${c.color} grip` }),
      one: svg.add('text', { class: 'middle strong' }, 'severe'), two: svg.add('text', { class: 'middle strong' }, 'mild'),
    };
  });
  // After the dashed lines, which pass under these words.
  svg.add('text', { x: 40, y: 204 }, 'no severe cases');
  svg.add('text', { x: 322, y: 204, class: 'end' }, 'only severe cases');
  const middle = (i) => ROWS[i] + HIGH / 2;

  function draw() {
    CLINICS.forEach((c, i) => {
      const e = shown[i], x = plot.X(severe[i]), y = plot.Y(total(i)), [l, r] = [plot.X(0), plot.X(100)], top = ROWS[i], fill = (rate) => ({ y: top + HIGH * (1 - rate / 100), height: HIGH * rate / 100 });
      svg.set(e.bad, { x: l, width: x - l });
      svg.set(e.good, { x, width: r - x });
      svg.set(e.badFill, { x: l, width: x - l, ...fill(c.severe) });
      svg.set(e.goodFill, { x, width: r - x, ...fill(c.mild) });
      svg.set(e.down, { x1: x, x2: x, y1: y, y2: top });
      svg.set(e.level, { x1: l, x2: x, y1: y, y2: y });
      svg.set(e.point, { cx: x, cy: y });
      const last = severe[i] > 90; // at the right end the letter of the line stands there
      svg.set(e.value, { x: last ? x - 10 : x + 10, y: last ? y + 18 : y - 8, class: `${c.color} strong${last ? ' end' : ''}` }, `${say(total(i), 0)}%`);
      for (const g of [e.halo, e.grip]) svg.set(g, { cx: x, cy: middle(i) });
      svg.show(e.one, x - l > 80);
      svg.show(e.two, r - x > 66);
      svg.set(e.one, { x: (l + x - 12) / 2, y: top + 23 });
      svg.set(e.two, { x: (r + x + 12) / 2, y: top + 23 });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => CLINICS.map((c, i) => `[${c.color}:${c.name}: ${say(total(i), 0)}] of 100 recover`).join(' | '));
  CLINICS.forEach((c, i) => {
    const set = (v) => { severe = severe.map((s, k) => (k === i ? limit(snap(v, 10), 0, 100) : s)); };
    stage.handle({ at: () => [plot.X(severe[i]), middle(i)], way: 'sideways', to: (x) => set(plot.xAt(x)), axes: [{ label: `Severe cases in clinic ${c.name}`, min: 0, max: 100, step: 10, get: () => severe[i], set, say: (v) => `${v} of 100` }] });
  });
  const go = (...s) => () => { severe = s; stage.update(); };
  return {
    checks: { turned: () => total(1) > total(0), same: () => severe[0] === severe[1] && severe[0] > 0 && severe[0] < 100 },
    solve: { turned: go(80, 20), same: go(50, 50) },
  };
});
