// Why a planet is so hard to see: its star outshines it. The finger pulls a dark disc over the star, and planets come out of the glare, unless they are too close to the star or too faint.
visual('earth-worlds-glare', (stage) => {
  // The four planets of HR 8799: distance from the star in AU (NASA Exoplanet Archive), and a direction that is only chosen. The system is 41 parsecs away. At 1 parsec, 1 AU is 1″.
  const PLANETS = [['b', 68, 64], ['c', 38, 196], ['d', 24, 318], ['e', 16.4, 130]], TRUE = 41;
  // The light of a planet against its star: about 1/100 000 for young hot ones in infrared, about 1/1 000 000 000 for an old Jupiter. Both rounded.
  const FAINT = [1e-5, 1e-9], NAMES = ['Young and hot', 'Old and cold'];
  const W = 360, H = 286, CX = 180, CY = 134, SCALE = 62, MASK = 0.3, SHUT = 1e-4; // units for 1″, radius of the disc in ″, what it leaves of the glare
  let disc = [52, 220], far = TRUE, old = 0;
  const shut = () => Math.hypot(disc[0] - CX, disc[1] - CY) < 1;
  /** The glare of the star at [a] arcseconds from it, as a share of its light: a rule like a real telescope's, with chosen numbers. */
  const glare = (a) => 2e-4 / (0.12 + a) ** 2.5 * (shut() ? SHUT : 1);
  const angle = (k) => PLANETS[k][1] / far, FLOOR = 2e-7; // what the sky and the camera add
  /** 0 to 1: how well planet [k] is seen over what is around it. */
  const seen = (k) => (Math.hypot(...spot(k).map((v, i) => v - disc[i])) < MASK * SCALE + 2 ? 0 : limit(Math.log10(FAINT[old] / (glare(angle(k)) + FLOOR)) + 0.3, 0, 1));
  const spot = (k) => { const a = PLANETS[k][2] * TAU / 360, r = angle(k) * SCALE; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; };
  const count = () => PLANETS.filter((_, k) => seen(k) > 0.5).length;

  const svg = stage.svg(W, H, 'A bright star in a telescope, its glare all around, and a dark disk beside it');
  const defs = svg.add('radialGradient', { id: 'worlds-glare-light' }), SVGS = 'http://www.w3.org/2000/svg';
  const stops = Array.from({ length: 13 }, (_, k) => { const s = document.createElementNS(SVGS, 'stop'); s.setAttribute('offset', k / 12); s.setAttribute('stop-color', '#ffe9c4'); defs.append(s); return s; });
  const cut = svg.add('clipPath', { id: 'worlds-glare-clip' });
  cut.append(svg.add('rect', { width: W, height: H, rx: 14 }));
  const scene = svg.group({ 'clip-path': 'url(#worlds-glare-clip)' });
  scene.add('rect', { width: W, height: H, style: 'fill:#0d1024;stroke:none' });
  scene.add('circle', { cx: CX, cy: CY, r: 260, style: 'fill:url(#worlds-glare-light);stroke:none' });
  const rays = scene.add('path', { d: Array.from({ length: 6 }, (_, k) => { const a = (k + 0.5) / 6 * TAU; return `M${CX} ${CY}L${CX + 130 * Math.cos(a)} ${CY + 130 * Math.sin(a)}`; }).join(''), style: 'stroke:#fff1d6;stroke-width:3;stroke-opacity:.5' });
  const core = scene.add('circle', { cx: CX, cy: CY, r: 11, style: 'fill:#fff;stroke:none' });
  const dots = PLANETS.map(() => scene.add('circle', { r: 5, style: 'fill:#ff9d6b;stroke:none' })), names = PLANETS.map(([n]) => scene.add('text', { class: 'middle', style: 'fill:#ffd3bd;stroke:none;font-weight:600' }, n));
  const place = scene.add('circle', { cx: CX, cy: CY, r: MASK * SCALE, style: 'stroke:#14172e;stroke-width:1.5;stroke-dasharray:3 4' });
  const lid = scene.add('circle', { r: MASK * SCALE, style: 'fill:#05060f;stroke:#aab0cc;stroke-width:2' }), mark = scene.add('path', { style: 'stroke:#aab0cc;stroke-width:2' });
  scene.add('path', { d: `M284 ${H - 20}h${SCALE}m0 -5v10m${-SCALE} 0v-10`, style: 'stroke:#c9cee6;stroke-width:1.5' });
  scene.add('text', { x: 284 + SCALE / 2, y: H - 28, class: 'middle', style: 'fill:#c9cee6;stroke:none' }, '1″');
  function draw() {
    // The brightness is shown on a logarithmic scale, as such pictures often are.
    stops.forEach((s, k) => s.setAttribute('stop-opacity', round(limit(Math.log10(glare(k / 12 * 260 / SCALE) / FLOOR) / 4.6, 0, 1), 3)));
    svg.show(rays, !shut()); svg.show(core, !shut()); svg.show(place, !shut());
    PLANETS.forEach((_, k) => {
      const [x, y] = spot(k), v = seen(k), [ux, uy] = [(x - CX) / Math.hypot(x - CX, y - CY), (y - CY) / Math.hypot(x - CX, y - CY)];
      svg.show(dots[k], v > 0.02); svg.show(names[k], v > 0.5);
      svg.set(dots[k], { cx: x, cy: y, 'fill-opacity': v }); svg.set(names[k], { x: x + ux * 16, y: y + uy * 16 + 5 });
    });
    svg.set(lid, { cx: disc[0], cy: disc[1] });
    svg.set(mark, { d: `M${disc[0] - 5} ${disc[1]}h10M${disc[0]} ${disc[1] - 5}v10` });
  }
  stage.drawn(draw);
  const LY = 3.262, many = ['no planet', '1 planet', '2 planets', '3 planets', '4 planets'];
  stage.numbers(() => `**${many[count()]}** to be seen | planet b is ${say(angle(0), 2)}″ from its star`);
  const put = (x, y) => { disc = [limit(x, 20, W - 20), limit(y, 20, H - 62)]; if (Math.hypot(disc[0] - CX, disc[1] - CY) < 12) disc = [CX, CY]; };
  stage.handle({
    at: () => disc, to: put,
    axes: [{ label: 'The dark disk, sideways', min: 20, max: W - 20, step: 8, get: () => disc[0], set: (v) => put(v, disc[1]) }, { label: 'The dark disk, up and down', min: 62, max: H - 20, step: 8, get: () => H - disc[1], set: (v) => put(disc[0], H - v) }],
  });
  stage.slider({ label: 'how far the star is', color: 'e', min: 41, max: 161, step: 4, get: () => far, set: (v) => { far = v; }, say: (v) => `${say(v * LY, 0)} light-years` });
  stage.choice({ label: 'The planets', options: NAMES, get: () => old, set: (k) => { old = k; } });
  const solve = (f, o) => () => { disc = [CX, CY]; far = f; old = o; stage.update(); };
  return {
    checks: { four: () => count() === 4 && !stage.held, lost: () => shut() && old === 0 && count() === 1 && !stage.held, old: () => shut() && old === 1 && !stage.held },
    solve: { four: solve(TRUE, 0), lost: solve(149, 0), old: solve(TRUE, 1) },
  };
});
