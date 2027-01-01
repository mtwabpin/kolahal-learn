// A Markov chain of two states: what tomorrow brings depends on today alone. Two bars say how likely sun and rain are after each, and the calendar below
// is made from them, day by day. Each day has a fixed number drawn by chance, so the calendar changes only where the bars make it.
visual('statistics-chain-today', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 306, LEFT = 86, LONG = 264, HIGH = 30, ROWS = [26, 88], ACROSS = 14, DOWN = 6, DAYS = ACROSS * DOWN, TOP = 152, CELL = 25, EDGE = 5;
  let rain = [0.3, 0.6], seed = 5, luck; // the chance of rain after a day of sun, and after a day of rain
  function fresh() { const random = draws(seed); luck = Array.from({ length: DAYS }, () => random()); }
  fresh();
  const days = () => { let wet = 0; return luck.map((u) => (wet = u < rain[wet] ? 1 : 0)); };
  /** The share of rainy days in the long run: as many changes from sun to rain as back. */
  const settled = () => rain[0] / (rain[0] + 1 - rain[1]);
  const longest = (list) => { let most = 0, run = 0; for (const wet of list) { run = wet ? run + 1 : 0; most = Math.max(most, run); } return most; };

  const svg = stage.svg(W, H, 'Two bars with the chances of sun and rain tomorrow, one after a sunny day and one after a rainy day, and below a calendar of 84 days');
  svg.add('text', { x: 4, y: 16, class: 'strong' }, 'today');
  svg.add('text', { x: LEFT, y: 16, class: 'strong' }, 'tomorrow');
  const bars = ROWS.map((y, i) => {
    svg.add('text', { x: 4, y: y + HIGH / 2 + 5, class: `${i ? 'a' : 'b'} strong` }, i ? 'rain' : 'sun');
    svg.arrow('f').to(50, y + HIGH / 2, 78, y + HIGH / 2, 8);
    const sun = svg.add('rect', { x: LEFT, y, height: HIGH, class: 'b area plain' }), wet = svg.add('rect', { y, height: HIGH, class: 'a area plain', style: 'fill-opacity:.55' });
    return { y, sun, wet, one: svg.add('text', { x: LEFT + 8, y: y + 20, class: 'b strong' }), two: svg.add('text', { x: LEFT + LONG - 8, y: y + 20, class: 'a strong end' }),
      halo: svg.add('circle', { cy: y + HIGH / 2, r: 14, class: 'e halo' }), grip: svg.add('circle', { cy: y + HIGH / 2, r: 8, class: 'e grip' }) };
  });
  const X = (i) => EDGE + (i % ACROSS) * CELL, Y = (i) => TOP + Math.floor(i / ACROSS) * CELL;
  const wetDays = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' }), drops = svg.add('path', { class: 'a solid plain' }), suns = svg.add('path', { class: 'b', style: 'stroke-width:9' });
  svg.add('text', { x: EDGE, y: TOP - 8 }, '12 weeks, two in each row');

  function draw() {
    bars.forEach((b, i) => {
      const x = LEFT + LONG * (1 - rain[i]);
      svg.set(b.sun, { width: x - LEFT });
      svg.set(b.wet, { x, width: LEFT + LONG - x });
      for (const e of [b.halo, b.grip]) svg.set(e, { cx: x });
      svg.show(b.one, rain[i] < 0.68); svg.show(b.two, rain[i] > 0.32);
      svg.set(b.one, {}, `sun ${round((1 - rain[i]) * 100)}%`);
      svg.set(b.two, {}, `rain ${round(rain[i] * 100)}%`);
    });
    const list = days(), pick = (wet, f) => list.map((d, i) => (d === wet ? f(X(i), Y(i)) : '')).join('') || null;
    svg.set(wetDays, { d: pick(1, (x, y) => `M${x + 0.5} ${y + 1}h24v23h-24Z`) });
    svg.set(drops, { d: pick(1, (x, y) => `M${x + 12.5} ${y + 5}c3 4 5 6.500 5 9a5 5 0 0 1 -10 0c0 -2.500 2 -5 5 -9Z`) });
    svg.set(suns, { d: pick(0, (x, y) => `M${x + 12.5} ${y + 12.5}h0`) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const list = days(), wet = list.reduce((s, d) => s + d, 0); return `[a:rain] on ${wet} of ${DAYS} days | longest spell of rain: ${longest(list)} days`; });
  const set = (i) => (v) => { rain[i] = limit(snap(v, 0.05), 0.05, 0.95); };
  bars.forEach((b, i) => stage.handle({ at: () => [LEFT + LONG * (1 - rain[i]), b.y + HIGH / 2], way: 'sideways', to: (x) => set(i)(1 - (x - LEFT) / LONG),
    axes: [{ label: `Chance of rain after a day of ${i ? 'rain' : 'sun'}`, min: 0.05, max: 0.95, step: 0.05, get: () => rain[i], set: set(i), say: (v) => `${round(v * 100)}%` }] }));
  stage.buttons([['Another 12 weeks', () => { seed++; fresh(); }]]);
  const go = (...v) => () => { rain = v; stage.update(); };
  return {
    checks: {
      spells: () => !stage.held && rain[0] <= 0.201 && rain[1] >= 0.799,
      turns: () => !stage.held && rain[0] >= 0.799 && rain[1] <= 0.201,
      forget: () => !stage.held && Math.abs(rain[0] - rain[1]) < 0.01,
    },
    solve: { spells: go(0.15, 0.85), turns: go(0.85, 0.15), forget: go(0.5, 0.5) },
  };
});
