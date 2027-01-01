// Each tree corrects the last. Visitors of a made-up swimming pool, hour by hour. Above: what the trees say together, as stairs. Below: what is left over.
// A finger pulls a cut through the leftovers; its two levels are their means on each side, and that is a whole tree with one question. Adding it changes
// the stairs, and the next tree gets what is left now. That is boosting, with the full mean each time.
visual('learning-machines-tree-corrects', (stage) => {
  const SEEN = [[8, 12], [9, 20], [10, 34], [11, 52], [12, 61], [13, 55], [14, 78], [15, 92], [16, 88], [17, 70], [18, 43], [19, 31], [20, 15]], N = SEEN.length, FROM = 7.5, TO = 20.5;
  const MEAN = SEEN.reduce((s, p) => s + p[1], 0) / N;
  let trees = [], cut = 14.5; // each tree: { at, low, high, turn }
  const said = (x, list = trees) => list.reduce((s, t) => s + (x < t.at ? t.low : t.high), MEAN);
  const left = (list = trees) => SEEN.map(([x, y]) => [x, y - said(x, list)]);
  const off = (list = trees) => left(list).reduce((s, p) => s + Math.abs(p[1]), 0) / N;
  const squares = (list) => left(list).reduce((s, p) => s + p[1] ** 2, 0);
  const mean = (list) => list.reduce((s, p) => s + p[1], 0) / list.length;
  /** The tree with its question at a place: on each side the mean of what is left there. */
  function tree(at = cut, list = trees) { const rest = left(list); return { at, low: mean(rest.filter((p) => p[0] < at)), high: mean(rest.filter((p) => p[0] > at)) }; }
  const places = SEEN.slice(1).map((p) => p[0] - 0.5);
  const best = (list = trees) => places.map((at) => tree(at, list)).reduce((a, b) => (squares([...list, b]) < squares([...list, a]) - 1e-9 ? b : a));

  const svg = stage.svg(360, 326, 'Above, visitors hour by hour and the stairs that the trees say together. Below, what is left over, and a cut with two levels');
  const p = stage.plot({ svg, x: [FROM, TO], y: [0, 100], box: [34, 10, 350, 158], xStep: 30, yStep: 50 }), q = stage.plot({ svg, x: [FROM, TO], y: [-50, 50], box: [34, 186, 350, 296], xStep: 30, yStep: 50 });
  for (const v of [8, 11, 14, 17, 20]) svg.add('text', { x: p.X(v), y: 174, class: 'middle' }, v);
  svg.add('text', { x: 41, y: 20 }, 'visitors');
  svg.add('text', { x: 192, y: 325, class: 'middle' }, 'hour of the day');
  const stairs = (g, f) => places.reduce((d, at) => `${d}H${round(g.X(at), 1)}V${round(limit(g.Y(f(at + 0.5)), -20, 400), 1)}`, `M${g.X(FROM)} ${round(g.Y(f(8)), 1)}`) + `H${g.X(TO)}`;
  const after = p.inside.add('path', { class: 'b dashed bold' }), now = p.inside.add('path', { class: 'e heavy' });
  for (const [x, y] of SEEN) svg.add('circle', { cx: p.X(x), cy: p.Y(y), r: 5, class: 'a dot' });
  const level = q.inside.add('path', { class: 'b heavy' }), sticks = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' }), line = svg.add('path', { class: 'b bold' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  svg.add('text', { x: 348, y: 197, class: 'end' }, 'left over'); // over the line of the cut
  stage.drawn(() => {
    const t = tree();
    svg.set(now, { d: stairs(p, said) });
    svg.set(after, { d: stairs(p, (x) => said(x, [...trees, t])) });
    svg.set(sticks, { d: left().map(([x, y]) => `M${round(q.X(x), 1)} ${q.Y(0)}V${round(q.Y(y), 1)}`).join('') });
    svg.set(level, { d: `M${q.X(FROM)} ${round(q.Y(t.low), 1)}H${q.X(cut)}M${q.X(cut)} ${round(q.Y(t.high), 1)}H${q.X(TO)}` });
    svg.set(line, { d: `M${q.X(cut)} 186V296` });
    for (const e of [halo, grip]) svg.set(e, { cx: q.X(cut), cy: 296 });
  });
  stage.numbers(() => `[e:${trees.length} tree${trees.length === 1 ? '' : 's'}]: off by ${say(off(), 1)} on average | with [b:this one] too: ${say(off([...trees, tree()]), 1)}`);
  const put = (v) => { cut = limit(Math.round(v - 0.5) + 0.5, 8.5, 19.5); };
  stage.handle({ at: () => [q.X(cut), 296], way: 'sideways', to: (x) => put(q.xAt(x)), axes: [{ label: 'Where the next tree asks', min: 8.5, max: 19.5, step: 1, get: () => cut, set: put, say: (v) => `before or after ${say(v, 1)}` }] });
  const add = (t) => { if (trees.length < 300) trees = [...trees, t]; }, auto = (n) => { for (let i = 0; i < n; i++) { const t = best(); cut = t.at; add(t); } };
  /** Whether what is left over changes its sign at the cut. */
  const turns = () => { const rest = left(), i = rest.findIndex((p) => p[0] > cut); return rest[i - 1][1] * rest[i][1] < 0; };
  const own = () => add({ ...tree(), turn: turns() });
  stage.buttons([['Add this tree', own], ['Start again', () => { trees = []; }]]);
  stage.buttons([['Let the computer add 10', () => auto(10)]]);
  return {
    checks: { one: () => trees.some((t) => t.turn), four: () => trees.length >= 2 && off() <= 12, all: () => off() < 0.95 },
    solve: {
      one: () => { trees = []; put(10.5); own(); stage.update(); },
      four: () => { while (off() > 12) auto(1); stage.update(); },
      all: () => { while (off() >= 0.95) auto(10); stage.update(); },
    },
    film: {
      one: async (film) => { await film.set(0, 10.5); await film.press('Add this tree', 1); },
      four: async (film) => { while (off() > 12) { await film.set(0, best().at); await film.press('Add this tree', 0.6); } },
      all: async (film) => { while (off() >= 0.95) await film.press('Let the computer add 10', 0.6); },
    },
  };
});
