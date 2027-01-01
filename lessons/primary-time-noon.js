// The day in two rows, 0 to 11 and 12 to 23. One pulls a ball from one row to the other: the clock on the wall stays as it is, and the number is 12 more.
visual('primary-time-noon', (stage) => {
  const X0 = 30, HOUR = 27, ROWS = [194, 258], WX = 282, WY = 76, R = 60; // the rows, and the clock on the wall
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  let h = 3;
  const late = () => (h >= 12 ? 1 : 0), at = () => [X0 + (h % 12) * HOUR, ROWS[late()]];
  const near = (v) => (Math.abs(v - Math.round(v)) < 0.34 ? Math.round(v) : Math.round(v * 2) / 2); // a full hour holds on a little longer than a half one
  const put = (hour, half) => { h = limit(near(hour), 0, 11.5) + half * 12; };
  const digits = (v) => `${Math.floor(v)}:${v % 1 ? '30' : '00'}`;
  const spoken = () => {
    const twelve = h % 12 || 12, part = h < 1 ? 'at night' : h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : h < 22 ? 'in the evening' : 'at night';
    return h === 0 ? 'midnight' : h === 12 ? 'noon' : `${digits(twelve < 1 ? twelve + 12 : twelve)} ${part}`;
  };
  const day = () => limit((Math.cos((h - 12) / 24 * TAU) + 0.35) * 1.6, 0, 1); // 1 in the day, 0 at night

  const svg = stage.svg(360, 284, 'A window with the sky, a clock on the wall, and the 24 hours of a day in two rows');
  const cut = svg.add('clipPath', { id: 'noon-cut' });
  cut.append(svg.add('rect', { x: 12, y: 10, width: 180, height: 132, rx: 12 }));
  const view = svg.group({ 'clip-path': 'url(#noon-cut)' }), sky = view.add('rect', { x: 12, y: 10, width: 180, height: 132 });
  const stars = view.add('path', { d: [[34, 30], [66, 52], [92, 24], [128, 44], [160, 26], [176, 66], [44, 78]].map(([x, y]) => `M${x} ${y}h.1`).join(''), style: 'stroke:#fff3d6;stroke-width:3' });
  // A moon that is highest at midnight is a full moon.
  const moon = view.group();
  moon.add('circle', { r: 15, style: `fill:${mix('warn', 15, '#fff3d6')};stroke:none` });
  moon.add('path', { d: 'M-9 -4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M2 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M3 -7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', style: 'fill:#b9a98a;fill-opacity:.55;stroke:none' });
  const sun = view.add('circle', { r: 15, style: `fill:${mix('warn', 75, '#ffd27a')};stroke:none` });
  view.add('path', { d: 'M12 126Q70 100 124 120T192 112V142H12Z', style: `fill:${mix('good', 55, '#2c3a3a')};stroke:none` });
  view.add('path', { d: 'M50 124V98L68 82L86 98V124Z', style: `fill:${mix('bad', 45, '#4a3a40')};stroke:none` });
  const lamp = view.add('rect', { x: 61, y: 101, width: 14, height: 12, rx: 1, style: 'stroke:none' });
  svg.add('path', { d: 'M24 10H180Q192 10 192 22V130Q192 142 180 142H24Q12 142 12 130V22Q12 10 24 10Z', class: 'f bold' });
  // The clock on the wall, which knows 12 hours only.
  const spot = (r, part) => `${round(WX + r * Math.sin(part * TAU), 1)} ${round(WY - r * Math.cos(part * TAU), 1)}`;
  svg.add('circle', { cx: WX, cy: WY, r: R, class: 'f heavy' });
  for (let n = 1; n <= 12; n++) { const [x, y] = spot(R - 13, n / 12).split(' ').map(Number); svg.add('text', { x, y: y + 5, class: 'middle', style: 'fill:var(--text);stroke:none;font-weight:600' }, n); }
  const tall = svg.add('path', { style: 'stroke:var(--text);stroke-width:4' }), short = svg.add('path', { class: 'e', style: 'stroke-width:7' });
  svg.add('circle', { cx: WX, cy: WY, r: 5, class: 'dot' });
  // The two rows.
  ROWS.forEach((y, row) => {
    const c = row ? 'b' : 'a';
    svg.add('path', { d: `M${X0} ${y}H${X0 + 11.5 * HOUR}`, class: c, style: 'stroke-width:14;stroke-opacity:.35' });
    for (let n = 0; n < 12; n++) { svg.add('circle', { cx: X0 + n * HOUR, cy: y, r: 2.5, style: 'fill:var(--text);stroke:none' }); svg.add('text', { x: X0 + n * HOUR, y: y - 20, class: `${c} strong middle` }, n + row * 12); }
  });
  const link = svg.add('path', { class: 'f dashed' }), grip = svg.group();
  grip.add('circle', { r: 16, class: 'e halo', style: 'fill:var(--card);fill-opacity:.5' });
  grip.add('circle', { r: 11, class: 'e grip' });
  stage.drawn(() => {
    const light = day(), [x, y] = at(), up = (h - 12) / 12, moonUp = (((h + 12) % 24) - 12) / 12;
    svg.set(sky, { style: `stroke:none;fill:color-mix(in srgb, ${mix('info', 45)} ${round(light * 100)}%, #1b1d3a)` });
    svg.set(stars, { opacity: 1 - light });
    svg.set(sun, { cx: 102 + up * 150, cy: 36 + up * up * 340 });
    svg.set(moon.root, { transform: `translate(${102 + moonUp * 150} ${round(40 + moonUp * moonUp * 340, 1)})` });
    svg.set(lamp, { style: `stroke:none;fill:${light < 0.5 ? mix('warn', 80, '#ffe0a0') : mix('text', 40)}` });
    svg.set(short, { d: `M${WX} ${WY}L${spot(29, (h % 12) / 12)}` });
    svg.set(tall, { d: `M${WX} ${WY}L${spot(37, h % 1)}` });
    svg.set(link, { d: late() ? `M${x} ${ROWS[0] + 10}V${ROWS[1] - 38}` : `M${x} ${ROWS[0] + 18}V${ROWS[1] - 38}` });
    svg.set(grip.root, { transform: `translate(${x} ${y})` });
  });
  stage.numbers(() => `[e:${digits(h)}] | ${spoken()} | ${h < 12 ? `${digits(h % 12 < 1 ? h % 12 + 12 : h % 12)} am` : `${digits(h % 12 < 1 ? h % 12 + 12 : h % 12)} pm`}`);
  stage.handle({
    at, to: (x, y) => put((x - X0) / HOUR, y > (ROWS[0] + ROWS[1]) / 2 ? 1 : 0),
    axes: [
      { label: 'The hour', min: 0, max: 11.5, step: 0.5, get: () => h % 12, set: (v) => put(v, late()), say: () => `${digits(h)}, ${spoken()}` },
      { label: 'Before noon or after noon', min: 0, max: 1, step: 1, get: late, set: (v) => put(h % 12, v >= 0.5 ? 1 : 0), say: () => `${digits(h)}, ${spoken()}` },
    ],
  });
  const set = (v) => () => { h = v; stage.update(); };
  return { checks: { down: () => !stage.held && h === 15, evening: () => !stage.held && h === 20, train: () => !stage.held && h === 17.5 }, solve: { down: set(15), evening: set(20), train: set(17.5) } };
});
