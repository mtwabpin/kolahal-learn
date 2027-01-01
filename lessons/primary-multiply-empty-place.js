// Where the empty place comes from: the second line of a written sum is pulled one place to the left, and the field shows how many rows it counts.
visual('primary-multiply-empty-place', (stage) => {
  const U = 7.6, X = 28, Y = 12, WIDE = 23, PITCH = 27, ONES = 334, LINE = [34, 64, 104, 138, 184];
  let times = 14;
  // 0: under the ones, 1: one place to the left. In between while it is pulled.
  let shift = 0, was = false;
  const svg = stage.svg(360, 204, 'A field of squares on the left, and a written multiplication on the right');
  const tens = () => Math.floor(times / 10), ones = () => times % 10, second = () => WIDE * tens();
  const rows = () => Math.round(tens() * (1 + 9 * limit(shift, 0, 1)));
  const upper = svg.add('rect', { x: X, y: Y, width: WIDE * U, class: 'b area plain', style: 'fill-opacity:.55' }), lower = svg.add('rect', { x: X, width: WIDE * U, class: 'a area plain', style: 'fill-opacity:.55' });
  const lines = svg.add('path', { style: 'stroke:var(--card);stroke-width:.7;stroke-linecap:butt' }), edge = svg.add('rect', { x: X, y: Y, width: WIDE * U, class: 'f dashed', rx: 2 });
  const left = [svg.add('text', { x: 14, class: 'b strong middle', style: 'font-size:17px' }), svg.add('text', { x: 14, class: 'a strong middle', style: 'font-size:17px' })];
  const digit = (i, place, color = '') => svg.add('text', { x: ONES - place * PITCH, y: LINE[i], class: `${color} strong middle`, style: 'font-size:25px' });
  /** Writes n into the texts of a line, the ones first. */
  const write = (texts, n) => texts.forEach((t, p) => svg.set(t, {}, n >= 10 ** p || p === 0 ? Math.floor(n / 10 ** p) % 10 : ''));
  write([digit(0, 0), digit(0, 1)], WIDE);
  const by = [digit(1, 0), digit(1, 1)];
  digit(1, 2.1).textContent = '×';
  svg.add('path', { d: `M${ONES - 2.6 * PITCH} 76H${ONES + 14}`, class: 'axis bold' });
  const first = [0, 1, 2].map((p) => digit(2, p, 'b')), gap = svg.add('rect', { x: ONES - 11, y: LINE[3] - 22, width: 22, height: 27, rx: 5, class: 'a dashed' });
  const zero = digit(3, 0, 'a'), pulled = svg.group(), own = [0, 1].map((p) => pulled.add('text', { x: ONES - p * PITCH, y: LINE[3], class: 'a strong middle', style: 'font-size:25px' }));
  svg.set(zero, {}, 0);
  svg.add('path', { d: `M${ONES - 2.6 * PITCH} 152H${ONES + 14}`, class: 'axis bold' });
  const sum = [0, 1, 2].map((p) => digit(4, p));
  const grip = pulled.group({ transform: `translate(${ONES - 2 * PITCH + 1} ${LINE[3] - 9})` });
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  const there = () => Math.round(shift), total = () => WIDE * ones() + second() * 10 ** there();
  stage.drawn(() => {
    if (was && !stage.held) shift = there();
    was = stage.held;
    const a = ones(), b = rows(), all = a + b;
    svg.set(upper, { height: a * U });
    svg.set(lower, { y: Y + a * U, height: b * U });
    let d = '';
    for (let i = 1; i < WIDE; i++) d += `M${round(X + i * U, 1)} ${Y}V${round(Y + all * U, 1)}`;
    for (let i = 1; i < all; i++) d += `M${X} ${round(Y + i * U, 1)}H${X + WIDE * U}`;
    svg.set(lines, { d });
    svg.set(edge, { height: times * U });
    svg.show(left[0], a > 0);
    svg.set(left[0], { y: Y + a * U / 2 + 6 - (a < 3 ? 2 : 0) }, a);
    svg.set(left[1], { y: Y + (a + b / 2) * U + 6 + (b < 3 && a ? 6 : 0) }, b);
    write(by, times);
    write(first, WIDE * a);
    write(own, second());
    svg.set(pulled.root, { transform: `translate(${-shift * PITCH} 0)` });
    svg.show(gap, shift > 0.3);
    svg.show(zero, shift > 0.95);
    write(sum, total());
  });
  const setShift = (v) => { shift = limit(v, 0, 1); };
  stage.handle({
    at: () => [ONES - (2 + shift) * PITCH + 1, LINE[3] - 9], to: (x) => setShift((ONES - 2 * PITCH + 1 - x) / PITCH), way: 'sideways',
    axes: [{ label: 'Places to the left', min: 0, max: 1, step: 1, get: () => shift, set: setShift, say: (v) => say(v, 0) }],
  });
  stage.numbers(() => { const b = tens() * 10 ** there(), n = ones() + b; return `[b:${ones()}] + [a:${b}] = ${n} ${n === 1 ? 'row' : 'rows'} of 23 | ${n === times ? `all ${times} rows` : `not yet ${times} rows`}`; });
  stage.stepper({ label: 'Rows of 23', min: 11, max: 24, get: () => times, set: (v) => { times = v; shift = 0; } });
  const set = (...to) => () => { [times, shift] = to; stage.update(); };
  const pull = async (film) => { film.stage.parts[0].axes[0].step = 'any'; await film.set(0, 1); await film.wait(0.5); };
  const filled = (n) => times === n && shift === 1;
  return {
    checks: { first: () => filled(14), other: () => filled(21), most: () => filled(24) },
    solve: { first: set(14, 1), other: set(21, 1), most: set(24, 1) },
    film: { first: pull, other: async (film) => { await film.set(1, 21); await pull(film); }, most: async (film) => { await film.set(1, 24); await pull(film); } },
  };
});
