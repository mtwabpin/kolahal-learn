// The shortest day and the earliest sunset: sunrise, the Sun's highest point and sunset from November to January, each at the same scale. A finger pulls the day.
visual('earth-time-sunset', (stage) => {
  const W = 360, H = 312, TOP = 46, DAY = 2.72, DAYS = 92, WIDE = 108, SPAN = 70, RAD = TAU / 360, LEFT = [10, 126, 242]; // SPAN: minutes in each part
  const PLACES = [20, 40, 50], MONTHS = [['November', 30], ['December', 31], ['January', 31]];
  let day = 14, place = 1, even = false; // day: 0 is 1 November

  /** How many minutes the Sun is ahead of the clock, and how far north of the equator it stands. d: days from 1 January 2000, noon. The low-precision formula of the Astronomical Almanac. */
  function sun(d) {
    const mean = 280.46 + 0.9856474 * d, g = (357.528 + 0.9856003 * d) * RAD, l = (mean + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, tilt = 23.439 * RAD;
    const right = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l)) / RAD;
    return { ahead: ((((mean - right) % 360) + 540) % 360 - 180) * 4, north: Math.asin(Math.sin(tilt) * Math.sin(l)) };
  }
  /** Minutes after midnight for each of the days. The place lies in the middle of its time zone. The Sun's upper edge counts, and the air lifts it: together 0.833 degrees. */
  function table(lat, same) {
    return Array.from({ length: DAYS }, (_, k) => {
      const { ahead, north } = sun(9801 + k), high = same ? 720 : 720 - ahead; // 9801: 1 November 2026
      const half = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(north)) / (Math.cos(lat * RAD) * Math.cos(north))) / RAD * 4;
      return [high - half, high, high + half];
    });
  }
  const made = new Map(), all = () => { const key = `${place}${even}`; if (!made.has(key)) made.set(key, table(PLACES[place], even)); return made.get(key); };
  const clock = (m) => { const r = Math.round(m); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; };
  const date = (k) => { let n = k; for (const [m, l] of MONTHS) { if (n < l) return `${n + 1} ${m}`; n -= l; } return ''; };
  const best = (f) => all().reduce((b, t, k) => (f(t) < f(all()[b]) ? k : b), 0);
  const Y = (k) => TOP + k * DAY;
  /** The time at the left edge of each part, the same with and without the drift, so that one sees what changes. */
  const starts = () => { const real = table(PLACES[place], false), flat = table(PLACES[place], true); return [0, 1, 2].map((i) => { const v = [...real, ...flat].map((t) => t[i]); return i === 1 ? 720 - SPAN / 2 : (Math.min(...v) + Math.max(...v)) / 2 - SPAN / 2; }); };

  const svg = stage.svg(W, H, 'Three parts with the times of sunrise, of the highest Sun and of sunset for each day from November to January');
  const words = ['Sunrise', 'Sun highest', 'Sunset'].map((t, i) => { svg.add('text', { x: LEFT[i] + WIDE / 2, y: 14, class: `${i === 1 ? '' : 'b '}middle` }, t); return svg.add('text', { x: LEFT[i] + WIDE / 2, y: 34, class: 'strong middle' }); });
  const parts = LEFT.map((x) => {
    svg.add('rect', { x, y: TOP, width: WIDE, height: DAYS * DAY, rx: 8, class: 'plain', style: 'fill:var(--text);fill-opacity:.2' });
    return svg.add('path', { class: 'b area plain', style: 'fill-opacity:.5' });
  });
  svg.add('path', { d: [30, 61].map((k) => LEFT.map((x) => `M${x} ${Y(k)}h${WIDE}`).join('')).join(''), style: 'stroke:var(--card);stroke-width:2' });
  svg.add('path', { d: `M${LEFT[1] + WIDE / 2} ${TOP}V${Y(DAYS)}`, class: 'f dashed' });
  [['Nov', 30], ['Dec', 61], ['Jan', 92]].forEach(([m, k]) => svg.add('text', { x: LEFT[1] + 6, y: Y(k) - 7 }, m));
  svg.add('text', { x: LEFT[1] + WIDE / 2 + 5, y: TOP + 15 }, '12:00');
  const curves = ['b bold', 'bold', 'b bold'].map((c, i) => svg.add('path', { class: c, style: i === 1 ? 'stroke:var(--text)' : null }));
  const line = svg.add('path', { class: 'e bold' }), dots = LEFT.map(() => svg.add('circle', { r: 5, class: 'dot' }));
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });

  function draw() {
    const t = all(), from = starts(), x = (i, m) => LEFT[i] + limit((m - from[i]) / SPAN * WIDE, 0, WIDE);
    [0, 1, 2].forEach((i) => {
      const list = t.filter((_, k) => k % 3 === 0 || k === DAYS - 1), at = (row, k) => `${round(x(i, row[i]), 1)} ${round(Y(Math.min(k * 3, DAYS)), 1)}`, curve = `M${list.map(at).join('L')}`;
      svg.set(curves[i], { d: curve });
      svg.set(parts[i], { d: i === 1 ? '' : `${curve}H${i ? LEFT[i] : LEFT[i] + WIDE}V${TOP}Z` });
      if (i === 1) svg.set(parts[i], { d: `M${LEFT[1]} ${TOP}h${WIDE}V${Y(DAYS)}h${-WIDE}Z` });
      svg.set(dots[i], { cx: x(i, t[day][i]), cy: Y(day) });
      svg.set(words[i], {}, clock(t[day][i]));
    });
    svg.set(line, { d: `M${LEFT[0]} ${Y(day)}H${LEFT[2] + WIDE - 8}` });
    for (const c of [halo, grip]) svg.set(c, { cx: LEFT[2] + WIDE - 8, cy: Y(day) });
  }
  stage.drawn(draw);
  const long = () => { const [a, , b] = all()[day], m = Math.round(b - a); return `${Math.floor(m / 60)} h ${m % 60} min`; };
  stage.numbers(() => `[e:${date(day)}] | [b:Daylight] ${long()}`);
  stage.handle({
    at: () => [LEFT[2] + WIDE - 8, Y(day)], to: (x, y) => { day = limit(Math.round((y - TOP) / DAY), 0, DAYS - 1); }, way: 'upright',
    axes: [{ label: 'The day, from 1 November to 31 January', min: 0, max: DAYS - 1, step: 1, get: () => day, set: (v) => { day = v; }, say: (v) => `${date(v)}, sunset ${clock(all()[v][2])}` }],
  });
  stage.choice({ label: 'How far north', options: PLACES.map((l) => `${l}° N`), get: () => place, set: (i) => { place = i; } });
  stage.choice({ label: 'When the Sun is highest', options: ['As it is', 'Always at 12:00'], get: () => (even ? 1 : 0), set: (i) => { even = i === 1; } });
  const near = (f) => Math.abs(day - best(f)) <= 3, LONG = (t) => t[2] - t[0], SET = (t) => t[2], RISE = (t) => -t[0];
  const go = (f, e) => () => { [place, even] = [1, e]; day = best(f); stage.update(); };
  return {
    checks: { short: () => place === 1 && !even && near(LONG), sunset: () => place === 1 && !even && near(SET), sunrise: () => place === 1 && !even && near(RISE), even: () => place === 1 && even && near(SET) },
    solve: { short: go(LONG, false), sunset: go(SET, false), sunrise: go(RISE, false), even: go(SET, true) },
  };
});
