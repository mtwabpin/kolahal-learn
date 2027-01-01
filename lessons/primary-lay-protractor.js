// A protractor of clear plastic that is moved and turned by hand. It always shows a number: the right one only when it lies right.
visual('primary-lay-protractor', (stage) => {
  // Two angles: the corner, where the first arm points (degrees from the right, against the clock), and how far it is from there to the second arm.
  const ANGLES = [{ at: [150, 220], from: 0, size: 60 }, { at: [180, 200], from: -20, size: 130 }], R = 112, STEP = 5;
  let which = 0, mid = [200, 250], turn = 20;
  const A = () => ANGLES[which], rad = (d) => d * Math.PI / 180;
  const by = ([x, y], d, r) => [x + r * Math.cos(rad(d)), y - r * Math.sin(rad(d))], n = (p) => p.map((v) => round(v, 1)).join(' ');
  const onCorner = () => mid[0] === A().at[0] && mid[1] === A().at[1], onArm = () => turn === A().from && Math.abs((mid[0] - A().at[0]) * Math.sin(rad(turn)) + (mid[1] - A().at[1]) * Math.cos(rad(turn))) < 1, right = () => onCorner() && onArm();
  /** The number on the scale where the second arm passes under it, or null where it doesn't. */
  function reads() {
    const [cx, cy] = [A().at[0] - mid[0], A().at[1] - mid[1]], d = by([0, 0], A().from + A().size, 1), b = cx * d[0] + cy * d[1], c = cx * cx + cy * cy - R * R, s = b * b - c;
    if (s < 0) return null;
    const l = -b + Math.sqrt(s), a = Math.atan2(-(cy + d[1] * l), cx + d[0] * l) * 180 / Math.PI - turn, on = ((a % 360) + 540) % 360 - 180;
    return l > 0 && on >= -0.01 && on <= 180.01 ? Math.round(on) : null;
  }
  const svg = stage.svg(360, 310, 'An angle drawn on paper, and a clear protractor that can be moved and turned');
  const arms = [0, 1].map((i) => svg.add('line', { class: `${i ? 'b' : 'a'} heavy` })), bow = svg.add('path', { class: 'b bold' }), corner = svg.add('circle', { r: 6, class: 'dot' });
  // The protractor is drawn once, around 0 0, and then moved and turned as a whole.
  const tool = svg.group(), half = (r) => `M${r} 0A${r} ${r} 0 0 0 ${-r} 0`;
  tool.add('path', { d: `${half(R)}Z`, class: 'f area plain', style: 'fill-opacity:.16' });
  tool.add('path', { d: `${half(R)}Z`, class: 'f bold' });
  let marks = '';
  for (let d = 0; d <= 180; d += 5) marks += `M${n(by([0, 0], d, R))}L${n(by([0, 0], d, R - (d % 10 ? 6 : 11)))}`;
  tool.add('path', { d: marks, class: 'f' });
  for (let d = 0; d <= 180; d += 30) { const p = by([0, 0], limit(d, 4, 176), R - 24); tool.add('text', { x: p[0], y: p[1] + (d % 180 ? 5 : 0), class: 'middle', style: 'fill:var(--text)' }, d); }
  tool.add('line', { x1: 0, x2: R, y1: 0, y2: 0, class: 'a bold' });
  const spot = svg.add('circle', { r: 7, class: 'd bold' }), number = svg.add('text', { class: 'b strong middle', style: 'font-size:20px' });
  const grip = (color) => { const g = svg.group(); g.add('circle', { r: 20, class: `${color} halo` }); return g; };
  const middle = grip('e'), top = grip('d');
  middle.add('circle', { r: 13, class: 'e bold' });
  middle.add('path', { d: 'M-13 0h26M0 -13v26', class: 'e bold' });
  top.add('circle', { r: 13, class: 'd grip' });
  const handle = () => by(mid, turn + 90, R);
  stage.drawn(() => {
    const { at, from, size } = A(), v = reads();
    arms.forEach((e, i) => { const p = by(at, from + i * size, 156); svg.set(e, { x1: at[0], y1: at[1], x2: p[0], y2: p[1] }); });
    svg.set(bow, { d: `M${n(by(at, from, 40))}A40 40 0 0 0 ${n(by(at, from + size, 40))}` });
    svg.set(corner, { cx: at[0], cy: at[1] });
    svg.set(tool.root, { transform: `translate(${n(mid)}) rotate(${-turn})` });
    svg.show(spot, v !== null);
    svg.show(number, v !== null);
    if (v !== null) {
      const p = by(mid, turn + v, R), b = by(by(p, from + size, 22), from + size + (v > 90 ? 90 : -90), 30); // beside the arm, away from the green point
      const out = Math.max(1, (R + 24) / Math.hypot(b[0] - mid[0], b[1] - mid[1])), q = [0, 1].map((i) => mid[i] + (b[i] - mid[i]) * out); // and off the scale
      svg.set(spot, { cx: p[0], cy: p[1], class: right() ? 'd bold' : 'b bold' });
      svg.set(number, { x: limit(q[0], 24, 336), y: q[1] + 7, class: `${right() ? 'd' : 'b'} strong middle` }, `${v}°`);
    }
    svg.set(middle.root, { transform: `translate(${n(mid)})` });
    svg.set(top.root, { transform: `translate(${n(handle())})` });
  });
  stage.numbers(() => `${onCorner() ? 'Middle on the corner' : 'Middle **not** on the corner'} | ${onArm() ? '0 on the [a:blue arm]' : '0 **not** on the [a:blue arm]'}`);
  const near = (v, low, high) => limit(Math.round(v / STEP) * STEP, low, high), setX = (v) => { mid = [near(v, 120, 240), mid[1]]; }, setY = (v) => { mid = [mid[0], near(v, 160, 250)]; }, setTurn = (d) => { turn = near(d, -30, 30); };
  // Near the corner the middle goes onto it.
  stage.handle({ at: () => mid, to: (x, y) => { if (Math.hypot(x - A().at[0], y - A().at[1]) < 9) mid = [...A().at]; else { setX(x); setY(y); } }, axes: [
    { label: 'The protractor, left and right', min: 120, max: 240, step: STEP, get: () => mid[0], set: setX },
    { label: 'The protractor, up and down', min: 160, max: 250, step: STEP, get: () => mid[1], set: setY },
  ] });
  stage.handle({ at: handle, to: (x, y) => { const d = Math.atan2(mid[1] - y, x - mid[0]) * 180 / Math.PI - 90; setTurn(d < -180 ? d + 360 : d); },
    axes: [{ label: 'Turn the protractor', min: -30, max: 30, step: STEP, get: () => turn, set: setTurn, say: (d) => `${d} degrees, reads ${reads() ?? 'nothing'}` }] });
  stage.choice({ label: 'The angle to measure', options: ['First angle', 'Second angle'], get: () => which, set: (v) => { which = v; } });
  const go = (w, t) => () => { which = w; mid = [...A().at]; turn = t ?? A().from; stage.update(); };
  return {
    checks: { corner: () => !stage.held && which === 0 && onCorner(), first: () => !stage.held && which === 0 && right(), second: () => !stage.held && which === 1 && right() },
    solve: { corner: go(0, 20), first: go(0), second: go(1) },
    film: { second: async (film) => { await film.set(2, 1); await film.set(0, ...ANGLES[1].at); await film.set(1, ANGLES[1].from); } },
  };
});
