// The sum of an arithmetic sequence: a staircase and its copy, which a finger turns by half a turn, make a rectangle.
visual('math-seq-two-staircases', (stage) => {
  const W = 360, H = 306, PX = 180, PY = 168;
  let first = 1, step = 1, count = 6, turn = 0; // turn in degrees, 0 to 180
  const term = (k) => first + (k - 1) * step, last = () => term(count), high = () => first + last();
  const sum = () => count * high() / 2, fits = () => turn === 180;
  const terms = () => Array.from({ length: count }, (_, i) => term(i + 1)).join(' + ');

  // The hinge is halfway between the two staircases, so half a turn about it brings the copy exactly on top of the first one.
  // As large as the turn and the rectangle have room for.
  const cell = () => Math.min(150 / (count + 0.5), 150 / Math.hypot(count, last() - high() / 2), 216 / high());
  const wide = () => count * cell(), floor = () => PY + high() * cell() / 2;
  const svg = stage.svg(W, H, 'Two equal staircases of squares. The second one turns about a point between them');
  const base = svg.group(), copy = svg.group(), marks = svg.group();
  svg.add('circle', { cx: PX, cy: PY, r: 4, class: 'f dot' });
  const path = svg.add('path', { class: 'b dashed' }), dots = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];

  /** Where the grip is before the turn, seen from the hinge: on top of the copy's last column. */
  const arm = () => { const c = cell(), x = count * c, y = floor() - last() * c - PY; return { r: Math.hypot(x, y), from: Math.atan2(-y, x) * 180 / Math.PI }; };
  const spot = (t = turn) => { const { r, from } = arm(), a = (from + t) * Math.PI / 180; return [PX + r * Math.cos(a), PY - r * Math.sin(a)]; };
  const to = (v) => { const t = limit(v, 0, 180); turn = t > 172 ? 180 : t < 4 ? 0 : t; };

  function stairs(into, left, className) {
    const c = cell();
    for (let k = 1; k <= count; k++) for (let j = 0; j < term(k); j++) {
      into.add('rect', { x: left + (k - 1) * c + 0.75, y: floor() - (j + 1) * c + 0.75, width: c - 1.5, height: c - 1.5, rx: 2, class: `${className} area` });
    }
  }
  function draw() {
    const c = cell(), left = PX - c / 2 - wide(), top = floor() - high() * c;
    for (const g of [base, copy, marks]) g.clear();
    stairs(base, left, 'a');
    stairs(copy, PX + c / 2, 'b');
    svg.set(copy.root, { transform: `rotate(${-turn} ${PX} ${PY})` });
    for (let k = 1; k <= count; k++) marks.add('text', { x: left + (k - 0.5) * c, y: floor() + 18, class: 'a strong middle' }, term(k));
    const [x, y] = spot(), [x2, y2] = spot(180), r = arm().r;
    svg.set(path, { d: turn > 150 ? '' : `M${x} ${y}A${r} ${r} 0 0 0 ${x2} ${y2}` });
    for (const d of dots) svg.set(d, { cx: x, cy: y });
    if (fits()) {
      marks.add('rect', { x: left, y: top, width: wide(), height: high() * c, rx: 2, style: 'stroke:var(--text)', class: 'bold' });
      marks.add('text', { x: left + wide() / 2, y: top - 10, class: 'strong middle' }, `${count} wide`);
      const mid = PX + c / 2 + 16;
      [[`${first} + ${last()} = ${high()} high`, 'strong', -20], [`${count} · ${high()} = ${count * high()} squares`, 'strong', 14], [`half of them: ${sum()}`, 'a strong', 38]]
        .forEach(([t, className, dy]) => marks.add('text', { x: mid, y: PY + dy, class: className }, t));
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${terms()}]${fits() ? ` = **${sum()}**` : ' = ?'}`);
  stage.handle({
    at: () => spot(),
    to: (x, y) => {
      // From −90° to 270°, so that a finger a little below either end stays at that end.
      let t = Math.atan2(PY - y, x - PX) * 180 / Math.PI - arm().from;
      while (t < -90) t += 360;
      while (t >= 270) t -= 360;
      to(t);
    },
    axes: [{ label: 'Turn the second staircase', min: 0, max: 180, step: 5, get: () => turn, set: to, say: (v) => `${Math.round(v)}°` }],
  });
  stage.stepper({ label: 'First column', color: 'a', min: 1, max: 3, get: () => first, set: (v) => { first = v; } });
  stage.stepper({ label: 'Each higher by', color: 'a', min: 0, max: 2, get: () => step, set: (v) => { step = v; } });
  stage.stepper({ label: 'Columns', color: 'a', min: 2, max: 6, get: () => count, set: (v) => { count = v; } });
  const set = (a, d, n) => () => { [first, step, count, turn] = [a, d, n, 180]; stage.update(); };
  return {
    checks: { turned: fits, five: () => fits() && first === 3 && step === 2 && count === 5, twenty: () => fits() && sum() === 20 },
    solve: { turned: set(1, 1, 6), five: set(3, 2, 5), twenty: set(2, 2, 4) },
  };
});
