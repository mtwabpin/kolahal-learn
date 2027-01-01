// One mole each of three liquids on equal burners. A finger moves through the heat that each has got, and all three heating curves and
// vessels are seen at the same moment: how high a plateau is, and how long. Mixed, two of them have no plateau.
visual('chemistry-shape-three-pots', (stage) => {
  // Boiling point in °C; heat to boil one mole in kJ; heat in kJ for each degree as a liquid and as a gas.
  const PURE = [{ name: 'pentane', c: 'b', boils: 36, hold: 25.8, liquid: 0.167, gas: 0.12 }, { name: 'hexane', c: 'c', boils: 69, hold: 28.9, liquid: 0.195, gas: 0.15 }, { name: 'water', c: 'a', boils: 100, hold: 40.7, liquid: 0.0753, gas: 0.036 }];
  // Half a mole of pentane and of hexane, after Raoult's law: its boiling begins at 48 °C and is over at 57 °C.
  const MIXED = { name: 'both mixed', c: 'd', boils: 48.4, ends: 56.7, hold: 28.8, liquid: 0.181, gas: 0.135 }, START = 20, FULL = 50, HOT = 130;
  let mixed = false, heat = 1;
  const begin = (p) => (p.boils - START) * p.liquid, over = (p) => begin(p) + p.hold;
  const part = (p, q = heat) => limit((q - begin(p)) / p.hold, 0, 1), degrees = (p, q = heat) => (q < begin(p) ? START + q / p.liquid : p.boils + part(p, q) * ((p.ends ?? p.boils) - p.boils) + Math.max(0, q - over(p)) / p.gas);
  const warm = (q) => { heat = limit(snap(q, 0.5), 0, FULL); };

  const X = (q) => 44 + q / FULL * 300, Y = (t) => 294 - t / HOT * 150, svg = stage.svg(360, 328, 'Vessels with liquids that are heated, and a graph of their temperatures');
  const pots = svg.group();
  for (const t of [0, 50, 100]) {
    svg.add('line', { x1: 44, x2: 344, y1: Y(t), y2: Y(t), class: 'grid' });
    svg.add('text', { x: 38, y: Y(t) + 4, class: 'end' }, t);
  }
  svg.add('path', { d: `M44 ${Y(HOT)}V294H344`, class: 'axis' });
  svg.add('text', { x: 4, y: 155 }, '°C');
  for (const q of [0, 10, 20, 30]) svg.add('text', { x: X(q), y: 322, class: 'middle' }, q);
  svg.add('text', { x: 346, y: 322, class: 'end' }, 'kJ of heat');
  const path = (p) => {
    const corners = [[0, START], [begin(p), p.boils], [over(p), p.ends ?? p.boils]], end = Math.min(FULL, over(p) + (HOT - degrees(p, over(p))) * p.gas);
    return [...corners, [end, degrees(p, end)]].map(([q, t], i) => `${i ? 'L' : 'M'}${round(X(q), 1)} ${round(Y(t), 1)}`).join('');
  };
  const lines = [...PURE, MIXED].map((p) => svg.add('path', { d: path(p), class: `${p.c} heavy`, style: 'stroke-width:3' }));
  const now = svg.add('path', { class: 'e bold' }), spots = [...PURE, MIXED].map((p) => svg.add('circle', { r: 6, class: `${p.c} dot` }));
  const halo = svg.add('circle', { cy: 294, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 294, r: 8, class: 'e grip' });
  /** A vessel: as a liquid 12 molecules lie in two rows and hold on to each other, and those that have boiled fly above. */
  function pot(p, x, wide) {
    const gone = Math.round(part(p) * 12), step = (wide - 20) / 5;
    // From the mixture more pentane than hexane leaves at first. In which vapor how much is, nearly as Raoult's law has it.
    const light = Math.min(6, Math.round(part(p) * (0.74 - 0.24 * part(p)) * 12)), color = (i, away) => (p !== MIXED ? p.c : (away ? i < light : i - gone < 6 - light) ? 'b' : 'c');
    pots.add('path', { d: `M${x} 8V104H${x + wide}V8`, class: 'bold' });
    const place = (i) => [x + 10 + (i % 6) * step, 94 - Math.floor(i / 6) * 16];
    const liquid = Array.from({ length: 12 - gone }, (_, i) => place(i));
    for (const [i, [a, b]] of liquid.entries()) {
      if (i % 6 < 5 && i + 1 < liquid.length) pots.add('path', { d: `M${a} ${b}H${a + step}`, class: 'd bold' });
      if (i + 6 < liquid.length) pots.add('path', { d: `M${a} ${b}V${b - 16}`, class: 'd bold' });
    }
    liquid.forEach(([a, b], i) => pots.add('circle', { cx: a, cy: b, r: 5, class: `${color(gone + i)} dot`, style: 'stroke-width:1' }));
    for (let i = 0; i < gone; i++) pots.add('circle', { cx: x + 12 + ((i * 0.7549 + 0.1) % 1) * (wide - 24), cy: 15 + ((i * 0.5698 + 0.2) % 1) * 46, r: 5, class: `${color(i, true)} dot`, style: 'stroke-width:1' });
    const t = degrees(p);
    pots.add('text', { x: x + wide / 2, y: 123, class: `${p.c} middle` }, `${p.name}, ${t > HOT ? `> ${HOT}` : say(t, 0)} °C`);
  }
  function draw() {
    pots.clear();
    if (mixed) pot(MIXED, 90, 180); else PURE.forEach((p, i) => pot(p, 8 + i * 120, 104));
    [...PURE, MIXED].forEach((p, i) => {
      const t = degrees(p), own = mixed === (p === MIXED);
      svg.show(lines[i], own || (mixed && p.c !== 'a'));
      svg.set(lines[i], { style: `stroke-width:3;stroke-opacity:${own ? 1 : 0.35}` });
      svg.show(spots[i], own && t <= HOT);
      svg.set(spots[i], { cx: X(heat), cy: Y(Math.min(t, HOT)) });
    });
    svg.set(now, { d: `M${X(heat)} 294V${Y(HOT)}`, style: 'stroke-opacity:.5' });
    for (const e of [halo, grip]) svg.set(e, { cx: X(heat) });
  }
  stage.drawn(draw);
  const boiling = () => (mixed ? [MIXED] : PURE).filter((p) => part(p) > 0 && part(p) < 1);
  stage.numbers(() => `${say(heat, 1)} kJ | boiling now: ${boiling().map((p) => `[${p.c}:${p.name}]`).join(', ') || 'none'}`);
  stage.handle({
    at: () => [X(heat), 294], way: 'sideways', to: (x) => warm((x - 44) / 300 * FULL),
    axes: [{ label: 'Heat', min: 0, max: FULL, step: 0.5, get: () => heat, set: warm, say: (v) => `${v} kilojoules` }],
  });
  const change = (v) => { mixed = !!v; heat = 1; };
  stage.choice({ label: 'The liquids', options: ['Each alone', 'Pentane + hexane'], get: () => Number(mixed), set: change });
  const set = (m, q) => () => { [mixed, heat] = [m, q]; stage.update(); };
  return {
    checks: { three: () => boiling().length === 3, water: () => !mixed && heat > 30 && boiling().length === 1, mixed: () => mixed && Math.abs(heat - over(MIXED)) <= 1 },
    solve: { three: set(false, 18), water: set(false, 43), mixed: set(true, 34) },
  };
});
