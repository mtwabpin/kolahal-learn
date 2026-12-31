// The angles of a triangle between two parallel lines: its lower corners are torn off and laid beside the upper one.
visual('math-torn-corners', (stage) => {
  const TOP = 92, FOOT = 236, A = [70, FOOT], B = [290, FOOT], R = 60, HOLD = 50;
  let tip = 150; // where the upper corner is
  const torn = [0, 0]; // how far each lower corner is on its way up, 0 to 1
  const C = () => [tip, TOP], DEG = 180 / Math.PI;
  /** The angles at A, B and C, in degrees. */
  function angles() {
    const a = Math.atan2(FOOT - TOP, tip - A[0]) * DEG, b = Math.atan2(FOOT - TOP, B[0] - tip) * DEG;
    return [a, b, 180 - a - b];
  }
  /** Rounded to whole degrees that still add up to 180. */
  const whole = () => { const [a, b] = angles().map(Math.round); return [a, b, 180 - a - b]; };
  /** Half a turn about the middle of a side lays the corner exactly beside the upper one. */
  const middle = (i) => { const p = i ? B : A; return [(p[0] + tip) / 2, (FOOT + TOP) / 2]; };
  const turned = ([x, y], [mx, my], t) => { const a = Math.PI * t, [dx, dy] = [x - mx, y - my]; return [mx + dx * Math.cos(a) - dy * Math.sin(a), my + dx * Math.sin(a) + dy * Math.cos(a)]; };
  // Each goes up on the outer side of the triangle.
  const way = (i) => (i ? -1 : 1);
  // Where a finger holds a piece: far enough from its tip, so that above it isn't on the point of the upper corner.
  const heart = (i) => { const p = i ? B : A, a = angles()[i] / 2 / DEG; return [p[0] + (i ? -1 : 1) * HOLD * Math.cos(a), p[1] - HOLD * Math.sin(a)]; };
  const place = (i) => turned(heart(i), middle(i), way(i) * torn[i]);

  const svg = stage.svg(360, 280, 'A triangle between two parallel lines, with a colored piece in each corner');
  for (const y of [TOP, FOOT]) {
    svg.add('line', { x1: 8, x2: 352, y1: y, y2: y, class: 'f bold' });
    svg.add('path', { d: `M330 ${y - 6}l8 6l-8 6`, class: 'f bold' }); // the sign for parallel
  }
  const long = [0, 1].map(() => svg.add('line', { class: 'f dashed' }));
  const opposite = ['a', 'b'].map((c) => svg.add('path', { class: `${c} bold` })), signs = ['a', 'b'].map((c, i) => svg.add('text', { class: `${c} strong middle` }, i ? 'β' : 'α'));
  const body = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const holes = ['a', 'b'].map((c) => svg.add('path', { class: `${c} dashed` })), third = svg.add('path', { class: 'c area' });
  const pieces = ['a', 'b'].map((c) => svg.add('path', { class: `${c} area` }));
  const thirdName = svg.add('text', { class: 'c strong middle' }, 'γ');
  const grips = ['a', 'b', 'e'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const names = ['a', 'b'].map((c) => svg.add('text', { y: FOOT + 24, class: `${c} strong middle` }));
  const n = (v) => round(v, 1);
  /** A piece of a disc around p, from one angle to another, in degrees with 0 to the right and 90 up. */
  const wedge = (p, from, to, r = R) => [p, ...[from, to].map((d) => [p[0] + r * Math.cos(d / DEG), p[1] - r * Math.sin(d / DEG)])];
  const path = ([p, q, s], r = R) => `M${p.map(n).join(' ')}L${q.map(n).join(' ')}A${r} ${r} 0 0 0 ${s.map(n).join(' ')}Z`;
  stage.drawn(() => {
    const [a, b] = angles(), shown = whole(), corners = [wedge(A, 0, a), wedge(B, 180 - b, 180)];
    svg.set(body, { d: `M${A.join(' ')}L${C().join(' ')}L${B.join(' ')}Z` });
    [A, B].forEach((p, i) => {
      // The side goes on over the upper line, to where the same angle comes up a second time.
      const l = Math.hypot(tip - p[0], TOP - FOOT), k = 58 / l;
      svg.set(long[i], { x1: tip, y1: TOP, x2: tip + (tip - p[0]) * k, y2: TOP + (TOP - FOOT) * k });
      svg.set(holes[i], { d: torn[i] ? path(corners[i]) : '' });
      svg.set(pieces[i], { d: path(corners[i].map((q) => turned(q, middle(i), way(i) * torn[i]))) });
      const up = torn[i] === 1, w = i ? wedge(C(), 180 - b, 180, 30) : wedge(C(), 0, a, 30);
      svg.set(opposite[i], { d: up ? path(w, 30) : '' });
      const m = (i ? 180 - b / 2 : a / 2) / DEG;
      svg.set(signs[i], { x: tip + 46 * Math.cos(m), y: TOP - 46 * Math.sin(m) + 5 });
      svg.show(signs[i], up);
      svg.set(grips[i].root, { transform: `translate(${place(i).map(n).join(' ')})` });
      svg.set(names[i], { x: p[0] }, `${i ? 'β' : 'α'} = ${shown[i]}°`);
    });
    svg.set(third, { d: path(wedge(C(), 180 + a, 360 - b)) });
    const m = (180 + a + (180 - a - b) / 2) / DEG;
    svg.set(thirdName, { x: tip + 40 * Math.cos(m), y: TOP - 40 * Math.sin(m) + 5 });
    svg.set(grips[2].root, { transform: `translate(${tip} ${TOP})` });
  });
  stage.numbers(() => { const [a, b, c] = whole(); return `[a:α ${a}°] + [b:β ${b}°] + [c:γ ${c}°] = **180°**`; });
  const setTip = (v) => { v = limit(v, 84, 276); tip = Math.abs(v - 180) < 3 ? 180 : v; };
  const setTorn = (i, t) => { torn[i] = t < 0.1 ? 0 : t > 0.75 ? 1 : t; };
  [0, 1].forEach((i) => stage.handle({
    at: () => place(i),
    // How far the finger is along the straight way from below to above. The piece itself goes around in a half circle.
    to: (x, y) => {
      const [p, q] = [heart(i), turned(heart(i), middle(i), 1)], d = [q[0] - p[0], q[1] - p[1]];
      const along = limit(((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1);
      setTorn(i, Math.acos(1 - 2 * along) / Math.PI);
    },
    axes: [{ label: `The torn corner ${i ? 'beta' : 'alpha'}, from below to above`, min: 0, max: 1, step: 0.2, get: () => torn[i], set: (v) => setTorn(i, v), say: (v) => (v === 1 ? 'beside the upper corner' : v ? 'on its way' : 'in its place') }],
  }));
  stage.handle({
    at: C, to: setTip, way: 'sideways',
    axes: [{ label: 'The upper corner', min: 84, max: 276, step: 2, get: () => tip, set: setTip, say: () => `gamma is ${whole()[2]}°` }],
  });
  const set = (x, up) => () => { tip = x; if (up) torn[0] = torn[1] = 1; stage.update(); };
  return {
    checks: {
      line: () => torn[0] === 1 && torn[1] === 1,
      steep: () => angles()[0] >= 75,
      equal: () => tip === 180,
    },
    solve: { line: set(150, true), steep: set(96), equal: set(180) },
  };
});
