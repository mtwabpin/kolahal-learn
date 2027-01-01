// Light comes in wave trains. It is split in two, and one part takes a detour: only where the two parts of the same train still meet do they interfere.
visual('engineering-physics-interference-trains', (stage) => {
  // How many waves long a train is. The third source is two lamps: nothing in one knows of the other.
  // The light on the screen is yellow in every theme, as a sodium lamp is.
  const SOURCES = [['Lamp', 10], ['Laser', 100], ['Two lamps', 10]], MOST = 12;
  let kind = 0, detour = 0, tried = 0, drawn = -1;
  /** The contrast of the stripes: the part of the time in which a train meets itself. */
  const contrast = () => (kind === 2 ? 0 : Math.max(0, 1 - detour / SOURCES[kind][1]));
  /** How bright the middle of the screen is, 0 to 1. */
  const light = () => (1 + contrast() * Math.cos(TAU * detour)) / 2;

  const W = 360, H = 318, L = 14, LEFT = 8, RIGHT = 352, TALL = 15, ROW = [44, 104, 194], HOLD = 138, GRIP = 76, svg = stage.svg(W, H, 'Two rows of wave trains, the lower one shifted, what both make together, and the stripes on a screen');
  // Where each train begins in its swing is a matter of chance, and so are the numbers here.
  const PHASE = [0.13, 0.62, 0.28, 0.91, 0.47, 0.74], OTHER = [0.55, 0.05, 0.8, 0.33, 0.68, 0.2], COLOR = ['d', 'a', 'c', 'd'];
  const clip = svg.add('clipPath', { id: 'trains-view' });
  clip.append(svg.add('rect', { x: LEFT, y: 0, width: RIGHT - LEFT, height: H }));
  const bands = svg.group({ 'clip-path': 'url(#trains-view)' }), waves = svg.group({ 'clip-path': 'url(#trains-view)' });
  const rows = [0, 1].map(() => COLOR.map(() => waves.add('path', { class: 'bold' }))), sum = waves.add('path', { class: 'b bold' });
  [['first part', 18], ['second part, after its detour', 78], ['both together', 167]].forEach(([words, y], i) => { rows.names = [...(rows.names ?? []), svg.add('text', { x: LEFT, y }, words)]; });
  const path = svg.add('path', { class: 'e bold' });
  const grip = [svg.add('circle', { cy: HOLD, r: 8, class: 'e grip' }), svg.add('circle', { cy: HOLD, r: 14, class: 'e halo' })];
  // One stripe that repeats, from bright to bright. 7 of them are as wide as the screen.
  const STOPS = 12, STRIPE = (RIGHT - LEFT) / 7, shade = svg.add('linearGradient', { id: 'trains-stripes', gradientUnits: 'userSpaceOnUse', spreadMethod: 'repeat', y1: 0, y2: 0 });
  const stops = Array.from({ length: STOPS + 1 }, (_, i) => { const s = svg.add('stop', { offset: i / STOPS, style: 'stop-color:#ffc53d' }); shade.append(s); return s; });
  const TOP = 240, screen = { x: LEFT, y: TOP, width: RIGHT - LEFT, height: 52, rx: 8 };
  svg.add('rect', { ...screen, style: 'fill:#000;stroke:none' });
  svg.add('rect', { ...screen, style: 'fill:url(#trains-stripes);stroke:none' });
  svg.add('path', { d: `M${W / 2} ${TOP - 4}l-6 -9h12zM${W / 2} ${TOP + 56}l-6 9h12z`, class: 'f solid plain' });
  svg.add('text', { x: LEFT, y: TOP + 68 }, 'stripes on a screen');
  svg.add('text', { x: W / 2 + 14, y: TOP + 68 }, 'middle');

  const long = () => SOURCES[kind][1] * L;
  /** Where the first train begins. The laser's are so long that no end is in the picture. */
  const first = () => (kind === 1 ? -500 : 22);
  /** Row i at a place x: its height, and which train is there. */
  function wave(i, x) {
    const u = x - first() - (i ? detour * L : 0), n = Math.floor(u / long()) + 1, into = u - (n - 1) * long(), list = i && kind === 2 ? OTHER : PHASE;
    // A train starts and ends within half a wave.
    const edge = Math.min(1, into / (L / 2), (long() - into) / (L / 2));
    return [edge * Math.sin(TAU * (into / L + (kind === 1 ? 0.13 : list[(n + 6) % 6]))), n];
  }
  /** A path of short pieces through the heights of f, from a to b. */
  function trace(f, y, a = LEFT, b = RIGHT) {
    let d = '';
    for (let x = a; x < b + 1.75; x += 1.75) { const at = Math.min(x, b); d += `${d ? 'L' : 'M'}${round(at, 1)} ${round(y - TALL * f(at), 1)}`; }
    return d;
  }
  function draw() {
    // The first row stays as it is while the detour changes.
    for (const i of drawn === kind ? [1] : [0, 1]) {
      COLOR.forEach((c, n) => {
        const from = Math.max(LEFT, first() + (i ? detour * L : 0) + (n - 1) * long()), to = Math.min(RIGHT, first() + (i ? detour * L : 0) + n * long()), on = from < to;
        svg.show(rows[i][n], on);
        if (on) svg.set(rows[i][n], { d: trace((x) => wave(i, x)[0], ROW[i], from, to), class: `${i && kind === 2 ? 'f' : c} bold` });
      });
    }
    drawn = kind;
    bands.clear();
    // Where a train meets itself.
    if (kind < 2) for (let n = 0; n < 4; n++) {
      const a = first() + (n - 1) * long() + detour * L, b = first() + n * long();
      if (b > a + 1) bands.add('rect', { x: a, y: ROW[0] - 20, width: b - a, height: ROW[1] - ROW[0] + 40, rx: 6, class: `${COLOR[n]} plain`, style: 'fill:var(--c);fill-opacity:.16' });
    }
    svg.set(rows.names[0], {}, kind === 2 ? 'lamp 1' : 'first part');
    svg.set(rows.names[1], {}, kind === 2 ? 'lamp 2' : 'second part, after its detour');
    svg.set(sum, { d: trace((x) => 0.7 * (wave(0, x)[0] + wave(1, x)[0]), ROW[2]) });
    const x = GRIP + detour * L;
    svg.set(path, { d: `M${GRIP} ${HOLD - 7}V${HOLD + 7}M${GRIP} ${HOLD}H${x}` });
    for (const e of grip) svg.set(e, { cx: x });
    const bright = W / 2 - detour * STRIPE;
    svg.set(shade, { x1: round(bright, 2), x2: round(bright + STRIPE, 2) });
    stops.forEach((s, i) => svg.set(s, { 'stop-opacity': round((1 + contrast() * Math.cos(TAU * i / STOPS)) / 2, 3) }));
  }
  stage.drawn(draw);
  const words = () => { const v = contrast(), i = light(); return v < 0.06 ? 'no stripes' : i > 0.5 + v * 0.35 ? 'bright' : i < 0.5 - v * 0.35 ? 'dark' : 'in between'; };
  stage.numbers(() => `[e:Detour] ${say(detour, 1)} waves | Contrast ${say(contrast() * 100, 0)}% | Middle: **${words()}**`);
  const pull = (n) => { const v = snap(limit(n, 0, MOST), 0.1); if (kind === 2) tried += Math.abs(v - detour); detour = v; };
  stage.handle({
    at: () => [GRIP + detour * L, HOLD], way: 'sideways', to: (x) => pull((x - GRIP) / L),
    axes: [{ label: 'The detour, in waves', min: 0, max: MOST, step: 0.1, get: () => detour, set: pull, say: (n) => `${say(n, 1)} waves` }],
  });
  stage.choice({ label: 'The light', options: SOURCES.map(([n]) => n), get: () => kind, set: (i) => { if (i !== kind) tried = 0; kind = i; } });
  const solve = (k, n) => () => { kind = k; if (k === 2) tried = 3; detour = n; stage.update(); };
  return {
    checks: {
      dark: () => kind === 0 && detour < 6 && light() < 0.5 - contrast() * 0.45,
      gone: () => kind === 0 && detour >= 9.95,
      laser: () => kind === 1 && detour >= 9.95,
      lamps: () => kind === 2 && tried >= 2,
    },
    solve: { dark: solve(0, 0.5), gone: solve(0, 10.5), laser: solve(1, 10.5), lamps: solve(2, 6) },
    film: { lamps: async (film) => { await film.set(1, 2); await film.set(0, 5); } },
  };
});
