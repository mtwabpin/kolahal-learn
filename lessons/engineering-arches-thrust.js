// The right half of a round stone arch under its own weight, and one of its lines of thrust. A finger chooses where the line passes the top joint and the foot.
visual('engineering-arches-thrust', (stage) => {
  // Meters. The middle line of the arch has a radius of 5 m. c and s are where the line passes the joint at the top and the one at the foot, from the center.
  const R = 5, UNIT = 50, OX = 56, OY = 296, Q = Math.PI / 2, N = 90;
  let thick = 0.8, c = 4.72, s = 4.74;
  const inner = () => R - thick / 2, outer = () => R + thick / 2;
  /** The weight from the top to the angle a, and its moment about the center: of a piece of a ring, with the weight of stone as 1. */
  const weight = (a) => a * (outer() ** 2 - inner() ** 2) / 2, moment = (a) => (outer() ** 3 - inner() ** 3) / 3 * (1 - Math.cos(a));
  /** The push to the side that makes the line pass through c and s: moments about the center of the half arch. */
  const push = () => (s * weight(Q) - moment(Q)) / c;
  /** How far from the center the line crosses the joint at the angle a. */
  const radius = (a) => { const h = push(), w = weight(a); return (c * h + moment(a)) / (w * Math.sin(a) + h * Math.cos(a)); };
  const angles = Array.from({ length: N + 1 }, (_, i) => i / N * Q), fits = (r) => r <= outer() + 0.004 && r >= inner() - 0.004;
  const inside = () => angles.every((a) => fits(radius(a))), share = () => push() / weight(Q);

  const svg = stage.svg(360, 316, 'The right half of a round arch of stones, with a line of thrust from the top joint to the foot');
  const spot = (r, a) => [OX + r * UNIT * Math.sin(a), OY - r * UNIT * Math.cos(a)], at = (r, a) => spot(r, a).map((v) => round(v, 1)).join(' ');
  const band = svg.add('path', { class: 'f area' }), joints = svg.add('path', { class: 'f' });
  svg.add('path', { d: `M${OX} 12V${OY}`, class: 'grid' });
  svg.add('path', { d: `M240 ${OY}H356`, class: 'f bold' });
  const bad = svg.add('path', { class: 'c heavy' }), good = svg.add('path', { class: 'a heavy' }), arrow = svg.arrow('a heavy');
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const says = svg.add('text', { x: 138, y: 200, class: 'strong middle' });
  svg.add('text', { x: 138, y: 222, class: 'middle' }, 'the other half');
  svg.add('text', { x: 138, y: 239, class: 'middle' }, 'is its mirror image');

  function draw() {
    const [i, o] = [inner(), outer()];
    svg.set(band, { d: `M${at(i, 0)}L${at(o, 0)}A${o * UNIT} ${o * UNIT} 0 0 1 ${at(o, Q)}L${at(i, Q)}A${i * UNIT} ${i * UNIT} 0 0 0 ${at(i, 0)}Z` });
    svg.set(joints, { d: Array.from({ length: 8 }, (_, k) => `M${at(i, (k + 1) * Q / 9)}L${at(o, (k + 1) * Q / 9)}`).join('') });
    const rs = angles.map(radius), whole = rs.map((r, k) => `${k ? 'L' : 'M'}${at(r, angles[k])}`).join('');
    let d = '', on = false;
    rs.forEach((r, k) => { const f = fits(r); if (f) d += `${on ? 'L' : 'M'}${at(r, angles[k])}`; on = f; });
    svg.set(bad, { d: whole });
    svg.set(good, { d: d || 'M0 0' });
    const y = OY - c * UNIT;
    arrow.to(38 - share() * 75, y, 40, y, 10);
    [[OX, y], [OX + s * UNIT, OY]].forEach(([x, v], k) => { for (const g of grips[k]) svg.set(g, { cx: x, cy: v }); });
    svg.set(says, {}, inside() ? 'The line fits' : 'The line leaves the stones');
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Push] to the side: ${is(share() * 100, 0)}% of the weight of this half`);
  const near = (v) => limit(snap(v, 0.02), snap(inner() - 0.1, 0.02), snap(outer() + 0.1, 0.02));
  const axis = (label, get, set) => [{ label, min: 4.4, max: 5.6, step: 0.02, get, set, say: (v) => `${say(v, 2)} m from the center` }];
  stage.handle({ at: () => [OX, OY - c * UNIT], way: 'upright', to: (x, y) => { c = near((OY - y) / UNIT); }, axes: axis('Line at the top joint', () => c, (v) => { c = near(v); }) });
  stage.handle({ at: () => [OX + s * UNIT, OY], way: 'sideways', to: (x) => { s = near((x - OX) / UNIT); }, axes: axis('Line at the foot', () => s, (v) => { s = near(v); }) });
  stage.slider({ label: 'Thickness of the stones', min: 0.5, max: 1, step: 0.02, get: () => thick, set: (v) => { thick = round(v); c = near(c); s = near(s); }, say: (v) => `${say(v, 2)} m` });
  const put = (a, b, t) => () => { thick = t; c = a; s = b; stage.update(); };
  return {
    checks: {
      fits: () => !stage.held && inside(),
      least: () => !stage.held && inside() && Math.abs(thick - 0.8) < 0.001 && share() <= 0.365,
      thin: () => !stage.held && inside() && thick <= 0.601,
    },
    solve: { fits: put(5.2, 5.2, 0.8), least: put(5.38, 5.06, 0.8), thin: put(5.26, 5.26, 0.6) },
  };
});
