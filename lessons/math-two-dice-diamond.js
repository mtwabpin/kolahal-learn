// All 36 rolls of two dice as a square that stands on its corner, so that the rolls with the same sum are above each other.
// Below, each of those columns once more as a pile. A finger picks a roll.
visual('math-two-dice-diamond', (stage) => {
  const X = 180, Y = 100, WIDE = 27, HIGH = 14.5, BASE = 296, CELL = 14;
  const all = [];
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) all.push([i, j]);
  const ways = (sum) => all.filter(([i, j]) => i + j === sum).length;
  let first = 2, second = 1;
  const sum = () => first + second;
  /** The middle of a roll's place: the sum goes to the right, and what the second die has more goes down. */
  const place = (i, j) => [X + (i + j - 7) * WIDE, Y + (j - i) * HIGH];

  const svg = stage.svg(360, 318, 'The 36 rolls of two dice, those with the same sum above each other, and a pile for each sum from 2 to 12');
  const cells = svg.group(), labels = svg.group(), over = svg.group();
  const rolls = all.map(([i, j]) => {
    const [x, y] = place(i, j), w = WIDE - 1.5, h = HIGH - 0.8;
    return [i + j, cells.add('path', { d: `M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}L${x} ${y + h}Z` })];
  });
  for (let k = 1; k <= 6; k++) {
    const [x, y] = place(k, 0.1), [u, v] = place(6.9, k);
    labels.add('text', { x: x - 5, y: y - 1, class: 'a middle' }, k);
    labels.add('text', { x: u + 5, y: v - 1, class: 'b middle' }, k);
  }
  const piles = [], names = [];
  for (let s = 2; s <= 12; s++) {
    const x = X + (s - 7) * WIDE;
    for (let k = 0; k < ways(s); k++) piles.push([s, cells.add('rect', { x: x - WIDE / 2 + 1.5, y: BASE - (k + 1) * CELL, width: WIDE - 3, height: CELL - 2, rx: 3 })]);
    names.push([s, labels.add('text', { x, y: BASE + 16 }, s)]);
  }
  /** A die with its dots. */
  const die = (x, color) => {
    const g = svg.group();
    g.add('rect', { x, y: 6, width: 44, height: 44, rx: 10, class: `${color} area` });
    const dots = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]].map(([c, r]) => g.add('circle', { cx: x + 11 + c * 11, cy: 17 + r * 11, r: 4, class: `${color} solid plain` }));
    const on = ['', '4', '08', '048', '0268', '02468', '035268'];
    return (n) => dots.forEach((d, i) => svg.show(d, on[n].includes(i)));
  };
  const dice = [die(8, 'a'), die(308, 'b')];
  over.add('circle', { r: 14, class: 'e halo' });
  over.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    for (const [s, e] of [...rolls, ...piles]) svg.set(e, { class: `${s === sum() ? 'd' : 'f'} area`, style: s === sum() ? 'fill-opacity:.65' : 'fill-opacity:.16;stroke-opacity:.45' });
    for (const [s, e] of names) svg.set(e, { class: s === sum() ? 'd strong middle' : 'middle' });
    dice[0](first);
    dice[1](second);
    svg.set(over.root, { transform: `translate(${place(first, second).join(' ')})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${first}] + [b:${second}] = [d:${sum()}] | [d:${ways(sum())} of 36] rolls`);
  const set = (i, j) => { [first, second] = [limit(Math.round(i), 1, 6), limit(Math.round(j), 1, 6)]; };
  stage.handle({
    at: () => place(first, second),
    to: (x, y) => { const s = (x - X) / WIDE + 7, d = (y - Y) / HIGH; set((s - d) / 2, (s + d) / 2); },
    axes: [
      { label: 'First die', min: 1, max: 6, step: 1, get: () => first, set: (v) => set(v, second) },
      { label: 'Second die', min: 1, max: 6, step: 1, get: () => second, set: (v) => set(first, v) },
    ],
  });
  // A finger passes over many rolls on its way: only the one where it lets go counts.
  const at = (s) => () => !stage.held && sum() === s, go = (i, j) => () => { set(i, j); stage.update(); };
  return { checks: { ten: at(10), most: at(7), nine: at(9) }, solve: { ten: go(5, 5), most: go(4, 3), nine: go(5, 4) } };
});
