// A crystal that conducts a little: silicon atoms with their bonds, between the ends of a battery. Heat breaks bonds. An atom of
// phosphorus or boron, dropped in the place of a silicon atom, brings an electron too many, or leaves a hole.
visual('physics-doped-crystal', (stage) => {
  const COLS = 6, ROWS = 4, STEP = 48, LEFT = 60, TOP = 34, W = 360, H = 306, TRAY = 268;
  const site = (i) => [LEFT + (i % COLS) * STEP, TOP + Math.floor(i / COLS) * STEP];
  // Where each loose atom is: a place in the crystal, or -1 for the tray. While a finger has it, spot is where that is.
  const loose = [
    { name: 'P', long: 'phosphorus', color: 'a', home: [118, TRAY], place: -1, spot: null },
    { name: 'B', long: 'boron', color: 'c', home: [242, TRAY], place: -1, spot: null },
  ];
  const [donor, taker] = loose;
  let warm = 20, time = 0.35;
  /** How many bonds in the picture are broken by heat. Only a few are drawn: it stands for a growing number. */
  const pairs = () => (warm < 60 ? 0 : warm < 110 ? 1 : warm < 160 ? 2 : 3);
  const extra = () => (donor.place >= 0) - (taker.place >= 0);
  const free = () => pairs() + Math.max(0, extra()), holes = () => pairs() + Math.max(0, -extra());

  const svg = stage.svg(W, H, 'A piece of a silicon crystal between the plus and the minus end of a battery, and two loose atoms below');
  svg.add('rect', { x: 34, y: 8, width: 292, height: 196, rx: 10, class: 'f area plain', style: 'fill-opacity:.12' });
  for (const [x, t, c] of [[14, '+', 'c'], [346, '−', 'a']]) {
    svg.add('rect', { x: x - 13, y: 66, width: 26, height: 80, rx: 6, class: `${c} area` });
    svg.add('text', { x, y: 111, class: 'middle strong' }, t);
  }
  const bonds = svg.group(), atoms = Array.from({ length: COLS * ROWS }, (_, i) => {
    const [x, y] = site(i);
    return [svg.add('circle', { cx: x, cy: y, r: 11, class: 'f solid', style: 'stroke:var(--card);stroke-width:2' }), svg.add('text', { x, y: y + 4, class: 'on middle', style: 'font-size:11px' }, 'Si')];
  });
  const moving = svg.group();
  svg.add('text', { x: 118, y: TRAY + 34, class: 'a middle' }, '5 outer electrons');
  svg.add('text', { x: 242, y: TRAY + 34, class: 'c middle' }, '3 outer electrons');
  for (const l of loose) svg.add('circle', { cx: l.home[0], cy: l.home[1], r: 14, class: `${l.color} dashed` });
  const sign = svg.add('text', { x: W / 2, y: 226, class: 'middle' });
  const shapes = loose.map((l) => [svg.add('circle', { r: 17, class: `${l.color} halo` }), svg.add('circle', { r: 12, class: `${l.color} grip` }), svg.add('text', { class: 'on middle strong', style: 'fill:var(--card)' }, l.name)]);
  const at = (l) => l.spot ?? (l.place >= 0 ? site(l.place) : l.home);

  /** Where the holes are: one in each of some rows, going from bond to bond toward minus. Bond 0 is that to the left end. */
  const gaps = () => Array.from({ length: holes() }, (_, k) => { const n = [1, 3, 4, 2][k] + time * 0.9; return { row: [2, 0, 3, 1][k], bond: Math.floor(n) % (COLS + 1), jump: n % 1 }; });
  function draw() {
    const all = gaps();
    bonds.clear();
    moving.clear();
    const bar = (x1, y1, x2, y2, gap) => {
      bonds.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: gap ? 'c dashed' : 'grid', style: gap ? null : 'stroke-width:3' });
      const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2], across = y1 === y2;
      for (const s of [-1, 1]) {
        if (gap && s > 0) moving.add('circle', { cx: x + (across ? 5 : 0), cy: y + (across ? 0 : 5), r: 5.5, class: 'c bold', style: 'fill:var(--card)' });
        else moving.add('circle', { cx: x + (across ? s * 5 : 0), cy: y + (across ? 0 : s * 5), r: 3, class: 'f solid plain' });
      }
    };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const y = TOP + r * STEP, x1 = c ? LEFT + (c - 1) * STEP + 11 : 34, x2 = c < COLS ? LEFT + c * STEP - 11 : 326, gap = all.find((g) => g.row === r && g.bond === c);
      if (c && c < COLS) bar(x1, y, x2, y, gap); else { bonds.add('path', { d: `M${x1} ${y}H${x2}`, class: 'grid', style: 'stroke-width:3' }); if (gap) moving.add('circle', { cx: (x1 + x2) / 2, cy: y, r: 5.5, class: 'c bold', style: 'fill:var(--card)' }); }
      if (c < COLS && r < ROWS - 1) bar(LEFT + c * STEP, y + 11, LEFT + c * STEP, y + STEP - 11);
      // The electron of the next bond is about to jump in: that is how a hole moves on.
      if (gap && c < COLS && gap.jump > 0.55) { const x = LEFT + c * STEP, a = moving.arrow('f'); a.to(x + 15, y - 14, x - 15, y - 14, 8); }
    }
    for (let k = 0; k < free(); k++) {
      const x = 322 - ((k * 97 + 120 + time * 34) % 284), y = TOP + STEP * ([1, 0, 2, 1][k] + 0.5) + 5 * Math.sin(time * 3 + k * 2);
      moving.add('circle', { cx: x, cy: y, r: 7, class: 'a dot' });
      moving.add('path', { d: `M${x - 3} ${y}h6`, style: 'stroke:var(--card);stroke-width:2' });
      moving.arrow('a').to(x - 9, y, x - 25, y, 8);
    }
    atoms.forEach((pair, i) => { for (const e of pair) svg.show(e, !loose.some((l) => l.place === i && !l.spot)); });
    loose.forEach((l, k) => {
      const [x, y] = at(l);
      for (const e of shapes[k].slice(0, 2)) svg.set(e, { cx: x, cy: y });
      svg.set(shapes[k][2], { x, y: y + 5 });
    });
    svg.set(sign, {}, free() || holes() ? '' : 'every electron is held in a bond');
  }
  stage.drawn(draw);
  stage.numbers(() => `${free() || holes() ? '**Conducts**' : '**Nearly no current**'} | [a:free electrons] ${free()} | [c:holes] ${holes()}`);
  /** The nearest place of the crystal for a loose atom at x, y, or -1. */
  function nearest(x, y, other) {
    let best = -1, least = 30;
    for (let i = 0; i < COLS * ROWS; i++) { const [sx, sy] = site(i), d = Math.hypot(sx - x, sy - y); if (d < least && other.place !== i) [best, least] = [i, d]; }
    return best;
  }
  function drop(l) { if (l.spot) { l.place = nearest(...l.spot, l === donor ? taker : donor); l.spot = null; } }
  let filmed = false; // while the film carries an atom
  // A handle calls for an update when the finger lifts: then the atom falls into place.
  // First in the list, so that the line of numbers sees it already.
  stage.again.unshift(() => { if (!stage.held && !filmed && loose.some((l) => l.spot)) { loose.forEach(drop); draw(); } });
  loose.forEach((l) => stage.handle({
    at: () => at(l),
    to: (x, y) => { l.spot = [limit(x, 14, W - 14), limit(y, 14, H - 30)]; l.place = -1; },
    axes: [{ label: `Atom of ${l.long}: its place in the crystal, 0 for outside`, min: 0, max: COLS * ROWS, step: 1, get: () => l.place + 1, set: (v) => { const p = Math.round(v) - 1, o = l === donor ? taker : donor; l.spot = null; l.place = p >= 0 && p === o.place ? -1 : p; }, say: (v) => (v ? `in the crystal, place ${v}` : 'outside') }],
  }));
  stage.slider({ label: 'Heat', color: 'b', min: -40, max: 200, step: 10, get: () => warm, set: (v) => { warm = v; }, say: (v) => `${say(v, 0)} °C` });
  stage.motion((s) => { time += s; draw(); });
  /** For the film: a finger carries the atom [l] to the place [i], or out of the crystal with -1. */
  const carry = async (film, l, i) => {
    filmed = true;
    await film.move(at(l), i < 0 ? l.home : site(i), 1.1, (x, y) => { l.spot = [x, y]; l.place = -1; });
    filmed = false;
    drop(l);
    stage.update();
  };
  const set = (w, p, b) => () => { warm = w; for (const l of loose) l.spot = null; donor.place = p; taker.place = b; stage.update(); };
  return {
    checks: {
      warm: () => pairs() > 0 && donor.place < 0 && taker.place < 0 && !loose.some((l) => l.spot),
      donor: () => !pairs() && donor.place >= 0 && taker.place < 0,
      taker: () => !pairs() && taker.place >= 0 && donor.place < 0,
      both: () => !pairs() && taker.place >= 0 && donor.place >= 0,
    },
    solve: { warm: set(80, -1, -1), donor: set(20, 8, -1), taker: set(20, -1, 15), both: set(20, 8, 15) },
    film: {
      donor: async (film) => { await film.set(2, 20); await carry(film, donor, 8); },
      taker: async (film) => { await carry(film, donor, -1); await carry(film, taker, 15); },
      both: async (film) => { await carry(film, donor, 8); },
    },
  };
});
