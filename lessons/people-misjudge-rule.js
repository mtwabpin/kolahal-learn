// A hidden rule for three numbers. 2, 4, 6 fits it. A finger sets three other numbers, a test says yes or no, and every guess that gave another answer is struck out.
visual('people-misjudge-rule', (stage) => {
  const MOST = 12, FLOOR = 212, UNIT = 15, X = [34, 92, 150], Y = (v) => FLOOR - v * UNIT;
  const RULES = [
    ['each 2 more', ([a, b, c]) => b - a === 2 && c - b === 2], ['all even', (t) => t.every((v) => v % 2 === 0)], ['equal steps', ([a, b, c]) => b - a === c - b],
    ['first + second = third', ([a, b, c]) => a + b === c], ['each larger', ([a, b, c]) => a < b && b < c], ['three different', (t) => new Set(t).size === 3],
  ], TRUE = 4, hidden = RULES[TRUE][1];
  let now = [2, 4, 6], tests = [[2, 4, 6]];
  const alive = (k) => tests.every((t) => RULES[k][1](t) === hidden(t)), left = () => RULES.filter((_, k) => alive(k)).length;
  const svg = stage.svg(360, 300, 'Three bars for three numbers, a list of six guesses at the rule, and the tests so far');
  svg.add('line', { x1: 8, x2: 176, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const bars = X.map((x) => svg.add('rect', { x: x - 15, width: 30, rx: 4, class: 'e area' })), words = X.map((x) => svg.add('text', { x, y: FLOOR + 20, class: 'e strong middle' }));
  const grips = X.map((cx) => [svg.add('circle', { cx, r: 14, class: 'e halo' }), svg.add('circle', { cx, r: 8, class: 'e grip' })]);
  svg.add('text', { x: 200, y: 20, class: 'strong' }, 'It could be');
  const list = RULES.map(([name], k) => ({ t: svg.add('text', { x: 200, y: 50 + k * 29 }, name), l: svg.add('path', { class: 'c bold' }) }));
  const log = Array.from({ length: 6 }, (_, i) => svg.add('text', { x: 14 + (i % 3) * 116, y: FLOOR + 54 + Math.floor(i / 3) * 24 }));
  stage.drawn(() => {
    now.forEach((v, i) => {
      svg.set(bars[i], { y: Y(v), height: v * UNIT });
      svg.set(words[i], {}, v);
      for (const e of grips[i]) svg.set(e, { cy: Y(v) });
    });
    list.forEach(({ t, l }, k) => {
      const on = alive(k), y = 50 + k * 29;
      svg.set(t, { class: on ? 'strong' : '' });
      svg.set(l, { d: on ? '' : `M196 ${y - 4}H${200 + Math.min(150, t.getComputedTextLength?.() || 100) + 4}` });
    });
    log.forEach((e, i) => { const t = tests.slice(-6)[i]; svg.show(e, !!t); if (t) svg.set(e, { class: hidden(t) ? 'd' : 'c' }, `${t.join(', ')}: ${hidden(t) ? 'yes' : 'no'}`); });
  });
  stage.numbers(() => `Guesses left: **${left()}** of ${RULES.length}`);
  const set = (i, v) => { now[i] = limit(Math.round(v), 1, MOST); };
  X.forEach((x, i) => stage.handle({ at: () => [x, Y(now[i])], way: 'upright', to: (_, y) => set(i, (FLOOR - y) / UNIT), axes: [{ label: `The ${['first', 'second', 'third'][i]} number`, min: 1, max: MOST, step: 1, get: () => now[i], set: (v) => set(i, v) }] }));
  const test = () => { tests.push([...now]); };
  stage.buttons([['Test these three', test], ['Start again', () => { now = [2, 4, 6]; tests = [[2, 4, 6]]; }]]);
  const go = (...all) => () => { for (const t of all) { now = [...t]; test(); } stage.update(); };
  const pull = async (film, t) => { for (let i = 0; i < 3; i++) if (now[i] !== t[i]) await film.set(i, t[i]); await film.press('Test these three', 0.8); };
  return {
    checks: { yes: () => tests.slice(1).some((t) => t[0] !== 2 && RULES[0][1](t)), other: () => !alive(0), only: () => left() === 1 },
    solve: { yes: go([6, 8, 10]), other: go([3, 4, 9]), only: go([3, 7, 9], [9, 6, 2]) },
    film: { yes: (film) => pull(film, [6, 8, 10]), other: (film) => pull(film, [3, 7, 9]), only: (film) => pull(film, [9, 6, 2]) },
  };
});
