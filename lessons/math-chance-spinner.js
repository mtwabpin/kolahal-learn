// A spinner with three parts whose borders a finger pulls, and below it the share of each part in all spins so far:
// wild at first, then ever closer to the chance, which is the part's share of the wheel.
visual('math-chance-spinner', (stage) => {
  const PARTS = ['a', 'b', 'c'], MOST = 10000, X = 104, Y = 98, R = 80;
  let borders = [0.2, 0.7], counts, total, past, last, left = 0, rate = 0, turning = null;
  const chances = () => [borders[0], borders[1] - borders[0], 1 - borders[1]];
  /** Where on the wheel a spin ends, from 0 to 1, and which part is there. */
  const partAt = (v) => (v < borders[0] ? 0 : v < borders[1] ? 1 : 2);
  function begin() { [counts, total, past, last, left, turning] = [[0, 0, 0], 0, [], 0.45, 0, null]; }
  function count(v) {
    last = v;
    counts[partAt(v)]++;
    total++;
    // The axis below is by powers of ten, so later spins need fewer points.
    if (total <= 60 || total % Math.ceil(total / 60) === 0) past.push([Math.log10(total), counts.map((c) => c / total)]);
  }
  begin();

  const svg = stage.svg(360, 328, 'A spinner with the parts A, B and C, and the share of each in all spins so far');
  const wheel = svg.group(), needle = svg.group(), side = svg.group();
  needle.add('path', { d: `M0 -58L7 6A7 7 0 0 1 -7 6Z`, style: 'fill:var(--text);stroke:var(--card);stroke-width:2' });
  side.add('text', { x: 262, y: 44, class: 'end' }, 'Chance');
  side.add('text', { x: 338, y: 44, class: 'end' }, 'So far');
  const rows = PARTS.map((c, i) => {
    const y = 74 + i * 28;
    side.add('text', { x: 206, y, class: `${c} strong` }, 'ABC'[i]);
    return [side.add('text', { x: 262, y, class: 'strong end' }), side.add('text', { x: 338, y, class: 'strong end' })];
  });
  const plot = stage.plot({
    svg, x: [0, 4], y: [0, 1], box: [44, 204, 338, 302], xStep: 1, yStep: 0.5,
    xSay: (v) => say(10 ** v), ySay: (v) => `${say(v * 100)}%`,
  });
  svg.add('text', { x: 338, y: 197, class: 'end' }, 'spins');
  const levels = PARTS.map((c) => plot.inside.add('line', { x1: plot.left, x2: plot.right, class: `${c} dashed` }));
  const lines = PARTS.map((c) => plot.points([], `${c} bold`));
  const rim = (v, r = R) => [X + r * Math.sin(v * TAU), Y - r * Math.cos(v * TAU)];

  function draw() {
    wheel.clear();
    const ends = [0, ...borders, 1];
    PARTS.forEach((c, i) => {
      const [from, to] = [ends[i], ends[i + 1]], p = rim(from), q = rim(to), m = rim((from + to) / 2, 62);
      wheel.add('path', { d: `M${X} ${Y}L${p.join(' ')}A${R} ${R} 0 ${to - from > 0.5 ? 1 : 0} 1 ${q.join(' ')}Z`, class: `${c} area` });
      wheel.add('text', { x: m[0], y: m[1] + 5, class: `${c} strong middle` }, 'ABC'[i]);
    });
    for (const v of borders) {
      const [cx, cy] = rim(v);
      wheel.add('circle', { cx, cy, r: 14, class: 'e halo' });
      wheel.add('circle', { cx, cy, r: 8, class: 'e grip' });
    }
    // A single spin turns twice before it stops.
    const at = turning ? last + (turning.to + 2 - last) * (1 - (1 - turning.done) ** 3) : last;
    svg.set(needle.root, { transform: `translate(${X} ${Y}) rotate(${at * 360 % 360})` });
    chances().forEach((p, i) => {
      svg.set(rows[i][0], {}, `${say(p * 100, 0)}%`);
      svg.set(rows[i][1], {}, total ? `${say(counts[i] / total * 100, total < 100 ? 0 : 1)}%` : '?');
      svg.set(levels[i], { y1: plot.Y(p), y2: plot.Y(p) });
      lines[i].redo(past.map(([n, shares]) => [n, shares[i]]));
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Spins **${total}** | [a:A] ${counts[0]} | [b:B] ${counts[1]} | [c:C] ${counts[2]}`);
  const motion = stage.motion((s) => {
    if (turning) {
      turning.done = Math.min(1, turning.done + s / 0.9);
      if (turning.done === 1) { const { to } = turning; turning = null; count(to); }
    } else {
      for (let k = Math.min(left, Math.max(1, Math.round(rate * s))); k > 0; k--, left--) count(Math.random());
    }
    if (!turning && !left) motion.rest();
    stage.update();
  }, { go: false });
  /** The spins that are still going on are finished first. */
  function finish() {
    if (turning) { const { to } = turning; turning = null; count(to); }
    for (; left > 0; left--) count(Math.random());
  }
  function spin(n) {
    finish();
    if (total + n > MOST) begin();
    if (stage.calm) { for (let k = 0; k < n; k++) count(Math.random()); return; }
    if (n === 1) turning = { to: Math.random(), done: 0 }; else [left, rate] = [n, n / (n > 100 ? 2.5 : 1.2)];
    motion.go();
  }
  const pull = (i) => (v) => {
    v = i ? limit(snap(v, 0.05), borders[0] + 0.1, 0.9) : limit(snap(v, 0.05), 0.1, borders[1] - 0.1);
    // Another wheel: what was counted with the one before says nothing about it.
    if (Math.abs(v - borders[i]) > 1e-9) { borders[i] = round(v); begin(); }
  };
  for (const i of [0, 1]) {
    stage.handle({
      at: () => rim(borders[i]),
      to: (x, y) => {
        const v = (Math.atan2(x - X, Y - y) / TAU + 1) % 1;
        // Not over the top, where the wheel begins.
        if (Math.abs(v - borders[i]) < 0.5) pull(i)(v);
      },
      axes: [{ label: `Border between ${'AB'[i]} and ${'BC'[i]}`, min: 0.1, max: 0.9, step: 0.05, get: () => borders[i], set: pull(i), say: (v) => `${say(v * 100, 0)}%` }],
    });
  }
  stage.buttons([['Spin', () => spin(1)], ['10×', () => spin(10)], ['1000×', () => spin(1000)]]);
  const share = (i, p) => Math.abs(chances()[i] - p) < 0.001;
  const many = (n) => () => { finish(); while (total < n) count(Math.random()); stage.update(); };
  return {
    checks: { half: () => share(0, 0.5) && share(2, 0.2), ten: () => total >= 10, thousand: () => total >= 1000 && !left },
    solve: { half: () => { borders = [0.5, 0.8]; begin(); stage.update(); }, ten: many(10), thousand: many(1010) },
  };
});
