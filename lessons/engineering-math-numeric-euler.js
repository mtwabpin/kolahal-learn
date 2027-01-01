// Soup that cools, calculated in steps: each goes straight ahead with the slope where it starts. The finger pulls the first corner along its line,
// and all later steps get as long as the first.
visual('engineering-math-numeric-euler', (stage) => {
  const W = 360, H = 318, START = 80, K = 0.1, END = 20, COUNTS = [2, 3, 4, 5, 8, 10, 16, 20, 40];
  let n = 5;

  // ---- The numbers ----
  const exact = (t) => START * Math.exp(-K * t);
  /** All corners [minute, degrees above the room] with [count] steps. */
  function walk(count = n) {
    const h = END / count, list = [[0, START]];
    for (let i = 1; i <= count; i++) { const y = list[i - 1][1]; list.push([i * h, y + h * (-K * y)]); }
    return list;
  }
  const off = (count = n) => exact(END) - walk(count)[count][1];

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'How many degrees soup is warmer than the room, over 20 minutes: the true curve, and straight steps below it');
  const plot = stage.plot({ svg, x: [0, 20.6], y: [0, 88], box: [36, 8, 348, 276], xStep: 5, yStep: 20, yName: '°C above the room', xSay: () => '' });
  // Lower than usual: with two steps the corner lies on the axis, and its grip would cover the number there.
  for (const t of [0, 5, 10, 15, 20]) svg.add('text', { x: plot.X(t), y: 302, class: 'middle' }, t);
  svg.add('text', { x: 348, y: 317, class: 'end' }, 'minutes');
  plot.curve(exact, 'd heavy', 0, END);
  const rays = plot.inside.add('path', { class: 'f dashed' }), path = plot.inside.add('path', { class: 'a bold' });
  const gap = svg.add('path', { class: 'c heavy' });
  const corners = Array.from({ length: 41 }, () => svg.add('circle', { class: 'a dot' }));
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const P = ([t, y]) => `${plot.X(t).toFixed(1)} ${plot.Y(y).toFixed(1)}`;
  function draw() {
    const list = walk(), h = END / n;
    svg.set(path, { d: `M${list.map(P).join('L')}` });
    // Where each step would go on to: the line that it follows, half a step longer.
    svg.set(rays, { d: n > 10 ? '' : list.slice(0, -1).map(([t, y]) => `M${P([t + h, y - h * K * y])}L${P([t + 1.5 * h, y - 1.5 * h * K * y])}`).join('') });
    corners.forEach((c, i) => { svg.show(c, i <= n); if (i <= n) svg.set(c, { cx: plot.X(list[i][0]), cy: plot.Y(list[i][1]), r: n > 16 ? 2.5 : 4 }); });
    svg.set(gap, { d: `M${P([END, exact(END)])}L${P(list[n])}` });
    for (const c of [halo, grip]) svg.set(c, { cx: plot.X(list[1][0]), cy: plot.Y(list[1][1]) });
  }
  stage.drawn(draw);
  const minutes = (count) => say(END / count, 2);
  stage.numbers(() => `${n} steps of ${n === 3 ? '≈ ' : ''}${minutes(n)} min | at the end ${is(walk()[n][1], 1).replace('= ', '')}° | [c:off by] ≈ ${say(off(), 1)}°`);
  stage.handle({
    at: () => { const [t, y] = walk()[1]; return [plot.X(t), plot.Y(y)]; },
    // The corner runs on a slanted line: the finger's place is brought onto it, and then to the nearest step that fits into 20 minutes.
    to: (x, y) => {
      const dx = plot.X(1) - plot.X(0), dy = plot.Y(START * (1 - K)) - plot.Y(START), h = ((x - plot.X(0)) * dx + (y - plot.Y(START)) * dy) / (dx * dx + dy * dy);
      n = COUNTS.reduce((a, b) => (Math.abs(END / b - h) < Math.abs(END / a - h) ? b : a));
    },
    axes: [{ label: 'The length of a step', min: 0, max: COUNTS.length - 1, step: 1, get: () => COUNTS.length - 1 - COUNTS.indexOf(n), set: (v) => { n = COUNTS[COUNTS.length - 1 - v]; }, say: () => `${minutes(n)} minutes, off by ${say(off(), 1)} degrees` }],
  });
  const go = (count) => () => { n = count; stage.update(); };
  return {
    checks: { two: () => !stage.held && n === 2, near: () => !stage.held && n === 8, half: () => !stage.held && n === 16 },
    solve: { two: go(2), near: go(8), half: go(16) },
  };
});
