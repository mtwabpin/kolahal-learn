// How much more: two towers of blocks, each pulled by its top. The gap between them is counted, and said in both ways:
// one has more, the other has fewer, and it is the same number.
visual('primary-bars-how-much-more', (stage) => {
  const MOST = 13, BLOCK = 16, WIDE = 66, FLOOR = 234, AT = [90, 222], NAMES = ['Kofi', 'Mei'], COLORS = ['a', 'b'];
  const has = [8, 5];
  const gap = () => Math.abs(has[0] - has[1]), Y = (n) => FLOOR - n * BLOCK;

  const svg = stage.svg(360, 272, 'Two towers of blocks side by side');
  const shapes = svg.group(), grips = svg.group();
  function draw() {
    shapes.clear();
    grips.clear();
    shapes.add('line', { x1: 24, x2: 336, y1: FLOOR + 1, y2: FLOOR + 1, class: 'axis' });
    const low = has[0] < has[1] ? 0 : 1, high = 1 - low;
    AT.forEach((x, i) => {
      for (let k = 0; k < has[i]; k++) shapes.add('rect', { x: x - WIDE / 2, y: Y(k + 1) + 1, width: WIDE, height: BLOCK - 2, rx: 4, class: `${COLORS[i]} area` });
      shapes.add('text', { x, y: FLOOR + 31, class: `${COLORS[i]} strong middle` }, `${NAMES[i]}: ${has[i]}`);
    });
    if (gap()) {
      // What the lower tower lacks.
      const x = AT[low], t = Y(has[high]);
      shapes.add('rect', { x: x - WIDE / 2, y: t + 1, width: WIDE, height: gap() * BLOCK - 2, rx: 4, class: 'c dashed bold' });
      shapes.add('line', { x1: AT[high] + (low ? 1 : -1) * (WIDE / 2 + 6), x2: x + (low ? -1 : 1) * (WIDE / 2 + 6), y1: t + 1, y2: t + 1, class: 'c dashed' });
      const side = 290, mid = (t + Y(has[low])) / 2;
      shapes.add('path', { d: `M${side - 6} ${t + 2}h6V${Y(has[low]) - 2}h-6`, class: 'c bold' });
      shapes.add('text', { x: side + 10, y: mid - 1, class: 'c', style: 'font-size:22px;font-weight:700' }, gap());
      shapes.add('text', { x: side + 10, y: mid + 15, class: 'c' }, 'the gap');
    }
    AT.forEach((x, i) => {
      grips.add('circle', { cx: x, cy: Y(has[i]), r: 14, class: `${COLORS[i]} halo` });
      grips.add('circle', { cx: x, cy: Y(has[i]), r: 8, class: `${COLORS[i]} grip` });
    });
  }
  stage.drawn(draw);
  AT.forEach((x, i) => {
    const pull = (n) => { has[i] = limit(Math.round(n), 0, MOST); };
    stage.handle({ at: () => [x, Y(has[i])], to: (_, y) => pull((FLOOR - y) / BLOCK), way: 'upright', axes: [{ label: `Blocks of ${NAMES[i]}`, min: 0, max: MOST, step: 1, get: () => has[i], set: pull }] });
  });
  stage.numbers(() => {
    if (!gap()) return 'Both have the same.';
    const [more, less] = has[0] > has[1] ? [0, 1] : [1, 0], who = (i) => `[${COLORS[i]}:${NAMES[i]}]`;
    return `${who(more)} has ${gap()} more than ${who(less)}. | ${who(less)} has ${gap()} fewer than ${who(more)}.`;
  });
  const both = (by) => () => { if (Math.min(...has) + by >= 0 && Math.max(...has) + by <= MOST) { has[0] += by; has[1] += by; } };
  stage.buttons([['Both 1 less', both(-1)], ['Both 1 more', both(1)]]);
  const set = (...to) => () => { [has[0], has[1]] = to; stage.update(); };
  return {
    checks: { more: () => has[0] === 8 && has[1] === 11 && !stage.held, fewer: () => has[0] === 12 && has[1] === 7 && !stage.held, same: () => has[0] === 5 && has[1] === 0 && !stage.held },
    solve: { more: set(8, 11), fewer: set(12, 7), same: set(5, 0) },
    film: { same: async (film) => { for (let i = 0; i < 7; i++) await film.press('Both 1 less', 0); } },
  };
});
