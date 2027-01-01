// How many are in two or three sets together: each circle that is added counts the people in it once more, and each overlap that is
// taken away once less. The aim is that everyone is counted exactly once.
visual('math-count-once', (stage) => {
  const SCENES = [
    { circles: [[130, 122, 92], [230, 122, 92]], names: [[36, 28], [324, 28]], steps: ['A', 'B', 'AB'],
      parts: { A: [86, 122, 7], AB: [180, 122, 4], B: [274, 122, 6] } },
    { circles: [[136, 85, 82], [224, 85, 82], [180, 159, 82]], names: [[46, 20], [314, 20], [276, 226]], steps: ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'],
      parts: { A: [100, 65, 5], B: [260, 65, 4], C: [180, 205, 6], AB: [180, 51, 2], AC: [129, 136, 3], BC: [231, 136, 1], ABC: [180, 109, 2] } },
  ];
  let which = 0, on = [new Set(), new Set(['A', 'B', 'C'])]; // for three sets, the circles are added already
  const scene = () => SCENES[which], picked = () => on[which];
  /** +1 for a circle, −1 for an overlap of two, +1 for that of all three. */
  const sign = (step) => (step.length % 2 ? 1 : -1);
  /** A step counts those who are in all the sets it names. */
  const covers = (step, part) => [...step].every((s) => part.includes(s));
  const times = (part) => scene().steps.filter((s) => picked().has(s) && covers(s, part)).reduce((sum, s) => sum + sign(s), 0);
  const size = (step) => Object.entries(scene().parts).filter(([part]) => covers(step, part)).reduce((sum, [, [, , n]]) => sum + n, 0);
  const title = (step) => [...step].join('∩');
  const total = () => scene().steps.filter((s) => picked().has(s)).reduce((sum, s) => sum + sign(s) * size(s), 0);
  const right = () => Object.keys(scene().parts).every((p) => times(p) === 1);

  const svg = stage.svg(360, 243, 'Circles that overlap, with people in each part, and how many times each part is counted');
  const groups = SCENES.map((s) => {
    const g = svg.group(), discs = s.circles.map(([x, y, r], i) => [g.add('circle', { cx: x, cy: y, r, class: `${'abc'[i]} area plain` }), 'ABC'[i]]);
    s.circles.forEach(([x, y, r], i) => g.add('circle', { cx: x, cy: y, r, class: `${'abc'[i]} bold` }));
    s.names.forEach(([x, y], i) => g.add('text', { x, y, class: `${'abc'[i]} strong middle` }, 'ABC'[i]));
    const parts = Object.entries(s.parts).map(([part, [x, y, n]]) => {
      const dots = Array.from({ length: n }, (_, k) => {
        // Rows of at most three, in the middle of their part.
        const rows = Math.ceil(n / 3), row = Math.floor(k / 3), inRow = row === rows - 1 ? n - 3 * row : 3;
        return g.add('circle', { cx: x + (k % 3 - (inRow - 1) / 2) * 13, cy: y - 15 + (row - rows + 1) * 13, r: 4.5 });
      });
      return { part, dots, word: g.add('text', { x, y: y + 10, class: 'strong middle' }) };
    });
    return { g, discs, parts };
  });
  stage.drawn(() => {
    groups.forEach(({ g }, i) => svg.show(g, i === which));
    const { discs, parts } = groups[which];
    for (const [disc, name] of discs) svg.set(disc, { style: `fill-opacity:${picked().has(name) ? 0.28 : 0.05}` });
    for (const { part, dots, word } of parts) {
      const n = times(part), color = n === 1 ? 'd' : n === 0 ? 'f' : 'c';
      for (const dot of dots) svg.set(dot, { class: n === 0 ? 'f' : `${color} solid`, style: n === 0 ? 'fill:var(--card)' : null });
      svg.set(word, { class: `${color} strong middle` }, `${say(n)}×`);
    }
  });
  stage.numbers(() => {
    const list = scene().steps.filter((s) => picked().has(s)), all = Object.values(scene().parts).reduce((sum, [, , n]) => sum + n, 0);
    const sum = list.map((s, i) => `${sign(s) < 0 ? '− ' : i ? '+ ' : ''}${size(s)}`).join(' ');
    return `People: ${all} | Counted: ${list.length > 1 ? `${sum} = ` : ''}**${say(total())}**`;
  });
  stage.choice({ label: 'How many sets', options: ['Two sets', 'Three sets'], get: () => which, set: (i) => { which = i; } });
  const flip = (s) => { if (picked().has(s)) picked().delete(s); else picked().add(s); };
  // One row for two sets. For three, one for the overlaps of two and one for that of all three: the sets themselves stay added. What is counted already is taken back by the same button.
  const name = (s, scenes) => `${sign(s) > 0 ? 'Add' : 'Take away'} ${title(s)}, of ${scenes ? 'three' : 'two'} sets`;
  const row = (steps, scenes) => {
    const buttons = stage.buttons(steps.map((s) => [() => (picked().has(s) ? `Undo ${title(s)}` : `${sign(s) > 0 ? '+' : '−'} ${title(s)}`), () => flip(s)]));
    // A name that stays, as the words on the button change.
    stage.parts.at(-1).all.forEach((b, i) => {
      b.setAttribute('aria-label', name(steps[i], scenes));
      stage.again.push(() => b.setAttribute('aria-pressed', on[scenes].has(steps[i])));
    });
    stage.again.push(() => buttons.show(scenes === which));
    buttons.show(scenes === which);
  };
  row(['A', 'B', 'AB'], 0);
  row(['AB', 'AC', 'BC'], 1);
  row(['ABC'], 1);
  const set = (i, ...list) => () => { which = i; on[i] = new Set(list); stage.update(); };
  const PAIRS = ['A', 'B', 'C', 'AB', 'AC', 'BC'];
  const has = (list) => picked().size === list.length && list.every((s) => picked().has(s));
  return {
    checks: { two: () => which === 0 && right(), hole: () => which === 1 && has(PAIRS), three: () => which === 1 && right() },
    solve: { two: set(0, 'A', 'B', 'AB'), hole: set(1, ...PAIRS), three: set(1, ...PAIRS, 'ABC') },
    film: {
      two: async (film) => { for (const s of ['A', 'B', 'AB']) await film.press(name(s, 0)); },
      hole: async (film) => { await film.press('Three sets'); for (const s of ['AB', 'AC', 'BC']) await film.press(name(s, 1)); },
      three: async (film) => { await film.press(name('ABC', 1)); },
    },
  };
});
