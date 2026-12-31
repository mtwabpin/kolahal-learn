// A point in space is a corner of a box whose other end is the origin. Its distance is Pythagoras twice: first across the
// floor, then up. The box can be turned.
visual('math-point-in-space', (stage) => {
  const MOST = 6, MIDDLE = 2.7;
  let p = [2, 2, 1];
  const floor = () => Math.hypot(p[0], p[1]), away = () => Math.hypot(...p);
  // x comes toward the eye, y goes to the right and z up, as in books.
  const at = (x, y, z) => [y - MIDDLE, z - MIDDLE, x - MIDDLE];
  const bar = (a, b, r, color) => ({ a: at(...a), b: at(...b), r, color });

  const model = stage.solid({ height: 290, label: 'A box between the origin and the point P, with the diagonal of its floor and the one through the box', turn: [-0.3, 0.48], spin: false });
  const O = [0, 0, 0], END = MOST + 0.6;
  ['x', 'y', 'z'].forEach((name, i) => { const e = [0, 0, 0]; e[i] = END + 0.45; model.label(at(...e), name, 'abc'[i]); });
  const named = model.label(at(...p), 'P', '');
  function draw() {
    const [x, y, z] = p, bars = [], balls = [];
    for (let k = 0; k <= MOST; k++) bars.push(bar([k, 0, 0], [k, MOST, 0], 0.012, 'line'), bar([0, k, 0], [MOST, k, 0], 0.012, 'line'));
    for (let i = 0; i < 3; i++) {
      const e = [0, 0, 0];
      e[i] = END;
      bars.push(bar(O, e, 0.025, 'f'));
      for (let k = 1; k <= MOST; k++) { const m = [0, 0, 0]; m[i] = k; balls.push({ p: at(...m), r: 0.06, color: 'f' }); }
    }
    // The other edges of the box, thin.
    for (const [a, b] of [[[0, 0, 0], [0, y, 0]], [[0, y, 0], [x, y, 0]], [[0, 0, z], [x, 0, z]], [[0, 0, z], [0, y, z]], [[x, 0, z], [x, y, z]], [[0, y, z], [x, y, z]], [[0, 0, 0], [0, 0, z]], [[x, 0, 0], [x, 0, z]], [[0, y, 0], [0, y, z]]]) {
      if (a.some((v, i) => v !== b[i])) bars.push(bar(a, b, 0.03, 'f'));
    }
    // The way along the three axes, then the two diagonals.
    if (x) bars.push(bar(O, [x, 0, 0], 0.075, 'a'));
    if (y) bars.push(bar([x, 0, 0], [x, y, 0], 0.075, 'b'));
    if (z) bars.push(bar([x, y, 0], p, 0.075, 'c'));
    if (floor() && z) bars.push(bar(O, [x, y, 0], 0.075, 'd'));
    if (away()) bars.push(bar(O, p, 0.1, 'e'));
    balls.push({ p: at(...O), r: 0.13, color: 'text' }, { p: at(...p), r: 0.2, color: 'text' });
    model.load({ balls, bars, around: 4.9 });
    named.move(at(x, y, z + 0.6));
  }
  stage.drawn(draw);
  stage.numbers(() => `$P(\\a{${p[0]}}, \\b{${p[1]}}, \\c{${p[2]}})$ | [d:floor] $= \\sqrt{${p[0] ** 2} + ${p[1] ** 2}}$ ${is(floor())} | [e:distance] $= \\sqrt{${p[0] ** 2 + p[1] ** 2} + ${p[2] ** 2}}$ ${is(away())}`);
  [['x', 'toward you', 'a'], ['y', 'to the right', 'b'], ['z', 'up', 'c']].forEach(([letter, label, color], i) => stage.stepper({
    label: `${letter}, ${label}`, color, min: 0, max: MOST, get: () => p[i], set: (v) => { p = p.map((w, k) => (k === i ? v : w)); },
  }));
  const is3 = (...q) => () => q.every((v, i) => v === p[i]), go = (...q) => () => { p = q; stage.update(); };
  return { checks: { flat: is3(4, 3, 0), seven: is3(2, 3, 6) }, solve: { flat: go(4, 3, 0), seven: go(2, 3, 6) } };
});
