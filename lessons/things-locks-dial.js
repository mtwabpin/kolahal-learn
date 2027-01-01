// A combination lock with a dial: three rings with a gap each. The dial carries the outer one, and a peg pushes the next ring after almost a full turn. Here the rings lie inside each other so that all can be seen.
visual('things-locks-dial', (stage) => {
  // Angles are in marks of the dial, 20 to a turn, clockwise. A peg and the next ring's peg are 1 mark wide each: so there is room for 18 marks between push and push.
  const MARKS = 20, ROOM = 18, A = 5, B = 8, GAP = 11; // these give the numbers 15, 4, 11
  let dial = 0, middle = A + 7, inner = A + 7 + B + 9, moved = 0;
  const wrap = (v) => ((v % MARKS) + MARKS) % MARKS, number = () => wrap(-dial);
  /** Turns the dial to [to]. Each ring goes along only when a peg pushes it. */
  function turn(to) {
    const before = inner;
    dial = to;
    middle = limit(middle, dial + A + 1, dial + A + 1 + ROOM);
    inner = limit(inner, middle + B + 1, middle + B + 1 + ROOM);
    moved += Math.max(0, inner - before);
  }
  const ready = () => [inner, middle, dial + GAP].map((v) => wrap(v) === 0), open = () => ready().every(Boolean);

  const W = 360, H = 328, CX = 180, CY = 168, DEG = 360 / MARKS, RINGS = [[40, 58, 'a'], [66, 84, 'b'], [92, 110, 'e']], KNOB = 149;
  const svg = stage.svg(W, H, 'A dial with twenty numbers and three rings inside it, each with a gap');
  const at = (r, marks) => { const a = (marks * DEG - 90) / 360 * TAU; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const p = (r, marks) => at(r, marks).map((v) => round(v, 1)).join(' ');
  /** A ring from [r1] to [r2] without the piece of [wide] marks around its top. */
  const band = (r1, r2, wide, from = wide / 2, to = MARKS - wide / 2) => `M${p(r2, from)}A${r2} ${r2} 0 ${to - from > MARKS / 2 ? 1 : 0} 1 ${p(r2, to)}L${p(r1, to)}A${r1} ${r1} 0 ${to - from > MARKS / 2 ? 1 : 0} 0 ${p(r1, from)}Z`;
  const spin = (marks) => `rotate(${round(marks * DEG, 2)} ${CX} ${CY})`;
  const plate = svg.group();
  plate.add('circle', { cx: CX, cy: CY, r: 137, class: 'f area' });
  plate.add('circle', { cx: CX, cy: CY, r: 111, style: 'fill:var(--card);stroke:none' });
  for (let k = 0; k < MARKS; k++) {
    plate.add('path', { d: `M${p(137, k)}L${p(131, k)}`, class: 'f bold' });
    const [x, y] = at(121, k);
    plate.add('text', { x, y: y + 4.5, class: 'middle strong', style: 'stroke:none;font-size:13px' }, k).dataset.k = k;
  }
  const words = [...plate.root.querySelectorAll('text')];
  const rings = RINGS.map(([r1, r2, c], i) => { const g = svg.group(); g.add('path', { d: band(r1, r2, [4.6, 3, 2.2][i]), class: `${c} area bold` }); return g; });
  // The pegs, each in the frame of its own ring, where 0 is the gap. A peg reaches its neighbor when it is 1 mark before or behind it.
  const peg = (g, r1, r2, marks, c) => g.add('path', { d: band(r1, r2, 0, marks - 0.5, marks + 0.5), class: `${c} solid` }), TAB = 10, TAB2 = 9;
  peg(rings[2], 85, 92, A + TAB - GAP, 'e'); peg(rings[1], 84, 91, TAB, 'b'); peg(rings[1], 59, 66, B + TAB2, 'b'); peg(rings[0], 58, 65, TAB2, 'a');
  // The bar lies across all three rings, and falls in when the three gaps are under it.
  const bar = svg.add('rect', { x: CX - 7, y: CY - 112, width: 14, height: 76, rx: 3 }), sign = svg.add('text', { x: CX, y: CY + 5, class: 'middle strong' });
  svg.add('path', { d: `M${CX - 8} ${CY - 156}H${CX + 8}L${CX} ${CY - 142}Z`, class: 'd solid' });
  const arm = svg.add('path', { class: 'f heavy' }), grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];

  function draw() {
    svg.set(plate.root, { transform: spin(dial) });
    words.forEach((w, k) => { const [x, y] = at(121, k); svg.set(w, { transform: `rotate(${round(-dial * DEG, 2)} ${round(x, 2)} ${round(y, 2)})` }); });
    svg.set(rings[0].root, { transform: spin(inner) });
    svg.set(rings[1].root, { transform: spin(middle) });
    svg.set(rings[2].root, { transform: spin(dial + GAP) });
      svg.set(bar, { class: open() ? 'd solid' : 'f', style: open() ? null : 'fill:var(--card);fill-opacity:.55' });
    svg.set(sign, { class: `middle strong ${open() ? 'd' : ''}` }, open() ? 'open' : 'shut');
    const [x, y] = at(KNOB, dial + 5);
    svg.set(arm, { d: `M${p(137, dial + 5)}L${p(KNOB, dial + 5)}` });
    for (const g of grip) svg.set(g, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const near = (v) => dial + ((((v - dial) % MARKS) + MARKS * 1.5) % MARKS) - MARKS / 2;
  stage.handle({
    at: () => at(KNOB, dial + 5), to: (x, y) => turn(Math.round(near(((Math.atan2(y - CY, x - CX) / TAU) * MARKS)))),
    axes: [{ label: 'Turn the dial', min: -100, max: 100, step: 1, get: () => dial, set: (v) => turn(Math.round(v)), say: () => `${number()} at the top` }],
  });
  stage.numbers(() => `at the top: **${number()}** | gaps up: ${['[a:inner]', '[b:middle]', '[e:outer]'].filter((_, i) => ready()[i]).join(', ') || 'none'}`);
  /** A ring that only passes by with the finger on the dial doesn't count. */
  const still = () => moved >= 2 && !stage.held;
  /** Turns on, clockwise (1) or back (−1), until [done]. */
  const until = (way, done) => { for (let k = 0; k < 80 && !done(); k++) turn(dial + way); return dial; };
  const first = () => { turn(dial + 40); return until(1, () => ready()[0]); }, second = () => { first(); return until(-1, () => ready()[1] && ready()[0] && middle === dial + A + 1 + ROOM); };
  /** The film finds how far to turn in a try, and then turns so far. */
  const far = (way, done) => { const save = [dial, middle, inner, moved], to = until(way, done); [dial, middle, inner, moved] = save; return to; };
  return {
    checks: { along: () => moved >= 2, first: () => still() && ready()[0], second: () => still() && ready()[0] && ready()[1], open: () => still() && open() },
    solve: {
      along: () => { until(1, () => moved >= 2); stage.update(); }, first: () => { until(1, () => moved >= 2 && ready()[0]); stage.update(); },
      second: () => { second(); stage.update(); }, open: () => { second(); until(1, open); stage.update(); },
    },
    film: {
      along: (film) => film.set(0, far(1, () => moved >= 2)), first: (film) => film.set(0, far(1, () => moved >= 2 && ready()[0])),
      second: (film) => film.set(0, far(-1, () => ready()[0] && ready()[1])), open: (film) => film.set(0, far(1, open)),
    },
  };
});
