// A square patch whose area becomes 4 times as large each day. Pull its corner to go to another day: half days and days before the start too.
visual('math-growing-patch', (stage) => {
  const LEFT = 28, LOW = 230, UNIT = 52, DAY = 76, ZERO = 142, BAR = 256, MIN = -1.5, MAX = 2;
  let day = 1;
  const area = (t) => 4 ** t, side = (t) => 2 ** t; // in m² and m
  const svg = stage.svg(360, 306, 'A square patch on a grid of tiles of one square meter, and a line of days');
  for (let i = 0; i <= 4; i++) {
    svg.add('line', { x1: LEFT + i * UNIT, x2: LEFT + i * UNIT, y1: LOW, y2: LOW - 4 * UNIT, class: 'grid' });
    svg.add('line', { x1: LEFT, x2: LEFT + 4 * UNIT, y1: LOW - i * UNIT, y2: LOW - i * UNIT, class: 'grid' });
  }
  const patch = svg.add('rect', { x: LEFT, class: 'd area bold' });
  // The patch as it is on each whole day.
  for (const t of [-1, 0, 1, 2]) svg.add('rect', { x: LEFT, y: LOW - side(t) * UNIT, width: side(t) * UNIT, height: side(t) * UNIT, class: 'f dashed' });
  const big = svg.add('text', { x: 302, y: 112, class: 'd strong middle', style: 'font-size:26px' });
  svg.add('text', { x: 302, y: 134, class: 'middle' }, 'square meters');
  const knob = [svg.add('circle', { r: 14, class: 'd halo' }), svg.add('circle', { r: 8, class: 'd grip' })];
  const at = (t) => ZERO + t * DAY, blocks = svg.group();
  svg.add('line', { x1: at(MIN), x2: at(MAX), y1: BAR + 24, y2: BAR + 24, class: 'axis' });
  const days = [-1, 0, 1, 2].map((t) => {
    svg.add('line', { x1: at(t), x2: at(t), y1: BAR + 20, y2: BAR + 28, class: 'axis' });
    return svg.add('text', { x: at(t), y: BAR + 43, class: 'middle' }, say(t));
  });
  svg.add('text', { x: 352, y: BAR + 43, class: 'end' }, 'day');

  const part = (t) => ({ '-1.5': '⅛', '-1': '¼', '-0.5': '½' }[t] ?? say(area(t)));
  stage.drawn(() => {
    const s = side(day) * UNIT;
    svg.set(patch, { y: LOW - s, width: s, height: s });
    for (const c of knob) svg.set(c, { cx: LEFT + s, cy: LOW - s });
    svg.set(big, {}, part(day));
    days.forEach((t, i) => svg.set(t, { class: `middle ${i - 1 === day ? 'strong' : ''}` }));
    blocks.clear();
    // One block for each day from 0, and a shorter one for half a day.
    const way = Math.sign(day), all = Math.abs(day);
    for (let from = 0; from < all; from++) {
      const long = Math.min(1, all - from), x = way > 0 ? at(from) : at(-from - long);
      blocks.add('rect', { x: x + 1.5, y: BAR - 4, width: long * DAY - 3, height: 24, rx: 5, class: `${way > 0 ? 'a' : 'b'} area` });
      blocks.add('text', { x: x + long * DAY / 2, y: BAR + 13, class: `${way > 0 ? 'a' : 'b'} strong middle` }, `${way > 0 ? '×' : '÷'} ${long === 1 ? 4 : 2}`);
    }
    if (!all) blocks.add('text', { x: at(0), y: BAR + 13, class: 'middle' }, 'no step');
  });
  stage.numbers(() => `day ${say(day)} | $4^{${day}} = ${day < 0 ? `\\frac{1}{${area(-day)}}` : area(day)}$`);
  const set = (v) => { day = limit(snap(v, 0.5), MIN, MAX); };
  stage.handle({
    at: () => [LEFT + side(day) * UNIT, LOW - side(day) * UNIT],
    to: (x, y) => set(Math.log2(Math.max(0.1, (x - LEFT + LOW - y) / 2 / UNIT))),
    axes: [{ label: 'Day', min: MIN, max: MAX, step: 0.5, get: () => day, set }],
  });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { before: () => day === -1, half: () => day === 0.5, eight: () => day === 1.5 },
    solve: { before: go(-1), half: go(0.5), eight: go(1.5) },
  };
});
