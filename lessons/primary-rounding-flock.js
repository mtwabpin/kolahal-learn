// About how many birds? A frame is moved over a flock, the birds in it are counted, and that is taken times 12. 144 birds in 12 squares, more in the middle than at the edge.
visual('primary-rounding-flock', (stage) => {
  const COUNT = [4, 9, 14, 10, 8, 19, 24, 15, 3, 11, 17, 10], ACROSS = 4, S = 86, X0 = 8, Y0 = 26, UP = 12;                  // the grip sits above the frame, so that it hides no bird in it
  let place = 7;
  const some = (i, q) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); };
  const svg = stage.svg(360, 296, 'A flock of many birds in the sky under a grid of 12 squares, and a frame around one of them'), corner = (k) => [X0 + (k % ACROSS) * S, Y0 + Math.floor(k / ACROSS) * S];
  svg.add('rect', { x: X0, y: Y0, width: 4 * S, height: 3 * S, rx: 6, class: 'a area plain' });
  for (let i = 1; i < 4; i++) svg.add('path', { d: `M${X0 + i * S} ${Y0}v${3 * S}`, class: 'grid' }); for (let i = 1; i < 3; i++) svg.add('path', { d: `M${X0} ${Y0 + i * S}h${4 * S}`, class: 'grid' });
  const light = svg.add('rect', { width: S, height: S, rx: 6, style: 'fill:var(--card);stroke:none' });
  const birds = COUNT.map((n, k) => {
    // 25 small places in each square, in a mixed order, and a bird in the first n of them.
    const [x0, y0] = corner(k), spots = Array.from({ length: 25 }, (_, i) => i).sort((a, b) => some(a + k * 31, 1) - some(b + k * 31, 1)).slice(0, n);
    return spots.map((s) => { const x = x0 + 11 + (s % 5) * 16 + (some(s + k * 31, 2) - 0.5) * 4, y = y0 + 13 + Math.floor(s / 5) * 15.5 + (some(s + k * 31, 3) - 0.5) * 4; return svg.add('path', { d: `M${round(x - 6, 1)} ${round(y - 3, 1)}q4 -2 6 3q2 -5 6 -3`, style: 'fill:none;stroke-width:2.4;stroke-linecap:round' }); });
  });
  const frame = svg.add('rect', { width: S, height: S, rx: 6, class: 'e heavy' }), grips = [svg.add('circle', { r: 15, class: 'e halo' }), svg.add('circle', { r: 9, class: 'e grip' })];
  const spot = () => { const [x, y] = corner(place); return [x + S / 2, y - UP]; };
  stage.drawn(() => {
    const [x, y] = corner(place); svg.set(light, { x, y }); svg.set(frame, { x, y }); const [gx, gy] = spot(); for (const g of grips) svg.set(g, { cx: gx, cy: gy });
    birds.forEach((list, k) => { for (const b of list) b.style.stroke = k === place ? 'var(--accent)' : 'var(--text)'; });
  });
  stage.numbers(() => `In the frame: [e:${COUNT[place]}] | 12 × [e:${COUNT[place]}] = **${12 * COUNT[place]}**`);
  const col = () => place % ACROSS, row = () => Math.floor(place / ACROSS), put = (c, r) => { place = limit(Math.round(r), 0, 2) * ACROSS + limit(Math.round(c), 0, 3); };
  stage.handle({ at: spot, to: (x, y) => put((x - X0 - S / 2) / S, (y + UP - Y0) / S), axes: [{ label: 'Frame, from left to right', min: 0, max: 3, step: 1, get: col, set: (v) => put(v, row()) }, { label: 'Frame, from top to bottom', min: 0, max: 2, step: 1, get: row, set: (v) => put(col(), v) }] });
  const go = (k) => () => { place = k; stage.update(); }, n = () => COUNT[place];
  return { checks: { thin: () => !stage.held && n() <= 4, thick: () => !stage.held && n() === 24, middle: () => !stage.held && n() >= 10 && n() <= 14 }, solve: { thin: go(8), thick: go(6), middle: go(9) } };
});
