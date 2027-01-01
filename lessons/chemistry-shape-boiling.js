// Boiling points over the mass of a molecule. Along the alkanes a finger makes the chain longer. In two rows of hydrogen compounds it
// puts the lightest one where the row points to, and then sees where it really boils.
visual('chemistry-shape-boiling', (stage) => {
  // Molar mass in g/mol and boiling point in °C.
  const ALKANES = [['methane', 16, -162], ['ethane', 30, -89], ['propane', 44, -42], ['butane', 58, -1], ['pentane', 72, 36], ['hexane', 86, 69], ['heptane', 100, 98], ['octane', 114, 126]];
  const ROWS = [null,
    { points: [['H₂S', 34, -61], ['H₂Se', 81, -41], ['H₂Te', 130, -2]], first: ['H₂O', 18, 100], low: -95, high: -55 },
    { points: [['SiH₄', 32, -111], ['GeH₄', 77, -88], ['SnH₄', 123, -52]], first: ['CH₄', 16, -162], low: -165, high: -105 },
  ];
  let mode = 0, carbons = 1, guess = 20, seen = false;
  const low = (n) => (n > 1 ? String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]) : '');
  const choose = (k) => { carbons = limit(Math.round(k), 1, 8); }, put = (t) => { guess = limit(Math.round(t / 5) * 5, -190, 110); };
  const near = () => mode > 0 && guess >= ROWS[mode].low && guess <= ROWS[mode].high;

  const X = (m) => 48 + m / 140 * 298, Y = (t) => 298 - (t + 200) / 350 * 204, svg = stage.svg(360, 326, 'A graph of boiling points over the mass of the molecules, and two molecules of the chosen substance above it');
  const picture = svg.group();
  for (const t of [-200, -100, 0, 100]) {
    svg.add('line', { x1: 48, x2: 346, y1: Y(t), y2: Y(t), class: 'grid' });
    svg.add('text', { x: 42, y: Y(t) + 4, class: 'end' }, say(t));
  }
  svg.add('path', { d: `M48 ${Y(150)}V298H346`, class: 'axis' });
  svg.add('text', { x: 54, y: Y(150) + 6 }, 'boils at, °C');
  for (const m of [0, 50, 100]) svg.add('text', { x: X(m), y: 316, class: 'middle' }, m);
  svg.add('text', { x: 346, y: 316, class: 'end' }, 'g/mol');
  const graph = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  /** Two zigzag chains above each other, with dots where they touch. */
  function chains() {
    const half = (carbons - 1) * 13;
    for (const y of [28, 62]) {
      const at = Array.from({ length: carbons }, (_, i) => [180 - half + i * 26, y + (i % 2 ? -5 : 5)]);
      picture.add('path', { d: at.map(([x, v], i) => `${i ? 'L' : 'M'}${x} ${v}`).join(''), class: 'f heavy', style: 'stroke-width:9;stroke-opacity:.5' });
      for (const [x, v] of at) picture.add('circle', { cx: x, cy: v, r: 11, class: 'f dot' });
    }
    for (let i = 0; i < carbons; i++) picture.add('path', { d: `M${180 - half + i * 26 - 4} 45h8`, class: 'd heavy', style: 'stroke-dasharray:.1 8;stroke-width:5' });
  }
  /** Two small molecules side by side: water with its hydrogen bond once it is seen, and methane with a weak touch. */
  function small() {
    const water = mode === 1, ball = (x, y, r, c, t) => { picture.add('circle', { cx: x, cy: y, r, class: `${c} dot` }); if (t) picture.add('text', { x, y: y + 5, class: 'middle on' }, t); };
    const gap = water ? 44 : 27;
    if (seen && water) picture.add('path', { d: 'M157 45H202', class: 'd heavy', style: 'stroke-dasharray:.1 9;stroke-width:6' });
    if (seen && !water) picture.add('path', { d: 'M180 37v18', class: 'd heavy', style: 'stroke-dasharray:.1 8;stroke-width:4' });
    for (const s of [-1, 1]) {
      const x = 180 + s * gap, ways = water ? (s < 0 ? [0, 104.5] : [-52, 52]) : [45, 135, 225, 315];
      for (const a of ways) ball(x + (water ? 24 : 17) * Math.cos(a / 360 * TAU), 45 + (water ? 24 : 17) * Math.sin(a / 360 * TAU), water ? 10 : 8, 'c', water ? 'H' : '');
      ball(x, 45, water ? 17 : 15, water ? 'a' : 'f', water ? 'O' : 'C');
    }
  }
  function draw() {
    picture.clear();
    graph.clear();
    const line = (list, c) => graph.add('path', { d: list.map((p, i) => `${i ? 'L' : 'M'}${round(X(p[1]), 1)} ${round(Y(p[2]), 1)}`).join(''), class: c });
    if (!mode) {
      chains();
      graph.add('path', { d: `M48 ${Y(20)}H346`, class: 'c dashed' });
      graph.add('text', { x: 346, y: Y(20) + 17, class: 'c end' }, 'a warm room');
      line(ALKANES, 'f');
      for (const [, m, t] of ALKANES) graph.add('circle', { cx: X(m), cy: Y(t), r: 5, class: 'f dot' });
    } else {
      small();
      const { points, first } = ROWS[mode];
      line(points, 'f bold');
      for (const [name, m, t] of points) {
        graph.add('circle', { cx: X(m), cy: Y(t), r: 6, class: 'f dot' });
        graph.add('text', { x: X(m) - (m < 40 ? 7 : 0), y: Y(t) + (mode > 1 ? -12 : 23), class: `strong ${m > 110 ? 'end' : m < 40 ? '' : 'middle'}` }, name);
      }
      if (seen) {
        graph.add('path', { d: `M${X(first[1])} ${Y(guess)}V${Y(first[2])}`, class: 'e bold dashed' });
        graph.add('circle', { cx: X(first[1]), cy: Y(first[2]), r: 7, class: 'd dot' });
      }
      if (seen) graph.add('text', { x: X(first[1]) + 20, y: Y(first[2]) + 5, class: 'd strong' }, `${first[0]}: ${say(first[2])} °C`);
      // Below the point, or above it near the ground: there it never meets the names of the row.
      else graph.add('text', { x: X(first[1]), y: Y(guess) + (guess < -140 ? -20 : 29), class: 'e strong middle' }, `${first[0]}?`);
    }
    const [x, y] = at();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  const at = () => (mode ? [X(ROWS[mode].first[1]), Y(guess)] : [X(ALKANES[carbons - 1][1]), Y(ALKANES[carbons - 1][2])]);
  stage.drawn(draw);
  stage.numbers(() => {
    const [name, m, t] = ALKANES[carbons - 1];
    return mode ? `your guess for ${ROWS[mode].first[0]}: ${say(guess)} °C` : `**${name}**, C${low(carbons)}H${low(2 * carbons + 2)} | ${m} g/mol | boils at ${say(t)} °C`;
  });
  const chain = stage.handle({
    at, way: 'sideways', to: (x) => choose(((x - 48) / 298 * 140 - 2) / 14),
    axes: [{ label: 'Carbons in the chain', min: 1, max: 8, step: 1, get: () => carbons, set: choose, say: (v) => ALKANES[Math.round(v) - 1][0] }],
  });
  const place = stage.handle({
    at, way: 'upright', to: (x, y) => put((298 - y) / 204 * 350 - 200),
    axes: [{ label: 'Your guess of the boiling point', min: -190, max: 110, step: 5, get: () => guess, set: put, say: (v) => `${v} degrees Celsius` }],
  });
  const turn = (v) => { mode = v; guess = 20; seen = false; chain.show(!v); place.show(!!v); };
  turn(0);
  stage.choice({ label: 'The row', options: ['Alkanes', 'H₂O row', 'CH₄ row'], get: () => mode, set: turn });
  // A finger that is still on its way isn't a guess. What is seen then stays.
  const look = (k) => () => { if (mode === k && near() && !stage.held && !seen) { seen = true; draw(); } return mode === k && seen; };
  const set = (k, t) => () => { turn(k); guess = t; stage.update(); };
  return {
    checks: { liquid: () => !mode && carbons === 5, water: look(1), methane: look(2) },
    solve: { liquid: () => { turn(0); carbons = 5; stage.update(); }, water: set(1, -75), methane: set(2, -125) },
  };
});
