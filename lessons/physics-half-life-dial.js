// Half-life: 400 atoms, and a dial that a finger winds. One turn is one half-life. Each atom has a chance of its own, so which one is next
// can't be said, but half of them are gone after each turn.
visual('physics-half-life-dial', (stage) => {
  const KINDS = [['Technetium-99m', 6, 'hours'], ['Carbon-14', 5700, 'years']], ACROSS = 20, ALL = ACROSS * ACROSS, MOST = 6;
  let kind = 0, turns = 0, sample = 11, ring = null, ends = [];
  /** For each atom, after how many half-lives it decays: a chance that is the same in each moment. */
  function fresh() {
    let s = sample * 7919;
    ends = Array.from({ length: ALL }, () => { s = (s * 16807) % 2147483647; return -Math.log2(s / 2147483647); });
    [turns, ring] = [0, null];
  }
  fresh();
  const left = (t = turns) => ends.filter((e) => e > t).length;
  const time = (t = turns) => t * KINDS[kind][1];
  // Space between the thousands, as in 17 100.
  const words = (n) => (n < 10000 ? say(n, KINDS[kind][1] > 100 ? 0 : 1) : say(n, 0)).replace(n < 10000 ? /$^/ : /\B(?=(\d{3})+(?!\d))/g, ' ');

  const W = 360, H = 300, EACH = 11, X0 = 14, Y0 = 16, DX = 294, DY = 84, RIM = 46, at = (i) => [X0 + (i % ACROSS) * EACH, Y0 + Math.floor(i / ACROSS) * EACH * 1.25];
  const svg = stage.svg(W, H, 'A sample of 400 atoms, and a dial: one turn is one half-life');
  // One path for all atoms that are there, and one for what the others became.
  const gone = svg.add('path', { class: 'f', style: 'stroke-width:3.5;stroke-opacity:.55' }), here = svg.add('path', { class: 'b', style: 'stroke-width:8.5' });
  const mark = svg.add('circle', { r: 8.5, class: 'e', style: 'stroke-width:3' });
  svg.add('circle', { cx: DX, cy: DY, r: RIM, class: 'f bold' });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r = k % 3 ? 5 : 9; svg.add('line', { x1: DX + (RIM - r) * Math.sin(a), y1: DY - (RIM - r) * Math.cos(a), x2: DX + RIM * Math.sin(a), y2: DY - RIM * Math.cos(a), class: 'f' }); }
  const hand = svg.add('line', { x1: DX, y1: DY, class: 'e heavy' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  svg.add('text', { x: DX, y: 13, class: 'middle' }, 'one turn:');
  const one = svg.add('text', { x: DX, y: 158, class: 'e strong middle' });
  const tip = () => { const a = turns * TAU; return [DX + RIM * Math.sin(a), DY - RIM * Math.cos(a)]; };
  svg.add('text', { x: 246, y: 184 }, 'turns');
  svg.add('text', { x: 350, y: 184, class: 'end' }, 'atoms left');
  const rows = Array.from({ length: MOST + 1 }, (_, k) => { const y = 201 + k * 16; return [svg.add('text', { x: 246, y }, k), svg.add('text', { x: 350, y, class: 'b end' })]; });

  function draw() {
    const dot = (list) => list.map((i) => `M${at(i)[0]} ${at(i)[1]}h0`).join('') || null, index = ends.map((_, i) => i);
    svg.set(here, { d: dot(index.filter((i) => ends[i] > turns)) });
    svg.set(gone, { d: dot(index.filter((i) => ends[i] <= turns)) });
    svg.show(mark, ring !== null);
    if (ring !== null) svg.set(mark, { cx: at(ring)[0], cy: at(ring)[1] });
    const [x, y] = tip();
    svg.set(hand, { x2: x, y2: y });
    for (const e of grip) svg.set(e, { cx: x, cy: y });
    svg.set(one, {}, `${words(KINDS[kind][1])} ${KINDS[kind][2]}`);
    rows.forEach(([n, count], k) => { const on = k <= turns + 1e-6; svg.show(n, on); svg.show(count, on); if (on) svg.set(count, {}, left(k)); });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${words(time())} ${KINDS[kind][2]}** | [b:${left()}] of ${ALL} left${ring === null ? '' : ` | ${ends[ring] > turns ? 'the ringed one is still there' : 'the ringed one has decayed'}`}`);
  const set = (t) => { const near = Math.round(t); turns = limit(Math.abs(t - near) < 0.03 ? near : snap(t, 0.01), 0, MOST); };
  stage.handle({
    at: tip,
    // The hand follows the finger around, from where it is by the shorter way.
    to: (x, y) => { const a = Math.atan2(x - DX, DY - y) / TAU, by = a - turns; set(turns + by - Math.round(by)); },
    axes: [{ label: 'Turns of the dial', min: 0, max: MOST, step: 0.05, get: () => turns, set, say: (t) => `${say(t)} half-lives, ${left(t)} atoms left` }],
  });
  stage.tap((x, y) => {
    // The nearest one that is still there: the dots are smaller than a finger.
    const far = (i) => Math.hypot(at(i)[0] - x, at(i)[1] - y), near = ends.reduce((best, e, i) => (e > turns && far(i) < (best < 0 ? 24 : far(best)) ? i : best), -1);
    if (near < 0) return;
    ring = near;
    stage.update();
  });
  stage.choice({ label: 'The atoms', options: KINDS.map(([n]) => n), get: () => kind, set: (i) => { if (i !== kind) { kind = i; fresh(); } } });
  stage.buttons([['400 new atoms', () => { sample++; fresh(); }]]);
  /** One that will live a while from now, but not long. */
  const candidate = () => ends.findIndex((e, i) => e > turns + 0.6 && e < turns + 0.9 && i % ACROSS > 6 && i > 80);
  return {
    checks: { half: () => turns === 1, one: () => ring !== null && ends[ring] <= turns, wood: () => kind === 1 && turns === 3 },
    solve: {
      half: () => { set(1); stage.update(); },
      one: () => { if (turns > 4) set(1); ring = candidate(); set(ends[ring] + 0.1); stage.update(); },
      wood: () => { if (kind !== 1) { kind = 1; fresh(); } set(3); stage.update(); },
    },
    film: { one: async (film) => { const i = candidate(); await film.tap(...at(i)); await film.set(0, round(ends[i] + 0.1, 2)); } },
  };
});
