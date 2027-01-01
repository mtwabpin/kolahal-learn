// A boat cut open, on the sea. One finger tilts it, another leads the look of the person in the cabin: to the wall, through the window to the horizon, or into a
// book. The line of sight is followed to what it meets, and so the drawing knows whether the eyes see the tilt that the inner ear reports.
visual('biology-balance-seasick', (stage) => {
  const W = 360, H = 306, BX = 136, BY = 216, MAST = 168, MOST = 22;
  // In the boat's own units, from its turning point: the cabin, its window on the right wall, and the eye.
  const ROOM = { l: -78, r: 78, t: -84, b: -4 }, WINDOW = [-62, -34], EYE = [-34, -48], REACH = 92;
  let tilt = 0, gaze = -34;

  // ---- The rule ----

  const rad = (a) => a / 360 * TAU;
  /** What the line of sight meets, and where, in the boat: [name, x, y]. A gaze of 0 is level in the cabin, and more is down. */
  function meets(a) {
    const [dx, dy] = [Math.cos(rad(a)), Math.sin(rad(a))], [ex, ey] = EYE;
    const book = { x: 2, y: -24 }, t = (book.x - ex) * dx + (book.y - ey) * dy, off = Math.abs((book.x - ex) * dy - (book.y - ey) * dx);
    if (off < 9) return ['book', ex + t * dx, ey + t * dy];
    const wall = (ROOM.r - ex) / dx, up = dy < 0 ? (ROOM.t - ey) / dy : (ROOM.b - ey) / dy, d = Math.min(wall, up), y = ey + d * dy;
    return [d === wall && y > WINDOW[0] && y < WINDOW[1] ? 'window' : 'wall', ex + d * dx, y];
  }
  const sees = () => meets(gaze)[0], ear = () => tilt, eye = () => (sees() === 'window' ? tilt : 0), apart = () => Math.abs(ear() - eye());

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A tilted boat on the sea, cut open, with a person in its cabin, what the person sees, and two needles for the inner ear and for the eyes');
  const clip = svg.add('clipPath', { id: 'seasick-sea' });
  clip.append(svg.add('rect', { x: 0, y: 2, width: 262, height: H - 4, rx: 14 }));
  const scene = svg.group({ 'clip-path': 'url(#seasick-sea)' });
  scene.add('rect', { x: 0, y: 0, width: 262, height: H, style: 'fill:var(--info);fill-opacity:.1;stroke:none' });
  const boat = scene.group();
  boat.add('path', { d: 'M-112 2H112Q96 58 62 62H-62Q-96 58 -112 2Z', style: 'fill:#a8683a;stroke:#5a3517' });
  boat.add('path', { d: `M${ROOM.l - 5} 2V${ROOM.t - 5}H${ROOM.r + 5}V2Z`, style: 'fill:#d9b98c;stroke:#5a3517' });
  boat.add('rect', { x: ROOM.l, y: ROOM.t, width: ROOM.r - ROOM.l, height: ROOM.b - ROOM.t, style: 'fill:#f6ead2;stroke:none' });
  boat.add('path', { d: [-64, -44, -24].map((y) => `M${ROOM.l} ${y}H${ROOM.l + 24}`).join(''), style: 'stroke:#d3bd97' });
  boat.add('path', { d: `M${ROOM.r - 1} ${WINDOW[0]}V${WINDOW[1]}`, style: 'stroke:#8ecbe8;stroke-width:8;stroke-linecap:butt' });
  boat.add('path', { d: `M0 ${ROOM.t - 5}V${-MAST}`, style: 'stroke:#5a3517;stroke-width:4' });
  // The person: on a bench, with a book.
  boat.add('path', { d: 'M-66 -4V-20H-30V-4', style: 'fill:#b98e5a;stroke:#5a3517' });
  boat.add('path', { d: 'M-54 -20Q-58 -38 -44 -38Q-34 -38 -35 -20L-16 -20L-14 -4H-22L-24 -12H-50Z', style: 'fill:#3c7a89;stroke:none' });
  boat.add('path', { d: 'M-42 -32L-22 -24L-6 -25', style: 'stroke:#2d5f6b;stroke-width:5' });
  boat.add('circle', { cx: -43, cy: -49, r: 11, style: 'fill:#8a5a3b;stroke:none' });
  boat.add('path', { d: 'M-54 -50Q-54 -62 -42 -61Q-33 -60 -33 -54Q-46 -54 -48 -44Z', style: 'fill:#2b1a10;stroke:none' });
  boat.add('circle', { cx: -36, cy: -49, r: 1.6, style: 'fill:#1b120c;stroke:none' });
  boat.add('path', { d: 'M-5 -20L4 -32L10 -28L1 -16Z', style: 'fill:#c8484f;stroke:#7b2026' });
  const ray = boat.add('path', { class: 'd bold dashed', style: 'stroke:#2c7a4b' });
  const sea = scene.add('path', { style: 'fill:#2f7fa3;fill-opacity:.62;stroke:#2f7fa3' });
  const out = scene.add('path', { class: 'd bold dashed', style: 'stroke:#2c7a4b' });
  const aim = svg.add('circle', { r: 14, class: 'd halo' }), aimGrip = svg.add('circle', { r: 8, class: 'd grip' });
  const top = svg.add('circle', { r: 14, class: 'a halo' }), topGrip = svg.add('circle', { r: 8, class: 'a grip' });
  // What the eye sees: a round picture that is fixed to the head, and so to the boat.
  const VX = 312, VY = 66, VR = 42, round3 = svg.add('clipPath', { id: 'seasick-view' });
  round3.append(svg.add('circle', { cx: VX, cy: VY, r: VR }));
  const view = svg.group({ 'clip-path': 'url(#seasick-view)' });
  const pictures = {};
  pictures.wall = view.group();
  pictures.wall.add('rect', { x: VX - VR, y: VY - VR, width: 2 * VR, height: 2 * VR, style: 'fill:#f6ead2;stroke:none' });
  pictures.wall.add('path', { d: [-26, -9, 8, 25].map((y) => `M${VX - VR} ${VY + y}H${VX + VR}`).join(''), style: 'stroke:#b99d6e;stroke-width:2' });
  pictures.book = view.group();
  pictures.book.add('rect', { x: VX - VR, y: VY - VR, width: 2 * VR, height: 2 * VR, style: 'fill:#d9b98c;stroke:none' });
  pictures.book.add('rect', { x: VX - 27, y: VY - 30, width: 54, height: 60, rx: 3, style: 'fill:#fffaf0;stroke:#c8484f;stroke-width:4' });
  pictures.book.add('path', { d: [-18, -9, 0, 9, 18].map((y) => `M${VX - 19} ${VY + y}h${y === 18 ? 22 : 38}`).join(''), style: 'stroke:#6c6155;stroke-width:2.5' });
  pictures.window = view.group();
  pictures.window.add('rect', { x: VX - VR, y: VY - VR, width: 2 * VR, height: 2 * VR, style: 'fill:#cfeaf6;stroke:none' });
  const water = pictures.window.add('path', { style: 'fill:#2f7fa3;stroke:#1d5d7b;stroke-width:2' });
  pictures.window.add('path', { d: `M${VX - VR} ${VY - 36}H${VX + VR}M${VX - VR} ${VY + 36}H${VX + VR}`, style: 'stroke:#d9b98c;stroke-width:14' });
  svg.add('circle', { cx: VX, cy: VY, r: VR, class: 'f bold' });
  svg.add('text', { x: VX, y: 16, class: 'd middle' }, 'the eyes see');
  // Two needles on one dial.
  const DX = 312, DY = 216, DR = 40;
  svg.add('path', { d: Array.from({ length: 5 }, (_, k) => { const a = rad(-44 + k * 22) * 1.5; return `M${(DX + DR * Math.sin(a)).toFixed(1)} ${(DY - DR * Math.cos(a)).toFixed(1)}L${(DX + (DR + 5) * Math.sin(a)).toFixed(1)} ${(DY - (DR + 5) * Math.cos(a)).toFixed(1)}`; }).join(''), class: 'axis' });
  const wedge = svg.add('path', { class: 'c area plain' }), needles = [svg.add('path', { class: 'a heavy' }), svg.add('path', { class: 'd', style: 'stroke-width:4;stroke-dasharray:1 7' })];
  svg.add('circle', { cx: DX, cy: DY, r: 4, style: 'fill:var(--text);stroke:none' });
  svg.add('text', { x: DX, y: DY + 22, class: 'a middle' }, 'inner ear');
  svg.add('text', { x: DX, y: DY + 39, class: 'd middle' }, 'eyes');
  const word = svg.add('text', { x: DX, y: 138, class: 'strong middle' });

  /** From the boat to the page. */
  const page = (x, y) => { const [c, s] = [Math.cos(rad(tilt)), Math.sin(rad(tilt))]; return [BX + x * c - y * s, BY + x * s + y * c]; };
  const target = () => page(EYE[0] + REACH * Math.cos(rad(gaze)), EYE[1] + REACH * Math.sin(rad(gaze)));
  const masthead = () => page(0, -MAST);
  function draw() {
    svg.set(boat.root, { transform: `translate(${BX} ${BY}) rotate(${tilt})` });
    const [what, x, y] = meets(gaze);
    svg.set(ray, { d: `M${EYE[0] + 3} ${EYE[1]}L${round(x, 1)} ${round(y, 1)}` });
    let d = `M0 ${H}V${BY + 20}`;
    for (let k = 0; k <= 8; k++) d += `Q${k * 33 + 8} ${BY + 15} ${k * 33 + 16.5} ${BY + 20}T${(k + 1) * 33} ${BY + 20}`;
    svg.set(sea, { d: `${d}V${H}Z` });
    const a = page(x, y), b = [262, a[1] + (262 - a[0]) * Math.tan(rad(gaze + tilt))];
    svg.set(out, { d: what === 'window' ? `M${round(a[0], 1)} ${round(a[1], 1)}L${b[0]} ${round(b[1], 1)}` : '' });
    for (const [e, p] of [[aim, target()], [aimGrip, target()], [top, masthead()], [topGrip, masthead()]]) svg.set(e, { cx: p[0], cy: p[1] });
    for (const [name, g] of Object.entries(pictures)) svg.show(g, name === what);
    const lean = Math.tan(rad(-tilt)) * VR;
    svg.set(water, { d: `M${VX - VR} ${VY + 4 - lean}L${VX + VR} ${VY + 4 + lean}V${VY + VR}H${VX - VR}Z` });
    const tip = (v, r) => [DX + r * Math.sin(rad(v * 1.5)), DY - r * Math.cos(rad(v * 1.5))], txt = (p) => p.map((v) => v.toFixed(1)).join(' ');
    svg.set(needles[0], { d: `M${DX} ${DY}L${txt(tip(ear(), DR - 3))}` });
    svg.set(needles[1], { d: `M${DX} ${DY}L${txt(tip(eye(), DR - 3))}` });
    svg.set(wedge, { d: apart() > 0.5 ? `M${DX} ${DY}L${txt(tip(ear(), DR - 6))}A${DR - 6} ${DR - 6} 0 0 ${ear() > eye() ? 0 : 1} ${txt(tip(eye(), DR - 6))}Z` : '' });
    svg.set(word, { class: `strong middle ${apart() > 3 ? 'c' : ''}` }, apart() > 3 ? `${apart()}° apart` : 'they agree');
  }
  stage.drawn(draw);
  const THING = { wall: 'the wall', window: 'out of the window', book: 'the book' };
  stage.numbers(() => `Looks at ${THING[sees()]} | boat and inner ear: [a:${Math.abs(tilt)}°] | the eyes see [d:${Math.abs(eye())}°]`.replace('at out', 'out'));
  const lean = (v) => { tilt = limit(Math.round(v), -MOST, MOST); }, look = (v) => { gaze = limit(Math.round(v / 2) * 2, -40, 50) + 0; /* + 0: a look that is level from below zero is -0, which no line meets */ };
  stage.handle({ at: target, to: (x, y) => { const e = page(...EYE); look(Math.atan2(y - e[1], x - e[0]) / TAU * 360 - tilt); }, axes: [{ label: 'Where the person looks, from up to down', min: -40, max: 50, step: 2, get: () => gaze, set: look, say: () => THING[sees()] }] });
  stage.handle({ at: masthead, way: 'sideways', to: (x) => lean(Math.asin(limit((x - BX) / MAST, -0.9, 0.9)) / TAU * 360), axes: [{ label: 'How far the boat leans', min: -MOST, max: MOST, step: 1, get: () => tilt, set: lean, say: (v) => `${Math.abs(v)}° to the ${v < 0 ? 'left' : 'right'}` }] });
  const go = (act) => () => { act(); stage.update(); }, still = (f) => () => !stage.held && Math.abs(tilt) >= 12 && f();
  return {
    checks: { wall: still(() => sees() === 'wall'), window: still(() => sees() === 'window'), book: still(() => sees() === 'book') },
    solve: { wall: go(() => { gaze = -34; tilt = 16; }), window: go(() => { gaze = 0; tilt = 16; }), book: go(() => { gaze = 34; tilt = -16; }) },
  };
});
