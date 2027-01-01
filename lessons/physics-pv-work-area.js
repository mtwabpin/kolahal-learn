// A gas in a cylinder, as a point in the p-V diagram that a finger carries from A to B. The area under the way is the work the gas does: the way counts, not
// only its ends. kPa times liters are joules, and a square of the grid is 50 J.
visual('physics-pv-work-area', (stage) => {
  const A = [1, 300], B = [3, 100], V = [0.5, 4.5], P = [80, 350]; // liters and kPa
  let way = [A];

  // ---- The numbers ----
  const at = () => way.at(-1);
  /** The work done by the gas along the way: each piece is its middle pressure times its step in volume. */
  const work = () => way.slice(1).reduce((w, [v, p], i) => w + (p + way[i][1]) / 2 * (v - way[i][0]), 0);
  /** With this much gas, p · V in joules is the temperature in kelvin. */
  const kelvin = () => at()[0] * at()[1];
  function go(v, p) {
    const q = [limit(v, ...V), limit(p, ...P)], n = way.length, near = ([a, b], [c, d]) => Math.hypot((a - c) * 62, (b - d) / 2) < 2.5;
    if (near(q, way[n - 1]) && n > 1 && near(way[n - 1], way[n - 2])) way[n - 1] = q; // not hundreds of points in one place
    else if (q[0] !== at()[0] || q[1] !== at()[1]) way.push(q);
  }

  // ---- The drawing ----
  const W = 360, H = 318, TOP = 16, LOW = 66;
  const svg = stage.svg(W, H, 'A cylinder with a piston, and under it the diagram of pressure and volume with the path from A to B');
  const fills = svg.group({ style: 'shape-rendering:crispEdges' }), plus = fills.add('path', { class: 'd plain', style: 'fill:var(--c);fill-opacity:.32' }), minus = fills.add('path', { class: 'c plain', style: 'fill:var(--c);fill-opacity:.32' });
  const plot = stage.plot({ svg, x: [0, 5], y: [0, 400], box: [40, 94, 348, 292], xStep: 0.5, yStep: 100, xSay: (v) => (Number.isInteger(v) ? say(v) : ''), yName: 'pressure in kPa', xName: 'volume in L' });
  const { X, Y } = plot;
  // The cylinder stands over the axis: the piston is where the volume is.
  const gas = svg.add('rect', { x: X(0), y: TOP, height: LOW - TOP, class: 'c plain' });
  svg.add('path', { d: `M${X(5)} ${TOP - 3}H${X(0) - 3}V${LOW + 3}H${X(5)}`, class: 'f heavy' });
  const piston = svg.add('rect', { y: TOP, width: 12, height: LOW - TOP, rx: 2, class: 'f solid plain' }), rod = svg.add('path', { class: 'f', style: 'stroke-width:8;stroke-linecap:butt' });
  const plumb = svg.add('path', { class: 'f dashed' }), line = svg.add('path', { class: 'd bold' });
  // The letters stand beside their places, and on the other side when the point comes near.
  const marks = [[A, 'A', -23], [B, 'B', 23]].map(([[v, p], name, dx]) => { svg.add('circle', { cx: X(v), cy: Y(p), r: 5, class: 'e dot' }); return { x: X(v), y: Y(p), dx, e: svg.add('text', { y: Y(p) + 5, class: 'e strong middle' }, name) }; });
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];

  /** The area in thin columns, as often as the way goes over it: to the right it adds, back to the left it takes away again. */
  function columns() {
    const out = { 1: '', '-1': '' };
    for (let x = X(V[0]); x < X(V[1]); x += 2) {
      const v = plot.xAt(x + 1), over = [];
      for (let i = 1; i < way.length; i++) {
        const [[a, p], [b, q]] = [way[i - 1], way[i]];
        if ((a <= v) !== (b <= v)) over.push([p + (q - p) * (v - a) / (b - a), Math.sign(b - a)]);
      }
      over.sort((a, b) => b[0] - a[0]);
      let times = 0;
      over.forEach(([p, s], i) => {
        times += s;
        const low = over[i + 1]?.[0] ?? 0;
        if (times) out[Math.sign(times)] += `M${round(x)} ${round(Y(p), 1)}h2V${round(Y(low), 1)}h-2Z`;
      });
    }
    return out;
  }
  function draw() {
    const [v, p] = at(), area = columns(), x = X(v);
    svg.set(plus, { d: area[1] });
    svg.set(minus, { d: area[-1] });
    svg.set(line, { d: way.map(([a, b], i) => `${i ? 'L' : 'M'}${round(X(a), 1)} ${round(Y(b), 1)}`).join('') });
    svg.set(gas, { width: x - X(0), style: `fill:var(--c);fill-opacity:${round(0.08 + 0.6 * limit(kelvin() / 1400, 0, 1))}` });
    svg.set(piston, { x });
    svg.set(rod, { d: `M${x + 12} ${(TOP + LOW) / 2}H${W - 4}` });
    // It leaves out the name of the axis, which it would cross.
    svg.set(plumb, { d: x < X(0) + 100 ? `M${x} ${LOW + 6}V90M${x} 110V${Y(p)}` : `M${x} ${LOW + 6}V${Y(p)}` });
    for (const m of marks) svg.set(m.e, { x: m.x + (Math.hypot(m.x + m.dx - x, m.y - Y(p)) < 22 ? -m.dx : m.dx) });
    for (const g of grip) svg.set(g, { cx: x, cy: Y(p) });
  }
  stage.drawn(draw);
  const signed = (w) => `${Math.round(w) > 0 ? '+' : ''}${say(Math.round(w))}`;
  stage.numbers(() => `[d:Work] by the gas: **${signed(work())} J** | ${Math.round(at()[1])} kPa · ${say(at()[0], 2)} L | ${Math.round(kelvin())} K`);
  const close = (v, p, [a, b]) => Math.hypot(X(v) - X(a), Y(p) - Y(b)) < 10;
  stage.handle({
    at: () => [X(at()[0]), Y(at()[1])],
    to: (x, y) => { const q = [plot.xAt(x), plot.yAt(y)], end = [A, B].find((e) => close(...q, e)); go(...(end ?? q)); },
    axes: [
      { label: 'Volume', min: V[0], max: V[1], step: 0.1, get: () => at()[0], set: (v) => go(v, at()[1]), say: (v) => `${say(v, 1)} liters` },
      { label: 'Pressure', min: P[0], max: P[1], step: 10, get: () => at()[1], set: (p) => go(at()[0], p), say: (p) => `${say(p, 0)} kilopascals` },
    ],
  });
  const reset = () => { way = [A]; };
  stage.buttons([['Start again at A', reset]]);
  const there = () => !stage.held && Math.abs(at()[0] - B[0]) < 0.06 && Math.abs(at()[1] - B[1]) < 6;
  const take = (...list) => () => { way = [A, ...list, B]; stage.update(); };
  const walk = (...list) => async (film) => { await film.press('Start again at A'); for (const q of list) await film.set(0, ...q); await film.wait(0.6); };
  return {
    checks: { there, much: () => there() && work() >= 500, little: () => there() && work() <= 250 },
    solve: { there: take(), much: take([1, 340], [3, 300]), little: take([1, 100]) },
    film: { there: async (film) => { await film.set(0, ...B); }, much: walk([3, 300], B), little: walk([1, 100], B) },
  };
});
