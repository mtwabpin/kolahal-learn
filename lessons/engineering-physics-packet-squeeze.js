// Heisenberg's uncertainty: the packet of an electron over the place, and the same electron over the momentum. Squeeze one, and the other gets wider.
// Let it fly, and the packet spreads, the faster the narrower it was.
visual('engineering-physics-packet-squeeze', (stage) => {
  const W = 360, H = 316, MID = 180, NM = 150, P = 5, TOP = 104, LOW = 268, HBAR = 1.0546, MASS = 9.109; // 10⁻³⁴ J s and 10⁻³¹ kg
  let wide = 0.25, t = 0; // the width at the start in nm, and the time in fs

  // ---- The numbers ----
  /** The spread of the momentum in 10⁻²⁵ kg m/s: half of ħ, divided by the width. */
  const spread = (w = wide) => HBAR / 2 / w;
  /** The spread of the speed in nm for each fs. */
  const speed = () => spread() / MASS;
  const now = () => Math.hypot(wide, speed() * t);
  const WAVES = TAU / 0.1; // the middle wavelength is 0.1 nm

  const svg = stage.svg(W, H, 'Above, the wave packet of an electron over the place. Below, a hill for its momentum. Each has a point to make it narrower or wider');
  svg.add('path', { d: `M14 ${TOP}H346M14 ${LOW}H346`, class: 'axis' });
  const fill = svg.add('path', { class: 'a area plain' }), line = svg.add('path', { class: 'a bold' }), hill = svg.add('path', { class: 'c area bold' });
  const marks = svg.add('path', { class: 'f dashed' });
  for (const v of [-1, -0.5, 0, 0.5, 1]) { svg.add('path', { d: `M${MID + v * NM} ${TOP + 58}v5`, class: 'axis' }); svg.add('text', { x: MID + v * NM, y: TOP + 76, class: 'middle' }, v === 1 ? '1 nm' : say(v)); }
  svg.add('path', { d: `M14 ${TOP + 58}H346`, class: 'axis' });
  for (const v of [-20, -10, 0, 10, 20]) { svg.add('path', { d: `M${MID + v * P} ${LOW}v5`, class: 'axis' }); svg.add('text', { x: MID + v * P, y: LOW + 19, class: 'middle' }, say(v)); }
  svg.add('text', { x: 14, y: 20, class: 'a strong' }, 'Place');
  svg.add('text', { x: 14, y: LOW - 62, class: 'c strong' }, 'Momentum');
  svg.add('text', { x: MID, y: H - 10, class: 'middle' }, 'above or below the middle, in 10⁻²⁵ kg m/s');
  const clip = svg.add('clipPath', { id: 'packet-clip' });
  clip.append(svg.add('rect', { x: 14, y: 0, width: 332, height: H }));
  for (const e of [fill, line, hill]) svg.set(e, { 'clip-path': 'url(#packet-clip)' });
  const one = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })], two = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];
  const SIDE = Math.exp(-0.25); // how high the wave still is, one width from its middle
  const high = () => 54 * Math.sqrt(0.08 / Math.max(0.08, now())), hillHigh = () => limit(54 * Math.sqrt(1.6 / spread()), 18, 54);
  /** A bell over the whole width, as a closed shape. */
  const bell = (y0, tall, s) => { let d = `M14 ${y0}`; for (let px = 14; px <= 346; px += 4) d += `L${px} ${(y0 - tall * Math.exp(-(((px - MID) / s) ** 2) / 4)).toFixed(1)}`; return `${d}L346 ${y0}Z`; };
  function draw() {
    const w = now(), a = high(), turn = speed() * t / wide, bend = turn / (4 * wide * wide * (1 + turn * turn));
    let up = '', down = '', d = '';
    for (let px = 14; px <= 346; px += 4) { const e = a * Math.exp(-(((px - MID) / NM / w) ** 2) / 4); up += `${up ? 'L' : 'M'}${px} ${(TOP - e).toFixed(1)}`; down = `L${px} ${(TOP + e).toFixed(1)}${down}`; }
    svg.set(fill, { d: `${up}${down}Z` });
    // The parts with a short wavelength are faster, so after a while they are in front.
    for (let px = 14; px <= 346; px += 2) { const x = (px - MID) / NM, e = a * Math.exp(-((x / w) ** 2) / 4); d += `${d ? 'L' : 'M'}${px} ${(TOP - e * Math.cos(WAVES * x + bend * x * x)).toFixed(1)}`; }
    svg.set(line, { d });
    svg.set(hill, { d: bell(LOW, hillHigh(), spread() * P) });
    const px = MID + w * NM, qx = MID + spread() * P, py = TOP - a * SIDE, qy = LOW - hillHigh() * SIDE, seen = px < 340;
    svg.set(marks, { d: `M${qx} ${LOW}V${qy}M${2 * MID - qx} ${LOW}V${qy}${seen ? `M${px} ${2 * TOP - py}V${py}M${2 * MID - px} ${2 * TOP - py}V${py}` : ''}` });
    for (const c of one) { svg.set(c, { cx: px, cy: py }); svg.show(c, t === 0); }
    for (const c of two) svg.set(c, { cx: qx, cy: qy });
  }
  const put = (w) => { fly.rest(); t = 0; wide = limit(w, 0.05, 0.5); };
  const fly = stage.motion((s) => { t = Math.min(1, t + s * 0.6); if (t >= 1) fly.rest(); stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `[a:Δx] ${is(now())} nm | [c:Δp] ${is(spread(), 1)} · 10⁻²⁵ kg m/s | ${t ? `after ${say(t, 1)} fs` : 'Δx · Δp = ħ/2'}`);
  const held = stage.handle({
    at: () => [MID + wide * NM, TOP - 54 * Math.sqrt(0.08 / Math.max(0.08, wide)) * SIDE], way: 'sideways', to: (px) => put(snap((px - MID) / NM, 0.01)),
    axes: [{ label: 'The width of the packet', min: 0.05, max: 0.5, step: 0.01, get: () => wide, set: put, say: (v) => `${say(v)} nanometers` }],
  });
  stage.handle({
    at: () => [MID + spread() * P, LOW - hillHigh() * SIDE], way: 'sideways', to: (px) => put(HBAR / 2 / Math.max(1, (px - MID) / P)),
    axes: [{ label: 'The width of the momentum', min: 1, max: 10.6, step: 0.1, get: () => spread(), set: (v) => put(HBAR / 2 / v) }],
  });
  stage.buttons([[() => (t ? 'Back to the start' : 'Let it fly for 1 fs'), () => { if (t) put(wide); else if (stage.calm) t = 1; else fly.go(); }]]);
  // A packet that flies can't be pulled.
  stage.again.push(() => held.show(t === 0));
  const set = (w, s = 0) => () => { put(w); t = s; stage.update(); };
  return {
    checks: {
      place: () => !stage.held && !t && Math.abs(wide - 0.1) < 0.005,
      momentum: () => !stage.held && !t && spread() <= 1.3,
      fly: () => t >= 1 && wide <= 0.0605,
    },
    solve: { place: set(0.1), momentum: set(0.45), fly: set(0.06, 1) },
    film: { fly: async (film) => { await film.set(0, 0.06); await film.press('Let it fly for 1 fs', 2); } },
  };
});
