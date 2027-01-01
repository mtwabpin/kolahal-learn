// A fence of 24 meters around a garden: pulled from long and thin to square, while the squares inside are counted.
visual('primary-same-fence', (stage) => {
  const HALF = 12, U = 24, X = 44, FOOT = 290; // one long and one short side are always 12 m together: half of the fence
  let wide = 2;
  const high = () => HALF - wide, inside = () => wide * high(), corner = () => [X + wide * U, FOOT - high() * U];
  const svg = stage.svg(360, 318, 'A garden with a fence around it, on squares of one meter. Its corner is pulled');
  let lines = '';
  // Only where the garden can be: its corner always lies on the slope of this field.
  for (let i = 0; i < HALF; i++) { const far = Math.min(HALF - i, HALF - 1) * U; lines += `M${X + i * U} ${FOOT}v${-far}M${X} ${FOOT - i * U}h${far}`; }
  svg.add('path', { d: lines, class: 'grid' });
  const first = svg.add('rect', { x: X, y: FOOT - 10 * U, width: 2 * U, height: 10 * U, class: 'f dashed' });
  const ground = svg.add('path', { class: 'd area plain' }), cells = svg.add('path', { class: 'd' });
  const fence = svg.add('rect', { class: 'b heavy' }), posts = Array.from({ length: 24 }, () => svg.add('circle', { r: 3.5, class: 'b dot', style: 'stroke-width:1' }));
  const below = svg.add('text', { y: FOOT + 21, class: 'b strong middle' }), left = svg.add('text', { x: X - 8, class: 'b strong end' });
  svg.add('text', { x: 346, y: 34, class: 'b strong end' }, 'Fence: 24 m');
  const count = svg.add('text', { x: 346, y: 62, class: 'd strong end', style: 'font-size:22px' }), words = svg.add('text', { x: 346, y: 81, class: 'd end' }, 'squares inside');
  const grip = svg.group();
  grip.add('circle', { r: 20, class: 'e halo' });
  grip.add('circle', { r: 13, class: 'e grip' });
  stage.drawn(() => {
    const h = high(), [x, y] = corner();
    svg.show(first, wide !== 2);
    svg.set(ground, { d: `M${X} ${FOOT}V${y}H${x}V${FOOT}Z` });
    let d = '';
    for (let i = 1; i < wide; i++) d += `M${X + i * U} ${y}V${FOOT}`;
    for (let i = 1; i < h; i++) d += `M${X} ${FOOT - i * U}H${x}`;
    svg.set(cells, { d });
    svg.set(fence, { x: X, y, width: wide * U, height: h * U });
    // The same 24 posts, one meter apart, along the fence.
    posts.forEach((p, i) => {
      const [a, b] = i < wide ? [i, 0] : i < wide + h ? [wide, i - wide] : i < 2 * wide + h ? [2 * wide + h - i, h] : [0, 24 - i];
      svg.set(p, { cx: X + a * U, cy: FOOT - b * U });
    });
    svg.set(below, { x: X + wide * U / 2 }, `${wide} m`);
    svg.set(left, { y: FOOT - h * U / 2 + 5 }, `${h} m`);
    svg.set(count, {}, inside());
    svg.set(grip.root, { transform: `translate(${x} ${y})` });
  });
  const set = (v) => { wide = limit(Math.round(v), 1, HALF - 1); };
  stage.numbers(() => `Around: [b:${wide} + ${high()} + ${wide} + ${high()} = 24] m`);
  stage.handle({ at: corner, to: (x, y) => set(((x - X) / U + HALF - (FOOT - y) / U) / 2),
    axes: [{ label: 'How wide the garden is', min: 1, max: 11, step: 1, get: () => wide, set, say: (v) => `${v} by ${HALF - v} meters, ${v * (HALF - v)} squares` }] });
  const go = (v) => () => { wide = v; stage.update(); };
  return {
    checks: { thin: () => !stage.held && (wide === 1 || wide === 11), more: () => !stage.held && inside() > 30, most: () => !stage.held && inside() === 36 },
    solve: { thin: go(1), more: go(4), most: go(6) },
  };
});
