// The number line is a stick that turns about 0. The same turn is made twice, so that half of a half turn can be found: a quarter.
visual('math-complex-number-line-turns', (stage) => {
  const W = 360, H = 316, U = 36, CX = 180, CY = 158, END = 4, N = 3;
  let turn = 30; // degrees, to the left when above 0
  const rad = (d) => d * TAU / 360, at = (r, d) => [CX + r * U * Math.cos(rad(d)), CY - r * U * Math.sin(rad(d))];
  const arc = (r, from, to) => Array.from({ length: 41 }, (_, k) => at(r, from + (to - from) * k / 40)).map((p, k) => `${k ? 'L' : 'M'}${p.map((v) => v.toFixed(1)).join(' ')}`).join('');

  const svg = stage.svg(W, H, 'A number line, the same line turned about 0, and turned once more');
  svg.add('circle', { cx: CX, cy: CY, r: N * U, class: 'grid' });
  svg.add('line', { x1: CX - END * U - 8, x2: CX + END * U + 8, y1: CY, y2: CY, class: 'axis' });
  for (let k = -END; k <= END; k++) {
    if (k) svg.add('line', { x1: CX + k * U, x2: CX + k * U, y1: CY - 4, y2: CY + 4, class: 'axis' });
    svg.add('text', { x: CX + k * U + (k ? 0 : 9), y: CY + 20, class: 'middle' }, say(k));
  }
  const stick = svg.add('path', { class: 'a bold' }), marks = svg.add('path', { class: 'a bold' });
  const again = svg.add('path', { class: 'b dashed bold' });
  const arcs = [svg.add('path', { class: 'a bold' }), svg.add('path', { class: 'b bold' })], heads = ['a', 'b'].map((c) => svg.add('path', { class: `${c} solid plain` }));
  const twice = svg.add('circle', { r: 7, class: 'b dot' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const names = [svg.add('text', { class: 'a strong middle' }, 'once'), svg.add('text', { class: 'b strong middle' }, 'twice')];

  function draw() {
    const line = (d, r = END) => { const [p, q] = [at(-r, d), at(r, d)]; return `M${p.join(' ')}L${q.join(' ')}`; };
    svg.set(stick, { d: line(turn) });
    let d = '';
    for (let k = -END; k <= END; k++) if (k) { const [x, y] = at(k, turn), [ux, uy] = [Math.sin(rad(turn)) * 5, Math.cos(rad(turn)) * 5]; d += `M${x - ux} ${y - uy}L${x + ux} ${y + uy}`; }
    svg.set(marks, { d });
    svg.set(again, { d: `M${CX} ${CY}L${at(N, 2 * turn).join(' ')}` });
    [[1.15, 0, turn], [1.6, turn, 2 * turn]].forEach(([r, from, to], k) => {
      svg.set(arcs[k], { d: arc(r, from, to) });
      const [x, y] = at(r, to), s = Math.sign(to - from), [ux, uy] = [-Math.sin(rad(to)) * s, -Math.cos(rad(to)) * s];
      svg.show(heads[k], Math.abs(turn) >= 15);
      svg.set(heads[k], { d: `M${x + ux * 3} ${y + uy * 3}L${x - ux * 8 - uy * 5} ${y - uy * 8 + ux * 5}L${x - ux * 8 + uy * 5} ${y - uy * 8 - ux * 5}Z` });
    });
    const [x, y] = at(N, turn), [p, q] = at(N, 2 * turn);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(twice, { cx: p, cy: q });
    // Outside the circle, or beside the turned line, and over the number line when they lie on it.
    [turn, 2 * turn].forEach((t, k) => {
      const [x, y] = at(N, t), flat = Math.abs(Math.sin(rad(t))) < 0.25, c = Math.cos(rad(t)), s = Math.sin(rad(t));
      svg.set(names[k], flat ? { x: x + Math.sign(c) * 14, y: y - 21 } : k ? { x: x + c * 36, y: y - s * 26 + 5 } : { x: x + s * 36, y: y + c * 26 + 5 });
      svg.show(names[k], k === 0 || Math.abs(turn) >= 20);
    });
  }
  stage.drawn(draw);
  const where = (d) => { const [x, y] = [N * Math.cos(rad(d)), N * Math.sin(rad(d))]; return Math.abs(y) < 1e-9 ? `on ${say(x)}` : Math.abs(x) < 1e-9 ? `${say(Math.abs(y))} ${y > 0 ? 'above' : 'below'} 0` : 'off the line'; };
  stage.numbers(() => `Turn: ${say(turn)}° | [a:once:] 3 lands ${where(turn)} | [b:twice:] 3 lands ${where(2 * turn)}`);
  const set = (v) => { turn = v <= -180 ? v + 360 : v; };
  stage.handle({
    at: () => at(N, turn), to: (x, y) => { if (Math.hypot(x - CX, y - CY) > 12) set(snap(Math.atan2(CY - y, x - CX) * 360 / TAU, 5)); },
    axes: [{ label: 'Turn of the number line', min: -175, max: 180, step: 5, get: () => turn, set, say: (v) => `${say(v)}°` }],
  });
  const go = (v) => () => { turn = v; stage.update(); };
  return { checks: { half: () => turn === 180, left: () => turn === 90, right: () => turn === -90 }, solve: { half: go(180), left: go(90), right: go(-90) } };
});
