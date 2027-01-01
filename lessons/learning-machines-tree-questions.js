// A tree that asks one question after another. A finger pulls a day over the map of wind and rain, and its way through the tree lights up. Each end of the
// tree is a box on the map. The questions aren't written down here: they are found from the 32 made-up days, by the rule of the next lesson.
visual('learning-machines-tree-questions', (stage) => {
  const WIND = 60, RAIN = 6;
  // Wind in km/h, rain in mm in an hour. Whether the kite flew follows from the three lists.
  const CALM = [[2, 0.4], [3, 1.2], [5, 0], [5, 3.1], [6, 0.8], [7, 1.6], [8, 0.2], [9, 4.6], [10, 1], [11, 0.5]];
  const FLEW = [[13, 0.3], [15, 1.5], [18, 0.6], [20, 1.1], [22, 0], [24, 1.8], [27, 0.4], [29, 1.3], [32, 0.7], [35, 0.1], [37, 1.6], [40, 0.9]];
  const NOT = [[16, 2.2], [21, 3.4], [26, 5], [31, 2.7], [36, 4.1], [42, 0.6], [44, 3.2], [47, 1.4], [51, 0.2], [54, 4.4]];
  const DAYS = [...FLEW.map((p) => [...p, 1]), ...[...CALM, ...NOT].map((p) => [...p, 0])];
  /** How many pairs, in a list, would be of two kinds: the disorder, times the number. */
  const mixed = (list) => { const k = list.filter((d) => d[2]).length; return list.length ? 2 * k * (list.length - k) / list.length : 0; };
  /** The question that leaves the least disorder, then the same for both sides, until each side is of one kind. */
  function learn(list, box) {
    const flies = list.filter((d) => d[2]).length * 2 > list.length;
    if (mixed(list) === 0) return { box, flies };
    let best = null;
    for (const axis of [0, 1]) {
      const values = [...new Set(list.map((d) => d[axis]))].sort((a, b) => a - b);
      for (let i = 1; i < values.length; i++) {
        const at = (values[i - 1] + values[i]) / 2, left = mixed(list.filter((d) => d[axis] < at)) + mixed(list.filter((d) => d[axis] >= at));
        if (!best || left < best.left - 1e-9) best = { axis, at: Math.round(at * 10) / 10, left };
      }
    }
    const { axis, at } = best, low = box.map((r) => [...r]), high = box.map((r) => [...r]);
    low[axis][1] = at;
    high[axis][0] = at;
    return { box, axis, at, yes: learn(list.filter((d) => d[axis] < at), low), no: learn(list.filter((d) => d[axis] >= at), high) };
  }
  const tree = learn(DAYS, [[0, WIND], [0, RAIN]]);
  let day = [4, 3.6];
  /** The places in the tree that a day goes through. */
  const way = (d = day) => { const list = [tree]; while (list.at(-1).yes) { const n = list.at(-1); list.push(d[n.axis] < n.at ? n.yes : n.no); } return list; };

  const svg = stage.svg(360, 330, 'A tree with three questions, and below it a map of wind and rain that is cut into four boxes');
  // The tree. This one has always one end and one further question.
  const [q1, q2, q3] = [tree, tree.no, tree.no.yes];
  const PLACES = new Map([[q1, [92, 18]], [q1.yes, [48, 74]], [q2, [214, 56]], [q2.no, [308, 110]], [q3, [150, 106]], [q3.yes, [84, 158]], [q3.no, [216, 158]]]);
  const edges = [], nodes = [];
  for (const n of [q1, q2, q3]) {
    for (const k of ['yes', 'no']) {
      const [x1, y1] = PLACES.get(n), [x2, y2] = PLACES.get(n[k]), e = svg.add('path', { d: `M${x1} ${y1}L${x2} ${y2}` });
      const t = svg.add('text', { x: (x1 + x2) / 2 + (x2 < x1 ? -8 : 8), y: (y1 + y2) / 2 + (x2 - x1 > 100 ? -6 : 5), class: x2 < x1 ? 'end' : '' }, k);
      edges.push({ n, to: n[k], e, t });
    }
  }
  for (const [n, [x, y]] of PLACES) {
    const words = n.yes ? `${n.axis ? 'rain' : 'wind'} under ${say(n.at)}?` : n.flies ? 'flies' : 'stays down', wide = n.yes ? 122 : 84;
    const under = svg.add('rect', { x: x - wide / 2, y: y - 14, width: wide, height: 28, rx: n.yes ? 14 : 6, style: 'fill:var(--card)' });
    const e = svg.add('rect', { x: x - wide / 2, y: y - 14, width: wide, height: 28, rx: n.yes ? 14 : 6 });
    nodes.push({ n, e, under, t: svg.add('text', { x, y: y + 5, class: 'middle' }, words) });
  }
  // The map.
  const [LEFT, TOP, RIGHT, FLOOR] = [40, 186, 346, 290], X = (v) => LEFT + v / WIND * (RIGHT - LEFT), Y = (v) => FLOOR - v / RAIN * (FLOOR - TOP);
  const boxes = [...PLACES.keys()].filter((n) => !n.yes).map((n) => {
    const [[a, b], [c, d]] = n.box;
    return { n, e: svg.add('rect', { x: X(a), y: Y(d), width: X(b) - X(a), height: Y(c) - Y(d), class: `${n.flies ? 'a' : 'b'} area`, style: 'stroke:var(--card);stroke-width:2' }) };
  });
  const here = svg.add('rect', { class: 'e heavy' });
  for (const [x, y, flew] of DAYS) svg.add(flew ? 'circle' : 'path', flew ? { cx: X(x), cy: Y(y), r: 4, class: 'a dot', style: 'stroke-width:1' } : { d: `M${X(x) - 3} ${Y(y) - 3}l6 6m0 -6l-6 6`, class: 'b bold' });
  for (const v of [0, 20, 40, 60]) svg.add('text', { x: X(v), y: FLOOR + 25, class: 'middle' }, v);
  for (const v of [2, 4, 6]) svg.add('text', { x: LEFT - 16, y: Y(v) + (v === 6 ? 9 : 5), class: 'end' }, v);
  svg.add('text', { x: 193, y: 329, class: 'middle' }, 'wind in km/h, upward: rain in mm an hour');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  stage.drawn(() => {
    const list = way(), end = list.at(-1);
    for (const { n, to, e, t } of edges) { const on = list.includes(n) && list.includes(to); svg.set(e, { class: on ? 'e heavy' : 'f' }); svg.set(t, { class: `${on ? 'e strong' : ''}${PLACES.get(to)[0] < PLACES.get(n)[0] ? ' end' : ''}` }); }
    for (const { n, e, t } of nodes) {
      const on = list.includes(n), color = n.yes ? (on ? 'e' : 'f') : n.flies ? 'a' : 'b';
      svg.set(e, { class: n.yes ? `${color}${on ? ' bold' : ''}` : `${color} area${on ? ' heavy' : ''}` });
      svg.set(t, { class: `middle${on ? ' strong' : ''}`, style: on ? 'font-size:14px' : null });
    }
    const [[a, b], [c, d]] = end.box;
    svg.set(here, { x: X(a) + 2, y: Y(d) + 2, width: X(b) - X(a) - 4, height: Y(c) - Y(d) - 4 });
    for (const e of [halo, grip]) svg.set(e, { cx: X(day[0]), cy: Y(day[1]) });
  });
  stage.numbers(() => { const list = way(), q = list.length - 1; return `Wind [e:${say(day[0])} km/h], rain [e:${say(day[1], 1)} mm] | ${q} question${q > 1 ? 's' : ''}: the kite [${list.at(-1).flies ? 'a:flies' : 'b:stays down'}]`; });
  const put = (w, r) => { day = [limit(Math.round(w), 0, WIND), limit(snap(r, 0.1), 0, RAIN)]; };
  stage.handle({
    at: () => [X(day[0]), Y(day[1])], to: (x, y) => put((x - LEFT) / (RIGHT - LEFT) * WIND, (FLOOR - y) / (FLOOR - TOP) * RAIN),
    axes: [
      { label: 'Wind', min: 0, max: WIND, step: 1, get: () => day[0], set: (v) => put(v, day[1]), say: (v) => `${say(v)} km/h` },
      { label: 'Rain', min: 0, max: RAIN, step: 0.1, get: () => day[1], set: (v) => put(day[0], v), say: (v) => `${say(v, 1)} mm` },
    ],
  });
  const set = (w, r) => () => { put(w, r); stage.update(); }, still = (test) => () => !stage.held && test(way());
  return {
    checks: { flies: still((l) => l.at(-1).flies), rain: still((l) => l.at(-1) === q2.no), storm: still((l) => l.at(-1) === q3.no) },
    solve: { flies: set(26, 0.9), rain: set(26, 4.3), storm: set(50, 0.9) },
  };
});
