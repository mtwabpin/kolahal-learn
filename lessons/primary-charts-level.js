// The mean: four towers of blocks. A finger takes the top block of a tower to another one, until all are equally high.
visual('primary-charts-level', (stage) => {
  const NAMES = ['Ana', 'Ben', 'Chi', 'Dev'], COLORS = ['a', 'b', 'c', 'd'], DAYS = [[7, 2, 5, 2], [7, 0, 3, 2]], BASE = 224, HIGH = 22, WIDE = 58, MOST = 9;
  let day = 0, towers, carried = null; // a block that a finger holds: { from, color, x, y }
  const fill = (d) => { day = d; carried = null; towers = DAYS[d].map((n, i) => Array(n).fill(COLORS[i])); }; // a block keeps the color of who found it
  fill(0);
  const X = (i) => 50 + i * 87, Y = (k) => BASE - k * HIGH; // the top of k blocks
  const svg = stage.svg(360, 254, 'Four towers of blocks, one for each child');
  const before = svg.group(), blocks = svg.group(), line = svg.add('path', { class: 'e heavy' }), counts = NAMES.map((name, i) => {
    svg.add('text', { x: X(i), y: BASE + 22, class: `${COLORS[i]} strong middle` }, name);
    return svg.add('text', { class: 'middle', style: 'font-size:17px;font-weight:600;fill:var(--text)' });
  });
  svg.add('path', { d: `M8 ${BASE}H352`, class: 'axis bold' });
  const near = (x) => limit(Math.round((x - X(0)) / 87), 0, 3);
  const give = (from, to) => { if (from !== to && towers[from].length && towers[to].length < MOST) towers[to].push(towers[from].pop()); };
  const level = () => !carried && towers.every((t) => t.length === towers[0].length);
  /** A block that was let go falls on the nearest tower. */
  function drop() {
    if (!carried || stage.held) return;
    const { from, x } = carried;
    carried = null;
    give(from, near(x));
  }
  function block(x, y, color) {
    blocks.add('rect', { x: x - WIDE / 2, y, width: WIDE, height: HIGH, rx: 4, style: 'fill:var(--card);stroke:none' });
    blocks.add('rect', { x: x - WIDE / 2, y: y + 1, width: WIDE, height: HIGH - 2, rx: 4, class: `${color} area` });
  }
  stage.drawn(() => {
    drop();
    before.clear();
    blocks.clear();
    towers.forEach((t, i) => {
      const was = DAYS[day][i];
      if (was) before.add('rect', { x: X(i) - WIDE / 2 - 4, y: Y(was) - 3, width: WIDE + 8, height: was * HIGH + 3, rx: 6, class: 'f dashed' });
      const left = carried?.from === i ? t.length - 1 : t.length;
      t.slice(0, left).forEach((color, k) => block(X(i), Y(k + 1), color));
      if (carried && near(carried.x) === i && left < MOST) blocks.add('rect', { x: X(i) - WIDE / 2, y: Y(left + 1) + 1, width: WIDE, height: HIGH - 2, rx: 4, class: 'e dashed bold' });
      if (left && !carried) for (const y of [-3, 3]) blocks.add('path', { d: `M${X(i) - 9} ${Y(left) + HIGH / 2 + y}h18`, class: t[left - 1], style: 'stroke-width:2.5;stroke-linecap:round' });
      svg.set(counts[i], { x: X(i), y: Y(left) - 9 }, left);
    });
    svg.show(line, level());
    svg.set(line, { d: `M8 ${Y(towers[0].length)}H352` });
    if (carried) block(carried.x, carried.y - HIGH / 2, towers[carried.from].at(-1));
  });
  const all = () => towers.reduce((n, t) => n + t.length, 0);
  stage.numbers(() => `${towers.map((t) => t.length).join(' + ')} = **${all()} shells**`);
  const top = (i) => [X(i), Y(towers[i].length) + HIGH / 2];
  const handles = NAMES.map((name, i) => stage.handle({
    at: () => (carried?.from === i ? [carried.x, carried.y] : top(i)),
    to: (x, y) => { if (towers[i].length) carried = { from: i, x: limit(x, 30, 330), y: limit(y, 12, BASE - 10) }; },
    axes: [{ label: `Top block of ${name}'s tower: give it to`, min: 1, max: 4, step: 1, get: () => i + 1, set: (v) => give(i, v - 1), say: (v) => NAMES[v - 1] }],
  }));
  stage.again.push(() => handles.forEach((h, i) => h.show(towers[i].length > 0)));
  stage.choice({ label: 'The day', options: ['Day 1', 'Day 2'], get: () => day, set: (i) => { if (i !== day) fill(i); } });
  /** What has to be given to make all level: [from, to] for each block. */
  function gifts() {
    const n = towers.map((t) => t.length), mean = all() / 4, out = [];
    for (;;) {
      const from = n.findIndex((v) => v > mean), to = n.findIndex((v) => v < mean);
      if (from < 0 || to < 0) return out;
      n[from]--; n[to]++;
      out.push([from, to]);
    }
  }
  const even = (d) => () => { if (day !== d) fill(d); for (const [a, b] of gifts()) give(a, b); stage.update(); };
  const show = async (film, [a, b]) => { await film.move(top(a), [X(b), Y(towers[b].length + 1) + HIGH / 2 - 6], 0.7); };
  const onDay = (d) => day === d && level();
  return {
    checks: { one: () => !day && !carried && towers[0].length < 7 && towers[1].length > 2, level: () => onDay(0), zero: () => onDay(1) },
    solve: { one: () => { fill(0); give(0, 1); stage.update(); }, level: even(0), zero: even(1) },
    film: {
      one: (film) => show(film, [0, 1]),
      level: async (film) => { for (const g of gifts()) await show(film, g); },
      zero: async (film) => { await film.press('Day 2'); for (const g of gifts()) await show(film, g); },
    },
  };
});
