// A pin tumbler lock cut open from the side, with its key in it. A finger cuts the key deeper under each pin, and turns it: it turns when all five gaps are at the edge of the cylinder.
visual('things-locks-pins-line', (stage) => {
  // Cuts go from 0, the blank key, to 5. FIT is the cut that each pin is long enough for.
  const FIT = [2, 4, 1, 3, 4], MOST = 5, PLAY = 4;
  const cuts = [0, 0, 0, 0, 0];
  let angle = 0;
  /** How far each gap is over the line, in steps of a cut: below 0 it is too low. */
  const over = (i) => FIT[i] - cuts[i], free = () => FIT.every((_, i) => over(i) === 0);
  const turn = (v) => { angle = limit(v, 0, free() ? 90 : PLAY); };
  const cut = (i, v) => { if (angle > PLAY) return; cuts[i] = limit(Math.round(v), 0, MOST); angle = 0; };

  const W = 360, H = 212, AXIS = 142, R = 50, LINE = AXIS - R, EDGE = AXIS - 12, STEP = 6, DRIVER = 24, TOP = 12, PIN = 9, LEFT = 74, RIGHT = 356, BOW = 26;
  const X = (i) => 103 + i * 58;
  const svg = stage.svg(W, H, 'A lock cut open from the side: a key, five pairs of pins over it, and their springs');
  svg.add('path', { d: `M${LEFT} ${TOP - 6}H${RIGHT}V${LINE}H${LEFT}ZM${LEFT} ${AXIS + R}H${RIGHT}V${AXIS + R + 14}H${LEFT}Z`, class: 'f area plain' });
  const holes = FIT.map((_, i) => svg.add('rect', { x: X(i) - PIN - 1, y: TOP, width: 2 * PIN + 2, height: LINE - TOP, style: 'fill:var(--card);stroke:none' }));
  svg.add('rect', { x: LEFT, y: LINE, width: RIGHT - LEFT, height: 2 * R, class: 'e area plain', style: 'fill-opacity:.16' });
  const head = svg.add('ellipse', { cx: 36, cy: AXIS + 4, rx: 33, class: 'f area', style: 'fill-opacity:.55' }), key = svg.add('path', { class: 'f area', style: 'fill-opacity:.55' });
  const pins = FIT.map(() => svg.add('path', { class: 'a area', style: 'fill-opacity:.65' })), faces = FIT.map(() => svg.add('ellipse', { rx: PIN, class: 'a solid' }));
  const springs = FIT.map(() => svg.add('path', { class: 'f' })), drivers = FIT.map(() => svg.add('rect', { width: 2 * PIN, height: DRIVER, rx: 2, class: 'b area', style: 'fill-opacity:.65' }));
  svg.add('path', { d: `M${LEFT - 8} ${LINE}H${RIGHT}`, class: 'd bold dashed' });
  svg.add('text', { x: 4, y: LINE - 8, class: 'd strong' }, 'the line');
  const gaps = FIT.map(() => svg.add('path', { class: 'c heavy' }));
  const grips = FIT.map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);
  const bow = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const state = svg.add('text', { x: 36, y: AXIS + 62, class: 'middle strong' });

  const rad = () => angle / 360 * TAU;
  /** What is fixed in the cylinder turns with it: seen from the side, heights shrink toward the axis. */
  const P = (y) => AXIS + (y - AXIS) * Math.cos(rad());
  const edge = (i) => EDGE + cuts[i] * STEP, pinTop = (i) => edge(i) - (EDGE - LINE) - FIT[i] * STEP;
  function outline() {
    const thick = 4 * Math.sin(rad()), low = P(AXIS + 42) + thick, y = (v) => round(P(v) - thick, 1);
    let d = `M66 ${round(low, 1)}V${y(EDGE)}`;
    FIT.forEach((_, i) => { const e = edge(i), w = cuts[i] * STEP * 0.8; d += `H${round(X(i) - 8 - w, 1)}L${X(i) - 8} ${y(e)}H${X(i) + 8}`; if (i < 4) d += `L${round(X(i) + 8 + w, 1)} ${y(EDGE)}`; });
    return `${d}L352 ${y(Math.max(edge(4) - 9 * 1.25, EDGE))}V${y(AXIS + 24)}L340 ${round(low, 1)}Z`;
  }
  function draw() {
    const s = Math.sin(rad()), turned = angle > PLAY;
    svg.set(key, { d: outline() });
    svg.set(head, { ry: Math.max(40 * Math.cos(rad()), 4) });
    FIT.forEach((_, i) => {
      const x = X(i), top = pinTop(i), tip = edge(i), drive = turned ? LINE - DRIVER : top - DRIVER, off = over(i);
      svg.set(pins[i], { d: `M${x - PIN} ${round(P(top), 1)}H${x + PIN}V${round(P(tip - 6), 1)}L${x} ${round(P(tip), 1)}L${x - PIN} ${round(P(tip - 6), 1)}Z` });
      svg.set(faces[i], { cx: x, cy: P(top), ry: Math.max(PIN * s, 0.1) });
      svg.show(faces[i], turned);
      svg.set(drivers[i], { x: x - PIN, y: drive });
      const from = TOP + 1, step = (drive - from) / 8;
      svg.set(springs[i], { d: `M${x} ${from}${Array.from({ length: 7 }, (_, k) => `L${x + (k % 2 ? 7 : -7)} ${round(from + (k + 0.8) * step, 1)}`).join('')}L${x} ${round(drive, 1)}` });
      svg.set(gaps[i], { d: `M${x - 15} ${top}H${x + 15}`, class: off ? 'c heavy' : 'd heavy' });
      svg.show(gaps[i], !turned);
      for (const g of grips[i]) { svg.set(g, { cx: x, cy: tip + 13 }); svg.show(g, !turned); }
    });
    for (const g of bow) svg.set(g, { cx: 28, cy: bowAt() });
    svg.set(state, { class: `middle strong ${turned ? 'd' : angle ? 'c' : ''}` }, turned ? 'turns' : angle ? 'stuck' : '');
    holds?.forEach((h) => h.show(!turned));
  }
  const bowAt = () => AXIS - BOW + angle / 90 * BOW;
  let holds = null;
  stage.drawn(draw);
  holds = FIT.map((_, i) => stage.handle({
    at: () => [X(i), edge(i) + 13], to: (x, y) => cut(i, (y - 13 - EDGE) / STEP), way: 'upright',
    axes: [{ label: `Cut ${i + 1}`, min: 0, max: MOST, step: 1, get: () => cuts[i], set: (v) => cut(i, v), say: (v) => `${v} deep, the gap is ${over(i) ? (over(i) > 0 ? 'over the line' : 'under the line') : 'on the line'}` }],
  }));
  stage.handle({
    at: () => [28, bowAt()], to: (x, y) => turn((y - AXIS + BOW) / BOW * 90), way: 'upright',
    axes: [{ label: 'Turn the key', min: 0, max: 90, step: 1, get: () => angle, set: turn, say: (v) => `${Math.round(v)}°` }],
  });
  stage.numbers(() => `[a:Key pins] | [b:Driver pins] | gaps on [d:the line]: ${FIT.filter((_, i) => !over(i)).length} of 5`);
  const put = (list, a) => () => { angle = 0; list.forEach((v, i) => { cuts[i] = v; }); turn(a); stage.update(); };
  const deep = FIT.map((v, i) => (i === 2 ? 4 : v));
  return {
    checks: { stuck: () => angle === PLAY && !free(), first: () => cuts[0] === FIT[0], turns: () => angle > 85, deep: () => angle === PLAY && FIT.some((_, i) => over(i) < 0) },
    solve: { stuck: put([0, 0, 0, 0, 0], PLAY), first: put([FIT[0], 0, 0, 0, 0], 0), turns: put(FIT, 90), deep: put(deep, PLAY) },
    film: { deep: async (film) => { await film.set(5, 0); await film.set(2, 4); await film.set(5, PLAY); } },
  };
});
