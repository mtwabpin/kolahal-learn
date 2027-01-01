// A beam that is pulled down, with strips on it that resist a little more when they are stretched. Four resistors in a bridge show a change of a thousandth.
visual('engineering-signals-bridge', (stage) => {
  const SUPPLY = 5, FACTOR = 2, STRAIN = 100e-6, WARM = 440e-6; // volts; change of resistance for each part of stretch; stretch for each newton; change for 20 K
  const COUNTS = [1, 2, 4];
  let force = 2, gauges = 0, warm = 0;
  /** What each of the four does, as a factor of its resistance. Up left, down left, up right, down right: 1 is stretched, -1 pressed, 0 is a fixed resistor. */
  const roles = () => [[0, 1, 0, 0], [-1, 1, 0, 0], [-1, 1, 1, -1]][gauges];
  const values = () => roles().map((k) => (k ? 1 + k * FACTOR * STRAIN * force + warm * WARM : 1));
  const output = () => { const [a, b, c, d] = values(); return SUPPLY * (b / (a + b) - d / (c + d)) * 1000; }; // in mV

  const W = 360, H = 318, svg = stage.svg(W, H, 'A beam held at its left end, below it a bridge of four resistors and a meter');
  const tip = () => 46 + force * 5, bend = (x, off = 0) => { const s = (x - 36) / 264; return 46 + off + force * 5 * s * s * (3 - s) / 2; };
  svg.add('rect', { x: 10, y: 12, width: 26, height: 72, rx: 4, class: 'f area' });
  const beam = svg.add('path', { class: 'f', style: 'stroke-width:14;stroke-opacity:.55;stroke-linecap:butt' }), strips = [svg.add('path', { class: 'c heavy' }), svg.add('path', { class: 'a heavy' })];
  const names = [svg.add('text', { x: 98, y: 24, class: 'c strong middle' }), svg.add('text', { x: 98, y: 84, class: 'a strong middle' })];
  const weight = svg.add('text', { x: 318, class: 'e strong' }), knob = [svg.add('circle', { cx: 300, r: 14, class: 'e halo' }), svg.add('circle', { cx: 300, r: 8, class: 'e grip' })];
  const heat = svg.add('text', { x: 350, y: 20, class: 'end strong' });
  // The bridge.
  const [CX, CY, D] = [138, 212, 76], ENDS = [[CX, CY - D], [CX - D, CY], [CX, CY + D], [CX + D, CY]];
  svg.add('path', { d: `M${CX} ${CY - D}H24V${CY - 17}M24 ${CY + 17}V${CY + D}H${CX}`, class: 'f bold' });
  svg.add('circle', { cx: 24, cy: CY, r: 17, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: `M19 ${CY - 7}H29M24 ${CY - 12}V${CY - 2}M19 ${CY + 8}H29`, class: 'f bold' });
  svg.add('text', { x: 24, y: CY - D - 8, class: 'middle' }, '5 V');
  svg.add('path', { d: `M${ENDS.map((p) => p.join(' ')).join('L')}Z`, class: 'f bold' });
  const arms = [[0, 1], [1, 2], [0, 3], [3, 2]].map(([a, b]) => {
    const x = (ENDS[a][0] + ENDS[b][0]) / 2, y = (ENDS[a][1] + ENDS[b][1]) / 2, out = Math.sign(x - CX);
    return { x, y, e: svg.add('rect', { rx: 2, transform: `rotate(${(y < CY) === (x < CX) ? -45 : 45} ${x} ${y})` }), t: svg.add('text', { x: x + out * 20, y: y + (y < CY ? -12 : 22), class: out < 0 ? 'end' : '' }) };
  });
  // The meter, between the two side corners.
  const [MX, MY, MR] = [296, 250, 52], turn = (mv) => limit(mv / 10, -1.05, 1.05) * 1.1, spot = (mv, r) => `${round(MX + r * Math.sin(turn(mv)), 1)} ${round(MY - r * Math.cos(turn(mv)), 1)}`;
  svg.add('path', { d: `M${CX - D} ${CY}H${CX - 12}M${CX + 12} ${CY}H${CX + D}`, class: 'd dashed' });
  svg.add('circle', { cx: CX, cy: CY, r: 13, class: 'd bold', style: 'fill:var(--card)' });
  svg.add('text', { x: CX, y: CY + 5, class: 'd strong middle' }, 'V');
  svg.add('path', { d: `M${spot(-10, MR)}A${MR} ${MR} 0 0 1 ${spot(10, MR)}`, class: 'f bold' });
  for (const v of [-10, -5, 0, 5, 10]) svg.add('path', { d: `M${spot(v, MR - 5)}L${spot(v, MR + 3)}`, class: 'f bold' });
  for (const v of [-10, 0, 10]) { const [x, y] = spot(v, MR + 15).split(' ').map(Number); svg.add('text', { x, y: y + 4, class: 'middle' }, say(v)); }
  const needle = svg.add('path', { class: 'd heavy' });
  svg.add('circle', { cx: MX, cy: MY, r: 5, class: 'd solid' });
  const shown = svg.add('text', { x: MX, y: MY + 30, class: 'd strong middle', style: 'font-size:18px' });

  stage.drawn(() => {
    const line = (from, to, off) => Array.from({ length: 17 }, (_, i) => { const x = from + (to - from) * i / 16; return `${round(x, 1)} ${round(bend(x, off), 1)}`; }).join('L');
    svg.set(beam, { d: `M${line(36, 300, 0)}`, class: warm ? 'c' : 'f' });
    strips.forEach((e, i) => { svg.set(e, { d: `M${line(46, 102, i ? 10 : -10)}` }); svg.show(e, i ? gauges > 0 : true); });
    const each = gauges === 2 ? 2 : 1;
    svg.set(names[0], {}, `${each} ${force ? 'stretched' : 'on top'}`);
    svg.set(names[1], {}, gauges ? `${each} ${force ? 'pressed' : 'below'}` : '');
    svg.set(weight, { y: tip() + 5 }, `${force} N`);
    for (const k of knob) svg.set(k, { cy: tip() });
    svg.set(heat, { class: `end strong ${warm ? 'c' : ''}` }, warm ? '40 °C' : '20 °C');
    const r = values();
    arms.forEach(({ x, y, e, t }, i) => {
      const k = roles()[i], long = 40 + k * force * 1.2, wide = 15;
      svg.set(e, { x: x - long / 2, y: y - wide / 2, width: long, height: wide, class: `${k > 0 ? 'c' : k < 0 ? 'a' : 'f'} bold`, style: 'fill:var(--card)' });
      const change = (r[i] - 1) * 100;
      svg.set(t, { class: `${i < 2 ? 'end' : ''} ${k > 0 ? 'c strong' : k < 0 ? 'a strong' : ''}`, style: 'font-size:13px' }, k ? `${change >= 0 ? '+' : ''}${say(change, 2)}%` : 'fixed');
    });
    svg.set(needle, { d: `M${MX} ${MY}L${spot(output(), MR - 8)}` });
    svg.set(shown, {}, `${say(output(), 1)} mV`);
  });
  stage.numbers(() => `[e:${force} N] | ${warm ? 40 : 20} °C | [d:meter] ${say(output(), 1)} mV`);
  const set = (v) => { force = limit(Math.round(v), 0, 10); };
  stage.handle({ at: () => [300, tip()], to: (x, y) => set((y - 46) / 5), way: 'upright', axes: [{ label: 'Force on the end of the beam', min: 0, max: 10, step: 1, get: () => force, set, say: (v) => `${v} N` }] });
  stage.choice({ label: 'How many strips measure', options: COUNTS.map((c) => (c > 1 ? `${c} gauges` : '1 gauge')), get: () => gauges, set: (i) => { gauges = i; } });
  stage.choice({ label: 'The beam', options: ['20 °C', '40 °C'], get: () => warm, set: (i) => { warm = i; } });
  const solve = (g, w, f) => () => { [gauges, warm, force] = [g, w, f]; stage.update(); }, has = (g, w, f) => () => !stage.held && gauges === g && warm === w && force === f;
  return { checks: { one: has(0, 0, 8), warm: has(0, 1, 0), four: has(2, 1, 8) }, solve: { one: solve(0, 0, 8), warm: solve(0, 1, 0), four: solve(2, 1, 8) } };
});
