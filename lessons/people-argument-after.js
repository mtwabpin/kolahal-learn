// Half an hour in a park: a bell, a fountain with a clock of its own, and a lamp that the bell switches on. A finger moves the bell, or takes it away.
visual('people-argument-after', (stage) => {
  const MOST = 30, X = (t) => 30 + t * 10, STARTS = [5, 15, 25], DELAY = 2, ROW = [74, 164, 252], TITLES = ['The bell rings', 'The fountain starts', 'The lamp goes on'];
  let ring = 10, on = true;
  /** How many minutes until the fountain next starts after the bell, or null. */
  const wait = () => { const next = STARTS.find((s) => s >= ring); return next === undefined ? null : next - ring; };
  const svg = stage.svg(360, 302, 'Three lines of time, one under the other: the bell, the fountain and the lamp');
  for (const [i] of TITLES.entries()) {
    svg.add('path', { d: `M${X(0)} ${ROW[i]}H${X(MOST)}`, class: 'axis' });
    for (let m = 0; m <= MOST; m += 5) svg.add('path', { d: `M${X(m)} ${ROW[i]}v5`, class: 'axis' });
  }
  for (let m = 0; m <= MOST; m += 5) svg.add('text', { x: X(m), y: ROW[2] + 22, class: 'middle' }, m);
  svg.add('text', { x: 180, y: ROW[2] + 42, class: 'middle' }, 'minutes');
  for (const s of STARTS) {
    svg.add('path', { d: `M${X(s) - 13} ${ROW[1]}h26l-4 -7h-18Z`, class: 'f solid plain' });
    svg.add('path', { d: [-15, -8, 0, 8, 15].map((d) => `M${X(s)} ${ROW[1] - 7}Q${X(s) + d * 0.5} ${ROW[1] - 48 + Math.abs(d)} ${X(s) + d} ${ROW[1] - 20 + Math.abs(d) * 0.3}`).join(''), class: 'a bold' });
  }
  const moving = svg.group();
  TITLES.forEach((t, i) => svg.add('text', { x: 14, y: ROW[i] - 54, class: `${'eab'[i]} strong`, style: 'stroke-width:7px' }, t)); // over the dashed line
  stage.drawn(() => {
    moving.clear();
    const x = X(ring), y = ROW[0], light = ring + DELAY;
    if (!on) {
      moving.add('text', { x: 180, y: y - 14, class: 'middle' }, 'no bell');
      moving.add('text', { x: 180, y: ROW[2] - 14, class: 'middle' }, 'The lamp stays dark');
      return;
    }
    moving.add('path', { d: `M${x} ${y + 8}V${ROW[2]}`, class: 'e dashed' });
    moving.add('path', { d: `M${x - 15} ${y - 7}Q${x - 9} ${y - 12} ${x - 9} ${y - 22}Q${x - 9} ${y - 33} ${x} ${y - 33}Q${x + 9} ${y - 33} ${x + 9} ${y - 22}Q${x + 9} ${y - 12} ${x + 15} ${y - 7}Z`, class: 'e solid', style: 'stroke:var(--card)' });
    moving.add('circle', { cx: x, cy: y - 4, r: 4, class: 'e solid plain' });
    moving.add('path', { d: `M${x - 20} ${y - 32}q-6 8 -4 18M${x + 20} ${y - 32}q6 8 4 18`, class: 'e' });
    const w = wait();
    if (w) { moving.add('path', { d: `M${x + 1} ${ROW[1] + 14}H${X(ring + w)}m0 -5v10`, class: 'c bold' }); }
    moving.add('text', { x: w === null ? x - 8 : X(ring + w) + 8, y: ROW[1] + 19, class: w === null ? 'c strong end' : 'c strong' }, w === null ? 'no start after it' : w ? `${w} min later` : 'at once');
    const lx = X(light), ly = ROW[2];
    moving.add('circle', { cx: lx, cy: ly - 24, r: 19, class: 'b area plain' });
    moving.add('circle', { cx: lx, cy: ly - 24, r: 9, class: 'b solid', style: 'stroke:var(--card)' });
    moving.add('path', { d: `M${lx} ${ly}V${ly - 14}`, class: 'f heavy' });
  });
  stage.numbers(() => (on ? `The bell rings at minute **${ring}** | The lamp goes on **${DELAY} min** later` : `The fountain starts at **${STARTS.join(', ')}** | The lamp doesn't go on`));
  const bell = stage.handle({ at: () => [X(ring), ROW[0] - 18], way: 'sideways', to: (x) => { ring = limit(Math.round((x - 30) / 10), 1, 27); }, axes: [{ label: 'When the bell rings, in minutes', min: 1, max: 27, step: 1, get: () => ring, set: (v) => { ring = v; } }] });
  stage.again.push(() => bell.show(on));
  stage.buttons([[() => (on ? 'Take the bell away' : 'Bring the bell back'), () => { on = !on; }]]);
  const set = (v) => () => { on = true; ring = v; stage.update(); };
  return {
    checks: { just: () => !stage.held && on && wait() === 1, late: () => !stage.held && on && wait() === 9, away: () => !on },
    solve: { just: set(14), late: set(16), away: () => { on = false; stage.update(); } },
    film: { just: async (film) => film.set(0, 14), late: async (film) => film.set(0, 16), away: async (film) => film.press('Take the bell away', 0.8) },
  };
});
