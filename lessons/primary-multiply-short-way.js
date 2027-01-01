// The short way to write it: the ones of all rows are stacked, and a full stack is pulled over to the tens. The small digit in the written sum counts these.
visual('primary-multiply-short-way', (stage) => {
  const B = 11, BAR = 16, TOP = 34, FOOT = TOP + 10 * B, TENS = 14, ONES = 184;
  let times = 3, number = 24;
  // How many full stacks were pulled over. In between, the next one is on its way.
  let moved = 0, was = false, from = 0;
  const svg = stage.svg(360, 192, 'Bars of ten on the left, stacks of single blocks beside them, and the written sum');
  const tens = () => times * Math.floor(number / 10), ones = () => times * (number % 10), full = () => Math.floor(ones() / 10);
  const over = () => Math.floor(moved + 1e-6), left = () => ones() - 10 * over();
  svg.add('rect', { x: TENS - 8, y: TOP - 8, width: 160, height: 10 * B + 16, rx: 12, class: 'grid' });
  svg.add('rect', { x: ONES - 10, y: TOP - 8, width: 80, height: 10 * B + 16, rx: 12, class: 'grid' });
  svg.add('text', { x: TENS + 72, y: 18, class: 'a strong middle' }, 'tens');
  svg.add('text', { x: ONES + 30, y: 18, class: 'b strong middle' }, 'ones');
  /** A bar or a stack of n blocks that stands on the ground. */
  const stack = () => { const g = svg.group(), face = g.add('rect', { rx: 2, width: BAR - 3 }), lines = g.add('path', { style: 'stroke:var(--card);stroke-width:1.5' }); return { g, face, lines }; };
  const put = (s, x, n, color) => {
    svg.show(s.g, n > 0);
    svg.set(s.g.root, { transform: `translate(${round(x, 1)} ${FOOT - n * B})` });
    svg.set(s.face, { height: n * B, class: `${color} area`, style: 'fill-opacity:.55' });
    svg.set(s.lines, { d: Array.from({ length: Math.max(n - 1, 0) }, (_, i) => `M1 ${(i + 1) * B}h${BAR - 5}`).join('') });
  };
  const bars = Array.from({ length: 9 }, stack), stacks = Array.from({ length: 4 }, stack);
  // Where a bar stands in the tens: those that came over are a little apart.
  const place = (i) => TENS + i * BAR + (i >= tens() ? 4 : 0);
  const big = (x, y, color = '') => svg.add('text', { x, y, class: `${color} strong middle`, style: 'font-size:26px' });
  const T = 308, O = 334, small = svg.add('text', { x: T, y: 36, class: 'a strong middle', style: 'font-size:16px' });
  const top = [big(T, 64), big(O, 64)], by = big(O, 96), sign = big(T - 22, 96), sum = [big(T, 138, 'a'), big(O, 138, 'b')];
  svg.set(sign, {}, '×');
  svg.add('path', { d: `M${T - 34} 107H${O + 14}`, class: 'axis bold' });
  const count = [svg.add('text', { x: TENS + 72, y: 176, class: 'a middle', style: 'font-size:15px' }), svg.add('text', { x: ONES + 30, y: 176, class: 'b middle', style: 'font-size:15px' })];
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  let hold;
  /** The stack that is pulled: its place now. */
  const pulled = () => { const p = moved - over(); return ONES + (place(tens() + over()) - ONES) * p; };
  const more = () => over() < full();
  stage.drawn(() => {
    if (was && !stage.held) moved = Math.round(moved);
    if (!stage.held) from = Math.floor(moved);
    was = stage.held;
    bars.forEach((b, i) => put(b, place(i), i < tens() + over() ? 10 : 0, i < tens() ? 'a' : 'e'));
    stacks.forEach((s, i) => { const n = limit(left() - 10 * i, 0, 10); put(s, i || !more() ? ONES + i * BAR : pulled(), n, n === 10 ? 'e' : 'b'); });
    svg.set(top[0], {}, Math.floor(number / 10));
    svg.set(top[1], {}, number % 10);
    svg.set(by, {}, times);
    svg.show(small, over() > 0);
    svg.set(small, {}, over());
    svg.set(sum[0], {}, more() ? '' : tens() + over());
    svg.set(sum[1], {}, more() ? '' : left());
    svg.set(count[0], {}, over() ? `${tens()} + ${over()} = ${tens() + over()}` : tens());
    svg.set(count[1], {}, left());
    svg.show(grip, more());
    svg.set(grip.root, { transform: `translate(${pulled() + BAR / 2 - 1.5} ${FOOT - 5 * B})` });
    hold?.show(more() || stage.held);
  });
  const setMoved = (v) => { moved = limit(v, 0, full()); };
  const home = () => [pulled() + BAR / 2 - 1.5, FOOT - 5 * B];
  hold = stage.handle({
    at: home, to: (x) => {
      // One stack for each pull: it is over once it is past the edge between the two boxes.
      const p = (ONES + BAR / 2 - 1.5 - x) / (ONES - place(tens() + from));
      setMoved(Math.min(from + (p > 0.6 ? 1 : Math.max(p, 0)), from + 1));
    }, way: 'sideways',
    axes: [{ label: 'Full stacks pulled over to the tens', min: 0, max: 3, step: 1, get: () => moved, set: setMoved, say: (v) => say(v, 0) }],
  });
  stage.numbers(() => `$${times} \\times \\b{${number % 10}} = \\b{${ones()}}$ | $${times} \\times \\a{${number - number % 10}} = \\a{${tens() * 10}}$${more() ? '' : ` | $${times} \\times ${number} = ${times * number}$`}`);
  stage.stepper({ label: 'Number', min: 11, max: 24, get: () => number, set: (v) => { number = v; moved = 0; } });
  stage.stepper({ label: 'Times', min: 2, max: 4, get: () => times, set: (v) => { times = v; moved = 0; } });
  const set = (...to) => () => { [times, number, moved] = to; stage.update(); };
  const carried = (t, n) => times === t && number === n && moved === full();
  const pull = async (film, n) => { film.stage.parts[0].axes[0].step = 'any'; for (let i = 1; i <= n; i++) { await film.set(0, i); await film.wait(0.3); } };
  return {
    checks: { first: () => carried(3, 24), more: () => carried(3, 18), none: () => ones() < 10 },
    solve: { first: set(3, 24, 1), more: set(3, 18, 2), none: set(3, 12, 0) },
    film: {
      first: (film) => pull(film, 1),
      more: async (film) => { await film.set(1, 18); await pull(film, 2); },
    },
  };
});
