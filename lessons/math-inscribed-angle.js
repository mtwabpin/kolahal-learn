// Angles in a circle: the angle at a point of the rim is half the angle at the middle, wherever that point is.
visual('math-inscribed-angle', (stage) => {
  const X = 180, Y = 150, R = 112, NEAR = 30; // two points stay so many degrees apart
  let a = 210, b = 320, p = 150, went = [0, 0]; // in degrees, 0 to the right and 90 up. went: from where to where p has been
  const mod = (d) => ((d % 360) + 360) % 360, rad = (d) => d * Math.PI / 180, far = (d, e) => { const v = mod(d - e); return Math.min(v, 360 - v); };
  const at = (d, r = R) => [X + r * Math.cos(rad(d)), Y - r * Math.sin(rad(d))];
  /** Whether P is on the arc from B on to A, the one not between the two arms at the middle. */
  const outside = () => mod(p - b) < mod(a - b);
  /** The angle at the middle over the arc that P doesn't lie on, and the one at P, both in degrees. */
  const central = () => (outside() ? mod(b - a) : mod(a - b)), rim = () => central() / 2;
  /** The place nearest to d that isn't too close to the others. A point can jump over another. */
  function free(d, others) {
    for (let k = 0; k < 180; k++) for (const v of [d + k, d - k]) if (others.every((o) => far(v, o) >= NEAR)) return mod(v);
    return d;
  }
  const setP = (d) => { p = free(Math.round(d), [a, b]); if (outside()) went = [Math.min(went[0], mod(p - b)), Math.max(went[1], mod(p - b))]; };
  const again = () => { went = [mod(p - b), mod(p - b)]; };
  // A stays on the left of the middle's foot and B on the right, so that nothing turns over.
  // It catches where A and B are the ends of a diameter.
  const setA = (d) => { d = mod(d); if (Math.abs(mod(b - d) - 180) < 3) d = b - 180; a = free(limit(Math.round(mod(d)), 140, 255), [p]); again(); };
  const setB = (d) => { let v = Math.round(mod(d)); if (v < 90) v += 360; if (Math.abs(v - a - 180) < 3) v = a + 180; b = mod(free(limit(v, 285, 400), [p])); again(); };
  again();

  const svg = stage.svg(360, 304, 'A circle with two points A and B, a point P on the rim, and the angles at P and at the middle');
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'f bold' });
  const arc = svg.add('path', { class: 'b heavy' }), base = svg.add('path', { class: 'f dashed' });
  const wide = svg.add('path', { class: 'b area' }), slim = svg.add('path', { class: 'a area' });
  const arms = svg.add('path', { class: 'b bold' }), lines = svg.add('path', { class: 'a bold' });
  svg.add('circle', { cx: X, cy: Y, r: 4, class: 'b solid' });
  const middle = svg.add('text', { class: 'middle' }, 'M');
  const wideText = svg.add('text', { class: 'b strong middle' }), slimText = svg.add('text', { class: 'a strong middle' });
  const points = [['A', 'f'], ['B', 'f'], ['P', 'e']].map(([name, c]) => {
    const g = svg.group();
    g.add('circle', { r: 14, class: `${c} halo` });
    g.add('circle', { r: 8, class: `${c} grip` });
    return { g, text: svg.add('text', { class: `${c === 'e' ? 'e ' : ''}strong middle` }, name) };
  });
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const heading = (q, r) => Math.atan2(q[1] - r[1], r[0] - q[0]) * 180 / Math.PI;
  /** A piece of a disc around q, r wide, from one direction to another. */
  const wedge = (q, r, from, to) => { const e = (d) => [q[0] + r * Math.cos(rad(d)), q[1] - r * Math.sin(rad(d))]; return `M${n(q)}L${n(e(from))}A${r} ${r} 0 ${mod(to - from) > 180 ? 1 : 0} 0 ${n(e(to))}Z`; };
  stage.drawn(() => {
    const [A, B, P, O] = [at(a), at(b), at(p), [X, Y]], [from, to] = outside() ? [a, b] : [b, a];
    svg.set(arc, { d: `M${n(at(from))}A${R} ${R} 0 ${mod(to - from) > 180 ? 1 : 0} 0 ${n(at(to))}` });
    svg.set(arms, { d: `M${n(A)}L${n(O)}L${n(B)}` });
    svg.set(lines, { d: `M${n(A)}L${n(P)}L${n(B)}` });
    svg.set(base, { d: `M${n(P)}L${n(at(p + 180))}` });
    svg.set(wide, { d: wedge(O, 26, from, to) });
    const [s, e] = [heading(P, at(from)), heading(P, at(to))], m = rad(s + mod(e - s) / 2), w = rad(from + mod(to - from) / 2);
    svg.set(slim, { d: wedge(P, 34, s, e) });
    svg.set(wideText, { x: X + 47 * Math.cos(w), y: Y - 47 * Math.sin(w) + 5 }, `${central()}°`);
    svg.set(middle, { x: X - 16 * Math.cos(w), y: Y + 16 * Math.sin(w) + 5 });
    svg.set(slimText, { x: P[0] + 56 * Math.cos(m), y: P[1] - 56 * Math.sin(m) + 5 }, `${say(rim(), 1)}°`);
    [[a, A], [b, B], [p, P]].forEach(([d, q], i) => {
      svg.set(points[i].g.root, { transform: `translate(${n(q)})` });
      const [x, y] = at(d, R + 25);
      svg.set(points[i].text, { x, y: y + 5 });
    });
  });
  stage.numbers(() => `[b:at the middle ${central()}°] | [a:at P ${say(rim(), 1)}°]`);
  const angle = (x, y) => Math.atan2(Y - y, x - X) * 180 / Math.PI;
  for (const [name, get, set] of [['A', () => a, setA], ['B', () => b, setB], ['P', () => p, setP]]) {
    stage.handle({ at: () => at(get()), to: (x, y) => set(angle(x, y)), axes: [{ label: `Point ${name} on the circle`, min: 0, max: 359, step: 1, get, set, say: () => `the angle at P is ${say(rim(), 1)}°` }] });
  }
  return {
    checks: { wander: () => outside() && went[1] - went[0] >= 100, half: () => outside() && central() === 180, other: () => !outside() },
    solve: {
      wander: () => { setP(150); setP(30); stage.update(); },
      half: () => { setP(60); setB(320); setA(140); stage.update(); },
      other: () => { setP(265); stage.update(); },
    },
  };
});
