// How many groups: 24 eggs lie along a ruler by their length. They are cut into k groups in the best way there is, which on a line can be worked out exactly, and the curve below
// shows how much of the spread is left inside the groups for each k. A finger pulls k along the curve, and one of the heaps along the ruler.
visual('learning-machines-cluster-eggs', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 322, MM = 7.8, FROM = 13, LEFT = 14, RULER = 82, GRIP = 136, TOP = 190, LOW = 280, MOST = 7, COLORS = ['a', 'b', 'd', 'c', 'f', 'e', 'a'];
  const random = draws(3), bell = () => (random() + random() + random() - 1.5) * 2;
  // Lengths in mm around the middle of their kind, and for the other case all around one middle. Drawn by chance, and then fixed.
  const AROUND = Array.from({ length: 24 }, () => bell() * 1.7), ALONE = Array.from({ length: 24 }, () => round(34 + bell() * 5.5, 1)).sort((p, q) => p - q);
  let middle = 34, groups = 1, one = false;
  const eggs = () => (one ? ALONE : AROUND.map((v, i) => [22, middle, 46][Math.floor(i / 8)] + v).sort((p, q) => p - q));
  /** The best cuts of the sorted list into 1 to MOST groups: for each the sum of squares inside them, and where every group begins. */
  function cuts(list) {
    const n = list.length, sum = [0], square = [0];
    for (const v of list) { sum.push(sum.at(-1) + v); square.push(square.at(-1) + v * v); }
    const cost = (i, j) => square[j] - square[i] - (sum[j] - sum[i]) ** 2 / (j - i); // of the eggs from i to j, without j
    let best = Array.from({ length: n + 1 }, (_, j) => (j ? { cost: cost(0, j), from: [0] } : { cost: 0, from: [] }));
    const all = [best[n]];
    for (let k = 2; k <= MOST; k++) {
      const next = Array(n + 1).fill(null);
      for (let j = k; j <= n; j++) for (let i = k - 1; i < j; i++) { const c = best[i].cost + cost(i, j); if (!next[j] || c < next[j].cost - 1e-9) next[j] = { cost: c, from: [...best[i].from, i] }; }
      best = next.map((b) => b ?? { cost: Infinity, from: [] });
      all.push(best[n]);
    }
    return all;
  }
  let list = eggs(), all = cuts(list), hold = null;
  const left = (k) => Math.max(0, all[k - 1].cost) / all[0].cost;

  const svg = stage.svg(W, H, 'Eggs on a ruler by their length, in groups, and below a curve of how much spread is left for each number of groups');
  const X = (mm) => LEFT + (mm - FROM) * MM, K = (k) => 56 + (k - 1) * 46, Y = (v) => LOW - v * (LOW - TOP);
  const bands = svg.group(), nest = svg.group();
  svg.add('line', { x1: LEFT, x2: W - LEFT, y1: RULER, y2: RULER, class: 'axis' });
  for (let v = 15; v <= 55; v += 5) { svg.add('line', { x1: X(v), x2: X(v), y1: RULER, y2: RULER + 6, class: 'axis' }); if (v % 10 === 0) svg.add('text', { x: X(v), y: RULER + 21, class: 'middle' }, v === 50 ? '50 mm' : v); }
  const stem = svg.add('path', { class: 'e' }), halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' });
  svg.add('text', { x: W - 8, y: TOP - 2, class: 'end' }, 'spread left in the groups');
  for (const v of [0.5, 1]) { svg.add('line', { x1: 44, x2: W - 14, y1: Y(v), y2: Y(v), class: 'grid', ...(v === 1 ? { x2: 150 } : {}) }); svg.add('text', { x: 38, y: Y(v) + 4, class: 'end', style: 'font-size:12px' }, `${v * 100}%`); }
  svg.add('line', { x1: 44, x2: W - 14, y1: LOW, y2: LOW, class: 'axis' });
  for (let k = 1; k <= MOST; k++) svg.add('text', { x: K(k), y: LOW + 31, class: 'middle' }, k);
  svg.add('text', { x: 38, y: LOW + 31, class: 'end', style: 'font-size:12px' }, 'k');
  const curve = svg.add('path', { class: 'b bold' }), dots = svg.group(), ring = svg.add('circle', { r: 14, class: 'b halo' }), point = svg.add('circle', { r: 8, class: 'b grip' });
  stage.drawn(() => {
    list = eggs();
    all = cuts(list);
    bands.clear();
    nest.clear();
    const from = all[groups - 1].from, of = (i) => from.filter((f) => f <= i).length - 1, stacks = {};
    from.forEach((f, g) => {
      const own = list.slice(f, from[g + 1] ?? list.length), [a, b] = [X(own[0]) - 6, X(own.at(-1)) + 6], m = own.reduce((s, v) => s + v, 0) / own.length;
      bands.add('rect', { x: a, y: 10, width: b - a, height: RULER - 10, rx: 7, class: `${COLORS[g]} area plain` });
      bands.add('path', { d: `M${X(m)} ${RULER}l-5 9h10Z`, class: `${COLORS[g]} solid plain` });
    });
    // An egg lies on the one that is as long to half a millimeter or so.
    list.forEach((v, i) => { const place = Math.round(v), n = (stacks[place] = (stacks[place] ?? 0) + 1); nest.add('ellipse', { cx: X(place), cy: RULER - 6 - (n - 1) * 10.5, rx: 3.7, ry: 5, class: `${COLORS[of(i)]} solid`, style: 'stroke:var(--card);stroke-width:.8' }); });
    for (const e of [stem, halo, grip]) svg.show(e, !one);
    const x = X(middle);
    svg.set(stem, { d: `M${x} ${GRIP - 14}v-9M${x - 24} ${GRIP - 18}q0 -5 5 -5H${x + 19}q5 0 5 5` });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(curve, { d: all.map((_, i) => `${i ? 'L' : 'M'}${K(i + 1)} ${round(Y(left(i + 1)), 1)}`).join('') });
    dots.clear();
    all.forEach((_, i) => dots.add('circle', { cx: K(i + 1), cy: Y(left(i + 1)), r: 4, class: 'b dot' }));
    for (const c of [ring, point]) svg.set(c, { cx: K(groups), cy: Y(left(groups)) });
    hold?.show(!one);
  });

  const shift = (v) => { middle = limit(snap(v, 0.5), 26, 42); };
  hold = stage.handle({ at: () => [X(middle), GRIP], way: 'sideways', to: (x) => shift((x - LEFT) / MM + FROM), axes: [{ label: 'Middle heap', min: 26, max: 42, step: 0.5, get: () => middle, set: shift, say: (v) => `${say(v)} mm` }] });
  const count = (k) => { groups = limit(Math.round(k), 1, MOST); };
  // The finger follows the curve down, so this one isn't only for a pull sideways.
  stage.handle({ at: () => [K(groups), Y(left(groups))], to: (x) => count((x - 56) / 46 + 1), axes: [{ label: 'Number of groups', min: 1, max: MOST, step: 1, get: () => groups, set: count }] });
  stage.numbers(() => `**${groups}** ${groups === 1 ? 'group' : 'groups'} | spread left ${is(left(groups) * 100, 0)}%`);
  stage.choice({ label: 'Whose eggs', options: ['Three kinds of bird', 'One kind'], get: () => (one ? 1 : 0), set: (i) => { one = i === 1; } });
  const go = (m, k, o) => () => { [middle, groups, one] = [m, k, o]; stage.update(); };
  return {
    checks: { bend: () => !stage.held && !one && groups === 3 && left(2) - left(3) > 0.08 && left(3) - left(4) < 0.03, two: () => !stage.held && !one && groups === 2 && left(2) < 0.08, one: () => one && groups === 3 },
    solve: { bend: go(34, 3, false), two: go(27, 2, false), one: go(27, 3, true) },
  };
});
