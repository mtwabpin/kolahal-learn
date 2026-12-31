// Who gives and who takes: four strips of metal that a finger puts into solutions of their ions. A metal that lets go
// of its electrons more easily gives them to the ions of the other, and these settle on the strip as metal.
visual('chemistry-metal-gives-to-ion', (stage) => {
  // From the one that gives most easily to the one that holds on most. charge: how many electrons it gives.
  const METALS = [
    { symbol: 'Zn', ion: 'Zn²⁺', name: 'Zinc', charge: 2, color: 'd' }, { symbol: 'Fe', ion: 'Fe²⁺', name: 'Iron', charge: 2, color: 'c' },
    { symbol: 'Cu', ion: 'Cu²⁺', name: 'Copper', charge: 2, color: 'b' }, { symbol: 'Ag', ion: 'Ag⁺', name: 'Silver', charge: 1, color: 'f' },
  ];
  // Side by side in no order: that is what is to be found.
  const COLUMN = [1, 3, 0, 2], X = (i) => 45 + COLUMN[i] * 90, HOME = 46, IN = 184, HALF = [14, 34], TOP = 168, FLOOR = 262;
  let strip = null, beaker = null, finger = null; // the strip that is out of its place, the beaker it is in, or where a finger has it
  const tried = new Set();
  const gives = (s, b) => s < b;
  const place = (i) => (i !== strip ? [X(i), HOME] : finger ?? (beaker === null ? [X(i), HOME] : [X(beaker), IN]));
  const near = ([x, y]) => (y < 112 ? null : COLUMN.indexOf(limit(Math.round((x - 45) / 90), 0, 3)));
  const put = (s, b) => { [strip, beaker, finger] = [b === null ? null : s, b, null]; if (b !== null) tried.add(`${s} ${b}`); };

  const svg = stage.svg(360, 312, 'Four strips of metal over four beakers, each with the ions of one of the metals');
  const back = svg.group(), strips = svg.group();
  function draw() {
    if (finger && !stage.held) put(strip, near(finger));
    back.clear();
    strips.clear();
    METALS.forEach((metal, b) => {
      const x = X(b), here = strip !== null && !finger && beaker === b, reacts = here && gives(strip, b);
      back.add('rect', { x: x - 37, y: TOP + 14, width: 74, height: FLOOR - TOP - 14, rx: 6, class: 'plain', style: 'fill:var(--info);fill-opacity:.13' });
      back.add('path', { d: `M${x - 37} ${TOP}V${FLOOR - 6}q0 6 6 6h62q6 0 6 -6V${TOP}`, class: 'f bold' });
      // Eight ions. Those that took electrons are gone from the water, and ions of the strip are there in their place.
      // Three for three, but for silver two for four: each of its ions takes only one electron.
      const kept = reacts ? (metal.charge === 2 ? 5 : 4) : 8;
      for (let k = 0; k < 8; k++) {
        const other = k >= kept && (metal.charge === 2 || k < 6), gone = k >= kept && !other;
        if (!gone) back.add('circle', { cx: x + (k % 2 ? 1 : -1) * (k % 4 < 2 ? 29 : 21), cy: TOP + 26 + k * 8.6, r: 4.5, class: `${other ? METALS[strip].color : metal.color} dot`, style: 'stroke-width:1' });
      }
      back.add('text', { x, y: FLOOR + 19, class: `${metal.color} strong middle` }, metal.ion);
      const from = METALS.filter((_, s) => tried.has(`${s} ${b}`) && gives(s, b)).map((m) => m.symbol);
      if (from.length) back.add('text', { x, y: FLOOR + 38, class: 'a middle' }, from.join(' '));
    });
    METALS.forEach((metal, i) => {
      const [x, y] = place(i), dips = i === strip && !finger && beaker !== null, coat = dips && gives(i, beaker);
      if (i === strip) strips.add('rect', { x: X(i) - HALF[0], y: HOME - HALF[1], width: 28, height: 68, rx: 3, class: 'grid' });
      strips.add('rect', { x: x - HALF[0] - 4, y: y - HALF[1] - 4, width: 36, height: 76, rx: 6, class: `${metal.color} halo` });
      strips.add('rect', { x: x - HALF[0], y: y - HALF[1], width: 28, height: 68, rx: 3, class: `${metal.color} solid plain` });
      strips.add('text', { x, y: y - 14, class: 'middle on' }, metal.symbol);
      if (coat) {
        const c = METALS[beaker].color;
        for (let k = 0; k < 8; k++) strips.add('circle', { cx: x + (k < 4 ? -13 : 13), cy: y + 4 + k % 4 * 8.6, r: 5, class: `${c} dot`, style: 'stroke-width:1' });
        for (let k = 0; k < 3; k++) strips.add('circle', { cx: x - 8 + k * 8, cy: y + 35, r: 5, class: `${c} dot`, style: 'stroke-width:1' });
        // The electrons on their way, over the beaker's edge where there is room.
        strips.add('text', { x: x + 19, y: TOP - 8, class: 'a strong' }, `${metal.charge} e⁻`);
      }
    });
  }
  stage.drawn(draw);
  METALS.forEach((metal, i) => stage.handle({
    at: () => place(i), to: (x, y) => { strip = i; finger = [limit(x, 16, 344), limit(y, 38, 226)]; },
    axes: [{ label: `The strip of ${metal.name.toLowerCase()}: in which beaker`, min: 0, max: 4, step: 1, get: () => (i === strip && beaker !== null ? beaker + 1 : 0), set: (v) => put(i, v ? Math.round(v) - 1 : null), say: (v) => (v ? METALS[v - 1].ion : 'none') }],
  }));
  stage.numbers(() => {
    if (strip === null || finger) return 'Put a strip into a beaker';
    const s = METALS[strip], b = METALS[beaker], two = s.charge > b.charge ? '2 ' : '';
    if (strip === beaker) return `**Nothing changes**: ${s.symbol} among its own ions`;
    return gives(strip, beaker) ? `**${s.symbol} gives**, ${b.ion} takes | ${s.symbol} + ${two}${b.ion} → ${s.ion} + ${two}${b.symbol}` : `**Nothing happens**: ${s.symbol} gives no electrons to ${b.ion}`;
  });
  const has = (...list) => list.every((k) => tried.has(k));
  const film = (s, ...list) => async (finger) => { for (const b of list) await finger.move(place(s), [X(b), IN], 0.9); };
  const go = (...list) => () => { for (const [s, b] of list) { put(s, b); stage.update(); } };
  return {
    checks: { silver: () => has('2 3'), all: () => has('0 1', '0 2', '0 3'), none: () => has('3 0', '3 1', '3 2') },
    solve: { silver: go([2, 3]), all: go([0, 1], [0, 2], [0, 3]), none: go([3, 0], [3, 1], [3, 2]) },
    film: { all: film(0, 1, 2, 3), none: film(3, 0, 1, 2) },
  };
});
