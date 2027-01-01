// A real transformer, and where its power goes: in from the left, out at the right, and down as heat of the iron and of the copper.
// A finger pulls the power that the load takes, and in the test with a short circuit the voltage of the source.
visual('engineering-transformer-real', (stage) => {
  // 10 kVA, 1000 V to 250 V. The iron takes 50 W at 1000 V. The copper takes 200 W at the full current of 10 A. Shorted, 50 V drive that current.
  const FULL = 10, VOLTS = 1000, IRON = 50, COPPER = 200, SHORT = 50;
  let test = 0, load = 10, volts = 20; // load in kW
  const amps = () => (test ? volts / SHORT * FULL : load * 1000 / VOLTS);
  const iron = () => IRON * (test ? volts / VOLTS : 1) ** 2, copper = () => COPPER * (amps() / FULL) ** 2;
  const out = () => (test ? 0 : load * 1000), taken = () => out() + iron() + copper();

  const W = 360, H = 322, FOOT = 234, WIDE = 0.005, LOSS = 0.2; // units for each watt: losses 40 times as wide
  const svg = stage.svg(W, H, 'Above, a source, a power meter, a transformer and a load. Below, a stream of power with two branches of heat');
  const [X1, X2, TOP, LOW] = [172, 240, 34, 112];
  svg.add('path', { d: `M60 54V${TOP - 8}H${X1 - 26}V50M${X1 - 26} 96V${LOW + 8}H60V92M${X2 + 26} 50V${TOP - 8}H326V52M326 94V${LOW + 8}H${X2 + 26}V96`, class: 'f bold' });
  svg.add('path', { d: `M${X1} ${TOP}H${X2}V${LOW}H${X1}Z`, style: 'stroke:var(--line);stroke-width:18' });
  const core = svg.add('path', { d: `M${X1} ${TOP}H${X2}V${LOW}H${X1}Z`, class: 'b' });
  const coils = [[X1, 8, -1], [X2, 5, 1]].map(([x, n, side]) => {
    let d = `M${x + side * 26} 50H${x + side * 14}`;
    for (let k = 0; k < n; k++) { const y = 50 + k * 46 / (n - 1); d += `M${x - 14} ${y - 1.5}L${x + 14} ${y + 1.5}`; }
    return [svg.add('path', { d: `${d}M${x + side * 14} 96H${x + side * 26}`, class: 'f', style: 'stroke-width:3.5' }), svg.add('path', { d, class: 'c' })];
  });
  svg.add('circle', { cx: 60, cy: 73, r: 19, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: 'M49 73c4 -11 8 -11 11 0s7 11 11 0', class: 'f bold' });
  svg.add('circle', { cx: 104, cy: TOP - 8, r: 15, class: 'a bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 104, y: TOP - 3, class: 'a strong middle' }, 'W');
  const watts = svg.add('text', { x: 113, y: 59, class: 'a strong middle' });
  const given = svg.add('text', { x: 60, y: 140, class: 'middle' }), current = svg.add('text', { x: 148, y: 140, class: 'c' });
  const box = svg.add('rect', { x: 317, y: 52, width: 18, height: 42, rx: 2, class: 'f bold', style: 'fill:var(--card)' });
  const bridge = svg.add('path', { d: 'M326 50V96', class: 'f heavy' }), what = svg.add('text', { x: 352, y: 140, class: 'end' });
  const river = svg.add('path', { class: 'a area' });
  const branch = [['b', 92], ['c', 204]].map(([c, x]) => ({ x, e: svg.add('path', { class: `${c} area` }), t: svg.add('text', { x, y: 317, class: `${c} strong middle` }) }));
  ['losses drawn', '40 times', 'as wide'].forEach((t, i) => svg.add('text', { x: 352, y: 258 + i * 17, class: 'end' }, t));
  const label = svg.add('text', { x: 308, class: 'a strong end' });
  const knob = [svg.add('circle', { cx: 330, r: 14, class: 'a halo' }), svg.add('circle', { cx: 330, r: 8, class: 'a grip' })];
  const scale = svg.group();
  scale.add('path', { d: 'M18 114V24M12 114H24', class: 'f' });
  const pole = scale.add('path', { class: 'd heavy' }), pin = [scale.add('circle', { cx: 18, r: 14, class: 'd halo' }), scale.add('circle', { cx: 18, r: 8, class: 'd grip' })];
  const edge = () => FOOT - Math.max(1.5, load * 1000 * WIDE), height = () => 114 - volts * 1.5;

  stage.drawn(() => {
    const [fe, cu] = [iron(), copper()], left = FOOT - Math.max(1.5, taken() * WIDE), right = FOOT - out() * WIDE;
    svg.set(core, { style: `stroke-width:18;stroke-opacity:${round(0.75 * fe / IRON)}` });
    for (const [, hot] of coils) svg.set(hot, { style: `stroke-width:3.5;stroke-opacity:${round(limit(cu / 150, 0, 1))}` });
    svg.set(watts, {}, `${say(taken(), 0)} W`);
    svg.set(given, {}, `${test ? volts : VOLTS} V`);
    svg.set(current, {}, `${say(amps(), 1)} A`);
    svg.set(what, {}, test ? 'short circuit' : load ? 'load' : 'open');
    svg.show(box, !test && load > 0);
    svg.show(bridge, test === 1);
    svg.set(river, { d: `M4 ${FOOT}V${left}H150L190 ${right}H330V${FOOT}Z` });
    branch.forEach(({ x, e, t }, i) => {
      const w = Math.max(0.6, (i ? cu : fe) * LOSS) / 2, tip = 302, neck = tip - 6 - Math.min(w * 0.5, 14);
      svg.set(e, { d: `M${x - w} ${FOOT}V${neck}H${x - w - 5}L${x} ${tip}L${x + w + 5} ${neck}H${x + w}V${FOOT}Z` });
      svg.set(t, {}, `${i ? 'copper' : 'iron'} ${say(i ? cu : fe, i || !test ? 0 : 1)} W`);
    });
    for (const e of knob) { svg.set(e, { cy: edge() }); svg.show(e, !test); }
    svg.set(label, { y: edge() - 7 }, test ? '' : `${say(load, 1)} kW out`);
    svg.show(scale, test === 1);
    svg.set(pole, { d: `M18 114V${height()}` });
    for (const e of pin) svg.set(e, { cy: height() });
  });
  stage.numbers(() => (test ? `[d:${volts} V] drive ${say(amps(), 1)} A | [c:copper] ${say(copper(), 0)} W` : `[a:Out] ${say(out(), 0)} W of ${say(taken(), 0)} W | efficiency ≈ ${say(100 * out() / taken(), 1)}%`));
  const pull = stage.handle({ at: () => [330, edge()], to: (x, y) => { load = limit(snap((FOOT - y) / WIDE / 1000, 0.5), 0, 12.5); }, way: 'upright', axes: [{ label: 'Power that the load takes', min: 0, max: 12.5, step: 0.5, get: () => load, set: (v) => { load = v; }, say: (v) => `${say(v)} kW` }] });
  const turn = stage.handle({ at: () => [18, height()], to: (x, y) => { volts = limit(snap((114 - y) / 1.5, 1), 0, 60); }, way: 'upright', axes: [{ label: 'Voltage of the source', min: 0, max: 60, step: 1, get: () => volts, set: (v) => { volts = v; }, say: (v) => `${v} V` }] });
  const which = () => { pull.show(!test); turn.show(test === 1); };
  which();
  stage.choice({ label: 'What is at the second coil', options: ['With a load', 'Short circuit'], get: () => test, set: (i) => { test = i; which(); } });
  const solve = (t, p, v) => () => { [test, load, volts] = [t, p ?? load, v ?? volts]; which(); stage.update(); };
  return {
    checks: { open: () => !test && load === 0, short: () => test === 1 && volts === SHORT, best: () => !test && !stage.held && load === 5 },
    solve: { open: solve(0, 0), short: solve(1, null, SHORT), best: solve(0, 5) },
  };
});
