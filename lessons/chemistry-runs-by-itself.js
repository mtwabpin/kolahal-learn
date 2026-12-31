// When a reaction runs by itself: every reaction is a point, its entropy to the right and its heat upward. A line from the
// middle, as steep as the temperature, divides them. A finger tilts the line, and moves a reaction of its own.
visual('chemistry-runs-by-itself', (stage) => {
  // ΔS in J/K and ΔH in kJ, at 25 °C, for the amounts in the equation.
  const REAL = [
    { name: 'limestone breaks', s: 161, h: 178, dx: -8, dy: -13, way: 'middle' },
    { name: 'water boils', s: 119, h: 44, dx: 10, dy: 17, way: '' },
    { name: 'ammonia forms', s: -198, h: -92, dx: -14, dy: 21, way: '' },
    { name: 'peroxide falls apart', s: 126, h: -196, dx: 12, dy: 21, way: 'middle' },
  ];
  const HOT = 2000, SIDE = 250;
  let warm = 300, own = { s: -110, h: -190 };
  /** ΔG in kJ at the temperature: under 0 it runs by itself. */
  const free = ({ s, h }, t = warm) => h - t * s / 1000;
  const runs = (p) => free(p) < 0;

  const W = 360, H = 326, svg = stage.svg(W, H, 'Reactions as points by their entropy and heat, with a line that divides those that run by themselves from the others');
  const plot = stage.plot({ svg, x: [-SIDE, SIDE], y: [-SIDE, SIDE], box: [10, 12, 350, 314], xStep: 50, yStep: 50, numbers: false });
  const side = plot.inside.add('path', { class: 'd area plain' }), line = plot.inside.add('line', { class: 'c heavy' });
  const over = svg.group();
  over.add('text', { x: 16, y: plot.Y(0) - 8 }, 'less entropy');
  over.add('text', { x: 344, y: plot.Y(0) + 18, class: 'end' }, 'ΔS: more');
  over.add('text', { x: plot.X(0) - 7, y: 26, class: 'end' }, 'ΔH: takes heat in');
  over.add('text', { x: plot.X(0) - 7, y: 309, class: 'end' }, 'gives heat off');
  const points = REAL.map((p) => ({ p, dot: over.add('circle', { cx: plot.X(p.s), cy: plot.Y(p.h), r: 6 }), text: over.add('text', { x: plot.X(p.s) + p.dx, y: plot.Y(p.h) + p.dy }) }));
  const mine = over.add('circle', { r: 11, class: 'e grip' }), mark = over.add('text', { class: 'middle on' }, '?'), ring = over.add('circle', { r: 17, class: 'e halo' });
  const grip = over.add('circle', { r: 9, class: 'c grip' }), halo = over.add('circle', { r: 15, class: 'c halo' });
  /** Where the line meets the edge of the drawing: there it is held. */
  const end = () => { const x = warm > 1000 ? SIDE * 1000 / warm : SIDE; return [x, x * warm / 1000]; };
  function draw() {
    const [x, y] = end(), far = 2, [X, Y] = [(v) => plot.X(v), (v) => plot.Y(v)];
    svg.set(line, { x1: X(-x * far), y1: Y(-y * far), x2: X(x * far), y2: Y(y * far) });
    // Everything under the line: to the lower right.
    svg.set(side, { d: `M${X(-x * far)} ${Y(-y * far)}L${X(x * far)} ${Y(y * far)}L${X(900)} ${Y(-900)}L${X(-x * far)} ${Y(-900)}Z` });
    for (const { p, dot, text } of points) {
      svg.set(dot, { class: runs(p) ? 'd dot' : 'f dot' });
      svg.set(text, { class: `${runs(p) ? 'd' : ''} ${p.way}`, style: runs(p) ? 'font-weight:600' : null }, p.name);
    }
    for (const e of [mine, ring]) svg.set(e, { cx: X(own.s), cy: Y(own.h) });
    svg.set(mark, { x: X(own.s), y: Y(own.h) + 5 });
    for (const e of [grip, halo]) svg.set(e, { cx: X(x), cy: Y(y) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:temperature] ${say(warm, 0)} K | [e:your reaction]: ${runs(own) ? '[d:runs by itself]' : 'doesn\'t run'}`);
  const heat = (t) => { warm = limit(round(t / 10) * 10, 0, HOT); };
  stage.handle({
    at: () => { const [x, y] = end(); return [plot.X(x), plot.Y(y)]; },
    to: (px, py) => heat(1000 * Math.max(plot.yAt(py), 0) / Math.max(plot.xAt(px), 20)),
    axes: [{ label: 'Temperature: how steep the line is', min: 0, max: HOT, step: 10, get: () => warm, set: heat, say: (v) => `${v} kelvin` }],
  });
  // It stays away from the end of the line, so that a finger always gets the one it wants.
  stage.handle({
    at: () => [plot.X(own.s), plot.Y(own.h)], to: (px, py) => { own = { s: limit(plot.xAt(px), -225, 165), h: limit(plot.yAt(py), -225, 160) }; },
    axes: [{ label: 'Entropy of your reaction', min: -225, max: 165, step: 5, get: () => own.s, set: (v) => { own.s = v; } }, { label: 'Heat of your reaction', min: -225, max: 160, step: 5, get: () => own.h, set: (v) => { own.h = v; } }],
  });
  const [lime, steam, ammonia] = REAL;
  const go = (t) => () => { heat(t); stage.update(); };
  return {
    checks: { lime: () => !stage.held && runs(lime), window: () => !stage.held && runs(steam) && runs(ammonia), never: () => !stage.held && own.s < -15 && own.h > 15 },
    solve: { lime: go(1200), window: go(420), never: () => { own = { s: -120, h: 110 }; stage.update(); } },
  };
});
