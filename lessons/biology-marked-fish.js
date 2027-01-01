// Catch, mark, catch again: a boat pulls a net through a lake whose fish can't be seen. The marked ones in the second
// catch tell how many there are.
visual('biology-marked-fish', (stage) => {
  const COUNT = 200, FULL = 40, LEFT = 20, RIGHT = 340, SURFACE = 52, BED = 196;
  // Chance from a fixed start, so that it goes the same way each time the lesson is opened.
  let seed = 7;
  const random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const fish = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, marked: false, side: 1 }));
  let boat = LEFT + 10, caught = [], marked = 0, mixed = true, estimates = [], wrong = null;
  const swim = (f, from = LEFT, to = RIGHT) => { f.x = from + random() * (to - from); f.y = SURFACE + 14 + random() * (BED - SURFACE - 24); f.side = random() < 0.5 ? 1 : -1; };
  const mix = () => { fish.forEach((f) => swim(f)); mixed = true; caught = []; };
  mix();

  const full = () => caught.length === FULL, again = () => caught.filter((f) => f.marked).length;
  const estimate = () => marked * caught.length / again();
  /** The net goes from where the boat was to x, and takes the fish on its way until it is full. */
  function sail(x) {
    const to = limit(x, LEFT, RIGHT), step = Math.sign(to - boat);
    while (boat !== to && !full()) {
      const next = Math.abs(to - boat) < 2 ? to : boat + 2 * step, [a, b] = [Math.min(boat, next), Math.max(boat, next)];
      for (const f of fish) if (f.x >= a && f.x <= b && !caught.includes(f) && !full()) caught.push(f);
      boat = next;
    }
    boat = to;
    if (full() && marked && !counted) {
      counted = true;
      if (again()) { if (mixed) estimates.push(estimate()); else wrong = estimate(); }
    }
  }
  let counted = false;
  /** Marks the catch and puts it back. Done again, it takes the old marks off first, so that there are always 40. */
  function mark() {
    if (!full()) return;
    for (const f of fish) f.marked = false;
    for (const f of caught) { f.marked = true; swim(f, Math.max(LEFT, boat - 40), Math.min(RIGHT, boat + 40)); } // they go back where the boat is
    marked = FULL;
    mixed = counted = false;
    caught = [];
  }
  /** The fish of the last catch go back, and all swim about for a day. */
  const day = () => { mix(); counted = false; };
  const back = () => { caught.length = 0; for (const f of fish) { f.marked = false; } marked = 0; estimates = []; wrong = null; counted = false; mix(); };

  const svg = stage.svg(360, 322, 'A lake with a boat and a net, the fish of the last catch, and the results on a line');
  const water = svg.add('rect', { x: 2, y: SURFACE, width: 356, height: BED - SURFACE, rx: 18, class: 'a area plain' });
  const hidden = svg.add('text', { x: 180, y: 130, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'The water is murky');
  const swimmers = svg.group();
  const net = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' }), mesh = svg.add('path', { class: 'f' });
  const hull = svg.add('path', { d: 'M-26 -13H26L18 2H-18ZM-4 -13V-30H8V-13', style: 'fill:color-mix(in srgb, var(--accent) 35%, var(--card));stroke:var(--accent);stroke-width:2' });
  const grip = [svg.add('circle', { cy: SURFACE - 6, r: 14, class: 'e halo' }), svg.add('circle', { cy: SURFACE - 6, r: 8, class: 'e grip' })];
  const deck = svg.group();
  // The line of results, from 0 to 400 fish.
  const LINE = 292, N = (v) => 24 + Math.min(v, 400) * 0.78;
  svg.add('path', { d: `M${N(0)} ${LINE}H${N(400)}${[0, 100, 200, 300, 400].map((v) => `M${N(v)} ${LINE}v5`).join('')}`, class: 'axis' });
  for (const v of [0, 100, 200, 300, 400]) svg.add('text', { x: N(v), y: LINE + 20, class: 'middle' }, v);
  const truth = svg.group();
  truth.add('path', { d: `M${N(COUNT)} ${LINE - 24}V${LINE + 4}`, class: 'd heavy' });
  const results = svg.group();
  const shape = (x, y, s, k = 1) => `M${x + 7 * s * k} ${y}C${x + 2 * s * k} ${y - 5 * k} ${x - 3 * s * k} ${y - 4 * k} ${x - 4 * s * k} ${y}L${x - 8 * s * k} ${y - 4 * k}V${y + 4 * k}L${x - 4 * s * k} ${y}C${x - 3 * s * k} ${y + 4 * k} ${x + 2 * s * k} ${y + 5 * k} ${x + 7 * s * k} ${y}Z`;

  const known = () => estimates.length >= 5;
  function draw() {
    svg.set(hull, { transform: `translate(${boat} ${SURFACE})` });
    for (const c of grip) svg.set(c, { cx: boat });
    const w = 5 + caught.length * 0.35;
    svg.set(net, { d: `M${boat} ${SURFACE + 2}V${BED - 6}` });
    svg.set(mesh, { d: Array.from({ length: 9 }, (_, i) => `M${boat - w} ${SURFACE + 14 + i * 15}L${boat + w} ${SURFACE + 24 + i * 15}M${boat + w} ${SURFACE + 14 + i * 15}L${boat - w} ${SURFACE + 24 + i * 15}`).join('') });
    swimmers.clear();
    svg.show(hidden, !known() && mixed);
    svg.show(truth, known());
    // Seen are only the marked ones right after they went back, and all when the result is known.
    for (const f of fish) if (!caught.includes(f) && (known() || (f.marked && !mixed))) swimmers.add('path', { d: shape(f.x, f.y, f.side, 0.8), class: f.marked ? 'b solid' : 'f solid', style: 'stroke:none' });
    deck.clear();
    for (let i = 0; i < FULL; i++) {
      const x = 16 + 17.2 * (i % 20), y = 213 + 20 * Math.floor(i / 20), f = caught[i];
      if (!f) deck.add('circle', { cx: x, cy: y, r: 1.5, class: 'f solid', style: 'stroke:none' });
      else deck.add('path', { d: shape(x, y, 1, 0.95), class: f.marked ? 'b' : 'f', style: `fill:${f.marked ? 'var(--c)' : 'color-mix(in srgb, var(--c) 30%, var(--card))'}` });
      if (f?.marked) deck.add('path', { d: `M${x} ${y - 5}v-4`, class: 'b bold' });
    }
    results.clear();
    const high = {};
    for (const e of estimates.slice(-12)) { const k = Math.round(N(e) / 9), n = high[k] = (high[k] ?? 0) + 1; results.add('circle', { cx: N(e), cy: LINE - 9 * n + 1, r: 4.5, class: 'e dot' }); }
    if (wrong) results.add('path', { d: `M${N(wrong) - 5} ${LINE - 15}l10 10m0 -10l-10 10`, class: 'c bold' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (!marked) return full() ? `The net is full: **${FULL}** fish` : `**${caught.length}** of ${FULL} fish in the net`;
    if (!full()) return `40 fish are [b:marked] | ${caught.length} of ${FULL} in the net`;
    return `**${again()}** of ${FULL} are [b:marked]${again() ? ` | 40 · 40 ÷ ${again()} ${is(estimate(), 0)}` : ""}`;
  });
  stage.handle({
    way: 'sideways', at: () => [boat, SURFACE - 6], to: sail,
    axes: [{ label: 'The boat', min: LEFT, max: RIGHT, step: 10, get: () => boat, set: sail, say: () => `${caught.length} fish in the net` }],
  });
  stage.buttons([['Mark all 40', mark], ['A day passes', () => { if (marked) day(); else mix(); }], ['Start again', back]]);

  const fill = () => { for (let i = 0; i < 8 && !full(); i++) sail(boat > 180 ? LEFT : RIGHT); };
  const marking = () => { back(); fill(); mark(); };
  const near = () => { for (let i = 0, c = boat; i < 12 && !full(); i++) sail(c + (i % 2 ? -1 : 1) * Math.min(20 + 8 * i, 60)); };
  const over = async (f) => { while (!full()) await f.move([boat, SURFACE - 6], [boat > 180 ? LEFT + 10 : RIGHT - 10, SURFACE - 6], 0.9, sail); };
  return {
    checks: {
      soon: () => marked > 0 && !mixed && full() && again() >= 12,
      count: () => estimates.length >= 1 && mixed && full(),
      five: () => estimates.length >= 5 && full(),
    },
    solve: {
      soon: () => { marking(); near(); stage.update(); },
      count: () => { if (!marked) marking(); day(); fill(); stage.update(); },
      five: () => { if (!marked) marking(); while (estimates.length < 5) { day(); fill(); } stage.update(); },
    },
    film: {
      soon: async (f) => { await over(f); await f.press('Mark all 40', 0.4); const c = boat; for (let i = 0; !full() && i < 8; i++) await f.move([boat, SURFACE - 6], [limit(c + (i % 2 ? -1 : 1) * 45, LEFT, RIGHT), SURFACE - 6], 0.5, sail); },
      count: async (f) => { await f.press('A day passes', 0.3); await over(f); await f.wait(0.5); },
      // Two more catches are shown, and solve does the others.
      five: async (f) => { for (let i = 0; i < 2; i++) { await f.press('A day passes', 0.1); while (!full()) await f.move([boat, SURFACE - 6], [boat > 180 ? LEFT + 10 : RIGHT - 10, SURFACE - 6], 0.5, sail); } await f.wait(0.6); },
    },
  };
});
