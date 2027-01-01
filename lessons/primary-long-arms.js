// Two angles on one corner: a yellow one with long arms that stays, and a blue one. Its tip is pulled out and around, and the number follows the turn only.
visual('primary-long-arms', (stage) => {
  const U = 20, AT = [112, 262], FIXED = { turn: 50, long: 11 };
  let turn = 30, long = 4; // degrees, and the length of the arms in squares
  const by = (d, r) => [AT[0] + r * Math.cos(d * Math.PI / 180), AT[1] - r * Math.sin(d * Math.PI / 180)], n = (p) => p.map((v) => round(v, 1)).join(' ');
  /** The longest arms that stay in the drawing at an angle. */
  const most = (d) => Math.min(11, Math.floor((d > 90 ? 92 / -Math.cos(d * Math.PI / 180) : 999) / U));
  const wedge = (d, r) => `M${n(AT)}L${n(by(0, r))}A${r} ${r} 0 0 0 ${n(by(d, r))}Z`, arms = (d, l) => `M${n(by(d, l * U))}L${n(AT)}L${n(by(0, l * U))}`;
  const svg = stage.svg(360, 284, 'Two angles on the same corner. The tip of the blue one can be pulled out and turned');
  svg.add('path', { d: wedge(FIXED.turn, 168), class: 'b area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: arms(FIXED.turn, FIXED.long), class: 'b bold' });
  const fixed = svg.add('text', { class: 'b strong middle' }, '50°');
  const inside = svg.add('path', { class: 'a area' }), lines = svg.add('path', { class: 'a heavy' }), steps = svg.add('path', { class: 'a bold' }), words = svg.add('text', { class: 'a strong middle', style: 'font-size:18px' });
  svg.add('circle', { cx: AT[0], cy: AT[1], r: 5, class: 'dot' });
  const grip = svg.group();
  grip.add('circle', { r: 20, class: 'a halo' });
  grip.add('circle', { r: 13, class: 'a grip' });
  const tip = () => by(turn, long * U);
  stage.drawn(() => {
    svg.set(inside, { d: wedge(turn, 44) });
    svg.set(lines, { d: arms(turn, long) });
    // A mark for each step, so that the length of the arms can be counted.
    let d = '';
    for (const a of [0, turn]) for (let i = 1; i < long; i++) { const [x, y] = by(a, i * U), s = [5 * Math.sin(a * Math.PI / 180), 5 * Math.cos(a * Math.PI / 180)]; d += `M${n([x - s[0], y - s[1]])}L${n([x + s[0], y + s[1]])}`; }
    svg.set(steps, { d });
    // The number stands over the arms, close to the corner, where neither arm nor tip comes: on the far side of the blue arm.
    const p = by(Math.max(turn + 36, 78), 62);
    svg.set(words, { x: p[0], y: p[1] + 6 }, `${turn}°`);
    // The number of the yellow angle makes room for the tip.
    const t = by(turn <= 20 && long >= 8 ? 38 : 18, 190);
    svg.set(fixed, { x: t[0], y: t[1] + 5 });
    svg.set(grip.root, { transform: `translate(${n(tip())})` });
  });
  stage.numbers(() => `Blue: [a:${turn}°], arms ${long} long | Yellow: [b:50°], arms 11 long`);
  const setTurn = (d) => { turn = limit(Math.round(d / 10) * 10, 10, 150); long = Math.min(long, most(turn)); }, setLong = (l) => { long = limit(Math.round(l), 3, most(turn)); };
  stage.handle({ at: tip, to: (x, y) => {
    const [dx, dy] = [x - AT[0], AT[1] - y];
    setTurn(dy < 0 && dx < 0 ? 150 : Math.atan2(Math.max(dy, 0), dx) * 180 / Math.PI);
    setLong(Math.hypot(dx, dy) / U);
  }, axes: [
    { label: 'The angle', min: 10, max: 150, step: 10, get: () => turn, set: setTurn, say: (d) => `${d} degrees` },
    { label: 'The length of the arms', min: 3, max: 11, step: 1, get: () => long, set: setLong },
  ] });
  const go = (d, l) => () => { [turn, long] = [d, l]; stage.update(); };
  return {
    checks: { long: () => !stage.held && turn === 30 && long >= 9, right: () => !stage.held && turn === 90, short: () => !stage.held && turn > FIXED.turn && long <= 4 },
    solve: { long: go(30, 10), right: go(90, 10), short: go(80, 4) },
  };
});
