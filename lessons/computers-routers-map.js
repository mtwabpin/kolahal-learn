// Six routers that all have the same map, until a line breaks: the note about it goes from router to router, and those who have it count on another way. The finger pulls the time and the packet.
visual('computers-routers-map', (stage) => {
  const P = { Z: [34, 62], A: [124, 62], B: [214, 62], C: [318, 62], D: [318, 194], E: [124, 194] };
  const LINES = [['Z', 'A', 1], ['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 2], ['D', 'E', 1], ['E', 'Z', 2], ['B', 'E', 5]], BROKEN = 0;
  const NAMES = Object.keys(P), R = 17, HOME = ['A', 'B', 'C', 'D', 'E'];
  /** When each router has the note: the two ends of the broken line at moment 2, and each further line takes one moment more. */
  const HEARS = { Z: 2, A: 2, B: 3, E: 3, C: 4, D: 4 };
  let t = 0, start = 'C', pulled = null;
  const broken = () => t >= 1, knows = (r) => t >= HEARS[r];
  /** The next router on the cheapest way to Z, from router r, with or without the broken line: each one works this out alone. */
  function next(r, without) {
    const far = { Z: 0 }, by = {};
    for (let k = 0; k < NAMES.length; k++) LINES.forEach(([p, q, cost], i) => {
      if (i === BROKEN && without) return;
      for (const [a, b] of [[p, q], [q, p]]) if (a in far && far[a] + cost < (far[b] ?? Infinity)) { far[b] = far[a] + cost; by[b] = a; }
    });
    return by[r];
  }
  const ahead = (r) => next(r, knows(r));
  /** Where the packet goes: its routers in order, and how it ends. */
  function way() {
    const list = [start];
    for (;;) {
      const at = list.at(-1);
      if (at === 'Z') return { list, end: 'there' };
      const to = ahead(at);
      if (at === 'A' && to === 'Z' && broken()) return { list, end: 'lost' };
      if (list.includes(to)) return { list: [...list, to], end: 'round' };
      list.push(to);
    }
  }
  const W = 360, H = 306, T = (v) => 40 + v * 70, AXIS = 262;
  const svg = stage.svg(W, H, 'Six routers and the lines between them, each line with its cost, and a packet on its way to Z'), g = svg.group();
  const along = (a, b, from, to, side = 0) => { const [x1, y1] = P[a], [x2, y2] = P[b], l = Math.hypot(x2 - x1, y2 - y1), [u, v] = [(x2 - x1) / l, (y2 - y1) / l]; return [x1 + u * from - v * side, y1 + v * from + u * side, x2 - u * to - v * side, y2 - v * to + u * side]; };
  stage.drawn(() => {
    if (!stage.held && pulled) pulled = null;
    g.clear();
    LINES.forEach(([a, b, cost], i) => {
      const [x1, y1, x2, y2] = along(a, b, 0, 0), cut = i === BROKEN && broken();
      g.add('line', { x1, y1, x2, y2, class: cut ? 'c dashed bold' : 'grid', style: cut ? '' : 'stroke-width:7' });
      const flat = y1 === y2, slant = x1 !== x2 && !flat;
      if (cut) { const x = (x1 + x2) / 2; g.add('path', { d: `M${x - 7} ${y1 - 7}l14 14m0 -14l-14 14`, class: 'c heavy' }); }
      g.add('text', { x: (x1 + x2) / 2 + (flat ? 0 : slant ? (a === 'E' ? -12 : 14) : 14), y: (y1 + y2) / 2 + (flat ? -12 : slant ? (a === 'E' ? 20 : 18) : 5), class: cut ? 'middle c' : 'middle' }, cut ? 'broken' : cost);
    });
    const { list, end } = way(), round_ = end === 'round' ? list.indexOf(list.at(-1)) : 99;
    for (let k = 0; k + 1 < list.length; k++) {
      // There and back again between two routers: two arrows side by side.
      const turn = k >= round_;
      g.arrow(`${turn ? 'c' : 'e'} heavy`).to(...along(list[k], list[k + 1], R + 3, R + 4, turn ? 6 : 0), 13);
    }
    if (end === 'lost') g.arrow('c heavy').to(...along('A', 'Z', R + 3, 52), 12);
    for (const r of NAMES) {
      const [x, y] = P[r], c = broken() && knows(r) ? 'd' : 'b';
      g.add('circle', { cx: x, cy: y, r: R, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: x, cy: y, r: R, class: `${c} area bold` });
      g.add('text', { x, y: y + 5, class: 'middle strong', style: 'stroke:none' }, r);
      if (broken()) g.add('text', { x, y: y < 120 ? y - R - 8 : y + R + 16, class: `middle ${c}` }, knows(r) ? 'new map' : 'old map');
    }
    g.add('line', { x1: T(0), x2: T(4), y1: AXIS, y2: AXIS, class: 'f bold' });
    for (let k = 0; k < 5; k++) g.add('line', { x1: T(k), x2: T(k), y1: AXIS - 5, y2: AXIS + 5, class: 'f bold' });
    g.add('text', { x: T(0), y: AXIS + 32, class: 'middle' }, 'before');
    g.add('text', { x: T(1), y: AXIS + 32, class: 'middle' }, 'it breaks');
    g.add('text', { x: T(3), y: AXIS + 32, class: 'middle' }, 'the note goes on');
    g.add('circle', { cx: T(t), cy: AXIS, r: 14, class: 'e halo' });
    g.add('circle', { cx: T(t), cy: AXIS, r: 8, class: 'e grip' });
    const [x, y] = pulled ?? hold();
    g.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    g.add('rect', { x: x - 10, y: y - 7, width: 20, height: 14, rx: 3, class: 'e grip' });
  });
  /** The packet lies beside its router, on the inner side. */
  function hold(r = start) { const [x, y] = P[r]; return [x - (r === 'C' || r === 'D' ? 36 : r === 'E' || r === 'A' ? 36 : 0), y + (y < 120 ? 33 : -33) + (r === 'B' ? 6 : 0)]; }
  const setT = (v) => { t = limit(Math.round(v), 0, 4); };
  stage.handle({ at: () => [T(t), AXIS], way: 'sideways', to: (x) => setT((x - 40) / 70), axes: [{ label: 'Time', min: 0, max: 4, step: 1, get: () => t, set: setT, say: (v) => ['before', 'the line breaks', 'A and Z know', 'B and E know too', 'all know'][v] }] });
  stage.handle({
    at: () => hold(), to: (x, y) => { pulled = [limit(x, 14, 346), limit(y, 20, 226)]; start = HOME.reduce((a, b) => (Math.hypot(hold(b)[0] - x, hold(b)[1] - y) < Math.hypot(hold(a)[0] - x, hold(a)[1] - y) ? b : a)); },
    axes: [{ label: 'Where the packet starts', min: 0, max: 4, step: 1, get: () => HOME.indexOf(start), set: (v) => { start = HOME[Math.round(v)]; }, say: (v) => HOME[v] }],
  });
  stage.numbers(() => { const { list, end } = way(); return end === 'there' ? `${list.join(' → ')}: it [d:arrives]` : end === 'lost' ? `${list.join(' → ')}: it is [c:lost] at the broken line` : `${list.join(' → ')} → …: it [c:goes in circles]`; });
  const put = (a, b) => () => { [t, start] = [a, b]; stage.update(); }, rest = () => !stage.held;
  return {
    checks: { round: () => rest() && way().end === 'round', all: () => rest() && t === 4 && way().end === 'there', other: () => rest() && (t === 2 || t === 3) && way().end === 'there' },
    solve: { round: put(2, 'C'), all: put(4, 'C'), other: put(2, 'D') },
  };
});
