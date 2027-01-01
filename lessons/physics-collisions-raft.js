// A person walks along a raft, and the raft slides the other way, so that the center of mass of both stays where it is.
visual('physics-collisions-raft', (stage) => {
  const MAN = 60, RAFTS = [60, 120, 240], LONG = 4, REACH = 1.8; // kg, kg, meters
  let kind = 1, r = REACH, step = 0; // r: where on the raft the person stands, from its middle
  const mass = () => RAFTS[kind], share = () => MAN / (MAN + mass());
  /** In meters from the quay. At the start, with the person at the right end, the raft touches it. */
  const center = () => LONG / 2 + REACH * share(), raft = () => center() - share() * r, person = () => raft() + r;
  const gap = () => raft() - LONG / 2;

  const W = 360, H = 308, EDGE = 72, METER = 49, LEVEL = 158, DECK = 146, FLOOR = 292;
  const svg = stage.svg(W, H, 'A person on a raft beside a quay. Under the water, two areas show the distance of each from the center of mass');
  const px = (m) => EDGE + m * METER;
  svg.add('rect', { x: 0, y: LEVEL, width: W, height: H - LEVEL, class: 'a area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M${EDGE} ${LEVEL}H${W}`, class: 'a bold' });
  svg.add('path', { d: `M0 ${DECK - 2}H${EDGE - 2}V${H}H0Z`, class: 'f area' });
  svg.add('text', { x: 20, y: DECK + 36 }, 'quay');
  const tree = svg.group();
  tree.add('path', { d: `M30 ${DECK - 2}V92`, class: 'f', style: 'stroke-width:6' });
  tree.add('circle', { cx: 30, cy: 74, r: 25, class: 'd area' });
  const wide = svg.add('path', { class: 'c bold' }), wideText = svg.add('text', { y: LEVEL - 32, class: 'c strong middle' });
  const body = svg.group(), planks = body.add('rect', { x: -LONG / 2 * METER, y: DECK, width: LONG * METER, rx: 5, class: 'b solid' });
  const load = body.add('text', { x: -1.5 * METER, y: DECK + 15, class: 'middle on' });
  for (const k of [-1, 1]) body.add('path', { d: `M${k * METER} ${DECK + 3}v9`, style: 'stroke:var(--card);stroke-width:2' });
  const areas = [['e', 0], ['b', 1]].map(([c]) => svg.add('rect', { class: `${c} area` }));
  const names = [['e', 'person'], ['b', 'raft']].map(([c, n]) => svg.add('text', { class: `${c} strong` }, n));
  const line = svg.add('path', { class: 'd dashed bold' }), star = svg.add('circle', { r: 7, class: 'd dot' }), word = svg.add('text', { y: 20, class: 'd strong middle' }, 'center of mass');
  const who = svg.group(), legs = who.add('path', { class: 'e', style: 'stroke-width:8;stroke-linecap:round' });
  who.add('path', { d: 'M0 -62V-38', class: 'e', style: 'stroke-width:16;stroke-linecap:round' });
  who.add('circle', { cx: 0, cy: -84, r: 10, class: 'e solid' });
  who.add('circle', { cx: 0, cy: -52, r: 24, class: 'e halo' });
  const low = svg.add('path', { class: 'axis' });

  function draw() {
    const C = px(center()), P = px(person()), B = px(raft()), y0 = 216, unit = 0.3; // a unit of area height for each kg
    const swing = Math.sin(step * 5.2) * 11;
    svg.set(body.root, { transform: `translate(${round(B, 1)} 0)` });
    svg.set(planks, { height: 18 + mass() / 40 });
    svg.set(load, { y: DECK + 14 + mass() / 80 }, `${mass()} kg`);
    svg.set(who.root, { transform: `translate(${round(P, 1)} ${DECK - 2})` });
    svg.set(legs, { d: `M0 -34L${round(swing, 1)} -3M0 -34L${round(-swing, 1)} -3` });
    svg.set(line, { d: `M${round(C, 1)} 28V${H - 6}` });
    svg.set(star, { cx: round(C, 1), cy: LEVEL + 34 });
    svg.set(word, { x: round(limit(C, 60, W - 60), 1) });
    const h = [MAN * unit, mass() * unit], at = [P, B];
    areas.forEach((a, i) => svg.set(a, { x: round(Math.min(C, at[i]), 1), width: round(Math.abs(at[i] - C), 1), y: round(y0 + 38 - h[i] / 2, 1), height: h[i] }));
    svg.set(low, { d: `M${round(Math.min(P, B), 1)} ${y0 + 38}H${round(Math.max(P, B), 1)}` });
    names.forEach((n, i) => { const side = Math.sign(at[i] - C); svg.show(n, Math.abs(at[i] - C) > 9); svg.set(n, { x: round(C + side * 5, 1), class: `${i ? 'b' : 'e'} strong${side < 0 ? ' end' : ''}`, y: i ? y0 + 38 - h[1] / 2 - 6 : y0 + 38 + h[0] / 2 + 17 }); });
    const g = gap();
    svg.show(wide, g > 0.08); svg.show(wideText, g > 0.3);
    svg.set(wide, { d: `M${EDGE} ${LEVEL - 24}H${round(EDGE + g * METER, 1)}M${EDGE} ${LEVEL - 30}v12M${round(EDGE + g * METER, 1)} ${LEVEL - 30}v12` });
    svg.set(wideText, { x: round(EDGE + g * METER / 2, 1) }, `${say(g, 1)} m`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Person] ${MAN} kg · ${say(Math.abs(person() - center()), 2)} m | [b:raft] ${mass()} kg · ${say(Math.abs(raft() - center()), 2)} m`);
  const set = (v) => { const now = limit(snap(v, 0.05), -REACH, REACH); step += now - r; r = now; };
  stage.handle({
    at: () => [px(person()), DECK - 54], way: 'sideways', to: (x) => set(((x - EDGE) / METER - center()) / (1 - share())),
    axes: [{ label: 'Where the person stands on the raft', min: -REACH, max: REACH, step: 0.05, get: () => r, set, say: (v) => (v ? `${say(Math.abs(v))} m ${v < 0 ? 'left' : 'right'} of its middle` : 'in the middle') }],
  });
  stage.choice({ label: 'How heavy the raft is', options: RAFTS.map((m) => `${m} kg`), get: () => kind, set: (i) => { kind = i; r = REACH; } }); // each raft starts at the quay, with the person at its far end
  const left = () => !stage.held && r <= -REACH + 0.06, put = (k, v) => () => { kind = k; set(v); stage.update(); };
  return {
    checks: { ashore: () => left() && kind === 1, heavy: () => left() && kind === 2, even: () => left() && kind === 0 },
    solve: { ashore: put(1, -REACH), heavy: put(2, -REACH), even: put(0, -REACH) },
  };
});
