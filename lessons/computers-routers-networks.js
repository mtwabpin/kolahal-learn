// Networks at three heights. Who stands lower pays the one above, and equals pay nothing. The finger pulls three of them up and down, and a packet passes only where each one in between is paid.
visual('computers-routers-networks', (stage) => {
  const NAMES = ['Home', 'North', 'Lake', 'South', 'Site'], X = [34, 107, 180, 253, 326], Y = [252, 154, 56];
  const level = [0, 1, 0, 1, 0];
  let line = 0, held = null, spot = 0;
  const links = () => [[0, 1], [1, 2], [2, 3], [3, 4], ...(line ? [[1, 3]] : [])], slope = (a, b) => Math.sign(level[b] - level[a]);
  /** The first network on a way that would carry for two others and be paid by neither, or null. It is paid by each neighbor that stands below it. */
  const unpaid = (way) => way.slice(1, -1).find((n, k) => slope(n, way[k]) >= 0 && slope(n, way[k + 2]) >= 0) ?? null;
  /** The way that is used: North decides between its two, first by what it costs it, then by length. */
  function used() {
    const ways = [...(line ? [[0, 1, 3, 4]] : []), [0, 1, 2, 3, 4]], open = ways.filter((w) => unpaid(w) === null);
    return open.sort((a, b) => slope(1, a[2]) - slope(1, b[2]) || a.length - b.length)[0] ?? null;
  }
  const W = 360, H = 306, svg = stage.svg(W, H, 'Five networks at three heights, with lines between them, and the way of a packet from Home to Site'), g = svg.group();
  const at = (n) => [X[n], held === n ? spot : Y[level[n]]];
  /** The direct line hangs a little, so that it doesn't run through Lake. */
  const path = (a, b) => { const [x1, y1] = at(a), [x2, y2] = at(b), bow = b - a > 1; return bow ? `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 92} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`; };
  stage.drawn(() => {
    if (!stage.held) held = null;
    g.clear();
    const way = used(), stops = way ? null : unpaid(line ? [0, 1, 3, 4] : [0, 1, 2, 3, 4]);
    for (const y of Y) g.add('line', { x1: 4, x2: W - 4, y1: y, y2: y, class: 'grid dashed' });
    const on = (a, b) => way && way.includes(a) && way.includes(b) && Math.abs(way.indexOf(a) - way.indexOf(b)) === 1;
    for (const [a, b] of links()) g.add('path', { d: path(a, b), class: on(a, b) ? 'd' : 'f', style: `fill:none;stroke-width:${on(a, b) ? 8 : 3}${on(a, b) ? ';stroke-opacity:.55' : ''}` });
    for (const [a, b] of links()) {
      const s = slope(a, b), [x1, y1] = at(a), [x2, y2] = at(b), x = (x1 + x2) / 2, y = (y1 + y2) / 2 + (b - a > 1 ? 46 : 0);
      if (!s) { g.add('circle', { cx: x, cy: y, r: 9, style: 'fill:var(--card)', class: 'f' }); g.add('path', { d: `M${x - 4} ${y - 2}h8m-8 4h8`, class: 'f bold', style: 'stroke-width:1.8' }); continue; }
      // A coin with an arrow, in the direction in which it is paid: upward.
      const up = Math.atan2((y2 - y1) * s, (x2 - x1) * s), [u, v] = [Math.cos(up), Math.sin(up)];
      g.add('circle', { cx: x, cy: y, r: 10, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: x, cy: y, r: 10, class: 'b area bold' });
      g.arrow('b bold').to(x - u * 6, y - v * 6, x + u * 7, y + v * 7, 7);
    }
    NAMES.forEach((name, n) => {
      const [x, y] = at(n), c = n === stops ? 'c' : n === 0 || n === 4 ? 'a' : 'e', pull = n > 0 && n < 4;
      g.add('rect', { x: x - 29, y: y - 17, width: 58, height: 34, rx: 10, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 29, y: y - 17, width: 58, height: 34, rx: 10, class: `${c} area bold` });
      g.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;font-weight:600;fill:var(--text)' }, name);
      if (pull) g.add('path', { d: `M${x - 5} ${y - 23}l5 -6l5 6M${x - 5} ${y + 23}l5 6l5 -6`, class: 'e bold' });
    });
  });
  const setLevel = (n, v) => { level[n] = limit(Math.round(v), 0, 2); };
  for (const n of [1, 2, 3]) {
    stage.handle({ at: () => at(n), way: 'upright', to: (_, y) => { held = n; spot = limit(y, Y[2], Y[0]); setLevel(n, (Y[0] - y) / (Y[0] - Y[1])); }, axes: [{ label: `Height of ${NAMES[n]}`, min: 0, max: 2, step: 1, get: () => level[n], set: (v) => setLevel(n, v), say: (v) => ['low', 'in the middle', 'high'][v] }] });
  }
  stage.numbers(() => {
    const way = used();
    if (way) return `Over ${way.slice(1, -1).map((n) => NAMES[n]).join(', ')}: the packet [d:arrives]`;
    return `**${NAMES[unpaid(line ? [0, 1, 3, 4] : [0, 1, 2, 3, 4])]}** would carry for others unpaid: [c:no way]`;
  });
  stage.choice({ label: 'A line between North and South', options: ['No direct line', 'Direct line'], get: () => line, set: (v) => { line = v; } });
  const put = (l, ...v) => () => { line = l; [level[1], level[2], level[3]] = v; stage.update(); }, direct = () => !stage.held && line === 1 && used()?.length === 4;
  return {
    checks: { paid: () => !stage.held && !line && !!used(), equal: () => direct() && level[1] === level[3], earns: () => direct() && level[3] > level[1] },
    solve: { paid: put(0, 1, 2, 1), equal: put(1, 1, 2, 1), earns: put(1, 1, 2, 2) },
  };
});
