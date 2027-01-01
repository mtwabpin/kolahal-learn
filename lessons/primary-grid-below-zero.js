// Left of zero and below zero: a boat at zero on the sea. A finger pulls a bird to any place around it. Under water it is a fish, and its second number has a minus.
visual('primary-grid-below-zero', (stage) => {
  const S = 32, X0 = 180, Y0 = 146, WIDE = 5, HIGH = 4, CLOUD = [-3, 3], SHELL = [4, -2];
  let p = [2, 2];
  const X = (v) => X0 + v * S, Y = (v) => Y0 - v * S;
  const svg = stage.svg(360, 292, 'The sea with a boat at zero. A bird or a fish can be to its left or right, above or below the water');
  svg.add('rect', { x: 4, y: Y0, width: 352, height: 142, class: 'a area plain', style: 'fill-opacity:.16' });
  let lines = '';
  for (let v = -WIDE; v <= WIDE; v++) lines += `M${X(v)} ${Y(HIGH)}V${Y(-HIGH)}`;
  for (let v = -HIGH; v <= HIGH; v++) lines += `M${X(-WIDE)} ${Y(v)}H${X(WIDE)}`;
  svg.add('path', { d: lines, class: 'grid', style: 'stroke-width:1.5' });
  svg.add('path', { d: `M4 ${Y0}H356M${X0} ${Y(HIGH) - 8}V${Y(-HIGH) + 8}`, class: 'axis bold' });
  const [cx, cy] = [X(CLOUD[0]), Y(CLOUD[1])], [sx, sy] = [X(SHELL[0]), Y(SHELL[1])];
  svg.add('path', { d: `M${cx - 18} ${cy + 12}q-10 -2 -7 -12q4 -7 11 -5q4 -13 16 -10q9 2 10 10q11 -1 12 8q0 9 -9 9z`, class: 'f area bold' });
  svg.add('path', { d: `M${sx - 5} ${sy + 15}C${sx - 30} ${sy - 4} ${sx - 12} ${sy - 17} ${sx} ${sy - 17}C${sx + 12} ${sy - 17} ${sx + 30} ${sy - 4} ${sx + 5} ${sy + 15}ZM${sx} ${sy + 14}V${sy - 15}M${sx - 3} ${sy + 14}L${sx - 12} ${sy - 11}M${sx + 3} ${sy + 14}L${sx + 12} ${sy - 11}`, class: 'c area' });
  const across = svg.arrow('a heavy'), up = svg.arrow('b heavy');
  const halo = 'paint-order:stroke;stroke:var(--card);stroke-width:4;stroke-opacity:.8';
  const marks = {};
  for (let v = -WIDE; v <= WIDE; v++) if (v) marks[v] = svg.add('text', { x: X(v), class: 'middle', style: halo }, say(v));
  for (let v = -HIGH; v <= HIGH; v++) if (v) svg.add('text', { x: X0 - 7, y: Y(v) + 5, class: 'end', style: halo }, say(v));
  svg.add('path', { d: `M${X0 - 20} ${Y0 - 7}h40l-8 14h-24z`, class: 'b solid', style: 'stroke:var(--card);stroke-width:2' });
  svg.add('path', { d: `M${X0} ${Y0 - 8}v-25l15 19h-15`, class: 'b area bold' });
  svg.add('text', { x: X0 - 27, y: Y0 - 6, class: 'strong end' }, '0');
  const label = svg.add('text', { class: 'middle', style: `font-size:17px;font-weight:600;fill:var(--text);paint-order:stroke;stroke:var(--card);stroke-width:5` });
  const mover = svg.group();
  mover.add('circle', { r: 19, class: 'e halo', style: 'fill:var(--card)' });
  const bird = mover.group(), fish = mover.group();
  bird.add('path', { d: 'M15 -3l-6 -3q-6 -2 -10 2q-7 5 -14 3q5 7 13 7q9 0 11 -6z', class: 'e solid' });
  bird.add('path', { d: 'M1 0q-7 -4 -8 -13q9 2 13 10', class: 'e solid', style: 'stroke:var(--card);stroke-width:1.5' });
  fish.add('path', { d: 'M15 0q-10 -12 -21 -1l-8 -6v14l8 -6q11 11 21 -1z', class: 'e solid' });
  for (const g of [bird, fish]) g.add('circle', { cx: 8, cy: -3, r: 1.6, style: 'fill:var(--card);stroke:none' });
  let ahead = 1;
  stage.drawn(() => {
    const [x, y] = p;
    across.to(X0, Y0, X(x), Y0, 13);
    up.to(X(x), Y0, X(x), y ? Y(y) + Math.sign(y) * 19 : Y0, 13);
    // The way down would go through the number below the water line, so that one stands above it. Beside the boat there is no room for it, as the 0 is there.
    for (const [v, mark] of Object.entries(marks)) svg.set(mark, { y: +v === x && y < 0 && x !== -1 ? Y0 - 12 : Y0 + 17 });
    svg.show(bird, y >= 0);
    svg.show(fish, y < 0);
    for (const g of [bird, fish]) svg.set(g.root, { transform: `scale(${ahead} 1)` });
    svg.set(mover.root, { transform: `translate(${X(x)} ${Y(y)})` });
    // The label is on the side away from the water line. At the upper and lower edge there is no room for it, so it goes beside. Near the numbers of the upright axis it goes past them.
    const edge = Math.abs(y) === HIGH, side = (x < 0 ? -1 : 1) * (Math.abs(x) > 3 ? -1 : 1);
    svg.set(label, { x: edge ? X(x) + side * 49 : x === -1 ? X0 - 55 : x ? limit(X(x), 34, 326) : X0 + 36, y: Y(y) + (edge ? 6 : y >= 0 ? -25 : 37) }, `(${say(x)}, ${say(y)})`);
  });
  stage.numbers(() => `The ${p[1] < 0 ? 'fish' : 'bird'} is at **(**[a:${say(p[0])}]**,** [b:${say(p[1])}]**)**`);
  const put = (i, v) => {
    const most = i ? HIGH : WIDE, next = limit(Math.round(v), -most, most);
    if (!i && next !== p[0]) ahead = Math.sign(next - p[0]);
    p[i] = next;
  };
  stage.handle({
    at: () => [X(p[0]), Y(p[1])], to: (x, y) => { put(0, (x - X0) / S); put(1, (Y0 - y) / S); },
    axes: [['to the right', WIDE], ['up', HIGH]].map(([name, most], i) => ({ label: `The bird, steps ${name}`, min: -most, max: most, step: 1, get: () => p[i], set: (v) => put(i, v) })),
  });
  const at = ([x, y]) => p[0] === x && p[1] === y, set = (x, y) => () => { put(0, x); put(1, y); stage.update(); };
  return {
    checks: { cloud: () => at(CLOUD), shell: () => at(SHELL), both: () => at([-2, -4]) },
    solve: { cloud: set(...CLOUD), shell: set(...SHELL), both: set(-2, -4) },
  };
});
