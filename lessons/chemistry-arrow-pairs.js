// Curly arrows: hydroxide and acetic acid. A finger moves two pairs of electrons, nothing else. The charges are counted from the pairs, and the
// hydrogen goes where its bond is.
visual('chemistry-arrow-pairs', (stage) => {
  const W = 360, H = 222, Y = 126, LEFT = 82, RIGHT = 236;
  // p: whether the pair of the left O is a bond to the hydrogen. q: whether the pair of the O–H bond on the right is at the right O alone.
  let p = 0, q = 0, finger = null, near = 180, been = false, bare = false, was = false;
  const goal = () => (p && q ? LEFT + 54 : p ? 159 : q ? 166 : 180);
  const spots = { p: () => [[LEFT, Y - 27], [(LEFT + near) / 2, Y]], q: () => [[(near + RIGHT) / 2, Y], [RIGHT, Y - 27]] };
  const at = (k) => (finger?.pair === k ? finger.at : spots[k]()[k === 'p' ? p : q]);
  /** Charge = electrons of the free atom − its lone electrons − its bonds. */
  const charge = { left: () => 6 - (p ? 4 : 6) - (p ? 2 : 1), right: () => 6 - (q ? 6 : 4) - (q ? 1 : 2), h: () => 1 - p - (q ? 0 : 1) };
  function put(k, v) {
    if (k === 'p') p = v; else q = v;
    if (p && q) been = true;
    else if (been && !p && q) bare = true;
    else if (been && p && !q) { been = false; bare = false; }
    if (stage.calm) near = goal(); else motion.go();
  }

  const svg = stage.svg(W, H, 'A hydroxide ion on the left and acetic acid on the right, with their bonds and lone pairs of electrons');
  const picture = svg.group();
  const line = (x1, y1, x2, y2, c = 'f heavy') => picture.add('line', { x1, y1, x2, y2, class: c });
  const atom = (x, y, r, c, text) => { picture.add('circle', { cx: x, cy: y, r, class: `${c} dot` }); picture.add('text', { x, y: y + 5, class: 'middle on' }, text); };
  /** Two dots side by side, across the way out from their atom. */
  const pair = (x, y, turn, c, r = 3.2) => { const a = turn * Math.PI / 180, [u, v] = [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5]; for (const s of [-1, 1]) picture.add('circle', { cx: x + s * u, cy: y + s * v, r, class: `${c} solid plain` }); };
  const lone = (x, y, a, d) => { const t = a * Math.PI / 180; pair(x + d * Math.cos(t), y + d * Math.sin(t), a + 90, 'f'); };
  const sign = (x, y, n) => { if (n) picture.add('text', { x, y, class: `${n > 0 ? 'c' : 'a'} strong middle`, style: 'font-size:22px' }, n > 0 ? '+' : '−'); };
  /** A curly arrow: from where the pair was to where it goes, over the top. */
  const curl = ([x1, y1], [x2, y2], lift, c, pale) => {
    const [mx, my] = [(x1 + x2) / 2, Math.min(y1, y2) - lift], l = Math.hypot(x2 - mx, y2 - my), [ux, uy] = [(x2 - mx) / l, (y2 - my) / l];
    picture.add('path', { d: `M${x1} ${y1}Q${mx} ${my} ${x2 - ux * 8} ${y2 - uy * 8}`, class: `${c} bold ${pale ? 'dashed' : ''}`, style: 'fill:none' });
    picture.add('path', { d: `M${x2} ${y2}L${x2 - ux * 11 - uy * 5} ${y2 - uy * 11 + ux * 5}L${x2 - ux * 11 + uy * 5} ${y2 - uy * 11 - ux * 5}Z`, class: `${c} solid` });
  };
  function draw() {
    if (stage.held) was = true;
    else if (was) {
      was = false;
      if (finger) {
        // To the nearer of its two places. Let go far from both, it goes back.
        const { pair: k, at: [x, y] } = finger, [a, b] = spots[k]().map(([u, v]) => Math.hypot(x - u, y - v)), had = k === 'p' ? p : q;
        finger = null;
        put(k, Math.min(a, b) > 52 ? had : b < a ? 1 : 0);
      }
    }
    picture.clear();
    line(LEFT, Y, 34, Y);
    line(RIGHT, Y, 296, Y); line(296, Y, 334, Y + 30);
    for (const d of [-3.5, 3.5]) line(296 + d, Y, 296 + d, 64);
    if (p) line(LEFT, Y, near, Y, 'b heavy');
    if (!q) line(near, Y, RIGHT, Y, 'd heavy');
    if (p && !q) picture.add('circle', { cx: near, cy: Y, r: 21, class: 'c bold dashed', style: 'fill:none' });
    atom(34, Y, 12, 'f', 'H'); atom(LEFT, Y, 18, 'a', 'O'); atom(near, Y, 12, 'f', 'H'); atom(RIGHT, Y, 18, 'a', 'O');
    atom(296, Y, 15, 'f', 'C'); atom(296, 60, 18, 'a', 'O');
    picture.add('text', { x: 336, y: Y + 48, class: 'middle' }, 'CH₃');
    for (const a of [60, 120]) { lone(LEFT, Y, a, 27); lone(RIGHT, Y, a, 27); }
    lone(296, 60, -35, 27); lone(296, 60, -145, 27);
    sign(LEFT - 27, Y - 22, charge.left()); sign(RIGHT + 27, Y - 22, charge.right()); sign(near, Y - 24, charge.h());
    // The arrow of each pair, from where it was. Dashed: where the first one can go.
    const from = { p: [LEFT + 8, Y - 38], q: [208, Y - 15] };
    if (finger?.pair === 'p' && !p) curl(from.p, [finger.at[0], finger.at[1] - 12], 22, 'b');
    else if (!finger && p) curl(from.p, [at('p')[0], Y - 17], 24, 'b');
    else if (!finger && !q) curl(from.p, [spots.p()[1][0], Y - 6], 24, 'b', true);
    if (finger?.pair === 'q' && !q) curl(from.q, [finger.at[0] - 6, finger.at[1] - 12], 22, 'd');
    else if (!finger && q) curl(from.q, [RIGHT - 12, Y - 38], 20, 'd');
    for (const [k, c] of [['p', 'b'], ['q', 'd']]) {
      const [x, y] = at(k), bond = !finger && (k === 'p' ? p : !q);
      picture.add('circle', { cx: x, cy: y, r: 15, class: `${c} halo`, style: 'fill:var(--card);fill-opacity:.35' });
      pair(x, y, bond ? 90 : 0, c, 5);
    }
    picture.add('text', { x: 62, y: 198, class: 'middle' }, p && q ? 'water' : 'hydroxide');
    picture.add('text', { x: 268, y: 198, class: 'middle' }, p && q ? 'acetate' : 'acetic acid');
  }
  const motion = stage.motion((s) => {
    const to = goal(), d = to - near;
    near = Math.abs(d) < 0.6 ? to : near + d * Math.min(1, s * 9);
    if (near === to) motion.rest();
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  const words = { p: ['a lone pair of the left O', 'a bond to H'], q: ['the bond between H and O', 'a lone pair of the right O'] };
  for (const k of ['p', 'q']) {
    stage.handle({
      at: () => at(k), to: (x, y) => { finger = { pair: k, at: [limit(x, 16, W - 16), limit(y, 16, H - 16)] }; },
      axes: [{ label: k === 'p' ? 'Electron pair of the hydroxide' : 'Electron pair of the O–H bond', min: 0, max: 1, step: 1, get: () => (k === 'p' ? p : q), set: (v) => put(k, v >= 0.5 ? 1 : 0), say: (v) => words[k][Math.round(v)] }],
    });
  }
  stage.numbers(() => `electrons around the H: **${2 * p + (q ? 0 : 2)}** | charge of all: **−1**`);
  const set = (...list) => () => { for (const [k, v] of list) put(k, v); near = goal(); stage.update(); };
  return {
    checks: { four: () => !stage.held && !!p && !q, both: () => !stage.held && !!p && !!q, back: () => !stage.held && !p && !q && been && bare },
    solve: { four: set(['q', 0], ['p', 1]), both: set(['p', 1], ['q', 1]), back: set(['p', 1], ['q', 1], ['p', 0], ['q', 0]) },
    film: { back: async (film) => { await film.set(0, 0); await film.wait(0.3); await film.set(1, 0); } },
  };
});
