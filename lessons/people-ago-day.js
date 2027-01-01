// The 300 000 years of our kind as one day. A finger turns the hand around the day, or pulls along its last hour, which is drawn large below.
visual('people-ago-day', (stage) => {
  const W = 360, H = 318, CX = 180, CY = 110, RING = 88, L = 20, R = 340, Y = 252, ALL = 300000;
  const FARMS = 24 - 11500 / ALL * 24, WRITE = 24 - 5200 / ALL * 24, RAIL = 24 - 200 / ALL * 24; // in hours
  let t = 6;
  const at = (h, r = RING) => [CX + r * Math.sin(h / 24 * TAU), CY - r * Math.cos(h / 24 * TAU)], X = (h) => L + (limit(h, 23, 24) - 23) * (R - L);
  const ago = (h = t) => (24 - h) / 24 * ALL, put = (h) => { t = limit(Math.round(h * 120) / 120, 0, 24); }; // in half minutes
  const clock = (h = t) => { const s = Math.round(h * 3600), two = (n) => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}${s % 60 ? `:${two(s % 60)}` : ''}`; };
  const words = (n) => { const r = n >= 10000 ? Math.round(n / 500) * 500 : Math.round(n / 100) * 100; return r >= 10000 ? String(r).replace(/(\d)(?=(\d{3})+$)/g, '$1\u00a0') : String(r); };
  const arc = (a, b, r) => { const [x1, y1] = at(a, r), [x2, y2] = at(b, r); return `M${round(x1, 1)} ${round(y1, 1)}A${r} ${r} 0 ${b - a > 12 ? 1 : 0} 1 ${round(x2, 1)} ${round(y2, 1)}`; };

  const svg = stage.svg(W, H, 'A day as a ring from midnight to midnight, and its last hour as a long strip below');
  const [wx, wy] = at(23, RING + 7);
  svg.add('path', { d: `M${round(wx)} ${round(wy)}C40 ${round(wy)} ${L} 90 ${L} ${Y - 8}M${CX} ${CY - RING - 7}C${CX + 150} ${CY - RING - 7} ${R} 90 ${R} ${Y - 8}`, class: 'f dashed' });
  svg.add('path', { d: arc(0.01, FARMS, RING), class: 'd', style: 'stroke-width:12;stroke-linecap:butt;stroke-opacity:.55' });
  svg.add('path', { d: arc(FARMS, 23.99, RING), class: 'b', style: 'stroke-width:12;stroke-linecap:butt' });
  for (const h of [6, 12, 18]) { const [x, y] = at(h, RING - 22); svg.add('text', { x: x + (h === 6 ? 6 : h === 18 ? -6 : 0), y: y + (h === 12 ? 3 : 5), class: h === 6 ? 'end' : h === 18 ? '' : 'middle' }, `${h}:00`); }
  svg.add('path', { d: `M${L} ${Y}H${X(FARMS)}`, class: 'd', style: 'stroke-width:14;stroke-linecap:butt;stroke-opacity:.55' });
  svg.add('path', { d: `M${X(FARMS)} ${Y}H${R}`, class: 'b', style: 'stroke-width:14;stroke-linecap:butt;stroke-opacity:.8' });
  for (const [h, name, c] of [[FARMS, 'first farms', ''], [WRITE, 'first writing', 'middle'], [RAIL, 'railways', 'end']]) {
    svg.add('path', { d: `M${X(h)} ${Y - 7}V${Y + 20}`, style: 'stroke:var(--text);stroke-width:2' });
    svg.add('text', { x: X(h) + (c === 'end' ? 4 : c ? 0 : -4), y: Y + 36, class: c, style: 'fill:var(--text)' }, name);
  }
  svg.add('text', { x: L - 8, y: H - 6 }, '23:00'); svg.add('text', { x: R + 8, y: H - 6, class: 'end' }, '24:00');
  svg.add('text', { x: CX, y: H - 6, class: 'middle' }, 'the last hour');
  const time = svg.add('text', { x: CX, y: CY - 10, class: 'middle strong', style: 'font-size:26px' }), many = svg.add('text', { x: CX, y: CY + 14, class: 'e middle strong' }), tail = svg.add('text', { x: CX, y: CY + 31, class: 'middle' });
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 9, class: 'e grip' }); return g; });

  function draw() {
    const [x, y] = at(t);
    svg.set(grips[0].root, { transform: `translate(${round(x)} ${round(y)})` });
    svg.set(grips[1].root, { transform: `translate(${round(X(t))} ${Y})` });
    svg.set(time, {}, clock());
    svg.set(many, {}, t >= 24 ? 'today' : words(ago())); svg.set(tail, {}, t >= 24 ? '' : 'years ago');
  }
  stage.drawn(draw);
  stage.numbers(() => '1 hour = 12\u00a0500 years | 1 minute ≈ 208 years');
  const axis = (label, min, get) => [{ label, min, max: 24, step: 1 / 120, get, set: put, say: () => `${clock()}, ${words(ago())} years ago` }];
  stage.handle({
    at: () => at(t),
    to: (x, y) => { let h = Math.atan2(x - CX, CY - y) / TAU * 24; if (h < 0) h += 24; put(Math.abs(h - t) > 12 ? (t > 12 ? 24 : 0) : h); }, // not past midnight
    axes: axis('Time of the day', 0, () => t),
  });
  stage.handle({ at: () => [X(t), Y], to: (x) => put(23 + (x - L) / (R - L)), way: 'sideways', axes: axis('Time in the last hour', 23, () => Math.max(t, 23)) });
  const near = (h, minutes) => () => !stage.held && Math.abs(t - h) <= minutes / 60, go = (h) => () => { put(h); stage.update(); };
  return {
    checks: { noon: near(12, 12), farms: near(FARMS, 1.3), write: near(WRITE, 1.3), rail: near(RAIL, 0.6) },
    solve: { noon: go(12), farms: go(FARMS), write: go(WRITE), rail: go(RAIL) },
    film: {
      noon: async (film) => { await film.set(0, 12); }, farms: async (film) => { await film.set(1, 23.08); },
      write: async (film) => { await film.set(1, WRITE); }, rail: async (film) => { await film.set(1, RAIL); },
    },
  };
});
