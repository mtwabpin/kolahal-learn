// The lights of a crossing as a machine with four states. A clock moves it along the arrows, a button decides at one of them, and one arrow can be pulled to another state.
visual('engineering-logic-states', (stage) => {
  // Each state has two bits of its own, kept in two flip-flops.
  const GREEN = 0, YELLOW = 1, WALK = 2, CLEAR = 3;
  const STATES = [['Green', '00', 66, 74, 'd'], ['Yellow', '01', 196, 74, 'b'], ['Walk', '11', 196, 210, 'a'], ['All red', '10', 66, 210, 'c']];
  const GOALS = [GREEN, CLEAR, YELLOW]; // where the arrow from Walk may lead
  let state = GREEN, pressed = false, goal = 0, tip = null, idle = 0, cleared = false;
  const next = () => (state === GREEN ? (pressed ? YELLOW : GREEN) : state === YELLOW ? WALK : state === WALK ? GOALS[goal] : GREEN);
  function tick() {
    const to = next();
    idle = state === GREEN && to === GREEN ? idle + 1 : 0;
    if (state === WALK) cleared = to === CLEAR;
    if (to === WALK) pressed = false;
    state = to;
  }

  const W = 360, H = 290, R = 32, svg = stage.svg(W, H, 'Four states as circles with arrows between them, the lights of the crossing, and a table of the next state');
  const links = svg.group(), circles = svg.group(), side = svg.group();
  const free = links.arrow('e heavy'), fixed = [];
  const edge = (from, to, gap = 4) => { const [, , x1, y1] = STATES[from], [, , x2, y2] = STATES[to], l = Math.hypot(x2 - x1, y2 - y1), k = (R + gap) / l; return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, x2 - (x2 - x1) * k, y2 - (y2 - y1) * k]; };
  for (const [a, b] of [[GREEN, YELLOW], [YELLOW, WALK], [CLEAR, GREEN]]) { const e = links.arrow('bold'); e.to(...edge(a, b)); fixed.push(e); }
  links.add('path', { d: 'M46 47C22 8 84 -2 76 36', class: 'bold' });
  links.add('path', { d: 'M76 41L70 30L82 30Z', class: 'solid' });
  links.add('text', { x: 90, y: 22 }, 'not pressed');
  links.add('text', { x: 131, y: 64, class: 'middle' }, 'pressed');
  const rings = STATES.map(([, , x, y, c]) => circles.add('circle', { cx: x, cy: y, r: R, class: `${c} bold` }));
  const names = STATES.map(([name, bits, x, y]) => [circles.add('text', { x, y: y + 1, class: 'middle strong' }, name), circles.add('text', { x, y: y + 18, class: 'middle' }, bits)]);
  const knob = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const out = () => edge(WALK, GOALS[goal], GOALS[goal] === YELLOW ? 6 : 14);
  const grip = () => tip ?? (GOALS[goal] === YELLOW ? [214, 118] : out().slice(2));

  // The lights: for cars at the left, for people at the right.
  side.add('rect', { x: 262, y: 8, width: 34, height: 92, rx: 12, class: 'f' });
  side.add('rect', { x: 312, y: 22, width: 34, height: 64, rx: 12, class: 'f' });
  const cars = [['c', 24], ['b', 54], ['d', 84]].map(([c, y]) => side.add('circle', { cx: 279, cy: y, r: 11, class: c })), people = [['c', 38], ['d', 70]].map(([c, y]) => side.add('circle', { cx: 329, cy: y, r: 11, class: c }));
  side.add('text', { x: 279, y: 117, class: 'middle' }, 'cars');
  side.add('text', { x: 329, y: 117, class: 'middle' }, 'people');
  side.add('text', { x: 251, y: 148 }, 'now');
  side.add('text', { x: 283, y: 148 }, 'button');
  side.add('text', { x: 354, y: 148, class: 'end' }, 'next');
  const back = side.add('rect', { x: 250, width: 108, height: 22, rx: 6, class: 'e area plain' });
  const rows = [0, 1, 2, 3, 4].map((i) => [256, 303, 354].map((x, k) => side.add('text', { x, y: 170 + i * 24, class: `strong ${['', 'middle', 'end'][k]}` })));

  stage.drawn(() => {
    rings.forEach((e, i) => svg.set(e, { class: `${STATES[i][4]} ${i === state ? 'solid' : 'bold'}`, style: i === state ? '' : 'fill:var(--card)' }));
    names.forEach(([a, b], i) => { svg.set(a, { class: `middle strong ${i === state ? 'on' : ''}` }); svg.set(b, { class: `middle ${i === state ? 'on' : ''}` }); });
    const [x, y] = grip(), [, , wx, wy] = STATES[WALK], l = Math.hypot(x - wx, y - wy) || 1;
    // To Yellow the arrow runs beside the one that comes from there.
    if (!tip && GOALS[goal] === YELLOW) free.to(214, 180, 214, 104); else free.to(wx + (x - wx) * (R + 4) / l, wy + (y - wy) * (R + 4) / l, x + (x - wx) * (tip ? 0 : 10) / l, y + (y - wy) * (tip ? 0 : 10) / l);
    for (const k of knob) svg.set(k, { cx: x, cy: y });
    const lit = [[CLEAR, WALK].includes(state), state === YELLOW, state === GREEN], go = state === WALK;
    cars.forEach((e, i) => svg.set(e, { class: `${['c', 'b', 'd'][i]} ${lit[i] ? 'solid' : ''}`, style: lit[i] ? '' : 'stroke-opacity:.5' }));
    people.forEach((e, i) => svg.set(e, { class: `${['c', 'd'][i]} ${(i === 1) === go ? 'solid' : ''}`, style: (i === 1) === go ? '' : 'stroke-opacity:.5' }));
    const bits = (i) => STATES[i][1], list = [[bits(GREEN), '0', bits(GREEN)], [bits(GREEN), '1', bits(YELLOW)], [bits(YELLOW), 'any', bits(WALK)], [bits(WALK), 'any', bits(GOALS[goal])], [bits(CLEAR), 'any', bits(GREEN)]];
    rows.forEach((row, i) => row.forEach((t, k) => svg.set(t, {}, list[i][k])));
    svg.set(back, { y: 154 + 24 * (state === GREEN ? (pressed ? 1 : 0) : [0, 2, 3, 4][state]) });
  });
  stage.numbers(() => `State **${STATES[state][0]}** | button ${pressed ? 'pressed' : 'not pressed'}`);
  const nearest = (x, y) => GOALS.map((g, i) => [Math.hypot(STATES[g][2] - x, STATES[g][3] - y), i]).sort((a, b) => a[0] - b[0])[0][1];
  stage.again.push(() => { if (!stage.held && tip) { tip = null; stage.draw(); } });
  stage.handle({ at: grip, to: (x, y) => { tip = [limit(x, 10, 240), limit(y, 20, 270)]; goal = nearest(...tip); }, axes: [{ label: 'Where the arrow from Walk leads', min: 0, max: 2, step: 1, get: () => goal, set: (v) => { tip = null; goal = v; }, say: (v) => STATES[GOALS[v]][0] }] });
  stage.buttons([['Press the button', () => { pressed = true; }], ['Clock', tick]]);
  const until = (test) => { for (let i = 0; i < 9 && !test(); i++) tick(); };
  return {
    checks: { walk: () => state === WALK, clear: () => GOALS[goal] === CLEAR && state === GREEN && cleared, stay: () => state === GREEN && !pressed && idle >= 3 },
    solve: {
      walk: () => { pressed = true; until(() => state === WALK); stage.update(); },
      clear: () => { goal = 1; if (state !== WALK) { pressed = true; until(() => state === WALK); } until(() => state === GREEN); stage.update(); },
      stay: () => { pressed = false; until(() => state === GREEN); for (let i = 0; i < 3; i++) tick(); stage.update(); },
    },
    film: {
      walk: async (film) => { await film.press('Press the button'); await film.press('Clock', 0.4); await film.press('Clock', 0.3); },
      clear: async (film) => { await film.set(0, 1); await film.press('Clock', 0.4); await film.press('Clock', 0.3); },
      stay: async (film) => { for (let i = 0; i < 3; i++) await film.press('Clock', 0.1); },
    },
  };
});
