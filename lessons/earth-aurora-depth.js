// Northern lights: electrons from space rush down into the air, and how deep they get decides the color. The finger pulls down the lower edge of the light.
// The light of each height is calculated: how much energy the electrons leave there, and how many of the atoms get to shine before a bump takes their energy.
// The air's pressure and make-up are those of the US Standard Atmosphere 1976. It is a night sky in every theme.
visual('earth-aurora-depth', (stage) => {
  let low = 170; // the height where the electrons leave most of their energy, in km
  // Height in km, pressure in Pa, then molecules of nitrogen, of oxygen, and single oxygen atoms in a cubic centimeter.
  const AIR = [[80, 1.05, 3.1e14, 8.5e13, 4e10], [90, 0.184, 5.55e13, 1.48e13, 2.4e11], [100, 0.032, 9.2e12, 2.15e12, 4.3e11], [110, 7.1e-3, 1.64e12, 2.6e11, 2.3e11], [120, 2.54e-3, 3.7e11, 4.4e10, 9.3e10],
    [150, 4.54e-4, 3.1e10, 2.75e9, 1.78e10], [200, 8.47e-5, 2.9e9, 1.9e8, 4.05e9], [250, 2.48e-5, 4.8e8, 2.5e7, 1.4e9], [300, 8.77e-6, 9.6e7, 3.9e6, 5.4e8], [400, 1.45e-6, 4.7e6, 1.25e5, 9.6e7]];
  const air = (h) => { const k = limit(AIR.findIndex((r) => r[0] >= h), 1, AIR.length - 1), [a, b] = [AIR[k - 1], AIR[k]], f = (h - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, i) => v * (b[i + 1] / v) ** f); };
  /** Which part of the excited oxygen atoms gets to shine red (they need about 2 minutes) and green (less than a second). */
  const red = (h) => { const [, n2, o2] = air(h); return 0.0075 / (0.0075 + 2.3e-11 * n2 + 3.4e-11 * o2); };
  const green = (h) => { const [, , o2] = air(h); return 1.26 / (1.26 + 5e-14 * o2); };
  /** How much light of each color a height gives, for electrons that get down to [low]. */
  function glow(h) {
    const [p, n2, o2, o] = air(h), x = p / air(low)[0], left = x * Math.exp(1 - x), all = n2 + o2 + o;
    return { r: left * o / all * red(h) * 2.6, g: left * 2.8e-11 * o / (2.8e-11 * o + 4e-12 * o2 + 0.5) * green(h), v: left * n2 / all * 0.3 };
  }

  const W = 360, H = 330, SOIL = 312, KM = 0.94, Y = (h) => SOIL - h * KM, TOP = 318, ROWS = 48;
  const svg = stage.svg(W, H, 'The night sky from the ground up to 320 kilometers, with northern lights like a curtain');
  const cut = svg.add('clipPath', { id: 'aurora-sky' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  const scene = svg.group({ 'clip-path': 'url(#aurora-sky)' });
  scene.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:#0c1024;stroke:none' });
  for (let k = 0; k < 46; k++) if ((k * 0.618034) % 1 < 0.84) scene.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * 290, r: 0.6 + (k * 0.37) % 1 * 0.9, style: 'fill:#fff;fill-opacity:.7;stroke:none' });
  // The curtain: strips side by side with the same colors, a little higher and lower, and brighter where it is folded.
  const paint = scene.add('linearGradient', { id: 'aurora-paint', x1: 0, x2: 0, y1: 0, y2: 1 });
  const stops = Array.from({ length: ROWS + 1 }, (_, k) => { const s = scene.add('stop', { offset: k / ROWS }); paint.append(s); return s; });
  const [LEFT, WIDE, STRIP] = [20, 268, 4], strips = Array.from({ length: WIDE / STRIP }, (_, k) => {
    const u = k / (WIDE / STRIP - 1), fold = 0.5 + 0.5 * Math.sin(u * 15 + 2.2 * Math.sin(u * 5)), edge = Math.min(1, u * 7, (1 - u) * 7), fine = 0.82 + 0.18 * Math.sin(k * 2.7) * Math.sin(k * 1.3);
    return scene.add('rect', { x: LEFT + k * STRIP, y: Y(TOP) + 5 * Math.sin(u * 7), width: STRIP + 0.6, height: (TOP - 78) * KM, style: 'fill:url(#aurora-paint);stroke:none', 'fill-opacity': round((0.35 + 0.65 * fold) * edge * fine, 3) });
  });
  const rain = Array.from({ length: 6 }, (_, k) => [LEFT + 32 + k * 41, scene.add('path', { style: 'stroke:#fff;stroke-opacity:.5;stroke-width:1.5;stroke-dasharray:2 6' })]);
  for (const h of [100, 200, 300]) {
    scene.add('path', { d: `M${W - 56} ${Y(h)}h10`, style: 'stroke:#fff;stroke-opacity:.6' });
    scene.add('text', { x: W - 6, y: Y(h) + (h === 300 ? 5 : 5), class: 'end', style: 'stroke:none;fill:#dfe4f7' }, h === 300 ? '300' : String(h));
  }
  scene.add('text', { x: W - 6, y: Y(300) - 12, class: 'end', style: 'stroke:none;fill:#dfe4f7' }, 'km');
  scene.add('path', { d: `M0 ${SOIL + 1}L40 ${SOIL - 3}L74 ${SOIL - 7}L96 ${SOIL - 3}L150 ${SOIL - 1}L196 ${SOIL - 6}L226 ${SOIL - 2}L290 ${SOIL - 5}L${W} ${SOIL}V${H}H0Z`, style: 'fill:#26324a;stroke:none' });
  // An airplane, 11 km up: this is how low people fly.
  scene.add('path', { d: `M62 ${Y(13)}h13M69 ${Y(13) - 3}l-4 6M63 ${Y(13)}l-2 -3`, style: 'stroke:#fff;stroke-width:1.6;stroke-linecap:round' });
  scene.add('text', { x: 82, y: Y(13) + 3, style: 'stroke:none;fill:#dfe4f7' }, 'airplane');
  const MID = LEFT + WIDE / 2, line = scene.add('path', { style: 'stroke:#fff;stroke-opacity:.75;stroke-dasharray:3 5' });
  const grip = [scene.add('circle', { cx: MID, r: 14, style: 'stroke:#fff;stroke-opacity:.8;stroke-width:1.5' }), scene.add('circle', { cx: MID, r: 8, style: 'fill:#fff;stroke:#0c1024;stroke-width:3' })];

  function draw() {
    const list = stops.map((_, k) => glow(TOP - k / ROWS * (TOP - 78))), most = Math.max(...list.map((l) => Math.max(l.r, l.g, l.v)));
    list.forEach(({ r, g, v }, k) => {
      const [R, G, V] = [r, g, v].map((x) => x / most), rgb = [R * 255 + G * 60 + V * 205, R * 38 + G * 255 + V * 60, R * 70 + G * 125 + V * 235], top = Math.max(...rgb, 1), a = Math.min(1, R + G + V) ** 0.6;
      svg.set(stops[k], { style: `stop-color:rgb(${rgb.map((c) => Math.round(c / top * 255)).join(' ')});stop-opacity:${round(a, 3)}` });
    });
    for (const [x, p] of rain) svg.set(p, { d: `M${x} 0V${Y(low)}` });
    svg.set(line, { d: `M${LEFT - 12} ${Y(low)}H${LEFT + WIDE + 12}` });
    for (const g of grip) svg.set(g, { cy: Y(low) });
  }
  stage.drawn(draw);
  const part = (v) => say(v * 100, 0);
  stage.numbers(() => `stopped at ${low} km | oxygen that shines: [c:red] ${part(red(low))}%, [d:green] ${part(green(low))}%`);
  const put = (v) => { low = Math.round(limit(v, 90, 260)); };
  stage.handle({
    at: () => [MID, Y(low)], way: 'upright', to: (x, y) => put((SOIL - y) / KM),
    axes: [{ label: 'How far down the electrons get', min: 90, max: 260, step: 1, get: () => low, set: put, say: (v) => `${v} kilometers above the ground` }],
  });
  const solve = (v) => () => { put(v); stage.update(); };
  return {
    checks: { red: () => low >= 235 && !stage.held, green: () => low >= 105 && low <= 125 && !stage.held, purple: () => low <= 93 && !stage.held },
    solve: { red: solve(250), green: solve(114), purple: solve(90) },
  };
});
