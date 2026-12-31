// How far a star is: the finger carries the Earth to the other side of its way around the Sun, and a near star moves against
// the far ones. The star itself can be pulled away, and then it moves less.
visual('physics-star-shift', (stage) => {
  let side = -1, far = 2; // side: -1 in January to 1 in July; far: in parsecs
  const LY = 3.26;
  /** The parallax in arcseconds: the angle between the lines from the Sun and from the Earth. That is what a parsec is made for. */
  const angle = () => 1 / far;
  const moved = () => (side + 1) * angle(), months = () => Math.acos(limit(-side, -1, 1)) / Math.PI * 6;

  const W = 360, H = 330, X = 180, BASE = 292, WIDE = 104, PC = 25, SKY = 84, SCALE = 100;
  const svg = stage.svg(W, H, 'Above, a star among far stars as a telescope shows it. Below, the Earth beside the Sun and its line of sight to the star');
  // ---- What the telescope shows ----
  svg.add('rect', { x: 10, y: 0, width: 340, height: SKY, rx: 12, style: 'fill:#0d1024;stroke:none' });
  for (const [x, y, r] of [[38, 22, 1.6], [66, 60, 1.2], [104, 30, 2], [131, 68, 1.3], [158, 18, 1.4], [205, 62, 1.8], [226, 24, 1.2], [262, 50, 2], [297, 20, 1.5], [322, 66, 1.4], [84, 12, 1]]) svg.add('circle', { cx: x, cy: y, r, style: 'fill:#fff;stroke:none' });
  const old = svg.add('circle', { cy: 42, r: 6, style: 'stroke:#ffd75e;stroke-dasharray:2 4' }), gap = svg.add('path', { style: 'stroke:#ffd75e;stroke-width:1.5' });
  const shown = svg.add('circle', { cy: 42, r: 6, style: 'fill:#ffd75e;stroke:none' });
  svg.add('text', { x: 20, y: SKY + 17 }, 'in the telescope');

  // ---- The Earth, the Sun and the star ----
  svg.add('ellipse', { cx: X, cy: BASE, rx: WIDE, ry: 13, class: 'f dashed' });
  const first = svg.add('path', { class: 'f dashed' }), upright = svg.add('path', { class: 'f' }), sight = svg.add('path', { class: 'a bold' });
  const wedge = svg.add('path', { class: 'c area bold' }), p = svg.add('text', { class: 'c strong middle' }, 'p');
  svg.add('circle', { cx: X, cy: BASE, r: 9, class: 'b solid' });
  svg.add('text', { x: X, y: BASE + 32, class: 'b middle' }, 'Sun');
  svg.add('text', { x: X - WIDE, y: BASE + 32, class: 'middle' }, 'January');
  svg.add('text', { x: X + WIDE, y: BASE + 32, class: 'middle' }, 'July');
  const earth = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];
  const star = [svg.add('circle', { cx: X, r: 14, class: 'b halo' }), svg.add('circle', { cx: X, r: 8, class: 'b grip' })];
  const name = svg.add('text', { x: X + 24, class: 'b' });
  const at = () => [X + side * WIDE, BASE + 13 * Math.sqrt(1 - side * side)], top = () => BASE - far * PC;

  function draw() {
    const [ex, ey] = at(), y = top(), now = X - side * angle() * SCALE, then = X + angle() * SCALE;
    svg.set(old, { cx: then });
    svg.set(shown, { cx: now });
    svg.set(gap, { d: then - now > 16 ? `M${then - 8} 42H${now + 8}` : '' });
    /** The line of sight from x, y through the star and on. */
    const through = (x, z) => { const l = Math.hypot(X - x, y - z), k = 1 + Math.min(70, (y - SKY - 26) / (z - y) * l) / l; return `M${x} ${z}L${X + (X - x) * (k - 1)} ${z + (y - z) * k}`; };
    svg.set(sight, { d: through(ex, ey) });
    svg.set(first, { d: through(X - WIDE, BASE) });
    svg.set(upright, { d: `M${X} ${BASE}V${y}` });
    const a = Math.atan2(ex - X, ey - y), r = 34;
    svg.show(wedge, Math.abs(a) > 0.12);
    svg.show(p, Math.abs(a) > 0.3);
    svg.set(wedge, { d: `M${X} ${y}V${y + r}A${r} ${r} 0 0 ${a > 0 ? 0 : 1} ${X + r * Math.sin(a)} ${y + r * Math.cos(a)}Z` });
    svg.set(p, { x: X + (r + 13) * Math.sin(a / 2), y: y + (r + 13) * Math.cos(a / 2) + 4 });
    for (const e of earth) svg.set(e, { cx: ex, cy: ey });
    for (const e of star) svg.set(e, { cy: y });
    svg.set(name, { y: y + 5 }, `${say(far, 1)} pc ≈ ${say(far * LY, 1)} light-years`);
  }
  stage.drawn(draw);
  stage.numbers(() => `${side === -1 ? 'In January' : side === 1 ? '6 months later' : `≈ ${say(months(), 0)} months later`} | the star has moved ${is(moved(), 2).replace('= ', '')}″ | [c:p] ${is(angle(), 2)}″`);
  stage.handle({
    at, way: 'sideways', to: (x) => { side = limit((x - X) / WIDE, -1, 1); if (Math.abs(side) > 0.96) side = Math.sign(side); },
    axes: [{ label: 'The Earth, from January to July', min: -1, max: 1, step: 0.1, get: () => side, set: (v) => { side = v; }, say: () => `${say(months(), 0)} months later` }],
  });
  stage.handle({
    at: () => [X, top()], way: 'upright', to: (x, y) => { far = snap(limit((BASE - y) / PC, 2, 7), 0.1); },
    axes: [{ label: 'Distance of the star', min: 2, max: 7, step: 0.1, get: () => far, set: (v) => { far = snap(v, 0.1); }, say: (v) => `${say(v, 1)} parsecs` }],
  });
  return {
    checks: { across: () => side > 0.95, half: () => side > 0.95 && Math.abs(far - 4) < 0.11, sirius: () => Math.abs(angle() - 0.38) < 0.011 },
    solve: { across: () => { side = 1; stage.update(); }, half: () => { side = 1; far = 4; stage.update(); }, sirius: () => { far = 2.6; stage.update(); } },
  };
});
