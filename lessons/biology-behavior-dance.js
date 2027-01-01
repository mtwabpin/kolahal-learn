// The dance of the honey bee. A finger carries a flower around the hive, and on the comb a bee dances where it is: the angle from straight up is the angle from
// the sun, and the length of the run with the wagging body says how far. Another bee's dance can be read: then the finger puts the flower where it points.
visual('biology-behavior-dance', (stage) => {
  const W = 360, H = 306, HX = 112, HY = 168, KM = 30, CX = 292, CY = 168;
  let bearing = 250, far = 1.5, hour = 9, reading = 0, guess = [330, 1], shifted = 0, phase = 0.12;
  const OTHER = { bearing: 75, far: 2.5 }; // the flower that the other bee has found
  const turn = (a) => ((a % 360) + 540) % 360 - 180;

  // ---- The rule ----

  /** Where the sun stands, in degrees from north through east. Simplified: 15° an hour, in the south at noon. */
  const sun = (h) => 180 + (h - 12) * 15;
  /** The angle on the comb, from straight up: to the right (+) as the flower is to the right of the sun. */
  const angle = (way, h) => turn(way - sun(h));
  const seconds = (km) => km; // about a second of wagging for each kilometer
  const danced = () => (reading ? OTHER : { bearing, far });

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Left a field from above with a hive, a flower and the sun. Right a comb on which a bee dances');
  const ink = 'fill:var(--text)';
  svg.add('text', { x: HX, y: 14, class: 'middle', style: ink }, 'The field, from above');
  svg.add('text', { x: CX, y: 14, class: 'middle', style: ink }, 'The comb');
  svg.add('circle', { cx: HX, cy: HY, r: 3.35 * KM, class: 'd plain', style: 'fill:var(--c);fill-opacity:.13' });
  for (const km of [1, 2, 3]) { svg.add('circle', { cx: HX, cy: HY, r: km * KM, class: 'f dashed' }); }
  const place = (way, r) => [HX + r * Math.sin(way / 360 * TAU), HY - r * Math.cos(way / 360 * TAU)];
  const wedge = svg.add('path', { class: 'a area plain' }), toSun = svg.add('path', { class: 'b bold dashed' }), toFlower = svg.add('path', { class: 'a bold' });
  const scale = [1, 2, 3].map((km) => svg.add('text', { class: 'middle' }, `${km} km`));
  // The hive, as a box with a roof.
  svg.add('path', { d: `M${HX - 9} ${HY - 5}h18v14h-18ZM${HX - 12} ${HY - 5}L${HX} ${HY - 13}L${HX + 12} ${HY - 5}Z`, style: 'fill:#c98f3e;stroke:#5a3d14' });
  svg.add('path', { d: `M${HX - 4} ${HY + 6}h8`, style: 'stroke:#3a2608;stroke-width:2.5' });
  const sunAt = svg.group();
  sunAt.add('circle', { r: 9, class: 'b solid' });
  sunAt.add('path', { d: Array.from({ length: 8 }, (_, k) => { const [c, s] = [Math.cos(k / 8 * TAU), Math.sin(k / 8 * TAU)]; return `M${(12 * c).toFixed(1)} ${(12 * s).toFixed(1)}L${(16 * c).toFixed(1)} ${(16 * s).toFixed(1)}`; }).join(''), class: 'b bold' });
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), flower = svg.group();
  for (let k = 0; k < 6; k++) flower.add('ellipse', { cx: 0, cy: -6.5, rx: 3.8, ry: 5, transform: `rotate(${k * 60})`, style: 'fill:#e68ab4;stroke:#8d3a63;stroke-width:1' });
  flower.add('circle', { r: 3.6, style: 'fill:#f2c94c;stroke:#8a6a10;stroke-width:1' });
  // The comb: cells with six sides, and the way of the dance as a figure of eight.
  const clip = svg.add('clipPath', { id: 'behavior-comb' });
  const box = { x: CX - 62, y: 26, width: 124, height: 274, rx: 12 };
  clip.append(svg.add('rect', box));
  svg.add('rect', { ...box, class: 'b plain', style: 'fill:var(--c);fill-opacity:.15' });
  let cells = '';
  for (let r = 0; r < 24; r++) for (let c = 0; c < 10; c++) { const [x, y] = [CX - 66 + c * 14 + (r % 2) * 7, 28 + r * 12]; cells += `M${x} ${y - 8}l7 4v8l-7 4`; }
  svg.add('path', { d: cells, class: 'b', style: 'stroke-opacity:.28;stroke-width:1', 'clip-path': 'url(#behavior-comb)' });
  const up = svg.add('path', { class: 'b bold dashed' }), fan = svg.add('path', { class: 'a area plain' }), loops = svg.add('path', { class: 'f', style: 'stroke:var(--text);stroke-opacity:.55' }), run = svg.add('path', { class: 'a heavy' });
  svg.add('text', { x: CX, y: 45, class: 'b strong middle' }, 'up = sun');
  const word = svg.add('text', { x: CX, y: 288, class: 'a strong middle' });
  const bee = svg.group();
  for (const s of [-1, 1]) bee.add('ellipse', { cx: s * 7, cy: 2, rx: 3.4, ry: 8, transform: `rotate(${s * -28} ${s * 7} 2)`, style: 'fill:#fff;fill-opacity:.8;stroke:#555;stroke-width:.8' });
  bee.add('ellipse', { cx: 0, cy: 6, rx: 5, ry: 9, style: 'fill:#e3a32c;stroke:#3a2608;stroke-width:1' });
  bee.add('path', { d: 'M-4.700 3.500h9.400M-5 7.500h10M-4 11.500h8', style: 'stroke:#3a2608;stroke-width:2' });
  bee.add('circle', { cy: -5, r: 5, style: 'fill:#8b6420;stroke:#3a2608;stroke-width:1' });
  bee.add('circle', { cy: -12, r: 3.6, style: 'fill:#3a2608;stroke:none' });

  /** The bee's way for one round of two halves, with the run up the middle: where it is at a part (0 to 1) of the round, along the run and beside it, and whether it wags. */
  const long = () => 26 + 27 * Math.min(3, danced().far);
  function way(part, l) {
    const half = part < 0.5 ? 1 : -1, p = (part * 2) % 1;
    if (p < 0.5) return { a: -l / 2 + l * p * 2, b: 0, face: 0, wag: true };
    const t = (p - 0.5) * TAU;
    return { a: l / 2 * Math.cos(t), b: half * 30 * Math.sin(t), face: half * (90 + (p - 0.5) * 360), wag: false };
  }

  function draw() {
    const now = danced(), a = angle(now.bearing, hour), l = long(), rad = a / 360 * TAU, [s, c] = [Math.sin(rad), Math.cos(rad)], on = (along, side) => [CX + along * s + side * c, CY - along * c + side * s];
    const [fx, fy] = reading ? place(guess[0], guess[1] * KM) : place(bearing, far * KM), [sx, sy] = place(sun(hour), 3.35 * KM + 2), txt = (p) => p.map((v) => v.toFixed(1)).join(' ');
    svg.set(sunAt.root, { transform: `translate(${sx.toFixed(1)} ${sy.toFixed(1)})` });
    svg.set(toSun, { d: `M${HX} ${HY}L${txt(place(sun(hour), 3.35 * KM - 16))}` });
    svg.set(toFlower, { d: `M${HX} ${HY}L${fx.toFixed(1)} ${fy.toFixed(1)}`, class: reading ? 'e bold dashed' : 'a bold' });
    svg.set(flower.root, { transform: `translate(${fx.toFixed(1)} ${fy.toFixed(1)})` });
    svg.set(halo, { cx: fx, cy: fy });
    const own = angle(reading ? guess[0] : bearing, hour), rr = 21, edge = (w) => txt(place(w, rr));
    svg.set(wedge, { class: reading ? 'e area plain' : 'a area plain', d: `M${HX} ${HY}L${edge(sun(hour))}A${rr} ${rr} 0 0 ${own > 0 ? 1 : 0} ${edge(sun(hour) + own)}Z` });
    // The numbers of the rings stand opposite the middle between sun and flower, where nothing else is.
    const free = sun(hour) + own / 2 + 180;
    scale.forEach((t, i) => { const [x, y] = place(free, (i + 1) * KM); svg.set(t, { x, y: y + 4 }); });
    svg.set(up, { d: `M${CX} ${CY}V${62}` });
    const ry = 26;
    svg.set(fan, { d: `M${CX} ${CY}L${CX} ${CY - ry}A${ry} ${ry} 0 0 ${a > 0 ? 1 : 0} ${(CX + ry * s).toFixed(1)} ${(CY - ry * c).toFixed(1)}Z` });
    let d = '';
    for (const half of [0, 0.5]) for (let k = 0; k <= 16; k++) { const w = way(half + 0.25 + k / 16 * 0.2499, l); d += `${k ? 'L' : 'M'}${txt(on(w.a, w.b))}`; }
    svg.set(loops, { d });
    // The run is drawn as a wave: there the body wags.
    let wave = `M${txt(on(-l / 2, 0))}`;
    for (let k = 1; k <= 48; k++) wave += `L${txt(on(-l / 2 + l * k / 48, Math.sin(k / 48 * l / 9 * TAU) * 3))}`;
    svg.set(run, { d: wave });
    const w = way(phase, l), [bx, by] = on(w.a, w.b + (w.wag ? Math.sin(phase * 300) * 2 : 0));
    svg.set(bee.root, { transform: `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(a + w.face + (w.wag ? Math.sin(phase * 300) * 14 : 0)).toFixed(1)})` });
    svg.set(word, {}, `wags ${seconds(now.far).toFixed(1)} s`);
  }
  stage.drawn(draw);
  const side = (a) => { const v = Math.round(Math.abs(a)); return v === 0 || v === 180 ? `${v}°` : `${v}° ${a < 0 ? 'left' : 'right'}`; };
  const clock = (h) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
  stage.numbers(() => (reading ? `The bee dances **${side(angle(OTHER.bearing, hour))}** of up | your flower: **${side(angle(guess[0], hour))}** of the sun, **${guess[1].toFixed(1)} km**`
    : `Flower **${side(angle(bearing, hour))}** of the sun, **${far.toFixed(1)} km** | dance **${side(angle(bearing, hour))}** of up`));
  const put = (way_, km) => { const b = ((Math.round(way_ / 5) * 5) % 360 + 360) % 360, k = limit(Math.round(km * 10) / 10, 0.5, 3); if (reading) guess = [b, k]; else { if (b !== bearing || k !== far) shifted = 0; [bearing, far] = [b, k]; } };
  const held = () => (reading ? guess : [bearing, far]);
  stage.handle({
    at: () => place(held()[0], held()[1] * KM), to: (x, y) => put(Math.atan2(x - HX, HY - y) / TAU * 360, Math.hypot(x - HX, y - HY) / KM),
    axes: [{ label: 'Direction of the flower, from north', min: 0, max: 355, step: 5, get: () => held()[0], set: (v) => put(v, held()[1]), say: (v) => `${v}°` },
      { label: 'Distance of the flower', min: 0.5, max: 3, step: 0.1, get: () => held()[1], set: (v) => put(held()[0], v), say: (v) => `${v} km` }],
  });
  stage.slider({ label: 'Time of day', color: 'b', min: 7, max: 17, step: 0.5, get: () => hour, set: (v) => { shifted += v - hour; hour = v; }, say: clock });
  stage.choice({ label: 'Who dances', options: ['A dance for your flower', 'Read a dance'], get: () => reading, set: (i) => { reading = i; } });
  stage.motion((s) => { phase = (phase + s / (4 + 1.2 * danced().far)) % 1; draw(); });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: {
      up: () => !stage.held && !reading && Math.abs(angle(bearing, hour)) <= 5,
      hours: () => !reading && Math.abs(shifted) >= 3,
      read: () => !stage.held && reading === 1 && Math.abs(turn(guess[0] - OTHER.bearing)) <= 10 && Math.abs(guess[1] - OTHER.far) <= 0.3,
    },
    solve: {
      up: go(() => { reading = 0; put(Math.round(sun(hour) / 5) * 5, 2); }),
      hours: go(() => { reading = 0; const to = hour <= 12 ? hour + 4 : hour - 4; shifted += to - hour; hour = to; }),
      read: go(() => { reading = 1; guess = [OTHER.bearing, OTHER.far]; }),
    },
  };
});
