// From words to a tree: two brackets are pulled along a line of code, and the tree that a parser makes of it hangs under the words.
visual('programming-compiler-tree', (stage) => {
  const W = 360, H = 326, WORDS = ['t', '=', '15', '+', '60', '*', '60', '*', 'h'], VALUES = { h: 2 };
  const LINE = 62, GRIP = 18, TOP = 112, DEEP = 46, INK = 'stroke:none;fill:var(--text)', MONO = `font-family:var(--mono);font-variant-ligatures:none;${INK}`;
  const X = (i) => 20 + i * 40, sign = (s) => (s === '*' ? '×' : s);
  let left = 0, right = 3; // the brackets go from number `left` to number `right` of the four: 15, 60, 60, h
  /**
   * The parser. It takes words from the front: sum = product { + product }, product = one { * one }, one = a number, a name or ( sum ).
   * That a sum is made of products is all there is to "× before +". at: the place of the word in the line.
   */
  function parse(from, to) {
    const list = WORDS.map((w, at) => ({ w, at })).slice(2);
    if (from !== null) { list.splice(to * 2 + 1, 0, { w: ')' }); list.splice(from * 2, 0, { w: '(' }); }
    const many = (part, op) => () => {
      let tree = part();
      while (list[0]?.w === op) { const { at } = list.shift(); tree = { w: op, at, l: tree, r: part() }; }
      return tree;
    };
    const one = () => { const t = list.shift(); if (t.w !== '(') return t; const inside = sum(); list.shift(); return inside; };
    const product = many(one, '*'), sum = many(product, '+');
    return { w: '=', at: 1, l: { w: 't', at: 0 }, r: sum() };
  }
  const value = (n) => (n.w === '=' ? value(n.r) : n.w === '+' ? value(n.l) + value(n.r) : n.w === '*' ? value(n.l) * value(n.r) : VALUES[n.w] ?? Number(n.w));
  /** How deep each word hangs, by its place in the line. */
  function depths(n, d = 0, out = []) { out[n.at] = d; if (n.l) { depths(n.l, d + 1, out); depths(n.r, d + 1, out); } return out; }
  const plain = depths(parse(null)).join(), tree = () => parse(left, right), shape = () => depths(tree()).join();

  const svg = stage.svg(W, H, 'A line of code with a pair of brackets, and under each word its place in the tree');
  const g = svg.group();
  const text = (x, y, s, c = '', style = INK) => g.add('text', { x, y, class: c, style }, s);
  let shown = depths(tree()); // where the words are drawn: they glide to their new depth
  const bracket = (which) => [X(which ? right * 2 + 2 : left * 2 + 2) + (which ? 20 : -20), GRIP];
  function draw() {
    const root = tree(), goal = depths(root);
    if (stage.calm) shown = goal;
    else if (goal.some((d, i) => Math.abs(d - shown[i]) > 0.002)) motion?.go();
    g.clear();
    const [a] = bracket(0), [b] = bracket(1), Y = (i) => TOP + shown[i] * DEEP;
    g.add('rect', { x: a, y: LINE - 20, width: b - a, height: 30, rx: 8, class: 'e area plain', style: 'fill-opacity:.16' });
    WORDS.forEach((w, i) => text(X(i), LINE, sign(w), 'middle', `${MONO};font-size:18px`));
    for (const [x, s] of [[a, '('], [b, ')']]) {
      g.add('path', { d: `M${x} ${GRIP + 8}V${LINE - 22}`, class: 'e dashed' });
      text(x, LINE + 1, s, 'middle', 'font-family:var(--mono);stroke:none;fill:var(--accent);font-size:24px;font-weight:700');
      g.add('circle', { cx: x, cy: GRIP, r: 14, class: 'e halo' });
      g.add('circle', { cx: x, cy: GRIP, r: 8, class: 'e grip' });
    }
    const nodes = [], walk = (n) => { nodes.push(n); for (const c of [n.l, n.r]) if (c) { g.add('path', { d: `M${X(n.at)} ${Y(n.at)}L${X(c.at)} ${Y(c.at)}`, class: 'f bold' }); walk(c); } };
    walk(root);
    for (const n of nodes) {
      const x = X(n.at), y = Y(n.at), hue = n.w === '+' ? 'b' : n.w === '*' ? 'a' : 'f';
      for (const style of ['fill:var(--card)', '']) {
        const c = style ? 'plain' : `${hue} area bold`;
        if (n.l) g.add('circle', { cx: x, cy: y, r: 14, class: c, style: style || null }); else g.add('rect', { x: x - 15, y: y - 13, width: 30, height: 26, rx: 6, class: c, style: style || null });
      }
      text(x, y + 6, sign(n.w), 'middle', `${MONO};font-size:16px`);
      if (n.l && n.w !== '=') text(x, y + 31, value(n), 'middle strong', 'stroke:none;fill:var(--good)');
    }
    text(150, TOP + 5, `t becomes ${value(root)}`, 'strong');
  }
  let motion = null;
  motion = stage.motion((s) => {
    const goal = depths(tree()), k = 1 - Math.exp(-s * 9);
    shown = shown.map((d, i) => (Math.abs(goal[i] - d) < 0.002 ? goal[i] : d + (goal[i] - d) * k));
    if (goal.every((d, i) => d === shown[i])) motion.rest();
    draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  const setLeft = (v) => { left = limit(Math.round(v), 0, right - 1); }, setRight = (v) => { right = limit(Math.round(v), left + 1, 3); };
  const names = ['15', 'the first 60', 'the second 60', 'h'];
  stage.handle({
    at: () => bracket(0), way: 'sideways', to: (x) => setLeft((x - 80) / 80),
    axes: [{ label: 'Opening bracket', min: 0, max: 2, step: 1, get: () => left, set: setLeft, say: (v) => `before ${names[v]}` }],
  });
  stage.handle({
    at: () => bracket(1), way: 'sideways', to: (x) => setRight((x - 120) / 80),
    axes: [{ label: 'Closing bracket', min: 1, max: 3, step: 1, get: () => right, set: setRight, say: (v) => `after ${names[v]}` }],
  });
  stage.numbers(() => `With h = 2: **t = ${value(tree())}** | ${shape() === plain ? 'the same tree as without brackets' : '[c:another tree] than without brackets'}`);
  const go = (l, r) => () => { [left, right] = [l, r]; stage.update(); };
  return {
    checks: {
      plus: () => value(tree()) === 9000,
      spare: () => shape() === plain && right - left < 3,
      other: () => shape() !== plain && value(tree()) === value(parse(null)),
    },
    solve: { plus: go(0, 1), spare: go(1, 2), other: go(2, 3) },
    film: {
      // The closing bracket has to go first, as the two don't pass each other.
      spare: async (film) => { await film.set(1, 2); await film.set(0, 1); await film.wait(0.6); },
      other: async (film) => { await film.set(1, 3); await film.set(0, 2); await film.wait(0.6); },
    },
  };
});
