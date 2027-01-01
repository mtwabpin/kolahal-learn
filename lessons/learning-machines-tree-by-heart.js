// A tree that learns by heart. 40 made-up frogs of two kinds by length and pitch, and one that is odd: a blue one that a finger pulls about among the yellow
// ones. With all its questions the tree puts a box of its own around it wherever it goes. With few questions it lets it be wrong, and names new frogs better.
visual('learning-machines-tree-by-heart', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const SIZE = [2, 8], PITCH = [1, 4], OWN = 0.1; // OWN: how often a frog isn't as its place says
  /** Long frogs with a deep voice are mostly yellow, all others mostly blue. No two lie close together, so that each can be seen. */
  function catchSome(count, seed, gap) {
    const random = draws(seed), list = [];
    while (list.length < count) {
      const x = 2.2 + random() * 5.6, y = 1.1 + random() * 2.8, odd = random() < OWN, near = list.some((p) => Math.hypot((p[0] - x) / 6, (p[1] - y) / 3) < gap);
      if (!near) list.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100, (x > 4.4 && y < 2.9) !== odd ? 1 : 0]);
    }
    return list;
  }
  // Two of many draws, picked because they show the point well: in each 4 of 40 are odd, as many as one expects.
  const KNOWN = catchSome(40, 260, 0.07), NEW = catchSome(40, 42, 0.07);
  let odd = [6.6, 1.9], most = 99, fresh = false;
  const mixed = (n, k) => (n ? 2 * k * (n - k) / n : 0);
  /** The best question for a list: [axis, where], and how much disorder it takes away. */
  function ask(list) {
    const n = list.length, all = list.filter((p) => p[2]).length, now = mixed(n, all);
    let best = null;
    for (const axis of [0, 1]) {
      const s = [...list].sort((a, b) => a[axis] - b[axis]);
      let k = 0;
      for (let i = 1; i < n; i++) {
        k += s[i - 1][2];
        if (s[i][axis] === s[i - 1][axis]) continue;
        const gain = now - mixed(i, k) - mixed(n - i, all - k);
        if (!best || gain > best.gain + 1e-9) best = { axis, at: (s[i][axis] + s[i - 1][axis]) / 2, gain };
      }
    }
    return best;
  }
  /** The tree as its boxes. The question that helps most comes next, wherever it is, until all boxes are of one kind or there are `count` questions. */
  function grow(count = most) {
    const make = (list, box) => { const k = list.filter((p) => p[2]).length; return { list, box, kind: k * 2 > list.length ? 1 : 0, ask: k && k < list.length ? ask(list) : null }; };
    const boxes = [make([...KNOWN, [...odd, 0]], [[...SIZE], [...PITCH]])];
    let asked = 0;
    while (asked < count) {
      const next = boxes.filter((b) => b.ask).sort((a, b) => b.ask.gain - a.ask.gain)[0];
      if (!next) break;
      const { axis, at } = next.ask, low = next.box.map((r) => [...r]), high = next.box.map((r) => [...r]);
      low[axis][1] = at;
      high[axis][0] = at;
      boxes.splice(boxes.indexOf(next), 1, make(next.list.filter((p) => p[axis] < at), low), make(next.list.filter((p) => p[axis] >= at), high));
      asked++;
    }
    return { boxes, asked };
  }
  const named = (tree, [x, y]) => tree.boxes.find(({ box: [[a, b], [c, d]] }) => x >= a && x < b && y >= c && y < d).kind;
  const wrong = (tree, list) => list.filter((p) => named(tree, p) !== p[2]).length;
  const full = () => grow(99).asked;

  const svg = stage.svg(360, 312, 'Frogs on a map of length and pitch, in two kinds, and the boxes into which the tree cuts the map');
  const [LEFT, TOP, RIGHT, FLOOR] = [38, 8, 350, 278], X = (v) => LEFT + (v - SIZE[0]) / 6 * (RIGHT - LEFT), Y = (v) => FLOOR - (v - PITCH[0]) / 3 * (FLOOR - TOP);
  const ground = svg.group(), frogs = svg.group();
  for (const v of [2, 4, 6, 8]) svg.add('text', { x: v === 8 ? RIGHT : X(v), y: FLOOR + 15, class: v === 8 ? 'end' : 'middle' }, v);
  for (const v of [1, 2, 3, 4]) svg.add('text', { x: LEFT - 14, y: Y(v) + (v === 4 ? 10 : 4), class: 'end' }, v);
  svg.add('text', { x: 190, y: 308, class: 'middle' }, 'length in cm, upward: pitch of the call in kHz');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), ring = svg.add('circle', { r: 9, class: 'e heavy' }), grip = svg.add('circle', { r: 7, class: 'a dot' });
  const shape = (g, [x, y, kind], open, faint) => g.add(kind ? 'path' : 'circle', { ...(kind ? { d: `M${X(x)} ${Y(y) - 7}l6.5 11.5h-13Z` } : { cx: X(x), cy: Y(y), r: 5.5 }), class: `${kind ? 'b' : 'a'} ${open ? 'bold' : 'dot'}`, style: `${open ? 'fill:var(--card);' : ''}${faint ? 'opacity:.25' : ''}` });
  stage.drawn(() => {
    const tree = grow();
    ground.clear();
    for (const { box: [[a, b], [c, d]], kind } of tree.boxes) ground.add('rect', { x: X(a), y: Y(d), width: X(b) - X(a), height: Y(c) - Y(d), class: `${kind ? 'b' : 'a'} area`, style: 'stroke:var(--card);stroke-width:1.5' });
    frogs.clear();
    for (const p of KNOWN) shape(frogs, p, false, fresh);
    if (fresh) for (const p of NEW) { shape(frogs, p, true); if (named(tree, p) !== p[2]) frogs.add('circle', { cx: X(p[0]), cy: Y(p[1]), r: 11, class: 'c bold' }); }
    for (const e of [halo, ring, grip]) svg.set(e, { cx: X(odd[0]), cy: Y(odd[1]) });
  });
  stage.numbers(() => { const t = grow(); return `${t.asked} question${t.asked === 1 ? '' : 's'} | wrong: [a:${wrong(t, [...KNOWN, [...odd, 0]])} of 41 known]${fresh ? ` | [c:${wrong(t, NEW)} of 40 new]` : ''}`; });
  const put = (x, y) => {
    odd = [round(limit(snap(x, 0.05), 2.1, 7.9), 2), round(limit(snap(y, 0.05), 1.1, 3.9), 2)];
    if (KNOWN.some((p) => p[0] === odd[0] && p[1] === odd[1])) odd[0] += 0.02; // two frogs at one place can't be told apart
  };
  stage.handle({
    at: () => [X(odd[0]), Y(odd[1])], to: (x, y) => put(SIZE[0] + (x - LEFT) / (RIGHT - LEFT) * 6, PITCH[0] + (FLOOR - y) / (FLOOR - TOP) * 3),
    axes: [
      { label: 'Length of the odd frog', min: 2.1, max: 7.9, step: 0.05, get: () => odd[0], set: (v) => put(v, odd[1]), say: (v) => `${say(v)} cm` },
      { label: 'Pitch of the odd frog', min: 1.1, max: 3.9, step: 0.05, get: () => odd[1], set: (v) => put(odd[0], v), say: (v) => `${say(v)} kHz` },
    ],
  });
  stage.slider({ label: 'Questions at most', color: 'e', min: 1, max: 15, get: () => Math.min(most, full(), 15), set: (v) => { most = v >= Math.min(15, full()) ? 99 : v; }, say: () => `${grow().asked}` });
  stage.choice({ label: 'Which frogs', options: ['Known frogs', 'New frogs too'], get: () => (fresh ? 1 : 0), set: (i) => { fresh = i === 1; } });
  // Among the yellow ones: the five nearest others are mostly yellow, and the two best questions call its place yellow.
  const among = () => [...KNOWN].sort((p, q) => Math.hypot((p[0] - odd[0]) / 6, (p[1] - odd[1]) / 3) - Math.hypot((q[0] - odd[0]) / 6, (q[1] - odd[1]) / 3)).slice(0, 5).filter((p) => p[2]).length >= 4 && named(grow(2), odd) === 1;
  const moved = () => Math.hypot((odd[0] - 6.6) / 6, (odd[1] - 1.9) / 3) > 0.2, own = () => named(grow(), odd) === 0;
  const fewest = () => Math.min(...Array.from({ length: full() }, (_, i) => wrong(grow(i + 1), NEW)));
  const still = (test) => () => !stage.held && test();
  return {
    checks: { follows: still(() => moved() && among() && grow().asked === full() && own()), fewer: still(() => among() && !own()), fresh: still(() => fresh && wrong(grow(), NEW) === fewest()) },
    solve: { follows: () => { most = 99; put(5.6, 1.3); stage.update(); }, fewer: () => { put(5.6, 1.3); most = 2; stage.update(); }, fresh: () => { put(5.6, 1.3); fresh = true; most = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((q) => wrong(grow(q), NEW) === fewest()); stage.update(); } },
  };
});
