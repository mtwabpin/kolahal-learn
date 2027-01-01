// The velocities of a gas as a cloud of dots, each as far from the middle as its molecule is fast. A finger pulls a shell through the cloud: how many dots are in it is the curve of speeds.
visual('physics-many-speeds', (stage) => {
  const R = 8.314, GASES = [{ name: 'Nitrogen', mass: 0.028 }, { name: 'Helium', mass: 0.004 }], COUNT = 700, SHELL = 100, FAST = 2000, W = 360, H = 318, CX = 180, CY = 92, K = 0.085;
  let gas = 0, warm = 300, v = 900;
  // ---- The numbers ----
  const sigma = () => Math.sqrt(R * warm / GASES[gas].mass), peak = () => Math.SQRT2 * sigma();
  const part = (s) => { const a = peak(); return 4 / Math.sqrt(Math.PI) * s * s / a ** 3 * Math.exp(-s * s / a / a); }; // for each m/s
  const within = () => { let sum = 0; for (let k = 0; k < 50; k++) sum += part(Math.max(0, v - SHELL / 2) + (k + 0.5) / 50 * (v + SHELL / 2 - Math.max(0, v - SHELL / 2))); return sum / 50 * (v + SHELL / 2 - Math.max(0, v - SHELL / 2)); };
  let seed = 8;
  const chance = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const bell = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(TAU * chance());
  const cloud = Array.from({ length: COUNT }, () => [bell(), bell(), bell()]).map((p) => ({ p, far: Math.hypot(...p) })); // for a spread of 1, in three directions

  const svg = stage.svg(W, H, 'A cloud of dots, one for the velocity of each molecule, with a shell around its middle, and below it the curve of speeds');
  const cut = svg.add('clipPath', { id: 'many-speeds-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: 184 }));
  const top = svg.group({ 'clip-path': 'url(#many-speeds-cut)' });
  top.add('rect', { x: 0, y: 0, width: W, height: 184, rx: 14, class: 'plain', style: 'fill:var(--tile)' });
  const ring = top.add('circle', { cx: CX, cy: CY, class: 'd' }), rest = top.add('path', { class: 'a', style: 'stroke-width:3.2;stroke-opacity:.55' }), hot = top.add('path', { class: 'd', style: 'stroke-width:5' });
  top.add('path', { d: `M${CX - 5} ${CY}h10M${CX} ${CY - 5}v10`, style: 'stroke:var(--text);stroke-width:2' });
  const plot = stage.plot({ svg, x: [0, FAST], y: [0, 0.0022], box: [14, 196, 346, 288], xStep: 500, yStep: 1, grid: false, xSay: (s) => s === 0 ? '' : s === FAST ? '' : say(s) });
  svg.add('text', { x: 346, y: 304, class: 'end' }, '2000 m/s');
  const strip = plot.area(part, 0, 1, 'd area plain'), curve = plot.curve(part, 'a bold');
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  stage.drawn(() => {
    const s = sigma(), dots = ['', ''];
    for (const { p, far } of cloud) dots[Math.abs(far * s - v) <= SHELL / 2 ? 1 : 0] += `M${(CX + p[0] * s * K).toFixed(1)} ${(CY + p[1] * s * K).toFixed(1)}h0`;
    svg.set(rest, { d: dots[0] }); svg.set(hot, { d: dots[1] });
    svg.set(ring, { r: Math.max(2, v * K), style: `stroke-width:${round(Math.min(SHELL, v + SHELL / 2) * K, 1)};stroke-opacity:.28` });
    curve.redo(part); strip.redo(part, Math.max(0, v - SHELL / 2), Math.min(FAST, v + SHELL / 2));
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(v), cy: plot.Y(part(v)) });
  });
  stage.numbers(() => `[d:shell:] ${say(v)} m/s, ± 50 m/s | **${say(within() * 100, 1)}%** of the molecules`);
  const pull = (s) => { v = limit(snap(s, 20), 0, FAST); };
  stage.handle({ at: () => [plot.X(v), plot.Y(part(v))], to: (x) => pull(plot.xAt(x)), axes: [{ label: 'Speed', min: 0, max: FAST, step: 20, get: () => v, set: pull, say: (s) => `${s} meters per second` }] });
  stage.slider({ label: 'Temperature', color: 'c', min: 300, max: 1200, step: 50, get: () => warm, set: (t) => { warm = t; }, say: (t) => `${t} K` });
  stage.choice({ label: 'Gas', options: GASES.map((g) => g.name), get: () => gas, set: (g) => { gas = g; } });
  const go = (g, t, s) => () => { [gas, warm, v] = [g, t, s]; stage.update(); }, still = () => !stage.held;
  return {
    checks: { most: () => still() && gas === 0 && warm === 300 && Math.abs(v - 422) <= 40, middle: () => still() && gas === 0 && warm === 300 && v <= 60, twice: () => still() && gas === 0 && Math.abs(v - 840) <= 40 && warm >= 1100, light: () => still() && gas === 1 && warm === 300 && Math.abs(v - 1117) <= 60 },
    solve: { most: go(0, 300, 420), middle: go(0, 300, 40), twice: go(0, 1200, 840), light: go(1, 300, 1120) },
  };
});
