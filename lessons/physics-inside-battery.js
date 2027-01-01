// A battery has a resistance inside. A contact slides along a wire outside, and the battery's voltage is shared between inside and outside.
visual('physics-inside-battery', (stage) => {
  const FULL = 6, KINDS = [['Fresh', 1], ['Old', 3]], MOST = 10, OPEN = 10.5; // volts and ohms. At OPEN the contact is off the wire
  let kind = 0, outside = 5;
  const inner = () => KINDS[kind][1], open = () => outside > MOST, current = () => (open() ? 0 : FULL / (outside + inner())), volts = () => FULL - current() * inner();

  const LEFT = 40, OHM = 24, WIRE = 52, X = () => LEFT + (open() ? 11.4 : outside) * OHM, BOX = [26, 128, 190, 62], MID = BOX[1] + 31, RIGHT = BOX[0] + BOX[2];
  const svg = stage.svg(360, 306, 'A battery with a resistance inside it, a wire with a sliding contact and a voltmeter. On the right, how the voltage is shared');
  svg.add('path', { d: `M${BOX[0] + 30} ${MID}H12V${WIRE}H${LEFT}`, class: 'f heavy' });
  svg.add('line', { x1: LEFT, x2: LEFT + MOST * OHM, y1: WIRE, y2: WIRE, class: 'f', style: 'stroke-width:8;stroke-opacity:.35' });
  const used = svg.add('line', { x1: LEFT, y1: WIRE, y2: WIRE, class: 'b', style: 'stroke-width:8' });
  const lead = svg.add('path', { class: 'f heavy' });
  for (let r = 0; r <= MOST; r += 2) svg.add('text', { x: LEFT + r * OHM, y: WIRE - 20, class: 'middle' }, r === MOST ? '10 Ω' : r);
  const grip = [svg.add('circle', { cy: WIRE, r: 14, class: 'b halo' }), svg.add('circle', { cy: WIRE, r: 8, class: 'b grip' })];
  // The battery: what drives, and the resistance in it.
  svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2], height: BOX[3], rx: 10, class: 'e bold', style: 'fill:var(--card)' });
  svg.add('text', { x: BOX[0] + 2, y: BOX[1] - 8, class: 'e strong' }, 'battery');
  svg.add('path', { d: `M${BOX[0]} ${MID}H64M76 ${MID}H112M178 ${MID}H${RIGHT}`, class: 'f heavy' });
  svg.add('path', { d: `M64 ${MID - 17}V${MID + 17}`, class: 'f heavy' });
  svg.add('path', { d: `M75 ${MID - 9}V${MID + 9}`, class: 'f', style: 'stroke-width:7' });
  svg.add('text', { x: 50, y: MID - 12, class: 'strong middle' }, '+');
  const heat = svg.add('rect', { x: 112, y: MID - 11, width: 66, height: 22, rx: 4, class: 'c area bold' });
  const own = svg.add('text', { x: 145, y: MID - 16, class: 'c middle' });
  // The voltmeter, on the two ends of the battery.
  svg.add('path', { d: `M12 ${MID}V252H96M142 252H${RIGHT + 12}V${MID}`, class: 'a' });
  for (const x of [12, RIGHT + 12]) svg.add('circle', { cx: x, cy: MID, r: 3.5, class: 'a solid' });
  svg.add('path', { d: `M${RIGHT} ${MID}H${RIGHT + 12}`, class: 'f heavy' });
  svg.add('circle', { cx: 119, cy: 252, r: 29, class: 'a bold', style: 'fill:var(--tile)' });
  const reads = svg.add('text', { x: 119, y: 257, class: 'a strong middle' });
  svg.add('text', { x: 119, y: 300, class: 'middle' }, 'voltmeter');
  // 6 V as a column.
  const CX = 266, COL = 26, FOOT = 274, VOLT = 25;
  const low = svg.add('rect', { x: CX, width: COL, class: 'a area bold' }), high = svg.add('rect', { x: CX, y: FOOT - FULL * VOLT, width: COL, class: 'c area bold' });
  const lowName = [svg.add('text', { x: CX + COL + 8, class: 'a strong' }), svg.add('text', { x: CX + COL + 8 }, 'outside')], highName = [svg.add('text', { x: CX + COL + 8, class: 'c strong' }), svg.add('text', { x: CX + COL + 8 }, 'inside')];
  svg.add('text', { x: CX + COL / 2, y: FOOT + 20, class: 'strong middle' }, '6 V');

  function draw() {
    const x = X(), v = volts(), lost = FULL - v, cut = FOOT - v * VOLT;
    svg.set(used, { x2: Math.min(x, LEFT + MOST * OHM) });
    svg.show(used, !open());
    svg.set(lead, { d: `M${x} ${WIRE}V96Q${x} 108 ${x > 250 ? x - 12 : x + 12} 108H${RIGHT + 12}V${MID}` });
    for (const g of grip) svg.set(g, { cx: x });
    svg.set(heat, { 'fill-opacity': round(0.12 + Math.min(0.75, current() ** 2 * inner() / 16), 2) });
    svg.set(own, {}, `${inner()} Ω`);
    svg.set(reads, {}, `${say(v, 2)} V`);
    svg.set(low, { y: cut, height: v * VOLT });
    svg.set(high, { height: lost * VOLT });
    svg.show(high, lost > 0.01);
    const yLow = Math.max(cut + v * VOLT / 2, cut + 14), yHigh = FOOT - FULL * VOLT + Math.max(lost * VOLT / 2 - 6, -4);
    lowName.forEach((t, i) => svg.set(t, { y: yLow + i * 16 }, i ? undefined : `${say(v, 2)} V`));
    highName.forEach((t, i) => { svg.set(t, { y: yHigh + i * 16 }, i ? undefined : `${say(lost, 2)} V`); svg.show(t, lost > 0.01); });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Outside] ${open() ? 'open' : `${say(outside)} Ω`} | [c:Inside] ${inner()} Ω | Current ${is(current())} A`);
  const put = (r) => { outside = r > MOST + 0.2 ? OPEN : snap(limit(r, 0.5, MOST), 0.5); };
  stage.handle({
    at: () => [X(), WIRE], way: 'sideways', to: (x) => put((x - LEFT) / OHM),
    axes: [{ label: 'The contact on the wire', min: 0.5, max: OPEN, step: 0.5, get: () => outside, set: put, say: () => (open() ? 'off the wire' : `${outside} ohms`) }],
  });
  stage.choice({ label: 'Battery', options: ['Fresh battery', 'Old battery'], get: () => kind, set: (i) => { kind = i; } });
  const solve = (k, r) => () => { kind = k; put(r); stage.update(); };
  return {
    checks: { open: () => !stage.held && open(), four: () => !stage.held && !kind && outside === 2, old: () => !stage.held && kind === 1 && outside === 6 },
    solve: { open: solve(0, OPEN), four: solve(0, 2), old: solve(1, 6) },
  };
});
