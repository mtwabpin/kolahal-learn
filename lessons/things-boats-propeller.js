// A ship's stern with its propeller, from the side, as the ship sees it. The finger pulls at a blade's tip, and pushes the lever. Speed and stream are calculated from the water that the propeller throws back (the momentum of an ideal propeller).
visual('things-boats-propeller', (stage) => {
  const WATER = 1000, HOLDS = 1600; // kg/m³; the water holds the hull with 1600 N times its speed squared
  let power = 0, across = 0.8, turned = 0.4, drift = 0;
  /** What the propeller does at a power in kilowatts: the ship's speed v, and w, by how much the water is already quicker in the propeller. Far behind it is quicker by twice that. */
  function works(kw = power, d = across) {
    const area = Math.PI * d * d / 4, back = kw < 0, watts = Math.abs(kw) * 1000 * (back ? 0.6 : 1);
    const at = (v) => { const pull = HOLDS * v * v, w = (Math.sqrt(v * v + 2 * pull / (WATER * area)) - v) / 2; return { v, w, pull, watts: pull * (v + w) }; };
    let [lo, hi] = [0, 12];
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (at(m).watts < watts) lo = m; else hi = m; }
    return { ...at(watts ? lo : 0), back };
  }
  const W = 360, H = 306, PX = 194, CY = 184, M = 52, SEA = 92, BACK = 0.55;
  const svg = stage.svg(W, H, 'The stern of a ship with its propeller under water, and the water that it throws back');
  svg.add('rect', { x: 0, y: SEA, width: W, height: 244 - SEA + 12, class: 'a area plain', style: 'fill-opacity:.13' });
  const cut = `sea${Stage.count = (Stage.count ?? 0) + 1}`, HULL = `M0 ${SEA - 34}H232V${SEA - 2}Q222 ${SEA + 22} 196 ${SEA + 25}Q150 ${SEA + 32} 158 ${CY - 11}L170 ${CY - 7}V${CY + 7}L152 ${CY + 12}Q146 ${CY + 46} 118 248H0Z`;
  svg.add('clipPath', { id: cut }).append(svg.add('path', { d: `M150 ${SEA + 2}H${W}V256H112L146 ${CY + 46}L152 ${CY + 12}H170V${CY - 8}H156Z` }));
  const tube = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.2' }), slow = svg.add('path', { class: 'a', style: 'stroke-width:3.4;stroke-linecap:round', 'clip-path': `url(#${cut})` }), fast = svg.add('path', { class: 'b', style: 'stroke-width:3.4;stroke-linecap:round', 'clip-path': `url(#${cut})` });
  svg.add('path', { d: `M0 ${SEA}H${W}`, class: 'a bold' });
  svg.add('path', { d: HULL, class: 'f area bold', style: 'fill:color-mix(in srgb, var(--muted) 38%, var(--card));fill-opacity:1' });
  svg.add('path', { d: `M60 ${CY}H170`, class: 'f dashed' });
  svg.add('path', { d: `M224 ${SEA + 24}H246V${CY + 50}H226Z`, class: 'f area bold' }); // the rudder
  const blades = [0, 1, 2, 3].map(() => svg.add('path', { class: 'e bold', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card))' }));
  svg.add('path', { d: `M170 ${CY - 8}H${PX + 8}Q${PX + 22} ${CY} ${PX + 8} ${CY + 8}H170Z`, class: 'e area bold', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card));fill-opacity:1' });
  const halo = svg.add('circle', { cx: PX, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: PX, r: 8, class: 'e grip' }), span = svg.add('path', { class: 'e dashed' });
  const push = svg.arrow('d heavy'), jet = svg.arrow('b heavy'), pushText = svg.add('text', { x: 62, y: SEA - 12, class: 'strong middle' }), jetText = svg.add('text', { x: 308, y: 252, class: 'b strong middle' });
  // Where the power goes.
  const good = svg.add('rect', { x: 8, y: 8, height: 16, rx: 3, class: 'd area' }), lost = svg.add('rect', { y: 8, height: 16, rx: 3, class: 'b area' }), parts = [svg.add('text', { x: 8, y: 42, class: 'd' }), svg.add('text', { x: W - 8, y: 42, class: 'b end' })];
  const course = svg.add('text', { x: 8, y: 292 });
  let now;
  /** How quick the water is at [x] meters behind the propeller, inside the stream, as an ideal propeller has it. */
  const along = (x) => now.v + now.w * (1 + x / Math.hypot(x, across / 2));
  /** How wide the stream is there, as a part of the propeller. The same water goes through everywhere. */
  const width = (x) => Math.min(1.9, Math.sqrt((now.v + now.w) / Math.max(along(x), 1e-3)));
  function water() {
    let s = '', f = '';
    const R = across / 2 * M, sign = now.back ? -1 : 1, still = now.v < 0.02, place = (x) => (sign * (x - PX)) / M, GAP = 30;
    for (let y = SEA + 9; y < 254; y += 13) {
      const shift = (drift * now.v * sign * 14 + y * 7.3) % GAP;
      for (let x = 118 + (shift + GAP) % GAP; x < W; x += GAP) { const r = Math.abs(y - CY) / (R * (still ? 1 : width(place(x)))); if (r > 1.04) s += `M${round(x, 1)} ${y}h${round(1 + now.v * 1.1, 1)}`; }
    }
    if (!still) for (const k of R > 34 ? [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84] : [-0.7, -0.24, 0.24, 0.7]) {
      // Dots at equal times: where the water is quicker they are farther apart.
      let x = PX - 92 * sign, t = -(((drift * 1 + (k + 1) * 0.37) % 1) + 1) % 1;
      const dt = 0.02, EACH = 2.1 / 7;
      for (let n = 0, time = t * EACH; n < 900 && x > 90 && x < W + 4; n++) { const u = along(place(x)); time += dt; if (time >= EACH) { time -= EACH; f += `M${round(x, 1)} ${round(CY + k * R * width(place(x)), 1)}h${round(1 + u * 1.1, 1)}`; } x += sign * u * dt * 14; }
    }
    svg.set(slow, { d: s });
    svg.set(fast, { d: f });
    // The blades are twisted: steep near the hub, flat at the tip, as if they screwed through the water.
    const rise = 0.95 * across, order = [0, 1, 2, 3].map((i) => turned + i * TAU / 4);
    order.forEach((a, i) => {
      const [one, two] = [[], []];
      for (let k = 0; k <= 8; k++) {
        const q = 0.16 + 0.84 * k / 8, r = q * R, c = R * 0.34 * Math.sqrt(Math.max(0, 1 - ((q - 0.62) / 0.47) ** 2)) + 1, lean = Math.atan(rise * M / (TAU * r));
        const x = c * Math.sin(lean), side = c * Math.cos(lean) * Math.sin(a);
        // On the near side a blade moves down and its lower edge is in front, toward the ship: so it pushes the water back.
        one.push([PX + x, CY - r * Math.cos(a) - side]); two.unshift([PX - x, CY - r * Math.cos(a) + side]);
      }
      svg.set(blades[i], { d: `M${[...one, ...two].map((p) => p.map((n) => round(n, 1)).join(' ')).join('L')}Z`, style: `fill:color-mix(in srgb, var(--c) ${Math.sin(a) > 0 ? 55 : 28}%, var(--card))` });
    });
  }
  function draw() {
    now = works();
    const R = across / 2 * M, sign = now.back ? -1 : 1;
    let up = '', low = '';
    for (let x = now.back ? PX + 60 : 146; x <= (now.back ? PX + 61 : W) ; x += 8) { const r = R * width(sign * (x - PX) / M); up += `${up ? 'L' : 'M'}${x} ${round(CY - r, 1)}`; low = `L${x} ${round(CY + r, 1)}${low}`; }
    svg.set(tube, { d: now.v > 0.02 && !now.back ? `${up}${low}Z` : '', 'clip-path': `url(#${cut})` });
    water();
    svg.set(course, {}, now.v < 0.02 ? 'The ship lies still' : now.back ? 'The ship runs backward, to the right' : 'The ship runs to the left, and your view with it');
    for (const e of [halo, grip]) svg.set(e, { cy: CY - R });
    svg.set(span, { d: `M${PX} ${CY - R}V${CY + R}` });
    const long = now.pull / 1000 * 1.5;
    if (now.back) push.to(20, SEA - 14, 20 + long, SEA - 14); else push.to(92, SEA - 14, 92 - long, SEA - 14);
    svg.set(pushText, { x: 160, y: SEA - 9, class: 'd strong middle' }, now.v > 0.02 ? `pushes with ${Math.round(now.pull / 1000)} kN` : 'not turning');
    const u = now.v + 2 * now.w;
    if (now.v > 0.02) { if (now.back) jet.to(290, 234, 290 - u * 5, 234); else jet.to(258, 234, 258 + u * 5.5, 234); } else jet.to(0, 0, 0, 0);
    svg.set(jetText, {}, now.v > 0.02 ? `${say(u, 1)} m/s` : '');
    const all = Math.abs(power) / 450 * 344, part = now.v > 0.02 ? now.v / (now.v + now.w) * (now.back ? 0.6 : 1) : 0;
    svg.set(good, { width: all * part });
    svg.set(lost, { x: 8 + all * part, width: all * (1 - part) });
    svg.set(parts[0], {}, power ? `moves the ship: ${Math.round(Math.abs(power) * part)} kW` : '');
    svg.set(parts[1], {}, power ? `stays in the water: ${Math.round(Math.abs(power) * (1 - part))} kW` : '');
  }
  stage.drawn(draw);
  const speed = () => round(now.v * (now.back ? -1 : 1), 1);
  stage.numbers(() => `The ship runs **${say(speed())} m/s** | Propeller [e:${say(across, 1)} m] across`);
  const size = (v) => { across = limit(snap(v, 0.1), 0.6, 2.2); };
  stage.handle({ at: () => [PX, CY - across / 2 * M], way: 'upright', to: (_, y) => size((CY - y) / M * 2), axes: [{ label: 'How large the propeller is', min: 0.6, max: 2.2, step: 0.1, get: () => across, set: size, say: (v) => `${say(v, 1)} meters across` }] });
  stage.slider({ label: 'Engine', min: -150, max: 450, step: 10, get: () => power, set: (v) => { power = v; }, say: (v) => (v ? `${say(Math.abs(v))} kW${v < 0 ? ', turning backward' : ''}` : 'off') });
  stage.motion((s) => { if (!power) return; const q = Math.sign(power) * s; drift += s * 1.9; turned += q * (now.v + now.w) / across * 0.55; water(); });
  const go = (p, d) => () => { power = p; across = d; stage.update(); }, five = () => Math.abs(speed() - 5) <= 0.1;
  return { checks: { five: () => five(), less: () => five() && power <= 250, back: () => speed() <= -1.5 }, solve: { five: go(370, 0.8), less: go(240, 2.1), back: go(-100, 2.1) } };
});
