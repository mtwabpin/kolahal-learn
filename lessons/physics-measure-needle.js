// A needle that is full at 1 mA measures much more: a side path takes most of a current, or a large resistor holds back a voltage.
visual('physics-measure-needle', (stage) => {
  const COIL = 90, FULL = 1; // ohms and milliamperes
  let volts = false, side = 40, front = 400, current = 10, battery = 1;
  /** What goes through the coil, in mA. */
  const coil = () => (volts ? 1000 * battery / (COIL + front) : current * side / (side + COIL));

  const PX = 180, PY = 118, RAD = 88, TURN = 52, svg = stage.svg(360, 300, 'A dial with a needle. Below it the coil that turns the needle, and the resistor that a finger makes longer or shorter');
  const spot = (part, r) => { const a = (part * 2 - 1) * TURN * Math.PI / 180; return [PX + r * Math.sin(a), PY - r * Math.cos(a)]; };
  const arc = Array.from({ length: 21 }, (_, k) => spot(k / 20, RAD).map((v) => round(v, 1)).join(' '));
  svg.add('path', { d: `M${arc.join('L')}`, class: 'f bold' });
  for (let k = 0; k <= 10; k++) { const [a, b] = spot(k / 10, RAD), [c, d] = spot(k / 10, RAD - (k % 5 ? 6 : 11)); svg.add('line', { x1: a, y1: b, x2: c, y2: d, class: 'f bold' }); }
  const ends = [0, 0.5, 1].map((p) => { const [x, y] = spot(p, RAD + (p === 0.5 ? 8 : 12)); return svg.add('text', { x, y: y + 4, class: p === 0 ? 'end' : p === 1 ? '' : 'middle' }); });
  const needle = svg.add('path', { class: 'c heavy' }), over = svg.add('text', { x: 314, y: 112, class: 'c strong middle' }, 'over the end');
  svg.add('circle', { cx: PX, cy: PY, r: 7, class: 'c solid' });
  // For currents: the way splits. Lines are as thick as what flows in them.
  const ROW = 164, LOW = 232, LEFT = 74, OHM = 2, split = svg.group(), row = svg.group(), flow = ['e', 'c', 'e'].map((c) => split.add('path', { class: c, style: 'stroke-linecap:butt' }));
  const box = (g, x, y, t) => { g.add('rect', { x: x - 30, y: y - 13, width: 60, height: 26, rx: 5, class: 'c bold', style: 'fill:var(--card)' }); g.add('text', { x, y: y + 5, class: 'middle strong' }, t); };
  const strip = split.add('line', { x1: LEFT, x2: LEFT + COIL * OHM, y1: LOW, y2: LOW, class: 'b', style: 'stroke-width:6;stroke-opacity:.3' }), used = split.add('line', { x1: LEFT, y1: LOW, y2: LOW, class: 'b', style: 'stroke-width:8' });
  box(split, 180, ROW, 'coil');
  const coilSay = split.add('text', { x: 222, y: ROW - 12, class: 'c strong' }), sideSay = split.add('text', { y: LOW + 32, class: 'b strong' });
  // For voltages: one way, coil and resistor in a row.
  const LINE = 218, KILO = 0.18;
  row.add('path', { d: `M20 ${ROW + 6}V${LINE}H${LEFT + 1000 * KILO}`, class: 'f bold' });
  row.add('line', { x1: LEFT, x2: LEFT + 1000 * KILO, y1: LINE, y2: LINE, class: 'b', style: 'stroke-width:6;stroke-opacity:.3' });
  const long = row.add('line', { x1: LEFT, y1: LINE, y2: LINE, class: 'b', style: 'stroke-width:8' }), tap = row.add('path', { class: 'f bold' });
  box(row, 180, ROW + 6, 'coil');
  row.add('path', { d: `M20 ${ROW + 6}H150`, class: 'f bold' });
  const frontSay = row.add('text', { y: LINE + 34, class: 'b strong' }), fed = row.add('text', { x: 30, y: 292, class: 'e strong' });
  const grip = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })], X = () => LEFT + (volts ? front * KILO : side * OHM);
  let hand = null;
  stage.drawn(() => {
    const i = coil(), part = Math.min(i / FULL, 1.08), x = X(), [nx, ny] = spot(part, RAD - 14);
    svg.set(needle, { d: `M${PX} ${PY}L${round(nx, 1)} ${round(ny, 1)}` });
    svg.show(over, i > FULL + 1e-6);
    ['0', volts ? '0.5' : '5', volts ? '1 V' : '10 mA'].forEach((t, k) => svg.set(ends[k], {}, t));
    svg.show(split, !volts);
    svg.show(row, volts);
    for (const g of grip) svg.set(g, { cx: x, cy: volts ? LINE : LOW });
    if (!volts) {
      const thick = (mA) => `stroke-width:${round(Math.max(0.01, mA * 1.8), 2)};stroke-linecap:butt;stroke-linejoin:miter`, mid = (ROW + LOW) / 2;
      svg.set(flow[0], { d: `M8 ${mid}H40M320 ${mid}H352`, style: thick(current) });
      svg.set(flow[1], { d: `M40 ${mid}V${ROW}H320V${mid}`, style: thick(i) });
      svg.set(flow[2], { d: `M40 ${mid}V${LOW}H${LEFT}M${x} ${LOW}H320V${mid}`, style: thick(current - i) });
      svg.set(used, { x2: x });
      svg.set(coilSay, {}, `${say(i)} mA`);
      svg.set(sideSay, { x: LEFT }, `side path ${say(side)} Ω: ${say(current - i)} mA`);
    } else {
      svg.set(long, { x2: x });
      svg.set(tap, { d: `M${x} ${LINE}V${ROW + 42}H340V${ROW + 6}H210` });
      svg.set(frontSay, { x: LEFT }, `in front: ${say(front)} Ω`);
      svg.set(fed, {}, `${say(battery)} V drives ${say(i)} mA`);
    }
  });
  stage.numbers(() => `Through the coil: [c:${say(coil())} mA] | The needle is full at 1 mA`);
  // Under a finger the last bit goes by itself. A key goes step by step.
  const near = (v, goal, by) => (stage.held && Math.abs(v - goal) <= by ? goal : v);
  const put = (v) => { if (volts) { v = snap(limit(v, 100, 1000), 10); front = near(v, 910, 15); } else side = near(Math.round(limit(v, 2, COIL)), 10, 1); };
  hand = stage.handle({
    at: () => [X(), volts ? LINE : LOW], way: 'sideways', to: (x) => put((x - LEFT) / (volts ? KILO : OHM)),
    axes: [{ label: 'The length of the resistor, in hundredths', min: 0, max: 100, step: 1, get: () => (volts ? front / 10 : side), set: (v) => put(volts ? v * 10 : v), say: () => `${volts ? front : side} ohms` }],
  });
  const feed = stage.slider({ label: 'Current to measure', color: 'e', min: 0, max: 10, step: 0.5, get: () => current, set: (v) => { current = v; }, say: (v) => `${say(v, 1)} mA` });
  const press = stage.slider({ label: 'Voltage to measure', color: 'e', min: 0, max: 1, step: 0.1, get: () => battery, set: (v) => { battery = v; }, say: (v) => `${say(v, 1)} V` });
  const mode = (on) => { volts = on; feed.show(!on); press.show(on); };
  stage.choice({ label: 'What it measures', options: ['For currents', 'For voltages'], get: () => Number(volts), set: (i) => mode(i === 1) });
  mode(false);
  const ok = (v) => !stage.held && volts === v;
  return {
    checks: { full: () => ok(false) && side === 10 && current === 10, half: () => ok(false) && side === 10 && current === 5, volt: () => ok(true) && front === 910 && Math.abs(battery - 1) < 1e-6 },
    solve: { full: () => { mode(false); side = 10; current = 10; stage.update(); }, half: () => { mode(false); side = 10; current = 5; stage.update(); }, volt: () => { mode(true); front = 910; battery = 1; stage.update(); } },
  };
});
