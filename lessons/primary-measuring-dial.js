// A kitchen scale with a round dial. How many parts there are from one number to the next can be changed, and so what one part is worth.
visual('primary-measuring-dial', (stage) => {
  const CX = 180, CY = 182, R = 108, MOST = 400, PARTS = [10, 5, 4]; // grams all the way round, and parts to each hundred
  let parts = 10, grams = 30;
  const one = () => 100 / parts, turn = (g) => (g / MOST * 270 - 135) * TAU / 360; // from the top, clockwise
  const at = (g, r) => [CX + r * Math.sin(turn(g)), CY - r * Math.cos(turn(g))];
  const below = () => Math.min(Math.floor(grams / 100) * 100, MOST), count = () => (grams - below()) / one(); // whole only when the needle is on a line
  const put = (g) => { grams = limit(snap(g, one()), 0, MOST); };
  /** A piece of the ring from [g1] to [g2] grams. */
  const ring = (g1, g2, r1, r2) => {
    const p = [at(g1, r2), at(g2, r2), at(g2, r1), at(g1, r1)].map((q) => q.map((v) => round(v, 1)).join(' '));
    return `M${p[0]}A${r2} ${r2} 0 0 1 ${p[1]}L${p[2]}A${r1} ${r1} 0 0 0 ${p[3]}Z`;
  };

  const svg = stage.svg(360, 306, 'A kitchen scale with a needle on a round dial');
  // The bowl, with what is weighed in it.
  const heap = svg.add('path', { class: 'd solid plain' });
  svg.add('path', { d: 'M104 24H256Q250 58 214 60H146Q110 58 104 24Z', class: 'f', style: 'fill:color-mix(in srgb, var(--muted) 30%, var(--card))' });
  svg.add('path', { d: 'M172 60V72M188 60V72', class: 'f bold' });
  svg.add('circle', { cx: CX, cy: CY, r: R + 12, class: 'f bold', style: 'fill:var(--card)' });
  const pieces = svg.group(), lines = svg.add('path', { class: 'axis' }), longs = svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5' });
  svg.add('text', { x: CX, y: CY + 74, class: 'middle strong' }, 'grams');
  const needle = svg.add('path', { class: 'e heavy' });
  for (let g = 0; g <= MOST; g += 100) { const [x, y] = at(g, R - 37); svg.add('text', { x, y: y + 5, class: 'middle strong' }, g); }
  svg.add('circle', { cx: CX, cy: CY, r: 9, class: 'e dot' });
  const grip = svg.group();
  grip.add('circle', { r: 15, class: 'e halo' });
  grip.add('circle', { r: 10, class: 'e grip' });
  stage.drawn(() => {
    const h = grams / MOST * 20;
    svg.set(heap, { d: `M${150 - h * 2} 27Q${CX} ${14 - h * 1.3} ${210 + h * 2} 27V40H${150 - h * 2}Z` });
    svg.show(heap, grams > 0);
    let d = '', long = '';
    for (let i = 0; i <= MOST / one(); i++) { const g = i * one(), big = g % 100 === 0, p = [at(g, big ? R - 18 : R - 12), at(g, R + 2)].map((q) => q.map((v) => round(v, 1)).join(' ')); if (big) long += `M${p[0]}L${p[1]}`; else d += `M${p[0]}L${p[1]}`; }
    svg.set(lines, { d });
    svg.set(longs, { d: long });
    // The parts that are counted, from the number before the needle up to it.
    pieces.clear();
    for (let i = 0; i < Math.floor(count() + 1e-6); i++) pieces.add('path', { d: ring(below() + i * one(), below() + (i + 1) * one(), R - 12, R + 2), class: 'b area', style: `stroke:none;fill-opacity:${i % 2 ? 0.5 : 0.85}` });
    const tip = at(grams, R - 8), g = at(grams, 46);
    svg.set(needle, { d: `M${CX} ${CY}L${tip.map((v) => round(v, 1)).join(' ')}` });
    svg.set(grip.root, { transform: `translate(${round(g[0], 1)} ${round(g[1], 1)})` });
  });
  stage.numbers(() => `1 part = [b:${one()} g] | ${Number.isInteger(round(count(), 4)) ? `[a:${below()}] + ${count()} × [b:${one()}] = **${grams} g**` : 'The needle is between two lines'}`);
  stage.handle({
    at: () => at(grams, 46),
    to: (x, y) => {
      const a = Math.atan2(x - CX, CY - y) * 360 / TAU; // −180 to 180, from the top
      put((limit(a, -135, 135) + 135) / 270 * MOST);
    },
    axes: [{ label: 'The needle', min: 0, max: MOST, step: 5, get: () => grams, set: (g) => { const to = snap(g, one()); grams = limit(to === grams && g !== grams ? grams + Math.sign(g - grams) * one() : to, 0, MOST); }, say: (g) => `${g} grams` }],
  });
  stage.choice({ label: 'Parts from one number to the next', options: PARTS.map((n) => `${n} parts`), get: () => PARTS.indexOf(parts), set: (i) => { parts = PARTS[i]; } });
  const set = (p, g) => () => { parts = p; grams = g; stage.update(); };
  return {
    checks: { ten: () => !stage.held && parts === 10 && grams === 70, five: () => !stage.held && parts === 5 && grams === 160, four: () => !stage.held && parts === 4 && grams === 275 },
    solve: { ten: set(10, 70), five: set(5, 160), four: set(4, 275) },
    film: { five: async (film) => { await film.set(1, 1); await film.set(0, 160); }, four: async (film) => { await film.set(1, 2); await film.set(0, 275); } },
  };
});
