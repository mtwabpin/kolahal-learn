// A person on a turning stool pulls two weights in. The angular momentum stays, so the turning gets faster, and the pull adds energy.
visual('physics-arms-in', (stage) => {
  const BODY = 1, MASS = 2, FAR = 0.9, NEAR = 0.2; // kg·m², kg in each hand, meters
  let r = FAR, angle = 0.7;
  const inertia = (d = r) => BODY + 2 * MASS * d * d, L = inertia(FAR) * TAU / 2; // it starts with half a turn each second
  const speed = () => L / inertia(), turns = () => speed() / TAU, energy = () => L * speed() / 2, pull = () => MASS * speed() ** 2 * r;
  const E0 = energy();

  const W = 360, H = 300, X = 140, HANDS = 116, M = 126, FLAT = 0.26, BASE = 262;
  const svg = stage.svg(W, H, 'A person on a turning stool with a weight in each hand. Beside it two bars: the angular momentum, and the energy');
  svg.add('path', { d: `M${X} 236V262M${X - 34} 270L${X} 258L${X + 34} 270`, class: 'f heavy' });
  svg.add('ellipse', { cx: X, cy: 232, rx: 38, ry: 9, class: 'f solid' });
  const ring = svg.add('ellipse', { cx: X, cy: HANDS, class: 'b dashed' });
  const spin = svg.add('path', { class: 'a heavy' }), tip = svg.add('path', { class: 'a solid' });
  const hands = [0, 1].map(() => ({ arm: svg.add('path', { class: 'heavy' }), ball: svg.add('circle', { class: 'b dot' }) }));
  const body = svg.add('path', { class: 'solid', style: 'stroke-width:4' });
  svg.add('circle', { cx: X, cy: 62, r: 16, class: 'solid' });
  const nose = svg.add('circle', { cy: 64, r: 4, style: 'fill:var(--card);stroke:none' });
  const halo = svg.add('circle', { cy: HANDS, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: HANDS, r: 8, class: 'b grip' });
  const bars = [['d', 'L', 292], ['c', 'E', 332]].map(([c, name, x]) => {
    svg.add('text', { x, y: BASE + 20, class: `${c} strong middle` }, name);
    return svg.add('rect', { x: x - 13, width: 26, rx: 3, class: `${c} area` });
  });
  svg.add('path', { d: `M270 ${BASE}H354`, class: 'axis' });
  svg.add('path', { d: `M314 ${BASE - 52}H350`, class: 'c dashed bold' });
  function draw() {
    const wide = r * M, c = Math.cos(angle), s = Math.sin(angle);
    svg.set(ring, { rx: wide, ry: wide * FLAT });
    hands.forEach(({ arm, ball }, i) => {
      const k = i ? -1 : 1, x = X + k * c * wide, y = HANDS + k * s * wide * FLAT, front = k * s > 0;
      const elbow = Math.sqrt(Math.max(0, 1 - (r / 0.92) ** 2)) * 34; // an arm that is pulled in bends down
      const sx = X + k * c * 17;
      svg.set(arm, { d: `M${sx} 92Q${(sx + x) / 2 + k * c * elbow * 0.8} ${(92 + y) / 2 + elbow} ${x} ${y}`, style: `stroke:var(--text);stroke-width:6;opacity:${front ? 1 : 0.6}` });
      svg.set(ball, { cx: x, cy: y, r: 9 + k * s * 2, style: `opacity:${front ? 1 : 0.6}` });
    });
    const h = 8 + 10 * Math.abs(c);
    svg.set(body, { d: `M${X - h} 86H${X + h}L${X + 9} 150L${X + 13} 226H${X - 13}L${X - 9} 150Z` });
    svg.set(nose, { cx: X - s * 13 });
    svg.show(nose, c > -0.2);
    // How fast it turns: the way of one eighth of a second, around the stool.
    const long = Math.min(5.6, speed() * 0.42), at = (a) => [X + Math.cos(a) * 58, 236 + Math.sin(a) * 18], a0 = 0.3;
    let d = '';
    for (let i = 0; i <= 24; i++) d += `${i ? 'L' : 'M'}${at(a0 + long * i / 24).map((v) => round(v, 1)).join(' ')}`;
    svg.set(spin, { d });
    const [ex, ey] = at(a0 + long), dx = -Math.sin(a0 + long) * 58, dy = Math.cos(a0 + long) * 18, l = Math.hypot(dx, dy), [ux, uy] = [dx / l, dy / l];
    svg.set(tip, { d: `M${ex + ux * 13} ${ey + uy * 13}L${ex - uy * 6} ${ey + ux * 6}L${ex + uy * 6} ${ey - ux * 6}Z` });
    [80, energy() / E0 * 52].forEach((high, i) => svg.set(bars[i], { y: BASE - high, height: high }));
    for (const e of [halo, grip]) svg.set(e, { cx: X + wide });
  }
  stage.motion((s) => { angle = (angle + speed() * s) % TAU; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[a:Speed] ${is(turns(), 2)} turns/s | [d:L] ≈ ${say(L, 0)} kg·m²/s | [c:E] ≈ ${say(energy(), 0)} J | Pull on each weight ≈ ${say(pull(), 0)} N`);
  const reach = (v) => { r = limit(snap(v, 0.01), NEAR, FAR); };
  stage.handle({
    at: () => [X + r * M, HANDS], way: 'sideways', to: (x) => reach((x - X) / M),
    axes: [{ label: 'Distance of the hands from the middle', min: NEAR, max: FAR, step: 0.01, get: () => r, set: reach, say: (v) => `${say(v)} m` }],
  });
  const set = (v) => () => { reach(v); stage.update(); };
  return {
    checks: {
      twice: () => Math.abs(turns() - 1) < 0.025,
      fastest: () => r <= NEAR + 0.02,
      out: () => r >= FAR - 0.02,
    },
    solve: { twice: set(0.53), fastest: set(NEAR), out: set(FAR) },
  };
});
