// A sender that can't see how much a line carries. Each round trip it sends a window of pieces; what the line can't take waits in the router's queue, and what the queue
// can't take is thrown away. A finger moves the time, and how much the line carries in the second half. The window follows slow start and congestion avoidance of RFC 5681.
visual('computers-sending-feel-limit', (stage) => {
  const ROUNDS = 42, HALF = 21, QUEUE = 8, LINE = 20;
  let now = 2, later = LINE; // later: what the line carries in a round trip from HALF on
  const carries = (r) => (r < HALF ? LINE : later);
  /** The window in each round trip, and where its pieces are. */
  function run() {
    let open = 1, calm = Infinity; // calm: from this size on it grows by one only (ssthresh)
    return Array.from({ length: ROUNDS + 1 }, (_, r) => {
      const line = Math.min(open, carries(r)), queue = Math.min(open - line, QUEUE), lost = open - line - queue, at = { open, line, queue, lost, slow: open < calm };
      if (lost) { calm = Math.max(Math.floor(open / 2), 2); open = calm; }
      else open = open < calm ? Math.min(open * 2, calm) : open + 1;
      return at;
    });
  }
  const losses = () => run().map((p, r) => (p.lost ? r : -1)).filter((r) => r >= 0);

  const W = 360, H = 326, CHART = [34, 150, 350, 306], MAX = 34;
  const svg = stage.svg(W, H, 'A line with a router and its queue at one moment, and the size of the window over time');
  const top = svg.group();
  const axes = stage.plot({ svg, x: [0, ROUNDS], y: [0, MAX], box: CHART, xStep: 10, yStep: 10, grid: false });
  const { X, Y } = axes, shapes = svg.group(), LIMIT_AT = 36;
  svg.add('text', { x: 284, y: 300, class: 'end' }, 'round trips');
  const KNOB = CHART[1] - 10;
  const box = (g, x, y, c, more = '') => g.add('rect', { x, y, width: 9, height: 9, rx: 2, class: `${c} solid plain`, style: more });
  function draw() {
    top.clear();
    shapes.clear();
    const all = run(), p = all[now];
    // The moment: what is on the line, what waits, what is thrown away.
    top.add('text', { x: 4, y: 14 }, `in round trip ${now} the sender sends ${p.open}`);
    top.add('rect', { x: 4, y: 26, width: 132, height: 44, rx: 8, class: 'b area plain', style: 'fill-opacity:.15' });
    for (let k = 0; k < LINE; k++) { const x = 11 + (k % 10) * 12.4, y = 35 + Math.floor(k / 10) * 14, can = k < carries(now); if (k < p.line) box(top, x, y, 'b'); else if (can) top.add('rect', { x, y, width: 9, height: 9, rx: 2, class: 'b', style: 'stroke-width:1;stroke-opacity:.6' }); }
    top.add('text', { x: 70, y: 88, class: 'b middle' }, `on the line: ${p.line}`);
    top.add('path', { d: 'M142 48h14m-5 -5l5 5l-5 5', class: 'f bold' });
    top.add('rect', { x: 162, y: 26, width: 110, height: 44, rx: 8, class: 'a bold', style: 'fill:var(--card)' });
    for (let k = 0; k < QUEUE; k++) { const x = 169 + k * 12.4; if (k < p.queue) box(top, x, 43, 'a'); else top.add('rect', { x, y: 43, width: 9, height: 9, rx: 2, class: 'a', style: 'stroke-width:1;stroke-opacity:.6' }); }
    top.add('text', { x: 217, y: 88, class: 'a middle' }, `in the queue: ${p.queue}`);
    for (let k = 0; k < Math.min(p.lost, 25); k++) box(top, 288 + (k % 5) * 12.4, 27 + Math.floor(k / 5) * 11, 'c');
    top.add('text', { x: 316, y: 88, class: p.lost ? 'c middle' : 'middle' }, `lost: ${p.lost}`);
    top.add('text', { x: 4, y: 112 }, p.lost ? 'half as many next time, however many were lost' : p.slow ? 'all arrived, so next time it sends twice as many' : 'all arrived, so next time it sends one more');
    // The whole time: what the line carries, the queue above it, and the window.
    const step = (add) => `M${X(0)} ${Y(LINE + add)}H${X(HALF)}V${Y(later + add)}H${X(ROUNDS)}`;
    shapes.add('path', { d: `${step(QUEUE)}V${Y(later)}H${X(HALF)}V${Y(LINE)}H${X(0)}Z`, class: 'a area plain', style: 'fill-opacity:.16' });
    shapes.add('path', { d: step(0), class: 'b' });
    shapes.add('path', { d: step(QUEUE), class: 'a dashed' });
    shapes.add('path', { d: all.map((q, r) => `${r ? 'L' : 'M'}${round(X(r), 1)} ${round(Y(Math.min(q.open, MAX)), 1)}`).join(''), class: 'e bold' });
    for (const r of losses()) shapes.add('path', { d: `M${X(r) - 5} ${Y(all[r].open) - 5}l10 10m0 -10l-10 10`, class: 'c bold' });
    shapes.add('text', { x: X(18.6), y: Y(LINE) + 15, class: 'b end' }, 'line full');
    shapes.add('text', { x: X(16), y: Y(LINE + QUEUE) - 5, class: 'a end' }, 'queue full');
    shapes.add('line', { x1: X(now), x2: X(now), y1: KNOB, y2: Y(0), class: 'e' });
    shapes.add('circle', { cx: X(now), cy: Y(p.open), r: 5, class: 'e dot' });
    for (const [cx, cy, c] of [[X(now), KNOB, 'e'], [X(LIMIT_AT), Y(later), 'b']]) { shapes.add('circle', { cx, cy, r: 14, class: `${c} halo` }); shapes.add('circle', { cx, cy, r: 8, class: `${c} grip` }); }
  }
  stage.drawn(draw);
  /** A round trip is only 6 px wide, so a finger comes to a loss from beside it. */
  const near = (v) => losses().find((r) => Math.abs(r - v) < 1.3) ?? v;
  const setNow = (v) => { now = limit(Math.round(v), 0, ROUNDS); }, setLater = (v) => { later = limit(Math.round(v), 6, LINE); };
  stage.handle({ at: () => [X(now), KNOB], way: 'sideways', to: (x) => setNow(near(axes.xAt(x))), axes: [{ label: 'The time, in round trips', min: 0, max: ROUNDS, step: 1, get: () => now, set: setNow }] });
  stage.handle({ at: () => [X(LIMIT_AT), Y(later)], way: 'upright', to: (x, y) => setLater(axes.yAt(y)), axes: [{ label: 'Pieces that the line carries in a round trip, later on', min: 6, max: LINE, step: 1, get: () => later, set: setLater }] });
  stage.numbers(() => { const p = run()[now]; return `[e:Window]: **${p.open}** = [b:${p.line}] + [a:${p.queue}] + [c:${p.lost}]`; });
  const put = (n, l) => () => { [now, later] = [n, l]; stage.update(); };
  return {
    checks: {
      first: () => !stage.held && losses().includes(now),
      again: () => !stage.held && losses().indexOf(now) >= 1,
      less: () => !stage.held && later <= 10,
    },
    solve: { first: put(5, LINE), again: put(losses()[1], LINE), less: put(losses()[1], 10) },
  };
});
