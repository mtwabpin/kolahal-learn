// Dividing by a fraction: a ribbon is cut into pieces as long as a stick, and what is left is measured in pieces too.
visual('math-ribbon-pieces', (stage) => {
  const X0 = 22, Q = 21, TOP = 118, TALL = 42, GRIP = 194; // Q is a quarter of a meter
  let long = 12, piece = 4; // both in quarters of a meter
  const X = (q) => X0 + q * Q, gcd = (a, b) => (b ? gcd(b, a % b) : a), full = () => Math.floor(long / piece), rest = () => long % piece;
  /** a / b as a formula with its whole part in front: 8 / 3 is 2⅔. */
  function mixed(a, b) {
    const g = gcd(a, b), [p, q] = [a / g, b / g], whole = Math.floor(p / q);
    return p % q ? `${whole || ''}\\frac{${p % q}}{${q}}` : String(whole);
  }
  const short = (q) => `${Math.floor(q / 4) || (q % 4 ? '' : 0)}${['', '¼', '½', '¾'][q % 4]} m`;

  const svg = stage.svg(360, 216, 'A ribbon cut into pieces, and above it a stick as long as one piece');
  const stickName = svg.add('text', { x: X0, y: 22, class: 'b strong' }), stick = svg.add('rect', { x: X0, y: 32, height: 24, rx: 4, class: 'b area bold' });
  for (let q = 0; q <= 12; q++) svg.add('line', { x1: X(q), x2: X(q), y1: TOP - 8, y2: TOP - (q % 4 ? 13 : 18), class: 'axis' });
  svg.add('line', { x1: X0, x2: X(12), y1: TOP - 8, y2: TOP - 8, class: 'axis' });
  for (let m = 0; m <= 3; m++) svg.add('text', { x: X(m * 4), y: TOP - 23, class: 'middle' }, m === 3 ? '3 m' : m);
  const cuts = svg.group(), stem = svg.add('line', { y1: TOP + TALL, y2: GRIP, class: 'a' });
  const grips = ['b', 'a'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const ribbonName = svg.add('text', { y: GRIP + 5, class: 'a strong end' });
  stage.drawn(() => {
    svg.set(stick, { width: piece * Q });
    svg.set(stickName, {}, `One piece: ${short(piece)}`);
    cuts.clear();
    for (let k = 0; k < full(); k++) {
      cuts.add('rect', { x: X(k * piece), y: TOP, width: piece * Q, height: TALL, rx: 4, class: 'a area bold' });
      cuts.add('text', { x: X((k + 0.5) * piece), y: TOP + TALL / 2 + 5, class: 'a strong middle' }, k + 1);
    }
    if (rest()) {
      const x = full() * piece;
      cuts.add('rect', { x: X(x), y: TOP, width: piece * Q, height: TALL, rx: 4, class: 'f dashed' });
      cuts.add('rect', { x: X(x), y: TOP, width: rest() * Q, height: TALL, rx: 4, class: 'c area bold' });
    }
    // Every quarter of a meter, so that the pieces can be counted in quarters.
    for (let q = 1; q < long; q++) if (q % piece) cuts.add('line', { x1: X(q), x2: X(q), y1: TOP + TALL - 9, y2: TOP + TALL - 2, class: q > full() * piece ? 'c' : 'a' });
    svg.set(stem, { x1: X(long), x2: X(long) });
    svg.set(grips[0].root, { transform: `translate(${X(piece)} 44)` });
    svg.set(grips[1].root, { transform: `translate(${X(long)} ${GRIP})` });
    svg.set(ribbonName, { x: X(long) - 22 }, `Ribbon: ${short(long)}`);
  });
  stage.numbers(() => `$\\a{${mixed(long, 4)}} \\div \\b{${mixed(piece, 4)}} = ${mixed(long, piece)}$${rest() ? ` | [c:left over: $${mixed(rest(), piece)}$ of a piece]` : ''}`);
  const setPiece = (q) => { piece = limit(Math.round(q), 1, 6); }, setLong = (q) => { long = limit(Math.round(q), 4, 12); };
  stage.handle({ at: () => [X(piece), 44], to: (x) => setPiece((x - X0) / Q), way: 'sideways',
    axes: [{ label: 'Length of a piece, in quarters of a meter', min: 1, max: 6, step: 1, get: () => piece, set: setPiece }] });
  stage.handle({ at: () => [X(long), GRIP], to: (x) => setLong((x - X0) / Q), way: 'sideways',
    axes: [{ label: 'Length of the ribbon, in quarters of a meter', min: 4, max: 12, step: 1, get: () => long, set: setLong }] });
  const set = (a, b) => () => { [long, piece] = [a, b]; stage.update(); };
  return {
    checks: { halves: () => long === 12 && piece === 2, four: () => long === 12 && piece === 3, rest: () => long === 8 && piece === 3 },
    solve: { halves: set(12, 2), four: set(12, 3), rest: set(8, 3) },
  };
});
