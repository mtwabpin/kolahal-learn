// Three snails and a spinner of 12 equal parts. Each spin moves one snail a step. A finger pulls the borders on the spinner, so that the race is fair or not.
visual('primary-chance-snail-race', (stage) => {
  const COLORS = ['a', 'b', 'c'], NAMES = ['blue', 'yellow', 'red'], X = 104, Y = 92, R = 76, GOAL = 6, LEAST = 2, LANE = [204, 246, 288], FROM = 34, STEP = 46;
  let borders = [6, 10], steps = [0, 0, 0], spins = 0, last = 0.06, turning = null, more = false; // borders in parts of 12. turning: a spin that goes on. more: the race goes on by itself
  let pace = 1; // pace: the film goes quicker than a child needs to follow
  const parts = () => [borders[0], borders[1] - borders[0], 12 - borders[1]];
  const over = () => steps.includes(GOAL);
  function begin() { [steps, spins, turning, more] = [[0, 0, 0], 0, null, false]; }
  function land(v) {
    last = v;
    spins++;
    steps[v * 12 < borders[0] ? 0 : v * 12 < borders[1] ? 1 : 2]++;
  }
  /** Where a spin ends. Never on a line between two parts, where nobody could say which one it is. */
  const chance = () => (Math.floor(Math.random() * 12) + 0.15 + 0.7 * Math.random()) / 12;

  const svg = stage.svg(360, 312, 'A spinner with a blue, a yellow and a red part, and three snails on their way to the goal');
  const wheel = svg.group(), needle = svg.group(), rows = COLORS.map((c, i) => svg.add('text', { x: 216, y: 66 + i * 30, class: `${c} strong` }));
  svg.add('text', { x: 216, y: 38 }, 'Parts of the spinner');
  needle.add('path', { d: 'M0 -56L7 6A7 7 0 0 1 -7 6Z', style: 'fill:var(--text);stroke:var(--card);stroke-width:2' });
  const end = FROM + GOAL * STEP;
  LANE.forEach((y) => { svg.add('path', { d: `M14 ${y + 15}H${end + 20}`, class: 'f bold' }); for (let i = 1; i < GOAL; i++) svg.add('path', { d: `M${FROM + i * STEP} ${y + 11}v4`, class: 'f' }); });
  for (let y = LANE[0] - 18, i = 0; y < LANE[2] + 14; y += 8, i++) for (const k of [0, 1]) if ((i + k) % 2) svg.add('rect', { x: end + 22 + k * 8, y, width: 8, height: 8, class: 'plain', style: 'fill:var(--text)' });
  const snails = COLORS.map((c) => {
    const g = svg.group();
    g.add('path', { d: 'M-17 14Q-15 9 -6 9H8Q12 8 12 1Q12 -6 17 -5Q22 -4 20 3Q18 14 10 14Z', class: `${c} area` });
    g.add('path', { d: 'M17 -5L16 -13M19 -4L23 -11', class: c });
    g.add('circle', { cx: -2, cy: -1, r: 12, class: `${c} solid`, style: 'stroke:var(--card)' });
    g.add('path', { d: 'M-2 -1Q2 -5 4 0Q4 6 -3 6Q-10 4 -8 -4Q-5 -10 2 -8', style: 'stroke:var(--card);stroke-width:2' });
    return g;
  });
  const rim = (v, r = R) => [X + r * Math.sin(v * TAU), Y - r * Math.cos(v * TAU)];
  stage.drawn(() => {
    wheel.clear();
    const ends = [0, ...borders, 12];
    COLORS.forEach((c, i) => {
      const [from, to] = [ends[i] / 12, ends[i + 1] / 12];
      wheel.add('path', { d: `M${X} ${Y}L${rim(from).join(' ')}A${R} ${R} 0 ${to - from > 0.5 ? 1 : 0} 1 ${rim(to).join(' ')}Z`, class: `${c} area bold`, style: 'fill-opacity:.5' });
      svg.set(rows[i], {}, `${NAMES[i]}: ${parts()[i]} of 12`);
      svg.set(snails[i].root, { style: `transition:transform .25s;transform:translate(${FROM + steps[i] * STEP}px,${LANE[i]}px)` });
    });
    for (let i = 0; i < 12; i++) wheel.add('path', { d: `M${X} ${Y}L${rim(i / 12).join(' ')}`, style: 'stroke:var(--card);stroke-width:1.5' });
    for (const b of borders) {
      const [cx, cy] = rim(b / 12);
      wheel.add('circle', { cx, cy, r: 14, class: 'e halo' });
      wheel.add('circle', { cx, cy, r: 8, class: 'e grip' });
    }
    const at = turning ? last + (turning.to + 1 - last) * (1 - (1 - turning.done) ** 2) : last;
    svg.set(needle.root, { transform: `translate(${X} ${Y}) rotate(${at * 360 % 360})` });
  });
  stage.numbers(() => `Spins: **${spins}**${over() ? ` | First: **[${COLORS[steps.indexOf(GOAL)]}:${NAMES[steps.indexOf(GOAL)]}]**` : ''}`);
  const motion = stage.motion((s) => {
    if (turning) {
      turning.done = Math.min(1, turning.done + s * pace / (more ? 0.32 : 0.7));
      if (turning.done === 1) { const { to } = turning; turning = null; land(to); }
    }
    if (!turning && more && !over()) turning = { to: chance(), done: 0 };
    if (!turning) { more = false; motion.rest(); }
    stage.update();
  }, { go: false });
  /** One spin, or all up to the end of the race. */
  function spin(all) {
    if (turning) { const { to } = turning; turning = null; land(to); }
    if (over()) begin();
    if (stage.calm) { do land(chance()); while (all && !over()); return; }
    more = all;
    turning = { to: chance(), done: 0 };
    motion.go();
  }
  const pull = (i) => (v) => {
    v = i ? limit(Math.round(v), borders[0] + LEAST, 12 - LEAST) : limit(Math.round(v), LEAST, borders[1] - LEAST);
    if (v !== borders[i]) { borders[i] = v; begin(); motion.rest(); } // another spinner, another race
  };
  for (const i of [0, 1]) {
    stage.handle({
      at: () => rim(borders[i] / 12),
      // Not over the top, where the blue part begins.
      to: (x, y) => { const v = (Math.atan2(x - X, Y - y) / TAU + 1) % 1 * 12; if (Math.abs(v - borders[i]) < 6) pull(i)(v); },
      axes: [{ label: `Border between ${NAMES[i]} and ${NAMES[i + 1]}`, min: LEAST, max: 12 - LEAST, step: 1, get: () => borders[i], set: pull(i), say: () => `${NAMES[i]} ${parts()[i]}, ${NAMES[i + 1]} ${parts()[i + 1]} of 12 parts` }],
    });
  }
  stage.buttons([['One spin', () => spin(false)], ['Whole race', () => spin(true)]]);
  const are = (...p) => () => !stage.held && parts().join() === p.join();
  const put = (...b) => () => { borders = b; begin(); motion.rest(); stage.update(); };
  return {
    checks: { race: () => over() && !turning, fair: are(4, 4, 4), double: are(3, 3, 6) },
    solve: { race: () => { begin(); motion.rest(); while (!over()) land(chance()); stage.update(); }, fair: put(4, 8), double: put(3, 6) },
    film: { race: async (film) => { pace = 2; await film.press('Whole race', 2.8); } },
  };
});
