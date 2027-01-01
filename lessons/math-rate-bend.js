// Which way a curve bends: a road in three parts. In each part a bar says how fast the slope changes there, and the road follows.
visual('math-rate-bend', (stage) => {
  const W = 360, H = 326, WIDE = 2, MOST = 5, AXIS = 272, TENTH = 7.4;
  // The bends in tenths, so that they are whole numbers.
  const bend = [3, 0, -3];
  /** The slopes at the four borders of the parts, in tenths. It starts with a slope of 1. */
  const slopes = () => bend.reduce((list, b) => [...list, list.at(-1) + b * WIDE], [10]);
  /** The height at x: each part is a piece of a parabola that goes on where the last one ended. */
  function height(x) {
    let y = 0;
    const s = slopes();
    for (let i = 0; i < 3; i++) {
      const t = limit(x - i * WIDE, 0, WIDE);
      y += s[i] / 10 * t + bend[i] / 20 * t * t;
    }
    return y;
  }
  const color = (b) => (b > 0 ? 'd' : b < 0 ? 'c' : 'f');

  const svg = stage.svg(W, H, 'A curve in three parts, and under each part a bar for how it bends');
  const plot = stage.plot({ svg, x: [0, 6], y: [-3, 9], box: [34, 10, 340, 200], xStep: 2, yStep: 3, yName: 'f', numbers: false });
  const parts = [0, 1, 2].map(() => plot.inside.add('path', { class: 'f heavy' }));
  const marks = [0, 1, 2, 3].map(() => plot.inside.add('line', { class: 'b bold' })), dots = [0, 1, 2, 3].map(() => plot.inside.add('circle', { r: 4, class: 'b dot' }));
  const steep = [0, 1, 2, 3].map((i) => svg.add('text', { x: plot.X(i * WIDE), y: 219, class: `b strong ${i === 3 ? 'end' : i ? 'middle' : ''}` }));
  for (const i of [0, 1, 2, 3]) svg.add('line', { x1: plot.X(i * WIDE), x2: plot.X(i * WIDE), y1: 230, y2: 316, class: 'grid' });
  svg.add('line', { x1: 34, x2: 340, y1: AXIS, y2: AXIS, class: 'axis' });
  svg.add('text', { x: 28, y: AXIS + 5, class: 'strong end' }, 'f″');
  const bars = [0, 1, 2].map(() => svg.add('rect', { width: 56, class: 'area' })), words = [0, 1, 2].map(() => svg.add('text', { class: 'strong middle' }));
  const grips = [0, 1, 2].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);

  const at = (i) => [plot.X(i * WIDE + 1), AXIS - bend[i] * TENTH];
  function draw() {
    const s = slopes();
    bend.forEach((b, i) => {
      const list = Array.from({ length: 13 }, (_, k) => i * WIDE + k * WIDE / 12);
      svg.set(parts[i], { class: `${color(b)} heavy`, d: list.map((x, k) => `${k ? 'L' : 'M'}${plot.X(x).toFixed(1)} ${plot.Y(height(x)).toFixed(1)}`).join('') });
      const [x, y] = at(i);
      svg.set(bars[i], { x: x - 28, y: Math.min(y, AXIS), height: Math.abs(y - AXIS), class: `${color(b)} area` });
      // On the other side of the axis, where the bar isn't.
      svg.set(words[i], { x: x + (b ? 0 : 30), y: b < 0 ? AXIS - 8 : AXIS + 20, class: `${color(b)} strong middle` }, say(b / 10));
      for (const g of grips[i]) svg.set(g, { cx: x, cy: y });
    });
    s.forEach((m, i) => {
      const x = plot.X(i * WIDE), y = plot.Y(height(i * WIDE)), tilt = Math.atan2(m / 10 * (plot.Y(0) - plot.Y(1)), plot.X(1) - plot.X(0)), [dx, dy] = [20 * Math.cos(tilt), 20 * Math.sin(tilt)];
      svg.set(marks[i], { x1: x - dx, y1: y + dy, x2: x + dx, y2: y - dy });
      svg.set(dots[i], { cx: x, cy: y });
      svg.set(steep[i], {}, `${i ? '' : 'slope '}${say(m / 10)}`);
    });
  }
  stage.drawn(draw);
  const set = (i, tenths) => { bend[i] = limit(Math.round(tenths), -MOST, MOST); };
  [0, 1, 2].forEach((i) => stage.handle({
    at: () => at(i), to: (_, y) => set(i, (AXIS - y) / TENTH), way: 'upright',
    axes: [{ label: `Bend of part ${i + 1}`, min: -0.5, max: 0.5, step: 0.1, get: () => bend[i] / 10, set: (v) => set(i, v * 10) }],
  }));
  const go = (...list) => () => { list.forEach((v, i) => set(i, v)); stage.update(); };
  return {
    checks: {
      // Over one top, and down from there to the end.
      hill: () => { const s = slopes(), down = s.findIndex((m) => m < 0); return s[3] < 0 && s.slice(down).every((m) => m <= 0); },
      slower: () => bend.every((b) => b < 0) && slopes()[3] > 0,
      level: () => { const s = slopes(); return s[3] === 0 && s[2] < 0; },
    },
    solve: { hill: go(-3, -3, -3), slower: go(-1, -1, -1), level: go(-5, -5, 5) },
  };
});
