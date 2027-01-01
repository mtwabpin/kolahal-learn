// The clock inside: a dial of 24 hours, with the night of the body on it. In the dark it falls behind a little each day. A lamp, which
// a finger takes to any hour, moves it later or earlier. Beside the dial each day leaves a line, as in the notes of a sleep laboratory.
visual('biology-inner-clock', (stage) => {
  const W = 360, H = 300, X = 118, Y = 142, R = 92, ROWS = 14, LEFT = 246, WIDE = 108;
  // The hour at which the body is coldest, about 2 hours before it would wake up. The body's night goes from 6 hours before it to 2 after.
  let low = 4, lamp = 18, lit = 0, days = [4], flown = false, since = 0;
  // The dim days in a row, and the hours that the night moved since the first day: in all, and by the lamp.
  let dim = 0, gone = 0, byLamp = 0;

  // ---- The clock ----

  const hour = (h) => ((h % 24) + 24) % 24;
  /** From one hour to another the short way: −12 to 12. */
  const between = (from, to) => hour(to - from + 12) - 12;
  /** How many hours light at this hour moves the clock: before the coldest hour later, after it earlier. */
  function shift(h) {
    const d = between(low, h), k = Math.abs(d) / 3, s = k * Math.exp(1 - k);
    return d < 0 ? 2 * s : -1.5 * s;
  }
  const change = () => 0.2 + (lit ? shift(lamp) : 0);
  function pass(n) {
    for (let i = 0; i < n; i++) { const by = change(); dim = lit ? 0 : dim + 1; gone += by; byLamp += by - 0.2; low = hour(low + by); days.push(low); since++; }
    days = days.slice(-ROWS);
  }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A dial of 24 hours, noon at the top, with day and night around it and the night of the body inside, and a list of days');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const on = (h, r) => { const a = (h - 12) / 24 * TAU - TAU / 4; return [X + r * Math.cos(a), Y + r * Math.sin(a)]; };
  const at = (h, r) => on(h, r).map((v) => v.toFixed(1)).join(' ');
  const band = (from, long, r1, r2) => `M${at(from, r1)}A${r1} ${r1} 0 ${long > 12 ? 1 : 0} 1 ${at(from + long, r1)}L${at(from + long, r2)}A${r2} ${r2} 0 ${long > 12 ? 1 : 0} 0 ${at(from, r2)}Z`;
  svg.add('path', { d: band(6, 15.999, R, R - 20), class: 'b', style: mix(26) });
  svg.add('path', { d: band(22, 8, R, R - 20), class: 'f', style: mix(55) });
  for (let h = 0; h < 24; h++) { const [a, b] = [on(h, R), on(h, R - (h % 6 ? 4 : 8))]; svg.add('path', { d: `M${a.map((v) => v.toFixed(1)).join(' ')}L${b.map((v) => v.toFixed(1)).join(' ')}`, class: 'f' }); }
  const night = svg.add('path', { class: 'a area' }), needle = svg.add('path', { class: 'a bold' }), cold = svg.add('circle', { r: 5, class: 'a dot' });
  for (const h of [0, 6, 12, 18]) { const [x, y] = on(h, R - 31); svg.add('text', { x, y: y + 5, class: 'middle', style: 'fill:var(--text)' }, String(h)); }
  svg.add('text', { x: X, y: Y - 1, class: 'a strong middle' }, 'night of');
  svg.add('text', { x: X, y: Y + 16, class: 'a strong middle' }, 'the body');
  const beam = svg.add('path', { class: 'b plain', style: 'fill-opacity:.35' });
  const rays = svg.add('path', { class: 'b', style: 'stroke-width:2.5' }), ring = svg.add('circle', { r: 14, class: 'b halo' }), bulb = svg.add('circle', { r: 9, class: 'b grip' });
  // The list of days.
  svg.add('text', { x: LEFT, y: 14, style: 'fill:var(--text)' }, 'day after day');
  // Each line goes from 18:00 to 18:00, so that a night is in one piece.
  const X24 = (h) => LEFT + h / 24 * WIDE, TOP = 40, STEP = 17;
  svg.add('rect', { x: X24(4), y: TOP - 4, width: X24(8) - X24(0), height: ROWS * STEP + 4, class: 'f plain', style: mix(22) });
  for (const [h, name] of [[0, '18'], [6, '0'], [12, '6'], [18, '12'], [24, '18']]) svg.add('text', { x: X24(h), y: 32, class: 'middle' }, name);
  const list = svg.group();
  const lampAt = () => on(lamp, R + 18);

  function draw() {
    svg.set(night, { d: band(low - 6, 8, R - 22, 36) });
    svg.set(needle, { d: `M${at(low, R - 22)}L${at(low, 42)}` });
    const [cx, cy] = on(low, R - 22);
    svg.set(cold, { cx, cy });
    const [x, y] = lampAt();
    svg.set(bulb, { cx: x, cy: y, class: lit ? 'b grip' : 'f grip' });
    svg.set(ring, { cx: x, cy: y, class: lit ? 'b halo' : 'f halo' });
    svg.show(rays, lit === 1);
    svg.set(rays, { d: Array.from({ length: 8 }, (_, k) => { const a = k / 8 * TAU; return `M${(x + 18 * Math.cos(a)).toFixed(1)} ${(y + 18 * Math.sin(a)).toFixed(1)}l${(5 * Math.cos(a)).toFixed(1)} ${(5 * Math.sin(a)).toFixed(1)}`; }).join('') });
    svg.show(beam, lit === 1);
    svg.set(beam, { d: `M${at(lamp - 0.8, R)}L${at(lamp + 0.8, R)}L${at(lamp + 0.8, 38)}L${at(lamp - 0.8, 38)}Z` });
    list.clear();
    days.forEach((m, i) => {
      const top = TOP + i * STEP, last = i === days.length - 1, from = hour(m), to = from + 8;
      const bar = (a, b) => { if (b > a) list.add('rect', { x: X24(a), y: top, width: X24(b) - X24(a), height: 10, rx: 3, class: 'a plain', style: `fill:var(--c);fill-opacity:${last ? 1 : 0.55}` }); };
      bar(from, Math.min(24, to));
      bar(0, to - 24);
    });
  }
  stage.drawn(draw);
  const clock = (h) => { const m = Math.round(hour(h) * 60 / 5) * 5 % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const far = () => between(4, low);
  stage.numbers(() => `Body's night: **${clock(low - 6)} to ${clock(low + 2)}** | next day: **${say(Math.abs(change()), 1)} h ${change() < 0 ? 'earlier' : 'later'}**`);
  stage.handle({
    at: lampAt, to: (x, y) => { lamp = hour(Math.round((Math.atan2(y - Y, x - X) + TAU / 4) / TAU * 24 * 2) / 2 + 12); },
    axes: [{ label: 'Hour of the light', min: 0, max: 23.5, step: 0.5, get: () => lamp, set: (v) => { lamp = v; }, say: clock }],
  });
  stage.choice({ label: 'The light', options: ['Dim all day', 'Bright lamp'], get: () => lit, set: (v) => { lit = v; } });
  const fly = () => { low = hour(low + 6); days = [low]; [since, dim, gone, byLamp, flown] = [0, 0, 0, 0, true]; };
  stage.buttons([['1 day', () => pass(1)], ['5 days', () => pass(5)], [() => (flown ? 'Start again' : 'Fly 6 h east'), () => { if (flown) { [low, days, since, flown, dim, gone, byLamp] = [4, [4], 0, false, 0, 0, 0]; } else { [low, lit] = [4, 0]; fly(); } }]]);
  const home = () => { [low, days, since, flown, lit, dim, gone, byLamp] = [4, [4], 0, false, 0, 0, 0, 0]; };
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { dark: () => !flown && !lit && dim >= 10, later: () => !flown && lit === 1 && gone >= 5 && byLamp >= 2, east: () => flown && since > 0 && Math.abs(far()) <= 1 },
    solve: {
      dark: go(() => { home(); pass(10); }), later: go(() => { lit = 1; for (let i = 0; i < 9 && (gone < 5 || byLamp < 2); i++) { lamp = hour(Math.round((low - 3) * 2) / 2); pass(1); } }),
      east: go(() => { home(); fly(); lit = 1; for (let i = 0; i < 9 && far() > 1; i++) { lamp = hour(Math.round((low + 3) * 2) / 2); pass(1); } }),
    },
    film: {
      dark: async (film) => { await film.press('5 days', 0.8); await film.press('5 days', 0.8); },
      later: async (film) => { await film.set(1, 1); await film.set(0, 2); for (let i = 0; i < 2; i++) await film.press('1 day', 0.6); },
      east: async (film) => { await film.press('Fly 6 h east', 0.6); await film.set(1, 1); await film.set(0, 12); await film.press('5 days', 1); },
    },
  };
});
