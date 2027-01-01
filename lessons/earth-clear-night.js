// A meadow through a night. Grass sends heat to the sky and gets little back from a clear one, so it gets colder than the air above it. The finger moves the Moon through the night and pulls clouds over.
// The numbers come from the budget of heat at the grass, in steps of 5 minutes: rays up, rays down from air and clouds, heat from the air and from the ground, and the heat that forming dew gives off.
visual('earth-clear-night', (stage) => {
  const W = 360, H = 330, GROUND = 196, SIGMA = 5.67e-8, HUMID = 0.66;
  let hour = 19, cover = 0, evening = 14; // the hour (after midnight 24 and more), how much of the sky is cloud, the air at 18 o'clock in °C
  const vapor = (t) => 6.112 * Math.exp(17.67 * t / (t + 243.5)), dewPoint = (e) => { const l = Math.log(e / 6.112); return 243.5 * l / (17.67 - l); };
  let known = '', night = null;
  /** The whole night: for each 5 minutes [hour, air at 2 m, grass, dew point, water on the grass in g for each m²], and whether it fell as frost. */
  function course() {
    const key = `${cover} ${evening}`;
    if (key === known) return night;
    known = key;
    night = [];
    const soil = evening + 1;
    let air = evening, grass = evening, e = HUMID * vapor(evening), water = 0, frost = 0;
    for (let k = 0; k <= 144; k++) {
      const dew = dewPoint(e);
      night.push([18 + k / 12, air, grass, dew, water, frost]);
      const clear = 0.53 + 0.065 * Math.sqrt(e), sky = clear + (1 - clear) * 0.88 * cover, last = 65 * (1 - 0.8 * cover) * Math.max(0, 1 - k / 20), down = sky * SIGMA * (air + 273.15) ** 4 + last; // the rays that come down (Brunt's rule), and the last daylight
      // The grass has hardly any store of heat, so it is always at the temperature at which the budget is even.
      let t = grass;
      for (let n = 0; n < 6; n++) {
        const wet = Math.max(0, e - vapor(t)), f = down + 7 * (air - t) + 5 * (soil - t) + 7 * 1.5 * wet - SIGMA * (t + 273.15) ** 4;
        t += f / (7 + 5 + 4 * SIGMA * (t + 273.15) ** 3 + 5);
      }
      grass = t;
      const gain = Math.max(0, e - vapor(grass)) * 7 * 1.5 / 2.5e6 * 300 * 1000; // g for each m² in 5 minutes
      water += gain;
      if (grass < 0) frost += gain;
      e -= gain / 1000 * 461.5 * (air + 273.15) / 100 / 100; // out of the lowest 100 m of air
      air += 7 * (grass - air) * 300 / (1.25 * 1005 * 100);
    }
    return night;
  }
  const at = () => course()[Math.round((hour - 18) * 12)];
  const clock = (h) => `${Math.floor(h % 24)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

  const svg = stage.svg(W, H, 'A meadow at night with a thermometer above the grass and one in it. Below, both temperatures through the night');
  const clip = svg.add('clipPath', { id: 'night-sky' });
  clip.append(svg.add('rect', { width: W, height: 212, rx: 8 }));
  const sky = svg.group({ 'clip-path': 'url(#night-sky)' });
  sky.add('rect', { width: W, height: 212, style: 'fill:#16203a;stroke:none' });
  for (const [x, y] of [[24, 30], [66, 66], [112, 22], [148, 84], [196, 40], [236, 74], [282, 24], [318, 62], [344, 96], [90, 104], [262, 112], [20, 92]]) sky.add('circle', { cx: x, cy: y, r: 1.4, style: 'fill:#e8ecff;stroke:none' });
  sky.add('path', { d: `M0 212V${GROUND - 4}Q90 ${GROUND - 10} 180 ${GROUND - 3}T360 ${GROUND - 5}V212Z`, style: 'fill:#24452f;stroke:none' });
  const blades = sky.add('path', { style: 'stroke:#4f9a5e;stroke-width:2.4;stroke-linecap:round' }), rime = sky.add('path', { style: 'stroke:#f4f8ff;stroke-width:3;stroke-linecap:round' }), drops = sky.add('path', { style: 'fill:#9fd4ff;stroke:none' });
  const rays = Array.from({ length: 5 }, () => sky.arrow('c bold')), back = Array.from({ length: 5 }, () => sky.arrow('c bold'));
  const moon = sky.add('circle', { r: 11, style: 'fill:#f2dfae;stroke:none' }), halo = sky.add('circle', { r: 16, style: 'stroke:#f2dfae;stroke-opacity:.6;stroke-width:1.5' });
  const bank = sky.add('path', { style: 'fill:#8b93a8;stroke:#c8cede;stroke-width:1.5;stroke-linejoin:round' }), bankGrip = [sky.add('circle', { r: 15, style: 'stroke:#fff;stroke-opacity:.6;stroke-width:1.5' }), sky.add('circle', { r: 8, style: 'fill:#fff;stroke:#16203a;stroke-width:3' })];
  const PAPER = 'stroke:none;fill:#fff';
  /** A thermometer: where its bulb is, and the way its name stands. */
  const meter = (x, y, color) => {
    sky.add('path', { d: `M${x} ${y}v-46`, style: 'stroke:#fff;stroke-width:9;stroke-linecap:round' });
    const stem = sky.add('path', { style: `stroke:${color};stroke-width:4;stroke-linecap:round` });
    sky.add('circle', { cx: x, cy: y, r: 7, style: `fill:${color};stroke:#fff;stroke-width:2` });
    return (t) => svg.set(stem, { d: `M${x} ${y}v${round(-6 - limit(t + 10, 0, 30) / 30 * 38, 1)}` });
  };
  sky.add('path', { d: `M262 ${GROUND}v-44`, style: 'stroke:#b08a5a;stroke-width:4' });
  const inAir = meter(262, GROUND - 46, '#e0524d'), inGrass = meter(96, GROUND - 4, '#3fa35a');
  const says = [[274, GROUND - 62], [108, GROUND - 32]].map(([x, y]) => sky.add('text', { x, y, class: 'strong', style: PAPER }));
  [[274, GROUND - 45, 'air, 2 m'], [108, GROUND - 15, 'grass']].forEach(([x, y, t]) => sky.add('text', { x, y, style: PAPER }, t));

  const L = 34, R = 350, T = 226, B = 306, X = (h) => L + (h - 18) / 12 * (R - L), Y = (t) => B - (t + 6) / 24 * (B - T);
  for (const t of [0, 10]) { svg.add('path', { d: `M${L} ${Y(t)}H${R}`, class: t ? 'grid' : 'axis' }); svg.add('text', { x: L - 5, y: Y(t) + 4, class: 'end', style: 'fill:var(--text)' }, say(t)); }
  for (const h of [18, 21, 24, 27, 30]) svg.add('text', { x: limit(X(h), L + 10, R - 12), y: B + 18, class: 'middle', style: 'fill:var(--text)' }, `${h % 24}:00`);
  const curves = ['c bold', 'd bold', 'a dashed'].map((c) => svg.add('path', { class: c })), stem = svg.add('path', { class: 'f' }), dots = ['c', 'd'].map((c) => svg.add('circle', { r: 5, class: `${c} grip` }));
  const names = [['air', 'c'], ['dew point', 'a'], ['grass', 'd']].map(([t, c]) => svg.add('text', { x: R, class: `${c} end`, style: 'paint-order:stroke;stroke:var(--card);stroke-width:4;stroke-linejoin:round' }, t));

  const moonAt = () => [30 + (hour - 18) / 12 * 300, 48 - Math.sin((hour - 18) / 12 * Math.PI) * 30], edge = () => 336 - cover * 312;
  function draw() {
    const now = at(), [, air, grass, , water, frost] = now, all = course(), [mx, my] = moonAt();
    for (const e of [moon, halo]) svg.set(e, { cx: mx, cy: my });
    const x = edge();
    let d = `M${W + 20} 118H${x + 12}q-16 -2 -12 -16q2 -12 16 -12`;
    for (let px = x + 16; px < W + 20; px += 34) d += 'q4 -16 18 -14q12 0 16 14';
    svg.set(bank, { d: `${d}Z` });
    for (const e of bankGrip) svg.set(e, { cx: x + 4, cy: 107 });
    rays.forEach((a, k) => {
      const px = [30, 66, 166, 202, 238][k], covered = px > x;
      a.to(px, GROUND - 14, px, covered ? 128 : 112, 9);
      if (covered) back[k].to(px + 12, 126, px + 12, GROUND - 18, 9); else back[k].show(false);
    });
    let g = '', r = '', w = '';
    for (let k = 0; k < 60; k++) {
      const px = 3 + k * 6.1, tall = 9 + (k * 7) % 6, lean = (k * 5) % 7 - 3, tx = px + lean, ty = GROUND + 8 - tall;
      g += `M${round(px, 1)} ${GROUND + 9}L${round(tx, 1)} ${ty}`;
      if (frost > 2) r += `M${round(px + lean * 0.4, 1)} ${GROUND + 5 - tall * 0.3}L${round(tx, 1)} ${ty}`;
      else if (water > 2 && k % 2) { const s = limit(1 + water / 60, 1, 3); w += `M${round(tx - s, 1)} ${ty}a${round(s, 1)} ${round(s, 1)} 0 1 0 ${round(2 * s, 1)} 0a${round(s, 1)} ${round(s, 1)} 0 1 0 ${round(-2 * s, 1)} 0Z`; }
    }
    svg.set(blades, { d: g });
    svg.set(rime, { d: r });
    svg.set(drops, { d: w });
    inAir(air);
    inGrass(grass);
    svg.set(says[0], {}, `${say(air, 0)} °C`);
    svg.set(says[1], {}, `${say(grass, Math.abs(grass) < 1 ? 1 : 0)} °C`);
    [1, 2, 3].forEach((i, k) => svg.set(curves[k], { d: all.filter((_, n) => n % 4 === 0).map((v, n) => `${n ? 'L' : 'M'}${round(X(v[0]), 1)} ${round(Y(v[i]), 1)}`).join('') }));
    svg.set(stem, { d: `M${X(hour)} ${T - 4}V${B}` });
    svg.set(dots[0], { cx: X(hour), cy: Y(air) });
    svg.set(dots[1], { cx: X(hour), cy: Y(grass) });
    const q = all[88];
    // The names stand over and under the lines, and never on each other.
    const places = [[names[0], Y(q[1]) - 7], [names[1], Y(q[3]) + 4], [names[2], Y(q[2]) + 16]].sort((a, b) => a[1] - b[1]);
    for (let k = 1; k < 3; k++) places[k][1] = Math.max(places[k][1], places[k - 1][1] + 14);
    for (let k = 2; k >= 0; k--) places[k][1] = Math.min(places[k][1], k < 2 ? places[k + 1][1] - 14 : B - 4);
    for (const [e, y] of places) svg.set(e, { y });
  }
  stage.drawn(draw);
  const state = () => { const [, , , , water, frost] = at(); return frost > 2 ? 'frost on the grass' : water > 2 ? 'dew on the grass' : 'the grass is dry'; };
  stage.numbers(() => `${clock(hour)} | sky ${cover < 0.05 ? 'clear' : cover > 0.95 ? 'covered' : `${Math.round(cover * 100)}% cloud`} | **${state()}**`);
  const setHour = (h) => { hour = snap(limit(h, 18, 30), 0.5); }, setCover = (c) => { cover = snap(limit(c, 0, 1), 0.05); };
  stage.handle({
    at: moonAt, way: 'sideways', to: (x) => setHour(18 + (x - 30) / 300 * 12),
    axes: [{ label: 'The time of the night', min: 18, max: 30, step: 0.5, get: () => hour, set: setHour, say: (h) => `${clock(h)}, ${state()}` }],
  });
  stage.handle({
    at: () => [edge() + 4, 107], way: 'sideways', to: (x) => setCover((336 - x + 4) / 312),
    axes: [{ label: 'How much of the sky is cloud', min: 0, max: 1, step: 0.05, get: () => cover, set: setCover, say: (c) => `${Math.round(c * 100)} percent` }],
  });
  stage.slider({ label: 'The air in the evening', color: 'c', min: 6, max: 18, step: 1, get: () => evening, set: (v) => { evening = v; }, say: (v) => `${v} °C` });
  const solve = (h, c, e) => () => { [hour, cover, evening] = [h, c, e]; stage.update(); };
  return {
    checks: { dew: () => !stage.held && state() === 'dew on the grass', dry: () => !stage.held && cover >= 0.6 && hour >= 29 && state() === 'the grass is dry', frost: () => !stage.held && at()[5] > 2 && at()[1] >= 1 },
    solve: { dew: solve(24, 0, 14), dry: solve(30, 1, 14), frost: solve(30, 0, 10) },
  };
});
