// A quadtree: a square with too many dots splits into four. A finger pulls one dot, and the squares and the tree under them follow.
visual('programming-near-quadtree', (stage) => {
  const W = 360, H = 328, SIDE = 236, X0 = 62, Y0 = 2, DEEPEST = 5, TREE = 254, LEVEL = 14; // DEEPEST: a square is halved 5 times at most
  const FIXED = [[37, 51], [81, 96], [37, 214], [52, 214], [22, 155], [96, 155], [155, 199], [214, 155]];
  let dot = [190, 44], most = 1;
  const all = () => [dot, ...FIXED];

  /** The tree over a square: it splits while it has more dots than it may have. mine: whether the dot that is pulled is in it. */
  function split(x, y, side, dots, depth = 0) {
    const node = { x, y, side, depth, count: dots.length, mine: dots.includes(dot), parts: [] };
    if (dots.length > most && depth < DEEPEST) {
      const h = side / 2;
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) node.parts.push(split(x + i * h, y + j * h, h, dots.filter(([u, v]) => (u >= x + h) === !!i && (v >= y + h) === !!j), depth + 1));
    }
    return node;
  }
  const leaves = (n) => (n.parts.length ? n.parts.flatMap(leaves) : [n]), deep = (n) => Math.max(...leaves(n).map((l) => l.depth));
  const tree = () => split(0, 0, SIDE, all()), own = (n = tree()) => leaves(n).find((l) => l.mine);
  /** The squares there are without the dot that is pulled. */
  const before = () => leaves(split(0, 0, SIDE, FIXED)).length;

  const svg = stage.svg(W, H, 'A square with dots that is split into smaller squares, and under it the tree of these squares');
  const squares = svg.group({ transform: `translate(${X0} ${Y0})` }), twigs = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    squares.clear();
    twigs.clear();
    const root = tree(), ends = leaves(root), step = Math.min(15, (W - 12) / ends.length), left = (W - step * (ends.length - 1)) / 2;
    for (const l of ends) squares.add('rect', { x: l.x, y: l.y, width: l.side, height: l.side, class: l.mine ? 'e area' : l.count ? 'a area' : 'f', style: `stroke-width:1.5;${l.mine ? 'fill-opacity:.4' : l.count ? 'fill-opacity:.16' : 'stroke-opacity:.7'}` });
    for (const [cx, cy] of FIXED) squares.add('circle', { cx, cy, r: 5.5, class: 'a dot', style: 'stroke-width:1.5' });
    let next = 0;
    /** Draws what is under a node, then the node over the middle of it. Gives its place. */
    const grow = (n) => {
      const y = TREE + n.depth * LEVEL, under = n.parts.map((q) => [grow(q), q]), x = under.length ? (under[0][0] + under[3][0]) / 2 : left + step * next++;
      for (const [u, q] of under) twigs.add('path', { d: `M${round(x, 1)} ${y}L${round(u, 1)} ${y + LEVEL}`, class: q.mine ? 'e bold' : 'f', style: q.mine ? '' : 'stroke-width:1;stroke-opacity:.8' });
      n.at = [x, y];
      return x;
    };
    grow(root);
    const nodes = (n) => { n.parts.forEach(nodes); twigs.add('circle', { cx: n.at[0], cy: n.at[1], r: n.parts.length ? 3 : n.count ? 4 : 3, class: n.mine ? 'e dot' : n.parts.length ? 'f dot' : n.count ? 'a dot' : 'f', style: n.count ? 'stroke-width:1' : 'fill:var(--card)' }); };
    nodes(root);
    for (const e of [halo, grip]) svg.set(e, { cx: dot[0] + X0, cy: dot[1] + Y0 });
  });
  stage.numbers(() => { const n = leaves(tree()).length, d = deep(tree()); return `squares: **${n}** | [e:the dot is ${own().depth} ${own().depth === 1 ? 'step' : 'steps'} down] | a grid this fine: ${4 ** d} cells`; });
  const go = (x, y) => { dot = [limit(x, 3, SIDE - 3), limit(y, 3, SIDE - 3)]; };
  stage.handle({
    at: () => [dot[0] + X0, dot[1] + Y0], to: (x, y) => go(x - X0, y - Y0),
    axes: [{ label: 'The dot, from left to right', min: 3, max: SIDE - 3, step: 1, get: () => Math.round(dot[0]), set: (v) => go(v, dot[1]) }, { label: 'The dot, from top to bottom', min: 3, max: SIDE - 3, step: 1, get: () => Math.round(dot[1]), set: (v) => go(dot[0], v) }],
  });
  stage.stepper({ label: 'Dots in a square, at most', min: 1, max: 4, get: () => most, set: (v) => { most = v; } });
  return {
    checks: { deep: () => !stage.held && own().depth === DEEPEST, calm: () => !stage.held && most === 1 && leaves(tree()).length === before(), four: () => !stage.held && most === 4 },
    solve: {
      deep: () => { most = 1; go(79, 99); stage.update(); },
      calm: () => { most = 1; go(190, 44); stage.update(); },
      four: () => { most = 4; stage.update(); },
    },
  };
});
