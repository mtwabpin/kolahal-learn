// A wall into the sea and the beach on both sides of it, seen from above. Sand comes along the shore from the left all the time. What the wall holds back is missing on the
// other side. The shore follows the equation that coast engineers use first (one-line model): it grows where more sand comes than goes.
visual('earth-coast-groin', (stage) => {
  const W = 360, H = 290, M = 5, UP = 1.3, SHORE = 150, WALL = 170; // M meters along, and UP units for each meter of beach: across the beach it is drawn 6.5 times as large
  const DRIFT = 50000, ANGLE = 0.06, DEEP = 8, SPREAD = DRIFT / ANGLE / DEEP; // m³ a year, rad, m, m² a year
  const DX = 50, CELLS = 260, AT = 130, DT = 0.01, LAST = 20, BACK = 45, HOUSES = [[212, BACK], [262, BACK], [314, BACK]], HOTEL = 92;
  let long = 0, years = 0, brought = 0;

  // ---- The numbers ----
  /** How much of the sand still gets past the end of the wall: none until the beach has filled four fifths of it, all when it is full. */
  const passes = (beach) => (long ? limit((beach / long - 0.8) / 0.2, 0, 1) : 1);
  let key = '', last;
  /** The shore after each year: how far it has moved into the sea, in m, for each DX meters. Cell AT is the first one behind the wall. */
  function shores() {
    if (key === `${long} ${brought}`) return last;
    key = `${long} ${brought}`;
    const y = new Float64Array(CELLS), flow = new Float64Array(CELLS + 1).fill(DRIFT);
    last = [Float64Array.from(y)];
    for (let n = 1; n <= LAST / DT; n++) {
      for (let i = 1; i < CELLS; i++) flow[i] = DRIFT - SPREAD * DEEP * (y[i] - y[i - 1]) / DX;
      if (long) flow[AT] = DRIFT * passes(y[AT - 1]);
      for (let i = 0; i < CELLS; i++) y[i] += (flow[i] - flow[i + 1]) * DT / DX / DEEP;
      // What trucks or a pipe bring is laid on the first 300 m behind the wall.
      for (let i = AT; i < AT + 6; i++) y[i] += brought * 1000 * DT / 6 / DX / DEEP;
      if (n % Math.round(1 / DT) === 0) last.push(Float64Array.from(y));
    }
    return last;
  }
  const beach = (x, list = shores()[years]) => { const u = (x - WALL) * M / DX + AT - 0.5, left = x < WALL, i = limit(Math.floor(u), left ? 0 : AT, left ? AT - 2 : CELLS - 2); return list[i] + (list[i + 1] - list[i]) * (u - i); };
  const grown = () => beach(HOTEL), gone = () => -Math.min(...HOUSES.map(([x]) => beach(x)));
  const lost = () => HOUSES.filter(([x, back]) => beach(x) < -back).length;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A beach from above with the sea below it, a wall that can be built into the sea, a hotel on its left and three houses on its right');
  const clip = svg.add('clipPath', { id: 'earth-groin-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-groin-clip)' });
  map.add('rect', { width: W, height: H, style: 'fill:color-mix(in srgb, var(--info) 30%, var(--card));stroke:none' });
  const sand = map.add('path', { style: 'fill:color-mix(in srgb, var(--warn) 36%, var(--card));stroke:var(--warn);stroke-width:2' });
  const won = map.add('path', { class: 'd area plain', style: 'fill-opacity:.45' }), eaten = map.add('path', { class: 'c area plain', style: 'fill-opacity:.4' });
  const grass = map.add('path', { style: 'fill:color-mix(in srgb, var(--good) 30%, var(--card));stroke:none' });
  map.add('path', { d: `M0 ${SHORE}H${W}`, class: 'dashed', style: 'stroke:var(--text);stroke-width:1.5' });
  const roof = (x, y, w, h, c) => { const g = svg.group(); g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 2, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1.5' }); g.add('path', { d: `M${x - w / 2} ${y}H${x + w / 2}`, style: 'stroke:var(--card);stroke-width:1.5' }); return g; };
  roof(HOTEL, SHORE - 66, 52, 24, 'f');
  svg.add('text', { x: HOTEL, y: SHORE - 86, class: 'middle' }, 'hotel');
  const homes = HOUSES.map(([x, back]) => ({ x, back, e: roof(x, SHORE - back * UP - 9, 20, 18, 'f'), cross: svg.add('path', { d: `M${x - 9} ${SHORE - back * UP - 18}l18 18m0 -18l-18 18`, class: 'c heavy' }) }));
  svg.add('text', { x: HOUSES[1][0], y: SHORE - 86, class: 'middle' }, 'the neighbors');
  const plus = svg.add('text', { class: 'd strong middle', x: HOTEL }), minus = svg.add('text', { class: 'c strong middle', x: HOUSES[1][0] });
  const wall = svg.add('path', { style: 'stroke:var(--text);stroke-width:7' }), flows = Array.from({ length: 2 }, () => svg.arrow('b bold'));
  svg.add('text', { x: 14, y: 250, class: 'b' }, 'sand on its way');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const hold = () => [WALL, SHORE + 12 + long * UP];
  const line = (from, to, y = (x) => SHORE + beach(x) * UP) => { let d = ''; for (let x = from; x <= to; x += 5) d += `${x === from ? 'M' : 'L'}${x} ${y(x).toFixed(1)}`; return d; };
  function draw() {
    const shore = `${line(0, WALL)}${line(WALL, W).replace('M', 'L')}`, list = shores()[years];
    svg.set(sand, { d: `${shore}L${W + 5} -5L-5 -5L-5 ${SHORE + beach(0) * UP}Z` });
    const field = (x0, x1, up) => `${line(x0, x1, (x) => SHORE + (up ? Math.max(0, beach(x)) : Math.min(0, beach(x))) * UP)}L${x1} ${SHORE}L${x0} ${SHORE}Z`;
    svg.set(won, { d: field(0, WALL, true) + field(WALL, W, true) });
    svg.set(eaten, { d: field(WALL, W, false) });
    svg.set(grass, { d: `${line(0, W, (x) => Math.min(SHORE - BACK * UP + 8, SHORE + beach(x) * UP - 3))}L${W} 0L0 0Z` });
    for (const h of homes) { const fallen = beach(h.x) < -h.back; svg.show(h.cross, fallen); svg.set(h.e.root, { style: fallen ? 'opacity:.35' : 'opacity:1' }); }
    const g = grown(), b = gone();
    svg.set(plus, { y: SHORE + (g > 18 ? 18 : Math.max(0, g) * UP + 20) }, Math.round(g) > 0 ? `+${Math.round(g)} m` : '');
    svg.set(minus, { y: SHORE + 20 }, Math.round(b) > 0 ? `−${Math.round(b)} m` : '');
    svg.set(wall, { d: `M${WALL} ${SHORE - 26}V${SHORE + Math.max(long * UP, 0)}` });
    svg.show(wall, long > 0);
    const past = passes(list[AT - 1]);
    flows[0].to(14, 262, 120, 262);
    if (past > 0.02) flows[1].to(206, 262, 206 + 106 * past, 262); else flows[1].show(false);
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 4} ${y - 19}l4 -5l4 5M${x - 4} ${y + 19}l4 5l4 -5` });
  }
  stage.drawn(draw);
  stage.numbers(() => `wall: **${long} m** | past its end: **${Math.round(passes(shores()[years][AT - 1]) * 100)}%** of the sand | houses lost: **${lost()}**`);
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { long = limit(snap((y - SHORE - 12) / UP, 5), 0, 90); },
    axes: [{ label: 'Length of the wall', min: 0, max: 90, step: 5, get: () => long, set: (v) => { long = v; }, say: (v) => (v ? `${v} m` : 'no wall') }],
  });
  stage.slider({ label: 'Years', min: 0, max: LAST, get: () => years, set: (v) => { years = v; } });
  stage.slider({ label: 'Sand brought each year', color: 'b', min: 0, max: 60, step: 5, get: () => brought, set: (v) => { brought = v; }, say: (v) => (v ? `${v} 000 m³` : 'none') });
  const put = (l, y, b) => () => { long = l; years = y; brought = b; stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { wide: still(() => Math.round(grown()) >= 20), lost: still(() => lost() >= 1 && long > 0), help: still(() => long >= 60 && years >= 15 && Math.round(gone()) <= 20) },
    solve: { wide: put(80, 4, 0), lost: put(80, 11, 0), help: put(80, 15, 45) },
  };
});
