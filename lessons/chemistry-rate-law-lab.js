// How the speed depends on the concentrations: two tanks that a finger fills, the speed that is measured, and a mark
// for what a law with two exponents says it should be. The right exponents keep the mark on the speed, whatever is in the tanks.
visual('chemistry-rate-law-lab', (stage) => {
  // The exponents as measured.
  const KINDS = [{ a: 'NO', b: 'O₂', law: [2, 1] }, { a: 'NO₂', b: 'CO', law: [2, 0] }];
  const FULL = 2, W = 360, H = 306, BASE = 266, TALL = 224, WIDE = 74, TANKS = [16, 126], SPEED = [252, 52];
  let kind = 0, much = [1, 1], tried = [1, 1];
  const speed = ([m, n]) => much[0] ** m * much[1] ** n;
  const real = () => speed(KINDS[kind].law), said = () => speed(tried);
  const right = () => tried.every((v, i) => v === KINDS[kind].law[i]);
  const svg = stage.svg(W, H, 'Two tanks with dots for molecules, and a column for the speed of the reaction');
  const Y = (v) => BASE - v / FULL * TALL, S = (v) => BASE - v / 8 * TALL;
  const tanks = [0, 1].map((i) => {
    const x = TANKS[i], color = 'ac'[i];
    const level = svg.add('rect', { x, width: WIDE, class: `${color} area plain` }), dots = svg.group();
    svg.add('path', { d: `M${x} ${BASE - TALL - 14}V${BASE}H${x + WIDE}V${BASE - TALL - 14}`, class: 'axis bold' });
    for (const v of [1, 2]) svg.add('line', { x1: x, x2: x + 9, y1: Y(v), y2: Y(v), class: 'axis' });
    const top = svg.add('line', { x1: x + 2, x2: x + WIDE - 2, class: `${color} bold` });
    return { x, color, level, dots, top, grip: svg.add('circle', { cx: x + WIDE / 2, r: 9, class: `${color} grip` }), halo: svg.add('circle', { cx: x + WIDE / 2, r: 15, class: `${color} halo` }), name: svg.add('text', { x: x + WIDE / 2, y: BASE + 24, class: `${color} strong middle` }) };
  });
  const [sx, sw] = SPEED;
  const column = svg.add('rect', { x: sx, width: sw, rx: 3, class: 'b area' });
  svg.add('path', { d: `M${sx} ${BASE - TALL - 14}V${BASE}H${sx + sw}V${BASE - TALL - 14}`, class: 'axis' });
  for (const v of [0, 1, 2, 4, 8]) svg.add('text', { x: sx - 8, y: S(v) + 4, class: 'end' }, v);
  svg.add('text', { x: sx + sw / 2, y: BASE + 24, class: 'b strong middle' }, 'speed');
  const line = svg.add('line', { x1: sx - 5, x2: sx + sw + 5, class: 'e heavy' }), mark = svg.add('path', { class: 'e solid' }), words = svg.add('text', { x: 356, class: 'e end' }, 'law');
  function draw() {
    tanks.forEach((t, i) => {
      const y = Y(much[i]);
      svg.set(t.level, { y, height: BASE - y });
      for (const e of [t.grip, t.halo]) svg.set(e, { cy: y });
      svg.set(t.top, { y1: y, y2: y });
      svg.set(t.name, {}, `${[KINDS[kind].a, KINDS[kind].b][i]}: ${say(much[i])}`);
      t.dots.clear();
      for (let k = 0; k < Math.round(much[i] * 16); k++) t.dots.add('circle', { cx: t.x + 9 + (k * 0.75488 % 1) * (WIDE - 18), cy: y + 14 + ((k * 0.56984 + 0.2) % 1) * Math.max(BASE - y - 22, 0), r: 3.2, class: `${t.color} solid plain` });
    });
    svg.set(column, { y: S(real()), height: BASE - S(real()) });
    // The mark can be far off: a law that says too much stays at the top.
    const y = Math.max(S(said()), 22);
    svg.set(line, { y1: y, y2: y });
    svg.set(mark, { d: `M${sx + sw + 5} ${y}l10 -6v12Z` });
    svg.set(words, { y: y + 5 });
  }
  stage.drawn(draw);
  const POWER = ['⁰', '¹', '²', '³'];
  stage.numbers(() => `[b:measured] **${say(real(), 3)}** | [e:law]: ${say(much[0])}${POWER[tried[0]]} · ${say(much[1])}${POWER[tried[1]]} = **${say(said(), 3)}**`);
  tanks.forEach((t, i) => {
    const fill = (v) => { much[i] = limit(snap(v, 0.5), 0.5, FULL); };
    stage.handle({
      at: () => [t.x + WIDE / 2, Y(much[i])], way: 'upright', to: (x, y) => fill((BASE - y) / TALL * FULL),
      axes: [{ label: `Concentration in tank ${i + 1}`, min: 0.5, max: FULL, step: 0.5, get: () => much[i], set: fill }],
    });
  });
  tried.forEach((_, i) => stage.stepper({ label: `Exponent of ${['the first', 'the second'][i]}`, color: 'ac'[i], min: 0, max: 3, get: () => tried[i], set: (v) => { tried[i] = v; } }));
  stage.choice({ label: 'Which reaction', options: KINDS.map((v) => `${v.a} + ${v.b}`), get: () => kind, set: (i) => { if (i !== kind) [kind, much, tried] = [i, [1, 1], [1, 1]]; } });
  const law = (i) => () => kind === i && right() && !stage.held && much.every((v) => v !== 1);
  const go = (i, m, t) => () => { [kind, much, tried] = [i, [...m], [...t]]; stage.update(); };
  return {
    checks: { double: () => kind === 0 && !stage.held && much[0] === 2 && much[1] === 1, law: law(0), other: law(1) },
    solve: { double: go(0, [2, 1], [1, 1]), law: go(0, [2, 1.5], [2, 1]), other: go(1, [1.5, 2], [2, 0]) },
  };
});
