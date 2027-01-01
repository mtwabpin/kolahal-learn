// A plank that a finger bends by a lever at its end. Its upper fibers get shorter, its lower ones longer, and the stress at the end face shows it.
visual('engineering-strength-bent-plank', (stage) => {
  // Timber, 60 by 100 mm. Moment in kN·m, stress in MPa, heights in mm from the middle. What usual construction timber (C24) is rated to bear.
  const SIDES = [[60, 100], [100, 60]], E = 11000, RATED = 24;
  let way = 0, moment = 0.3, probe = 30;
  const I = (i = way) => SIDES[i][0] * SIDES[i][1] ** 3 / 12;
  /** The stress at a height: + is a pull. A positive moment stretches the lower side. */
  const sigma = (y) => -moment * 1e6 * y / I(), edge = () => Math.abs(sigma(SIDES[way][1] / 2));

  const W = 360, H = 306, X = 42, Y = 152, LONG = 180, LEVER = 108, K = 0.8, svg = stage.svg(W, H, 'A plank that is bent by a lever at its right end, with the stress on its end face');
  svg.add('path', { d: `M${X} ${Y - 52}V${Y + 52}`, class: 'f heavy' });
  for (let y = Y - 52; y < Y + 52; y += 12) svg.add('path', { d: `M${X} ${y}l-10 10`, class: 'f' });
  const body = svg.add('path', { class: 'f area' }), lines = svg.add('path', { class: 'f' }), middle = svg.add('path', { class: 'e dashed' }), fiber = svg.add('path', { class: 'b heavy' });
  const lever = svg.add('path', { class: 'a heavy' }), arrows = Array.from({ length: 7 }, () => svg.arrow('b')), rim = svg.add('path', { class: 'b' });
  const grip = ['a', 'b'].map((c) => [svg.add('circle', { r: 8, class: `${c} grip` }), svg.add('circle', { r: 14, class: `${c} halo` })]);
  const said = svg.add('text', { x: 52, y: 292, class: 'b strong' });
  // The bend is drawn much larger than it is: this is the angle of the end for 1 kN·m.
  const bend = () => 0.125 * moment * I(0) / I();
  /** A point of the plank: [s] along it from 0 to 1, [v] mm above its middle. The middle is an arc as long as before, and faces stay flat. */
  const spot = (s, v) => { const a = bend() * s, r = Math.abs(bend()) < 1e-4 ? 0 : LONG / bend(), x = r ? r * Math.sin(a) : LONG * s, up = r ? r * (1 - Math.cos(a)) : 0; return [X + x - v * K * Math.sin(a), Y - up - v * K * Math.cos(a)]; };
  const p = (q) => q.map((v) => round(v, 1)).join(' '), along = (v) => Array.from({ length: 17 }, (_, k) => p(spot(k / 16, v)));
  const tip = () => { const a = bend(), [x, y] = spot(1, 0); return [x + LEVER * Math.cos(a), y - LEVER * Math.sin(a)]; };

  function draw() {
    const half = SIDES[way][1] / 2, a = bend(), c = [Math.cos(a), -Math.sin(a)];
    svg.set(body, { d: `M${along(half).join('L')}L${along(-half).reverse().join('L')}Z` });
    svg.set(lines, { d: Array.from({ length: 7 }, (_, k) => `M${p(spot((k + 1) / 8, half))}L${p(spot((k + 1) / 8, -half))}`).join('') });
    svg.set(middle, { d: `M${along(0).join('L')}` });
    svg.set(fiber, { d: `M${along(probe).join('L')}` });
    svg.set(lever, { d: `M${p(spot(1, 0))}L${p(tip())}` });
    const ends = [];
    arrows.forEach((e, k) => {
      const v = half * (k - 3) / 3, [x, y] = spot(1, v), l = sigma(v) * 3, out = [x + c[0] * Math.abs(l), y + c[1] * Math.abs(l)];
      ends.push(out);
      if (Math.abs(l) < 2) e.show(false); else if (l > 0) e.to(x, y, ...out, 8); else e.to(...out, x, y, 8);
    });
    svg.set(rim, { d: `M${p(spot(1, -half))}L${ends.map(p).join('L')}L${p(spot(1, half))}` });
    const at = [tip(), spot(0, probe)];
    at.forEach(([x, y], i) => { for (const e of grip[i]) svg.set(e, { cx: i ? x + 16 : x, cy: y }); });
    const s = sigma(probe), d = s / E * 100;
    svg.set(said, {}, Math.abs(s) < 0.05 ? 'yellow fiber: as long as before' : `yellow fiber: ${say(Math.abs(d), 3)}% ${s > 0 ? 'longer' : 'shorter'}, ${say(Math.abs(s), 1)} MPa`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Moment] ${say(moment, 1)} kN·m | [b:at the edges] ${say(edge(), 1)} MPa${edge() > RATED ? ' | [c:too much]' : ''}`);
  const turn = (v) => { moment = limit(snap(v, 0.1), -2, 2); }, look = (v) => { const half = SIDES[way][1] / 2; probe = limit(snap(v, 2), -half, half); };
  stage.handle({
    // For a small bend the lever's end rises by half of the plank and the whole lever, times the angle.
    at: tip, way: 'upright', to: (x, y) => { let low = -2, high = 2; for (let k = 0; k < 20; k++) { moment = (low + high) / 2; if (tip()[1] > y) low = moment; else high = moment; } turn(moment); },
    axes: [{ label: 'Moment at the end', min: -2, max: 2, step: 0.1, get: () => moment, set: turn, say: (v) => `${say(v, 1)} kN·m` }],
  });
  stage.handle({ at: () => { const [x, y] = spot(0, probe); return [x + 16, y]; }, way: 'upright', to: (x, y) => look((Y - y) / K), axes: [{ label: 'Height of the fiber', min: -50, max: 50, step: 2, get: () => probe, set: look, say: (v) => `${say(v)} mm from the middle` }] });
  stage.choice({ label: 'How the plank lies', options: ['Upright', 'Flat'], get: () => way, set: (i) => { way = i; look(probe); } });
  const solve = (i, m, v) => () => { [way, moment, probe] = [i, m, v]; stage.update(); };
  return {
    checks: { ten: () => way === 0 && Math.abs(moment - 1) < 0.01, still: () => probe === 0 && moment >= 0.3, flat: () => way === 1 && Math.abs(moment - 1) < 0.01 },
    solve: { ten: solve(0, 1, 30), still: solve(0, 1, 0), flat: solve(1, 1, 0) },
  };
});
