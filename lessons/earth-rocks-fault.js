// A block of crust between two walls. The finger moves the right wall: the push from the side changes until the rock slips, and where it slips says which push was the largest.
// The limit is friction on cracks that lie in the worst direction (coefficient 0.6), so the largest push can be 3.12 times the smallest. Water in the cracks carries a part of both.
visual('earth-rocks-fault', (stage) => {
  const W = 360, H = 290, LEFT = 24, WIDE = 210, TOP = 104, LOW = 244, LAYER = 22, COLORS = ['b', 'd', 'a', 'f', 'c'];
  const ABOVE = 52, MU = 0.6, TIMES = (Math.sqrt(MU * MU + 1) + MU) ** 2, WATER = 20; // MPa, 2 km down: 26 for each km of rock, 10 for each km of water
  const OUT = 12, IN = 24, MOST_OUT = 40, MOST_IN = 64; // so far the wall goes before the rock slips, and at most
  let wall = 0, wet = false; // wall: how far it was pulled out (+) or pushed in (−)

  // ---- The numbers ----
  const held = () => (wet ? WATER : 0), least = () => held() + (ABOVE - held()) / TIMES, most = () => held() + (ABOVE - held()) * TIMES;
  const side = () => (wall > 0 ? ABOVE - (ABOVE - least()) * Math.min(1, wall / OUT) : ABOVE + (most() - ABOVE) * Math.min(1, -wall / IN));
  const slip = () => (wall > OUT ? wall - OUT : wall < -IN ? wall + IN : 0); // along the ground
  const give = () => limit(wall, -IN, OUT); // what the rock gives way without slipping, drawn much too large

  const svg = stage.svg(W, H, 'A block of rock with five layers between two walls, and arrows for the push from above and from the side');
  const defs = ['cut', 'left', 'right'].map((n) => { const c = svg.add('clipPath', { id: `rocks-fault-${n}` }), p = svg.add('path'); c.append(p); return p; });
  const all = svg.group({ 'clip-path': 'url(#rocks-fault-cut)' });
  const half = (name) => {
    const move = all.group({ 'clip-path': `url(#rocks-fault-${name})` });
    return { move, rows: [...COLORS, 'f'].map((c, i) => [move.add('rect', { style: 'fill:var(--card);stroke:none' }), move.add('rect', { class: `${c} area`, style: `fill-opacity:${i > 4 ? 0.14 : 0.45};stroke-width:1.2` })]) };
  };
  const parts = [half('left'), half('right')];
  const crack = svg.add('path', { class: 'e heavy' }), rubble = svg.add('path', { class: 'f area', style: 'stroke-dasharray:1 4;stroke-width:3' });
  const walls = [0, 1].map(() => svg.add('path', { style: 'stroke:var(--text);stroke-width:4' }));
  const from = svg.add('path', { class: 'f dashed' }), down = [0, 1, 2].map(() => svg.arrow('a bold')), push = svg.arrow('c heavy');
  const wide = svg.add('path', { style: 'stroke:var(--text)' }), name = svg.add('text', { y: 16, class: 'middle', style: 'fill:var(--text)' });
  const way = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const HAND = 214;
  function draw() {
    const g = give(), s = slip(), w = WIDE + g, top = LOW - (LOW - TOP) * WIDE / w, each = LAYER * WIDE / w, right = LEFT + w + s;
    const steep = wall >= 0, tilt = Math.tan((steep ? 60 : 30) / 360 * TAU), at = steep ? 92 : 74; // where the crack meets the ground
    const fall = s * tilt; // down when it goes out, up when it goes in
    svg.set(defs[0], { d: `M0 0H${right}V${LOW}H0Z` });
    const line = (y) => at + (y - top) / tilt, far = 500;
    svg.set(defs[1], { d: s ? `M-50 0H${at}V${top}L${line(far)} ${far}H-50Z` : `M-50 0H400V${far}H-50Z` });
    svg.set(defs[2], { d: s ? `M${line(0)} 0H500V${far}H${line(far)}Z` : 'M0 0Z' });
    parts.forEach(({ move, rows }, i) => {
      svg.set(move.root, { transform: i && s ? `translate(${round(s)} ${round(fall)})` : null });
      rows.forEach((two, k) => { for (const r of two) svg.set(r, { x: LEFT, width: w, y: top + k * each, height: k > 4 ? 200 : each }); });
    });
    const a = at + Math.max(0, s), b = top + Math.max(0, fall), end = Math.min(LOW, top + (right - at) * tilt);
    svg.set(crack, { d: s ? (steep ? `M${at} ${top}L${line(LOW)} ${LOW}` : `M${at + s} ${top + fall}L${line(end)} ${end}`) : '' });
    svg.set(rubble, { d: s < 0 ? `M${at} ${top}L${at + s} ${top + fall}L${at + s - 16} ${top}Z` : '' });
    svg.set(walls[0], { d: `M${LEFT - 3} ${TOP - 26}V${LOW}` });
    svg.set(walls[1], { d: `M${right + 3} ${TOP - 26}V${LOW}` });
    svg.set(from, { d: Math.abs(wall) > 3 ? `M${LEFT + WIDE + 3} ${TOP - 40}V${LOW + 14}` : '' });
    // The arrows from above stand on the ground, in the left half and the right one.
    [LEFT + 24, right - 62, right - 26].forEach((x, i) => { const y = i ? top + (s ? fall : 0) : top; down[i].to(x, y - 32, x, y - 4); });
    if (s < 0) down[0].show(false); // the block that climbs is there
    const long = side() * 0.56;
    push.to(right + 12 + long, 150, right + 9, 150, 14);
    svg.set(wide, { d: `M${LEFT} 30v-8m0 4H${right}m0 -4v8` });
    svg.set(name, { x: (LEFT + right) / 2 }, `${say(4.2 + s / 50, 1)} km`);
    for (const e of [halo, grip]) svg.set(e, { cx: right + 3, cy: HAND });
    svg.set(way, { d: `M${right + 22} ${HAND - 5}l5 5l-5 5M${right - 16} ${HAND - 5}l-5 5l5 5` });
  }
  stage.drawn(draw);
  const happens = () => (slip() > 0 ? 'the right block slid down' : slip() < 0 ? 'the right block climbed up' : 'nothing slips');
  stage.numbers(() => `From [a:above] **${ABOVE} MPa** | From the [c:side] **${Math.round(side())} MPa** | ${happens()}`);
  const set = (v) => { wall = limit(Math.round(v), -MOST_IN, MOST_OUT); };
  stage.handle({
    at: () => [LEFT + WIDE + wall + 3, HAND], way: 'sideways', to: (x) => set(x - LEFT - WIDE - 3),
    axes: [{ label: 'Where the right wall stands', min: -MOST_IN, max: MOST_OUT, step: 1, get: () => wall, set, say: () => `${Math.round(side())} megapascals from the side, ${happens()}` }],
  });
  stage.choice({ label: 'The cracks in the rock', options: ['Dry cracks', 'Water in the cracks'], get: () => (wet ? 1 : 0), set: (i) => { wet = !!i; } });
  const solve = (v, w) => () => { [wall, wet] = [v, w]; stage.update(); };
  return {
    checks: { apart: () => !stage.held && !wet && slip() >= 13, together: () => !stage.held && !wet && slip() <= -18, water: () => !stage.held && wet && slip() <= -18 },
    solve: { apart: solve(36, false), together: solve(-56, false), water: solve(-56, true) },
  };
});
