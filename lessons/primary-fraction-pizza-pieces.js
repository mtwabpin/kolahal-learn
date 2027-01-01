// Fractions with the same parts: pieces of a pizza go from one plate to the other. Each stays an eighth, only their number changes.
visual('primary-fraction-pizza-pieces', (stage) => {
  const N = 8, R = 74, PLATES = [[92, 94], [268, 94]];
  // Adding: 3 pieces lie on the left plate and the other 5 on the right. Taking away: 7 lie on the left.
  const WAYS = [{ name: 'Add', start: 3, most: 5, sign: '+' }, { name: 'Take away', start: 7, most: 7, sign: '-' }];
  let way = 0, moved = 0, pull = null; // pull is the piece that a finger has, and where
  const left = () => WAYS[way].start + (way ? -moved : moved);
  /** The pieces in the order in which they are moved. Each has a place of its own in the circle, on both plates. */
  const order = (n) => (way ? 6 - n : 3 + n);
  const plateOf = (piece) => { for (let n = 0; n < WAYS[way].most; n++) if (order(n) === piece) return n < moved === !way ? 0 : 1; return 0; };
  const grip = (piece, plate) => { const a = (piece + 0.5) / N * TAU - TAU / 4; return [PLATES[plate][0] + 46 * Math.cos(a), PLATES[plate][1] + 46 * Math.sin(a)]; };
  const setMoved = (n) => { moved = limit(Math.round(n), 0, WAYS[way].most); pull = null; };

  const svg = stage.svg(360, 236, 'Two plates with pieces of a pizza that was cut into 8 equal pieces');
  for (const [x, y] of PLATES) {
    svg.add('circle', { cx: x, cy: y, r: 84, style: 'fill:var(--line);fill-opacity:.35;stroke:var(--line);stroke-width:2' });
    svg.add('circle', { cx: x, cy: y, r: R + 1, class: 'f dashed' });
  }
  const food = svg.group(), below = svg.group();
  const point = (a, r) => `${round(r * Math.cos(a), 1)} ${round(r * Math.sin(a), 1)}`;
  const from = (piece) => piece / N * TAU - TAU / 4, SLICE = TAU / N;
  function fraction(x, y, p, q, c) {
    below.add('text', { x, y: y - 6, class: `${c} strong middle`, style: 'font-size:19px' }, p);
    below.add('line', { x1: x - 11, x2: x + 11, y1: y, y2: y, class: c, style: 'stroke-width:2' });
    below.add('text', { x, y: y + 19, class: `${c} strong middle`, style: 'font-size:19px' }, q);
  }
  const grips = [0, 1].map((i) => { const g = svg.group({ class: 'b' }); if (!i) g.add('circle', { r: 14, class: 'halo' }); g.add('circle', { r: i ? 5 : 8, class: 'grip' }); return g; });
  let handles = null;
  stage.drawn(() => {
    // Let go: the piece lies on the plate that is nearer.
    if (pull && !stage.held) { if ((pull.x > 180 ? 1 : 0) !== plateOf(pull.piece)) moved += pull.step; pull = null; }
    food.clear();
    const there = way ? 7 : 8, list = Array.from({ length: there }, (_, i) => i).sort((i, j) => (i === pull?.piece) - (j === pull?.piece));
    for (const i of list) {
      const a = from(i) + 0.02, b = a + SLICE - 0.04, own = way ? plateOf(i) === 1 : i >= 3, [hx, hy] = grip(i, 0);
      const [x, y] = i === pull?.piece ? [pull.x - hx + PLATES[0][0], pull.y - hy + PLATES[0][1]] : PLATES[plateOf(i)], g = food.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})`, class: own ? 'b' : 'a' });
      g.add('path', { d: `M0 0L${point(a, R)}A${R} ${R} 0 0 1 ${point(b, R)}Z`, style: 'fill:var(--card);stroke:none' });
      g.add('path', { d: `M0 0L${point(a, R)}A${R} ${R} 0 0 1 ${point(b, R)}Z`, class: 'area bold' });
      g.add('path', { d: `M${point(a + 0.06, R - 4)}A${R - 4} ${R - 4} 0 0 1 ${point(b - 0.06, R - 4)}`, style: 'stroke-width:5;stroke-opacity:.6' });
    }
    below.clear();
    fraction(92, 206, left(), N, '');
    below.add('text', { x: 238, y: 211, class: 'middle strong' }, 'One piece:');
    fraction(298, 206, 1, N, '');
    grips.forEach((g, i) => {
      const piece = held(i);
      svg.show(g, piece !== null);
      if (piece !== null) { const [x, y] = place(i); g.root.setAttribute('transform', `translate(${round(x, 1)} ${round(y, 1)})`); }
    });
    handles?.forEach((h, i) => h.show(held(i) !== null));
  });
  /** What a grip holds: the first one the next piece, and the second the one that was moved last, to put it back. */
  function held(i) { return i ? (moved > 0 ? order(moved - 1) : null) : moved < WAYS[way].most ? order(moved) : null; }
  function place(i) { const piece = held(i) ?? order(0); return pull?.piece === piece ? [pull.x, pull.y] : grip(piece, plateOf(piece)); }
  const line = stage.numbers(() => `$${way ? '\\a{\\frac{7}{8}}' : '\\a{\\frac{3}{8}}'} ${WAYS[way].sign} \\b{\\frac{${moved}}{8}} = \\frac{${left()}}{8}${left() === 8 ? ' = 1' : ''}$`);
  line.style.cssText += 'font-size:22px;line-height:56px';
  handles = [0, 1].map((i) => stage.handle({
    at: () => place(i),
    to: (x, y) => { const piece = pull?.piece ?? held(i); pull = { piece, step: i ? -1 : 1, x: limit(x, 30, 330), y: limit(y, 30, 170) }; },
    axes: i ? [] : [{ label: 'Pieces that were moved', min: 0, max: 7, step: 1, get: () => moved, set: setMoved, say: () => `${left()} eighths on the left plate` }],
  }));
  stage.choice({ label: 'What to do', options: WAYS.map(({ name }) => name), get: () => way, set: (i) => { if (i !== way) { way = i; moved = 0; pull = null; } } });
  stage.update();
  const set = (w, n) => () => { way = w; setMoved(n); stage.update(); };
  /** The film: a finger carries one piece after another. */
  const carry = async (film, n, seconds) => { for (let k = 0; k < n; k++) { const piece = held(0), to = plateOf(piece) ? 0 : 1; await film.move(grip(piece, 1 - to), grip(piece, to), seconds); } };
  return {
    checks: { two: () => !way && moved === 2, whole: () => !way && moved === 5, four: () => way === 1 && moved === 4 },
    solve: { two: set(0, 2), whole: set(0, 5), four: set(1, 4) },
    film: {
      two: (film) => carry(film, 2, 1),
      whole: (film) => carry(film, 3, 0.8),
      four: async (film) => { await film.press('Take away'); await carry(film, 4, 0.6); },
    },
  };
});
