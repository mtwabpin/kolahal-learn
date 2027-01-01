// A ball of lead in a magnetic field. A finger moves a point in the map of temperature and field: below the curve the resistance is gone, and the
// field lines go round the ball.
visual('engineering-physics-cold-lead', (stage) => {
  const W = 360, H = 322, CX = 180, CY = 68, R = 30, TALL = 62, WARMEST = 7.2, STRONGEST = 80; // K and mT, for lead
  let t = 9, b = 30;
  const most = (k) => (k < WARMEST ? STRONGEST * (1 - (k / WARMEST) ** 2) : 0), without = () => b < most(t) - 1e-9 || (b === 0 && t < WARMEST);
  /** Where the field line that is [y0] from the middle far away passes at [x]: outside the ball, rho² · (1 - R³ / r³) stays the same. */
  function pass(y0, x) {
    let low = Math.max(y0, Math.sqrt(Math.max(0, R * R - x * x))), high = y0 + R + 1;
    for (let k = 0; k < 18; k++) { const y = (low + high) / 2; if (y * y * (1 - R ** 3 / Math.hypot(x, y) ** 3) < y0 * y0) low = y; else high = y; }
    return low;
  }
  const svg = stage.svg(W, H, 'A ball of lead in a magnetic field, and a map of temperature and field with the region where lead is superconducting');
  const clip = svg.add('clipPath', { id: 'lead-view' });
  clip.append(svg.add('rect', { x: 8, y: CY - TALL - 2, width: W - 16, height: 2 * TALL + 4 }));
  const view = svg.group({ 'clip-path': 'url(#lead-view)' });
  const ball = view.add('circle', { cx: CX, cy: CY, r: R }), lines = view.add('path', { class: 'd' }), heads = view.add('path', { class: 'd solid plain' });
  const word = svg.add('text', { x: CX, y: CY + 5, class: 'strong middle' });
  const plot = stage.plot({ svg, x: [0, 10], y: [0, 100], box: [44, 146, 346, 296], xStep: 2, yStep: 20, xName: 'K', yName: 'mT' });
  plot.area(most, 0, WARMEST, 'e area plain');
  plot.curve(most, 'e bold', 0, WARMEST);
  svg.add('text', { x: plot.X(0.5), y: plot.Y(13), class: 'e strong' }, 'superconducting');
  svg.add('text', { x: plot.X(7), y: plot.Y(62), class: 'strong' }, 'normal');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  function draw() {
    const cold = without(), gap = 720 / Math.max(b, 1); // the closer the lines, the stronger the field
    let d = '', h = '';
    for (let y0 = gap / 2; y0 < TALL && b > 0; y0 += gap) for (const s of [-1, 1]) {
      if (cold) for (let i = 0; i <= 42; i++) { const x = -168 + i * 8; d += `${i ? 'L' : 'M'}${CX + x} ${round(CY + s * pass(y0, x), 1)}`; } else d += `M${CX - 168} ${round(CY + s * y0, 1)}H${CX + 168}`;
      const y = round(CY + s * (cold ? pass(y0, 120) : y0), 1);
      h += `M${CX + 126} ${y}l-9 -4v8Z`;
    }
    svg.set(lines, { d: d || 'M0 0' });
    svg.set(heads, { d: h || 'M0 0' });
    svg.set(ball, { class: cold ? 'e solid' : 'f area' });
    svg.set(word, { class: cold ? 'strong middle on' : 'strong middle' }, cold ? 'R = 0' : 'R > 0');
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(t), cy: plot.Y(b) });
  }
  const move = (k, f) => { t = limit(snap(k, 0.1), 1, 10); b = limit(Math.round(f), 0, 100); };
  stage.drawn(draw);
  stage.handle({
    at: () => [plot.X(t), plot.Y(b)], to: (x, y) => move(plot.xAt(x), plot.yAt(y)),
    axes: [
      { label: 'Temperature', min: 1, max: 10, step: 0.1, get: () => t, set: (v) => move(v, b), say: (v) => `${say(v, 1)} K` },
      { label: 'Magnetic field', min: 0, max: 100, step: 1, get: () => b, set: (v) => move(t, v), say: (v) => `${v} mT` },
    ],
  });
  stage.numbers(() => `${say(t, 1)} K, ${b} mT | ${without() ? '**no resistance**, no field inside' : 'an ordinary metal'}`);
  const go = (...to) => () => { move(...to); stage.update(); };
  return {
    checks: { cool: () => without() && b >= 20, back: () => !without() && t >= 3.5 && t <= 4.5 && b < 75, warm: () => without() && b === 0 && t >= 6.9 },
    solve: { cool: go(4, 30), back: go(4, 58), warm: go(7.1, 0) },
  };
});
