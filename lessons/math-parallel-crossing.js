// One line across two others: the angles at both crossings are the same only while the two lines are parallel.
visual('math-parallel-crossing', (stage) => {
  const X = 180, UP = 88, LOW = 208, MID = 148, HAND = 24, R = 24, FAR = 43, rad = (d) => d * Math.PI / 180;
  let across = 70, tilt = 8; // the crossing line over the upper one, and the lower line, both in degrees
  const lower = () => across - tilt;
  const svg = stage.svg(360, 290, 'Two lines, one above the other, and a third line that crosses both');
  const angles = [0, 1].map(() => [0, 1, 2, 3].map(() => svg.add('path', { class: 'area plain' })));
  svg.add('line', { x1: 8, x2: 352, y1: UP, y2: UP, class: 'bold', style: 'stroke:var(--text)' });
  const line = svg.add('line', { class: 'bold', style: 'stroke:var(--text)' }), cross = svg.add('line', { class: 'e bold' });
  const signs = [UP, LOW].map((y) => svg.add('path', { d: `M28 ${y - 6}l8 6l-8 6`, class: 'f bold' })); // the sign for parallel
  const words = [0, 1].map(() => [0, 1].map(() => svg.add('text', { class: 'strong middle' })));
  const grips = ['e', 'd'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const p = (q, d, r) => [q[0] + r * Math.cos(rad(d)), q[1] - r * Math.sin(rad(d))], n = (q) => q.map((v) => round(v, 1)).join(' ');
  const wedge = (q, from, to) => `M${n(q)}L${n(p(q, from, R))}A${R} ${R} 0 0 0 ${n(p(q, to, R))}Z`;
  const overX = (y) => X + (MID - y) / Math.tan(rad(across)); // where the crossing line is at the height y
  /** Where the crossing line meets the lower one. */
  function crossing() {
    const [cx, cy, tx] = [Math.cos(rad(across)), Math.sin(rad(across)), Math.tan(rad(tilt))], k = (MID - LOW) / (cy - cx * tx);
    return [X + k * cx, MID - k * cy];
  }
  const hand = () => [X + 140 * Math.cos(rad(tilt)), LOW - 140 * Math.sin(rad(tilt))];
  stage.drawn(() => {
    const level = tilt === 0, far = 172 / Math.cos(rad(tilt));
    svg.set(line, { x1: X - far * Math.cos(rad(tilt)), y1: LOW + far * Math.sin(rad(tilt)), x2: X + far * Math.cos(rad(tilt)), y2: LOW - far * Math.sin(rad(tilt)) });
    svg.set(cross, { x1: overX(HAND), y1: HAND, x2: overX(282), y2: 282 });
    for (const s of signs) svg.show(s, level);
    [[[overX(UP), UP], 0], [crossing(), tilt]].forEach(([q, base], i) => {
      // The same color only for the same size: gray where the lower angles are others.
      const colors = i && !level ? ['f', 'f'] : ['a', 'b'], edges = [base, across, base + 180, across + 180, base + 360];
      angles[i].forEach((w, k) => svg.set(w, { d: wedge(q, edges[k], edges[k + 1]), class: `${colors[k % 2]} area plain` }));
      words[i].forEach((t, k) => { const [x, y] = p(q, (edges[k] + edges[k + 1]) / 2, FAR); svg.set(t, { x, y: y + 5, class: `${i && !level ? '' : colors[k]} strong middle` }, `${edges[k + 1] - edges[k]}°`); });
    });
    svg.set(grips[0].root, { transform: `translate(${n([overX(HAND), HAND])})` });
    svg.set(grips[1].root, { transform: `translate(${n(hand())})` });
  });
  stage.numbers(() => `above [a:${across}°] and [b:${180 - across}°] | below ${tilt ? `${lower()}° and ${180 - lower()}°` : `[a:${lower()}°] and [b:${180 - lower()}°]`}`);
  const setAcross = (d) => { across = limit(Math.round(d), 50, 130); }, setTilt = (d) => { tilt = limit(Math.round(d), -14, 14); };
  stage.handle({ at: () => [overX(HAND), HAND], to: (x) => setAcross(Math.atan2(MID - HAND, x - X) * 180 / Math.PI), way: 'sideways',
    axes: [{ label: 'Angle of the crossing line', min: 50, max: 130, step: 1, get: () => across, set: setAcross, say: () => `${across} degrees above, ${lower()} degrees below` }] });
  stage.handle({ at: hand, to: (x, y) => setTilt(Math.atan2(LOW - y, x - X) * 180 / Math.PI), way: 'upright',
    axes: [{ label: 'Tilt of the lower line', min: -14, max: 14, step: 1, get: () => tilt, set: setTilt, say: () => `${across} degrees above, ${lower()} degrees below` }] });
  const set = (a, t) => () => { [across, tilt] = [a, t]; stage.update(); };
  return {
    checks: { same: () => tilt === 0, sixty: () => tilt === 0 && across === 60, meet: () => Math.abs(tilt) === 10 },
    solve: { same: set(70, 0), sixty: set(60, 0), meet: set(60, 10) },
  };
});
