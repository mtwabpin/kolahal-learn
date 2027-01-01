// Three transfers between four accounts, each an arrow whose tip is pulled to another account. Each locks one account, then wants the other. When the waiting goes round in a circle, nobody can go on.
visual('programming-changing-circle', (stage) => {
  const W = 360, H = 312, AT = [[180, 34], [318, 268], [42, 268], [180, 190]], COLORS = ['a', 'b', 'e'], INK = 'stroke:none;fill:var(--text)', R = 21;
  let to = [3, 3, 3], order = 0, pull = null; // transfer i goes from account i to account to[i]
  /** The accounts of transfer i, in the order in which it locks them. */
  const locks = (i) => (order && to[i] < i ? [to[i], i] : [i, to[i]]);
  /** Plays it: all take their first lock at the same moment, then whoever can goes on. */
  function run() {
    const holder = [null, null, null, null], has = [0, 0, 0], ended = [];
    let circle = [], first = null, waits = null;
    const take = (i) => { const a = locks(i)[has[i]]; if (holder[a] !== null) return false; holder[a] = i; has[i]++; return true; };
    for (let i = 0; i < 3; i++) take(i);
    first = [...holder];
    waits = [0, 1, 2].map((i) => holder[locks(i)[has[i]]] ?? null);
    const free = (i) => { ended.push(i); holder.forEach((h, a) => { if (h === i) holder[a] = null; }); };
    while (ended.length < 3) {
      const open = [0, 1, 2].filter((i) => !ended.includes(i));
      let moved = false;
      for (const i of open) { while (has[i] < 2 && take(i)) moved = true; if (has[i] === 2) { free(i); moved = true; } }
      if (moved) continue;
      // Nobody can: follow the waiting until somebody comes up twice.
      const path = [];
      let i = open[0];
      while (!path.includes(i)) { path.push(i); i = holder[locks(i)[has[i]]]; }
      circle = path.slice(path.indexOf(i));
      break;
    }
    return { circle, first, waits, ended };
  }
  const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // How far the tip stays from the account: so much that two fingers' places never meet, whichever accounts are chosen.
  const far = (k) => (k === 3 ? 40 : 62);
  /** From the edge of one account toward the other, a little to the side, so that there and back aren't on each other. */
  const ends = (i) => { const a = AT[i], b = AT[to[i]], [ux, uy] = unit(a, b), s = 8, d = far(to[i]); return [[a[0] + ux * 24 - uy * s, a[1] + uy * 24 + ux * s], [b[0] - ux * d - uy * s, b[1] - uy * d + ux * s]]; };
  const near = (i, x, y) => [0, 1, 2, 3].filter((k) => k !== i).reduce((b, k) => (Math.hypot(AT[k][0] - x, AT[k][1] - y) < Math.hypot(AT[b][0] - x, AT[b][1] - y) ? k : b));
  const svg = stage.svg(W, H, 'Four accounts, and three transfers as arrows from one to another'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { to[pull.i] = near(pull.i, pull.x, pull.y); pull = null; }
    g.clear();
    const { circle, first } = run();
    for (let i = 0; i < 3; i++) {
      const [a, b] = ends(i), tip = pull?.i === i ? [pull.x, pull.y] : b, c = circle.includes(i) ? 'c' : COLORS[i];
      const [ux, uy] = unit(tip, AT[to[i]]);
      g.add('line', { x1: a[0], y1: a[1], x2: tip[0], y2: tip[1], class: `${c} ${circle.includes(i) ? 'heavy' : 'bold'}` });
      if (pull?.i !== i) { const l = far(to[i]) - 24; g.arrow(`${c} bold`).to(tip[0] + ux * 9, tip[1] + uy * 9, tip[0] + ux * l, tip[1] + uy * l, 9); }
    }
    AT.forEach(([x, y], k) => {
      const h = first[k], c = h === null ? 'f' : COLORS[h];
      g.add('circle', { cx: x, cy: y, r: R, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: x, cy: y, r: R, class: `${c} ${h === null ? '' : 'area heavy'}` });
      g.add('text', { x, y: y + 5, class: 'strong middle', style: INK }, k + 1);
    });
    [[212, 39, ''], [W - 4, 309, 'end'], [4, 309, '']].forEach(([x, y, c], i) => g.add('text', { x, y, class: `${COLORS[i]} strong ${c}` }, `transfer ${'ABC'[i]}`));
    for (let i = 0; i < 3; i++) { const [x, y] = pull?.i === i ? [pull.x, pull.y] : ends(i)[1]; g.add('circle', { cx: x, cy: y, r: 14, class: `${COLORS[i]} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${COLORS[i]} grip` }); }
  });
  for (let i = 0; i < 3; i++) stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : ends(i)[1]), to: (x, y) => { pull = { i, x: limit(x, 14, W - 14), y: limit(y, 14, H - 14) }; },
    axes: [{ label: `Transfer ${'ABC'[i]}, from account ${i + 1}: where to`, min: 1, max: 4, step: 1, get: () => to[i] + 1, set: (v) => { const t = Math.round(v) - 1; if (t !== i) to[i] = t; else to[i] = to[i] > i ? Math.max(0, i - 1) : i + 1; } }],
  });
  const name = (i) => 'ABC'[i];
  stage.numbers(() => { const { circle, ended } = run(); return circle.length ? `[c:${[...circle, circle[0]].map(name).join(' waits for ')}]` : `one after another: **${ended.map(name).join(', ')}**`; });
  stage.choice({ label: 'Which account is locked first', options: ['First the one that pays', 'First the smaller number'], get: () => order, set: (v) => { order = v; } });
  const ring = () => to.every((t) => t < 3) && new Set(to).size === 3, still = () => !stage.held;
  const go = (o, ...t) => () => { order = o; to = t; stage.update(); };
  const film = (o, ...t) => async (f) => {
    for (let i = 0; i < 3; i++) if (to[i] !== t[i]) { const a = ends(i)[1], was = to[i]; to[i] = t[i]; const b = ends(i)[1]; to[i] = was; await f.move(a, b, 1); await f.wait(0.5); }
    if (order !== o) await f.press(['First the one that pays', 'First the smaller number'][o], 0.6);
  };
  return {
    checks: { two: () => still() && !order && run().circle.length === 2, three: () => still() && !order && run().circle.length === 3, order: () => still() && order === 1 && ring() },
    solve: { two: go(0, 1, 0, 3), three: go(0, 1, 2, 0), order: go(1, 1, 2, 0) },
    film: { two: film(0, 1, 0, 3), three: film(0, 1, 2, 0), order: film(1, 1, 2, 0) },
  };
});
