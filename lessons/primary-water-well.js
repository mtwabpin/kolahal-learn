// Water in the ground: a hill of sand over clay, cut open. A finger digs a well down to the wet sand. With less rain the water lies deeper, and with
// much rain it comes out by itself at the foot of the hill.
visual('primary-water-well', (stage) => {
  // M: units for a meter. TOP: the ground at the well, STREAM: the water of the stream in the valley, CLAY: where the clay begins.
  const M = 14, TOP = 74, STREAM = TOP + 8.5 * M, WELL = 84, END = 322, CLAY = TOP + 11 * M + 6, LOW = 300;
  let rain = 2, dig = 1;
  const surface = (x) => (x < 122 ? TOP : x < 298 ? TOP + (x - 122) / 176 * (STREAM - TOP - 4) : x < 308 ? STREAM - 4 : x < 340 ? STREAM + 10 : STREAM - 4);
  /** How deep the water lies at the well, in meters. */
  const deep = () => 8 - rain;
  /** The top of the wet sand: a bow from under the hill to the stream, as water flows through sand that is the same everywhere. */
  const table = (x) => STREAM - (STREAM - TOP - deep() * M) * Math.sqrt(limit((END - x) / (END - WELL), 0, 1.2));
  const water = () => Math.max(0, dig - deep());
  /** Where the wet sand comes to the surface of the slope, if it does well above the stream. */
  function spring() { for (let x = 130; x < 262; x++) if (table(x) <= surface(x)) return x; return null; }

  const svg = stage.svg(360, LOW, 'A hill cut open: sand over clay, a well in the hill, and a stream in the valley');
  const xs = [0, 122, 298, 308, 309, 339, 340, 360], line = (f, list) => list.map((x) => `L${x} ${round(f(x), 1)}`).join('');
  const sky = svg.group(), cut = svg.add('clipPath', { id: 'sand' });
  cut.append(svg.add('path', { d: `M0 ${CLAY}${line(surface, xs)}V${CLAY}Z` }));
  const sand = svg.group({ 'clip-path': 'url(#sand)' });
  sand.add('rect', { x: 0, y: 40, width: 360, height: 260, class: 'b area plain', style: 'fill-opacity:.14' });
  const wet = sand.add('path', { class: 'a solid plain', style: 'fill-opacity:.8' });
  // The grains, with room for water between them.
  const grains = [];
  for (let y = TOP + 2, k = 0; y < CLAY + 6; y += 10.5, k++) for (let x = (k % 2) * 6; x < 366; x += 12) grains.push(`M${round(x + Math.sin(k * 7 + x) * 1.4 - 4.3, 1)} ${round(y + Math.cos(k * 5 + x * 3) * 1.2, 1)}a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0`);
  sand.add('path', { d: grains.join(''), style: 'fill:color-mix(in srgb, var(--warn) 62%, var(--card));stroke:none' });
  svg.add('path', { d: `M0 ${CLAY}H360V${LOW - 2}H0Z`, style: 'fill:color-mix(in srgb, var(--muted) 70%, var(--card));stroke:none' });
  svg.add('text', { x: 180, y: CLAY + 31, class: 'on middle', style: 'font-size:15px' }, 'clay: hardly any water gets through');
  svg.add('path', { d: `M0 ${surface(0)}${line(surface, xs)}`, class: 'd heavy' });
  const stream = svg.add('path', { d: `M308 ${STREAM}H340V${STREAM + 10}H308Z`, class: 'a solid plain' });
  svg.add('text', { x: 356, y: STREAM - 14, class: 'end strong a' }, 'stream');
  // The well: its walls, its water, and a little roof.
  const hole = svg.add('rect', { x: WELL - 17, y: TOP - 2, width: 34, style: 'fill:var(--card);stroke:none' }), inIt = svg.add('rect', { x: WELL - 17, width: 34, class: 'a solid plain' });
  const walls = svg.add('path', { class: 'bold', style: 'stroke:var(--text);stroke-width:3' });
  svg.add('path', { d: `M${WELL - 20} ${TOP}v-26M${WELL + 20} ${TOP}v-26M${WELL - 28} ${TOP - 24}L${WELL} ${TOP - 42}L${WELL + 28} ${TOP - 24}Z`, class: 'e bold' });
  const scale = svg.group();
  scale.add('rect', { x: 10, y: TOP - 8, width: 50, height: 10 * M + 18, rx: 6, style: 'fill:var(--card);fill-opacity:.88;stroke:none' });
  for (let m = 0; m <= 10; m += 2) { scale.add('path', { d: `M50 ${TOP + m * M}h8`, style: 'stroke:var(--text);stroke-width:2' }); scale.add('text', { x: 45, y: TOP + m * M + 5, class: 'end', style: 'fill:var(--text)' }, m ? `${m} m` : '0'); }
  const out = svg.add('path', { class: 'a', style: 'stroke-width:6' }), tells = svg.add('text', { class: 'strong a' }, 'spring');
  const halo = svg.add('circle', { cx: WELL, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: WELL, r: 8, class: 'e grip' });
  function draw() {
    sky.clear();
    for (const [x, y, r] of [[214, 30, 13], [232, 22, 17], [252, 29, 14]]) sky.add('circle', { cx: x, cy: y, r, class: 'f solid plain', style: 'fill-opacity:.6' });
    for (let i = 0; i < rain * 4; i++) { const x = 168 + (i * 0.618 + 0.3) % 1 * 160, y = 48 + (i * 0.7549) % 1 * 28; sky.add('path', { d: `M${x} ${y}l-3 9`, class: 'a bold' }); }
    svg.set(wet, { d: `M0 ${CLAY}${line(table, Array.from({ length: 41 }, (_, i) => i * 9))}V${CLAY}Z` });
    svg.show(stream, true);
    const end = TOP + dig * M;
    svg.set(hole, { height: end - TOP + 2 });
    svg.set(inIt, { y: end - water() * M, height: water() * M });
    svg.set(walls, { d: `M${WELL - 17} ${TOP}V${end}H${WELL + 17}V${TOP}` });
    const x = spring();
    svg.show(out, x);
    svg.show(tells, x);
    if (x) {
      svg.set(out, { d: `M${x} ${round(surface(x) - 2, 1)}L298 ${surface(298) - 2}L309 ${STREAM}` });
      svg.set(tells, { x: x + 6, y: surface(x) - 12 });
    }
    for (const e of [halo, grip]) svg.set(e, { cy: end });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [WELL, TOP + dig * M], way: 'upright', to: (x, y) => { dig = limit(Math.round((y - TOP) / M), 1, 10); },
    axes: [{ label: 'Depth of the well', min: 1, max: 10, step: 1, get: () => dig, set: (v) => { dig = v; }, say: (v) => `${v} m` }],
  });
  stage.numbers(() => `Well: **${dig} m** deep | Water in it: **${water()} m**`);
  stage.slider({ label: 'Rain this year', color: 'a', min: 0, max: 6, step: 1, get: () => rain, set: (v) => { rain = v; }, say: (v) => ['very little', 'little', 'some', 'some', 'much', 'much', 'very much'][v] });
  const go = (r, d) => () => { [rain, dig] = [r, d]; stage.update(); };
  return {
    checks: { water: () => !stage.held && water() > 0, little: () => !stage.held && rain === 0 && water() > 0, much: () => !stage.held && rain === 6 },
    solve: { water: go(2, 8), little: go(0, 9), much: go(6, 9) },
    film: { little: async (film) => { await film.set(1, 0); await film.wait(0.5); await film.set(0, 10); await film.wait(0.5); } },
  };
});
