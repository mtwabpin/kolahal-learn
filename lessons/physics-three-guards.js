// Three things that protect at home: the fuse looks for too much current, the ground wire leads it away, the residual current device
// compares what goes out with what comes back. The person decides which are there, and lets a wire come loose.
visual('physics-three-guards', (stage) => {
  // In amperes. Each device takes 10 A. A person: 230 V over about 1500 Ω. What flows through a ground wire is far more than any fuse lets pass.
  const FUSE = 16, EACH = 10, PERSON = 230 / 1500, MUCH = 200, TRIP = 0.03;
  let count = 1, loose = false, ground = false, guard = 0;
  const aside = () => (loose ? (ground ? MUCH : PERSON) : 0), used = () => count * EACH;
  const byFuse = () => used() + aside() > FUSE, byGuard = () => guard === 1 && aside() > TRIP, off = () => byFuse() || byGuard();

  const W = 360, H = 302, LIVE = 56, BACK = 92, CASE = [206, 34, 96, 150], RIGHT = CASE[0] + CASE[2], FLOOR = 258, WIRE = 214, EARTH = 20;
  const svg = stage.svg(W, H, 'Two wires from the fuse box to a washing machine with a metal case, a ground wire and a person who touches the case');
  svg.add('path', { d: `M0 ${FLOOR}H${W}V${FLOOR + 12}H0Z`, class: 'f area plain' });
  // The metal case, and behind it nothing.
  const metal = svg.add('rect', { x: CASE[0], y: CASE[1], width: CASE[2], height: CASE[3], rx: 8, class: 'f heavy', style: 'fill:var(--tile)' });
  svg.add('text', { x: CASE[0] + CASE[2] / 2, y: 20, class: 'middle' }, 'metal case');
  const live = svg.add('path', { class: 'c heavy' }), back = svg.add('path', { class: 'a heavy' });
  const loads = [254, 180, 154].map((x, i) => svg.add('rect', { x: x - (i ? 7 : 9), y: LIVE + 6, width: i ? 14 : 18, height: BACK - LIVE - 12, rx: 3, class: 'b area bold' }));
  const ties = [254, 180, 154].map((x) => svg.add('path', { d: `M${x} ${LIVE}V${LIVE + 6}M${x} ${BACK - 6}V${BACK}`, class: 'f bold' }));
  const branch = svg.add('path', { class: 'c heavy' });
  const earth = svg.add('path', { class: 'd heavy' }), stub = svg.add('path', { d: `M${CASE[0] + 14} ${CASE[1] + CASE[3]}V${WIRE}`, class: 'd heavy' });
  svg.add('path', { d: `M${EARTH} ${WIRE}V${FLOOR + 14}M${EARTH - 14} ${FLOOR + 14}H${EARTH + 14}M${EARTH - 9} ${FLOOR + 20}H${EARTH + 9}M${EARTH - 4} ${FLOOR + 26}H${EARTH + 4}`, class: 'd bold' });
  const earthName = svg.add('text', { x: 34, y: WIRE - 10, class: 'd strong' }, 'ground wire');
  // The person, one hand on the case.
  const PX = 334;
  const person = svg.add('path', { d: `M${PX} 128V188L${PX - 9} ${FLOOR}M${PX} 188L${PX + 9} ${FLOOR}M${RIGHT + 2} 146L${PX} 142L${PX + 13} 168`, style: 'stroke:var(--text);stroke-width:4;stroke-linejoin:round;stroke-linecap:round' });
  const head = svg.add('circle', { cx: PX, cy: 114, r: 11, style: 'fill:var(--text);stroke:none' });
  const through = svg.add('path', { class: 'c bold dashed' });
  // Fuse and residual current device.
  const box = svg.add('rect', { x: 40, y: LIVE - 13, width: 34, height: 26, rx: 5, class: 'e bold', style: 'fill:var(--card)' }), lever = svg.add('path', { class: 'e heavy' });
  svg.add('text', { x: 57, y: 36, class: 'e strong middle' }, 'fuse');
  const box2 = svg.add('rect', { x: 88, y: LIVE - 13, width: 42, height: BACK - LIVE + 26, rx: 5, class: 'e bold', style: 'fill:var(--card)' }), levers = svg.add('path', { class: 'e heavy' });
  const rcd = svg.add('text', { x: 109, y: 36, class: 'e strong middle' }, 'RCD');
  svg.add('text', { x: 2, y: LIVE - 9, class: 'c strong' }, 'L');
  svg.add('text', { x: 2, y: BACK + 18, class: 'a strong' }, 'N');
  const words = [svg.add('text', { x: 4, y: 138, class: 'strong' }), svg.add('text', { x: 4, y: 158 })];
  const grips = [['c', 'loose'], ['d', 'ground']].map(([c]) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const tip = () => [loose ? RIGHT - 3 : RIGHT - 32, 134], plug = () => [ground ? 148 : 190, WIRE];

  function draw() {
    const dead = off(), [tx, ty] = tip(), [gx] = plug(), pale = dead ? 0.35 : 1;
    svg.set(live, { d: `M0 ${LIVE}H${40}M74 ${LIVE}H${guard ? 88 : 274}${guard ? `M130 ${LIVE}H274` : ''}` });
    svg.set(back, { d: `M0 ${BACK}H${guard ? 88 : 254}${guard ? `M130 ${BACK}H254` : ''}` });
    svg.set(branch, { d: `M274 ${LIVE}V98Q274 ${ty} ${tx} ${ty}` });
    for (const e of [live, back, branch]) svg.set(e, { 'stroke-opacity': pale });
    svg.set(lever, { d: byFuse() ? `M40 ${LIVE}L66 ${LIVE - 11}` : `M40 ${LIVE}H74` });
    for (const e of [box2, levers, rcd]) svg.show(e, guard === 1);
    const open = byGuard();
    svg.set(levers, { d: [LIVE, BACK].map((y) => (open ? `M88 ${y}L120 ${y - 11}` : `M88 ${y}H130`)).join('') });
    loads.forEach((r, i) => { svg.show(r, i < count); svg.show(ties[i], i < count); svg.set(r, { 'fill-opacity': dead ? 0.1 : 0.5 }); });
    svg.set(earth, { d: `M${EARTH} ${WIRE}H146M${gx} ${WIRE}H${CASE[0] + 14}` });
    svg.set(metal, { class: loose && !dead ? 'c heavy' : 'f heavy' });
    const hurt = loose && !ground && !dead;
    svg.show(through, hurt);
    svg.set(through, { d: `M${RIGHT} 152L${PX + 5} 148L${PX + 5} 190L${PX} ${FLOOR + 6}H${EARTH}` });
    for (const e of [person, head]) svg.set(e, { opacity: 1 });
    const text = dead ? [byFuse() ? 'The fuse is open' : 'The RCD is open', loose && !ground && count * EACH <= FUSE ? 'after a fraction of a second' : byFuse() && !loose ? `${used()} A is more than 16 A` : 'at once: nothing is live now']
      : hurt ? ['The case is live', 'current through the person'] : ['The machine runs', loose ? '' : `${used()} A out and back`];
    svg.set(words[0], { class: hurt ? 'c strong' : 'strong' }, text[0]);
    svg.set(words[1], {}, text[1]);
    [[tx, ty], [gx, WIRE]].forEach(([x, y], i) => { for (const g of grips[i]) svg.set(g, { cx: x, cy: y }); });
    svg.set(earthName, {}, ground ? 'ground wire' : 'ground wire, broken');
  }
  stage.drawn(draw);
  const amps = (v) => `${v < 100 ? say(v, 2) : 'over 200'} A`;
  stage.numbers(() => (off() ? '[c:Out] 0 A | [a:Back] 0 A | Nothing flows' : `[c:Out] ${amps(used() + aside())} | [a:Back] ${amps(used())} | ${loose ? `**Missing ${amps(aside())}**` : 'Nothing is missing'}`));
  const state = (v, yes, no) => (v ? yes : no);
  stage.handle({
    at: tip, way: 'sideways', to: (x) => { loose = x > RIGHT - 17; },
    axes: [{ label: 'The loose wire', min: 0, max: 1, step: 1, get: () => Number(loose), set: (v) => { loose = v >= 0.5; }, say: (v) => state(v, 'touches the case', 'touches nothing') }],
  });
  stage.handle({
    at: plug, way: 'sideways', to: (x) => { ground = x < 169; },
    axes: [{ label: 'The ground wire', min: 0, max: 1, step: 1, get: () => Number(ground), set: (v) => { ground = v >= 0.5; }, say: (v) => state(v, 'connected', 'broken') }],
  });
  stage.stepper({ label: 'Devices of 10 A', color: 'b', min: 1, max: 3, get: () => count, set: (v) => { count = v; } });
  stage.choice({ label: 'What protects', options: ['Fuse', 'Fuse and RCD'], get: () => guard, set: (i) => { guard = i; } });
  const solve = (n, l, g, r) => () => { count = n; loose = l; ground = g; guard = r; stage.update(); };
  return {
    checks: { much: () => count > 1 && !loose && byFuse(), ground: () => count === 1 && loose && ground, missing: () => count === 1 && loose && !ground && byGuard() },
    solve: { much: solve(2, false, false, 0), ground: solve(1, true, true, 0), missing: solve(1, true, false, 1) },
    // In this order the danger is seen before what ends it.
    film: {
      ground: async (film) => { await film.set(2, 1); await film.set(0, 1); await film.wait(0.6); await film.set(1, 1); },
      missing: async (film) => { await film.set(1, 0); await film.wait(0.6); await film.set(3, 1); },
    },
  };
});
