// Two lamps in a row, or each in a way of its own. A finger carries one gap along the wires, and every way that runs through the gap goes dark.
visual('primary-lamp-two-ways', (stage) => {
  const W = 360, H = 284, LEFT = 50, MID = 190, RIGHT = 310, TOP = 54, LOW = 246, HALF = (TOP + LOW) / 2, PARK = [118, HALF], NEAR = 26, STEP = 24;
  // The pieces of wire where the gap can be: from, to, and the lamps whose way runs through it. None of them reaches a lamp, the battery or a fork.
  const BOTH = [1, 2];
  const PLANS = [
    {
      lamps: [[180, TOP, true], [RIGHT, HALF]],
      wires: [[LEFT, HALF - 55, LEFT, TOP, BOTH], [LEFT, TOP, 138, TOP, BOTH], [222, TOP, RIGHT, TOP, BOTH], [RIGHT, TOP, RIGHT, HALF - 42, BOTH],
        [RIGHT, HALF + 42, RIGHT, LOW, BOTH], [RIGHT, LOW, LEFT, LOW, BOTH], [LEFT, LOW, LEFT, HALF + 55, BOTH]],
      ways: [[BOTH, `M${LEFT} ${HALF}V${TOP}H${RIGHT}V${LOW}H${LEFT}V${HALF}`, 'a', 0]],
    },
    {
      lamps: [[MID, HALF], [RIGHT, HALF]],
      wires: [[LEFT, HALF - 55, LEFT, TOP, BOTH], [LEFT, TOP, MID - 20, TOP, BOTH], [MID - 20, LOW, LEFT, LOW, BOTH], [LEFT, LOW, LEFT, HALF + 55, BOTH],
        [MID, TOP + 20, MID, HALF - 42, [1]], [MID, HALF + 42, MID, LOW - 20, [1]],
        [MID + 20, TOP, RIGHT, TOP, [2]], [RIGHT, TOP, RIGHT, HALF - 42, [2]], [RIGHT, HALF + 42, RIGHT, LOW, [2]], [RIGHT, LOW, MID + 20, LOW, [2]]],
      // The two ways differ by 240 units, ten steps of the dots: so on the wire they share, the dots of one stay between those of the other.
      ways: [[[1], `M${LEFT} ${HALF}V${TOP}H${MID}V${LOW}H${LEFT}V${HALF}`, 'a', 0], [[2], `M${LEFT} ${HALF}V${TOP}H${RIGHT}V${LOW}H${LEFT}V${HALF}`, 'd', STEP / 2]],
    },
  ];
  let plan = 0, [x, y] = PARK, moved = 0;
  /** Whether the finger is over a lamp or the battery. The gap goes to the wire beside it then, so that it never lies on them. */
  const over = () => PLANS[plan].lamps.some(([a, b]) => Math.hypot(x - a, y - b) < 50) || (x < LEFT + 48 && Math.abs(y - HALF) < 62);
  /** Where the gap is: on the nearest wire, if one is near, with the lamps it cuts off. */
  function gap() {
    let best = { at: [x, y], cuts: [] }, least = over() ? Infinity : NEAR;
    for (const [x1, y1, x2, y2, cuts] of PLANS[plan].wires) {
      const p = [limit(x, Math.min(x1, x2), Math.max(x1, x2)), limit(y, Math.min(y1, y2), Math.max(y1, y2))], d = Math.hypot(p[0] - x, p[1] - y);
      if (d < least) [best, least] = [{ at: p, cuts }, d];
    }
    return best;
  }
  const lit = (lamp) => !gap().cuts.includes(lamp);

  const svg = stage.svg(W, H, 'A battery and two lamps joined by wires, and a gap that a finger puts into a wire');
  const grounds = PLANS.map((p, i) => svg.add('path', { d: i ? `M${LEFT} ${TOP}H${RIGHT}V${LOW}H${LEFT}ZM${MID} ${TOP}V${LOW}` : `M${LEFT} ${TOP}H${RIGHT}V${LOW}H${LEFT}Z`, class: 'f', style: 'stroke-width:7;stroke-opacity:.45' }));
  const flows = PLANS.map((p) => p.ways.map(([lamps, d, color, from]) => ({ lamps, from, line: svg.add('path', { d, class: color }) })));
  svg.add('path', { d: `M${LEFT - 20} ${HALF - 37}h40v74h-40Z`, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: LEFT - 20, y: HALF - 37, width: 40, height: 74, rx: 6, class: 'f area bold' });
  svg.add('rect', { x: LEFT - 8, y: HALF - 45, width: 16, height: 8, rx: 2, class: 'f solid' });
  svg.add('text', { x: LEFT, y: HALF - 14, class: 'strong middle', style: 'font-size:20px' }, '+');
  svg.add('text', { x: LEFT, y: HALF + 26, class: 'strong middle', style: 'font-size:20px' }, '−');
  const star = (from, to) => Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * TAU, c = Math.cos(a), s = Math.sin(a); return `M${round(from * c, 1)} ${round(from * s, 1)}L${round(to * c, 1)} ${round(to * s, 1)}`; }).join('');
  const lamps = [1, 2].map((name) => {
    const g = svg.group(), rays = g.add('path');
    g.add('circle', { r: 23, style: 'fill:var(--card);stroke:none' });
    return { name, g, rays, glass: g.add('circle', { r: 23 }), text: g.add('text', { y: 7, class: 'strong middle', style: 'font-size:20px;stroke:none' }, name) };
  });
  const ring = svg.add('circle', { r: 17, class: 'e bold', style: 'fill:var(--card)' }), halo = svg.add('circle', { r: 23, class: 'e halo' });
  const cutEnds = svg.add('path', { class: 'f', style: 'stroke-width:7' }), word = svg.add('text', { class: 'e strong middle' }, 'gap');

  function draw() {
    const { at: [gx, gy], cuts } = gap(), all = PLANS[plan];
    grounds.forEach((g, i) => svg.show(g, i === plan));
    flows.forEach((list, i) => list.forEach(({ lamps: on, from, line }) => {
      const runs = i === plan && on.every(lit);
      svg.show(line, runs);
      if (runs) svg.set(line, { style: `stroke-width:9;stroke-dasharray:.1 ${STEP - 0.1};stroke-dashoffset:${-moved - from}` });
    }));
    lamps.forEach(({ name, g, rays, glass }, i) => {
      const on = lit(name), [lx, ly] = all.lamps[i];
      svg.set(g.root, { transform: `translate(${lx} ${ly})` });
      svg.show(rays, on);
      // In a row each lamp gets half of what the battery gives, and is darker.
      svg.set(rays, { d: plan ? star(29, 41) : star(29, 33), class: plan ? 'b heavy' : 'b bold' });
      svg.set(glass, { class: on ? 'b area bold' : 'f bold', style: on ? `fill-opacity:${plan ? 0.6 : 0.22}` : 'fill:none' });
    });
    for (const e of [ring, halo]) svg.set(e, { cx: gx, cy: gy });
    svg.show(cutEnds, cuts.length > 0);
    svg.show(word, !cuts.length);
    svg.set(word, { x: gx, y: gy + 5 });
    if (cuts.length) {
      const flat = Math.abs(gy - TOP) < 1 || Math.abs(gy - LOW) < 1;
      svg.set(cutEnds, { d: flat ? `M${gx - 17} ${gy}h6M${gx + 17} ${gy}h-6` : `M${gx} ${gy - 17}v6M${gx} ${gy + 17}v-6` });
    }
  }
  const motion = stage.motion((s) => { moved = (moved + s * 45) % STEP; draw(); }, { held: false });
  const look = () => { if (!lit(1) && !lit(2)) motion.rest(); else if (!motion.on && !stage.calm) motion.go(); };
  const carry = (px, py) => { [x, y] = [limit(px, LEFT, RIGHT), limit(py, TOP, LOW)]; look(); };
  const choose = (i) => { plan = i; carry(...PARK); };
  stage.drawn(draw);
  stage.numbers(() => [1, 2].map((n) => `Lamp ${n}: ${lit(n) ? 'lights up' : 'dark'}`).join(' | '));
  const words = () => { const { cuts } = gap(); return cuts.length ? `in the wire of ${cuts.length > 1 ? 'both lamps' : `lamp ${cuts[0]}`}` : 'not in a wire'; };
  stage.handle({
    at: () => gap().at, to: carry,
    axes: [
      { label: 'Gap, left and right', min: LEFT, max: RIGHT, step: 4, get: () => x, set: (v) => carry(v, y), say: words },
      { label: 'Gap, up and down', min: TOP, max: LOW, step: 4, get: () => y, set: (v) => carry(x, v), say: words },
    ],
  });
  stage.choice({ label: 'How the lamps are joined', options: ['In a row', 'Each its own path'], get: () => plan, set: choose });
  const set = (i, px, py) => () => { choose(i); carry(px, py); stage.update(); };
  return {
    checks: { row: () => !plan && !lit(1) && !lit(2), one: () => plan === 1 && !lit(1) && lit(2), both: () => plan === 1 && !lit(1) && !lit(2) },
    solve: { row: set(0, 118, LOW), one: set(1, MID, 92), both: set(1, 118, TOP) },
    film: {
      row: async (film) => { await film.move(PARK, [118, LOW], 1.2, carry); await film.wait(0.8); },
      one: async (film) => { await film.set(1, 1); await film.wait(0.8); await film.move(PARK, [MID, 92], 1.2, carry); await film.wait(0.8); },
      both: async (film) => { await film.move([MID, 92], [118, TOP], 1.2, carry); await film.wait(0.8); },
    },
  };
});
