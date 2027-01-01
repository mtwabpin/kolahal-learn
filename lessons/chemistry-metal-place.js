// A catalyst lends a place: hydrogen and propene are brought to a rhodium atom, the hydrogens move over one by one, and propane leaves. The rhodium is as before.
visual('chemistry-metal-place', (stage) => {
  const RH = [140, 108], SIDE = [214, 108], SEAT = [[186, 62], [186, 154]], CARBON = [[214, 88], [214, 128]];
  const HOME = { gas: [318, 34], propene: [304, 150], co: [36, 184] };
  // bound: whether H₂ and propene are on the metal. over: how many H have moved to the carbons. co: whether CO has the place.
  let bound = false, propene = false, over = 0, co = false, made = 0, drag = null, was = false, refused = false;
  const steps = () => (bound ? 1 : 0) + (propene ? 1 : 0) + over;
  const spot = { gas: () => (bound ? SEAT[Math.min(over, 1)] : HOME.gas), propene: () => (propene ? [SIDE[0] + 18, SIDE[1]] : HOME.propene), co: () => (co ? [SIDE[0] + 6, SIDE[1]] : HOME.co) };
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const can = { gas: () => (bound ? propene && over < 2 : true), propene: () => true, co: () => true };
  /** What a thing does when it is let go at a place. */
  function let_(what, at) {
    if (what === 'gas') {
      if (!bound) bound = far(at, RH) < 82;
      else if (propene && over < 2 && far(at, CARBON[over]) < 30) over++;
    } else if (what === 'propene') {
      if (!propene) { const here = far(at, SIDE) < 62; if (here && co) refused = true; propene = here && !co; } else if (far(at, SIDE) > 66 && over !== 1) {
        // Propane leaves for good. Propene that hasn't reacted can go again.
        if (over === 2) { made++; bound = false; over = 0; }
        propene = false;
      }
    } else if (co) co = far(at, SIDE) < 66; else co = far(at, SIDE) < 60 && !propene;
    if (!co) refused = false;
  }

  const svg = stage.svg(360, 316, 'A rhodium atom with three partners and a free place, hydrogen, propene and carbon monoxide to bring to it, and the energy on the way');
  const picture = svg.group();
  const ball = (x, y, r, c, text, small) => { picture.add('circle', { cx: x, cy: y, r, class: `${c} dot` }); if (text) picture.add('text', { x, y: y + (small ? 4 : 5), class: 'middle on', style: small ? 'font-size:11px' : null }, text); };
  const bond = (a, b, c = 'f', style = 'heavy') => picture.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: `${c} ${style}` });
  // The energy: a model. One hill without the metal, and small ones with it.
  const LEVEL = [0.3, 0.26, 0.22, 0.12, -0.12, -0.3], X = (u) => 34 + u * 58, Y = (e) => 276 - e * 46;
  const hill = (u) => { const k = Math.min(Math.floor(u), 4), p = u - k, s = p * p * (3 - 2 * p); return LEVEL[k] + (LEVEL[k + 1] - LEVEL[k]) * s + 0.24 * Math.sin(Math.PI * p) ** 2; };
  const line = (f) => { let d = ''; for (let i = 0; i <= 75; i++) d += `${i ? 'L' : 'M'}${round(X(i / 15), 1)} ${round(Y(f(i / 15)), 1)}`; return d; };
  svg.add('path', { d: `M${X(0) - 8} 222V302H340`, class: 'axis' });
  svg.add('path', { d: line((u) => { const s = (u / 5) ** 2 * (3 - 2 * u / 5); return 0.3 - 0.6 * s + 0.95 * Math.exp(-(((u - 2.3) / 0.85) ** 2)) - 0.02; }), class: 'f dashed bold' });
  svg.add('path', { d: line(hill), class: 'e bold' });
  svg.add('text', { x: X(3.35), y: 236 }, 'without the metal');
  svg.add('text', { x: X(0.5), y: 296, class: 'e' }, 'with the metal');
  svg.add('text', { x: X(0) - 2, y: 232 }, 'energy');
  const dot = svg.add('circle', { r: 7, class: 'e dot' });

  function draw() {
    if (stage.held) was = true;
    else if (was) { was = false; if (drag) { let_(drag[0], [drag[1], drag[2]]); drag = null; } }
    picture.clear();
    const at = (what) => (drag?.[0] === what ? [drag[1], drag[2]] : spot[what]());
    // The free place, and where the two hydrogens go.
    if (!propene && !co) picture.add('circle', { cx: SIDE[0], cy: SIDE[1], r: 22, class: 'e dashed bold' });
    if (!bound) for (const [x, y] of SEAT) picture.add('circle', { cx: x, cy: y, r: 11, class: 'f dashed' });
    const P = [[140, 34], [140, 182]], CL = [70, 108];
    for (const p of [...P, CL]) bond(RH, p);
    ball(...P[0], 18, 'b', 'PR₃', true);
    ball(...P[1], 18, 'b', 'PR₃', true);
    ball(...CL, 17, 'd', 'Cl');
    const moving = drag?.[0] === 'gas' && bound;
    if (bound) SEAT.forEach((s, i) => { if (i >= over && !(moving && i === over)) bond(RH, s); });
    // Propene, its hydrogens that came over, and how it holds on to the metal.
    const q = at('propene'), shift = [q[0] - SIDE[0] - 18, q[1] - SIDE[1]], on = propene && far(shift, [0, 0]) < 40, c = CARBON.map((p) => [p[0] + shift[0], p[1] + shift[1]]), end = [c[0][0] + 42, c[0][1] - 4]; // the first H goes to the carbon with CH₃, so the metal holds the end of the chain
    if (on && over === 0) bond(RH, SIDE, 'e', 'bold dashed');
    if (on && over === 1) bond(RH, c[1], 'e');
    for (const k of over === 0 ? [-3, 3] : [0]) bond([c[0][0] + k, c[0][1]], [c[1][0] + k, c[1][1]]);
    bond(c[0], end);
    if (over > 0) bond(c[0], [c[0][0] - 20, c[0][1] - 14]);
    if (over > 1) bond(c[1], [c[1][0] - 20, c[1][1] + 14]);
    ball(...c[0], 12, 'f', 'C');
    ball(...c[1], 12, 'f', 'C');
    ball(...end, 14, 'f', 'CH₃', true);
    if (over > 0) ball(c[0][0] - 20, c[0][1] - 14, 9, 'a', 'H', true);
    if (over > 1) ball(c[1][0] - 20, c[1][1] + 14, 9, 'a', 'H', true);
    if (co && drag?.[0] !== 'co') bond(RH, [SIDE[0] - 10, SIDE[1]]);
    ball(...RH, 22, 'c', 'Rh');
    if (bound) SEAT.forEach((s, i) => { if (i >= over && !(moving && i === over)) ball(...s, 11, 'a', 'H'); });
    else { const [x, y] = at('gas'); bond([x - 11, y], [x + 11, y]); ball(x - 12, y, 11, 'a', 'H'); ball(x + 12, y, 11, 'a', 'H'); }
    if (moving) ball(...at('gas'), 11, 'a', 'H');
    const [u, v] = at('co');
    for (const k of [-4, 0, 4]) bond([u - 10, v + k], [u + 12, v + k], 'f', 'bold');
    ball(u - 12, v, 12, 'f', 'C');
    ball(u + 14, v, 12, 'c', 'O');
    // What a finger can move now has a ring.
    for (const what of ['gas', 'propene', 'co']) if (can[what]()) { const [x, y] = at(what); picture.add('circle', { cx: x, cy: y, r: what === 'gas' && bound ? 16 : what === 'propene' ? 40 : 30, class: 'halo', style: 'stroke-dasharray:2 4' }); }
    const n = steps();
    svg.set(dot, { cx: X(n), cy: Y(LEVEL[n]) });
    svg.show(dot, !co);
  }
  stage.drawn(draw);
  const take = (what) => (x, y) => { if (can[what]()) drag = [what, limit(x, 18, 342), limit(y, 18, 204)]; };
  const place = (what) => () => (drag?.[0] === what ? [drag[1], drag[2]] : spot[what]());
  const axis = (label, max, get, set, words) => [{ label, min: 0, max, step: 1, get, set, say: (v) => words[Math.round(v)] }];
  stage.handle({ at: place('gas'), to: take('gas'), axes: axis('Hydrogen', 3, () => (bound ? 1 + over : 0), (v) => { if (v >= 1 && !bound) bound = true; else if (v > 1 + over && propene && over < 2) over++; }, ['free', 'on the metal', 'one H on the propene', 'both H on the propene']) });
  stage.handle({ at: place('propene'), to: take('propene'), axes: axis('Propene', 1, () => (propene ? 1 : 0), (v) => let_('propene', v > 0.5 ? SIDE : [330, 190]), ['free', 'on the metal']) });
  stage.handle({ at: place('co'), to: take('co'), axes: axis('Carbon monoxide', 1, () => (co ? 1 : 0), (v) => let_('co', v > 0.5 ? SIDE : HOME.co), ['free', 'on the metal']) });
  const word = () => (co ? (refused ? 'the place is taken' : 'CO has the place') : over === 2 ? 'propane is ready' : over === 1 ? 'one H is over' : propene && bound ? 'an H can move over' : propene || bound ? 'one has come' : 'a place is free');
  stage.numbers(() => `**${word()}** | propane made: ${made}`);
  const turn = () => { const goal = made + 1; if (co) let_('co', HOME.co); bound = true; propene = true; over = 2; let_('propene', [330, 190]); made = goal; };
  const run = async (film) => {
    if (co) await film.move(spot.co(), HOME.co, 0.8);
    if (!bound) await film.move(HOME.gas, [176, 84], 0.9);
    if (!propene) await film.move(HOME.propene, [SIDE[0] + 24, SIDE[1]], 0.9);
    while (over < 2) await film.move(SEAT[over], CARBON[over], 0.5);
    await film.move(spot.propene(), [310, 60], 0.8);
  };
  return {
    checks: { once: () => !stage.held && made >= 1, twice: () => !stage.held && made >= 2, blocked: () => !stage.held && co && refused },
    solve: { once: () => { turn(); stage.update(); }, twice: () => { turn(); stage.update(); }, blocked: () => { bound = propene = false; over = 0; co = true; let_('propene', SIDE); stage.update(); } },
    film: { once: run, twice: run, blocked: async (film) => { await film.move(HOME.co, SIDE, 1); await film.move(HOME.propene, [SIDE[0] + 24, SIDE[1]], 1); } },
  };
});
