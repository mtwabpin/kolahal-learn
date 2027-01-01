// A beam of sunlight of one width falls on the round Earth. The finger moves the beam up and down the globe, and below, the ground under it shows over how much of it the light spreads.
visual('earth-slant-beam', (stage) => {
  const W = 360, H = 326, CX = 236, CY = 102, R = 92, GROUND = 296, WIDE = 66, DEG = 360 / TAU, RAYS = 12; // WIDE: units for the 10 m of the beam, seen across
  let off = 38, sun = 0; // degrees on the globe from the place where the Sun is overhead, north is positive; and how far north that place is
  const spread = (a) => 1 / Math.cos(a / DEG), lat = () => off + sun;
  const words = (v) => (Math.round(v) ? `${Math.abs(Math.round(v))}° ${v > 0 ? 'north' : 'south'}` : 'the equator');

  const svg = stage.svg(W, H, 'The Earth from the side with a beam of sunlight on it. Below, the ground under the beam, much larger');
  const clip = svg.add('clipPath', { id: 'slant-globe' });
  clip.append(svg.add('circle', { cx: CX, cy: CY, r: R }));
  for (let k = 0; k < 9; k++) svg.add('path', { d: `M52 ${18 + k * 21}H${CX}`, class: 'b', style: 'stroke-width:1;stroke-opacity:.3' });
  svg.add('circle', { cx: CX, cy: CY, r: R, style: 'fill:var(--card);stroke:none' });
  const globe = svg.group({ 'clip-path': 'url(#slant-globe)' });
  globe.add('circle', { cx: CX, cy: CY, r: R, class: 'a area plain' });
  // The lines of latitude are seen from the side, so they are straight, and lean with the Earth.
  const turned = globe.group(), X = (k) => CX - Math.cos(k / DEG) * R;
  for (const k of [-60, -30, 0, 30, 60]) turned.add('path', { d: `M${X(k)} ${CY - Math.sin(k / DEG) * R}H${2 * CX - X(k)}`, style: `stroke:var(--text);stroke-opacity:${k ? 0.35 : 0.8};stroke-width:${k ? 1 : 2}` });
  globe.add('path', { d: `M${CX} ${CY - R}A${R} ${R} 0 0 1 ${CX} ${CY + R}Z`, style: 'fill:#0b1020;fill-opacity:.55;stroke:none' });
  svg.add('circle', { cx: CX, cy: CY, r: R, style: 'stroke:var(--text);stroke-width:1.5' });
  const axis = svg.add('path', { style: 'stroke:var(--text);stroke-width:2;stroke-linecap:round' });
  const names = [['N', 1], ['S', -1]].map(([n, s]) => [svg.add('text', { class: 'middle strong', style: 'fill:var(--text)' }, n), s]);
  svg.add('text', { x: 200, y: CY + 5, class: 'middle', style: 'fill:var(--text)' }, 'day');
  svg.add('text', { x: 282, y: CY + 5, class: 'middle', style: 'fill:#fff;stroke:none' }, 'night');
  const beam = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.55' }), patch = svg.add('path', { class: 'b', style: 'stroke-width:6' });
  const halo = svg.add('circle', { cx: 30, r: 15, class: 'b halo' }), grip = svg.add('circle', { cx: 30, r: 9, class: 'b grip' });

  svg.add('rect', { x: 0, y: GROUND, width: W, height: H - GROUND, class: 'd area plain' });
  svg.add('path', { d: `M0 ${GROUND}H${W}`, class: 'd bold' });
  const light = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.25' }), rays = svg.add('path', { class: 'b', style: 'stroke-width:1.6' }), dots = svg.add('path', { class: 'b solid plain' });
  const lit = svg.add('path', { class: 'b', style: 'stroke-width:5' }), wide = svg.add('text', { y: GROUND + 20, class: 'middle strong', style: 'fill:var(--text)' });
  const note = svg.add('text', { x: 8, y: 216, style: 'fill:var(--text)' });

  function draw() {
    const a = off / DEG, y = CY - Math.sin(a) * R, half = 7;
    const edge = (k) => CX - Math.sqrt(Math.max(0, R * R - (CY - k) ** 2));
    svg.set(turned.root, { transform: `rotate(${-sun} ${CX} ${CY})` });
    const [ax, ay] = [Math.sin(sun / DEG), Math.cos(sun / DEG)];
    svg.set(axis, { d: `M${CX - ax * R} ${CY - ay * R}l${-ax * 10} ${-ay * 10}M${CX + ax * R} ${CY + ay * R}l${ax * 10} ${ay * 10}` });
    for (const [t, s] of names) svg.set(t, { x: CX - s * ax * (R - 16), y: CY - s * ay * (R - 16) + 5 });
    const top = Math.max(y - half, CY - R), low = Math.min(y + half, CY + R);
    svg.set(beam, { d: `M30 ${top}H${edge(top)}A${R} ${R} 0 0 0 ${edge(low)} ${low}H30Z` });
    svg.set(patch, { d: `M${edge(top)} ${top}A${R} ${R} 0 0 0 ${edge(low)} ${low}` });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    // The ground: the same rays, as far apart across as ever, and at the angle at which the Sun stands.
    const s = Math.abs(off) / DEG, long = WIDE * spread(off), from = W / 2 - long / 2, lean = Math.tan(s), up = 62, skew = Math.min(up * lean, 400), rise = skew / (lean || 1);
    const line = (k) => { const x = from + long * (k + 0.5) / RAYS; return `M${round(x, 1)} ${GROUND - 3}l${round(-(lean ? skew : 0), 1)} ${round(-(lean ? rise : up), 1)}`; };
    svg.set(rays, { d: Array.from({ length: RAYS }, (_, k) => line(k)).join('') });
    svg.set(light, { d: `M${from} ${GROUND}h${long}l${-skew} ${-up}h${-long}Z` });
    svg.set(dots, { d: Array.from({ length: RAYS }, (_, k) => `M${round(from + long * (k + 0.5) / RAYS - 3, 1)} ${GROUND - 2}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z`).join('') });
    svg.set(lit, { d: `M${from} ${GROUND}h${long}` });
    svg.set(wide, { x: W / 2 }, `${say(10 * spread(off), 1)} m of ground`);
    svg.set(note, {}, '10 m of sunlight, seen close up');
  }
  stage.drawn(draw);
  stage.numbers(() => `At **${words(lat())}** | noon Sun ${90 - Math.abs(off)}° high | each m² gets ${Math.round(100 / spread(off))}% of full sunlight`);
  const put = (v) => { off = Math.round(limit(v, Math.max(-77, -90 - sun), Math.min(77, 90 - sun))); };
  stage.handle({
    at: () => [30, CY - Math.sin(off / DEG) * R], way: 'upright', to: (x, y) => put(Math.asin(limit((CY - y) / R, -0.99, 0.99)) * DEG),
    axes: [{ label: 'Where on the Earth the beam falls', min: -77, max: 77, step: 1, get: () => off, set: put, say: () => `${words(lat())}, ${say(10 * spread(off), 1)} meters of ground` }],
  });
  stage.choice({ label: 'The day', options: ['March', 'June', 'December'], get: () => (sun > 0 ? 1 : sun < 0 ? 2 : 0), set: (k) => { const at = lat(); sun = [0, 23, -23][k]; put(at - sun); } });
  const solve = (o, s) => () => { [off, sun] = [o, s]; stage.update(); };
  return {
    checks: { steep: () => !stage.held && Math.abs(off) <= 3, half: () => !stage.held && Math.abs(Math.abs(off) - 60) <= 1, june: () => !stage.held && sun > 0 && Math.abs(off) <= 2 },
    solve: { steep: solve(0, 0), half: solve(60, 0), june: solve(0, 23) },
  };
});
