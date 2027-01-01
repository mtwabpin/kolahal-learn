// The same piece of a chip, with smaller and smaller transistors. As long as the voltage falls with them, the heat stays. Then the voltage has to stay, and the clock can't rise any more.
visual('computers-chip-clock-stopped', (stage) => {
  const START = 2, LEAST = 1, COOLER = 2, BIG = 72; // V, V, how much heat the cooler takes, as a multiple of that at the start, and a transistor at the start in units
  let times = 1, clock = 1; // how many times smaller than at the start, and how many times as fast
  const volts = () => Math.max(LEAST, START / times);
  /** Heat from the same area: times² transistors, each with 1/times of the charge per volt, voltage squared, and the clock. */
  const heat = () => times * clock * (volts() / START) ** 2;

  const W = 360, H = 268, X0 = 14, Y0 = 34, SIDE = 2 * BIG, BAR = 246, LOW = 226, UNIT = 44;
  const svg = stage.svg(W, H, 'A piece of a chip with its transistors, and a bar for the heat it makes');
  const clip = `chip${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: X0, y: Y0, width: SIDE, height: SIDE }));
  svg.add('text', { x: X0, y: 20, class: 'strong' }, 'The same piece of chip');
  svg.add('text', { x: BAR - 16, y: 20, class: 'strong' }, 'Its heat');
  const warm = svg.add('rect', { x: X0, y: Y0, width: SIDE, height: SIDE, class: 'c solid plain' }), cells = svg.add('path', { class: 'f', style: 'fill:none', 'clip-path': `url(#${clip})` });
  svg.add('rect', { x: X0, y: Y0, width: SIDE, height: SIDE, class: 'f bold', style: 'fill:none' });
  const first = svg.add('rect', { x: X0, y: Y0, class: 'e area bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const facts = [200, 220, 240].map((y) => svg.add('text', { x: X0, y }));
  const bar = svg.add('rect', { x: BAR, width: 36, class: 'c solid plain' });
  svg.add('path', { d: `M${BAR - 8} ${LOW}H${BAR + 50}`, class: 'axis' });
  for (const v of [1, 2, 3, 4]) svg.add('text', { x: BAR - 12, y: LOW - v * UNIT + 5, class: 'end' }, v);
  svg.add('path', { d: `M${BAR - 8} ${LOW - COOLER * UNIT}H352`, class: 'a bold dashed' });
  svg.add('text', { x: 352, y: LOW - COOLER * UNIT - 8, class: 'a end' }, 'cooler');
  stage.drawn(() => {
    const s = BIG / times;
    let d = '';
    for (let k = 1; k * s < SIDE - 0.5; k++) d += `M${X0 + round(k * s, 2)} ${Y0}v${SIDE}M${X0} ${Y0 + round(k * s, 2)}h${SIDE}`;
    svg.set(cells, { d });
    svg.set(warm, { style: `fill-opacity:${round(0.06 + 0.14 * heat(), 2)}` });
    svg.set(first, { width: s, height: s });
    for (const c of [halo, grip]) svg.set(c, { cx: X0 + s, cy: Y0 + s });
    svg.set(bar, { y: LOW - heat() * UNIT, height: heat() * UNIT });
    svg.set(facts[0], {}, times === 1 ? 'four transistors' : `${say(times * times, 1)} times as many`);
    svg.set(facts[1], { class: volts() > LEAST ? '' : 'c strong' }, `${say(volts(), 2)} V${volts() > LEAST ? '' : ', can\'t go lower'}`);
    svg.set(facts[2], {}, `clock × ${say(clock, 2)}`);
  });
  stage.numbers(() => `${times === 1 ? '[e:Size] at the start' : `[e:${say(times, 1)} times] smaller`} | heat [c:× ${say(heat(), 2)}]${heat() > COOLER + 1e-9 ? ', too hot' : ''}`);
  const shrink = (v) => { times = limit(snap(v, 0.5), 1, 4); clock = Math.min(clock, times); };
  stage.handle({ at: () => [X0 + BIG / times, Y0 + BIG / times], to: (x, y) => shrink(BIG / Math.max(10, (x - X0 + y - Y0) / 2)), axes: [{ label: 'How many times smaller the transistors are', min: 1, max: 4, step: 0.5, get: () => times, set: shrink }] });
  stage.slider({ label: 'Clock', color: 'b', min: 1, max: 4, step: 0.25, get: () => clock, set: (v) => { clock = Math.min(v, times); }, say: (v) => (v === 1 ? 'as at the start' : `${say(v, 2)} times as fast`) });
  const go = (t, c) => () => { [times, clock] = [t, c]; stage.update(); };
  return {
    checks: { free: () => !stage.held && times === 2 && clock === 2, hot: () => !stage.held && times === 4 && clock === 4, cool: () => !stage.held && times === 4 && clock === 2 },
    solve: { free: go(2, 2), hot: go(4, 4), cool: go(4, 2) },
  };
});
