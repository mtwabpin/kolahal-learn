// A search with a hint (A*): on a map of cells, the next one is where the steps so far and a guess of the rest are the least together.
visual('programming-graph-hint', (stage) => {
  const C = 20, R = 13, S = 18, W = C * S, H = R * S, START = [3, 9];
  const HINTS = [0, 1, 4];
  let goal = [15, 6], wall = [9, 6], hint = 0;
  const key = (x, y) => y * C + x, inside = (x, y) => x >= 0 && y >= 0 && x < C && y < R;
  /** The wall is a cup that opens to the left: 7 cells high and 4 deep. */
  const stones = ([x, y] = wall) => { const s = new Set(); for (let k = -3; k <= 3; k++) s.add(key(x, y + k)); for (let k = 1; k <= 3; k++) { s.add(key(x - k, y - 3)); s.add(key(x - k, y + 3)); } return s; };
  /** Takes out the cell with the least (steps so far) + times · (distance left), until that is the goal. Of two alike, the one with more steps comes first, then the older one. */
  function search(times) {
    const closed = stones(), steps = { [key(...START)]: 0 }, from = {}, waiting = [[...START, 0]], done = new Set();
    let age = 0;
    const cost = ([x, y]) => steps[key(x, y)] + times * (Math.abs(x - goal[0]) + Math.abs(y - goal[1]));
    while (waiting.length) {
      let best = 0;
      waiting.forEach((c, i) => { const d = cost(c) - cost(waiting[best]); if (d < 0 || (d === 0 && steps[key(c[0], c[1])] > steps[key(waiting[best][0], waiting[best][1])])) best = i; });
      const [[x, y]] = waiting.splice(best, 1), k = key(x, y);
      if (done.has(k)) continue;
      done.add(k);
      if (x === goal[0] && y === goal[1]) { const way = [[x, y]]; while (from[key(...way[0])]) way.unshift(from[key(...way[0])]); return { done, way, steps: way.length - 1 }; }
      for (const [u, v] of [[x + 1, y], [x, y - 1], [x, y + 1], [x - 1, y]]) {
        const n = key(u, v);
        if (!inside(u, v) || closed.has(n) || done.has(n) || steps[k] + 1 >= (steps[n] ?? Infinity)) continue;
        steps[n] = steps[k] + 1;
        from[n] = [x, y];
        waiting.push([u, v, ++age]);
      }
    }
    return { done, way: [], steps: Infinity };
  }
  const result = () => search(HINTS[hint]);

  const svg = stage.svg(W, H, 'A map of 20 by 13 cells with a start, a goal and a wall, and the cells that the search looked at'), shapes = svg.group();
  const middle = ([x, y]) => [(x + 0.5) * S, (y + 0.5) * S];
  stage.drawn(() => {
    shapes.clear();
    const { done, way } = result(), closed = stones();
    let free = '', seen = '', rock = '';
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const k = key(x, y), d = `M${x * S + 1} ${y * S + 1}h${S - 2}v${S - 2}h${2 - S}z`; if (closed.has(k)) rock += d; else if (done.has(k)) seen += d; else free += d; }
    shapes.add('path', { d: free, style: 'fill:var(--line);fill-opacity:.45;stroke:none' });
    shapes.add('path', { d: seen || 'M0 0', class: 'a area plain', style: 'fill-opacity:.5' });
    shapes.add('path', { d: rock, class: 'f solid' });
    if (way.length) shapes.add('path', { d: `M${way.map((p) => middle(p).join(' ')).join('L')}`, class: 'd', style: 'stroke-width:5' });
    const [[sx, sy], [gx, gy], [wx, wy]] = [START, goal, wall].map(middle);
    shapes.add('circle', { cx: sx, cy: sy, r: 8, class: 'd grip' });
    shapes.add('text', { x: sx, y: sy - 15, class: 'd strong middle' }, 'start');
    shapes.add('circle', { cx: gx, cy: gy, r: 15, class: 'e halo' });
    shapes.add('circle', { cx: gx, cy: gy, r: 10, class: 'e grip' });
    shapes.add('text', { x: gx, y: gy < 50 || (gy < 190 && way.at(-2)?.[1] < goal[1]) ? gy + 32 : gy - 20, class: 'e strong middle' }, 'goal');
    shapes.add('circle', { cx: wx, cy: wy, r: 15, class: 'b halo' });
    shapes.add('circle', { cx: wx, cy: wy, r: 10, class: 'b grip' });
  });
  const clear = (w, g) => !stones(w).has(key(...START)) && !stones(w).has(key(...g)) && (Math.abs(w[0] - g[0]) >= 4 || Math.abs(w[1] - g[1]) >= 4) && (Math.abs(w[0] - START[0]) >= 1 || Math.abs(w[1] - START[1]) >= 1);
  /** The free place nearest to the finger. */
  const nearest = (x, y, ok) => { let best = null, far = Infinity; for (let v = 0; v < R; v++) for (let u = 0; u < C; u++) { const d = Math.hypot(u + 0.5 - x / S, v + 0.5 - y / S); if (d < far && ok([u, v])) [best, far] = [[u, v], d]; } return best; };
  const goalAt = (g) => g[0] >= 1 && g[0] <= 18 && g[1] >= 1 && g[1] <= 11 && clear(wall, g) && Math.abs(g[0] - START[0]) + Math.abs(g[1] - START[1]) > 3, wallAt = (w) => w[0] >= 5 && w[0] <= 17 && w[1] >= 4 && w[1] <= 8 && clear(w, goal);
  const moveGoal = (x, y) => { goal = nearest(x, y, goalAt) ?? goal; }, moveWall = (x, y) => { wall = nearest(x, y, wallAt) ?? wall; };
  const axes = (what, get, move, [x0, x1], [y0, y1]) => [
    { label: `${what}, across`, min: x0, max: x1, step: 1, get: () => get()[0], set: (v) => move((v + 0.5) * S, (get()[1] + 0.5) * S) },
    { label: `${what}, down`, min: y0, max: y1, step: 1, get: () => get()[1], set: (v) => move((get()[0] + 0.5) * S, (v + 0.5) * S) },
  ];
  stage.handle({ at: () => middle(goal), to: moveGoal, axes: axes('The goal', () => goal, moveGoal, [1, 18], [1, 11]) });
  stage.handle({ at: () => middle(wall), to: moveWall, axes: axes('The wall', () => wall, moveWall, [5, 17], [4, 8]) });
  stage.numbers(() => { const { done, steps } = result(), best = search(0).steps; return `[a:${done.size} cells looked at] | [d:way: ${steps} steps]${steps > best ? `, shortest: ${best}` : ''}`; });
  stage.choice({ label: 'The hint', options: ['No hint', 'Distance left', '4 times that'], get: () => hint, set: (v) => { hint = v; } });
  const set = (h, g, w) => () => { [hint, goal, wall] = [h, g, w]; stage.update(); };
  const few = () => result().done.size;
  return {
    checks: {
      hint: () => !stage.held && hint === 1 && few() * 2 <= search(0).done.size,
      trap: () => !stage.held && hint === 1 && few() >= 60,
      wrong: () => !stage.held && hint === 2 && result().steps > search(0).steps,
    },
    solve: { hint: set(1, [15, 6], [9, 6]), trap: set(1, [15, 6], [11, 7]), wrong: set(2, [15, 4], [9, 6]) },
  };
});
