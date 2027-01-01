// The same seven numbers make another tree when they come in another order. Each number has its column, and its height says when it came: a finger pulls it earlier or later.
visual('programming-balanced-order', (stage) => {
  const W = 360, H = 318, N = 7, INK = 'stroke:none;fill:var(--text)', X = (n) => 58 + (n - 1) * 47, Y = (turn) => 38 + turn * 41;
  let order = [3, 5, 1, 6, 2, 7, 4], drag = null, seed = 11, tries = []; // order[0] came first. tries: the levels of the trees that chance made
  /** Puts the numbers into a search tree, one after another: for each its parent and its level. */
  function tree(list = order) {
    const at = {};
    let root = null;
    for (const n of list) {
      const node = at[n] = { n, low: null, high: null, over: null, level: 1 };
      for (let t = root; t;) { node.over = t; node.level = t.level + 1; const side = n < t.n ? 'low' : 'high'; if (!t[side]) { t[side] = node; break; } t = t[side]; }
      root ??= node;
    }
    return at;
  }
  const levels = () => Math.max(...Object.values(tree()).map((t) => t.level));
  const move = (n, turn) => { const to = limit(Math.round(turn), 0, N - 1); if (order.indexOf(n) === to) return; order = order.filter((k) => k !== n); order.splice(to, 0, n); };
  const random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function shuffle() {
    for (let i = N - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
    tries = [...tries, levels()].slice(-10);
  }
  const svg = stage.svg(W, H, 'Seven numbers, each in its column, as high as it came early, with the lines of the tree they make');
  const g = svg.group(), y = (n) => (drag?.n === n ? drag.y : Y(order.indexOf(n)));
  stage.drawn(() => {
    if (!stage.held) drag = null;
    g.clear();
    g.add('text', { x: 4, y: 14 }, 'came');
    for (let i = 0; i < N; i++) {
      g.add('line', { x1: 34, x2: W - 4, y1: Y(i), y2: Y(i), class: 'grid' });
      g.add('text', { x: 4, y: Y(i) + 5 }, ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'][i]);
    }
    const at = tree(), deep = levels();
    for (const t of Object.values(at)) if (t.over) g.add('line', { x1: X(t.over.n), y1: y(t.over.n), x2: X(t.n), y2: y(t.n), class: 'e bold' });
    for (const t of Object.values(at)) {
      const c = drag?.n === t.n ? 'b' : t.over ? 'a' : 'd';
      g.add('circle', { cx: X(t.n), cy: y(t.n), r: 15, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: X(t.n), cy: y(t.n), r: 15, class: `${c} area ${t.level === deep || !t.over ? 'bold' : ''}` });
      g.add('text', { x: X(t.n), y: y(t.n) + 5.5, class: 'strong middle', style: INK }, t.n);
    }
    g.add('text', { x: W - 4, y: H - 6, class: 'end' }, 'smaller to the left, larger to the right');
  });
  for (let n = 1; n <= N; n++) {
    stage.handle({
      at: () => [X(n), y(n)], way: 'upright', to: (_, py) => { drag = { n, y: limit(py, Y(0) - 8, Y(N - 1) + 8) }; move(n, (drag.y - Y(0)) / (Y(1) - Y(0))); },
      axes: [{ label: `When ${n} came`, min: 1, max: N, step: 1, get: () => order.indexOf(n) + 1, set: (v) => move(n, v - 1) }],
    });
  }
  stage.numbers(() => `**${levels()}** levels${tries.length ? ` | by chance: ${tries.join(' ')}` : ' for 7 numbers'}`);
  stage.buttons([['Shuffle', shuffle]]);
  const set = (list) => () => { order = [...list]; stage.update(); };
  return {
    checks: { line: () => !stage.held && levels() === 7, flat: () => !stage.held && levels() === 3, chance: () => tries.length >= 8 },
    solve: { line: set([1, 2, 3, 4, 5, 6, 7]), flat: set([4, 2, 1, 3, 6, 5, 7]), chance: () => { while (tries.length < 8) shuffle(); stage.update(); } },
    film: { chance: async (film) => { while (tries.length < 8) await film.press('Shuffle', 0.15); } },
  };
});
