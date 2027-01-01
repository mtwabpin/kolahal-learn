// A tree of likeness: eleven huts on a map, and the tree that comes about when the two nearest groups are joined again and again. How high a joint stands is how far apart the two were.
// A finger pulls a cut through the tree, and one of the huts.
visual('learning-machines-cluster-tree', (stage) => {
  const W = 360, H = 328, FOOT = 304, METER = 0.64, MOST = 190, LEFT = 40, LEAF = 27, MOVED = 7, COLORS = ['a', 'b', 'd', 'c', 'f'];
  const HUTS = [[36, 52], [76, 34], [56, 92], [94, 72], [198, 38], [230, 64], [202, 92], [240, 112], [287, 66], [322, 44], [326, 96]], NAMES = [...'ABCDEFGHIJK'];
  let hut = [...HUTS[MOVED]], cut = 20, average = true;
  const huts = () => HUTS.map((p, i) => (i === MOVED ? hut : p)), gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** Joins the two nearest groups until there is one. Each is { all: [hut …], high, from: [left, right], via: [hut, hut] }, and via are its two nearest huts. */
  function tree() {
    const at = huts();
    let groups = at.map((_, i) => ({ all: [i], high: 0 }));
    const apart = (g, h) => {
      let sum = 0, near = Infinity, via;
      for (const i of g.all) for (const j of h.all) { const d = gap(at[i], at[j]); sum += d; if (d < near) [near, via] = [d, [i, j]]; }
      return { d: average ? sum / g.all.length / h.all.length : near, via };
    };
    const west = (g) => Math.min(...g.all.map((i) => at[i][0]));
    while (groups.length > 1) {
      let best = null;
      groups.forEach((g, i) => groups.slice(i + 1).forEach((h) => { const a = apart(g, h); if (!best || a.d < best.d - 1e-9) best = { ...a, g, h }; }));
      const { g, h, d, via } = best, from = west(g) <= west(h) ? [g, h] : [h, g];
      groups = [...groups.filter((x) => x !== g && x !== h), { all: [...from[0].all, ...from[1].all], high: d, from, via }];
    }
    return groups[0];
  }
  /** The groups that are left when the tree is cut: the parts below it. */
  const below = (t) => (t.high <= cut ? [t] : t.from.flatMap(below));
  let root = tree(), parts = below(root);

  const svg = stage.svg(W, H, 'A map with eleven huts, and below it a tree that joins them, with a line that cuts it');
  const Y = (m) => FOOT - m * METER, X = (i) => LEFT + 10 + i * LEAF;
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: 142, rx: 10, class: 'f area plain', style: 'fill-opacity:.12' });
  const shades = svg.group(), homes = svg.group(), halo = svg.add('circle', { r: 16, class: 'e halo' });
  for (const m of [0, 50, 100, 150]) { svg.add('line', { x1: LEFT, x2: 330, y1: Y(m), y2: Y(m), class: m ? 'grid' : 'axis' }); svg.add('text', { x: LEFT - 6, y: Y(m) + 4, class: 'end', style: 'font-size:12px' }, m === 150 ? '150 m' : m); }
  const branches = svg.group(), leaves = svg.group();
  const line = svg.add('line', { x1: LEFT, x2: 346, class: 'e bold dashed' }), ring = svg.add('circle', { cx: 342, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 342, r: 8, class: 'e grip' });
  stage.drawn(() => {
    root = tree();
    parts = below(root);
    const at = huts(), large = parts.filter((p) => p.all.length > 1), color = (p) => (p.all.length > 1 ? COLORS[large.indexOf(p) % COLORS.length] : 'f'), of = (i) => color(parts.find((p) => p.all.includes(i)));
    for (const g of [shades, homes, branches, leaves]) g.clear();
    // The ground of a group: thick lines along its joints.
    for (const p of large) {
      let d = '';
      const go = (t) => { if (!t.from) return; d += `M${t.via.map((i) => at[i].join(' ')).join('L')}`; t.from.forEach(go); };
      go(p);
      shades.add('path', { d, class: color(p), style: 'stroke-width:34;stroke-opacity:.28;stroke-linecap:round;stroke-linejoin:round' });
    }
    at.forEach(([x, y], i) => {
      homes.add('path', { d: `M${x - 9} ${y + 8}v-9h-3l12 -10l12 10h-3v9Z`, class: `${of(i)} solid`, style: 'stroke:var(--card);stroke-width:1.5' });
      homes.add('text', { x, y: y + 6, class: 'middle on', style: 'font-size:11px' }, NAMES[i]);
    });
    svg.set(halo, { cx: hut[0], cy: hut[1] });
    const place = Object.fromEntries(root.all.map((i, n) => [i, X(n)]));
    /** Draws a part of the tree and gives the x of its stem. */
    const draw = (t, c) => {
      const own = c ?? (parts.includes(t) ? color(t) : null);
      if (!t.from) { leaves.add('text', { x: place[t.all[0]], y: FOOT + 17, class: `middle ${own ?? ''}`, style: `font-weight:600;fill:var(--c, var(--text))` }, NAMES[t.all[0]]); return place[t.all[0]]; }
      const [a, b] = t.from.map((f) => draw(f, own)), y = round(Y(t.high), 1);
      branches.add('path', { d: `M${round(a, 1)} ${round(Y(t.from[0].high), 1)}V${y}H${round(b, 1)}V${round(Y(t.from[1].high), 1)}`, class: own ?? 'f', style: `stroke-width:${own ? 3 : 2}` });
      return (a + b) / 2;
    };
    draw(root, null);
    svg.set(line, { y1: Y(cut), y2: Y(cut) });
    for (const c of [ring, grip]) svg.set(c, { cy: Y(cut) });
  });
  const move = (x, y) => { hut = [limit(Math.round(x), 20, 300), limit(Math.round(y), 20, 122)]; };
  stage.handle({ at: () => hut, to: move, axes: [
    { label: 'Hut H, from left to right', min: 20, max: 300, step: 1, get: () => hut[0], set: (v) => move(v, hut[1]) },
    { label: 'Hut H, from top to bottom', min: 20, max: 122, step: 1, get: () => hut[1], set: (v) => move(hut[0], v) },
  ] });
  const slice = (m) => { cut = limit(Math.round(m / 2) * 2, 6, MOST); };
  stage.handle({ at: () => [342, Y(cut)], way: 'upright', to: (x, y) => slice((FOOT - y) / METER), axes: [{ label: 'Height of the cut', min: 6, max: MOST, step: 2, get: () => cut, set: slice, say: (v) => `${v} m` }] });
  stage.numbers(() => `cut at ${cut} m | **${parts.length}** ${parts.length === 1 ? 'group' : 'groups'}`);
  stage.choice({ label: 'How far apart two groups are', options: ['Average of all pairs', 'Nearest two'], get: () => (average ? 0 : 1), set: (i) => { average = i === 0; } });
  const go = (p, c, a) => () => { [hut, cut, average] = [p ?? hut, c, a]; stage.update(); };
  return {
    checks: { three: () => !stage.held && parts.length === 3, two: () => !stage.held && parts.length === 2, chain: () => !stage.held && !average && cut <= 70 && parts.length === 1 },
    solve: { three: go(HUTS[MOVED], 80, true), two: go(HUTS[MOVED], 130, true), chain: go([146, 72], 70, false) },
  };
});
