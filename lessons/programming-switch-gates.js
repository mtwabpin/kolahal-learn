// Gates made of switches: two switches in a row, side by side, and one that opens when it is pressed. A table fills with what was tried.
visual('programming-switch-gates', (stage) => {
  const GATES = [
    { name: 'AND', lit: (a, b) => a && b, two: true },
    { name: 'OR', lit: (a, b) => a || b, two: true },
    { name: 'NOT', lit: (a) => !a, two: false },
    { name: 'Mixed', lit: (a, b) => a && !b, two: true },
  ];
  let gate = 0, on = [false, false];
  // For each gate, which of the four ways to set the switches were seen.
  const seen = GATES.map(() => new Set());
  const two = () => GATES[gate].two, lit = () => GATES[gate].lit(...on), way = () => (two() ? 2 * on[0] + Number(on[1]) : Number(on[0]));
  const note = () => seen[gate].add(way());

  const W = 360, H = 292, TOP = 58, LOW = 152, LAMP = 316, CELL = 34;
  const svg = stage.svg(W, H, 'A circuit with a battery, switches and a lamp, and a table of what the lamp does');
  stage.view.root.setAttribute('role', 'group'); // the switches are buttons, so it isn't one picture
  const shapes = svg.group();
  /** Where the switches are: the left end, the height, and whether pressing one opens it. */
  const places = () => [
    [[78, TOP, false], [186, TOP, false]],
    [[132, 36, false], [132, 104, false]],
    [[132, TOP, true]],
    [[78, TOP, false], [186, TOP, true]],
  ][gate];
  const press = (i) => { on[i] = !on[i]; note(); };
  const keys = [0, 1].map((i) => {
    const e = svg.add('rect', { width: 96, height: 66, rx: 10, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `Switch ${'AB'[i]}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); press(i); stage.update(); } });
    return e;
  });
  stage.tap((x, y) => {
    const i = places().findIndex(([l, h]) => x > l - 20 && x < l + 76 && y > h - 38 && y < h + 30);
    if (i >= 0) { press(i); stage.update(); }
  });

  function draw() {
    shapes.clear();
    const bright = lit(), list = places(), wire = (d, live) => shapes.add('path', { d, class: live ? 'b heavy' : 'f bold' });
    const ends = list[list.length - 1];
    if (gate === 1) {
      wire(`M40 86V${TOP}H100`, bright);
      wire(`M228 ${TOP}H${LAMP}V88`, bright);
      list.forEach(([l, h], i) => { wire(`M100 ${TOP}V${h}H${l}`, on[i]); wire(`M${l + 56} ${h}H228V${TOP}`, on[i]); });
    } else {
      wire(`M40 86V${TOP}H${list[0][0]}`, bright);
      if (list[1]) wire(`M${list[0][0] + 56} ${TOP}H${list[1][0]}`, bright);
      wire(`M${ends[0] + 56} ${TOP}H${LAMP}V88`, bright);
    }
    wire(`M${LAMP} 124V${LOW}H40V100`, bright);
    // The battery: a long and a short plate.
    shapes.add('path', { d: 'M26 88H54', class: 'bold' });
    shapes.add('path', { d: 'M33 98H47', class: 'heavy' });
    list.forEach(([l, h, opens], i) => {
      const closed = on[i] !== opens, y = closed ? h : h - 20;
      shapes.add('path', { d: `M${l} ${h}L${l + (closed ? 56 : 51)} ${y}`, class: 'a heavy' });
      for (const x of [l, l + 56]) shapes.add('circle', { cx: x, cy: h, r: 5, class: 'a dot' });
      shapes.add('text', { x: l + 28, y: h + 21, class: 'a strong middle' }, `${'AB'[i]} = ${on[i] ? 1 : 0}`);
      if (opens) shapes.add('text', { x: l + 28, y: h + 39, class: 'middle' }, 'opens at 1');
      svg.set(keys[i], { x: l - 20, y: h - 36, 'aria-checked': on[i] });
    });
    svg.show(keys[1], list.length > 1);
    if (bright) for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      shapes.add('line', { x1: LAMP + Math.cos(a) * 23, y1: 106 + Math.sin(a) * 23, x2: LAMP + Math.cos(a) * 29, y2: 106 + Math.sin(a) * 29, class: 'b bold' });
    }
    shapes.add('circle', { cx: LAMP, cy: 106, r: 18, class: bright ? 'b solid' : 'f area', style: bright ? '' : 'fill-opacity:.1' });
    shapes.add('path', { d: `M${LAMP - 9} 97l18 18m0 -18l-18 18`, style: `stroke:var(--${bright ? 'card' : 'muted'})` });
    // The table: a column for each way to set the switches.
    const ways = two() ? 4 : 2, wide = 62, left = 200 - ways * wide / 2, y0 = 186;
    const rows = two() ? ['A', 'B', 'Lamp'] : ['A', 'Lamp'];
    shapes.add('rect', { x: left + way() * wide + 3, y: y0 - 6, width: wide - 6, height: rows.length * CELL, rx: 8, class: 'e area plain', style: 'fill-opacity:.2' });
    rows.forEach((name, r) => {
      const y = y0 + r * CELL + 16;
      shapes.add('text', { x: left - 10, y, class: `end strong ${name === 'Lamp' ? 'b' : 'a'}` }, name);
      for (let k = 0; k < ways; k++) {
        const a = two() ? k > 1 : k === 1, b = k % 2 === 1, x = left + (k + 0.5) * wide, tried = seen[gate].has(k);
        if (name !== 'Lamp') shapes.add('text', { x, y, class: 'middle strong', style: 'stroke:none' }, (name === 'A' ? a : b) ? 1 : 0);
        else if (tried) shapes.add('text', { x, y, class: 'middle strong b', style: 'stroke:none' }, GATES[gate].lit(a, b) ? 1 : 0);
        else shapes.add('text', { x, y, class: 'middle' }, '?');
      }
    });
  }
  note();
  stage.drawn(draw);
  stage.choice({ label: 'Circuit', options: GATES.map((g) => g.name), get: () => gate, set: (i) => { gate = i; on = [false, false]; note(); } });
  const set = (g, ...ways) => () => {
    gate = g;
    for (const w of ways) { on = GATES[g].two ? [w > 1, w % 2 === 1] : [w === 1, false]; note(); }
    stage.update();
  };
  /** The finger of the film taps switch [i] of the gate that is shown. */
  const tap = (film, i) => film.tap(places()[i][0] + 28, places()[i][1]);
  return {
    checks: {
      and: () => gate === 0 && lit(), or: () => gate === 1 && seen[1].size === 4,
      not: () => gate === 2 && on[0], mixed: () => gate === 3 && lit(),
    },
    solve: { and: set(0, 2, 3), or: set(1, 0, 1, 2, 3), not: set(2, 0, 1), mixed: set(3, 2) },
    film: {
      and: async (film) => { await tap(film, 0); await tap(film, 1); },
      or: async (film) => { await film.press('OR'); for (const i of [0, 1, 0]) await tap(film, i); },
      not: async (film) => { await film.press('NOT', 0.8); await tap(film, 0); },
      mixed: async (film) => { await film.press('Mixed', 0.8); await tap(film, 0); },
    },
  };
});
