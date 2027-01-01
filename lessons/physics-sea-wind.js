// The wind at the sea: the finger pulls the day along. The land warms and cools much faster than the sea, and the air between them
// goes round one way by day and the other way at night.
visual('physics-sea-wind', (stage) => {
  const W = 360, H = 262, LAND = 212, SHORE = 180;
  let hour = 10;

  // ---- The numbers ----
  const wave = (peak) => Math.cos((hour - peak) / 24 * TAU);
  const land = () => 21 + 6 * wave(15), sea = () => 19 + 0.5 * wave(17);
  /** More than 0: the land is warmer, and the wind comes from the sea. In m/s, a usual size for it. */
  const wind = () => (land() - sea()) * 0.7;
  const calm = () => Math.abs(wind()) < 0.35;
  const sun = () => Math.sin((hour - 6) / 12 * Math.PI); // over the horizon from 6 to 18

  const svg = stage.svg(W, H, 'A coast: the sea on the left, land on the right, and the air over them that goes round');
  svg.add('rect', { x: 0, y: 0, width: W, height: LAND, rx: 10, class: 'a area plain', style: 'fill-opacity:.14' });
  const night = svg.add('rect', { x: 0, y: 0, width: W, height: LAND, rx: 10 });
  const way = svg.add('path', { class: 'f dashed' });
  svg.add('rect', { x: 0, y: LAND, width: SHORE, height: H - LAND, class: 'a area plain', style: 'fill-opacity:.55' });
  const ground = svg.add('path', { d: `M${SHORE} ${H}V${LAND}L204 ${LAND - 5}H${W}V${H}Z` });
  svg.add('path', { d: `M${SHORE} ${LAND}L204 ${LAND - 5}H${W}`, class: 'b heavy' });
  svg.add('path', { d: 'M310 206v-20h30v20M304 188l21 -16l21 16', class: 'f bold' });
  const words = [[90, 'a'], [272, 'b']].map(([x, c]) => svg.add('text', { x, y: 242, class: `${c} middle strong` }));

  // The air: dots on a rectangle, and an arrow on each side of it.
  const L = 50, RIGHT = 284, TOP = 126, LOW = 190, WX = RIGHT - L, WY = LOW - TOP, ROUND = 2 * (WX + WY), DOTS = 30;
  function place(s) { // from the lower left: along the ground to the land, up, back to the sea, down
    s = (s % ROUND + ROUND) % ROUND;
    if (s < WX) return [L + s, LOW];
    if (s < WX + WY) return [RIGHT, LOW - (s - WX)];
    if (s < 2 * WX + WY) return [RIGHT - (s - WX - WY), TOP];
    return [L, TOP + (s - 2 * WX - WY)];
  }
  const dots = Array.from({ length: DOTS }, () => svg.add('circle', { r: 2.2, style: 'fill:var(--text);fill-opacity:.6;stroke:none' }));
  const arrows = ['e heavy', 'c bold', 'e bold', 'a bold'].map((c) => svg.arrow(c));
  // A flag on the beach shows the wind on the ground.
  svg.add('path', { d: `M${SHORE + 6} ${LAND - 2}V148`, style: 'stroke:var(--text);stroke-width:2.5' });
  const flag = svg.add('path', { class: 'e solid' });
  const halo = svg.add('circle', { r: 17, class: 'b halo' }), ball = svg.add('circle', { r: 10 }), clock = svg.add('text', { class: 'middle strong' });
  let phase = 0;

  const at = (h) => [26 + h / 24 * 308, 66 - 40 * Math.cos((h - 12) / 24 * TAU)];
  svg.set(way, { d: Array.from({ length: 33 }, (_, i) => `${i ? 'L' : 'M'}${at(i * 0.75).map((v) => v.toFixed(1)).join(' ')}`).join('') });
  const time = () => `${Math.floor(hour)}:${hour % 1 ? '30' : '00'}`;
  function air() { dots.forEach((e, i) => { const [cx, cy] = place(phase + i * ROUND / DOTS); svg.set(e, { cx, cy }); }); }
  function draw() {
    const v = wind(), to = Math.sign(v), long = calm() ? 0 : 24 + 9 * Math.abs(v), up = calm() ? 0 : 16 + 4 * Math.abs(v), mx = (L + RIGHT) / 2, my = (TOP + LOW) / 2;
    svg.set(night, { style: `fill:#16213d;fill-opacity:${limit(0.3 - sun() * 0.9, 0, 0.45)};stroke:none` });
    svg.set(ground, { class: 'b area plain', style: `fill-opacity:${0.25 + (land() - 15) * 0.03}` });
    svg.set(words[0], {}, `sea ${say(sea(), 0)} °C`);
    svg.set(words[1], {}, `land ${say(land(), 0)} °C`);
    arrows[0].to(mx - 56 - to * long / 2, LOW, mx - 56 + to * long / 2, LOW, 14);
    arrows[1].to(RIGHT, my + to * up / 2, RIGHT, my - to * up / 2);
    arrows[2].to(mx + to * long / 2, TOP, mx - to * long / 2, TOP);
    arrows[3].to(L, my - to * up / 2, L, my + to * up / 2);
    // The color says warm or cool: what rises is the warm air.
    for (const [k, c] of [[1, to > 0 ? 'c' : 'a'], [3, to > 0 ? 'a' : 'c']]) { svg.set(arrows[k].line, { class: `${c} bold` }); svg.set(arrows[k].head, { class: `${c} bold solid` }); }
    const fx = SHORE + 6, out = limit(v / 2.5, -1, 1);
    svg.set(flag, { d: `M${fx} 149L${fx + 30 * out} ${157 + 14 * (1 - Math.abs(out))}L${fx} 165Z` });
    const [x, y] = at(hour), day = sun() > -0.01;
    svg.set(halo, { cx: x, cy: y });
    svg.set(ball, { cx: x, cy: y, class: day ? 'b solid' : 'b bold', style: day ? null : 'fill:var(--card)' });
    svg.set(clock, { x: limit(x, 24, W - 24), y: y > 46 ? y - 24 : y + 34 }, time());
    air();
  }
  stage.drawn(draw);
  stage.numbers(() => `**${time()}** | ${calm() ? 'hardly any wind' : `wind from the ${wind() > 0 ? 'sea' : 'land'}, ≈ ${say(Math.abs(wind()), 0)} m/s`}`);
  const put = (h) => { hour = limit(snap(h, 0.5), 0, 23.5); };
  stage.handle({
    at: () => at(hour), to: (x) => put((x - 26) / 308 * 24),
    axes: [{ label: 'The time of day', min: 0, max: 23.5, step: 0.5, get: () => hour, set: put, say: () => time() }],
  });
  stage.motion((s) => { phase += wind() * s * 9; air(); });
  const set = (h) => () => { hour = h; stage.update(); };
  return {
    checks: { strong: () => wind() >= 4.9, still: calm, night: () => wind() <= -1.9 },
    solve: { strong: set(15), still: set(22), night: set(3) },
  };
});
