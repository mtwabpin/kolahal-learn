// Naming a hand: the molecule is turned until the partner of the lowest rank points away. Then the way from 1 over 2 to 3 is read, clockwise or not.
visual('chemistry-space-hand', (stage) => {
  const PALE = [0.86, 0.86, 0.9], OUT = 1.25;
  // Four places on a tetrahedron. Seen from the side opposite to the fourth, the first three follow each other clockwise.
  const PLACE = [[1, 1, 1], [-1, 1, -1], [1, -1, -1], [-1, -1, 1]].map((p) => p.map((v) => v / Math.sqrt(3)));
  const Br = ['Br', 'c', 0.44], Cl = ['Cl', 'd', 0.38], F = ['F', 'b', 0.3], H = ['H', PALE, 0.25], N = ['NH₂', 'a', 0.34], ACID = ['COOH', 'c', 0.42], CH3 = ['CH₃', 'f', 0.36], SH = ['CH₂SH', 'b', 0.42];
  // Each with its partners in the order of their rank, and the place of each. Cysteine has its partners where alanine has them.
  const KINDS = [
    { name: 'CHFClBr', of: [Br, Cl, F, H], on: [0, 1, 2, 3] },
    { name: 'CHFClBr mirrored', of: [Br, Cl, F, H], on: [1, 0, 2, 3] },
    { name: 'L-alanine', of: [N, ACID, CH3, H], on: [1, 0, 2, 3] },
    { name: 'L-cysteine', of: [N, SH, ACID, H], on: [1, 2, 0, 3] },
  ], START = [[0.9, -0.5], [-0.5, -0.9], [0.4, -0.7], [1.3, -0.5]];
  let kind = 0, [turn, tilt] = START[0];
  const model = stage.solid({ height: 262, label: 'A carbon with four different partners, numbered by rank', turn: START[0], spin: false });
  const names = [0, 1, 2, 3].map(() => model.label([0, 0, 0], ''));
  const spot = (i) => PLACE[KINDS[kind].on[i]];
  /** A place as it is seen: x to the right, y up, z toward us. */
  const seen = (p) => { const m = model.turn; return [0, 1, 2].map((k) => m[k] * p[0] + m[k + 3] * p[1] + m[k + 6] * p[2]); };
  const depth = () => seen(spot(3))[2], away = () => depth() < -0.9;
  const clockwise = () => { const [a, b, c] = [0, 1, 2].map((i) => seen(spot(i))); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; };
  function build() {
    const { of } = KINDS[kind], balls = [{ p: [0, 0, 0], r: 0.34, color: 'f', name: 'Carbon in the middle' }], bars = [];
    of.forEach(([text, color, r], i) => {
      const p = spot(i).map((v) => v * OUT);
      balls.push({ p, r, color, name: text });
      bars.push({ a: [0, 0, 0], b: p, r: 0.09, color: 'f', to: color, hidden: [0.34, r] });
      names[i].move(spot(i).map((v) => v * (OUT + r + 0.3)));
      names[i].say(`${i + 1} ${text}`);
    });
    // The way from 1 over 2 to 3: an arc around the line of the fourth, in space like all the rest.
    const back = spot(3), one = spot(0), mid = back.map((v) => -v * 0.42), along = one.map((v, k) => v + back[k] / 3), long = Math.hypot(...along), u = along.map((v) => v / long);
    const w = [back[1] * u[2] - back[2] * u[1], back[2] * u[0] - back[0] * u[2], back[0] * u[1] - back[1] * u[0]], two = spot(1), side = Math.sign(w.reduce((s, v, k) => s + v * two[k], 0));
    const at = (a, r = 0.72) => mid.map((v, k) => v + r * (Math.cos(a) * u[k] + side * Math.sin(a) * w[k]));
    const FROM = 0.3, TO = 4.0, N_ = 18, step = (TO - FROM) / N_;
    for (let k = 0; k < N_; k++) bars.push({ a: at(FROM + k * step), b: at(FROM + (k + 1) * step), r: 0.045, color: 'e' });
    for (const r of [0.94, 0.5]) bars.push({ a: at(TO + 0.06), b: at(TO - 0.3, r), r: 0.05, color: 'e' });
    model.load({ balls, bars, around: 2.05 });
  }
  const look = () => model.turnTo(turn, tilt);
  build();
  look();
  // A finger turns it sideways and tips it, and never rolls it, so the two sliders say the same.
  let from = null;
  const hold = (name, act) => stage.box.addEventListener(name, (e) => { e.stopPropagation(); act(e); }, true);
  hold('pointerdown', (e) => { if (!from) { from = [e.pointerId, e.clientX, e.clientY]; try { stage.box.setPointerCapture(e.pointerId); } catch { /* gone already */ } } });
  hold('pointermove', (e) => {
    if (!from || from[0] !== e.pointerId) return;
    go(turn + (e.clientX - from[1]) * 0.011, tilt + (e.clientY - from[2]) * 0.011);
    from = [e.pointerId, e.clientX, e.clientY];
    stage.update();
  });
  for (const name of ['pointerup', 'pointercancel']) hold(name, (e) => { if (from?.[0] === e.pointerId) { from = null; stage.update(); } });
  function go(a, b) { turn = a - TAU * Math.round(a / TAU); tilt = limit(b, -TAU / 4, TAU / 4); look(); }
  stage.numbers(() => {
    const z = depth(), way = clockwise() ? 'clockwise' : 'counterclockwise';
    if (away()) return `4 points away | 1 → 2 → 3: ${way} | **${clockwise() ? 'R' : 'S'}**`;
    return `4 points ${z > 0.35 ? 'toward you' : z < -0.35 ? 'partly away' : 'sideways'} | ${z > 0.35 ? 'you are on the wrong side' : 'keep turning'}`;
  });
  const part = (v) => Math.round(v / TAU * 360);
  stage.slider({ label: 'Turn sideways', min: -180, max: 180, step: 5, get: () => part(turn), set: (v) => go(v / 360 * TAU, tilt), say: (v) => `${say(v)}°` });
  stage.slider({ label: 'Tip', min: -90, max: 90, step: 5, get: () => part(tilt), set: (v) => go(turn, v / 360 * TAU), say: (v) => `${say(v)}°` });
  let sliding = false;
  for (const [name, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) stage.controls.addEventListener(name, () => { sliding = on; if (!on) stage.update(); });
  const choose = (v) => { kind = v; build(); go(...START[v]); };
  stage.choice({ label: 'The molecule', options: KINDS.map((k) => k.name), get: () => kind, set: choose });
  /** The turn and the tip that put the fourth away. */
  const best = () => { const [x, y, z] = spot(3); return [Math.atan2(x, -z), -Math.asin(y)]; };
  const set = (k) => () => { if (kind !== k) choose(k); let b = best(); go(...b); if (!away()) go(b[0], -b[1]); go(Math.round(part(turn) / 5) * 5 / 360 * TAU, Math.round(part(tilt) / 5) * 5 / 360 * TAU); stage.update(); };
  const is = (k) => () => !from && !sliding && kind === k && away();
  return { checks: { first: is(0), mirror: is(1), alanine: is(2), cysteine: is(3) }, solve: { first: set(0), mirror: set(1), alanine: set(2), cysteine: set(3) } };
});
