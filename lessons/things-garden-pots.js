// Three pots with a liter of sand, loam and clay, full of water. The sun is pulled on day by day, each plant drinks 10 ml a day, and the less is left, the harder its roots have to pull.
// Water at field capacity (0.33 bar) and at the wilting point (15 bar) from the ranges of FAO 56, table 19; between them a power law.
visual('things-garden-pots', (stage) => {
  const KINDS = [{ name: 'sand', full: 120, dry: 45, color: '#d3ae6c' }, { name: 'loam', full: 250, dry: 120, color: '#6f4b33' }, { name: 'clay', full: 360, dry: 220, color: '#a7604a' }];
  const MIDDLE = [66, 180, 294], LAST = 16, DRINK = 10, MOST = 15, FIRST = 0.33, TOP = 196, FOOT = 292, WIDE = 78, S0 = 40, S1 = 320, SUN = 24;
  let day = 0;
  const left = (k, d = day) => Math.max(k.dry, k.full - DRINK * d), pull = (k, d = day) => FIRST * (k.full / left(k, d)) ** (Math.log(MOST / FIRST) / Math.log(k.full / k.dry)), wilted = (k, d = day) => left(k, d) <= k.dry;
  const svg = stage.svg(360, 318, 'Three pots with plants in sand, loam and clay. Blue shows the water that is left, and an arrow how hard the roots pull');
  const X = (d) => S0 + d / LAST * (S1 - S0), Y = (ml) => FOOT - ml / 400 * (FOOT - TOP), leaf = '#6fae55';
  svg.add('path', { d: `M${S0} ${SUN}H${S1}`, class: 'f bold' }); for (let d = 0; d <= LAST; d += 2) svg.add('path', { d: `M${X(d)} ${SUN - 4}V${SUN + 4}`, class: 'f' });
  const plants = svg.group(), pots = KINDS.map((k, i) => {
    const x = MIDDLE[i];
    svg.add('rect', { x: x - WIDE / 2, y: TOP, width: WIDE, height: FOOT - TOP, rx: 5, style: `fill:${k.color};stroke:none` });
    const water = svg.add('rect', { x: x - WIDE / 2 + 5, width: WIDE - 10, rx: 2, style: 'fill:color-mix(in srgb, var(--info) 60%, var(--card));stroke:none' });
    svg.add('path', { d: `M${x - WIDE / 2 + 2} ${Y(k.dry)}H${x + WIDE / 2 - 2}`, class: 'c heavy' });
    svg.add('path', { d: `M${x - WIDE / 2} ${TOP - 4}V${FOOT}H${x + WIDE / 2}V${TOP - 4}`, class: 'f heavy' });
    svg.add('text', { x, y: 312, class: 'middle strong' }, k.name);
    return { water, pull: svg.add('text', { x, y: 186, class: 'middle strong c' }) };
  });
  const ball = [svg.add('circle', { cy: SUN, r: 17, class: 'b halo' }), svg.add('circle', { cy: SUN, r: 10, class: 'b grip' })];
  /** A plant with four leaves. droop goes from 0 to 1. */
  const plant = (x, droop) => {
    const lean = 22 * droop, top = 72 + 34 * droop, color = `color-mix(in srgb, #a89a5e ${round(droop * 85)}%, ${leaf})`;
    plants.add('path', { d: `M${x} 168C${x} 130 ${x} ${top} ${x + lean} ${top}`, style: `stroke:${color};stroke-width:5;fill:none;stroke-linecap:round` });
    for (const [s, y, l] of [[-1, 142, 1.35], [1, 126, 1.35], [-1, 106, 1.15], [1, 92, 1.1]]) { const t = (168 - y) / 96; plants.add('path', { d: 'M0 0C6 -11 20 -12 28 0C20 11 6 10 0 0Z', transform: `translate(${round(x + lean * t * t, 1)} ${round(y + 12 * droop * t, 1)}) rotate(${round(s > 0 ? -28 + 85 * droop : 208 - 85 * droop)}) scale(${round(l * (1 - 0.3 * droop), 2)})`, style: `fill:${color};stroke:none` }); }
  };
  stage.drawn(() => {
    plants.clear();
    KINDS.forEach((k, i) => {
      const ml = left(k), p = pull(k);
      plant(MIDDLE[i], limit(Math.log(p / 5) / Math.log(3), 0, 1));
      svg.set(pots[i].water, { y: Y(ml), height: FOOT - Y(ml) }); svg.set(pots[i].pull, {}, `${p < 9.95 ? p.toFixed(1) : Math.round(p)} bar`);
    });
    for (const b of ball) svg.set(b, { cx: X(day) });
  });
  stage.numbers(() => `Day **${day}** | Water left: ${KINDS.map((k) => `${k.name} [a:${left(k)} ml]`).join(' | ')}`);
  const set = (v) => { day = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [X(day), SUN], way: 'sideways', to: (x) => set((x - S0) / (S1 - S0) * LAST), axes: [{ label: 'Days without rain', min: 0, max: LAST, step: 1, get: () => day, set, say: (v) => `day ${v}` }] });
  const go = (d) => () => { day = d; stage.update(); };
  return {
    checks: { five: () => !stage.held && day === 5, first: () => !stage.held && wilted(KINDS[0]) && !wilted(KINDS[1]), all: () => !stage.held && KINDS.every((k) => wilted(k)) },
    solve: { five: go(5), first: go(8), all: go(14) },
  };
});
