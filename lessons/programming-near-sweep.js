// Which boxes touch each other? A line is pulled over them from left to right. A box that the line reaches is compared only with those that the line is in at that moment.
visual('programming-near-sweep', (stage) => {
  const W = 360, H = 322, FLOOR = 204, ROW = 10.5; // ROW: from one bar below to the next
  const SPREAD = [[14, 22, 54, 40], [44, 112, 50, 44], [58, 46, 44, 48], [146, 140, 62, 38], [164, 30, 44, 50], [180, 62, 54, 44], [262, 108, 42, 52], [296, 20, 50, 44]];
  const TOWER = [[120, 4, 96, 17], [134, 29, 104, 17], [104, 54, 120, 17], [142, 79, 84, 17], [114, 104, 112, 17], [128, 129, 96, 17], [98, 154, 130, 17], [138, 179, 94, 17]];
  let tower = 0, x = 6;
  const boxes = () => (tower ? TOWER : SPREAD), NAMES = 'ABCDEFGH';
  /** Every comparison that the line has made when it is at x: [i, j, whether they touch], i being the one it came to later. */
  function compared() {
    const list = boxes(), order = list.map((_, k) => k).sort((a, b) => list[a][0] - list[b][0] || a - b), out = [];
    order.forEach((i, n) => { if (list[i][0] <= x) for (const j of order.slice(0, n)) if (list[j][0] + list[j][2] > list[i][0]) out.push([i, j, list[i][1] < list[j][1] + list[j][3] && list[j][1] < list[i][1] + list[i][3]]); });
    return out;
  }
  const open = () => boxes().map((_, k) => k).filter((k) => boxes()[k][0] <= x && boxes()[k][0] + boxes()[k][2] > x);
  const end = () => Math.max(...boxes().map(([a, , w]) => a + w));

  const svg = stage.svg(W, H, 'Eight boxes, a line that is pulled over them, and below where each box begins and ends from left to right');
  const g = svg.group(), line = svg.add('line', { y1: 0, y2: H - 2, class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), HOLD = H - 16;
  stage.drawn(() => {
    g.clear();
    const list = boxes(), on = new Set(open()), pairs = compared(), middle = ([a, b, w, h]) => [a + w / 2, b + h / 2];
    g.add('line', { x1: 0, x2: W, y1: FLOOR, y2: FLOOR, class: 'grid' });
    list.forEach(([a, b, w, h], k) => {
      const c = on.has(k) ? 'b' : a <= x ? 'a' : 'f', hit = pairs.some(([i, j, t]) => t && (i === k || j === k));
      g.add('rect', { x: a, y: b, width: w, height: h, rx: 4, class: `${c} area ${hit ? '' : on.has(k) ? 'bold' : ''}`, style: on.has(k) ? 'fill-opacity:.4' : 'fill-opacity:.18' });
      if (hit) g.add('rect', { x: a, y: b, width: w, height: h, rx: 4, class: 'c heavy' });
      g.add('rect', { x: a, y: FLOOR + 7 + k * ROW, width: w, height: 6, rx: 3, class: `${c} solid plain`, style: c === 'f' ? 'fill-opacity:.55' : '' });
    });
    for (const [i, j, t] of pairs) { const [p, q] = [middle(list[i]), middle(list[j])]; if (!tower) g.add('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: t ? 'c bold' : 'b dashed bold' }); }
    list.forEach((b, k) => {
      const [u, v] = tower ? [b[0] + 12, b[1] + b[3] / 2] : middle(b);
      if (!tower) g.add('circle', { cx: u, cy: v, r: 10, class: 'plain', style: 'fill:var(--card)' });
      g.add('text', { x: u, y: v + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, NAMES[k]);
    });
    svg.set(line, { x1: x, x2: x });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: HOLD });
  });
  stage.numbers(() => { const c = compared(), o = open(); return `[b:in the line now: ${o.length ? o.map((k) => NAMES[k]).join(' ') : 'none'}] | compared: ${c.length} of 28 pairs | [c:touching: ${c.filter((p) => p[2]).length}]`; });
  const go = (v) => { x = limit(v, 6, W - 6); };
  stage.handle({ at: () => [x, HOLD], to: go, way: 'sideways', axes: [{ label: 'The line, from left to right', min: 6, max: W - 6, step: 1, get: () => Math.round(x), set: go }] });
  stage.choice({ label: 'The boxes', options: ['Spread out', 'In a tower'], get: () => tower, set: (v) => { if (v !== tower) x = 6; tower = v; } });
  return {
    checks: { three: () => !stage.held && !tower && open().length === 3, end: () => !stage.held && !tower && x >= end(), tower: () => !stage.held && !!tower && x >= end() },
    solve: { three: () => { tower = 0; x = 196; stage.update(); }, end: () => { tower = 0; x = W - 6; stage.update(); }, tower: () => { tower = 1; x = 250; stage.update(); } },
  };
});
