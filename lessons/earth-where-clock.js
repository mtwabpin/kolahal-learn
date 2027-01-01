// Longitude from a clock: the Earth from above the North Pole. A finger turns it under the Sun and moves a ship on it. The clock on board keeps the time of home,
// and when the Sun is highest over the ship, it says how far around the Earth the ship is.
visual('earth-where-clock', (stage) => {
  const W = 360, H = 318, CX = 120, CY = 192, R = 76, FLAG = 104, SHIP = 46;
  const rad = (d) => d * TAU / 360;
  // All in steps of 5 degrees, which are 20 minutes. turn: how far home is past its noon. lon: where the ship is, east is more than 0.
  let turn = -30, lon = -45, free = false; // free: whether the ship can be pulled. First the Earth is turned until the ship has its noon
  const wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
  const minutes = () => 720 + turn * 4, past = () => wrap(turn + lon);
  const two = (n) => String(n).padStart(2, '0'), time = () => { const m = (minutes() + 1440) % 1440; return `${two(Math.floor(m / 60))}:${two(m % 60)}`; };
  const where = () => (lon === 0 ? 'on the line of home' : Math.abs(lon) === 180 ? '180° from home' : `${Math.abs(lon)}° ${lon < 0 ? 'west' : 'east'} of home`);
  /** A place on the Earth: noon is at the top, toward the Sun, and the Earth turns to the left there. */
  const at = (r, d) => [CX - r * Math.sin(rad(d)), CY - r * Math.cos(rad(d))];

  const svg = stage.svg(W, H, 'The Earth from above the North Pole with the Sun at the top, a flag for home and a ship. Beside it the clock on board and the sky over the ship');
  const clip = svg.add('clipPath', { id: 'where-clock' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  svg.group({ 'clip-path': 'url(#where-clock)' }).add('circle', { cx: CX, cy: -34, r: 50, class: 'b solid plain' });
  svg.add('text', { x: CX + 56, y: 15, class: 'b strong' }, 'Sun');
  for (const x of [-60, -30, 30, 60]) svg.arrow('b').to(CX + x, 30, CX + x, 66, 8);
  svg.add('path', { d: `M${CX} ${CY}V${CY - R - 46}`, class: 'b dashed' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'a area plain', style: 'fill-opacity:.2' });
  svg.add('path', { d: `M${CX - R} ${CY}A${R} ${R} 0 0 0 ${CX + R} ${CY}Z`, class: 'plain', style: 'fill:var(--text);fill-opacity:.22' });
  const lines = svg.add('path', { class: 'f', style: 'stroke-opacity:.35;stroke-width:1' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  const wedge = svg.add('path', { class: 'a area' }), home = svg.add('path', { class: 'e bold' }), ray = svg.add('path', { class: 'a bold' });
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  svg.add('path', { d: `M${CX + 16} ${CY + R + 28}A104 104 0 0 0 ${CX + 62} ${CY + R + 8}m-9 -1l9 1l-3 8`, class: 'f' });
  const flag = svg.group(), ship = svg.group();
  flag.add('circle', { r: 15, class: 'e halo' });
  flag.add('circle', { r: 11, class: 'e grip' });
  flag.add('path', { d: 'M-4.5 0.5L0 -4.5L4.5 0.5V5H-4.5Z', style: 'fill:var(--card);stroke:none' });
  const loose = ship.add('circle', { r: 15, class: 'a halo' });
  ship.add('circle', { r: 11, class: 'a grip' });
  ship.add('path', { d: 'M-6.5 2H6.5L4 5.5H-4ZM-1 0.5V-6.5L5 0.5Z', style: 'fill:var(--card);stroke:none' });

  const DX = 300, DY = 72, DR = 42;
  svg.add('text', { x: DX, y: 18, class: 'middle' }, 'Clock on board');
  svg.add('circle', { cx: DX, cy: DY, r: DR, class: 'e bold', style: 'fill:var(--card)' });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 3 ? 5 : 9; svg.add('path', { d: `M${DX + (DR - 3) * Math.sin(a)} ${DY - (DR - 3) * Math.cos(a)}L${DX + (DR - 3 - k) * Math.sin(a)} ${DY - (DR - 3 - k) * Math.cos(a)}`, class: 'f' }); }
  const hour = svg.add('path', { style: 'stroke:var(--text);stroke-width:4' }), minute = svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5' });
  const digits = svg.add('text', { x: DX, y: DY + DR + 21, class: 'strong middle' });

  // The sky over the ship: the Sun goes up on one side and down on the other, and is highest in the middle.
  const SX = 300, SY = 262, SW = 46, SH = 74;
  const sky = svg.add('rect', { x: SX - 58, y: 168, width: 116, height: SY - 168, rx: 10, class: 'plain' });
  svg.add('text', { x: SX, y: 158, class: 'middle' }, 'Sky over the ship');
  svg.add('path', { d: `M${SX - SW} ${SY}A${SW} ${SH} 0 0 1 ${SX + SW} ${SY}`, class: 'b dashed' });
  svg.add('path', { d: `M${SX} ${SY}V176`, class: 'f dashed' });
  const sun = svg.add('circle', { r: 9, class: 'b solid' });
  svg.add('rect', { x: SX - 58, y: SY, width: 116, height: 22, class: 'a area plain', style: 'fill-opacity:.35' });
  svg.add('path', { d: `M${SX - 58} ${SY}H${SX + 58}`, class: 'a bold' });
  svg.add('path', { d: `M${SX - 15} ${SY - 2}h30l-6 9h-18Z`, style: 'fill:var(--text);stroke:none' });
  const words = svg.add('text', { x: SX, y: SY + 42, class: 'middle' });

  let pull = null;
  const moved = (g, [x, y]) => svg.set(g.root, { transform: `translate(${round(x)} ${round(y)})` });
  function draw() {
    svg.set(lines, { d: Array.from({ length: 24 }, (_, i) => { const d = turn + i * 15, [x1, y1] = at(10, d), [x2, y2] = at(R, d); return `M${round(x1, 1)} ${round(y1, 1)}L${round(x2, 1)} ${round(y2, 1)}`; }).join('') });
    const [hx, hy] = at(FLAG, turn), [sx, sy] = at(R, turn + lon), [fx, fy] = at(R, turn);
    svg.set(home, { d: `M${CX} ${CY}L${hx} ${hy}` });
    svg.set(ray, { d: `M${CX} ${CY}L${sx} ${sy}` });
    svg.set(wedge, { d: lon ? `M${CX} ${CY}L${fx} ${fy}A${R} ${R} 0 0 ${lon > 0 ? 0 : 1} ${round(sx, 1)} ${round(sy, 1)}Z` : '' });
    moved(flag, [hx, hy]);
    moved(ship, at(SHIP, turn + lon));
    const m = minutes(), hand = (e, a, l) => svg.set(e, { d: `M${DX} ${DY}L${DX + l * Math.sin(a)} ${DY - l * Math.cos(a)}` });
    hand(hour, m / 720 * TAU, 20);
    hand(minute, m / 60 * TAU, 31);
    svg.set(digits, {}, time());
    const p = past(), up = Math.abs(p) < 90, a = rad(p);
    if (p === 0) free = true;
    svg.show(loose, free);
    pull?.show(free);
    svg.show(sun, up);
    svg.set(sun, { cx: SX + SW * Math.sin(a), cy: SY - SH * Math.cos(a) });
    svg.set(sky, { class: up ? 'a area plain' : 'plain', style: up ? 'fill-opacity:.16' : 'fill:var(--text);fill-opacity:.25' });
    svg.set(words, {}, p === 0 ? 'the Sun is highest' : Math.abs(p) >= 90 ? 'night' : p < 0 ? 'morning' : 'afternoon');
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Home] has ${time()} | [a:Ship] ${where()}`);
  const near = (x, y) => Math.round(Math.atan2(CX - x, CY - y) * 360 / TAU / 5) * 5, turnTo = (v) => { turn = v === 180 ? -180 : v; };
  stage.handle({
    at: () => at(FLAG, turn), to: (x, y) => turnTo(near(x, y)),
    axes: [{ label: 'Turn the Earth: the time at home', min: -180, max: 175, step: 5, get: () => turn, set: turnTo, say: time }],
  });
  pull = stage.handle({
    at: () => at(SHIP, turn + lon), to: (x, y) => { lon = wrap(near(x, y) - turn); },
    axes: [{ label: 'Where the ship is, from west to east', min: -180, max: 175, step: 5, get: () => lon, set: (v) => { lon = v; }, say: where }],
  });
  pull.show(free);
  const go = (t, l) => () => { [turn, lon] = [t, l]; stage.update(); };
  return {
    checks: { noon: () => past() === 0 && lon === -45, five: () => turn === 75 && past() === 0, eight: () => turn === -60 && past() === 0 },
    solve: { noon: go(45, -45), five: go(75, -75), eight: go(-60, 60) },
  };
});
