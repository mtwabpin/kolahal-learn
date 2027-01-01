// Where a day begins: the Earth from above the North Pole, colored by the date. The new day starts at the date line at midnight, and grows from there as the Earth turns.
visual('earth-time-date-line', (stage) => {
  const W = 360, H = 322, CX = 180, CY = 176, R = 112, FLAG = 134, SHIP = 84;
  const DAYS = ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Monday'], day = (n) => DAYS[((n % 7) + 7) % 7];
  // hours: since Tuesday 0:00 on the other side of the Earth from the date line (UTC). ship: degrees east of the line, less than 0 is west of it; from -55 to 65 it stays in the Pacific.
  let hours = 20, ship = -45;
  /** Degrees from the Sun's side, the way the Earth turns (to the left at the top). 180 is midnight. */
  const line = () => (hours - 12) * 15 + 180;
  /** How much of the Earth has the new day, in degrees, and the day that is older. */
  const grown = () => (((hours - 12) % 24) + 24) % 24 * 15, old = () => Math.floor((hours - 12) / 24);
  /** The time on the ship, by the Sun, in hours since Tuesday 0:00. */
  const local = () => hours + (ship < 0 ? 12 : -12) + ship / 15;
  const at = (r, d) => [CX - r * Math.sin(d * TAU / 360), CY - r * Math.cos(d * TAU / 360)], p = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const clock = (h) => { const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  /** A piece of the disc from one angle on over some degrees. */
  const piece = (from, over) => (over <= 0 ? '' : over >= 360 ? `M${CX - R} ${CY}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z` : `M${CX} ${CY}L${p(at(R, from))}A${R} ${R} 0 ${over > 180 ? 1 : 0} 0 ${p(at(R, from + over))}Z`);

  const svg = stage.svg(W, H, 'The Earth from above the North Pole, with the Sun at the top. Two colors show where which day is. The date line turns with the Earth');
  const clip = svg.add('clipPath', { id: 'date-line' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  svg.group({ 'clip-path': 'url(#date-line)' }).add('circle', { cx: CX, cy: -38, r: 54, class: 'b solid plain' });
  svg.add('text', { x: CX + 62, y: 15, class: 'b strong' }, 'Sun');
  const before = svg.add('path', { class: 'plain' }), after = svg.add('path', { class: 'plain' });
  // The lands north of the equator, so that one sees the Earth and the wide ocean at the date line. Coarse outlines, longitude and latitude in degrees.
  // A place is as far from the middle as it is from the pole.
  const LANDS = [
    [-6, 36, 10, 37, 11, 34, 20, 31, 32, 31, 39, 16, 43, 12, 51, 12, 46, 3, 41, 0, 9, 0, 10, 4, -8, 5, -17, 15, -9, 32],
    [-73, 78, -32, 84, -18, 81, -27, 69, -43, 60, -48, 61, -68, 76],
    [-6, 36, -9, 37, -9, 43, -2, 44, -4, 48, 9, 54, 11, 58, 11, 54, 19, 55, 30, 60, 22, 61, 22, 66, 17, 57, 14, 55, 8, 58, 5, 62, 15, 69, 28, 71, 40, 68, 33, 67, 38, 65, 44, 69, 68, 69, 73, 73, 73, 68, 104, 78, 113, 74, 152, 71, 190, 66, 157, 51, 156, 57, 163, 62, 136, 55, 141, 53, 140, 49, 128, 40, 129, 36, 127, 35, 122, 41, 118, 39, 122, 37, 119, 35, 122, 31, 117, 24, 106, 19, 109, 13, 105, 9, 101, 13, 99, 10, 104, 1, 101, 3, 98, 17, 94, 16, 92, 22, 80, 16, 80, 10, 78, 8, 73, 21, 52, 28, 50, 30, 52, 25, 56, 26, 60, 23, 55, 17, 43, 13, 33, 30, 36, 36, 27, 37, 29, 41, 42, 42, 38, 45, 39, 47, 34, 45, 31, 46, 29, 41, 23, 40, 23, 37, 14, 45, 18, 40, 16, 38, 9, 44, -2, 37],
    [-168, 66, -161, 66, -166, 68, -156, 71, -115, 68, -95, 68, -94, 72, -88, 69, -82, 70, -92, 57, -80, 51, -78, 62, -56, 52, -69, 48, -60, 46, -70, 44, -76, 35, -81, 32, -80, 26, -83, 30, -95, 29, -97, 26, -95, 19, -87, 21, -88, 16, -83, 15, -83, 11, -81, 9, -77, 9, -83, 9, -101, 17, -105, 20, -115, 32, -110, 23, -115, 29, -124, 40, -123, 49, -136, 59, -146, 61, -163, 55, -158, 59, -165, 62, -161, 65],
    [-77, 9, -62, 11, -57, 6, -51, 5, -50, 0, -81, 0, -77, 4, -77, 7],
    [131, 34, 142, 41, 142, 39, 141, 36, 131, 32],
    [96, 6, 106, 0, 100, 0],
    [109, 2, 117, 7, 119, 5, 118, 1, 110, 0],
    [-85, 22, -74, 20, -78, 20],
    [-62, 67, -68, 63, -78, 65, -73, 68, -88, 71, -81, 74, -72, 72],
  ];
  const flat = (lon, lat) => at((90 - lat) / 90 * R, lon - 180).map((v, i) => round(v - [CX, CY][i], 1)).join(' ');
  const outline = (l) => `M${Array.from({ length: l.length / 2 }, (_, i) => flat(l[2 * i], l[2 * i + 1])).join('L')}Z`;
  const lands = svg.add('path', { d: LANDS.map(outline).join(''), style: 'fill:var(--text);fill-opacity:.2;stroke:var(--text);stroke-opacity:.35;stroke-width:1' });
  svg.add('path', { d: `M${CX - R} ${CY}A${R} ${R} 0 0 0 ${CX + R} ${CY}Z`, class: 'plain', style: 'fill:var(--text);fill-opacity:.2' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  const midnight = svg.add('path', { d: `M${CX} ${CY}V${CY + R + 12}`, class: 'bold', style: 'stroke:var(--text);stroke-dasharray:2 5' });
  svg.add('text', { x: CX + 22, y: H - 6 }, 'midnight');
  // Which way it turns.
  svg.add('path', { d: 'M316 246A152 152 0 0 0 331 190m-8 8l8 -8l6 10', class: 'f' });
  const names = [0, 1].map(() => svg.add('text', { class: 'strong middle', style: 'fill:var(--text)' }));
  const bar = svg.add('path', { class: 'c heavy' });
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  const flag = svg.group(), boat = svg.group();
  flag.add('circle', { r: 16, class: 'c halo' });
  flag.add('circle', { r: 11, class: 'c grip' });
  flag.add('path', { d: 'M-5 0H5M-5 0l3 -3M-5 0l3 3M5 0l-3 -3M5 0l-3 3', style: 'stroke:var(--card);stroke-width:1.8' });
  boat.add('circle', { r: 16, class: 'e halo' });
  boat.add('circle', { r: 11, class: 'e grip' });
  boat.add('path', { d: 'M-6.5 2H6.5L4 5.5H-4ZM-1 0.5V-6.5L5 0.5Z', style: 'fill:var(--card);stroke:none' });
  // Three days can come up, each in its own color, so that a day keeps it.
  const colors = ['a', 'd', 'b'], paint = (n) => ({ class: `${colors[((n % 3) + 3) % 3]} plain area`, style: 'fill-opacity:.42' });
  const put = (g, [x, y]) => svg.set(g.root, { transform: `translate(${round(x)} ${round(y)})` });

  function draw() {
    const l = line(), g = grown(), o = old();
    svg.set(after, { d: piece(180, g), ...paint(o + 1) });
    svg.set(before, { d: piece(l, 360 - g), ...paint(o) });
    svg.set(lands, { transform: `translate(${CX} ${CY}) rotate(${-l})` });
    svg.set(bar, { d: `M${CX} ${CY}L${p(at(FLAG, l))}` });
    put(flag, at(FLAG, l));
    put(boat, at(SHIP, l + ship));
    [[l, 360 - g, o], [180, g, o + 1]].forEach(([from, over, n], i) => {
      const [x, y] = at(44, from + over / 2);
      svg.show(names[i], over >= 60);
      svg.set(names[i], { x, y: y + 5 }, day(n).slice(0, 3));
    });
    svg.show(midnight, g > 0);
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:Date line] ${clock(hours + 12)} | [e:Ship] ${day(Math.floor(local() / 24 + 1e-9))}, ${clock(local())}`);
  const angle = (x, y) => Math.atan2(CX - x, CY - y) * 360 / TAU, wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
  stage.handle({
    at: () => at(FLAG, line()), to: (x, y) => { hours = limit(hours + Math.round(wrap(angle(x, y) - line()) / 15), 0, 60); },
    axes: [{ label: 'Turn the Earth, in hours', min: 0, max: 60, step: 1, get: () => hours, set: (v) => { hours = v; }, say: () => `${clock(hours + 12)} at the date line` }],
  });
  stage.handle({
    at: () => at(SHIP, line() + ship), to: (x, y) => { ship = limit(Math.round(wrap(angle(x, y) - line()) / 5) * 5, -55, 65); },
    axes: [{ label: 'The ship, from west to east of the date line', min: -55, max: 65, step: 5, get: () => ship, set: (v) => { ship = v; }, say: (v) => `${say(Math.abs(v))}° ${v < 0 ? 'west' : 'east'} of the line, ${day(Math.floor(local() / 24 + 1e-9))}` }],
  });
  return {
    checks: { one: () => grown() === 0, half: () => grown() === 180, over: () => ship >= 15 },
    solve: { one: () => { hours = 12; stage.update(); }, half: () => { hours = 24; stage.update(); }, over: () => { ship = 40; stage.update(); } },
  };
});
