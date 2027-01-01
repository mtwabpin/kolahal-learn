// A third thing: children of three grades make one slanted cloud. The outer two grades are pulled onto the middle one, so that only what differs
// inside a grade is left. For reading the slant goes away, for height it stays. 18 invented children.
visual('math-connection-third', (stage) => {
  // Where the six children of each grade are, from the middle of their grade, upward positive.
  const SETS = [
    { name: 'words read in a minute', ways: [[[-1, 19], [13, -10], [-6, 29], [-11, -9], [-11, -32], [16, 3]], [[19, 13], [5, 10], [-20, -3], [-27, 8], [-3, -23], [26, -5]], [[20, -29], [19, 24], [-32, -18], [33, 10], [-8, 13], [-32, 0]]] },
    { name: 'height of the child', ways: [[[10, 17], [25, 21], [-17, -9], [9, 3], [-8, -14], [-19, -18]], [[2, -13], [15, 23], [-26, -15], [25, 9], [-21, -27], [5, 23]], [[-8, 4], [6, 10], [-10, -22], [15, 8], [31, 14], [-34, -14]]] },
  ], HOME = [[112, 206], [190, 148], [268, 90]], GRIP = [[-58, 42], null, [58, -42]], COLORS = ['b', 'd', 'a'], GRADES = ['grade 1', 'grade 4', 'grade 7'];
  let which = 0, moved = [[0, 0], [0, 0], [0, 0]];
  const center = (g) => [HOME[g][0] + moved[g][0], HOME[g][1] + moved[g][1]];
  const points = () => HOME.flatMap((_, g) => SETS[which].ways[g].map(([x, y]) => [center(g)[0] + x, center(g)[1] - y]));
  function r() {
    const d = points(), n = d.length, mx = d.reduce((s, p) => s + p[0], 0) / n, my = d.reduce((s, p) => s + p[1], 0) / n;
    const sum = (f) => d.reduce((s, [x, y]) => s + f(x - mx, my - y), 0);
    return sum((u, v) => u * v) / Math.sqrt(sum((u) => u * u) * sum((_, v) => v * v));
  }
  const svg = stage.svg(360, 316, 'Three groups of points, one for each grade. The outer two can be pulled onto the middle one');
  svg.add('path', { d: 'M20 22V290H352', class: 'axis' });
  svg.add('text', { x: 352, y: 309, class: 'end' }, 'length of the shoes');
  const name = svg.add('text', { x: 4, y: 13 });
  const rings = HOME.map((_, g) => svg.add('ellipse', { rx: 44, ry: 40, class: `${COLORS[g]} area`, style: 'fill-opacity:.12' }));
  const dots = HOME.map((_, g) => SETS[0].ways[g].map(() => (g === 1 ? svg.add('rect', { width: 9, height: 9, class: `${COLORS[g]} dot` }) : g ? svg.add('path', { class: `${COLORS[g]} dot` }) : svg.add('circle', { r: 5, class: `${COLORS[g]} dot` }))));
  const stems = HOME.map((_, g) => svg.add('line', { class: `${COLORS[g]} bold` })), names = HOME.map((_, g) => svg.add('text', { class: `${COLORS[g]} strong` }, GRADES[g]));
  const grips = HOME.map((_, g) => (g === 1 ? [] : [14, 8].map((size, i) => svg.add('circle', { r: size, class: `${COLORS[g]} ${i ? 'grip' : 'halo'}` }))));
  const hold = (g) => { const [x, y] = center(g); return [x + GRIP[g][0], y + GRIP[g][1]]; };
  const home = (g) => Math.hypot(center(g)[0] - HOME[1][0], center(g)[1] - HOME[1][1]) < 1, together = () => home(0) && home(2);
  function draw() {
    svg.set(name, {}, SETS[which].name);
    HOME.forEach((_, g) => {
      const [x, y] = center(g);
      svg.set(rings[g], { cx: x, cy: y });
      SETS[which].ways[g].forEach(([a, b], i) => {
        const [px, py] = [x + a, y - b];
        svg.set(dots[g][i], g === 1 ? { x: px - 4.5, y: py - 4.5 } : g ? { d: `M${px} ${py - 6.5}l6.5 6.5l-6.5 6.5l-6.5 -6.5Z` } : { cx: px, cy: py });
      });
      svg.show(stems[g], g !== 1);
      if (g === 1) { svg.show(names[1], !together() && hold(0)[0] <= 140); svg.set(names[1], { x: x + 4, y: y + 58, class: 'd strong' }); return; }
      const [hx, hy] = hold(g), l = Math.hypot(...GRIP[g]);
      for (const k of grips[g]) svg.set(k, { cx: hx, cy: hy });
      svg.set(stems[g], { x1: hx, y1: hy, x2: x + GRIP[g][0] * 47 / l, y2: y + GRIP[g][1] * 47 / l });
      svg.set(names[g], g ? { x: hx + 6, y: hy - 20, class: 'a strong end' } : { x: hx - 12, y: hy + 30, class: 'b strong' });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `all 18 children together: r ${is(r())}`);
  const put = (g, x, y) => {
    const to = [limit(x, g ? 166 : 84, g ? 284 : 214), limit(y, g ? 88 : 120, g ? 176 : 212)];
    const near = Math.hypot(to[0] - HOME[1][0], to[1] - HOME[1][1]) < 14 ? HOME[1] : to;
    moved[g] = [near[0] - HOME[g][0], near[1] - HOME[g][1]];
  };
  for (const g of [0, 2]) {
    const axis = (label, i) => ({ label: `${GRADES[g]}, ${label}`, min: g ? [166, 88][i] : [84, 120][i], max: g ? [284, 176][i] : [214, 212][i], step: 2, get: () => center(g)[i], set: (v) => { const c = center(g); moved[g][i] += v - c[i]; } });
    stage.handle({ at: () => hold(g), to: (x, y) => put(g, x - GRIP[g][0], y - GRIP[g][1]), axes: [axis('sideways', 0), axis('down', 1)] });
  }
  const apart = () => { moved = [[0, 0], [0, 0], [0, 0]]; };
  stage.choice({ label: 'What goes with the shoes', options: ['Reading', 'Height'], get: () => which, set: (v) => { if (v !== which) apart(); which = v; } });
  stage.buttons([['Apart again', apart]]);
  const go = (w) => () => { which = w; for (const g of [0, 2]) put(g, ...HOME[1]); stage.update(); };
  return {
    checks: { reading: () => !stage.held && which === 0 && together(), height: () => !stage.held && which === 1 && together() },
    solve: { reading: go(0), height: go(1) },
  };
});
