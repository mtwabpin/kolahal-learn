// Sorting a selection: six names and their points, tied by threads. What isn't selected stays where it is, and the threads cross.
visual('programming-sheet-sort', (stage) => {
  const W = 360, TOP = 24, ROW = 32, X = [28, 192, 356], FOOT = TOP + 7 * ROW, N = 6;
  const PEOPLE = [['Mina', 14], ['Tom', 23], ['Ada', 9], ['Ravi', 17], ['Lena', 30], ['Omar', 12]];
  // Who stands in which row of column A, and whose points are in which row of column B.
  let names = [0, 1, 2, 3, 4, 5], points = [...names], both = false, before = [], old = null, t = 1;
  const torn = () => names.filter((who, r) => points[r] !== who).length, down = (list) => list.every((who, i) => !i || PEOPLE[list[i - 1]][1] > PEOPLE[who][1]);
  const ordered = () => names.every((who, i) => !i || PEOPLE[names[i - 1]][0] < PEOPLE[who][0]);
  const motion = stage.motion((s) => { t = Math.min(1, t + s / 0.7); if (t === 1) motion.rest(); draw(); }, { go: false });
  /** Shows the way from one order to the other, unless animations are off. */
  const go = (change) => { old = [names, points]; change(); if (stage.calm) t = 1; else { t = 0; motion.go(); } };
  /** Sorts the rows of the selection by column 0 or 1. Without column A, its names stay. */
  function sort(by) {
    if (!by && !both) return;
    const was = [names, points];
    go(() => {
      if (!both) { points = [...points].sort((a, b) => PEOPLE[b][1] - PEOPLE[a][1]); return; }
      const rows = names.map((who, r) => [who, points[r]]).sort((a, b) => (by ? PEOPLE[b[1]][1] - PEOPLE[a[1]][1] : PEOPLE[a[0]][0] < PEOPLE[b[0]][0] ? -1 : 1));
      names = rows.map((r) => r[0]); points = rows.map((r) => r[1]);
    });
    // What changed nothing isn't a step to undo.
    if ([...names, ...points].join() !== was.flat().join()) before.push(was);
  }
  const undo = () => { if (before.length) { const last = before.pop(); go(() => { [names, points] = last; }); } };

  const svg = stage.svg(W, 278, 'A sheet with six names in column A and their points in column B, with a thread from each name to its points');
  const wash = svg.add('rect', { y: TOP + ROW, height: 6 * ROW, class: 'a area plain' });
  ['A', 'B'].forEach((n, i) => svg.add('text', { x: (X[i] + X[i + 1]) / 2, y: TOP - 8, class: 'f middle' }, n));
  for (let r = 1; r <= 7; r++) {
    svg.add('text', { x: 14, y: TOP + (r - 0.5) * ROW + 5, class: 'f middle' }, r);
    for (const i of [0, 1]) svg.add('rect', { x: X[i], y: TOP + (r - 1) * ROW, width: 164, height: ROW, class: 'grid' });
  }
  const head = (x, words, c) => svg.add('text', { x, y: TOP + ROW / 2 + 5, class: c, style: 'stroke:none;font-weight:600' }, words);
  head(38, 'name', ''); head(346, 'points', 'end');
  const people = PEOPLE.map(([n, p]) => ({
    thread: svg.add('path'), name: svg.add('text', { x: 38, style: 'fill:var(--text);stroke:none' }, n), points: svg.add('text', { x: 346, class: 'end', style: 'fill:var(--text);stroke:none;font-weight:600' }, p),
  }));
  const frame = svg.add('rect', { y: TOP + ROW, height: 6 * ROW, rx: 3, class: 'a bold', style: 'stroke-width:3' });
  const halo = svg.add('circle', { cy: FOOT + 12, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: FOOT + 12, r: 8, class: 'a grip' }), label = svg.add('text', { y: FOOT + 17, class: 'a' });
  const edge = () => (both ? X[0] : X[1]), middle = (r) => TOP + (r + 1.5) * ROW;
  function draw() {
    for (const e of [wash, frame]) svg.set(e, { x: edge(), width: X[2] - edge() });
    for (const e of [halo, grip]) svg.set(e, { cx: edge() });
    svg.set(label, { x: edge() + 22 }, both ? 'selected: A2:B7' : 'selected: B2:B7');
    const k = t * t * (3 - 2 * t), way = (now, then, who) => { const b = now.indexOf(who), a = then ? then.indexOf(who) : b; return middle(a + (b - a) * k); };
    people.forEach((e, who) => {
      const y1 = way(names, old?.[0], who), y2 = way(points, old?.[1], who), level = Math.abs(y1 - y2) < 1;
      svg.set(e.name, { y: y1 + 5 }); svg.set(e.points, { y: y2 + 5 });
      svg.set(e.thread, { d: `M84 ${y1}C170 ${y1} 220 ${y2} 314 ${y2}`, class: level ? 'd bold' : 'c bold' });
    });
  }
  stage.drawn(draw);
  const pull = (v) => { both = v > 0.5; };
  stage.handle({ at: () => [edge(), FOOT + 12], way: 'sideways', to: (x) => pull(x < 110 ? 1 : 0), axes: [{ label: 'Columns in the selection', min: 0, max: 1, step: 1, get: () => Number(both), set: pull, say: (v) => (v ? 'A and B' : 'only B') }] });
  stage.numbers(() => (torn() ? `[c:${torn()} names] stand beside points that aren't theirs` : '[d:Each name] stands beside its own points'));
  stage.buttons([['Sort by points', () => sort(1)], ['Undo', undo]]);
  const only = stage.buttons([['Sort by name', () => sort(0)]]);
  // Column A can only give the order when it is selected.
  const show = () => only.show(both);
  stage.again.push(show);
  show();
  const start = () => { names = [0, 1, 2, 3, 4, 5]; points = [...names]; before = []; old = null; t = 1; };
  return {
    checks: { tear: () => !both && torn() > 0 && down(points), name: () => both && torn() > 0 && ordered(), whole: () => !torn() && down(points) },
    solve: {
      tear: () => { start(); both = false; sort(1); stage.update(); },
      name: () => { start(); both = false; sort(1); both = true; sort(0); stage.update(); },
      whole: () => { start(); both = true; sort(1); stage.update(); },
    },
    film: {
      tear: async (film) => { await film.press('Sort by points', 1); },
      name: async (film) => { await film.set(0, 1); await film.press('Sort by name', 1); },
      whole: async (film) => { await film.press('Undo', 0.8); await film.press('Undo', 0.8); await film.set(0, 1); await film.press('Sort by points', 1); },
    },
  };
});
