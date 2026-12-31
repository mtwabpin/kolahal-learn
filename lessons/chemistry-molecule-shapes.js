// The shape of molecules: groups of electrons around an atom push each other apart, in space. Pressed flat they are
// too close, and let go they spring out of the plane.
visual('chemistry-molecule-shapes', (stage) => {
  const NAMES = {
    '2 0': 'CO₂, carbon dioxide', '3 0': 'BF₃, boron trifluoride', '4 0': 'CH₄, methane',
    '2 1': 'SO₂, sulfur dioxide', '3 1': 'NH₃, ammonia', '2 2': 'H₂O, water',
  };
  // How much harder than a bond a lone pair pushes, chosen so that the angles come out as measured: 119, 107 and 104.5 degrees.
  const HARDER = { '2 1': 1.03847, '3 1': 1.22093, '2 2': 1.24422 };
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], times = (v, k) => v.map((c) => c * k);
  let bonds = [], lone = [], flat = true;
  const key = () => `${bonds.length} ${lone.length}`;
  const angle = () => Math.acos(limit(dot(bonds[0], bonds[1]), -1, 1)) * 360 / TAU;

  /** All in one plane, evenly around. */
  function press() {
    const all = bonds.length + lone.length, at = (i) => [Math.cos(i / all * TAU + 0.6), Math.sin(i / all * TAU + 0.6), 0];
    bonds = bonds.map((_, i) => at(i));
    lone = lone.map((_, i) => at(bonds.length + i));
  }
  /** Moves each group a little the way the others push it. Gives the largest step. */
  function relax() {
    const all = [...bonds, ...lone], n = bonds.length, more = HARDER[key()] ?? 1;
    let most = 0;
    const next = all.map((a, i) => {
      const push = [0, 0, 0];
      all.forEach((b, j) => {
        if (i === j) return;
        const v = a.map((c, k) => c - b[k]), l = Math.max(Math.hypot(...v), 0.3), w = (i < n ? 1 : more) * (j < n ? 1 : more) / l ** 3;
        v.forEach((c, k) => { push[k] += c * w; });
      });
      const out = dot(push, a), step = push.map((c, k) => (c - a[k] * out) * 0.02);
      most = Math.max(most, Math.hypot(...step));
      return unit(a.map((c, k) => c + step[k]));
    });
    [bonds, lone] = [next.slice(0, n), next.slice(n)];
    return most;
  }
  /** Out of the plane by a hair, else nothing says which way to go. */
  const loosen = () => { const by = (list, s) => list.map((v, i) => unit([v[0], v[1] + 0.01, v[2] + ((i + s) % 2 ? 0.04 : -0.04)])); [bonds, lone] = [by(bonds, 0), by(lone, bonds.length)]; };
  /** Where a group more goes: away from all others. */
  const free = () => { const s = [...bonds, ...lone].reduce((t, v) => t.map((c, k) => c - v[k]), [0.05, 0.08, 0.3]); return unit(s); };
  function change(b, l) {
    while (bonds.length > b) { const v = bonds.pop(); if (lone.length < l) lone.push(v); }
    while (lone.length > l) { const v = lone.pop(); if (bonds.length < b) bonds.push(v); }
    while (bonds.length < b) bonds.push(free());
    while (lone.length < l) lone.push(free());
    if (flat) press(); else { loosen(); spring(); }
  }

  const model = stage.solid({ height: 270, label: 'An atom with its bonds and lone pairs around it, in 3D', turn: [-0.5, 0.55], spin: false });
  const words = model.label([0, 0, 0], '', 'b');
  function draw() {
    const balls = [{ p: [0, 0, 0], r: 0.4, color: 'text', name: 'The atom in the middle' }], bars = [];
    for (const v of bonds) {
      balls.push({ p: times(v, 1.3), r: 0.29, color: 'd', name: 'A bonded atom' });
      bars.push({ a: [0, 0, 0], b: times(v, 1.3), r: 0.09, color: 'text', to: 'd', hidden: [0.4, 0.29] });
    }
    // A lone pair is a cloud that belongs to the middle atom alone, so it stays close to it.
    for (const v of lone) for (const [d, r] of [[0.45, 0.2], [0.58, 0.26], [0.72, 0.29], [0.84, 0.27]]) balls.push({ p: times(v, d), r, color: 'a', name: 'A lone pair of electrons' });
    // The angle between the first two bonds, as an arc of small bars.
    const [a, b] = bonds, t = angle() / 360 * TAU;
    let side = b.map((c, k) => c - a[k] * dot(a, b));
    if (Math.hypot(...side) < 0.02) side = [-a[1], a[0], 0];
    side = unit(side);
    const on = (u, far) => a.map((c, k) => (c * Math.cos(u) + side[k] * Math.sin(u)) * far), N = 14;
    for (let i = 0; i < N; i++) bars.push({ a: on(t * i / N, 0.72), b: on(t * (i + 1) / N, 0.72), r: 0.025, color: 'b' });
    model.load({ balls, bars, around: 1.6 });
    words.move(on(t / 2, 1.08));
    words.say(degrees());
  }
  let motion = null;
  const exact = () => flat || (!motion?.on && lone.length === 0 && bonds.length < 4);
  const degrees = () => `${exact() ? say(angle(), 0) : say(angle(), 1)}°`;
  function spring() {
    if (stage.calm) for (let i = 0; i < 6000 && relax() > 1e-7; i++); else motion?.go();
  }
  motion = stage.motion((s) => {
    // As many steps as time has passed, so that a slow phone sees the same.
    let most = 0;
    for (let i = 0; i < s * 1800; i++) most = relax();
    if (most < 1e-5) motion.rest();
    stage.update();
  }, { go: false });
  change(4, 0);
  stage.drawn(draw);
  stage.numbers(() => `**${flat ? 'Pressed flat' : NAMES[key()]}** | [b:angle] ${exact() ? '=' : '≈'} ${degrees()}`);
  const press2 = (on) => { flat = on; if (on) { motion.rest(); press(); } else { loosen(); spring(); } };
  stage.buttons([[() => (flat ? 'Let go' : 'Press it flat'), () => press2(!flat)]]);
  // Four groups at most: one more of a kind takes the place of one of the other.
  stage.stepper({ label: 'Bonds', color: 'd', min: 2, max: 4, get: () => bonds.length, set: (v) => change(v, Math.min(lone.length, 4 - v)) });
  stage.stepper({ label: 'Lone pairs', color: 'a', min: 0, max: 2, get: () => lone.length, set: (v) => change(Math.min(bonds.length, 4 - v), v) });
  const show = (b, l) => () => { flat = false; change(b, l); stage.update(); };
  const is4 = (b, l) => () => !flat && !motion.on && bonds.length === b && lone.length === l;
  return {
    checks: { methane: is4(4, 0), ammonia: is4(3, 1), water: is4(2, 2), line: is4(2, 0) },
    solve: { methane: show(4, 0), ammonia: show(3, 1), water: show(2, 2), line: show(2, 0) },
  };
});
