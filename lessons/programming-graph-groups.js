// Do they belong together? Each person points to another one or is the head of a group. Joining two hangs one head under the other (union-find).
visual('programming-graph-groups', (stage) => {
  const W = 360, H = 292, N = 8, NAMES = 'ABCDEFGH', INK = 'stroke:none;fill:var(--text);font-weight:600';
  const home = (i) => [34 + (i % 2) * 74, 42 + Math.floor(i / 2) * 68], LEFT = 150;
  let above, size, lines, small = false, last = null, drag = null, picked = null; // above: to whom each one points. last: who was asked for, and the two ways up
  const begin = () => { above = [...NAMES].map((_, i) => i); size = above.map(() => 1); lines = []; last = null; };
  begin();
  /** From one person up to the head of the group: everyone on the way. */
  const up = (i) => { const way = [i]; while (above[way.at(-1)] !== way.at(-1)) way.push(above[way.at(-1)]); return way; };
  const groups = () => above.filter((a, i) => a === i).length, steps = () => Math.max(...above.map((_, i) => up(i).length - 1));
  function join(a, b) {
    last = [up(a), up(b)];
    const [p, q] = last.map((way) => way.at(-1)), news = p !== q;
    lines.push([a, b, news]);
    if (!news) return;
    const [low, high] = small && size[p] > size[q] ? [q, p] : [p, q];
    above[low] = high;
    size[high] += size[low];
  }
  /** Where each one stands among the trees: the leaves side by side, and who has others below is in their middle. */
  function places() {
    const at = [], below = (i) => above.map((a, k) => (a === i && k !== i ? k : -1)).filter((k) => k >= 0);
    let x = 0;
    const put = (i, depth) => { const all = below(i); for (const k of all) put(k, depth + 1); at[i] = [all.length ? (at[all[0]][0] + at[all.at(-1)][0]) / 2 : x++, depth]; };
    above.forEach((a, i) => { if (a === i) put(i, 0); });
    return at.map(([c, d]) => [LEFT + (c + 0.5) * (W - LEFT - 2) / Math.max(x, 5), 42 + d * 33]);
  }
  const near = (x, y, not) => above.map((_, i) => i).filter((i) => i !== not && Math.hypot(x - home(i)[0], y - home(i)[1]) < 34).sort((p, q) => Math.hypot(x - home(p)[0], y - home(p)[1]) - Math.hypot(x - home(q)[0], y - home(q)[1]))[0];

  const svg = stage.svg(W, H, 'Eight people with lines between friends, and beside them the same people as trees, each pointing to the head of the group');
  const shapes = svg.group(), keys = svg.group();
  stage.drawn(() => {
    if (!stage.held && drag) { const j = near(drag.x, drag.y, drag.i); if (j !== undefined) join(drag.i, j); drag = null; }
    shapes.clear();
    shapes.add('rect', { x: LEFT - 10, y: 1, width: W - LEFT + 9, height: H - 2, rx: 16, class: 'grid' });
    shapes.add('text', { x: 71, y: 15, class: 'middle' }, 'friends');
    shapes.add('text', { x: (LEFT + W) / 2 - 2, y: 20, class: 'middle' }, 'who points to whom');
    for (const [a, b, news] of lines) { const [[x1, y1], [x2, y2]] = [home(a), home(b)]; shapes.add('line', { x1, y1, x2, y2, class: news ? 'a heavy' : 'f dashed bold' }); }
    if (drag) { const j = near(drag.x, drag.y, drag.i), [x1, y1] = home(drag.i), [x2, y2] = j === undefined ? [drag.x, drag.y] : home(j); shapes.add('line', { x1, y1, x2, y2, class: 'e heavy' }); }
    const at = places(), asked = new Set((last ?? []).flat()), heads = last ? last.map((way) => way.at(-1)) : [];
    above.forEach((a, i) => {
      if (a === i) return;
      const [[x1, y1], [x2, y2]] = [at[i], at[a]], l = Math.hypot(x2 - x1, y2 - y1), on = asked.has(i) && !heads.includes(i);
      shapes.arrow(on ? 'b bold' : 'a').to(x1, y1, x2 - (x2 - x1) / l * 12, y2 - (y2 - y1) / l * 12, 8);
    });
    const person = (i, [x, y], r, kind) => {
      shapes.add('circle', { cx: x, cy: y, r, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx: x, cy: y, r, class: kind });
      shapes.add('text', { x, y: y + 5, class: 'middle', style: INK }, NAMES[i]);
    };
    above.forEach((a, i) => person(i, home(i), 16, picked === i ? 'e area bold' : 'e area'));
    above.forEach((a, i) => person(i, at[i], 10.5, `${asked.has(i) ? 'b' : a === i ? 'd' : 'a'} area ${a === i ? 'bold' : ''}`));
  });
  // For a keyboard: Enter on one, then on another.
  above.forEach((_, i) => {
    const [cx, cy] = home(i), key = keys.add('circle', { cx, cy, r: 18, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Person ${NAMES[i]}` });
    key.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (picked === null) picked = i; else { if (picked !== i) join(picked, i); picked = null; }
      stage.update();
    });
  });
  above.forEach((_, i) => stage.handle({ at: () => home(i), to: (x, y) => { drag = { i, x, y }; } }));
  const many = (way) => `${NAMES[way[0]]}: ${way.length - 1} ${way.length === 2 ? 'step' : 'steps'}`;
  stage.numbers(() => `${groups()} ${groups() === 1 ? 'group' : 'groups'} | ${last ? `[b:${many(last[0])}, ${many(last[1])}]` : 'longest way up: 0'} | longest: ${steps()}`.replace('longest way up: 0 | longest: 0', 'longest way up: 0 steps'));
  stage.choice({ label: 'Which head goes under the other', options: ['First under second', 'Smaller under larger'], get: () => (small ? 1 : 0), set: (v) => { if (small !== !!v) begin(); small = !!v; } });
  stage.buttons([['Start again', begin]]);
  const PLAN = { two: [[0, 1], [2, 3], [1, 3], [4, 5], [6, 7], [5, 7]], chain: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], flat: [[0, 1], [2, 3], [1, 3], [4, 5], [6, 7], [5, 7], [3, 7]] };
  const solve = (name, s) => () => { small = s; begin(); for (const [a, b] of PLAN[name]) join(a, b); stage.update(); };
  const film = (name, s) => async (film) => {
    if (small !== s) await film.press(s ? 'Smaller under larger' : 'First under second', 0.1); else if (lines.length) await film.press('Start again', 0.1);
    for (const [a, b] of PLAN[name]) await film.move(home(a), home(b), 0.3);
  };
  return {
    checks: { two: () => !stage.held && groups() === 2, chain: () => !stage.held && !small && steps() >= 5, flat: () => !stage.held && small && groups() === 1 },
    solve: { two: solve('two', false), chain: solve('chain', false), flat: solve('flat', true) },
    film: { two: film('two', false), chain: film('chain', false), flat: film('flat', true) },
  };
});
