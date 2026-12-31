// A number w is pulled round 0, and all its nth roots go along, n times slower. After a whole turn of w each root stands where
// the next one was, so the roots are found from one another.
visual('math-complex-roots-on-circle', (stage) => {
  const W = 360, H = 316, U = 98, CX = 180, CY = 158;
  let n = 3, r = 1, turn = 60; // w has the length r, and turn counts on after 360
  let mark = null; // the turn at which w was first at -1 with n = 2
  const rad = (d) => d * TAU / 360, see = (l, d) => [CX + l * U * Math.cos(rad(d)), CY - l * U * Math.sin(rad(d))];
  /** Root k: the nth root of the length, and the nth part of the angle, with k whole turns more. */
  const root = (k) => [r ** (1 / n), (turn + 360 * k) / n];
  const back = (d) => ((d % 360) + 360) % 360, atMinusOne = () => n === 2 && r === 1 && back(turn) === 180;
  const name = ([l, d]) => {
    const [x, y] = [l * Math.cos(rad(d)), l * Math.sin(rad(d))].map((v) => round(v)), i = Math.abs(y) === 1 ? 'i' : `${say(Math.abs(y))}i`;
    return !y ? say(x) : !x ? `${y < 0 ? '−' : ''}${i}` : `${say(x)} ${y < 0 ? '−' : '+'} ${i}`;
  };

  /** "= i" or "≈ 0.94 + 0.34i": rounded parts are never shown as exact. */
  const same = ([l, d]) => `${[Math.cos(rad(d)), Math.sin(rad(d))].every((v) => exact(l * v)) ? '=' : '≈'} ${name([l, d])}`;

  const svg = stage.svg(W, H, 'A number w and its roots, at equal distances on a circle');
  svg.add('path', { d: `M4 ${CY}H${W - 4}M${CX} 4V${H - 4}`, class: 'axis' });
  svg.add('circle', { cx: CX, cy: CY, r: U, class: 'grid', style: 'stroke-width:2' });
  for (const [x, y, t] of [[U + 12, 29, '1'], [-U - 14, 29, '−1'], [25, -U - 9, 'i'], [25, U + 18, '−i']]) svg.add('text', { x: CX + x, y: CY + y, class: 'middle' }, t);
  const shape = svg.add('path', { class: 'd area' }), spokes = svg.add('path', { class: 'd' });
  const arrow = svg.arrow('b bold'), halo = svg.add('circle', { r: 15, class: 'b halo' }), grip = svg.add('circle', { r: 10, class: 'b grip' });
  const dots = Array.from({ length: 8 }, () => svg.add('circle', { r: 5.5, class: 'd dot' }));
  const first = svg.arrow('d heavy'), lead = svg.add('circle', { r: 7, class: 'd solid', style: 'stroke:var(--text);stroke-width:2' });
  const names = [svg.add('text', { class: 'b strong middle' }, 'w'), svg.add('text', { class: 'd strong middle' }, 'z')];

  function draw() {
    if (mark === null && atMinusOne()) mark = turn;
    const all = Array.from({ length: n }, (_, k) => see(...root(k))), w = see(r, turn), p = (q) => q.map((v) => v.toFixed(1)).join(' ');
    svg.set(shape, { d: n > 2 ? `M${all.map(p).join('L')}Z` : '' });
    svg.set(spokes, { d: all.map((q) => `M${CX} ${CY}L${p(q)}`).join('') });
    dots.forEach((e, k) => { svg.show(e, k > 0 && k < n); if (k < n) svg.set(e, { cx: all[k][0], cy: all[k][1] }); });
    arrow.to(CX, CY, ...w);
    for (const e of [halo, grip]) svg.set(e, { cx: w[0], cy: w[1] });
    first.to(CX, CY, ...all[0]);
    svg.set(lead, { cx: all[0][0], cy: all[0][1] });
    const [l, d] = root(0), close = Math.hypot(w[0] - all[0][0], w[1] - all[0][1]) < 34;
    [[r, turn, 26, 0], [l, d, close ? -24 : 21, close ? 16 : 0]].forEach(([l, d, far, side], k) => {
      const [x, y] = see(l + far / U, d), t = rad(d);
      svg.set(names[k], { x: x - Math.sin(t) * side, y: limit(y - Math.cos(t) * side + 5, 14, H - 5) });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:w] ${same([r, turn])}, angle ${say(turn)}° | [d:z] ${same(root(0))}, angle ${say(turn)}° ÷ ${n} ${is(turn / n, 1)}°`);
  stage.stepper({ label: 'Roots, n', color: 'd', min: 2, max: 8, get: () => n, set: (v) => { n = v; } });
  const setR = (v) => { r = limit(snap(v, 0.05), 0.5, 1.4); }, setTurn = (v) => { turn = v; };
  stage.handle({
    at: () => see(r, turn),
    to: (x, y) => {
      const l = Math.hypot(x - CX, y - CY) / U;
      if (l < 0.15) return; // too near to 0 for an angle
      setR(Math.abs(l - 1) < 0.1 ? 1 : l);
      // The shorter way from where it was, so that whole turns are counted.
      const by = back(snap(Math.atan2(CY - y, x - CX) * 360 / TAU, 5) - turn);
      turn += by > 180 ? by - 360 : by;
    },
    axes: [{ label: 'Length of w', min: 0.5, max: 1.4, step: 0.05, get: () => r, set: setR }, { label: 'Angle of w, over more than one turn', min: -720, max: 720, step: 5, get: () => limit(turn, -720, 720), set: setTurn, say: (v) => `${say(v)}°` }],
  });
  const go = (k, t) => () => { [n, r, turn] = [k, 1, t]; stage.update(); };
  return {
    checks: { four: () => n === 4 && r === 1 && back(turn) === 0, minus: atMinusOne, round: () => atMinusOne() && mark !== null && Math.abs(turn - mark) >= 360 },
    solve: { four: go(4, 0), minus: go(2, 180), round: go(2, 540) },
  };
});
