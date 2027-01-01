// Across first, then up: a finger pulls a point over a grid, and its two numbers are drawn as the way from zero, first across and then up.
visual('primary-grid-across-up', (stage) => {
  const MOST = 7, S = 36, LEFT = 54, BASE = 268, TREE = [5, 2], HOUSE = [2, 5];
  let p = [3, 3];
  const X = (v) => LEFT + v * S, Y = (v) => BASE - v * S;
  const svg = stage.svg(360, 296, 'A grid with a tree and a house, and a point with the way to it from zero');
  let lines = '';
  for (let v = 0; v <= MOST; v++) lines += `M${X(v)} ${Y(0)}V${Y(MOST)}M${X(0)} ${Y(v)}H${X(MOST)}`;
  svg.add('path', { d: lines, class: 'grid', style: 'stroke-width:1.5' });
  svg.add('path', { d: `M${X(0)} ${Y(MOST) - 8}V${Y(0)}H${X(MOST) + 8}`, class: 'axis bold' });
  const marks = [[], []];
  for (let v = 0; v <= MOST; v++) {
    marks[0].push(svg.add('text', { x: X(v), y: BASE + 21, class: 'middle', style: 'font-size:15px' }, v));
    marks[1].push(svg.add('text', { x: LEFT - 12, y: Y(v) + 5, class: 'end', style: 'font-size:15px' }, v));
  }
  svg.add('path', { d: `M${X(TREE[0])} ${Y(TREE[1]) + 15}v-16`, class: 'b heavy' });
  for (const [x, y] of [[-8, -6], [8, -6], [0, -14]]) svg.add('circle', { cx: X(TREE[0]) + x, cy: Y(TREE[1]) + y, r: 10, class: 'd solid plain' });
  svg.add('path', { d: `M${X(HOUSE[0]) - 13} ${Y(HOUSE[1]) + 14}v-16l13 -13l13 13v16z`, class: 'c area bold' });
  const across = svg.arrow('a heavy'), up = svg.arrow('b heavy');
  const names = [svg.add('text', { class: 'a middle' }), svg.add('text', { class: 'b' })];
  for (const t of names) svg.set(t, { style: 'font-size:17px;font-weight:600;fill:var(--c);paint-order:stroke;stroke:var(--card);stroke-width:5' });
  const grip = svg.group();
  grip.add('circle', { r: 15, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  stage.drawn(() => {
    const [x, y] = p;
    across.to(X(0), BASE, X(x), BASE, 13);
    up.to(X(x), BASE, X(x), y ? Y(y) + 17 : BASE, 13);
    svg.set(names[0], { x: X(x / 2), y: BASE - 9 }, x ? `${x} across` : '');
    svg.set(names[1], { x: X(x) + (x > 3 ? -9 : 9), y: Y(y / 2) + (y === 1 ? -8 : 5), class: x > 3 ? 'b end' : 'b' }, y ? `${y} up` : '');
    // With one step across there is no room for its words under the point.
    svg.show(names[0], x > 1 || y > 1);
    svg.set(grip.root, { transform: `translate(${X(x)} ${Y(y)})` });
  });
  stage.numbers(() => `The point is at **(**[a:${p[0]}]**,** [b:${p[1]}]**)**`);
  const put = (i, v) => { p[i] = limit(Math.round(v), 0, MOST); };
  stage.handle({
    at: () => [X(p[0]), Y(p[1])], to: (x, y) => { put(0, (x - LEFT) / S); put(1, (BASE - y) / S); },
    axes: ['across', 'up'].map((label, i) => ({ label: `The point, steps ${label}`, min: 0, max: MOST, step: 1, get: () => p[i], set: (v) => put(i, v) })),
  });
  const at = ([x, y]) => p[0] === x && p[1] === y, set = (x, y) => () => { p = [x, y]; stage.update(); };
  return {
    checks: { tree: () => at(TREE), house: () => at(HOUSE), same: () => p[0] === p[1] && p[0] > 0 },
    solve: { tree: set(...TREE), house: set(...HOUSE), same: set(4, 4) },
  };
});
