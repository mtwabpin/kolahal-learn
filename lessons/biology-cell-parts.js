// The parts of a cell: an animal cell and a plant cell, with a ring to move over them. What is in the ring is shown larger
// below, with its name and what it does.
visual('biology-cell-parts', (stage) => {
  const W = 360, LENS = { x: 60, y: 272, r: 50 }, TIMES = 2.4, RING = LENS.r / TIMES;
  const WORDS = {
    nucleus: ['Nucleus', 'Holds the DNA: the instructions', 'for building proteins.'],
    mitochondrion: ['Mitochondrion', 'Releases energy from sugar, with', 'oxygen, for the cell to use.'],
    ribosomes: ['Ribosomes', 'Join amino acids into proteins, as', 'copies of the instructions say.'],
    er: ['Endoplasmic reticulum', 'Folded membranes. They take in', 'proteins from the ribosomes on', 'them and pass them on.'],
    golgi: ['Golgi apparatus', 'Sorts proteins, packs them in', 'bubbles and sends them off.'],
    membrane: ['Cell membrane', 'A thin film around the cell. It lets', 'some things through and keeps', 'others in or out.'],
    cytoplasm: ['Cytoplasm', 'The watery jelly between the parts.', 'Many reactions happen in it.'],
    chloroplast: ['Chloroplast', 'Makes sugar from carbon dioxide', 'and water, with light.'],
    vacuole: ['Vacuole', 'A large store of water and', 'dissolved things. It presses', 'outwards and keeps the cell firm.'],
    wall: ['Cell wall', 'A stiff layer of cellulose outside', 'the membrane. It holds the shape', 'and keeps the cell from bursting.'],
    outside: ['Outside the cell', 'Move the ring onto the cell.'],
  };
  // Where the parts are: [x, y, turned by degrees]. er: from and to are angles around the nucleus, in radians.
  const KINDS = [
    {
      nucleus: { x: 148, y: 112, r: 42 }, er: { radii: [51, 60, 69], from: -1.05, to: 1.1 }, golgi: [268, 66, 20],
      mitochondria: [[64, 82, -32], [287, 136, 24], [92, 166, 18], [196, 34, -6], [218, 175, -8]], chloroplasts: [],
      ribosomes: [[256, 108], [58, 124], [250, 168], [112, 46], [308, 100], [238, 40]],
    },
    {
      nucleus: { x: 70, y: 138, r: 31 }, er: { radii: [38, 46], from: -1.1, to: 0.6 }, golgi: [122, 180, 0], vacuole: [134, 58, 306, 160],
      mitochondria: [[54, 86, -14], [238, 179, 5]], chloroplasts: [[74, 47, -8], [142, 38, 4], [214, 38, -3], [288, 41, 6], [178, 178, 3], [298, 177, -5]],
      ribosomes: [[319, 84], [106, 78], [46, 181], [319, 132]],
    },
  ];
  const DOTS = [[0, 0], [7, 3], [-6, 4], [2, -7], [-3, 9], [8, -5]];
  let kind = 0, ring = [148, 112];

  // ---- Where things are ----

  const blob = (a) => 1 + 0.035 * Math.sin(3 * a + 1) + 0.03 * Math.cos(2 * a);
  /** 1 on the edge of the animal cell, less inside it. */
  const depth = (x, y) => { const u = (x - 180) / 160, v = (y - 107) / 94; return Math.hypot(u, v) / blob(Math.atan2(v, u)); };
  const inOval = ([cx, cy, turn], x, y, rx, ry) => {
    const a = turn * Math.PI / 180, dx = x - cx, dy = y - cy;
    return ((dx * Math.cos(a) + dy * Math.sin(a)) / rx) ** 2 + ((dy * Math.cos(a) - dx * Math.sin(a)) / ry) ** 2 < 1;
  };
  /** Which part is at a place. */
  function partAt(x, y) {
    const k = KINDS[kind], n = k.nucleus, far = Math.hypot(x - n.x, y - n.y), angle = Math.atan2(y - n.y, x - n.x);
    if (kind) {
      const edge = Math.min(x - 14, 346 - x, y - 8, 208 - y);
      if (edge < -8) return 'outside';
      if (edge < 10) return 'wall';
      if (edge < 17) return 'membrane';
    } else {
      const d = depth(x, y);
      if (d > 1.09) return 'outside';
      if (d > 0.94) return 'membrane';
    }
    if (far < n.r + 2) return 'nucleus';
    if (k.mitochondria.some((m) => inOval(m, x, y, 26, 14))) return 'mitochondrion';
    if (k.chloroplasts.some((c) => inOval(c, x, y, 29, 16))) return 'chloroplast';
    if (inOval(k.golgi, x, y, 25, 18)) return 'golgi';
    if (k.ribosomes.some(([a, b]) => Math.hypot(x - a, y - b) < 15)) return 'ribosomes';
    if (far < k.er.radii.at(-1) + 5 && angle > k.er.from - 0.1 && angle < k.er.to + 0.1) return 'er';
    if (k.vacuole && x > k.vacuole[0] && x < k.vacuole[2] && y > k.vacuole[1] && y < k.vacuole[3]) return 'vacuole';
    return 'cytoplasm';
  }

  // ---- The picture ----

  const svg = stage.svg(W, 326, 'A cell with its parts, and a part of it shown larger below');
  const id = `cell${Math.random().toString(36).slice(2)}`;
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const cells = KINDS.map((k, i) => {
    const g = svg.group();
    if (i) {
      g.add('rect', { x: 14, y: 8, width: 332, height: 200, rx: 20, class: 'd', style: mix(38) });
      g.add('rect', { x: 24, y: 18, width: 312, height: 180, rx: 13, class: 'f', style: `${mix(13)};stroke:none` });
      g.add('rect', { x: 25.5, y: 19.5, width: 309, height: 177, rx: 12, class: 'b', style: 'stroke-width:1.4' });
      g.add('rect', { x: 28.5, y: 22.5, width: 303, height: 171, rx: 10, class: 'b', style: 'stroke-width:1.4' });
    } else {
      const edge = (s) => `${Array.from({ length: 90 }, (_, n) => { const a = n / 90 * TAU; return `${n ? 'L' : 'M'}${(180 + (160 * blob(a) - s) * Math.cos(a)).toFixed(1)} ${(107 + (94 * blob(a) - s) * Math.sin(a)).toFixed(1)}`; }).join('')}Z`;
      g.add('path', { d: edge(0), class: 'b', style: mix(20) });
      g.add('path', { d: edge(3), class: 'b', style: `fill:color-mix(in srgb, var(--muted) 13%, var(--card))` });
    }
    if (k.vacuole) {
      const [x, y, x2, y2] = k.vacuole;
      g.add('rect', { x, y, width: x2 - x, height: y2 - y, rx: 34, class: 'a', style: mix(26) });
      g.add('path', { d: `M${x + 16} ${y + 46}q2 -28 34 -31`, class: 'a', style: 'stroke-opacity:.6;stroke-width:3' });
    }
    // The folded membranes beside the nucleus, with ribosomes on them.
    const { x: nx, y: ny, r } = k.nucleus, on = (R, a) => `${(nx + R * Math.cos(a)).toFixed(1)} ${(ny + R * Math.sin(a)).toFixed(1)}`;
    k.er.radii.forEach((R, n) => {
      const a = k.er.from + n * 0.1, b = k.er.to - n * 0.12;
      g.add('path', { d: `M${on(R, a)}A${R} ${R} 0 0 1 ${on(R, b)}`, class: 'a', style: 'stroke-width:5.5' });
      g.add('path', { d: `M${on(R, a)}A${R} ${R} 0 0 1 ${on(R, b)}`, style: 'stroke:color-mix(in srgb, var(--info) 30%, var(--card));stroke-width:2.6' });
      let d = '';
      for (let t = a; t <= b; t += 9 / R) d += `M${on(R + 4, t)}h.01`;
      g.add('path', { d, style: 'stroke:var(--text);stroke-width:2.6' });
    });
    // The nucleus: two membranes with gaps in them, threads of DNA and a darker spot.
    g.add('circle', { cx: nx, cy: ny, r, class: 'e', style: `${mix(30)};stroke-width:2;stroke-dasharray:9 2.6;stroke-linecap:butt` });
    g.add('circle', { cx: nx, cy: ny, r: r - 3, class: 'e', style: 'stroke-width:1;stroke-dasharray:8.4 2.4;stroke-linecap:butt' });
    for (let n = 0; n < 5; n++) {
      const a = n * 1.257 + 0.5, x = nx + r * 0.52 * Math.cos(a), y = ny + r * 0.52 * Math.sin(a), s = r / 42;
      g.add('path', { d: `M${x - 11 * s} ${y}q${4 * s} ${-9 * s} ${7 * s} 0t${7 * s} 0t${7 * s} ${-2 * s}`, class: 'e', style: 'stroke-width:1.7', transform: `rotate(${n * 67} ${x} ${y})` });
    }
    g.add('circle', { cx: nx + r * 0.1, cy: ny - r * 0.05, r: r * 0.24, class: 'e plain', style: mix(75) });
    for (const [x, y, turn] of k.mitochondria) {
      const m = g.group({ transform: `translate(${x} ${y}) rotate(${turn})` });
      m.add('ellipse', { cx: 0, cy: 0, rx: 23, ry: 11.5, class: 'c', style: mix(24) });
      m.add('path', { d: 'M-19 1C-17 -9 -13 -8 -13 0S-9 8 -8 0S-4 -9 -3 0S1 9 2 0S6 -9 7 0S11 8 12 0S17 -7 19 1C17 7 8 9 0 9S-17 7 -19 1Z', class: 'c', style: `${mix(48)};stroke-width:1.1` });
    }
    for (const [x, y, turn] of k.chloroplasts) {
      const c = g.group({ transform: `translate(${x} ${y}) rotate(${turn})` });
      c.add('ellipse', { cx: 0, cy: 0, rx: 27, ry: 14, class: 'd', style: mix(36) });
      c.add('path', { d: 'M-18 1H18', class: 'd', style: 'stroke-width:1' });
      for (const [a, high] of [[-15, 3], [-5, 4], [5, 4], [15, 3]]) {
        for (let n = 0; n < high; n++) c.add('rect', { x: a - 3.6, y: (n - high / 2) * 4 + 0.4, width: 7.2, height: 3, rx: 1.4, class: 'd plain', style: mix(88) });
      }
    }
    const golgi = g.group({ transform: `translate(${k.golgi[0]} ${k.golgi[1]}) rotate(${k.golgi[2]})` });
    for (const [n, wide] of [18, 16, 13, 9].entries()) golgi.add('path', { d: `M${-wide} ${8 - n * 5}Q0 ${1 - n * 5} ${wide} ${8 - n * 5}`, class: 'b', style: 'stroke-width:3.4' });
    for (const [x, y] of [[-15, -8], [14, -9], [21, 2]]) golgi.add('circle', { cx: x, cy: y, r: 2.6, class: 'b', style: mix(45) });
    for (const [x, y] of k.ribosomes) for (const [a, b] of DOTS) g.add('circle', { cx: x + a, cy: y + b, r: 1.9, style: 'fill:var(--text);stroke:none' });
    return g;
  });
  // The ring, and what is in it 2.4 times as large.
  svg.add('clipPath', { id }).append(svg.add('circle', { cx: LENS.x, cy: LENS.y, r: LENS.r }));
  const ray = svg.add('path', { style: 'stroke:var(--text);stroke-width:1.5;stroke-opacity:.55' });
  svg.add('circle', { cx: LENS.x, cy: LENS.y, r: LENS.r, style: 'fill:var(--card);stroke:none' });
  const inside = svg.group({ 'clip-path': `url(#${id})` }), copies = cells.map((g) => { const c = inside.group(); c.root.append(g.root.cloneNode(true)); return c; });
  svg.add('circle', { cx: LENS.x, cy: LENS.y, r: LENS.r, style: 'stroke:var(--text);stroke-width:2.5' });
  const shade = svg.add('circle', { r: RING, style: 'stroke:var(--card);stroke-width:6;stroke-opacity:.7' }), rim = svg.add('circle', { r: RING, style: 'stroke:var(--text);stroke-width:2.5' });
  const title = svg.add('text', { x: 124, y: 246, class: 'strong' }), lines = [0, 1, 2].map((n) => svg.add('text', { x: 124, y: 268 + n * 18, style: 'fill:var(--text)' }));

  function draw() {
    const [x, y] = ring, words = WORDS[partAt(x, y)];
    cells.forEach((g, i) => svg.show(g, i === kind));
    svg.set(shade, { cx: x, cy: y });
    svg.set(rim, { cx: x, cy: y });
    copies.forEach((g, i) => { svg.show(g, i === kind); svg.set(g.root, { transform: `translate(${LENS.x - x * TIMES} ${LENS.y - y * TIMES}) scale(${TIMES})` }); });
    const a = Math.atan2(LENS.y - y, LENS.x - x), c = Math.cos(a), s = Math.sin(a);
    svg.set(ray, { d: `M${x + RING * c} ${y + RING * s}L${LENS.x - LENS.r * c} ${LENS.y - LENS.r * s}` });
    svg.set(title, {}, words[0]);
    lines.forEach((line, n) => svg.set(line, {}, words[n + 1] ?? ''));
  }
  const to = (x, y) => { ring = [limit(x, 6, 354), limit(y, 6, 210)]; };
  stage.drawn(draw);
  stage.choice({ label: 'Which cell', options: ['Animal cell', 'Plant cell'], get: () => kind, set: (i) => { kind = i; ring = [KINDS[i].nucleus.x, KINDS[i].nucleus.y]; } });
  const said = () => WORDS[partAt(...ring)][0];
  stage.handle({
    at: () => ring, to,
    axes: [
      { label: 'Ring, across', min: 6, max: 354, step: 6, get: () => ring[0], set: (v) => to(v, ring[1]), say: said },
      { label: 'Ring, down', min: 6, max: 210, step: 6, get: () => ring[1], set: (v) => to(ring[0], v), say: said },
    ],
  });
  stage.tap((x, y) => { if (y < 214) { to(x, y); stage.update(); } });
  // Reached when the finger rests on it, not on the way over it.
  const on = (part) => () => !stage.held && partAt(...ring) === part;
  const go = (k, x, y) => () => { kind = k; ring = [x, y]; stage.update(); };
  return {
    checks: { energy: on('mitochondrion'), protein: on('ribosomes'), light: on('chloroplast'), stiff: on('wall') },
    solve: { energy: go(0, 287, 136), protein: go(0, 256, 108), light: go(1, 214, 38), stiff: go(1, 200, 12) },
  };
});
