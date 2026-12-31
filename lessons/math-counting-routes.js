// Things that are the same: five steps on numbered tiles make a way through a grid of streets. Two tiles with the same letter can
// change places, and the way stays as it was.
visual('math-counting-routes', (stage) => {
  const TILES = ['R₁', 'R₂', 'R₃', 'U₁', 'U₂'], RIGHT = 3, UP = 2, CELL = 56, LEFT = 26, FLOOR = 164, ROW = 246, APART = 62;
  const START = [0, 1, 3, 2, 4];
  let order = [...START], drag = null; // the tiles from left to right; the one under a finger: { tile, x }
  const word = (o = order) => o.map((i) => TILES[i][0]).join(''), found = new Set([word()]);
  const slot = (k) => 180 + (k - 2) * APART;
  /** The corners a word leads over, from the lower left. */
  const corners = (w) => { let [x, y] = [0, 0]; return [[0, 0], ...[...w].map((c) => (c === 'R' ? [++x, y] : [x, ++y]))]; };
  const words = (w, r, u) => (r + u === 0 ? [w] : [...(r ? words(`${w}R`, r - 1, u) : []), ...(u ? words(`${w}U`, r, u - 1) : [])]);
  const ALL = words('', RIGHT, UP), CAFE = [1, 2];
  function move(tile, k) {
    const rest = order.filter((i) => i !== tile);
    order = [...rest.slice(0, k), tile, ...rest.slice(k)];
  }

  const svg = stage.svg(360, 284, 'A grid of streets with a way from the lower left to the upper right, five tiles that make the way, and small pictures of the ways found so far');
  const at = ([x, y]) => [LEFT + x * CELL, FLOOR - y * CELL], line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  for (let x = 0; x <= RIGHT; x++) svg.add('path', { d: line([at([x, 0]), at([x, UP])]), class: 'f', style: 'stroke-width:7;stroke-opacity:.25' });
  for (let y = 0; y <= UP; y++) svg.add('path', { d: line([at([0, y]), at([RIGHT, y])]), class: 'f', style: 'stroke-width:7;stroke-opacity:.25' });
  const way = svg.group(), small = svg.group(), tiles = svg.group();
  const label = (p, text, dx, dy, end) => { const [x, y] = at(p); svg.add('text', { x: x + dx, y: y + dy, class: `strong ${end}` }, text); };
  label([0, 0], 'Home', -10, 25, '');
  label([RIGHT, UP], 'School', 10, -14, 'end');
  label(CAFE, 'Café', 0, -14, 'middle');
  const [cx, cy] = at(CAFE);
  svg.add('circle', { cx, cy, r: 7, class: 'd dot' });
  function draw() {
    if (drag && !stage.held) drag = null;
    if (!stage.held) found.add(word());
    for (const g of [way, small, tiles]) g.clear();
    const points = corners(word()).map(at);
    [...word()].forEach((c, i) => way.add('path', { d: line([points[i], points[i + 1]]), class: c === 'R' ? 'a' : 'b', style: 'stroke-width:6' }));
    for (const [x, y] of [points[0], points[5]]) way.add('circle', { cx: x, cy: y, r: 6, class: 'dot' });
    ALL.forEach((w, i) => {
      const x = 236 + (i % 2) * 66, y = 34 + Math.floor(i / 2) * 36, has = found.has(w), now = w === word();
      small.add('path', { d: line(corners(w).map(([u, v]) => [x + u * 14, y - v * 12 + 6])), class: has ? (now ? 'e heavy' : 'f bold') : 'grid', style: has ? '' : 'opacity:0' });
      small.add('rect', { x: x - 6, y: y - 24, width: 54, height: 34, rx: 6, class: now ? 'e' : 'grid' });
    });
    const place = (i) => (drag?.tile === i ? drag.x : slot(order.indexOf(i)));
    for (const i of [...order].sort((a, b) => (a === drag?.tile) - (b === drag?.tile))) {
      const c = i < RIGHT ? 'a' : 'b', x = place(i);
      tiles.add('rect', { x: x - 23, y: ROW - 23, width: 46, height: 46, rx: 12, class: c, style: 'fill:var(--card)' });
      tiles.add('rect', { x: x - 23, y: ROW - 23, width: 46, height: 46, rx: 12, class: `${c} area` });
      tiles.add('text', { x, y: ROW + 6, class: 'strong middle', style: 'stroke:none' }, TILES[i]);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `Way: ${[...word()].map((c) => `[${c === 'R' ? 'a' : 'b'}:${c}]`).join(' ')} | **${found.size}** of ${ALL.length} ways found`);
  TILES.forEach((name, i) => stage.handle({
    at: () => [drag?.tile === i ? drag.x : slot(order.indexOf(i)), ROW], way: 'sideways',
    to: (x) => { drag = { tile: i, x: limit(x, slot(0), slot(4)) }; move(i, limit(Math.round((drag.x - slot(0)) / APART), 0, 4)); },
    axes: [{ label: `Place of ${name}`, min: 1, max: 5, step: 1, get: () => order.indexOf(i) + 1, set: (v) => move(i, limit(Math.round(v), 1, 5) - 1) }],
  }));
  const go = (o) => () => { order = o; stage.update(); };
  const through = () => corners(word()).some(([x, y]) => x === CAFE[0] && y === CAFE[1]);
  return {
    checks: {
      same: () => !stage.held && word() === word(START) && order.join() !== START.join(),
      cafe: () => !stage.held && through(),
      six: () => found.size >= 6,
    },
    solve: {
      same: go([1, 0, 3, 2, 4]), cafe: go([3, 1, 4, 0, 2]),
      six: () => { for (const o of [[3, 4, 0, 1, 2], [0, 3, 4, 1, 2], [0, 3, 1, 4, 2], [0, 1, 3, 4, 2], [0, 1, 2, 3, 4]]) go(o)(); },
    },
    film: {
      // One tile at a time is dragged to another place, so that the way is a new one each time.
      six: async (film) => {
        for (let n = 0; n < 6 && found.size < 6; n++) {
          const moves = [4, 3, 2, 1, 0].flatMap((from) => [0, 4, 1, 3, 2].map((to) => [from, to]));
          const next = moves.find(([from, to]) => { const o = order.filter((_, k) => k !== from); o.splice(to, 0, order[from]); return !found.has(word(o)); });
          await film.move([slot(next[0]), ROW], [slot(next[1]), ROW], 0.45);
        }
      },
    },
  };
});
