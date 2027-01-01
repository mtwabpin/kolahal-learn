// What a place is worth: a small house with a 10 that a finger moves, a 5 that stays, and a robot. Every place gets the best of its neighbors' worth, times what is left
// after a step, over and over until nothing changes (value iteration). The arrows lead to the best neighbor.
visual('learning-machines-reward-arrows', (stage) => {
  const MAP = ['.......', '.##.##.', '....#..', '##.##.#', '.......'], S = 48, LEFT = 12, TOP = 5, W = 360, H = 250;
  const SMALL = [3, 2], ROBOT = [0, 2], free = (c, r) => MAP[r]?.[c] === '.', same = (p, q) => p[0] === q[0] && p[1] === q[1];
  const PLACES = MAP.flatMap((row, r) => [...row].map((_, c) => [c, r])).filter((p) => free(...p)), WAYS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let big = [4, 0], left = 0.9; // where the 10 lies, and what is left of a worth after one step
  const next = (p) => WAYS.map(([a, b]) => [p[0] + a, p[1] + b]).filter((q) => free(...q)), ends = (p) => same(p, big) || same(p, SMALL);
  /** The worth of every place. A walk ends at the 10 or at the 5. */
  function worths() {
    const w = Object.fromEntries(PLACES.map((p) => [p, same(p, big) ? 10 : same(p, SMALL) ? 5 : 0]));
    for (let change = 1; change > 1e-9;) {
      change = 0;
      for (const p of PLACES) if (!ends(p)) { const v = left * Math.max(...next(p).map((q) => w[q])); change = Math.max(change, Math.abs(v - w[p])); w[p] = v; }
    }
    return w;
  }
  let worth = worths();
  const best = (p) => next(p).reduce((a, q) => (worth[q] > worth[a] + 1e-9 ? q : a));
  /** The way along the arrows, to where it ends. */
  function walk(p) { const way = [p]; while (!ends(way.at(-1)) && way.length < 40) way.push(best(way.at(-1))); return way; }
  const aim = (p) => (same(walk(p).at(-1), big) ? 10 : 5);
  /** Steps from the robot to the 10. */
  function far() { let edge = [ROBOT], n = 0; const seen = new Set([String(ROBOT)]); while (!edge.some((p) => same(p, big))) { edge = edge.flatMap(next).filter((p) => !same(p, SMALL) && !seen.has(String(p)) && seen.add(String(p))); n++; } return n; }

  const svg = stage.svg(W, H, 'The floor of a house with walls. Every place has a number, its worth, and an arrow to the best place beside it');
  const X = (c) => LEFT + (c + 0.5) * S, Y = (r) => TOP + (r + 0.5) * S;
  const floor = svg.group(), path = svg.add('path', { class: 'e', style: 'stroke-width:16;stroke-opacity:.28;stroke-linecap:round;stroke-linejoin:round' });
  const cells = PLACES.map((p) => {
    const [x, y] = [X(p[0]), Y(p[1])];
    return { p, box: floor.add('rect', { x: x - S / 2 + 1, y: y - S / 2 + 1, width: S - 2, height: S - 2, rx: 6, class: 'b area plain' }), number: svg.add('text', { x, y: y - 7, class: 'middle', style: 'font-size:12.500px' }), arrow: svg.add('path', { class: 'bold', style: 'stroke-linecap:round;stroke-linejoin:round' }) };
  });
  MAP.forEach((row, r) => [...row].forEach((v, c) => { if (v === '#') floor.add('rect', { x: X(c) - S / 2 + 1, y: Y(r) - S / 2 + 1, width: S - 2, height: S - 2, rx: 6, class: 'f solid plain', style: 'fill-opacity:.55' }); }));
  svg.add('circle', { cx: X(3), cy: Y(2), r: 16, class: 'd area bold' });
  svg.add('text', { x: X(3), y: Y(2) + 5.5, class: 'd strong middle' }, 5);
  // The robot stands in the lower half of its place, under the number.
  const robot = svg.group({ transform: `translate(${X(0) - 1} ${Y(2) + 10})` });
  robot.add('path', { d: 'M0 -7v-4', class: 'e bold' });
  robot.add('rect', { x: -10, y: -7, width: 20, height: 16, rx: 5, class: 'e solid', style: 'stroke:var(--card)' });
  for (const x of [-4, 4]) robot.add('circle', { cx: x, cy: 0, r: 2, style: 'fill:var(--card);stroke:none' });
  const coin = svg.add('circle', { r: 17, class: 'b solid', style: 'stroke:var(--card);stroke-width:2' }), ten = svg.add('text', { class: 'middle on', style: 'font-size:15px' }, 10), halo = svg.add('circle', { r: 21, class: 'b halo' });
  stage.drawn(() => {
    worth = worths();
    for (const { p, box, number, arrow } of cells) {
      const end = ends(p), [x, y] = [X(p[0]), Y(p[1])], me = same(p, ROBOT);
      svg.set(box, { style: `fill-opacity:${round(0.06 + worth[p] * 0.05, 3)}` });
      for (const e of [number, arrow]) svg.show(e, !end);
      if (end) continue;
      svg.set(number, {}, worth[p] < 0.05 ? '≈ 0' : worth[p].toFixed(1));
      const q = best(p), [a, b] = [q[0] - p[0], q[1] - p[1]], [u, v] = me ? [x + (a ? a * 17 : 15), y + (a ? 10 : 8)] : [x, y + 10], l = me ? 5 : 8;
      const at = (along, side) => `${u + a * along - b * side} ${v + b * along + a * side}`;
      svg.set(arrow, { d: `M${at(-l, 0)}L${at(l, 0)}M${at(l - 5, 5)}L${at(l, 0)}L${at(l - 5, -5)}`, class: `${aim(p) === 10 ? 'b' : 'd'} bold` });
    }
    svg.set(path, { d: walk(ROBOT).map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join('') });
    for (const c of [coin, halo]) svg.set(c, { cx: X(big[0]), cy: Y(big[1]) });
    svg.set(ten, { x: X(big[0]), y: Y(big[1]) + 5.5 });
  });
  /** To the nearest place that is free. */
  function move(c, r) {
    const d = (p) => (p[0] - c) ** 2 + (p[1] - r) ** 2;
    big = PLACES.filter((p) => !same(p, SMALL) && !same(p, ROBOT)).reduce((a, p) => (d(p) < d(a) - 1e-9 ? p : a));
  }
  // With the keys it goes to the next free place in that direction.
  const key = (i) => (v) => { const now = big[i]; if (v === now) return; const list = PLACES.filter((p) => !same(p, SMALL) && !same(p, ROBOT) && (v > now ? p[i] > now : p[i] < now)); if (list.length) big = list.reduce((a, p) => { const d = (q) => Math.abs(q[i] - v) * 3 + Math.abs(q[1 - i] - big[1 - i]); return d(p) < d(a) ? p : a; }); };
  stage.handle({
    at: () => [X(big[0]), Y(big[1])], to: (x, y) => move((x - LEFT) / S - 0.5, (y - TOP) / S - 0.5),
    axes: [
      { label: 'The 10, from left to right', min: 0, max: 6, step: 1, get: () => big[0], set: key(0) },
      { label: 'The 10, from top to bottom', min: 0, max: 4, step: 1, get: () => big[1], set: key(1) },
    ],
  });
  stage.numbers(() => `The [e:robot]'s place: ${is(worth[ROBOT], 1)} | its way leads to the ${aim(ROBOT) === 10 ? '[b:10]' : '[d:5]'}`);
  stage.slider({ label: 'left after each step', min: 0.4, max: 0.98, step: 0.01, get: () => left, set: (v) => { left = snap(v, 0.01); }, say: (v) => `${round(v * 100)}%` });
  const go = (p, v) => () => { [big, left] = [p, v]; stage.update(); };
  return {
    checks: { far: () => !stage.held && worth[ROBOT] < 5 && far() >= 7, near: () => !stage.held && left < 0.9 && aim(ROBOT) === 5, all: () => !stage.held && PLACES.every((p) => same(p, SMALL) || aim(p) === 10) },
    solve: { far: go([5, 4], 0.9), near: go([5, 4], 0.7), all: go([5, 4], 0.96) },
  };
});
