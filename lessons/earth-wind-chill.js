// Skin in the cold, much enlarged, with the layer of warm air on it. The finger pulls the wind, which makes the layer thinner, and the temperature of the air.
// The layer comes from the rule for the heat that air takes from the front of a round head (Osczevski and Bluestein 2005), "feels like" from the formula of the weather services for wind chill.
visual('earth-wind-chill', (stage) => {
  const W = 360, H = 318, SKIN = 78, LOW = 194, ZOOM = 62, CALM = 5; // ZOOM: units for 1 mm of the layer
  let wind = 5, air = 0; // km/h at a weather station, °C
  const feels = (t, v) => 13.12 + 0.6215 * t - 11.37 * v ** 0.16 + 0.3965 * t * v ** 0.16;
  /** The speed of the air at the face in m/s: two thirds of the station's wind, and the walking. */
  const face = (v) => v / 3.6 * 2 / 3 + 1.34;
  /** How thick a layer of still air would hold back as much heat, in mm: k / h, with h from the flow around a cylinder of 18 cm. */
  const layer = (v) => 0.0243 / (0.0243 / 0.18 * 1.14 * Math.sqrt(face(v) * 0.18 / 1.35e-5) * 0.71 ** 0.4 * (1 - (50 / 90) ** 3)) * 1000;
  const times = () => layer(CALM) / layer(wind);

  const svg = stage.svg(W, H, 'Skin with a layer of warm air on it, and wind blowing past. Below, the temperature of the air and how cold it feels');
  const clip = svg.add('clipPath', { id: 'chill-skin' });
  clip.append(svg.add('rect', { width: W, height: LOW, rx: 8 }));
  const top = svg.group({ 'clip-path': 'url(#chill-skin)' });
  top.add('rect', { width: W, height: LOW, class: 'a area plain', style: 'fill-opacity:.22' });
  const warm = Array.from({ length: 10 }, () => top.add('path', { class: 'c area plain', style: 'fill-opacity:.1' }));
  const streaks = top.add('path', { style: 'stroke:var(--text);stroke-opacity:.5;stroke-width:1.6;stroke-linecap:round' });
  top.add('path', { d: `M0 0H${SKIN}V${LOW}H0Z`, style: 'fill:#d99a7c;stroke:none' });
  for (const y of [30, 84, 138, 192]) top.add('path', { d: `M0 ${y}q20 -14 40 0t38 -4`, style: 'stroke:#b8413c;stroke-width:4;stroke-linecap:round;stroke-opacity:.75' });
  top.add('path', { d: `M${SKIN} 0V${LOW}`, style: 'stroke:#8a4b35;stroke-width:3' });
  top.add('text', { x: 38, y: 62, class: 'middle strong', style: 'fill:#3b1710;stroke:none' }, 'skin');
  const edge = top.add('path', { class: 'c', style: 'stroke-dasharray:4 4;stroke-width:1.5' });
  const heats = [0, 1, 2].map(() => top.arrow('c bold'));
  const TAG = 'fill:var(--text);paint-order:stroke;stroke:var(--card);stroke-width:4;stroke-linejoin:round';
  const thick = top.add('text', { y: 20, style: TAG }), kind = top.add('text', { y: 37, style: TAG }, 'of warm air');
  const AX = 316, AY = LOW - 20, UP = (v) => AY - 20 - (v - 5) * 1.75, blow = top.arrow('a heavy'), halo = top.add('circle', { cx: AX, r: 15, class: 'a halo' }), grip = top.add('circle', { cx: AX, r: 8, class: 'a grip' });
  const speed = top.add('text', { x: AX - 20, class: 'end strong', style: TAG });

  const X = (t) => 24 + (t + 40) / 52 * 316, Y1 = 236, Y2 = 282;
  for (const t of [-40, -30, -20, -10, 0, 10]) { svg.add('path', { d: `M${X(t)} ${Y1 - 8}V${Y2 + 10}`, class: t ? 'grid' : 'axis' }); svg.add('text', { x: X(t), y: H - 4, class: 'middle', style: 'fill:var(--text)' }, `${say(t)}`); }
  const rows = [[Y1, 'f'], [Y2, 'a']].map(([y, c]) => { svg.add('path', { d: `M14 ${y}H${W - 8}`, style: 'stroke:var(--line);stroke-width:12;stroke-linecap:round' }); return svg.add('path', { class: c, style: 'stroke-width:8;stroke-linecap:round' }); });
  const gap = svg.add('path', { class: 'a', style: 'stroke-dasharray:3 4' });
  const airHalo = svg.add('circle', { cy: Y1, r: 15, class: 'f halo' }), airGrip = svg.add('circle', { cy: Y1, r: 9, class: 'f grip' }), felt = svg.add('circle', { cy: Y2, r: 8, class: 'a grip' });
  const notes = [222, 267].map((y) => svg.add('text', { x: 14, y, style: TAG }));

  let run = 0;
  function draw() {
    const mm = layer(wind), wide = mm * ZOOM, f = feels(air, wind), x = SKIN + wide, y = UP(wind);
    warm.forEach((e, k) => svg.set(e, { d: `M${SKIN} 0h${wide * (k + 1) / 10}V${LOW}h${-wide * (k + 1) / 10}Z` }));
    svg.set(edge, { d: `M${x} 0V${LOW}` });
    const go = limit((face(wind) / face(70)) * 70 * (33 - air) / 60 + 14, 14, 130);
    heats.forEach((a, k) => a.to(SKIN + 4, 50 + k * 50 + 14, SKIN + 4 + go * 1.15, 50 + k * 50 + 14, 11));
    let d = '';
    const long = 8 + wind * 0.7;
    for (let k = 0; k < 15; k++) { const px = x + 10 + k * 17, py = ((k * 73 + 30 - run * (0.3 + wind / 24)) % (LOW + 60) + LOW + 60) % (LOW + 60) - 30; if (px < W - 4) d += `M${round(px, 1)} ${round(py, 1)}v${round(-long, 1)}`; }
    svg.set(streaks, { d });
    svg.set(thick, { x: x + 7 }, `${say(mm, 1)} mm`);
    svg.set(kind, { x: x + 7 });
    blow.to(AX, AY, AX, y, 14);
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    svg.set(speed, { y: y + 5 }, `${wind} km/h`);
    svg.set(rows[0], { d: `M14 ${Y1}H${X(air)}` });
    svg.set(rows[1], { d: `M14 ${Y2}H${X(f)}` });
    svg.set(gap, { d: `M${X(air)} ${Y1}L${X(f)} ${Y2}` });
    for (const e of [airHalo, airGrip]) svg.set(e, { cx: X(air) });
    svg.set(felt, { cx: X(f) });
    svg.set(notes[0], {}, `Air: ${say(air)} °C`);
    svg.set(notes[1], {}, `Feels like: ${say(f, 0)} °C`);
  }
  stage.drawn(draw);
  stage.motion((s) => { run = (run + s * 60) % 26600; draw(); });
  stage.numbers(() => `Wind ${wind} km/h | heat leaves the skin **${times() < 1.05 ? 'as in calm air' : `${say(times(), 1)} times`}**${times() < 1.05 ? '' : ' as fast as in calm air'}`);
  const setWind = (v) => { wind = Math.round(limit(v, 5, 70) / 5) * 5; }, setAir = (v) => { air = Math.round(limit(v, -20, 10)); };
  stage.handle({
    at: () => [AX, UP(wind)], way: 'upright', to: (x, y) => setWind((AY - 20 - y) / 1.75 + 5),
    axes: [{ label: 'The wind', min: 5, max: 70, step: 5, get: () => wind, set: setWind, say: (v) => `${v} kilometers an hour, feels like ${say(feels(air, v), 0)} degrees` }],
  });
  stage.handle({
    at: () => [X(air), Y1], way: 'sideways', to: (x) => setAir((x - 24) / 316 * 52 - 40),
    axes: [{ label: 'The temperature of the air', min: -20, max: 10, step: 1, get: () => air, set: setAir, say: (v) => `${say(v)} degrees, feels like ${say(feels(v, wind), 0)}` }],
  });
  const solve = (v, t) => () => { [wind, air] = [v, t]; stage.update(); };
  return {
    checks: { five: () => !stage.held && air === 0 && feels(air, wind) <= -5, twenty: () => !stage.held && air === -10 && Math.round(feels(air, wind)) <= -20, above: () => !stage.held && air >= 2 && Math.round(feels(air, wind)) <= -3 },
    solve: { five: solve(20, 0), twenty: solve(40, -10), above: solve(40, 2) },
  };
});
