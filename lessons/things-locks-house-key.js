// Two doors of one house and three keys. A finger pushes a key in, and the pins ride up and down on its edge. Pins in three pieces part at two heights, so two keys fit.
visual('things-locks-house-key', (stage) => {
  // The cuts of each key, 1 (shallow) to 5 (deep), and those that each door's pins are made for: its own key and the house key.
  const ROOM = [[1, 3, 2, 4], [5, 3, 1, 4]], HOUSE = [3, 1, 4, 2], KEYS = [...ROOM, HOUSE], COLOR = ['a', 'b', 'e'], NAMES = ['key 1', 'key 2', 'house key'];
  let which = 0, door = 0, inside = 0, turned = false, opened = new Set();
  const two = (i) => [ROOM[door][i], HOUSE[i]].sort((a, b) => a - b), fits = (i) => two(i).includes(KEYS[which][i]), free = () => inside === 1 && HOUSE.every((_, i) => fits(i));

  const W = 360, H = 216, AXIS = 142, R = 50, LINE = AXIS - R, EDGE = AXIS - 14, STEP = 6, DRIVER = 20, TOP = 10, PIN = 8, FACE = 196, END = 352, WAY = 128, TIP = 136, FLOOR = AXIS + 20;
  const X = (i) => 222 + i * 32, shoulder = () => FACE - 4 - (1 - inside) * WAY;
  /** The edge of the key, [u] units from its shoulder: a flat at each cut, and slopes up to the next. */
  function profile(u, cuts = KEYS[which]) {
    if (u < 0) return EDGE;
    if (u > TIP) return FLOOR;
    let y = EDGE;
    cuts.forEach((c, i) => { const at = X(i) - FACE + 4; y = Math.max(y, EDGE + c * STEP - Math.max(0, Math.abs(u - at) - 5)); });
    return Math.max(y, EDGE + (u - TIP + 12) * 1.9);
  }
  const tip = (i) => Math.min(FLOOR, profile(X(i) - shoulder()));

  const svg = stage.svg(W, H, 'A lock cut open from the side, and a key that is pushed into it');
  svg.add('path', { d: `M${FACE} ${TOP - 6}H${END}V${LINE}H${FACE}ZM${FACE} ${AXIS + R}H${END}V${AXIS + R + 14}H${FACE}Z`, class: 'f area plain' });
  HOUSE.forEach((_, i) => svg.add('rect', { x: X(i) - PIN - 1, y: TOP, width: 2 * PIN + 2, height: LINE - TOP, style: 'fill:var(--card);stroke:none' }));
  const plug = svg.add('rect', { x: FACE, y: LINE, width: END - FACE, height: 2 * R, class: 'e area plain', style: 'fill-opacity:.16' });
  const head = svg.add('ellipse', { rx: 27, style: 'fill-opacity:.45' }), key = svg.add('path', { style: 'fill-opacity:.45' }), hole = svg.add('ellipse', { rx: 5, style: 'fill:var(--card)' });
  const low = HOUSE.map(() => svg.add('path', { class: 'f area', style: 'fill-opacity:.6' })), mid = HOUSE.map(() => svg.add('rect', { width: 2 * PIN, class: 'd solid', style: 'stroke:var(--card)' })), top = HOUSE.map(() => svg.add('rect', { width: 2 * PIN, height: DRIVER, class: 'f area', style: 'fill-opacity:.6' }));
  const faces = HOUSE.map((_, i) => svg.add('circle', { cx: X(i), cy: AXIS - 2, r: PIN - 1, class: 'f solid' })), springs = HOUSE.map(() => svg.add('path', { class: 'f' }));
  svg.add('path', { d: `M${FACE - 12} ${LINE}H${END}`, class: 'd bold dashed' });
  const marks = HOUSE.map(() => svg.add('path', { class: 'c heavy' }));
  svg.add('text', { x: FACE - 16, y: LINE + 1, class: 'd strong end' }, 'the line');
  const name = svg.add('text', { x: 8, y: 24, class: 'strong' }), state = svg.add('text', { x: 8, y: 46, class: 'strong' });
  const grip = [svg.add('circle', { r: 8 }), svg.add('circle', { r: 14 })];

  function draw() {
    const s = shoulder(), a = turned ? TAU / 4 : 0, P = (y) => AXIS + (y - AXIS) * Math.cos(a), t = turned ? 4 : 0, y = (v) => round(P(v) - t, 1), base = round(P(AXIS + 40) + t, 1);
    let d = `M${s} ${base}V${y(EDGE)}`;
    svg.set(head, { cx: s - 24, cy: AXIS + (turned ? 0 : 4), ry: turned ? 4 : 32, class: `${COLOR[which]} area` });
    for (let u = 0; u <= TIP; u += 2) d += `L${round(s + u, 1)} ${y(profile(u))}`;
    svg.set(key, { d: `${d}L${round(s + TIP - 8, 1)} ${base}Z`, class: `${COLOR[which]} area` });
    svg.set(hole, { cx: s - 42, cy: AXIS + 4, ry: 5 });
    svg.show(hole, !turned);
    for (const f of faces) svg.show(f, turned);
    HOUSE.forEach((_, i) => {
      const [c1, c2] = two(i), x = X(i), e = tip(i), one = (EDGE - LINE) + c1 * STEP, more = (c2 - c1) * STEP, g1 = e - one, g2 = g1 - more, parts = turned ? KEYS[which][i] === c1 : false;
      svg.set(low[i], { d: turned ? '' : `M${x - PIN} ${round(g1, 1)}H${x + PIN}V${round(e - 6, 1)}L${x} ${round(e, 1)}L${x - PIN} ${round(e - 6, 1)}Z` });
      // Turned, what is in the cylinder went along with it, and what is over the line stays.
      svg.set(mid[i], { x: x - PIN, y: turned ? LINE - more : g2, height: more });
      svg.show(mid[i], !turned || parts);
      const at = turned ? LINE - DRIVER - (parts ? more : 0) : g2 - DRIVER, step = (at - TOP - 1) / 7;
      svg.set(top[i], { x: x - PIN, y: at });
      svg.set(springs[i], { d: `M${x} ${TOP + 1}${Array.from({ length: 6 }, (_, k) => `L${x + (k % 2 ? 6 : -6)} ${round(TOP + 1 + (k + 0.8) * step, 1)}`).join('')}L${x} ${round(at, 1)}` });
      const near = [g1, g2].find((g) => Math.abs(g - LINE) < 1);
      svg.set(marks[i], { d: `M${x - 13} ${LINE}H${x + 13}`, class: near === undefined ? 'c heavy' : 'd heavy' });
      svg.show(marks[i], inside === 1 && !turned);
    });
    svg.set(plug, { style: `fill-opacity:${turned ? 0.3 : 0.16}` });
    svg.set(name, { class: `${COLOR[which]} strong` }, `${NAMES[which]}, door ${door + 1}`);
    svg.set(state, { class: `${turned || free() ? 'd' : 'c'} strong` }, turned ? 'open' : inside < 1 ? '' : free() ? 'free to turn' : 'stuck');
    for (const [k, g] of grip.entries()) { svg.set(g, { cx: s - 18, cy: AXIS + 2, class: `${COLOR[which]} ${k ? 'halo' : 'grip'}` }); }
  }
  const push = (v) => { if (turned) return; inside = limit(v, 0, 1); if (inside > 0.97) inside = 1; };
  const out = () => { inside = 0; turned = false; };
  stage.drawn(draw);
  stage.handle({
    at: () => [shoulder() - 18, AXIS + 2], to: (x) => push((x + 18 - FACE + 4 + WAY) / WAY), way: 'sideways',
    axes: [{ label: 'Push the key in', min: 0, max: 1, step: 0.05, get: () => inside, set: push, say: (v) => (v === 1 ? 'all the way in' : `${Math.round(v * 100)}% in`) }],
  });
  stage.choice({ label: 'The key', options: ['Key 1', 'Key 2', 'House key'], get: () => which, set: (i) => { which = i; out(); } });
  stage.choice({ label: 'The door', options: ['Door 1', 'Door 2'], get: () => door, set: (i) => { door = i; out(); } });
  const turn = () => { if (turned) turned = false; else if (free()) { turned = true; opened.add(`${which}${door}`); } };
  stage.buttons([[() => (turned ? 'Turn it back' : 'Turn the key'), turn]]);
  const use = (k, d) => { which = k; door = d; out(); push(1); turn(); };
  return {
    checks: { own: () => turned && which === 0 && door === 0, other: () => which === 0 && door === 1 && inside === 1, house: () => opened.has('20') && opened.has('21') },
    solve: { own: () => { use(0, 0); stage.update(); }, other: () => { use(0, 1); stage.update(); }, house: () => { use(2, 0); use(2, 1); stage.update(); } },
    film: {
      own: async (film) => { await film.set(0, 1); await film.press('Turn the key'); },
      other: async (film) => { await film.set(2, 1); await film.set(0, 1); },
      house: async (film) => { await film.set(1, 2); await film.set(2, 0); await film.set(0, 1); await film.press('Turn the key'); await film.wait(0.6); await film.set(2, 1); await film.set(0, 1); await film.press('Turn the key'); },
    },
  };
});
