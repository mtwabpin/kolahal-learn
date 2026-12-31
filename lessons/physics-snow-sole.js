// Pressure: somebody stands on snow on one sole. A finger pulls at the sole's corner: its squares share the weight, and the snow gives way less.
visual('physics-snow-sole', (stage) => {
  const LONG = 5, WIDE = 4; // in squares of 10 cm by 10 cm
  let long = 3, wide = 1, loaded = false;
  const force = () => (loaded ? 1200 : 600), squares = () => long * wide, each = () => force() / squares();
  const pressure = () => each() / 0.01 / 1000; // in kPa: a square is 0.01 m²

  const W = 360, H = 300, SNOW = 86, GROUND = 154, CELL = 29, L = 20, TOP = 172, MID = L + LONG * CELL / 2;
  const svg = stage.svg(W, H, 'A person on snow, and the sole of the shoe seen from below, cut into squares');
  const deep = () => 58 * Math.sqrt(pressure() / 120); // how far the snow gives way: a picture, not a measurement
  const snow = svg.add('path', { class: 'f area plain' }), edge = svg.add('path', { class: 'f bold' });
  svg.add('path', { d: `M8 ${GROUND}H${W - 8}`, class: 'axis' });
  const person = svg.group();
  person.add('path', { d: `M${MID} -4V-28M${MID} -28V-54M${MID} -50L${MID - 13} -34M${MID} -50L${MID + 13} -34M${MID} -28L${MID - 9} -16L${MID - 15} -20`, class: 'heavy' });
  person.add('circle', { cx: MID, cy: -65, r: 8, class: 'solid' });
  const load = person.group();
  load.add('rect', { x: MID - 46, y: -62, width: 32, height: 32, rx: 4, class: 'a area' });
  load.add('path', { d: `M${MID - 14} -46H${MID}`, class: 'a bold' });
  const sole = person.add('rect', { y: -6, height: 6, rx: 2, class: 'd solid plain' });
  const down = svg.arrow('a heavy'), downText = svg.add('text', { x: MID + 58, class: 'a strong' });
  const cut = svg.add('path', { class: 'c dashed' }), cutText = svg.add('text', { x: 258, class: 'c strong' });
  const cells = Array.from({ length: LONG * WIDE }, (_, i) => {
    const x = L + i % LONG * CELL, y = TOP + Math.floor(i / LONG) * CELL;
    return [svg.add('rect', { x, y, width: CELL, height: CELL }), svg.add('text', { x: x + CELL / 2, y: y + 15, class: 'middle' })];
  });
  const outline = svg.add('rect', { x: L, y: TOP, rx: 5, class: 'd bold' });
  const words = [0, 1, 2].map((i) => svg.add('text', { x: 196, y: TOP + 42 + i * 24, class: i === 2 ? 'c strong' : i ? 'a' : 'd' }));
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  const corner = () => [L + long * CELL, TOP + wide * CELL];

  function draw() {
    const low = SNOW + deep(), from = MID - long * CELL / 2, to = MID + long * CELL / 2, n = each();
    svg.set(edge, { d: `M8 ${SNOW}H${from - 2}V${low}H${to + 2}V${SNOW}H${W - 8}` });
    svg.set(snow, { d: `M8 ${SNOW}H${from - 2}V${low}H${to + 2}V${SNOW}H${W - 8}V${GROUND}H8Z` });
    svg.set(person.root, { transform: `translate(0 ${round(low)})` });
    svg.set(sole, { x: from, width: to - from });
    svg.show(load, loaded);
    down.to(MID + 46, low - 64, MID + 46, low - 64 + force() * 0.045);
    svg.set(downText, { y: low - 48 }, `${force()} N`);
    svg.set(cut, { d: `M250 ${SNOW}V${low}` });
    svg.set(cutText, { y: (SNOW + low) / 2 + 5 }, 'sinks in');
    svg.show(cutText, deep() > 20);
    cells.forEach(([box, text], i) => {
      const on = i % LONG < long && Math.floor(i / LONG) < wide;
      svg.set(box, { class: on ? 'c area' : 'grid', style: on ? `fill-opacity:${round(limit(0.1 + n / 900, 0.1, 0.75))};stroke-width:1` : null });
      svg.set(text, {}, on ? say(n, 0) : '');
    });
    svg.set(outline, { width: long * CELL, height: wide * CELL });
    svg.set(words[0], {}, `${squares()} ${squares() === 1 ? 'square' : 'squares'} of 10 cm`);
    svg.set(words[1], {}, `share ${force()} N`);
    svg.set(words[2], {}, `each ${is(n, 0).replace('= ', '')} N`);
    const [x, y] = corner();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:F] = ${force()} N | [d:A] = ${say(squares() / 100)} m² | [c:p] ${is(pressure(), 1)} kPa`);
  const pull = (a, b) => { long = limit(Math.round(a), 1, LONG); wide = limit(Math.round(b), 1, WIDE); };
  stage.handle({
    at: corner, to: (x, y) => pull((x - L) / CELL, (y - TOP) / CELL),
    axes: [
      { label: 'Length of the sole, in squares', min: 1, max: LONG, step: 1, get: () => long, set: (v) => pull(v, wide) },
      { label: 'Width of the sole, in squares', min: 1, max: WIDE, step: 1, get: () => wide, set: (v) => pull(long, v) },
    ],
  });
  stage.choice({ label: 'Load', options: ['60 kg alone', 'With 60 kg more'], get: () => Number(loaded), set: (i) => { loaded = i === 1; } });
  const set = (a, b, l) => () => { [long, wide, loaded] = [a, b, l]; stage.update(); };
  return {
    checks: {
      half: () => !loaded && squares() === 6,
      load: () => loaded && squares() === 12,
      heel: () => !loaded && squares() === 1,
    },
    solve: { half: set(3, 2, false), load: set(4, 3, true), heel: set(1, 1, false) },
  };
});
