// Cis and trans: a finger turns one half of a molecule about the bond between two carbons. About a single bond that costs little. About a
// double bond the second pair has to break, so the two forms stay two substances.
visual('chemistry-shape-twist', (stage) => {
  const SINGLE = 0, DOUBLE = 1, SAME = 2, PALE = [0.86, 0.86, 0.9];
  let kind = SINGLE, twist = 60;
  const rad = () => twist / 360 * TAU;
  /** In kJ/mol. The double bond is a smooth hill of 270, as in ethene; the single bond is 1,2-dichloroethane, as fitted to measurements (NIST CCCBDB). */
  const energy = (t, k = kind) => { const a = t / 360 * TAU; return k ? 270 * Math.sin(a) ** 2 : 11.2 * (1 + Math.cos(a)) - 6.6 * (1 - Math.cos(2 * a)) + 11.5 * (1 + Math.cos(3 * a)); };
  const torn = () => kind && Math.abs(Math.sin(rad())) > 0.8;
  const word = () => {
    if (kind === SINGLE) return '1,2-dichloroethane';
    if (kind === SAME) return torn() ? 'second pair broken' : '1,1-dichloroethene';
    return torn() ? 'second pair broken' : twist < 30 ? '**cis**: same side' : twist > 150 ? '**trans**: opposite sides' : 'twisted';
  };

  const model = stage.solid({ height: 210, label: 'A molecule with two carbons, whose right half can be turned', turn: [-0.38, 0.3], spin: false });
  const plus = model.label([0, 0, 0], 'δ+', 'e'), minus = model.label([0, 0, 0], 'δ−', 'e');
  const L = 48, WIDE = 292, X = (t) => L + t / 180 * WIDE, Y = (e) => 76 - e / 300 * 64;
  const svg = stage.svg(360, 98, 'The energy that it takes to turn the right half');
  // Under the values, with the controls: the film gives all the room above to the molecule.
  const below = make('div', 'stage');
  below.append(svg.root);
  stage.controls.append(below);
  stage.view = undefined;
  for (const e of [0, 270]) { svg.add('line', { x1: L, x2: L + WIDE, y1: Y(e), y2: Y(e), class: 'grid' }); svg.add('text', { x: L - 6, y: Y(e) + 4, class: 'end' }, e); }
  svg.add('text', { x: L + 4, y: 11 }, 'kJ/mol');
  for (const t of [0, 90, 180]) svg.add('text', { x: X(t), y: 95, class: 'middle' }, `${t}°`);
  const line = svg.add('path', { class: 'c bold' }), ball = svg.add('circle', { r: 7, class: 'c dot' });
  function draw() {
    const half = kind ? 0.67 : 0.77, along = kind ? 0.5 : 1 / 3, out = Math.sqrt(1 - along ** 2), ways = kind ? [0, 180] : [0, 120, 240];
    const balls = [], bars = [], pair = [0, 0];
    for (const side of [-1, 1]) {
      const c = [side * half, 0, 0];
      balls.push({ p: c, r: 0.36, color: 'f', name: 'Carbon' });
      ways.forEach((w, i) => {
        const a = (w + (side > 0 ? twist : 0)) / 360 * TAU, chlorine = kind === SAME ? side < 0 : i === 0, long = chlorine ? 1.75 : 1.09;
        const v = [side * along, out * Math.cos(a), out * Math.sin(a)], p = c.map((n, k) => n + v[k] * long);
        if (chlorine) { pair[0] += v[1]; pair[1] += v[2]; }
        balls.push({ p, r: chlorine ? 0.5 : 0.24, color: chlorine ? 'd' : PALE, name: chlorine ? 'Chlorine' : 'Hydrogen' });
        bars.push({ a: c, b: p, r: 0.09, color: 'f', to: chlorine ? 'd' : PALE, hidden: [0.36, chlorine ? 0.5 : 0.24] });
      });
    }
    for (const y of kind && !torn() ? [-0.11, 0.11] : [0]) bars.push({ a: [-half, y, 0], b: [half, y, 0], r: kind ? 0.065 : 0.1, color: 'f', hidden: [0.34, 0.34] });
    model.load({ balls, bars, around: 2.5 });
    // The two C-Cl pulls together: nothing is left of them when they point to opposite sides.
    const polar = kind === DOUBLE && twist < 40;
    plus.show(polar);
    minus.show(polar);
    plus.move([0, -1.25, 0]);
    minus.move([0, 1.55, 0]);
    svg.set(line, { d: Array.from({ length: 46 }, (_, i) => `${i ? 'L' : 'M'}${round(X(i * 4), 1)} ${round(Y(energy(i * 4)), 1)}`).join('') });
    svg.set(ball, { cx: X(twist), cy: Y(energy(twist)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `${word()} | [c:energy] ${is(energy(twist), 0)} kJ/mol`);
  stage.slider({ label: 'Turn the right half', min: 0, max: 180, step: 10, get: () => twist, set: (v) => { twist = v; }, say: (v) => `${v}°` });
  const begin = (v) => { kind = v; twist = v ? 0 : 60; };
  stage.choice({ label: 'The molecule', options: ['C–C', 'C=C', 'C=C, both Cl on one'], get: () => kind, set: begin });
  const at = (k) => () => kind === k && twist === 180, set = (k) => () => { [kind, twist] = [k, 180]; stage.update(); };
  return { checks: { free: at(SINGLE), trans: at(DOUBLE), same: at(SAME) }, solve: { free: set(SINGLE), trans: set(DOUBLE), same: set(SAME) } };
});
