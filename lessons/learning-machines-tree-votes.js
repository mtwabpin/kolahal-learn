// Many trees vote. Each of 60 trees learned from frogs of its own draw, and at each question it may look at one measure only, picked by chance. A finger pulls a
// frog over the map: on the right each tree says its name for it, and the ground shows how the votes stand everywhere. That is a random forest.
visual('learning-machines-tree-votes', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const TREES = 60, CELLS = 24, TESTS = 1000, SIZE = [2, 8], PITCH = [1, 4];
  /** Made-up frogs: the longer and deeper, the more often yellow. Both kinds mix near the middle, so nobody can name them all. */
  function catchSome(count, random) {
    return Array.from({ length: count }, () => {
      const x = random(), y = random();
      return [SIZE[0] + x * 6, PITCH[0] + y * 3, random() < 1 / (1 + Math.exp(-9 * (x - y))) ? 1 : 0];
    });
  }
  // These draws were picked because they show the point well; others give similar numbers.
  const KNOWN = catchSome(60, draws(8)), NEW = catchSome(TESTS, draws(21));
  const mixed = (n, k) => (n ? 2 * k * (n - k) / n : 0);
  function grow(list, random) {
    const n = list.length, all = list.reduce((s, p) => s + p[2], 0);
    if (!all || all === n) return { kind: all ? 1 : 0 };
    const first = random() < 0.5 ? 0 : 1;
    for (const axis of [first, 1 - first]) { // the other one only where the first has no two values
      const s = [...list].sort((a, b) => a[axis] - b[axis]);
      let best = null, k = 0;
      for (let i = 1; i < n; i++) {
        k += s[i - 1][2];
        if (s[i][axis] === s[i - 1][axis]) continue;
        const left = mixed(i, k) + mixed(n - i, all - k);
        if (!best || left < best.left) best = { at: (s[i][axis] + s[i - 1][axis]) / 2, left };
      }
      if (best) return { axis, at: best.at, low: grow(list.filter((p) => p[axis] < best.at), random), high: grow(list.filter((p) => p[axis] >= best.at), random) };
    }
    return { kind: all * 2 > n ? 1 : 0 };
  }
  const named = (tree, p) => { let t = tree; while (t.axis !== undefined) t = p[t.axis] < t.at ? t.low : t.high; return t.kind; };
  const middle = (i) => (i + 0.5) / CELLS, spots = Array.from({ length: CELLS * CELLS }, (_, i) => [SIZE[0] + middle(i % CELLS) * 6, PITCH[0] + middle(Math.floor(i / CELLS)) * 3]);
  /** A forest, with what each tree says in every cell of the map and for each new frog. Alike: all trees learn from the same frogs, with the same luck. */
  function forest(alike) {
    const trees = Array.from({ length: TREES }, (_, t) => {
      const random = draws(alike ? 3000 : 3000 + t), list = Array.from({ length: KNOWN.length }, () => KNOWN[Math.floor(random() * KNOWN.length)]);
      return grow(list, random);
    });
    return { trees, map: trees.map((t) => spots.map((p) => named(t, p))), tests: trees.map((t) => NEW.map((p) => named(t, p))) };
  }
  const forests = [forest(false), forest(true)];
  let way = 0, count = 1, frog = [5.9, 2.35];
  const shares = (rows, n = count) => rows[0].map((_, i) => { let s = 0; for (let t = 0; t < n; t++) s += rows[t][i]; return s / n; });
  /** A draw counts as half a mistake. */
  const wrong = (w = way, n = count) => shares(forests[w].tests, n).reduce((s, v, i) => s + (v === 0.5 ? 0.5 : (v > 0.5 ? 1 : 0) !== NEW[i][2] ? 1 : 0), 0) / TESTS;
  const single = (w = way) => forests[w].tests.reduce((s, row) => s + row.filter((v, i) => v !== NEW[i][2]).length, 0) / TESTS / TREES;
  const votes = (p = frog) => forests[way].trees.slice(0, count).map((t) => named(t, p));

  const svg = stage.svg(360, 306, 'A map of frogs, shaded by how the trees vote, and sixty trees, each in the color of its vote');
  const [LEFT, TOP, WIDE] = [36, 8, 192], EACH = WIDE / CELLS, FLOOR = TOP + WIDE, X = (v) => LEFT + (v - SIZE[0]) / 6 * WIDE, Y = (v) => FLOOR - (v - PITCH[0]) / 3 * WIDE;
  const cells = spots.map((_, i) => svg.add('rect', { x: LEFT + i % CELLS * EACH, y: FLOOR - (Math.floor(i / CELLS) + 1) * EACH, width: EACH, height: EACH, 'shape-rendering': 'crispEdges' }));
  for (const [x, y, kind] of KNOWN) svg.add(kind ? 'path' : 'circle', kind ? { d: `M${X(x)} ${Y(y) - 4.5}l4.3 7.6h-8.6Z`, class: 'b dot', style: 'stroke-width:1' } : { cx: X(x), cy: Y(y), r: 3.6, class: 'a dot', style: 'stroke-width:1' });
  for (const v of [2, 4, 6, 8]) svg.add('text', { x: X(v), y: FLOOR + 20, class: 'middle' }, v);
  for (const v of [1, 2, 3, 4]) svg.add('text', { x: LEFT - 15, y: Y(v) + (v === 4 ? 10 : 4), class: 'end' }, v);
  svg.add('text', { x: LEFT + WIDE / 2, y: FLOOR + 36, class: 'middle' }, 'length in cm, up: pitch in kHz');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const row = Array.from({ length: TREES }, (_, t) => {
    const x = 251 + t % 6 * 20, y = TOP + Math.floor(t / 6) * 19.4;
    return svg.add('path', { d: `M${x} ${y}l7.5 12h-15ZM${x} ${y + 12}v4` });
  });
  // The votes as a bar.
  const BAR = [20, 258, 320, 16], bars = ['a', 'b'].map((c) => svg.add('rect', { y: BAR[1], height: BAR[3], class: `${c} solid plain` }));
  svg.add('path', { d: `M${BAR[0] + BAR[2] / 2} ${BAR[1] - 5}v${BAR[3] + 10}`, class: 'e bold' });
  const words = [svg.add('text', { x: BAR[0], y: BAR[1] + 34, class: 'a strong' }), svg.add('text', { x: BAR[0] + BAR[2], y: BAR[1] + 34, class: 'b strong end' })];

  let painted = '';
  stage.drawn(() => {
    if (painted !== `${way} ${count}`) {
      painted = `${way} ${count}`;
      shares(forests[way].map).forEach((v, i) => svg.set(cells[i], { class: `${v > 0.5 ? 'b' : 'a'} solid plain`, style: `fill-opacity:${(Math.abs(v - 0.5) * 1.1).toFixed(2)}` }));
    }
    const list = votes(), yellow = list.filter(Boolean).length, blue = count - yellow;
    row.forEach((e, t) => svg.set(e, { class: t < count ? `${list[t] ? 'b' : 'a'} solid` : 'f', style: t < count ? null : 'stroke-opacity:.35' }));
    svg.set(bars[0], { x: BAR[0], width: BAR[2] * blue / count });
    svg.set(bars[1], { x: BAR[0] + BAR[2] * blue / count, width: BAR[2] * yellow / count });
    svg.set(words[0], null, `blue: ${blue}`);
    svg.set(words[1], null, `yellow: ${yellow}`);
    for (const e of [halo, grip]) svg.set(e, { cx: X(frog[0]), cy: Y(frog[1]) });
  });
  stage.numbers(() => `Wrong for new frogs: | one tree, on average: ${say(single(0) * 100, 0)}% | [e:${count === 1 ? 'this one' : `these ${count}`}: ${say(wrong() * 100, 0)}%]`);
  const put = (x, y) => { frog = [limit(snap(x, 0.05), 2.1, 7.9), limit(snap(y, 0.05), 1.1, 3.9)]; };
  stage.handle({
    at: () => [X(frog[0]), Y(frog[1])], to: (x, y) => put(SIZE[0] + (x - LEFT) / WIDE * 6, PITCH[0] + (FLOOR - y) / WIDE * 3),
    axes: [
      { label: 'Length of the frog', min: 2.1, max: 7.9, step: 0.05, get: () => frog[0], set: (v) => put(v, frog[1]), say: (v) => `${say(v)} cm` },
      { label: 'Pitch of the frog', min: 1.1, max: 3.9, step: 0.05, get: () => frog[1], set: (v) => put(frog[0], v), say: (v) => `${say(v)} kHz` },
    ],
  });
  stage.slider({ label: 'Trees that vote', color: 'e', min: 1, max: TREES, get: () => count, set: (v) => { count = Math.round(v); } });
  stage.choice({ label: 'What the trees learn from', options: ['Own draws', 'All one draw'], get: () => way, set: (v) => { way = v; } });
  const part = () => votes().filter(Boolean).length / count, still = (test) => () => !stage.held && test();
  return {
    checks: { all: still(() => count === TREES && !way), split: still(() => count === TREES && !way && part() >= 0.4 && part() <= 0.6), same: still(() => count === TREES && way === 1) },
    solve: {
      all: () => { count = TREES; way = 0; put(6.8, 1.6); stage.update(); },
      split: () => { count = TREES; way = 0; for (let x = 4; x < 6; x += 0.05) { put(x, 2.5); if (Math.abs(part() - 0.5) <= 0.06) break; } stage.update(); },
      same: () => { count = TREES; way = 1; stage.update(); },
    },
  };
});
