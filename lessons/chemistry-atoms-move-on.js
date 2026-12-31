// A reaction as moving atoms: a finger takes them out of the molecules above and puts them into the empty places below.
visual('chemistry-atoms-move-on', (stage) => {
  // Each molecule: its name, where the name stands, its atoms, and its bonds as [atom, atom, how many].
  const H2 = (x) => ({ name: 'hydrogen', x, atoms: [['H', x, 46], ['H', x, 96]], bonds: [[0, 1, 1]] });
  const O2 = (x) => ({ name: 'oxygen', x, atoms: [['O', x, 46], ['O', x, 96]], bonds: [[0, 1, 2]] });
  const water = (x, w = 30) => ({ name: 'water', x, atoms: [['O', x, 208], ['H', x - w, 250], ['H', x + w, 250]], bonds: [[0, 1, 1], [0, 2, 1]] });
  const methane = { name: 'methane', x: 75, atoms: [['C', 75, 71], ['H', 39, 35], ['H', 111, 35], ['H', 39, 107], ['H', 111, 107]], bonds: [1, 2, 3, 4].map((k) => [0, k, 1]) };
  const dioxide = { name: 'carbon dioxide', x: 76, atoms: [['C', 76, 229], ['O', 26, 229], ['O', 126, 229]], bonds: [[0, 1, 2], [0, 2, 2]] };
  const SCENES = [
    { before: [H2(60), H2(150), O2(280)], after: [water(100), water(260)] },
    { before: [methane, O2(205), O2(295)], after: [dioxide, water(207, 25), water(307, 25)] },
  ];
  const LOOKS = { H: ['c', 13], O: ['a', 17], C: ['f', 17] }, NAMES = { H: 'Hydrogen', O: 'Oxygen', C: 'Carbon' };
  const W = 360, H = 296, NEAR = 46;
  let scene = 0, atoms = [], slots = [];

  const flat = (list) => list.flatMap((m, molecule) => m.atoms.map(([what, x, y]) => ({ what, x, y, molecule })));
  /** Every atom back where it comes from. at is the place below that it is in, or null. */
  function begin(k) {
    scene = k;
    atoms = flat(SCENES[k].before).map((a) => ({ ...a, at: null, finger: null }));
    slots = flat(SCENES[k].after);
  }
  begin(0);
  const inSlot = (i) => atoms.find((a) => a.at === i && !a.finger);
  const free = (a, i) => slots[i].what === a.what && !atoms.some((b) => b !== a && b.at === i);
  const whole = (m) => slots.every((s, i) => s.molecule !== m || inSlot(i));
  const all = () => slots.every((_, i) => inSlot(i));
  const spot = (a) => a.finger ?? (a.at === null ? [a.x, a.y] : [slots[a.at].x, slots[a.at].y]);
  /** Lets go of an atom: it goes to the nearest place that fits it, else back up to where it came from. */
  function drop(a) {
    const [x, y] = a.finger;
    let best = null, far = NEAR;
    slots.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (d < far && free(a, i)) [best, far] = [i, d]; });
    [a.at, a.finger] = [best, null];
  }
  const count = (list) => ['C', 'H', 'O'].map((e) => [list.filter((a) => a.what === e).length, e]).filter(([n]) => n).map(([n, e]) => `${n} ${e}`).join(', ') || 'none';

  const svg = stage.svg(W, H, 'Molecules before the reaction above, and places for their atoms after it below');
  const picture = svg.group();
  const bond = (p, q, many) => {
    const l = Math.hypot(q.x - p.x, q.y - p.y), u = (q.y - p.y) / l * 4, v = (q.x - p.x) / l * 4;
    for (const s of many === 2 ? [-1, 1] : [0]) picture.add('line', { x1: p.x + u * s, y1: p.y - v * s, x2: q.x + u * s, y2: q.y - v * s, class: 'f bold' });
  };
  const ball = (what, x, y) => {
    picture.add('circle', { cx: x, cy: y, r: LOOKS[what][1], class: `${LOOKS[what][0]} dot` });
    picture.add('text', { x, y: y + 5, class: 'middle on' }, what);
  };
  function draw() {
    if (!stage.held) for (const a of atoms) if (a.finger) drop(a);
    picture.clear();
    const { before, after } = SCENES[scene];
    picture.add('text', { x: 4, y: 13, class: 'strong' }, 'Before');
    picture.add('line', { x1: 4, x2: W - 4, y1: 154, y2: 154, class: 'grid' });
    picture.add('text', { x: 4, y: 175, class: 'strong' }, 'After');
    let first = 0;
    for (const m of before) {
      const mine = atoms.slice(first, first += m.atoms.length), home = (a) => a.at === null && !a.finger;
      // Where an atom was, a faint ring stays.
      for (const a of mine) if (!home(a)) picture.add('circle', { cx: a.x, cy: a.y, r: LOOKS[a.what][1], class: 'grid' });
      for (const [i, k, many] of m.bonds) if (home(mine[i]) && home(mine[k])) bond(mine[i], mine[k], many);
      picture.add('text', { x: m.x, y: 142, class: 'middle' }, m.name);
    }
    first = 0;
    after.forEach((m, k) => {
      const from = first;
      first += m.atoms.length;
      for (const [i, j, many] of m.bonds) if (inSlot(from + i) && inSlot(from + j)) bond(slots[from + i], slots[from + j], many);
      for (let i = from; i < first; i++) {
        if (inSlot(i)) continue;
        const s = slots[i];
        picture.add('circle', { cx: s.x, cy: s.y, r: LOOKS[s.what][1], class: `${LOOKS[s.what][0]} dashed` });
        picture.add('text', { x: s.x, y: s.y + 5, class: 'middle' }, s.what);
      }
      picture.add('text', { x: m.x, y: 286, class: whole(k) ? 'strong middle' : 'middle' }, m.name);
    });
    for (const a of [...atoms].sort((a, b) => (a.finger ? 1 : 0) - (b.finger ? 1 : 0))) ball(a.what, ...spot(a));
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const used = atoms.filter((a) => a.at !== null);
    return all() ? `**Before: ${count(atoms)}** | **After: ${count(used)}**` : `Still above: ${count(atoms.filter((a) => a.at === null))} | below: ${count(used)}`;
  });
  // The larger scene has nine atoms. The smaller one leaves three handles unused.
  const handles = Array.from({ length: 9 }, (_, i) => stage.handle({
    at: () => (atoms[i] ? spot(atoms[i]) : [0, 0]),
    to: (x, y) => { if (atoms[i]) atoms[i].finger = [limit(x, 14, W - 14), limit(y, 14, H - 14)]; },
    axes: [{
      label: `Atom ${i + 1}: its place after the reaction`, min: 0, max: 9, step: 1, get: () => (atoms[i]?.at ?? -1) + 1,
      set: (v) => { const a = atoms[i]; if (!a) return; if (v < 1) a.at = null; else if (v <= slots.length && free(a, v - 1)) a.at = v - 1; },
      say: (v) => (atoms[i] ? `${NAMES[atoms[i].what]}, ${v ? `in ${SCENES[scene].after[slots[v - 1].molecule].name}` : 'not moved yet'}` : ''),
    }],
  }));
  const shown = () => handles.forEach((h, i) => h.show(i < atoms.length));
  stage.again.push(shown);
  shown();
  stage.choice({ label: 'What burns', options: ['Hydrogen burns', 'Methane burns'], get: () => scene, set: begin });
  /** Puts atoms into the first [n] places. */
  const fill = (k, n) => () => {
    if (scene !== k) begin(k);
    for (const a of atoms) a.finger = null;
    for (let i = 0; i < n; i++) if (!inSlot(i)) atoms.find((a) => a.at === null && a.what === slots[i].what).at = i;
    stage.update();
  };
  return {
    checks: { water: () => scene === 0 && (whole(0) || whole(1)), both: () => scene === 0 && all(), methane: () => scene === 1 && all() },
    solve: { water: fill(0, 3), both: fill(0, 6), methane: fill(1, 9) },
  };
});
