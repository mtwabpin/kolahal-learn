// Two digits times two digits: a field with a cut across and a cut down. Where they cross is pulled. The four parts always make the same sum.
visual('primary-multiply-four-parts', (stage) => {
  // Each field is as wide as the second number: 14 × 23 is 14 rows of 23, as in the lessons before.
  const U = 9.6, X = 34, Y = 40, FIELDS = [[23, 14], [18, 16], [25, 12]], COLORS = ['d', 'a', 'c', 'b'];
  let field = 0, c = 13, r = 6;
  const svg = stage.svg(360, 224, 'A field cut into four parts, and the numbers of their squares written below each other');
  const wide = () => FIELDS[field][0], high = () => FIELDS[field][1];
  /** The four parts: left and right of the cut, above and below it. [x, y, width, height] in squares. */
  const parts = () => [[0, 0, c, r], [c, 0, wide() - c, r], [0, r, c, high() - r], [c, r, wide() - c, high() - r]];
  const big = { style: 'font-size:18px' };
  const faces = COLORS.map((k) => svg.add('rect', { class: `${k} area plain`, style: 'fill-opacity:.5' }));
  const lines = svg.add('path', { style: 'stroke:var(--card);stroke-width:1' }), tens = svg.add('path', { class: 'dashed axis' });
  const cuts = svg.add('path', { class: 'e bold' });
  const inside = COLORS.map(() => svg.add('text', { class: 'strong middle', style: 'font-size:15px' }));
  const across = [0, 1].map(() => svg.add('text', { y: Y - 12, class: 'strong middle', ...big })), down = [0, 1].map(() => svg.add('text', { x: 17, class: 'strong middle', ...big }));
  const list = COLORS.map((k, i) => svg.add('text', { x: 344, y: Y + 14 + i * 25, class: `${k} strong end`, style: 'font-size:20px' }));
  svg.add('path', { d: `M296 ${Y + 100}H350`, class: 'axis bold' });
  const sum = svg.add('text', { x: 344, y: Y + 124, class: 'strong end', style: 'font-size:20px' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  stage.drawn(() => {
    const W = wide(), H = high(), right = X + W * U, foot = Y + H * U;
    let d = '';
    for (let i = 1; i < W; i++) d += `M${round(X + i * U, 1)} ${Y}V${foot}`;
    for (let i = 1; i < H; i++) d += `M${X} ${round(Y + i * U, 1)}H${right}`;
    svg.set(lines, { d });
    const T = Math.floor(W / 10) * 10;
    svg.set(tens, { d: `M${X + T * U} ${Y - 6}V${foot + 6}M${X - 6} ${Y + 10 * U}H${right + 6}` });
    svg.set(cuts, { d: `M${X + c * U} ${Y}V${foot}M${X} ${Y + r * U}H${right}` });
    parts().forEach(([x, y, w, h], i) => {
      svg.set(faces[i], { x: X + x * U, y: Y + y * U, width: w * U, height: h * U });
      // A small part has no room for its number: it stands in the list only.
      svg.set(inside[i], { x: X + (x + w / 2) * U, y: Y + (y + h / 2) * U + 5 }, w * h);
      svg.show(inside[i], w > 4 && h > 3);
      svg.set(list[i], {}, w * h);
    });
    svg.set(across[0], { x: X + c * U / 2 }, c);
    svg.set(across[1], { x: X + (c + W) / 2 * U }, W - c);
    svg.set(down[0], { y: Y + r * U / 2 + 6 }, r);
    svg.set(down[1], { y: Y + (r + H) / 2 * U + 6 }, H - r);
    svg.set(sum, {}, W * H);
    svg.set(grip.root, { transform: `translate(${X + c * U} ${Y + r * U})` });
  });
  const setC = (v) => { c = limit(Math.round(v), 2, wide() - 2); }, setR = (v) => { r = limit(Math.round(v), 2, high() - 2); };
  stage.handle({
    at: () => [X + c * U, Y + r * U], to: (x, y) => { setC((x - X) / U); setR((y - Y) / U); },
    axes: [{ label: 'Cut from top to bottom', min: 2, max: 23, step: 1, get: () => c, set: setC }, { label: 'Cut from left to right', min: 2, max: 14, step: 1, get: () => r, set: setR }],
  });
  // The same order as in the list beside the field.
  stage.numbers(() => parts().map(([, , w, h], i) => `[${COLORS[i]}:${h} × ${w}]${i < 3 ? ' +' : ''}`).join(' | '));
  stage.choice({ label: 'Field', options: FIELDS.map(([w, h]) => `${h} × ${w}`), get: () => field, set: (v) => { field = v; setC(c); setR(r); } });
  const set = (...to) => () => { [field, c, r] = to; stage.update(); };
  return {
    checks: { away: () => field === 0 && Math.abs(c - 13) + Math.abs(r - 6) > 4, tens: () => field === 0 && c === 20 && r === 10, other: () => field === 1 && c === 10 && r === 10 },
    solve: { away: set(0, 8, 9), tens: set(0, 20, 10), other: set(1, 10, 10) },
  };
});
