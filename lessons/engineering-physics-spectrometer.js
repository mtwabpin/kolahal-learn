// A spectrometer seen from above: light falls on a grating, and a telescope is turned around it to find where each color goes.
visual('engineering-physics-spectrometer', (stage) => {
  const W = 360, H = 312, X = 180, Y = 288, ARC = 160, DEG = Math.PI / 180, FIELD = 42, MOST = 75;
  const LAMPS = [['Hydrogen', [434.0, 486.1, 656.3]], ['Mercury', [435.8, 546.1, 578.0]], ['White', null]], LINES = [300, 600];
  let lamp = 0, grating = 0, arm = 0;
  /** Where light of that many nanometers goes in order m, in degrees, or NaN when there is no such order. */
  const angle = (nm, m) => Math.asin(m * nm * LINES[grating] / 1e6) / DEG;
  /** About the color of light of one wavelength, as parts of red, green and blue. */
  const color = (w) => {
    const c = w < 380 || w > 750 ? [0, 0, 0] : w < 440 ? [0.55, 0.15, 1] : w < 490 ? [Math.max(0, 0.55 - (w - 440) / 40), 0.15 + (w - 440) / 59, 1] : w < 510 ? [0, 1, (510 - w) / 20] : w < 580 ? [(w - 510) / 70, 1, 0] : w < 645 ? [1, (645 - w) / 65, 0] : [1, 0.05, 0.05];
    const edge = w < 420 ? (w - 380) / 40 : w > 690 ? (750 - w) / 60 : 1;
    return c.map((v) => v * Math.max(0, edge));
  };
  const rgb = (c) => `rgb(${c.map((v) => Math.round(255 * Math.min(1, v)))})`;

  const svg = stage.svg(W, H, 'A grating with light from below, colored beams that leave it at certain angles, a telescope that turns around it, and above what is seen in the telescope');
  svg.add('rect', { x: 10, y: 8, width: 340, height: 60, rx: 12, style: 'fill:#000;stroke:none' });
  const clip = svg.add('clipPath', { id: 'eyepiece' });
  clip.append(svg.add('rect', { x: 10, y: 8, width: 340, height: 60, rx: 12 }));
  const seen = svg.group({ 'clip-path': 'url(#eyepiece)' });
  svg.add('path', { d: 'M180 8v10M180 58v10', style: 'stroke:#fff;stroke-width:2' });
  const place = (r, deg) => [X + r * Math.sin(deg * DEG), Y - r * Math.cos(deg * DEG)];
  const [ax, ay] = place(ARC, -MOST), [bx, by] = place(ARC, MOST);
  svg.add('path', { d: `M${ax} ${ay}A${ARC} ${ARC} 0 0 1 ${bx} ${by}`, class: 'grid' });
  for (let a = -70; a <= 70; a += 10) {
    const [p, q] = place(ARC, a), [r, s] = place(ARC - 6, a);
    svg.add('line', { x1: p, y1: q, x2: r, y2: s, class: 'axis' });
    if (Math.abs(a) === 30 || Math.abs(a) === 60) { const [t, u] = place(ARC + 15, a); svg.add('text', { x: t, y: u + 4, class: 'middle' }, `${Math.abs(a)}°`); }
  }
  svg.add('rect', { x: X - 26, y: Y, width: 52, height: H - Y, class: 'f area plain' });
  const beams = svg.group();
  const ticks = svg.add('path', { class: 'f bold' });
  const tube = svg.group();
  tube.add('path', { d: `M-9 -104V-132H9V-104Z`, class: 'e area bold' });
  tube.add('path', { d: `M0 -12V-104`, class: 'e dashed' });
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];

  let made = '';
  /** The beams change only with the lamp and the grating. */
  function beam() {
    if (made === `${lamp} ${grating}`) return;
    made = `${lamp} ${grating}`;
    beams.clear();
    const list = LAMPS[lamp][1] ?? Array.from({ length: 16 }, (_, i) => 400 + i * 20);
    for (let m = -5; m <= 5; m++) {
      for (const nm of m ? list : [0]) {
        const a = angle(nm, m);
        if (!(Math.abs(a) <= 88)) continue;
        const [x, y] = place(ARC - 10, a);
        beams.add('line', { x1: X, y1: Y, x2: x, y2: y, class: m ? '' : 'f bold', style: m ? `stroke:${rgb(color(nm))};stroke-width:2.5;stroke-opacity:${[0, 0.95, 0.5, 0.25, 0.15, 0.15][Math.abs(m)]}` : null });
      }
    }
    let d = '';
    for (let x = X - 26, by = grating ? 3.25 : 6.5; x <= X + 26.1; x += by) d += `M${round(x)} ${Y - 5}v10`;
    svg.set(ticks, { d });
  }
  function eye() {
    seen.clear();
    const at = (deg) => X + (deg - arm) * FIELD;
    if (Math.abs(arm) < 5) seen.add('line', { x1: at(0), x2: at(0), y1: 8, y2: 68, style: 'stroke:#fff;stroke-width:5' });
    for (let m = -5; m <= 5; m++) {
      if (!m) continue;
      for (const nm of LAMPS[lamp][1] ?? []) {
        const a = angle(nm, m);
        if (Math.abs(a - arm) < 4.5) seen.add('line', { x1: at(a), x2: at(a), y1: 8, y2: 68, style: `stroke:${rgb(color(nm))};stroke-width:3.5` });
      }
    }
    if (LAMPS[lamp][1]) return;
    // White light: at each angle the colors of all orders that go there.
    for (let x = 10; x < 350; x += 5) {
      const s = Math.abs(Math.sin((arm + (x + 2.5 - X) / FIELD) * DEG)) * 1e6 / LINES[grating], c = [1, 2, 3, 4, 5].map((m) => color(s / m));
      const sum = [0, 1, 2].map((i) => c.reduce((n, k) => n + k[i], 0));
      if (Math.max(...sum) > 0.02) seen.add('rect', { x, y: 8, width: 5.5, height: 60, style: `stroke:none;fill:${rgb(sum)}` });
    }
  }
  stage.drawn(() => {
    beam();
    eye();
    tube.root.setAttribute('transform', `translate(${X} ${Y}) rotate(${arm})`);
    const [x, y] = place(ARC - 10, arm);
    for (const e of grip) svg.set(e, { cx: x, cy: y });
  });
  stage.numbers(() => `Telescope at **${say(Math.abs(arm), 1)}°** | $\\sin \\theta$ ${is(Math.sin(Math.abs(arm) * DEG), 3)}`);
  const turn = (a) => { arm = limit(snap(a, 0.1), -MOST, MOST); };
  /** With a finger the last half degree goes by itself, to the middle of a line. */
  const swing = (x, y) => {
    const a = Math.atan2(x - X, Math.max(1, Y - y)) / DEG;
    turn(a);
    let best = 0.7;
    for (let m = -5; m <= 5; m++) for (const nm of LAMPS[lamp][1] ?? []) { const b = angle(nm, m); if (Math.abs(b) <= MOST && Math.abs(b - a) < best) { best = Math.abs(b - a); arm = round(b, 1); } }
  };
  stage.handle({
    at: () => place(ARC - 10, arm), to: swing,
    axes: [{ label: 'The angle of the telescope in degrees', min: -MOST, max: MOST, step: 0.1, get: () => arm, set: turn }],
  });
  stage.choice({ label: 'The lamp', options: LAMPS.map(([n]) => n), get: () => lamp, set: (i) => { lamp = i; } });
  stage.choice({ label: 'The grating', options: LINES.map((n) => `${n} lines per mm`), get: () => grating, set: (i) => { grating = i; } });
  const red = (m) => !stage.held && lamp === 0 && Math.abs(Math.abs(arm) - angle(656.3, m)) < 0.25;
  const go = (m, which = grating) => () => { lamp = 0; grating = which; turn(angle(656.3, m)); stage.update(); };
  return {
    checks: { first: () => red(1), second: () => red(2), finer: () => grating === 1 && red(1) },
    solve: { first: go(1), second: go(2), finer: go(1, 1) },
  };
});
