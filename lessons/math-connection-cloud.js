// A person and the point that stands for them. The top of the head and one hand are pulled, and the point moves in a cloud of 14 invented people:
// its place has two numbers, and each of them alone can be ordinary while both together are not.
visual('math-connection-cloud', (stage) => {
  const OTHERS = [[152, 150], [155, 158], [158, 155], [161, 163], [163, 159], [165, 168], [167, 164], [170, 172], [172, 169], [174, 178], [177, 175], [180, 183], [183, 180], [187, 189]];
  const SCALE = 0.8, FLOOR = 262, MID = 88, LOW = 145, HIGH = 200;
  let tall = 165, span = 166;
  const nearest = () => Math.min(...OTHERS.map(([h, s]) => Math.hypot(h - tall, s - span)));
  const within = (v, i) => { const all = OTHERS.map((p) => p[i]); return v >= Math.min(...all) && v <= Math.max(...all); };

  const svg = stage.svg(360, 292, 'A person with arms held out, and a cloud of points for the height and arm span of 15 people');
  const plot = stage.plot({ svg, x: [LOW, HIGH], y: [LOW, HIGH], box: [212, 44, 352, 222], xStep: 20, yStep: 20, numbers: false });
  for (const v of [160, 180, 200]) svg.add('text', { x: v === 200 ? 352 : plot.X(v), y: 240, class: v === 200 ? 'end' : 'middle' }, v);
  for (const v of [160, 180, 200]) svg.add('text', { x: 206, y: plot.Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: 352, y: 26, class: 'b end' }, 'arm span, cm');
  svg.add('text', { x: 352, y: 260, class: 'a end' }, 'height, cm');
  // Each number alone, as ticks at the edges.
  svg.add('path', { class: 'a', style: 'stroke-width:2', d: OTHERS.map(([h]) => `M${round(plot.X(h), 1)} 222v-8`).join('') });
  svg.add('path', { class: 'b', style: 'stroke-width:2', d: OTHERS.map(([, s]) => `M212 ${round(plot.Y(s), 1)}h8`).join('') });
  for (const [h, s] of OTHERS) svg.add('circle', { cx: plot.X(h), cy: plot.Y(s), r: 4.5, class: 'f dot' });
  const down = svg.add('line', { class: 'a dashed' }), across = svg.add('line', { class: 'b dashed' }), point = svg.add('circle', { r: 7.5, class: 'e dot' });

  svg.add('line', { x1: 6, x2: 172, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const body = svg.add('path', { class: 'f', style: 'stroke-width:11;stroke-linecap:round;stroke-linejoin:round;stroke-opacity:.55' }), head = svg.add('circle', { class: 'f solid plain', style: 'fill-opacity:.75' });
  const height = svg.add('line', { class: 'a bold' }), arms = svg.add('line', { class: 'b bold' });
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const top = () => FLOOR - tall * SCALE, hand = () => MID + span * SCALE / 2, shoulder = () => FLOOR - tall * SCALE * 0.81;
  function draw() {
    const t = top(), s = shoulder(), hip = FLOOR - tall * SCALE * 0.48, r = tall * SCALE * 0.07, left = 2 * MID - hand();
    svg.set(body, { d: `M${left + 5} ${s}H${hand() - 5}M${MID} ${s}V${hip}L${MID - 13} ${FLOOR - 6}M${MID} ${hip}L${MID + 13} ${FLOOR - 6}` });
    svg.set(head, { cx: MID, cy: t + r, r });
    svg.set(height, { x1: MID, x2: MID, y1: t, y2: FLOOR });
    svg.set(arms, { x1: left, x2: hand(), y1: s, y2: s });
    for (const g of grips[0]) svg.set(g, { cx: MID, cy: t });
    for (const g of grips[1]) svg.set(g, { cx: hand(), cy: s });
    const [x, y] = [plot.X(tall), plot.Y(span)];
    svg.set(point, { cx: x, cy: y });
    svg.set(down, { x1: x, x2: x, y1: y, y2: 222 });
    svg.set(across, { x1: 212, x2: x, y1: y, y2: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:height ${tall} cm] | [b:arm span ${span} cm]`);
  const setTall = (v) => { tall = limit(Math.round(v), LOW, HIGH); }, setSpan = (v) => { span = limit(Math.round(v), LOW, HIGH); }, cm = (v) => `${v} cm`;
  stage.handle({ at: () => [MID, top()], way: 'upright', to: (_x, y) => setTall((FLOOR - y) / SCALE), axes: [{ label: 'Height', min: LOW, max: HIGH, step: 1, get: () => tall, set: setTall, say: cm }] });
  stage.handle({ at: () => [hand(), shoulder()], way: 'sideways', to: (x) => setSpan((x - MID) * 2 / SCALE), axes: [{ label: 'Arm span', min: LOW, max: HIGH, step: 1, get: () => span, set: setSpan, say: cm }] });
  const go = (h, s) => () => { [tall, span] = [h, s]; stage.update(); };
  return {
    checks: {
      fits: () => !stage.held && Math.abs(tall - 180) <= 2 && Math.abs(span - tall) <= 6,
      apart: () => !stage.held && within(tall, 0) && within(span, 1) && nearest() >= 12,
      along: () => !stage.held && tall >= 194 && Math.abs(span - tall) <= 6,
    },
    solve: { fits: go(180, 181), apart: go(181, 156), along: go(197, 198) },
  };
});
