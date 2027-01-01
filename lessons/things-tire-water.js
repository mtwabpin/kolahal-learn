// A tire on a wet road, close up: from the side, and from below through a road of glass. A finger sets how deep the grooves and the water are.
visual('things-tire-water', (stage) => {
  const FLOAT = 90, TAKES = 0.3; // km/h at which water without any way out carries a tire of 2.2 bar; the share of the tire that is groove
  let tread = 8, water = 3, kmh = 50, rolled = 0;
  /** How much of the tire the water carries: its push grows with the square of the speed, and what the grooves take in doesn't push. */
  const lifted = (v = kmh) => limit((v / FLOAT) ** 2 * Math.max(0, water - TAKES * tread) / water, 0, 1);
  const touches = () => 1 - lifted();

  const W = 360, H = 312, ROAD = 152, BACK = 104, FRONT = 236, PX = 6, R = 130, MID = 170, HUB = ROAD - Math.sqrt(R * R - 66 * 66); // the flat part of the tire is from BACK to FRONT, 12 cm
  const GLASS = { x: 84, y: 198, w: 172, h: 100 };
  const svg = stage.svg(W, H, 'The lower part of a tire on a wet road from the side, and below it what one sees of it through a road of glass');
  const cut = svg.add('clipPath', { id: 'tire-side' }), pane = svg.add('clipPath', { id: 'tire-pane' });
  cut.append(svg.add('rect', { x: 2, y: 0, width: W - 4, height: 160 }));
  pane.append(svg.add('rect', { x: GLASS.x, y: GLASS.y, width: GLASS.w, height: GLASS.h, rx: 16 }));
  const side = svg.group({ 'clip-path': 'url(#tire-side)' });
  const sea = side.add('path', { class: 'a solid plain', style: 'fill-opacity:.75' });
  const body = side.add('path', { class: 'f solid plain' }), notches = side.add('path', { style: 'stroke:none;fill:var(--card)' }), filled = side.add('path', { class: 'a solid plain', style: 'fill-opacity:.75' });
  svg.add('rect', { x: 2, y: ROAD, width: W - 4, height: 12, rx: 2, class: 'f area plain' });
  svg.add('path', { d: `M2 ${ROAD}H${W - 2}`, class: 'axis' });
  side.add('circle', { cx: MID, cy: HUB, r: 66, style: 'fill:var(--card);stroke:var(--text);stroke-width:3;stroke-opacity:.5' });
  const way = svg.arrow('e bold'), wayText = svg.add('text', { x: MID, y: 38, class: 'e strong middle' });
  svg.add('text', { x: 180, y: GLASS.y - 9, class: 'middle' }, 'the same tire, from below');

  const under = svg.group({ 'clip-path': 'url(#tire-pane)' });
  under.add('rect', { x: GLASS.x, y: GLASS.y, width: GLASS.w, height: GLASS.h, class: 'e solid plain' });
  const blocks = under.add('path', { style: 'fill:none;stroke:var(--card);stroke-width:4' }), lanes = under.add('path', { class: 'a', style: 'stroke-width:9;stroke-linecap:butt' });
  const wet = under.add('path', { class: 'a solid plain', style: 'fill-opacity:.88' });
  svg.add('rect', { x: GLASS.x, y: GLASS.y, width: GLASS.w, height: GLASS.h, rx: 16, class: 'f' });
  const part = svg.add('text', { x: GLASS.x - 8, y: GLASS.y + 46, class: 'e strong end' });
  svg.add('text', { x: GLASS.x - 8, y: GLASS.y + 64, class: 'end' }, 'touches');
  const partWet = svg.add('text', { x: GLASS.x + GLASS.w + 8, y: GLASS.y + 46, class: 'a strong' }), wetWords = svg.add('text', { x: GLASS.x + GLASS.w + 8, y: GLASS.y + 64 }, 'on water');
  const grips = ['d', 'a'].map((c) => ({ post: svg.add('path', { class: `${c} bold` }), halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }), words: svg.add('text', { class: `${c} ${c === 'a' ? 'end' : ''}` }), value: svg.add('text', { class: `${c} strong ${c === 'a' ? 'end' : ''}` }) }));
  const treadAt = () => [24, 92 - tread * PX], waterAt = () => [334, ROAD - water * PX];

  /** How far the water lifts the tire from the road at [x]: from where it still touches, more and more to the front. */
  function wedge(x) {
    const share = lifted(), edge = BACK + (FRONT - BACK) * (1 - share);
    return share ? limit((x - edge) / (FRONT - BACK), 0, 1) * water * PX * 0.9 + (share === 1 ? 4 : 0) : 0;
  }
  /** The surface of the tire in the direction [a], from straight down: round, and flat where it stands on the road or on the water. */
  function surface(a, less = 0) {
    const flat = Math.cos(a) > 0.1 ? (ROAD - wedge(MID + (ROAD - HUB) * Math.tan(a)) - HUB) / Math.cos(a) : R, r = Math.min(R, flat) - less;
    return [MID + r * Math.sin(a), HUB + r * Math.cos(a)];
  }
  const text = (list) => list.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L');
  function draw() {
    const deep = water * PX, share = lifted(), angles = Array.from({ length: 81 }, (_, i) => (i / 40 - 1) * 2);
    svg.set(body, { d: `M${text(angles.map((a) => surface(a)))}L${MID} -60Z` });
    // Gaps between the blocks of rubber go by as the tire rolls.
    const every = TAU / 30, from = rolled % 243, first = -rolled / R % every, gaps = Array.from({ length: 21 }, (_, i) => (i - 10) * every + first);
    const hole = (a, high) => `M${text([surface(a, -1), surface(a, high), surface(a + 0.055, high), surface(a + 0.055, -1)])}Z`;
    svg.set(notches, { d: gaps.map((a) => hole(a, tread * PX)).join('') });
    // Under the tire the water stands in them, as much as there is or as they can hold.
    svg.set(filled, { d: gaps.filter((a) => Math.abs(a + 0.03) < 0.55).map((a) => hole(a, Math.min(tread, water / TAKES * 0.9) * PX)).join('') });
    // The water before the tire, the wedge under it, and a thin wet track behind.
    const edge = BACK + (FRONT - BACK) * (1 - share), below = angles.map((a) => surface(a)).filter(([x, y]) => x > edge && y > ROAD - deep - 3);
    svg.set(sea, { d: `M${round(edge, 1)} ${ROAD}L${text(below)}L${round(below.at(-1)[0] + 16, 1)} ${ROAD - deep}H${W - 2}V${ROAD}ZM2 ${ROAD}V${ROAD - 3}H${BACK}V${ROAD}Z` });
    way.to(MID - kmh * 0.3, 54, MID + kmh * 0.3, 54);
    svg.set(wayText, {}, `${kmh} km/h`);

    const g = GLASS, x1 = g.x + g.w * (1 - share);
    svg.set(blocks, { d: Array.from({ length: 9 }, (_, i) => g.x + ((i * 27 - from * 1.3) % 243 + 243) % 243 - 20).map((x) => `M${round(x)} ${g.y}l8 ${g.h}`).join('') });
    svg.set(lanes, { d: [0.22, 0.5, 0.78].map((k) => `M${g.x} ${g.y + g.h * k}H${g.x + g.w}`).join(''), 'stroke-width': 3 + tread, style: `stroke-width:${3 + tread};stroke-linecap:butt` });
    svg.set(wet, { d: share ? `M${g.x + g.w + 2} ${g.y - 2}V${g.y + g.h + 2}H${round(x1 + 10 * (1 - share))}Q${round(x1 - 14)} ${g.y + g.h / 2} ${round(x1 + 10 * (1 - share))} ${g.y - 2}Z` : '' });
    svg.set(part, {}, `${say(touches() * 100, 0)}%`);
    svg.set(partWet, {}, share ? `${say(share * 100, 0)}%` : '');
    svg.show(wetWords, share > 0);
    const [[tx, ty], [wx, wy]] = [treadAt(), waterAt()];
    svg.set(grips[0].post, { d: `M${tx} 92V${ty}M${tx - 6} 92h12` });
    svg.set(grips[1].post, { d: `M${wx} ${ROAD}V${wy}` });
    for (const [i, [x, y]] of [[tx, ty], [wx, wy]].entries()) for (const e of [grips[i].halo, grips[i].grip]) svg.set(e, { cx: x, cy: y });
    svg.set(grips[0].words, { x: 4, y: 114 }, 'grooves');
    svg.set(grips[0].value, { x: 4, y: 132 }, `${tread} mm`);
    svg.set(grips[1].words, { x: W - 4, y: wy - 40 }, 'water');
    svg.set(grips[1].value, { x: W - 4, y: wy - 22 }, `${water} mm`);
  }
  // The rubber on the road stands still, and the picture goes with the car: so the gaps move backward.
  stage.motion((s) => { rolled += s * kmh * 0.7; draw(); });
  stage.drawn(draw);
  const setTread = (v) => { tread = limit(Math.round(v), 1, 8); }, setWater = (v) => { water = limit(Math.round(v), 1, 5); };
  stage.handle({ at: treadAt, way: 'upright', to: (_, y) => setTread((92 - y) / PX), axes: [{ label: 'How deep the grooves are', min: 1, max: 8, step: 1, get: () => tread, set: setTread, say: (v) => `${v} mm` }] });
  stage.handle({ at: waterAt, way: 'upright', to: (_, y) => setWater((ROAD - y) / PX), axes: [{ label: 'How deep the water is', min: 1, max: 5, step: 1, get: () => water, set: setWater, say: (v) => `${v} mm` }] });
  stage.slider({ label: 'Speed', color: 'e', min: 30, max: 130, step: 10, get: () => kmh, set: (v) => { kmh = v; }, say: (v) => `${v} km/h` });
  const put = (t, v) => () => { tread = t; water = 3; kmh = v; stage.update(); };
  return {
    checks: {
      float: () => tread === 2 && water === 3 && touches() === 0,
      grooves: () => kmh >= 110 && water === 3 && touches() >= 0.5,
      slow: () => tread === 2 && water === 3 && touches() > 0.7,
    },
    solve: { float: put(2, 110), grooves: put(8, 110), slow: put(2, 50) },
  };
});
