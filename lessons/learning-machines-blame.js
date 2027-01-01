// Who is to blame? A small network that only multiplies and adds: one input, two neurons, one answer. Each weight is pulled on its track, and under it stands
// its slope, worked out backward from the error (the chain rule). One press moves all weights a step against their slopes.
visual('learning-machines-blame', (stage) => {
  const W = 360, H = 322, GOAL = 8, IN = 1, STEP = 0.01, MOST = 4, TALL = 88;
  const START = [1, 2, 3, 1];
  let w = [...START];
  /** Forward: what each part gives. Backward: how fast the error grows with each weight. */
  const forward = () => { const h = [w[0] * IN, w[1] * IN]; return { h, y: w[2] * h[0] + w[3] * h[1] }; };
  const error = () => (forward().y - GOAL) ** 2;
  const slopes = () => { const { h, y } = forward(), out = 2 * (y - GOAL); return [out * w[2] * IN, out * w[3] * IN, out * h[0], out * h[1]]; };
  const step = () => { const g = slopes(); w = w.map((v, i) => limit(v - STEP * g[i], 0, MOST)); };

  const svg = stage.svg(W, H, 'A network with an input, two neurons and an answer. Beside each of the four lines its weight, and under that its slope');
  const A = [26, 160], B = [[184, 62], [184, 258]], C = [330, 160];
  const ENDS = [[A, B[0]], [A, B[1]], [B[0], C], [B[1], C]], AT = [[52, 58], [52, 262], [308, 58], [308, 262]]; // the tracks stand beside their lines
  const wires = ENDS.map(([[x1, y1], [x2, y2]]) => svg.add('path', { class: 'f', d: `M${x1} ${y1}L${x2} ${y2}` }));
  const back = ENDS.map(() => svg.add('path', { class: 'c' }));
  const node = ([x, y], r, c) => { svg.add('circle', { cx: x, cy: y, r, style: 'fill:var(--card);stroke:none' }); svg.add('circle', { cx: x, cy: y, r, class: `${c} area` }); return svg.add('text', { x, y: y + 5, class: `${c} strong middle`, style: 'font-size:16px' }); };
  svg.set(node(A, 20, 'f'), {}, IN);
  const inner = B.map((p) => node(p, 24, 'a')), answer = node(C, 26, 'e');
  svg.add('text', { x: A[0], y: A[1] + 38, class: 'middle' }, 'input');
  svg.add('text', { x: C[0] + 26, y: C[1] + 44, class: 'end' }, 'answer');
  const yOf = (i) => AT[i][1] + TALL / 2 - w[i] / MOST * TALL;
  const knobs = AT.map(([x, y], i) => {
    const tx = i < 2 ? x + 20 : x - 20, side = i < 2 ? '' : ' end';
    svg.add('line', { x1: x, x2: x, y1: y - TALL / 2, y2: y + TALL / 2, class: 'grid', style: 'stroke-width:8;stroke-linecap:round' });
    svg.add('text', { x: tx, y: y - 15, class: `a strong${side}` }, ['w₁', 'w₂', 'w₃', 'w₄'][i]);
    return { value: svg.add('text', { x: tx, y: y + 3, class: side, style: 'stroke:none;fill:var(--text)' }), slope: svg.add('text', { x: tx, y: y + 23, class: `c strong${side}` }),
      halo: svg.add('circle', { cx: x, r: 14, class: 'a halo' }), grip: svg.add('circle', { cx: x, r: 8, class: 'a grip' }) };
  });
  stage.drawn(() => {
    const { h, y } = forward(), g = slopes();
    h.forEach((v, i) => svg.set(inner[i], {}, say(v, 1)));
    svg.set(answer, {}, say(y, 1));
    knobs.forEach((k, i) => {
      const [[x1, y1], [x2, y2]] = ENDS[i], size = Math.min(Math.abs(g[i]), 40);
      svg.set(back[i], { d: `M${x1} ${y1}L${x2} ${y2}`, style: `stroke-width:${round(size / 2.6, 2)};stroke-opacity:${size < 0.02 ? 0 : 0.5};stroke-linecap:butt` });
      svg.set(k.value, {}, say(w[i]));
      svg.set(k.slope, {}, say(g[i], 1));
      for (const c of [k.halo, k.grip]) svg.set(c, { cy: yOf(i) });
    });
  });
  AT.forEach(([x, y], i) => {
    const set = (v) => { w[i] = limit(snap(v, 0.25), 0, MOST); };
    stage.handle({ at: () => [x, yOf(i)], way: 'upright', to: (_, py) => set((y + TALL / 2 - py) / TALL * MOST), axes: [{ label: `Weight ${i + 1}`, min: 0, max: MOST, step: 0.25, get: () => w[i], set }] });
  });
  stage.numbers(() => `answer **${say(forward().y)}**, should be **${GOAL}** | [c:error] ${is(error())}`);
  stage.buttons([['One step for all', step], ['Start again', () => { w = [...START]; }]]);
  const go = (list) => () => { w = [...list]; stage.update(); };
  return {
    checks: {
      hit: () => !stage.held && error() < 0.005,
      free: () => !stage.held && Math.abs(slopes()[0]) < 1e-6 && error() > 0.5,
      steps: () => !stage.held && error() < 0.1 && w.some((v) => Math.abs(v * 4 - Math.round(v * 4)) > 1e-6),
    },
    solve: { hit: go([2, 2, 3, 1]), free: go([2, 2, 0, 1]), steps: () => { w = [...START]; for (let k = 0; k < 6; k++) step(); stage.update(); } },
    film: { steps: async (film) => { await film.press('Start again'); for (let k = 0; k < 6; k++) { await film.press('One step for all'); await film.wait(0.3); } } },
  };
});
