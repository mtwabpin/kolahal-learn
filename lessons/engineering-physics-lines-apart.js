// How finely a grating tells two wavelengths apart: the beam is pulled wider over more of its lines, and one line on the picture becomes two.
visual('engineering-physics-lines-apart', (stage) => {
  const W = 360, H = 306, LEFT = 20, MM = 10, PER = 100, TOP = 24, TALL = 34, FILM = 104, BASE = 276;
  const PAIRS = [
    { name: 'Sodium', nm: [589.0, 589.6], from: 588.3, to: 590.3, digits: 1, light: '255,200,60' },
    { name: 'Hydrogen', nm: [656.10, 656.28], from: 655.79, to: 656.59, digits: 2, light: '255,70,70' },
  ];
  // How wide the beam is in mm, the order, and which two lines.
  let beam = 2, order = 1, pair = 0;
  const lit = () => Math.round(beam * PER), power = () => order * lit();
  /** What a pair needs: the wavelength divided by the difference. */
  const need = (p = PAIRS[pair]) => (p.nm[0] + p.nm[1]) / 2 / (p.nm[1] - p.nm[0]);
  /** How bright one wavelength is at the place of another: m·N waves between the first and the last line are off by some part. */
  const line = (nm, at) => { const u = Math.PI * power() * (at - nm) / nm; return Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2; };
  const both = (at) => line(PAIRS[pair].nm[0], at) + line(PAIRS[pair].nm[1], at);

  const svg = stage.svg(W, H, 'A grating, a beam of light on a part of it, and below a picture of two lines of light with the curve of their brightness');
  const light = svg.add('rect', { x: LEFT, y: TOP - 14, height: TALL + 28, class: 'b area plain' });
  svg.add('rect', { x: LEFT, y: TOP, width: 32 * MM, height: TALL, rx: 4, class: 'f' });
  let d = '';
  for (let x = LEFT + 5; x < LEFT + 32 * MM; x += 5) d += `M${x} ${TOP + 4}v${TALL - 8}`;
  svg.add('path', { d, class: 'f', style: 'stroke-width:1' });
  const edge = svg.add('line', { y1: TOP - 14, y2: TOP + TALL + 14, class: 'b bold' });
  const grip = [svg.add('circle', { cy: TOP + TALL / 2, r: 8, class: 'b grip' }), svg.add('circle', { cy: TOP + TALL / 2, r: 14, class: 'b halo' })];
  svg.add('rect', { x: LEFT, y: FILM, width: 320, height: 36, style: 'fill:#000;stroke:none' });
  const fade = svg.add('linearGradient', { id: 'film', x1: 0, x2: 1, y1: 0, y2: 0 }), stops = Array.from({ length: 81 }, (_, i) => { const s = svg.add('stop', { offset: round(i / 80, 4) }); fade.append(s); return s; });
  svg.add('rect', { x: LEFT, y: FILM, width: 320, height: 36, style: 'fill:url(#film);stroke:none' });
  svg.add('line', { x1: LEFT, x2: LEFT + 320, y1: BASE, y2: BASE, class: 'axis' });
  const alone = [0, 1].map(() => svg.add('path', { class: 'f dashed' })), curve = svg.add('path', { class: 'c bold' });
  const marks = [0, 1].map(() => svg.add('text', { y: BASE + 20, class: 'middle' }));
  svg.add('text', { x: LEFT + 320, y: BASE + 20, class: 'end' }, 'nm');

  stage.drawn(() => {
    const p = PAIRS[pair], X = (nm) => LEFT + (nm - p.from) / (p.to - p.from) * 320, x = LEFT + beam * MM;
    svg.set(light, { width: beam * MM });
    svg.set(edge, { x1: x, x2: x });
    for (const e of grip) svg.set(e, { cx: x });
    stops.forEach((s, i) => svg.set(s, { style: `stop-color:rgba(${p.light},${Math.min(1, both(p.from + i / 80 * (p.to - p.from))).toFixed(3)})` }));
    const path = (f) => { let way = ''; for (let i = 0; i <= 107; i++) { const nm = p.from + i / 107 * (p.to - p.from); way += `${i ? 'L' : 'M'}${round(X(nm), 1)} ${round(BASE - 56 * f(nm), 1)}`; } return way; };
    alone.forEach((e, i) => svg.set(e, { d: path((nm) => line(p.nm[i], nm)) }));
    svg.set(curve, { d: path(both) });
    marks.forEach((t, i) => svg.set(t, { x: X(p.nm[i]) }, p.nm[i].toFixed(p.digits)));
  });
  // A little less than needed still counts, as 9.8 mm are 980 lines.
  const apart = () => power() >= need() * 0.995;
  stage.numbers(() => `Lit: **${lit()}** lines | $m \\cdot N$ = **${power()}** | ${apart() ? 'two lines' : 'not told apart'}`);
  const set = (n) => { beam = limit(snap(n, 0.1), 1, 32); };
  stage.handle({
    at: () => [LEFT + beam * MM, TOP + TALL / 2], way: 'sideways', to: (x) => set((x - LEFT) / MM),
    axes: [{ label: 'The width of the beam in millimeters', min: 1, max: 32, step: 0.1, get: () => beam, set }],
  });
  stage.choice({ label: 'The order', options: [1, 2, 3].map((m) => `$m = ${m}$`), get: () => order - 1, set: (i) => { order = i + 1; } });
  stage.choice({ label: 'The light', options: PAIRS.map((p) => p.name), get: () => pair, set: (i) => { pair = i; } });
  const go = (b, m, p) => () => { [order, pair] = [m, p]; set(b); stage.update(); };
  return {
    checks: {
      yellow: () => !stage.held && pair === 0 && order === 1 && apart(),
      narrow: () => !stage.held && pair === 0 && order === 2 && apart() && beam <= 5.4,
      heavy: () => !stage.held && pair === 1 && apart(),
    },
    solve: { yellow: go(10.5, 1, 0), narrow: go(5, 2, 0), heavy: go(20, 2, 1) },
  };
});
