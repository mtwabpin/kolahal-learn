// When a cloud forms: the finger lifts a portion of air. It cools as it rises, and less water can stay in it as vapor. The column
// on the right shows how much can, and how much is there. Where the two meet, drops form.
visual('physics-cloud-lift', (stage) => {
  const W = 360, H = 292, LAND = 262, UP = 0.095, X = 128, MOST = 2000;
  let high = 100, warm = 20, dew = 10; // m, and °C: of the air on the ground, and its dew point, which is never above it

  // ---- The numbers ----
  /** The most vapor there can be at a temperature, as its pressure in hPa (the Magnus formula). */
  const full = (t) => 6.112 * Math.exp(17.62 * t / (243.12 + t));
  /** Where the cloud begins: rising air cools by 1 °C each 100 m. */
  const base = () => Math.max(0, (warm - dew) * 100);
  const cloudy = () => high >= base();
  /** The temperature of the air at its height. Drops that form give off heat, so it cools more slowly in the cloud. */
  const now = () => (cloudy() ? Math.min(warm, dew) - 0.6 * (high - base()) / 100 : warm - high / 100);
  const share = () => Math.min(1, full(dew) / full(now()));

  const svg = stage.svg(W, H, 'A portion of air over the ground that can be lifted, and a column that shows how much of its water can be vapor');
  const y = (m) => LAND - 36 - m * UP;
  svg.add('rect', { x: 0, y: LAND, width: W, height: H - LAND, rx: 6, class: 'd area plain' });
  svg.add('path', { d: `M0 ${LAND}H${W}`, class: 'd bold' });
  for (let m = 0; m <= MOST; m += 500) {
    svg.add('path', { d: `M54 ${y(m)}h8`, class: 'axis' });
    svg.add('text', { x: 48, y: y(m) + 5, class: 'end' }, m ? `${m} m` : '0');
  }
  svg.add('path', { d: `M58 ${y(MOST)}V${y(0)}`, class: 'axis' });
  const mark = svg.add('path', { class: 'f dashed' }), says = svg.add('text', { x: 222, class: 'end' }, 'cloud');
  // The cloud around the air, and the air itself with its water in it.
  const puffs = [[-26, 4, 17], [-14, -16, 18], [10, -20, 20], [28, -3, 18], [14, 14, 18], [-12, 15, 17]].map(([dx, dy, r]) => ({ dx, dy, e: svg.add('circle', { r, style: 'fill:var(--muted);fill-opacity:.45;stroke:none' }) }));
  const air = svg.add('circle', { style: 'fill:var(--card);fill-opacity:.7;stroke:var(--text);stroke-width:1.5' });
  const COUNT = 26, water = Array.from({ length: COUNT }, (_, i) => { const r = Math.sqrt((i + 0.5) / COUNT), a = i * 2.39996; return { dx: r * Math.cos(a), dy: r * Math.sin(a), e: svg.add('circle', { class: 'a solid plain' }) }; });
  const halo = svg.add('circle', { cx: X, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: X, r: 8, class: 'e grip' });

  // The column: how much vapor there can be, and how much water there is.
  const C = 262, WIDE = 54, TALL = 5.2, FOOT = LAND - 24, top = (v) => FOOT - v * TALL;
  const vapor = svg.add('rect', { x: C, width: WIDE, class: 'a area plain', style: 'fill-opacity:.55' });
  const spilled = svg.add('path', { class: 'a', style: 'stroke-width:5;stroke-dasharray:0.1 9' });
  const room = svg.add('path', { class: 'c bold' });
  const most = svg.add('text', { x: C + WIDE / 2, class: 'c middle' }, 'the most there can be');
  svg.add('text', { x: C + WIDE / 2, y: LAND - 7, class: 'a middle' }, 'vapor in the air');

  function draw() {
    const v = y(high), wet = cloudy(), r = 28 + 6 * high / MOST, can = full(now()), all = full(dew);
    svg.set(air, { cx: X, cy: v, r });
    for (const e of [halo, grip]) svg.set(e, { cy: v });
    for (const p of puffs) { svg.show(p.e, wet); svg.set(p.e, { cx: X + p.dx * 1.1, cy: v + p.dy * 1.1 }); }
    // In the cloud some of the water is in drops. They are drawn larger.
    const drops = wet ? Math.max(4, Math.round(COUNT * (1 - Math.min(1, can / all)))) : 0;
    water.forEach((w, i) => {
      const drop = (i * 7) % COUNT < drops;
      svg.set(w.e, { cx: X + w.dx * (r - 6), cy: v + w.dy * (r - 6), r: drop ? 3.6 : 1.5 });
    });
    svg.set(mark, { d: wet ? `M62 ${y(base())}H224` : '' });
    svg.show(says, wet);
    svg.set(says, { y: y(base()) - 5 }, base() ? 'cloud' : 'fog');
    svg.set(vapor, { y: top(Math.min(can, all)), height: FOOT - top(Math.min(can, all)) });
    svg.set(room, { d: `M${C - 5} ${FOOT}V${top(can)}H${C + WIDE + 5}V${FOOT}` });
    svg.set(spilled, { d: all > can + 1.6 ? [14, 27, 40].map((dx) => `M${C + dx} ${top(all)}V${top(can) - 5}`).join('') : '' });
    svg.set(most, { y: top(Math.max(can, all)) - 9 });
  }
  stage.drawn(draw);
  const about = (v, digits) => is(v, digits).replace(/^= /, '');
  stage.numbers(() => `${high ? `**${high} m** high` : '**On the ground**'} | air ${about(now(), 1)} °C | humidity ${about(share() * 100, 0)}%`);
  const lift = (m) => { high = limit(snap(m, 50), 0, MOST); };
  stage.handle({
    at: () => [X, y(high)], to: (px, py) => lift((y(0) - py) / UP), way: 'upright',
    axes: [{ label: 'How high the air is', min: 0, max: MOST, step: 50, get: () => high, set: lift, say: (v) => `${v} m, ${say(now(), 1)} °C${cloudy() ? ', cloud' : ''}` }],
  });
  stage.slider({ label: 'Air on the ground', color: 'c', min: 5, max: 26, get: () => warm, set: (v) => { warm = v; dew = Math.min(dew, warm); }, say: (v) => `${v} °C` });
  stage.slider({ label: 'Its dew point', color: 'a', min: 5, max: 20, get: () => dew, set: (v) => { dew = Math.min(v, warm); }, say: (v) => `${v} °C` });
  const set = (h, w, d) => () => { [high, warm, dew] = [h, w, d]; stage.update(); };
  return {
    checks: { first: () => cloudy() && base() > 0, lower: () => cloudy() && base() === 500, fog: () => base() === 0 && high <= 50 },
    solve: { first: set(1000, 20, 10), lower: set(600, 20, 15), fog: set(0, 15, 15) },
  };
});
