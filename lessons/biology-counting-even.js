// How even a mixture is: four columns of insects are pulled up and down. Below, a square whose two sides are divided as the mixture is. Each point of it is
// a pair of insects taken by chance. In the filled squares along the diagonal both are of one kind, in the rest they differ.
visual('biology-counting-even', (stage) => {
  const KINDS = [['bees', 'b'], ['bugs', 'd'], ['beetles', 'a'], ['butterflies', 'c']], MOST = 20, FLOOR = 112, UP = 5, X = (i) => 48 + 88 * i, SIDE = 164, SX = 98, SY = 160;
  let many = [12, 6, 2, 4];
  const all = () => many.reduce((s, v) => s + v, 0), same = () => many.reduce((s, v) => s + (v / all()) ** 2, 0), differ = () => 1 - same(), kinds = () => many.filter((v) => v > 0).length;
  const svg = stage.svg(360, 326, 'Four columns of insects, and a square that shows how often two taken by chance are of different kinds');
  svg.add('line', { x1: 14, x2: 346, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const bars = KINDS.map(([name, color], i) => {
    svg.add('text', { x: X(i), y: FLOOR + 24, class: `${color} middle` }, name);
    return { box: svg.add('path', { class: `${color}`, style: 'stroke-width:3.4' }), many: svg.add('text', { class: `${color} strong` }), halo: svg.add('circle', { cx: X(i), r: 14, class: `${color} halo` }), grip: svg.add('circle', { cx: X(i), r: 8, class: `${color} grip` }) };
  });
  const square = svg.group();
  svg.add('text', { x: SX - 8, y: SY + SIDE / 2 - 4, class: 'end' }, 'the first');
  svg.add('text', { x: SX - 8, y: SY + SIDE / 2 + 12, class: 'end' }, 'insect');
  svg.add('text', { x: SX + SIDE / 2, y: SY - 9, class: 'middle' }, 'the second insect');
  svg.add('rect', { x: 276, y: 206, width: 14, height: 14, rx: 2, style: 'fill:var(--muted);stroke:none' });
  svg.add('rect', { x: 276, y: 236, width: 14, height: 14, rx: 2, class: 'e area' });
  svg.add('text', { x: 296, y: 218 }, 'the same');
  svg.add('text', { x: 296, y: 248, class: 'e' }, 'different');
  function draw() {
    const n = all();
    bars.forEach(({ box, many: text, halo, grip }, i) => {
      const y = FLOOR - many[i] * UP;
      // A short line for each insect.
      svg.set(box, { d: Array.from({ length: many[i] }, (_, k) => `M${X(i) - 11} ${FLOOR - 2.8 - k * UP}h22`).join('') });
      for (const c of [halo, grip]) svg.set(c, { cy: y });
      svg.set(text, { x: X(i) + 19, y: limit(y + 5, 14, FLOOR - 4) }, many[i]);
    });
    square.clear();
    square.add('rect', { x: SX, y: SY, width: SIDE, height: SIDE, class: 'e area plain' });
    let at = 0;
    many.forEach((v, i) => {
      const w = v / n * SIDE;
      if (v) {
        square.add('path', { d: `M${SX + at} ${SY}V${SY + SIDE}M${SX} ${SY + at}H${SX + SIDE}`, style: 'stroke:var(--card);stroke-width:1.5' });
        square.add('rect', { x: SX + at, y: SY + at, width: w, height: w, class: `${KINDS[i][1]} solid plain` });
      }
      at += w;
    });
    square.add('rect', { x: SX, y: SY, width: SIDE, height: SIDE, class: 'e' });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${kinds()}** ${kinds() === 1 ? 'kind' : 'kinds'} | [e:different] ${is(differ())} | as varied as **${say(1 / same(), 1)}** even ones`);
  const set = (i, v) => { const was = many[i]; many[i] = limit(Math.round(v), 0, MOST); if (!all()) many[i] = Math.max(1, Math.min(was, 1)); };
  KINDS.forEach(([name], i) => stage.handle({ at: () => [X(i), FLOOR - many[i] * UP], to: (_, y) => set(i, (FLOOR - y) / UP), way: 'upright', axes: [{ label: `How many ${name}`, min: 0, max: MOST, step: 1, get: () => many[i], set: (v) => set(i, v), say: (v) => `${round(v, 0)}` }] }));
  const go = (list) => () => { many = list; stage.update(); };
  return {
    checks: {
      even: () => !stage.held && differ() >= 0.745,
      crowd: () => !stage.held && kinds() === 4 && differ() <= 0.25,
      two: () => !stage.held && kinds() === 4 && Math.abs(1 / same() - 2) < 0.1,
    },
    solve: { even: go([12, 12, 12, 12]), crowd: go([20, 1, 1, 1]), two: go([18, 6, 1, 2]) },
  };
});
