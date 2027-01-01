// Map and compass: a compass with a clear plate is laid on the map, its dial is turned to the map's north, and then, without the map, the person turns until the needle
// fits the dial. What lies straight ahead is the goal.
visual('earth-map-compass', (stage) => {
  const W = 360, H = 318, HUT = [84, 258], GOAL = 50, FAR = 190; // GOAL: the bearing of the lake from the hut
  const rad = (d) => d * TAU / 360, three = (d) => `${String((Math.round(d) % 360 + 360) % 360).padStart(3, '0')}°`, apart = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
  let way = 86, dial = 14, face = 128, out = 0; // way: where the plate points. dial: the number at its mark. face: where the person looks. out: 1 without the map
  const spot = (d, l, [x, y] = HUT) => [x + l * Math.sin(rad(d)), y - l * Math.cos(rad(d))], LAKE = spot(GOAL, FAR);

  const svg = stage.svg(W, H, 'A compass with a clear plate, on a map or held in the hand');
  const clip = svg.add('clipPath', { id: 'map-compass' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 10 }));

  // ---- The map: north is at the top ----
  const map = svg.group({ 'clip-path': 'url(#map-compass)' });
  map.add('rect', { x: 0, y: 0, width: W, height: H, class: 'd area plain', style: 'fill-opacity:.16' });
  for (let x = 20; x < W; x += 40) map.add('path', { d: `M${x} 0V${H}`, class: 'a', style: 'stroke-opacity:.45;stroke-width:1' });
  map.add('path', { d: 'M246 -4C232 30 256 60 236 92S262 140 250 152', class: 'a bold', style: 'stroke-opacity:.7' });
  map.add('path', { d: `M${LAKE[0] - 30} ${LAKE[1] + 6}c-4 -18 16 -24 32 -22s34 6 30 22s-22 18 -36 16s-24 -4 -26 -16Z`, class: 'a area bold', style: 'fill-opacity:.5' });
  map.add('path', { d: `M-4 236C40 240 60 262 84 266S150 262 190 284S300 282 366 262`, class: 'f dashed bold' });
  for (const [x, y] of [[300, 210], [320, 222], [304, 232], [326, 204], [338, 214]]) map.add('path', { d: `M${x - 6} ${y + 6}L${x} ${y - 8}L${x + 6} ${y + 6}Z`, class: 'd area' });
  map.add('path', { d: 'M28 50V16m-6 9l6 -9l6 9', class: 'a bold' });
  map.add('text', { x: 28, y: 66, class: 'a strong middle' }, 'north');
  map.add('text', { x: LAKE[0] + 40, y: LAKE[1] + 8, class: 'a strong' }, 'lake');

  /** A compass around (0, 0), where its plate turns. The plate lies to the left of its edge. */
  const make = (into, wide, tall, r, cy) => {
    const g = into.group(), cx = -wide / 2;
    g.add('rect', { x: -wide, y: -tall, width: wide, height: tall + 14, rx: 8, style: 'fill:var(--card);fill-opacity:.72;stroke:var(--text);stroke-width:1.5' });
    g.add('path', { d: `M${cx} ${cy - r - 9}V${-tall + 12}m-7 9l7 -9l7 9`, class: 'e bold' });
    const ring = g.group(), marks = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU, k = r - (i % 9 ? 5 : 9); return `M${round(r * Math.sin(a), 1)} ${round(-r * Math.cos(a), 1)}L${round(k * Math.sin(a), 1)} ${round(-k * Math.cos(a), 1)}`; }).join('');
    ring.add('circle', { r, class: 'b bold', style: 'fill:var(--card);fill-opacity:.6' });
    ring.add('path', { d: marks, class: 'b', style: 'stroke-width:1.2' });
    const k = r * 0.62;
    for (const x of [-k * 0.75, k * 0.75]) ring.add('path', { d: `M${x} ${-k}V${k}`, class: 'b', style: 'stroke-width:1.2' });
    // The arrow in the dial, into which the red tip belongs.
    ring.add('path', { d: `M${-k * 0.34} ${k}V${-k * 0.5}H${-k * 0.62}L0 ${-k * 1.15}L${k * 0.62} ${-k * 0.5}H${k * 0.34}V${k}`, class: 'b bold' });
    const needle = g.group({ transform: `translate(${cx} ${cy})` }), n = k * 0.98, w = k * 0.22;
    needle.add('path', { d: `M${-w} 0L0 ${-n}L${w} 0Z`, class: 'c solid plain' });
    needle.add('path', { d: `M${-w} 0L0 ${n}L${w} 0Z`, class: 'f solid plain' });
    needle.add('circle', { r: 2.5, style: 'fill:var(--card);stroke:none' });
    g.add('path', { d: `M${cx} ${cy - r - 9}v9`, style: 'stroke:var(--text);stroke-width:3' });
    return { g, turn: (d, tip) => { svg.set(ring.root, { transform: `translate(${cx} ${cy}) rotate(${round(-d)})` }); svg.show(needle, tip !== null); if (tip !== null) svg.set(needle.root, { transform: `translate(${cx} ${cy}) rotate(${round(tip)})` }); } };
  };
  const WIDE = 74, TALL = 150, R = 30, CY = -58, lies = make(map, WIDE, TALL, R, CY);
  map.add('path', { d: `M${HUT[0] - 9} ${HUT[1] + 1}L${HUT[0]} ${HUT[1] - 9}L${HUT[0] + 9} ${HUT[1] + 1}h-3v8h-12v-8Z`, class: 'd solid', style: 'stroke:var(--card);stroke-width:1' });
  map.add('text', { x: HUT[0], y: HUT[1] + 26, class: 'd strong middle' }, 'hut');
  const grips = ['e', 'b'].map((c) => [map.add('circle', { r: 14, class: `${c} halo` }), map.add('circle', { r: 8, class: `${c} grip` })]), letter = map.add('text', { class: 'b strong middle' }, 'N');
  /** A place on the plate that lies on the map, from its own sides to the drawing. */
  const onPlate = (x, y) => { const a = rad(way); return [HUT[0] + x * Math.cos(a) - y * Math.sin(a), HUT[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const middle = () => onPlate(-WIDE / 2, CY), north = (r) => spot(way - dial, r, middle());

  // ---- Outside: what is straight ahead is in the middle ----
  const land = svg.group({ 'clip-path': 'url(#map-compass)' }), PER = 3.4, LINE = 104;
  land.add('rect', { x: 0, y: 0, width: W, height: LINE, class: 'a area plain', style: 'fill-opacity:.16' });
  const hills = land.add('path', { class: 'f area' }), ground = land.add('rect', { x: 0, y: LINE, width: W, height: H - LINE, class: 'd area plain', style: 'fill-opacity:.2' });
  const water = land.add('path', { class: 'a solid' }), name = land.add('text', { y: LINE + 24, class: 'a strong middle' }, 'lake'), trees = land.add('path', { class: 'd solid', style: 'stroke:var(--card);stroke-width:1' });
  land.add('path', { d: `M${W / 2} ${LINE + 32}V${LINE + 14}m-6 8l6 -8l6 8`, class: 'e bold' });
  const TREES = [6, 11, 78, 84, 92, 140, 146, 152, 201, 214, 262, 268, 275, 330, 338];
  const held = make(land.group({ transform: `translate(${W / 2 + 52} ${H - 20})` }), 104, 154, 44, -58);
  const tall = (b) => 34 + 16 * Math.sin(rad(b * 2 + 40)) + 9 * Math.sin(rad(b * 5)) + 4 * Math.sin(rad(b * 11 + 70)) - 26 * Math.exp(-(apart(b, GOAL) ** 2) / 200);

  function draw() {
    svg.show(map, !out);
    svg.show(land, out);
    if (!out) {
      svg.set(lies.g.root, { transform: `translate(${HUT.join(' ')}) rotate(${round(way)})` });
      lies.turn(dial, null);
      [spot(way, TALL), north(R)].forEach(([cx, cy], i) => { for (const e of grips[i]) svg.set(e, { cx, cy }); });
      const [x, y] = north(R + 22);
      svg.set(letter, { x, y: y + 5 });
      return;
    }
    const X = (b) => W / 2 + apart(b, face) * PER;
    svg.set(hills, { d: `M-4 ${LINE}${Array.from({ length: 61 }, (_, i) => { const x = i * 6; return `L${x} ${round(LINE - tall(face + (x - W / 2) / PER), 1)}`; }).join('')}L${W + 4} ${LINE}Z` });
    const lx = X(GOAL), on = Math.abs(lx - W / 2) < W / 2 + 40;
    for (const e of [water, name]) svg.show(e, on);
    svg.set(water, { d: `M${lx - 34} ${LINE + 2}q34 -9 68 0q-34 9 -68 0Z` });
    svg.set(name, { x: lx + 44, y: LINE - 2 });
    svg.set(trees, { d: TREES.map((b) => X(b)).filter((x) => x > -20 && x < W + 20).map((x) => `M${round(x - 8)} ${LINE + 8}l8 -26l8 26Z`).join('') });
    held.turn(dial, -face);
  }
  stage.drawn(draw);
  const fits = () => Math.abs(apart(face, dial)) <= 3;
  stage.numbers(() => (out ? `[b:Dial] ${three(dial)} | [c:Needle] ${fits() ? 'in the arrow' : `${Math.abs(Math.round(apart(face, dial)))}° beside the arrow`}` : `[b:Dial] ${three(dial)}`));
  const turn = (d) => { const v = limit(Math.round(d), 0, 105); way = Math.abs(v - GOAL) < 3 ? GOAL : v; };
  const set = (d) => { const v = (Math.round(d) % 360 + 360) % 360; dial = Math.abs(apart(v, way)) < 6 ? way : v; }; // a finger turns this small dial in steps of a few degrees
  const hands = [
    stage.handle({
      at: () => spot(way, TALL), to: (x, y) => turn(Math.atan2(x - HUT[0], HUT[1] - y) * 360 / TAU),
      axes: [{ label: 'Turn the plate around the hut', min: 0, max: 105, step: 1, get: () => way, set: (v) => { way = v; }, say: (v) => `${v}° from north` }],
    }),
    stage.handle({
      at: () => north(R), to: (x, y) => { const [cx, cy] = middle(); set(way - Math.atan2(x - cx, cy - y) * 360 / TAU); },
      axes: [{ label: 'Turn the dial', min: 0, max: 359, step: 1, get: () => dial, set: (v) => { dial = v; }, say: three }],
    }),
  ];
  stage.choice({ label: 'Where the compass is', options: ['On the map', 'In your hand'], get: () => out, set: (i) => { out = i; for (const e of hands) e.show(!i); body.show(i); } });
  const body = stage.slider({ label: 'Turn around', color: 'e', min: 0, max: 359, get: () => face, set: (v) => { face = v; }, say: () => '' });
  body.show(0);
  const show = (i) => { out = i; for (const e of hands) e.show(!i); body.show(i); };
  const go = (w, d, f, o) => () => { [way, dial, face] = [w, d, f]; show(o); stage.update(); };
  const edge = () => Math.abs(way - GOAL) <= 1, set2 = () => edge() && Math.abs(apart(dial, way)) <= 1;
  return {
    checks: { edge: () => !out && edge(), dial: () => !out && set2(), face: () => out === 1 && set2() && fits() },
    solve: { edge: go(GOAL, 14, 128, 0), dial: go(GOAL, GOAL, 128, 0), face: go(GOAL, GOAL, GOAL, 1) },
    // A film may leave out the task before, so the dial is turned here too if it isn't yet.
    film: { face: async (film) => { if (dial !== GOAL) { await film.set(1, GOAL); await film.wait(0.5); } await film.press('In your hand'); await film.set(3, GOAL); } },
  };
});
