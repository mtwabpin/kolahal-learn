// The outer electrons: the first 18 elements in their table. A finger goes over them, and the shells of the atom above fill up.
visual('chemistry-outer-electrons', (stage) => {
  const ELEMENTS = [
    ['H', 'Hydrogen', 'burns in air'], ['He', 'Helium', 'does not react'],
    ['Li', 'Lithium', 'fizzes on water'], ['Be', 'Beryllium', 'burns as a powder'], ['B', 'Boron', 'burns when hot'], ['C', 'Carbon', 'burns when hot'],
    ['N', 'Nitrogen', 'joins in pairs, N₂'], ['O', 'Oxygen', 'makes iron rust'], ['F', 'Fluorine', 'attacks almost anything'], ['Ne', 'Neon', 'does not react'],
    ['Na', 'Sodium', 'fizzes on water'], ['Mg', 'Magnesium', 'burns bright white'], ['Al', 'Aluminium', 'burns as a powder'], ['Si', 'Silicon', 'burns when very hot'],
    ['P', 'Phosphorus', 'can catch fire in air'], ['S', 'Sulfur', 'burns with a blue flame'], ['Cl', 'Chlorine', 'attacks metals'], ['Ar', 'Argon', 'does not react'],
  ];
  const ROOM = [2, 8, 8], RADII = [40, 67, 94], X = 104, Y = 104, CELL = [40, 34], TOP = 212, LEFT = 20;
  let z = 6;

  /** How many electrons each shell has, for an atom with [n] of them. */
  const shells = (n) => ROOM.map((room, s) => Math.max(0, Math.min(room, n - ROOM.slice(0, s).reduce((a, b) => a + b, 0)))).filter(Boolean);
  const outer = (n) => { const all = shells(n); return { shell: all.length, has: all.at(-1), room: ROOM[all.length - 1] }; };
  /** The column and the row of an element. */
  const place = (n) => (n === 1 ? [0, 0] : n === 2 ? [7, 0] : [(n - 3) % 8, Math.floor((n - 3) / 8) + 1]);
  const middle = (n) => { const [c, r] = place(n); return [LEFT + (c + 0.5) * CELL[0], TOP + (r + 0.5) * CELL[1]]; };
  const nearest = (x, y) => {
    let best = 1, far = Infinity;
    for (let n = 1; n <= 18; n++) { const [a, b] = middle(n), d = Math.hypot(a - x, b - y); if (d < far) [best, far] = [n, d]; }
    return best;
  };

  const svg = stage.svg(360, 316, 'An atom with its shells of electrons, and under it a table of the first 18 elements to choose it from');
  const atom = svg.group();
  const name = svg.add('text', { x: 214, y: 54, class: 'strong' }), lines = [80, 98].map((y) => svg.add('text', { x: 214, y, class: 'a' }));
  const does = svg.add('text', { x: 214, y: 132 });
  const cells = ELEMENTS.map(([symbol], i) => {
    const [x, y] = middle(i + 1);
    return [svg.add('rect', { x: x - 18, y: y - 15, width: 36, height: 30, rx: 8 }), svg.add('text', { x, y: y + 5, class: 'middle' }, symbol)];
  });

  function draw() {
    const all = shells(z), last = outer(z), empty = last.room - last.has;
    atom.clear();
    all.forEach((count, s) => {
      const out = s === all.length - 1;
      atom.add('circle', { cx: X, cy: Y, r: RADII[s], class: out ? 'a' : 'grid' });
      for (let i = 0; i < ROOM[s]; i++) {
        const t = i / ROOM[s] * TAU - Math.PI / 2, at = { cx: X + RADII[s] * Math.cos(t), cy: Y + RADII[s] * Math.sin(t) };
        if (i < count) atom.add('circle', { ...at, r: 7, class: `${out ? 'a' : 'f'} dot` });
        else atom.add('circle', { ...at, r: 7, class: 'a', style: 'fill:var(--card);stroke-dasharray:2.5 3.5' });
      }
    });
    atom.add('circle', { cx: X, cy: Y, r: 21, class: 'c solid plain' });
    atom.add('text', { x: X, y: Y + 5, class: 'strong middle on', style: 'fill:var(--card)' }, ELEMENTS[z - 1][0]);
    svg.set(name, {}, ELEMENTS[z - 1][1]);
    svg.set(lines[0], {}, `outer shell: ${last.has} of ${last.room}`);
    svg.set(lines[1], {}, empty ? `${empty} ${empty > 1 ? 'places' : 'place'} empty` : 'full');
    svg.set(does, {}, ELEMENTS[z - 1][2]);
    cells.forEach(([box, text], i) => {
      const on = i === z - 1;
      svg.set(box, { class: on ? 'e solid' : 'grid' });
      svg.set(text, { class: on ? 'middle on' : 'middle', style: on ? null : 'fill:var(--text)' });
    });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => middle(z), to: (x, y) => { z = nearest(x, y); },
    axes: [{ label: 'Element', min: 1, max: 18, step: 1, get: () => z, set: (v) => { z = v; }, say: (v) => ELEMENTS[v - 1][1] }],
  });
  stage.tap((x, y) => { if (y > TOP - 6) { z = nearest(x, y); stage.update(); } });
  // Reached when the finger lets go, not on the way past it.
  const found = (n) => () => !stage.held && z === n;
  const go = (n) => () => { z = n; stage.update(); };
  return {
    checks: { full: found(10), one: found(11), missing: found(17), alike: found(3) },
    solve: { full: go(10), one: go(11), missing: go(17), alike: go(3) },
  };
});
