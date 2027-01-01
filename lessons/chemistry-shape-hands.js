// Left and right hand: a molecule with four different groups stands over three pockets, one for each of its lower groups. Turned far
// enough it fits. Its mirror image doesn't, however it is turned.
visual('chemistry-shape-hands', (stage) => {
  const KINDS = ['Alanine', 'Mirror image', 'Glycine'], PALE = [0.86, 0.86, 0.9];
  // Seen from above (from the H), COOH, CH3 and NH2 follow each other clockwise in L-alanine, the form in our proteins.
  const GROUPS = [['COOH', 'c', 0.42], ['CH₃', 'b', 0.36], ['NH₂', 'a', 0.36]], FIT = 200, OUT = 1.3, LOW = -0.25, FLOOR = -1.2;
  let kind = 0, turn = 0, mirror = 1, tried = new Set();
  const place = (i, m = kind === 1 ? -1 : 1) => { const a = i * 120 / 360 * TAU, t = turn / 360 * TAU, [x, z] = [m * Math.cos(a), Math.sin(a)]; return [x * Math.cos(t) - z * Math.sin(t), x * Math.sin(t) + z * Math.cos(t)]; };
  const pocket = (i) => { const a = (i * 120 + FIT) / 360 * TAU; return [Math.cos(a), Math.sin(a)]; };
  const inside = (i) => { const [x, z] = place(i), [u, v] = pocket(i); return Math.hypot(x - u, z - v) < 0.05; }, count = () => GROUPS.filter((_, i) => inside(i)).length;
  const go = (v) => {
    const from = turn;
    turn = limit(Math.round(v / 10) * 10, 0, 350);
    // Also what a quick finger has passed.
    if (kind === 1) for (let t = Math.min(from, turn); t <= Math.max(from, turn); t += 10) tried.add(Math.floor(t / 60));
  };

  const model = stage.solid({ height: 290, label: 'A molecule in 3D over three colored pockets', turn: [0.25, 0.5], spin: false });
  const names = GROUPS.map(([text, c]) => model.label([0, 0, 0], text, c));
  function draw() {
    const balls = [{ p: [0, 0.2, 0], r: 0.4, color: 'f', name: 'Carbon in the middle' }, { p: [0, 1.25, 0], r: 0.26, color: PALE, name: 'Hydrogen' }];
    const bars = [{ a: [0, 0.2, 0], b: [0, 1.25, 0], r: 0.1, color: 'f', to: PALE, hidden: [0.4, 0.26] }];
    GROUPS.forEach(([text, c, r], i) => {
      const hydrogen = kind === 2 && i === 1, [x, z] = place(i, mirror), p = [x * OUT, LOW, z * OUT], [u, v] = pocket(i), size = hydrogen ? 0.26 : r, color = hydrogen ? PALE : c;
      balls.push({ p, r: size, color, name: hydrogen ? 'Hydrogen' : text });
      bars.push({ a: [0, 0.2, 0], b: p, r: 0.1, color: 'f', to: color, hidden: [0.4, size] });
      // A pocket is a ring on the floor.
      const on = (k) => { const a = k / 14 * TAU; return [u * OUT + 0.46 * Math.cos(a), FLOOR, v * OUT + 0.46 * Math.sin(a)]; };
      for (let k = 0; k < 14; k++) bars.push({ a: on(k), b: on(k + 1), r: 0.055, color: c });
      if (inside(i) && mirror === (kind === 1 ? -1 : 1)) for (const y of [-0.75, -0.93, -1.11]) balls.push({ p: [u * OUT, y, v * OUT], r: 0.06, color: 'text' });
      names[i].move([x * (OUT + 0.75), LOW + 0.12, z * (OUT + 0.75)]);
      names[i].say(hydrogen ? 'H' : text);
    });
    model.load({ balls, bars, around: 2.2 });
  }
  stage.drawn(draw);
  // Mirrored before the eyes: it gets flat, and comes out on the other side.
  const motion = stage.motion((s) => {
    const to = kind === 1 ? -1 : 1;
    mirror = to > mirror ? Math.min(to, mirror + s * 2.6) : Math.max(to, mirror - s * 2.6);
    if (mirror === to) motion.rest();
    draw();
  }, { go: false });
  stage.numbers(() => `groups in their pockets: **${count()}** of 3`);
  stage.slider({ label: 'Turn it', min: 0, max: 350, step: 10, get: () => turn, set: go, say: (v) => `${v}°` });
  const choose = (v) => { kind = v; turn = 0; tried = new Set(); if (stage.calm) mirror = v === 1 ? -1 : 1; else motion.go(); };
  stage.choice({ label: 'The molecule', options: KINDS, get: () => kind, set: choose });
  const set = (k) => () => { if (kind !== k) choose(k); go(FIT); stage.update(); };
  return {
    checks: { fits: () => kind === 0 && count() === 3, around: () => kind === 1 && tried.size === 6, glycine: () => kind === 2 && count() === 3 },
    solve: { fits: set(0), around: () => { choose(1); go(350); stage.update(); }, glycine: set(2) },
  };
});
