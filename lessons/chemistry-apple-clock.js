// Why food keeps in the cold: two slices of apple on a scale of temperature, and a clock whose hand lets time go by. For every
// 10 degrees less a slice takes twice as long to turn brown. What is brown stays brown, so time goes only forward.
visual('chemistry-apple-clock', (stage) => {
  const X = [112, 188], CLOCK = [292, 142], LONG = 40, LAST = 12, NAMES = ['A', 'B'];
  let hours = 0;
  const warm = [20, 10], brown = [0, 0];
  const Y = (t) => 258 - t * 6.7, lasts = (t) => 2 * 2 ** ((20 - t) / 10);
  const pass = (to) => { to = Math.min(to, LAST); if (to <= hours) return; for (const i of [0, 1]) brown[i] = Math.min(1, brown[i] + (to - hours) / lasts(warm[i])); hours = to; };
  const fresh = () => { hours = 0; brown.fill(0); };

  // An apple is pale inside and turns brown in every theme: these colors are what the lesson is about.
  const PALE = 'color-mix(in srgb, var(--warn) 16%, white)', BROWN = 'color-mix(in srgb, var(--warn) 62%, #4a2500)';
  const svg = stage.svg(360, 300, 'Two slices of apple beside a scale from 0 to 30 degrees, and a clock');
  for (const t of [0, 10, 20, 30]) {
    svg.add('line', { x1: 66, x2: 226, y1: Y(t), y2: Y(t), class: 'grid' });
    svg.add('text', { x: 56, y: Y(t) + 5, class: 'end strong' }, `${t} °C`);
  }
  for (const [t, name] of [[4.6, 'fridge'], [22.6, 'room']]) svg.add('text', { x: 56, y: Y(t) + 4, class: 'end' }, name);
  const slices = NAMES.map((name) => {
    const g = svg.group();
    g.add('path', { d: 'M0 -24C12 -34 32 -26 30 -2C28 20 12 30 0 25C-12 30 -28 20 -30 -2C-32 -26 -12 -34 0 -24Z', style: `fill:${PALE};stroke:var(--bad);stroke-width:3` });
    const turned = g.add('path', { d: 'M0 -21C11 -30 28 -23 27 -2C25 18 11 27 0 22C-11 27 -25 18 -27 -2C-28 -23 -11 -30 0 -21Z', class: 'plain' });
    g.add('circle', { r: 12, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
    g.add('text', { y: 5, class: 'middle strong', style: 'stroke:none' }, name);
    return { g, turned, how: g.add('text', { y: -35, class: 'middle', style: 'fill:var(--text)' }) };
  });
  svg.add('circle', { cx: CLOCK[0], cy: CLOCK[1], r: 58, style: 'stroke:var(--muted);stroke-width:2.5;fill:var(--tile)' });
  for (let h = 0; h < 12; h++) { const a = h / 12 * TAU, r = h % 3 ? 52 : 47; svg.add('line', { x1: CLOCK[0] + 55 * Math.sin(a), y1: CLOCK[1] - 55 * Math.cos(a), x2: CLOCK[0] + r * Math.sin(a), y2: CLOCK[1] - r * Math.cos(a) }); }
  const gone = svg.add('path', { class: 'e area plain' }), hand = svg.add('line', { x1: CLOCK[0], y1: CLOCK[1], class: 'e heavy' }), knob = svg.add('circle', { r: 9, class: 'e grip' }), ring = svg.add('circle', { r: 15, class: 'e halo' });
  const tip = () => { const a = hours / 12 * TAU; return [CLOCK[0] + LONG * Math.sin(a), CLOCK[1] - LONG * Math.cos(a)]; };
  const after = svg.add('text', { x: CLOCK[0], y: CLOCK[1] + 82, class: 'middle e strong' });
  stage.drawn(() => {
    slices.forEach(({ g, turned, how }, i) => {
      svg.set(g.root, { transform: `translate(${X[i]} ${round(Y(warm[i]), 1)})` });
      svg.set(turned, { style: `fill:${BROWN};fill-opacity:${0.95 * brown[i]}` });
      svg.set(how, {}, brown[i] === 0 ? 'fresh' : brown[i] > 0.999 ? 'all brown' : `${Math.round(brown[i] * 100)}% brown`);
    });
    const [x, y] = tip(), part = Math.min(hours, 11.99), a = part / 12 * TAU;
    svg.set(hand, { x2: x, y2: y });
    for (const e of [knob, ring]) svg.set(e, { cx: x, cy: y });
    svg.set(gone, { d: hours ? `M${CLOCK[0]} ${CLOCK[1]}V${CLOCK[1] - 46}A46 46 0 ${part > 6 ? 1 : 0} 1 ${CLOCK[0] + 46 * Math.sin(a)} ${CLOCK[1] - 46 * Math.cos(a)}Z` : '' });
    svg.set(after, {}, `after ${say(hours)} h`);
  });
  for (const i of [0, 1]) {
    const set = (v) => { warm[i] = limit(snap(v, 10), 0, 30); };
    stage.handle({ at: () => [X[i], Y(warm[i])], way: 'upright', to: (x, y) => set((258 - y) / 6.7), axes: [{ label: `Temperature of slice ${NAMES[i]}`, min: 0, max: 30, step: 10, get: () => warm[i], set, say: (v) => `${v} degrees Celsius` }] });
  }
  stage.handle({
    at: tip,
    // The hand goes on to the next time at which it points to the finger, but no more than a quarter of a turn at once: a finger that goes back moves nothing.
    to: (x, y) => { const a = (Math.atan2(x - CLOCK[0], CLOCK[1] - y) / TAU * 12 + 12) % 12, on = ((snap(a, 0.5) - hours) % 12 + 12) % 12; if (on <= 3) pass(hours + on); },
    axes: [{ label: 'Hours that have gone by', min: 0, max: LAST, step: 0.5, get: () => hours, set: (v) => pass(snap(v, 0.5)), say: (v) => `${say(v)} hours` }],
  });
  stage.numbers(() => NAMES.map((n, i) => `**${n}** takes ${say(lasts(warm[i]))} h to turn brown`).join(' | '));
  stage.buttons([['New slices', fresh]]);
  const set = (a, b, h) => () => { fresh(); [warm[0], warm[1]] = [a, b]; pass(h); stage.update(); };
  return {
    checks: {
      first: () => !stage.held && hours === 2 && brown[0] > 0.999 && Math.abs(brown[1] - 0.5) < 0.01,
      four: () => warm[0] - warm[1] === 20,
      keep: () => hours >= 4 && brown.every((b) => b < 0.501),
    },
    solve: { first: set(20, 10, 2), four: () => { [warm[0], warm[1]] = [20, 0]; stage.update(); }, keep: set(0, 0, 4) },
    film: { keep: async (film) => { await film.press('New slices', 0.3); await film.set(0, 0); await film.set(1, 0); await film.set(2, 4); } },
  };
});
