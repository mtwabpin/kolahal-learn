// The lever: a heavy and a light load on a plank. Below, force times arm is drawn as an area for each side: the larger one goes down.
visual('physics-see-saw', (stage) => {
  const LIGHT = 20, NEAR = 0.5, FAR = 3, TILT = 7; // kg, meters, degrees
  let heavy = 40, left = 2, right = 2, tilt = 0;
  const force = (kg) => kg * 10, turn = (kg, arm) => round(force(kg) * arm), more = () => turn(LIGHT, right) - turn(heavy, left);
  const aim = () => (Math.abs(more()) < 1e-6 ? 0 : Math.sign(more()) * TILT);
  tilt = aim();

  const W = 360, H = 310, X = W / 2, Y = 92, M = 52, BASE = 170, N = 0.095;
  const svg = stage.svg(W, H, 'A plank on a support in the middle, with a heavy load on the left and a light one on the right. Below, force times arm for each side as an area');
  const areas = ['c', 'a'].map((c) => svg.add('rect', { y: BASE, class: `${c} area` }));
  const values = [svg.add('text', { x: X - 7, class: 'c strong end' }), svg.add('text', { x: X + 7, class: 'a strong' })];
  const arms = [svg.add('text', { y: BASE - 7, class: 'c middle' }), svg.add('text', { y: BASE - 7, class: 'a middle' })];
  svg.add('path', { d: `M8 ${BASE}H${W - 8}`, class: 'axis' });
  svg.add('path', { d: `M${X} ${Y + 5}L${X - 20} 142H${X + 20}Z`, class: 'f solid' });
  const plank = svg.group();
  plank.add('rect', { x: X - 3.3 * M, y: Y - 3, width: 6.6 * M, height: 7, rx: 3, class: 'f solid plain' });
  for (let k = -3; k <= 3; k++) if (k) plank.add('path', { d: `M${X + k * M} ${Y - 3}v7`, style: 'stroke:var(--card);stroke-width:2' });
  const loads = ['c', 'a'].map((c) => ({
    box: plank.add('rect', { rx: 4, class: `${c} area` }), text: plank.add('text', { class: `${c} strong middle` }),
    halo: plank.add('circle', { cy: Y, r: 14, class: `${c} halo` }), grip: plank.add('circle', { cy: Y, r: 8, class: `${c} grip` }),
  }));
  /** Where a point of the plank is, now that it is tilted. */
  const place = (arm) => { const a = tilt * TAU / 360; return [X + arm * M * Math.cos(a), Y + arm * M * Math.sin(a)]; };

  function draw() {
    if (tilt !== aim()) { if (stage.calm) tilt = aim(); else swing.go(); }
    svg.set(plank.root, { transform: `rotate(${round(tilt)} ${X} ${Y})` });
    [[heavy, -left], [LIGHT, right]].forEach(([kg, arm], i) => {
      const x = X + arm * M, tall = 18 + kg * 0.28, wide = Math.abs(arm) * M, high = force(kg) * N;
      svg.set(loads[i].box, { x: x - 24, y: Y - 15 - tall, width: 48, height: tall });
      svg.set(loads[i].text, { x, y: Y - 10 - tall / 2 }, `${kg} kg`);
      for (const e of [loads[i].halo, loads[i].grip]) svg.set(e, { cx: x });
      svg.set(areas[i], { x: Math.min(X, X + arm * M), width: wide, height: high });
      svg.set(values[i], { y: BASE + high + 18 }, `${turn(kg, Math.abs(arm))} N·m`);
      svg.set(arms[i], { x: X + (arm * M / 2 + Math.sign(arm) * 12) }, `${say(Math.abs(arm))} m`);
    });
  }
  const swing = stage.motion((s) => {
    const far = aim() - tilt, step = 24 * s;
    tilt = Math.abs(far) <= step ? aim() : tilt + Math.sign(far) * step;
    if (tilt === aim()) swing.rest();
    stage.update();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => `[c:Left] ${force(heavy)} N · ${say(left)} m | [a:Right] ${force(LIGHT)} N · ${say(right)} m`);
  const arm = (v) => limit(snap(v, 0.1), NEAR, FAR), away = (v) => `${say(v)} m from the middle`;
  stage.handle({ at: () => place(-left), way: 'sideways', to: (x) => { left = arm((X - x) / M); }, axes: [{ label: 'Place of the left load', min: NEAR, max: FAR, step: 0.1, get: () => left, set: (v) => { left = arm(v); }, say: away }] });
  stage.handle({ at: () => place(right), way: 'sideways', to: (x) => { right = arm((x - X) / M); }, axes: [{ label: 'Place of the right load', min: NEAR, max: FAR, step: 0.1, get: () => right, set: (v) => { right = arm(v); }, say: away }] });
  stage.stepper({ label: 'Left load', color: 'c', min: 20, max: 120, step: 20, get: () => heavy, set: (v) => { heavy = v; }, say: (v) => `${v} kg` });
  const set = (kg, l, r) => () => { [heavy, left, right] = [kg, l, r]; stage.update(); }, level = () => Math.abs(more()) < 1e-6;
  return {
    checks: {
      light: () => heavy === 40 && more() > 0,
      level: () => heavy === 40 && level(),
      large: () => heavy === 120 && level(),
    },
    solve: { light: set(40, 1, 3), level: set(40, 1.5, 3), large: set(120, 0.5, 3) },
  };
});
