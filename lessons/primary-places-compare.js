// Which of two long numbers is larger: four columns are pulled up and down, one for each digit, beside the marks of another number.
// The first place from the left in which they differ decides, and the places behind it turn pale.
visual('primary-places-compare', (stage) => {
  const OTHER = [3, 2, 6, 8], NAMES = ['thousands', 'hundreds', 'tens', 'ones'], MIDDLE = [86, 163, 240, 317], BASE = 184, STEP = 15;
  let mine = [3, 1, 0, 0];
  const number = (list) => Number(list.join('')), decides = () => mine.findIndex((d, i) => d !== OTHER[i]), Y = (d) => BASE - d * STEP;

  const svg = stage.svg(360, 268, 'Four columns for the digits of your number, each with a mark at the digit of the other number');
  const light = svg.add('rect', { y: 2, width: 74, height: 262, rx: 14, class: 'e area plain', style: 'fill-opacity:.17' });
  const columns = NAMES.map((name, i) => {
    const g = svg.group(), x = MIDDLE[i];
    g.add('text', { x, y: 20, class: 'middle' }, name);
    g.add('line', { x1: x - 26, x2: x + 26, y1: BASE, y2: BASE, class: 'axis' });
    const bar = g.add('rect', { x: x - 17, width: 34, rx: 4, class: 'a area bold' });
    g.add('line', { x1: x - 29, x2: x + 29, y1: Y(OTHER[i]), y2: Y(OTHER[i]), class: 'c heavy' });
    g.add('circle', { cx: x, r: 15, class: 'a halo' });
    const grip = g.add('circle', { cx: x, r: 9, class: 'a grip' }), halo = g.root.querySelector('.halo');
    const big = 'font-size:27px;font-weight:600;stroke:none';
    const digit = g.add('text', { x, y: 222, class: 'a middle', style: big });
    g.add('text', { x, y: 254, class: 'c middle', style: big }, String(OTHER[i]));
    return { g, bar, grip, halo, digit };
  });
  svg.add('text', { x: 4, y: 218, class: 'a strong' }, 'yours');
  svg.add('text', { x: 4, y: 250, class: 'c strong' }, 'other');
  stage.drawn(() => {
    const first = decides();
    svg.show(light, first >= 0);
    if (first >= 0) svg.set(light, { x: MIDDLE[first] - 37 });
    columns.forEach(({ g, bar, grip, halo, digit }, i) => {
      svg.set(bar, { y: Y(mine[i]), height: BASE - Y(mine[i]) });
      for (const c of [grip, halo]) svg.set(c, { cy: Y(mine[i]) });
      svg.set(digit, {}, String(mine[i]));
      g.root.setAttribute('opacity', first >= 0 && i > first ? 0.5 : 1);
    });
  });
  stage.numbers(() => {
    const first = decides(), sign = first < 0 ? '=' : mine[first] > OTHER[first] ? '>' : '<';
    return `[a:${number(mine)}] ${sign} [c:${number(OTHER)}] | ${first < 0 ? 'All places are the same.' : `The ${NAMES[first]} decide.`}`;
  });
  NAMES.forEach((name, i) => stage.handle({
    at: () => [MIDDLE[i], Y(mine[i])], way: 'upright', to: (_, y) => { mine[i] = limit(Math.round((BASE - y) / STEP), 0, 9); },
    axes: [{ label: `Your ${name}`, min: 0, max: 9, step: 1, get: () => mine[i], set: (v) => { mine[i] = Math.round(v); } }],
  }));
  const set = (list) => () => { mine = [...list]; stage.update(); };
  return {
    checks: {
      nines: () => number(mine) === 3199,
      zeros: () => number(mine) === 3300,
      next: () => mine[0] === 3 && mine[1] === 2 && mine[2] > 6,
    },
    solve: { nines: set([3, 1, 9, 9]), zeros: set([3, 3, 0, 0]), next: set([3, 2, 8, 0]) },
  };
});
