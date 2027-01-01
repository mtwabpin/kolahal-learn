// Bearings on a small map: the walker turns from north, clockwise, until the line of sight meets a place, and walks there.
visual('math-bearing-walk', (stage) => {
  // The three places are equally far from each other, with the chapel straight north of the hut.
  const FAR = 150, HUT = [112, 240], TOWER = [HUT[0] + FAR * Math.sqrt(3) / 2, HUT[1] - FAR / 2], PLACES = { Hut: HUT, Tower: TOWER, Chapel: [HUT[0], HUT[1] - FAR] }, RING = 54;
  let here = 'Hut', turn = 90, trail = [];
  const rad = (d) => d * Math.PI / 180, by = ([x, y], d, r) => [x + r * Math.sin(rad(d)), y - r * Math.cos(rad(d))], n = (p) => p.map((v) => round(v, 1)).join(' ');
  /** The bearing from one place to another: the angle from north, clockwise, from 0 to 359. */
  const bearing = (from, to) => { const [p, q] = [PLACES[from], PLACES[to]]; return (Math.round(Math.atan2(q[0] - p[0], p[1] - q[1]) * 180 / Math.PI) + 360) % 360; };
  const ahead = () => Object.keys(PLACES).find((k) => k !== here && bearing(here, k) === turn), three = (d) => `${String(d).padStart(3, '0')}°`;

  const svg = stage.svg(360, 330, 'A map with a hut, a tower and a chapel. A walker looks along a line');
  for (let y = 32; y < 330; y += 38) svg.add('line', { x1: 4, x2: 356, y1: y, y2: y, class: 'grid' });
  for (let x = 36; x < 360; x += 38) svg.add('line', { x1: x, x2: x, y1: 4, y2: 326, class: 'grid' });
  const went = svg.add('path', { class: 'f bold dashed' }), ring = svg.add('circle', { r: RING, class: 'f' }), wedge = svg.add('path', { class: 'a area' });
  const north = svg.arrow('c bold'), sight = svg.add('line', { class: 'a bold' });
  for (const p of Object.values(PLACES)) svg.add('path', { d: `M${p[0] - 7} ${p[1] + 7}v-10l7 -7l7 7v10z`, class: 'dot' });
  const letter = svg.add('text', { class: 'c strong middle' }, 'N'), words = svg.add('text', { class: 'a strong middle' });
  const names = Object.keys(PLACES).map((k) => svg.add('text', { class: 'strong middle' }, k));
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'a halo' });
  grip.add('circle', { r: 8, class: 'a grip' });
  const hand = () => by(PLACES[here], turn, RING);
  stage.drawn(() => {
    const p = PLACES[here], goal = ahead(), end = by(p, turn, goal ? FAR : 84);
    svg.set(went, { d: trail.map(([a, b]) => `M${n(PLACES[a])}L${n(PLACES[b])}`).join('') });
    // Where you stand, the name is between the angle and the ring.
    Object.entries(PLACES).forEach(([k, [x, y]], i) => svg.set(names[i], k === here ? { x, y: y + 44 } : { x: x + (k === 'Tower' ? 14 : -14), y: y + 28 }));
    svg.set(ring, { cx: p[0], cy: p[1] });
    north.to(...p, p[0], p[1] - RING + 1);
    svg.set(letter, { x: p[0] - 13, y: p[1] - RING + 14 });
    svg.set(sight, { x1: p[0], y1: p[1], x2: end[0], y2: end[1], class: goal ? 'd heavy' : 'a bold' });
    svg.set(wedge, { d: turn ? `M${n(p)}L${n(by(p, 0, 26))}A26 26 0 ${turn > 180 ? 1 : 0} 1 ${n(by(p, turn, 26))}Z` : '' });
    const at = by(hand(), turn, 26);
    svg.set(words, { x: at[0], y: at[1] + 5 }, three(turn));
    svg.set(grip.root, { transform: `translate(${n(hand())})` });
  });
  stage.numbers(() => `Bearing [a:${three(turn)}] | ${ahead() ? `straight to the ${ahead().toLowerCase()}` : 'no place in this direction'}`);
  const setTurn = (d) => { turn = ((Math.round(d / 5) * 5) % 360 + 360) % 360; };
  stage.handle({ at: hand, to: (x, y) => { const p = PLACES[here]; setTurn(Math.atan2(x - p[0], p[1] - y) * 180 / Math.PI); },
    axes: [{ label: 'The bearing', min: 0, max: 355, step: 5, get: () => turn, set: setTurn, say: () => `${turn} degrees${ahead() ? `, to the ${ahead().toLowerCase()}` : ''}` }] });
  const walk = () => { const goal = ahead(); if (goal) { trail = [...trail.slice(-5), [here, goal]]; here = goal; } };
  stage.buttons([['Walk there', walk]]);
  const set = (place, d, way) => () => { [here, turn, trail] = [place, d, way]; stage.update(); };
  return {
    checks: { tower: () => here === 'Hut' && turn === 60, back: () => here === 'Tower' && turn === 240, chapel: () => here === 'Chapel' },
    solve: { tower: set('Hut', 60, []), back: set('Tower', 240, [['Hut', 'Tower']]), chapel: set('Chapel', 300, [['Hut', 'Tower'], ['Tower', 'Chapel']]) },
    film: {
      back: async (film) => { await film.press('Walk there', 0.8); await film.set(0, 240); },
      chapel: async (film) => { await film.set(0, 300); await film.press('Walk there', 0.8); },
    },
  };
});
