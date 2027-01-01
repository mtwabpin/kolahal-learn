// A heap in a row: place i has its two below at 2i + 1 and 2i + 2. A finger pulls a bar to another height, and it changes places until the rule holds again.
visual('programming-balanced-heap', (stage) => {
  const W = 360, H = 304, N = 7, BASE = 208, WIDE = 50, INK = 'stroke:none;fill:var(--text)', START = [12, 30, 21, 55, 42, 70, 35];
  const X = (i) => 30 + i * WIDE, Y = (v) => BASE - v * 1.66;
  let row, taken, last, drag, slow = null; // last: { from, way: places it went through, value }. slow: the bars that are still on their way
  const begin = () => { row = START.map((v, id) => ({ v, id })); [taken, last, drag, slow] = [[], null, null, null]; };
  begin();
  const swap = (i, k) => { [row[i], row[k]] = [row[k], row[i]]; };
  /** Lets the bar at [i] go up or down until no one under another is smaller. Gives the places it was at. */
  function settle(i) {
    const way = [i];
    for (let up = (i - 1) >> 1; i > 0 && row[i].v < row[up].v; up = (i - 1) >> 1) { swap(i, up); way.push(i = up); }
    for (;;) {
      let small = i;
      for (const k of [2 * i + 1, 2 * i + 2]) if (k < row.length && row[k].v < row[small].v) small = k;
      if (small === i) return way;
      swap(i, small);
      way.push(i = small);
    }
  }
  /** Notes where each bar is, so that it can be seen going to its new place. */
  const from = () => { slow = stage.calm ? null : { t: 0, x: Object.fromEntries(row.map((b, i) => [b.id, X(i)])) }; if (slow) run.go(); };
  function drop(i) { from(); last = { from: i, way: settle(i), value: row[i].v }; last.value = row[last.way.at(-1)].v; }
  function take() {
    if (!row.length) return;
    taken.push(row[0].v);
    from();
    const end = row.pop();
    if (!row.length) { last = null; return; }
    row[0] = end;
    last = { from: 0, way: settle(0), value: end.v, took: true };
  }
  const svg = stage.svg(W, H, 'Seven bars in a row, with bows from each to the two below it in the heap');
  const g = svg.group();
  const draw = () => {
    if (drag && !stage.held) { const i = drag.i; drag = null; drop(i); }
    g.clear();
    const p = slow ? 1 - (1 - Math.min(slow.t / 0.6, 1)) ** 3 : 1, on = new Set((last?.way ?? []).slice(1).map((k, i) => Math.max(k, last.way[i])));
    for (let k = 1; k < N; k++) {
      const a = (k - 1) >> 1, [x1, x2] = [X(a), X(k)], deep = 236 + (x2 - x1) * 0.42, there = k < row.length;
      g.add('path', { d: `M${x1} 230C${x1} ${deep} ${x2} ${deep} ${x2} 230`, class: !there ? 'grid' : on.has(k) ? 'b heavy' : 'e' });
    }
    g.add('line', { x1: 4, x2: W - 4, y1: BASE, y2: BASE, class: 'axis' });
    for (let i = 0; i < N; i++) g.add('text', { x: X(i), y: BASE + 17, class: 'middle' }, i);
    row.forEach((b, i) => {
      const x = (slow?.x[b.id] ?? X(i)) * (1 - p) + X(i) * p, y = Y(b.v), c = drag?.i === i || (!drag && last?.way.at(-1) === i && last.way.length > 1) ? 'b' : i ? 'a' : 'd';
      g.add('rect', { x: x - 17, y, width: 34, height: BASE - y, rx: 4, class: `${c} area` });
      g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
      g.add('text', { x, y: y - 13, class: 'strong middle', style: INK }, b.v);
    });
    g.add('text', { x: 4, y: 14 }, taken.length ? `Taken: ${taken.join(', ')}` : 'The rule holds along each bow: the left end isn\'t larger');
  };
  const run = stage.motion((s) => { if (!slow) { run.rest(); return; } slow.t += s; if (slow.t > 0.6) { slow = null; run.rest(); } draw(); }, { go: false });
  stage.drawn(draw);
  const grips = Array.from({ length: N }, (_, i) => {
    const pull = (v) => { if (row[i]) { slow = null; row[i].v = limit(Math.round(v), 1, 99); last = null; drag = { i }; } };
    const grip = stage.handle({
      at: () => [X(i), row[i] ? Y(row[i].v) : BASE], way: 'upright', to: (_, y) => pull((BASE - y) / 1.66),
      axes: [{ label: `Value at place ${i}`, min: 1, max: 99, step: 1, get: () => row[i]?.v ?? 1, set: pull }],
    });
    // As wide as its column, so that two bars side by side don't share a touch.
    Object.assign(stage.parts.at(-1).box.style, { width: `${WIDE / W * 100}%`, height: '72px', margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
    return grip;
  });
  const show = () => grips.forEach((grip, i) => grip.show(i < row.length));
  stage.again.push(show);
  const words = () => {
    if (drag) return `Place ${drag.i}: **${row[drag.i].v}**`;
    if (!last) return row.length ? 'None is larger than the two below it' : 'The heap is empty';
    const n = last.way.length - 1;
    return `[b:${last.value}]: ${last.took ? 'from the end to the front, ' : ''}${n} ${n === 1 ? 'swap' : 'swaps'}`;
  };
  stage.numbers(words);
  stage.buttons([['Take the smallest', take], ['Start again', begin]]);
  const to = (i, v) => () => { begin(); row[i].v = v; last = { from: i, way: settle(i), value: v }; stage.update(); };
  return {
    checks: {
      up: () => !stage.held && !!last && !last.took && last.from >= 3 && last.way.at(-1) === 0,
      down: () => !stage.held && !!last && !last.took && last.from === 0 && last.way.at(-1) >= 3,
      take: () => taken.length >= 4,
    },
    solve: { up: to(6, 5), down: to(0, 90), take: () => { begin(); for (let i = 0; i < 4; i++) take(); stage.update(); } },
    film: {
      up: (film) => film.move([X(6), Y(row[6].v)], [X(6), Y(5)], 1.2),
      down: (film) => film.move([X(0), Y(row[0].v)], [X(0), Y(90)], 1.4),
      take: async (film) => { for (let i = 0; i < 4; i++) await film.press('Take the smallest', 0.8); },
    },
  };
});
