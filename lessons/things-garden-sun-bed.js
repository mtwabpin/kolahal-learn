// A garden from above, north at the top: a hedge is carried around a bed, and the sun is pulled along its way over the sky of a day in March.
// The sun's place is calculated for 45° north or south with the sun over the equator, and the shadow from its height. The sky is drawn as a dome seen from above.
visual('things-garden-sun-bed', (stage) => {
  const CX = 180, CY = 150, M = 32, SKY = 158, HIGH = 2, AWAY = 1.5, HALF = 2, TILT = Math.SQRT1_2;
  let hour = 9, turn = 180, place = 0;                       // turn: the side of the hedge, in degrees from north, clockwise
  /** Where the sun stands at an hour: east, north, up. */
  const at = (h) => { const a = (h - 12) * Math.PI / 12; return [-Math.sin(a), (place ? 1 : -1) * TILT * Math.cos(a), TILT * Math.cos(a)]; };
  /** The part of the bed in the sun at an hour. */
  const lit = (h, deg = turn) => {
    const [e, n, up] = at(h), a = deg * Math.PI / 180, [sx, sy] = [Math.sin(a), Math.cos(a)], to = e * sx + n * sy, N = 10;
    if (up <= 0.001) return 0;
    let on = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = -1 + 2 * (i + 0.5) / N, y = -1 + 2 * (j + 0.5) / N, t = (AWAY - x * sx - y * sy) / to;
      if (!(to > 1e-9 && t * up < HIGH && Math.abs((x + t * e) * sy - (y + t * n) * sx) < HALF)) on++;
    }
    return on / N / N;
  };
  let known = '', sum = 0;
  const hours = () => { if (known !== `${turn} ${place}`) { known = `${turn} ${place}`; sum = 0; for (let k = 0; k < 72; k++) sum += lit(6 + (k + 0.5) / 6) / 6; } return sum; };

  const svg = stage.svg(360, 304, 'A garden from above with a bed, a hedge beside it, and the way of the sun around it');
  svg.add('rect', { x: 2, y: 2, width: 356, height: 300, rx: 16, class: 'd area plain' });
  const id = `bed${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: `${id}garden` }).append(svg.add('rect', { x: 2, y: 2, width: 356, height: 300, rx: 16 }));
  const shade = svg.add('path', { style: 'fill:var(--text);fill-opacity:.3;stroke:none', 'clip-path': `url(#${id}garden)` });
  svg.add('rect', { x: CX - M, y: CY - M, width: 2 * M, height: 2 * M, rx: 3, style: 'fill:color-mix(in srgb, var(--warn) 25%, #7a5236);stroke:none' });
  for (let i = 0; i < 9; i++) { const x = CX - 20 + (i % 3) * 20, y = CY - 20 + Math.floor(i / 3) * 20; for (const r of [0, 60, 120]) svg.add('ellipse', { cx: x, cy: y, rx: 7.5, ry: 2.8, transform: `rotate(${r} ${x} ${y})`, style: 'fill:#8fc46a;stroke:none' }); }
  const over = svg.add('path', { style: 'fill:#1a1626;fill-opacity:.5;stroke:none' });
  svg.add('clipPath', { id }).append(svg.add('rect', { x: CX - M, y: CY - M, width: 2 * M, height: 2 * M, rx: 3 }));
  over.setAttribute('clip-path', `url(#${id})`);
  const way = svg.add('path', { class: 'b dashed' });
  for (const [t, x, y] of [['N', 180, 18], ['S', 180, 296], ['E', 306, 155], ['W', 54, 155]]) svg.add('text', { x, y, class: 'middle strong' }, t);
  const hedge = svg.group();
  hedge.add('rect', { x: -2 * M, y: -8, width: 4 * M, height: 16, rx: 8, style: 'fill:#3f7d45;stroke:#2c5a33;stroke-width:1.5' });
  for (let i = 0; i < 8; i++) hedge.add('circle', { cx: -54 + i * 15.4, cy: i % 2 ? 2 : -2, r: 5, style: 'fill:#63a35c;stroke:none' });
  const grips = [svg.add('circle', { r: 15, class: 'd halo' }), svg.add('circle', { r: 9, class: 'd grip' })];
  const ball = [svg.add('circle', { r: 17, class: 'b halo' }), svg.add('circle', { r: 10, class: 'b grip' })];
  const spot = () => { const a = turn * Math.PI / 180; return [CX + Math.sin(a) * AWAY * M, CY - Math.cos(a) * AWAY * M]; }, sunAt = (h = hour) => { const [e, n] = at(h); return [CX + e * SKY, CY - n * SKY]; };
  stage.drawn(() => {
    const [hx, hy] = spot(), a = turn * Math.PI / 180, [dx, dy] = [Math.cos(a) * HALF * M, Math.sin(a) * HALF * M], [e, n, up] = at(hour);
    const far = up > 0.001 ? Math.min(HIGH / up, 60) * M : 0, [ox, oy] = [-e * far, n * far], p = (x, y) => `${round(x, 1)} ${round(y, 1)}`;
    const d = far ? `M${p(hx - dx, hy - dy)}L${p(hx - dx + ox, hy - dy + oy)}L${p(hx + dx + ox, hy + dy + oy)}L${p(hx + dx, hy + dy)}Z` : '';
    svg.set(shade, { d }); svg.set(over, { d });
    svg.set(hedge.root, { transform: `translate(${round(hx, 1)} ${round(hy, 1)}) rotate(${turn})` });
    for (const g of grips) svg.set(g, { cx: hx, cy: hy });
    const [x, y] = sunAt(); for (const b of ball) svg.set(b, { cx: x, cy: y });
    svg.set(way, { d: `M${Array.from({ length: 25 }, (_, i) => sunAt(6 + i / 2).map((v) => round(v, 1)).join(' ')).join('L')}` });
  });
  const clock = (h) => `${Math.floor(h + 1e-6)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
  stage.numbers(() => `[b:Sun] at **${clock(hour)}** | Sun on the bed that day: **${say(hours(), 1)} hours**`);
  const setTurn = (v) => { const t = ((Math.round(v) % 360) + 360) % 360, near = Math.round(t / 90) * 90; turn = Math.abs(t - near) <= 10 ? near % 360 : t; };
  stage.handle({ at: () => sunAt(), to: (x, y) => { const s = place ? -1 : 1; hour = limit(snap(12 - Math.atan2((x - CX) / SKY, Math.max(s * (y - CY) / SKY / TILT, 0.001)) * 12 / Math.PI, 0.25), 6.25, 17.75); },
    axes: [{ label: 'Time of day', min: 6.25, max: 17.75, step: 0.25, get: () => hour, set: (v) => { hour = limit(snap(v, 0.25), 6.25, 17.75); }, say: clock }] });
  stage.handle({ at: spot, to: (x, y) => { if (Math.hypot(x - CX, y - CY) > 12) setTurn(Math.atan2(x - CX, CY - y) * 180 / Math.PI); },
    axes: [{ label: 'Side of the hedge, in degrees from north over east', min: 0, max: 345, step: 15, get: () => turn, set: setTurn, say: (v) => `${v}°` }] });
  stage.choice({ label: 'Where the garden is', options: ['45° north', '45° south'], get: () => place, set: (i) => { place = i; } });
  const go = (p, t, h) => () => { place = p; turn = t; hour = h; stage.update(); }, side = (d) => Math.abs(((turn - d + 540) % 360) - 180) <= 20;
  return {
    checks: { most: () => !stage.held && !place && side(0), south: () => !stage.held && place === 1 && side(180), morning: () => !stage.held && side(270) && hour >= 15 && lit(hour) < 0.5 },
    solve: { most: go(0, 0, 12), south: go(1, 180, 12), morning: go(0, 270, 16) },
  };
});
