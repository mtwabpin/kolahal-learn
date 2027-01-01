// Counts in a table as areas: two groups of people as two columns, filled as high as the share that came. The dashed line is where both would end if
// the group made no difference. What lies between is how many people are too many or too few: as many in one column as in the other. Invented.
visual('statistics-test-counts', (stage) => {
  const W = 360, H = 262, TOP = 32, TALL = 210, SIZE = [60, 40], LEFT = [18, 180], WIDE = [156, 104], NAMES = ['by message', 'by letter'];
  let came = [36, 18], times = 0;
  const factor = () => [1, 4][times], all = () => (came[0] + came[1]) / 100;
  /** What to expect in a cell: row total times column total through all. And how far the table is from it: the same number in all four cells. */
  const expected = (i) => SIZE[i] * all() * factor(), off = () => came[0] * factor() - expected(0);
  const chi = () => off() ** 2 * [0, 1].reduce((s, i) => s + 1 / expected(i) + 1 / (SIZE[i] * factor() - expected(i)), 0);
  /** The share of a bell curve left of z (Abramowitz and Stegun 7.1.26, good to 7 places). With one degree of freedom chi-square is z squared. */
  const below = (z) => { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; };
  const p = () => 2 * (1 - below(Math.sqrt(chi())));

  const svg = stage.svg(W, H, 'Two columns of people, each split into those who came and those who did not, and a dashed line at the share of all');
  const Y = (share) => TOP + TALL * (1 - share), mid = (i) => LEFT[i] + WIDE[i] / 2;
  const columns = SIZE.map((_, i) => {
    svg.add('rect', { x: LEFT[i], y: TOP, width: WIDE[i], height: TALL, rx: 3, class: 'f area', style: 'fill-opacity:.1' });
    const fill = svg.add('rect', { x: LEFT[i], width: WIDE[i], class: 'a area plain' }), strip = svg.add('rect', { x: LEFT[i], width: WIDE[i], class: 'plain' });
    const edge = svg.add('line', { x1: LEFT[i], x2: LEFT[i] + WIDE[i], class: 'a heavy' });
    return { fill, strip, edge, head: svg.add('text', { x: mid(i), y: 20, class: 'strong middle' }), yes: svg.add('text', { x: LEFT[i] + 8, y: TOP + TALL - 10, class: 'a strong' }), no: svg.add('text', { x: LEFT[i] + 8, y: TOP + 21, class: 'strong' }) };
  });
  const level = svg.add('line', { x1: LEFT[0] - 8, x2: LEFT[1] + WIDE[1] + 12, class: 'e bold dashed' }), word = svg.add('text', { x: LEFT[1] + WIDE[1] + 16, class: 'e strong' }), name = svg.add('text', { x: LEFT[1] + WIDE[1] + 16, class: 'e' }, 'of all');
  const grips = SIZE.map((_, i) => [14, 8].map((r, k) => svg.add('circle', { cx: mid(i), r, class: `a ${k ? 'grip' : 'halo'}` })));
  svg.add('text', { x: LEFT[0], y: H - 4 }, 'each strip:');
  const people = svg.add('text', { x: LEFT[0] + 70, y: H - 4, class: 'strong' });

  function draw() {
    const line = Y(all());
    columns.forEach((c, i) => {
      const y = Y(came[i] / SIZE[i]), n = came[i] * factor(), more = y < line;
      svg.set(c.head, {}, `${SIZE[i] * factor()} ${NAMES[i]}`);
      svg.set(c.yes, {}, `${n} came`);
      svg.set(c.no, {}, `${SIZE[i] * factor() - n} didn't`);
      svg.set(c.fill, { y, height: TOP + TALL - y });
      svg.set(c.strip, { y: Math.min(y, line), height: Math.abs(y - line), class: `${more ? 'd' : 'c'} area plain`, style: 'fill-opacity:.7' });
      svg.set(c.edge, { y1: y, y2: y });
      for (const e of grips[i]) svg.set(e, { cy: y });
    });
    svg.set(level, { y1: line, y2: line });
    svg.set(word, { y: line - 1 }, `${round(all() * 100)}%`);
    svg.set(name, { y: line + 14 });
    svg.set(people, {}, `${say(Math.abs(off()), 1)} people`);
  }
  stage.drawn(draw);
  stage.numbers(() => `$\\chi^2$ ${is(chi(), 2)} | $p$ ${p() < 0.001 ? '< 0.001' : is(p(), Math.abs(p() - 0.05) < 0.0005 ? 4 : 3)}`);
  SIZE.forEach((n, i) => {
    const set = (v) => { came = came.map((c, k) => (k === i ? limit(Math.round(v), n * 0.2, n * 0.8) : c)); };
    stage.handle({ at: () => [mid(i), Y(came[i] / n)], way: 'upright', to: (x, y) => set((TOP + TALL - y) / TALL * n), axes: [{ label: `How many of ${n} came, ${NAMES[i]}`, min: n * 0.2, max: n * 0.8, step: 1, get: () => came[i], set }] });
  });
  stage.choice({ label: 'How many people', options: ['100 people', '400 people'], get: () => times, set: (v) => { times = v; } });
  return {
    checks: { level: () => !stage.held && Math.abs(off()) / factor() <= 0.25, near: () => !stage.held && times === 0 && p() > 0.05 && p() <= 0.3, more: () => times === 1 && p() < 0.05 },
    solve: { level: () => { came = [33, 22]; stage.update(); }, near: () => { came = [36, 18]; times = 0; stage.update(); }, more: () => { times = 1; if (p() >= 0.05) came = [36, 18]; stage.update(); } },
  };
});
