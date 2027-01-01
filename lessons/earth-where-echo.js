// Why the dot on the map jumps: a street seen from its end. Where a house is in the way, the signal of a satellite reaches the phone only over the wall across the
// street. That way is longer, and the phone takes it for a greater distance.
visual('earth-where-echo', (stage) => {
  const W = 360, H = 322, GROUND = 258, LEFT = 118, RIGHT = 248, WIDE = RIGHT - LEFT, TALL = 178, LOW = 90, M = 5; // M: units for a meter
  const UPA = 76, rad = (d) => d * TAU / 360; // A stands high in the left, and stays
  let d = 58, up = 56; // how far the person is from the left house, and how high B stands, in degrees
  const wall = () => d * Math.tan(rad(up)); // how high the echo touches the left house
  /** How the signal of B gets to the phone. The satellite is so far away that all its rays are parallel. */
  const way = () => ((WIDE - d) * Math.tan(rad(up)) >= LOW ? 'straight' : wall() <= TALL && wall() + WIDE * Math.tan(rad(up)) >= LOW ? 'echo' : 'none');
  /** How much longer the way over the wall is: as far as to the mirror image of the phone behind the wall. */
  const longer = () => (way() === 'echo' ? 2 * d * Math.cos(rad(up)) : 0);
  /** How far to the left the dot is. Only the difference of the two ways counts here, so the clock of the phone drops out. */
  const off = () => longer() / (Math.cos(rad(UPA)) + Math.cos(rad(up)));

  const svg = stage.svg(W, H, 'A street between two houses with a person in it, two satellites in the sky, and below it the dot that the phone shows');
  const clip = svg.add('clipPath', { id: 'where-echo' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const sky = svg.group({ 'clip-path': 'url(#where-echo)' });
  sky.add('rect', { x: 0, y: 0, width: W, height: GROUND, rx: 10, class: 'a area plain', style: 'fill-opacity:.1' });
  const shade = sky.add('path', { class: 'plain', style: 'fill:var(--text);fill-opacity:.12' });
  const wayA = sky.add('path', { class: 'd bold' });
  const house = (x1, x2, tall, cols) => {
    svg.add('rect', { x: x1, y: GROUND - tall, width: x2 - x1, height: tall, style: 'fill:var(--card);stroke:none' });
    svg.add('rect', { x: x1, y: GROUND - tall, width: x2 - x1, height: tall, class: 'f area' });
    for (let y = GROUND - tall + 12; y < GROUND - 20; y += 26) for (const x of cols) svg.add('rect', { x, y, width: 12, height: 14, rx: 1.5, class: 'f', style: 'fill:var(--card);stroke-opacity:.6' });
  };
  house(2, LEFT, TALL, [14, 40, 66, 92]);
  house(RIGHT, W - 2, LOW, [262, 288, 314, 338]);
  const wayB = svg.group({ 'clip-path': 'url(#where-echo)' }).add('path', { class: 'b heavy' }), stopped = svg.add('path', { class: 'b dashed' }), no = svg.add('path', { class: 'c bold' });
  svg.add('path', { d: `M2 ${GROUND}H${W - 2}`, style: 'stroke:var(--text);stroke-width:2' });
  // A strip with a tree, where nobody walks.
  svg.add('path', { d: `M${LEFT + 20} ${GROUND}v-22`, class: 'f heavy' });
  svg.add('circle', { cx: LEFT + 20, cy: GROUND - 34, r: 15, class: 'd area' });
  const sat = (color, name) => {
    const g = svg.group();
    g.add('path', { d: 'M-17 -4h11v8h-11zM6 -4h11v8h-11z', class: `${color} area` });
    g.add('rect', { x: -5, y: -6, width: 10, height: 12, rx: 2, class: `${color} solid` });
    g.add('text', { x: -22, y: 5, class: `${color} strong end` }, name);
    return g;
  };
  const satA = sat('d', 'A'), satB = sat('b', 'B'), ring = svg.add('circle', { r: 20, class: 'b halo' });
  const SKY = 232, MID = 183, high = (deg, side) => [MID + side * SKY * Math.cos(rad(deg)), GROUND - SKY * Math.sin(rad(deg))];
  svg.set(satA.root, { transform: `translate(${high(UPA, -1).map((v) => round(v)).join(' ')})` });
  const man = svg.group();
  man.add('circle', { cx: 0, cy: -27, r: 5, style: 'fill:var(--text);stroke:none' });
  man.add('path', { d: 'M0 -21V-9', style: 'stroke:var(--text);stroke-width:5' });
  man.add('circle', { r: 14, class: 'e halo' });
  man.add('circle', { r: 8, class: 'e grip' });
  const error = svg.arrow('a bold'), dot = svg.add('circle', { r: 7.5, class: 'a dot' }), name = svg.add('text', { y: GROUND + 56, class: 'a middle' }, 'the dot on the map');

  const DOT = GROUND + 30;
  function draw() {
    const x = LEFT + d, y = GROUND - 4, t = Math.tan(rad(up)), to = (x0, y0, side, slope) => [x0 + side * (y0 + 20) / slope, -20], w = way();
    svg.set(man.root, { transform: `translate(${round(x)} ${y})` });
    const b = high(up, 1);
    svg.set(satB.root, { transform: `translate(${round(b[0])} ${round(b[1])})` });
    svg.set(ring, { cx: b[0], cy: b[1] });
    svg.set(wayA, { d: `M${x} ${y}L${to(x, y, -1, Math.tan(rad(UPA))).join(' ')}` });
    // Where the right house keeps B's rays away.
    svg.set(shade, { d: `M${RIGHT} ${GROUND - LOW}V${GROUND}H${Math.max(LEFT, RIGHT - LOW / t)}V${GROUND - Math.max(0, LOW - WIDE * t)}Z` });
    const hit = [LEFT, y - wall()], block = [RIGHT, y - (WIDE - d) * t];
    svg.set(wayB, { d: w === 'straight' ? `M${x} ${y}L${to(x, y, 1, t).join(' ')}` : w === 'echo' ? `M${x} ${y}L${hit.join(' ')}L${to(...hit, 1, t).join(' ')}` : '' });
    for (const e of [stopped, no]) svg.show(e, w !== 'straight');
    svg.set(stopped, { d: `M${x} ${y}L${block.join(' ')}` });
    svg.set(no, { d: `M${block[0] - 6} ${block[1] - 6}l12 12m0 -12l-12 12` });
    const px = x - off();
    for (const e of [dot, name]) svg.show(e, w !== 'none');
    svg.set(dot, { cx: px, cy: DOT });
    svg.set(name, { x: limit(px, 62, 298) });
    if (w === 'echo') error.to(x, DOT, px + 9, DOT); else error.show(false);
  }
  stage.drawn(draw);
  const meters = (v) => Math.round(v / M);
  stage.numbers(() => (way() === 'none' ? '[b:B] no signal gets through | [a:Dot] missing' : way() === 'echo' ? `[b:Way of B] ${meters(longer())} m longer | [a:Dot] ${meters(off())} m off` : '[b:Way of B] straight | [a:Dot] where you are'));
  const walk = (v) => { d = limit(Math.round(v), 48, 122); }, rise = (v) => { up = limit(Math.round(v), 46, 86); };
  stage.handle({
    at: () => [LEFT + d, GROUND - 4], way: 'sideways', to: (x) => walk(x - LEFT),
    axes: [{ label: 'Where you stand in the street', min: 48, max: 122, step: 1, get: () => d, set: walk, say: (v) => `${say(v / M, 1)} m from the left house` }],
  });
  stage.handle({
    at: () => high(up, 1), to: (x, y) => rise(Math.atan2(GROUND - y, x - MID) * 360 / TAU),
    axes: [{ label: 'How high satellite B stands', min: 46, max: 86, step: 1, get: () => up, set: rise, say: (v) => `${v}°` }],
  });
  const go = (a, b) => () => { [d, up] = [a, b]; stage.update(); };
  return {
    checks: { echo: () => way() === 'echo', far: () => way() === 'echo' && meters(off()) >= 30, back: () => d >= 100 && way() === 'straight' },
    solve: { echo: go(84, 56), far: go(112, 53), back: go(112, 84) },
  };
});
