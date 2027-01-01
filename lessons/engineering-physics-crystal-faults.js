// Faults let the atoms of a crystal move. A hole is dragged through the crystal, and each atom it passes moves one place. And
// the upper half is pushed one place on: in a perfect crystal all bonds give way at once, with half a plane too many a few at a time.
visual('engineering-physics-crystal-faults', (stage) => {
  const W = 360, H = 236, S = 36, COLS = 9, ROWS = 6, X = 36, Y = 30, GOAL = [5, 3], UPPER = 8, WIDE = 1.5;
  const svg = stage.svg(W, H, 'Rows of atoms in a crystal, with one atom missing');
  let mode = 0;

  // ---- A hole ----
  let hole, atoms;
  const fresh = () => {
    hole = [7, 1];
    atoms = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (c !== hole[0] || r !== hole[1]) atoms.push({ c, r, x: c, y: r, marked: c === 3 && r === 3 });
  };
  fresh();
  /** Takes the hole to a place, one neighbor after the other. The atom that was there goes to where the hole was. */
  function take(c, r) {
    c = limit(Math.round(c), 0, COLS - 1);
    r = limit(Math.round(r), 0, ROWS - 1);
    while (c !== hole[0] || r !== hole[1]) {
      const [dx, dy] = [c - hole[0], r - hole[1]], next = Math.abs(dx) >= Math.abs(dy) ? [hole[0] + Math.sign(dx), hole[1]] : [hole[0], hole[1] + Math.sign(dy)];
      const atom = atoms.find((a) => a.c === next[0] && a.r === next[1]);
      [atom.c, atom.r] = hole;
      hole = next;
    }
  }
  const slide = stage.motion((s) => {
    let moves = false;
    for (const a of atoms) for (const [k, to] of [['x', a.c], ['y', a.r]]) {
      a[k] += (to - a[k]) * Math.min(1, s * 16);
      if (Math.abs(to - a[k]) < 0.01) a[k] = to; else moves = true;
    }
    if (!moves) slide.rest();
    draw();
  }, { go: false, held: false });

  // ---- The upper half is pushed ----
  let push = 0; // 0 to 1: how much of it is done
  /** How far the upper atom in column [c] has gone, in places. With the fault, those on the left go first. */
  const gone = (c) => (mode === 1 ? push : limit((push * (UPPER - 1 + 2 * WIDE) - WIDE - c) / WIDE / 2 + 0.5, 0, 1));
  const strained = (c) => gone(c) > 0.08 && gone(c) < 0.92;
  const count = () => Array.from({ length: UPPER }, (_, c) => c).filter(strained).length;

  const layer = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 6, class: 'e grip' });
  function draw() {
    layer.clear();
    for (const e of [halo, grip]) svg.show(e, mode === 0);
    const at = (c, r) => [X + c * S, Y + r * S];
    if (mode === 0) {
      const [gx, gy] = at(...GOAL);
      for (const a of atoms) { const [x, y] = at(a.x, a.y); layer.add('circle', { cx: x, cy: y, r: 14, class: `${a.marked ? 'c' : 'a'} dot`, style: a.marked ? '' : 'opacity:.6' }); }
      layer.add('circle', { cx: gx, cy: gy, r: 17, class: 'c bold dashed' });
      const [hx, hy] = at(...hole);
      for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
      return;
    }
    // Each upper atom is bound to the lower one it is closest to. Between two it holds on to both, and weakly.
    for (let c = 0; c < UPPER; c++) {
      const u = gone(c), [x, y] = at(c + u, 2);
      for (const k of strained(c) ? [c, c + 1] : [c + Math.round(u)]) layer.add('line', { x1: x, y1: y, x2: X + k * S, y2: y + S, class: strained(c) ? 'c bold dashed' : 'f heavy' });
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < (r < 3 ? UPPER : COLS); c++) {
      const [x, y] = at(c + (r < 3 ? gone(c) : 0), r);
      layer.add('circle', { cx: x, cy: y, r: 12, class: `${r < 3 && strained(c) ? 'c' : r < 3 ? 'a' : 'f'} dot`, style: 'stroke-width:1.5' });
    }
  }
  stage.drawn(() => {
    if (stage.calm) for (const a of atoms) [a.x, a.y] = [a.c, a.r]; else if (mode === 0 && atoms.some((a) => a.x !== a.c || a.y !== a.r)) slide.go();
    draw();
  });
  const there = () => atoms.some((a) => a.marked && a.c === GOAL[0] && a.r === GOAL[1]);
  stage.numbers(() => (mode === 0 ? (there() ? 'The [c:red atom] is **in the ring**' : 'Each atom it passes moves **one place**')
    : push > 0.995 ? 'The upper half has moved by **one place**' : `Bonds that give way now: [c:${count()}] of ${UPPER}`));
  stage.choice({ label: 'The crystal', options: ['Hole', 'No fault', 'Half plane'], get: () => mode, set: (k) => { if (k !== mode) [mode, push] = [k, 0]; update(); } });
  const handle = stage.handle({
    at: () => [X + hole[0] * S, Y + hole[1] * S], to: (x, y) => take((x - X) / S, (y - Y) / S),
    axes: [
      { label: 'The hole, across', min: 0, max: COLS - 1, step: 1, get: () => hole[0], set: (v) => take(v, hole[1]) },
      { label: 'The hole, down', min: 0, max: ROWS - 1, step: 1, get: () => hole[1], set: (v) => take(hole[0], v) },
    ],
  });
  const slider = stage.slider({ label: 'Push the upper half', color: 'a', min: 0, max: 100, step: 1, get: () => Math.round(push * 100), set: (v) => { push = v / 100; }, say: (v) => `${v}%` });
  function update() { handle.show(mode === 0); slider.show(mode > 0); }
  update();
  // The way of the hole that brings the red atom two places to the right.
  const WAY = [[4, 1], [4, 3], [3, 3], [3, 2], [5, 2], [5, 3], [4, 3]];
  const slip = (k) => () => { [mode, push] = [k, 1]; update(); stage.update(); };
  return {
    checks: { carry: () => mode === 0 && there(), perfect: () => mode === 1 && push > 0.995, plane: () => mode === 2 && push > 0.995 },
    solve: { carry: () => { if (mode) mode = 0; fresh(); for (const p of WAY) take(...p); update(); stage.update(); }, perfect: slip(1), plane: slip(2) },
    film: { carry: async (film) => { for (const p of WAY) await film.move([X + hole[0] * S, Y + hole[1] * S], [X + p[0] * S, Y + p[1] * S], 0.55, (x, y) => { take((x - X) / S, (y - Y) / S); stage.update(); }); } },
  };
});
