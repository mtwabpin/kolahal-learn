// A small square in a loaded plate is turned, and its stresses are drawn as a point. The point runs around a circle, at twice the angle.
visual('engineering-mohr-circle', (stage) => {
  // MPa. Pull is positive. The shear stress is positive when it points up on the right face. The angle counts counterclockwise, in degrees.
  const SX = 50, SY = -10, TXY = 40, MID = (SX + SY) / 2, HALF = (SX - SY) / 2, FREE = Math.atan2(TXY, HALF) * 180 / TAU;
  let angle = 0;
  const at = (deg) => { const q = 2 * deg * TAU / 360; return [MID + HALF * Math.cos(q) + TXY * Math.sin(q), -HALF * Math.sin(q) + TXY * Math.cos(q)]; };

  const W = 360, H = 250, CX = 84, CY = 124, S = 27, K = 1.45, ZX = 218, ZY = 124, svg = stage.svg(W, H, 'A small square with the stresses on its faces, and beside it the circle on which these stresses lie');
  svg.add('rect', { x: CX - S, y: CY - S, width: 2 * S, height: 2 * S, class: 'f dashed' });
  const turned = svg.group();
  turned.add('rect', { x: -S, y: -S, width: 2 * S, height: 2 * S, class: 'f area' });
  turned.add('path', { d: `M${S} ${-S}V${S}`, class: 'e heavy' });
  turned.add('path', { d: `M${S} ${-S}L50 -50`, class: 'e dashed' });
  const pulls = [0, 1, 2, 3].map(() => turned.arrow('b bold')), shears = [0, 1, 2, 3].map(() => turned.arrow('c bold'));
  const px = (v) => ZX + v * K, py = (v) => ZY + v * K; // positive shear downward
  svg.add('path', { d: `M${px(-38)} ${ZY}H${px(92)}`, class: 'axis' });
  svg.add('path', { d: `M${ZX} ${py(-60)}V${py(66)}`, class: 'axis' });
  svg.add('path', { d: `M${px(92)} ${ZY}l-7 -3.5v7ZM${ZX} ${py(66)}l-3.5 -7h7Z`, class: 'f solid plain' });
  svg.add('text', { x: px(94), y: ZY - 8, class: 'b strong end' }, 'σ');
  svg.add('text', { x: ZX - 8, y: py(64), class: 'c strong end' }, 'τ');
  svg.add('circle', { cx: px(MID), cy: ZY, r: 50 * K, class: 'f bold' });
  const first = at(0);
  svg.add('path', { d: `M${px(first[0])} ${py(first[1])}L${px(2 * MID - first[0])} ${py(-first[1])}`, class: 'f dashed' });
  const sweep = svg.add('path', { class: 'e area plain' }), across = svg.add('path', { class: 'e bold' }), drop = svg.add('path', { class: 'c bold' }), base = svg.add('path', { class: 'b bold' });
  svg.add('circle', { cx: px(MID), cy: ZY, r: 3, class: 'f solid plain' });
  const other = svg.add('circle', { r: 6, class: 'f dot' });
  const point = svg.add('circle', { r: 7, class: 'e dot' }), grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const knob = () => { const a = (angle + 45) * TAU / 360; return [CX + 70 * Math.cos(a), CY - 70 * Math.sin(a)]; };
  function draw() {
    const [s, t] = at(angle), [s2] = at(angle + 90), F = 0.48;
    turned.root.setAttribute('transform', `translate(${CX} ${CY}) rotate(${round(-angle, 2)})`);
    [[1, 0, s], [0, -1, s2], [-1, 0, s], [0, 1, s2]].forEach(([x, y, v], i) => {
      const near = S + 11, far = near + Math.abs(v) * F;
      if (Math.abs(v) < 1) pulls[i].show(false); else if (v > 0) pulls[i].to(x * near, y * near, x * far, y * far, 9); else pulls[i].to(x * far, y * far, x * near, y * near, 9);
      // A positive shear points up on the right face and to the right on the upper one, and the other way on the faces across.
      const l = t * 0.55, [ux, uy] = i % 2 ? [-y, 0] : [0, -x], o = S + 5;
      if (Math.abs(t) < 1) shears[i].show(false); else shears[i].to(x * o - ux * l, y * o - uy * l, x * o + ux * l, y * o + uy * l, 8);
    });
    const c = [px(MID), ZY], p = [px(s), py(t)], r = 24, a0 = Math.atan2(first[1], first[0] - MID), a1 = a0 - 2 * angle * TAU / 360;
    svg.set(across, { d: `M${px(s)} ${round(py(t), 1)}L${px(2 * MID - s)} ${round(py(-t), 1)}` });
    svg.set(drop, { d: `M${p[0]} ${ZY}V${round(p[1], 1)}` });
    svg.set(base, { d: `M${ZX} ${ZY}H${p[0]}` });
    const arc = Array.from({ length: 25 }, (_, k) => { const a = a0 + (a1 - a0) * k / 24; return `${round(c[0] + r * Math.cos(a), 1)} ${round(c[1] + r * Math.sin(a), 1)}`; });
    svg.set(sweep, { d: angle ? `M${c.join(' ')}L${arc.join('L')}Z` : '' });
    svg.set(other, { cx: px(2 * MID - s), cy: py(-t) });
    svg.set(point, { cx: p[0], cy: p[1] });
    const [x, y] = knob();
    for (const e of grip) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => { const [s, t] = at(angle); return `[e:Turned] ${say(angle, 1)}° | [b:σ] ${say(s, 0)} MPa | [c:τ] ${say(t, 0)} MPa`; });
  // The places without shear and those with the most of it lie at 26.57° and each 45° from there: near one the square goes there exactly.
  const put = (v) => { let d = ((v + 180) % 360 + 360) % 360 - 180; const k = Math.round((d - FREE) / 45) * 45 + FREE; d = Math.abs(d - k) < 1.1 ? k : Math.round(d); angle = d; };
  // With the keyboard a step away from such a place must not lead back to it.
  const step = (v) => { const was = angle; put(v); if (angle === was && v !== Math.round(was)) angle = v; };
  stage.handle({ at: knob, to: (x, y) => put(Math.atan2(CY - y, x - CX) * 360 / TAU - 45), axes: [{ label: 'How far the square is turned', min: -180, max: 180, step: 1, get: () => Math.round(angle), set: step, say: (v) => `${say(v)}°` }] });
  const shear = () => Math.abs(at(angle)[1]), solve = (v) => () => { put(v); stage.update(); };
  return {
    checks: { swap: () => !stage.held && Math.abs(Math.abs(angle) - 90) < 0.6, free: () => !stage.held && shear() < 0.1, most: () => !stage.held && shear() > 49.9 },
    solve: { swap: solve(90), free: solve(FREE), most: solve(FREE - 45) },
  };
});
