// Light through one slit, seen from above, and the screen behind it. Two things are moved: a jaw of the slit, and a point on the screen.
// For that point twelve arrows, one for each part of the slit, are put one after another: where they close to a ring it is dark.
visual('engineering-physics-one-slit', (stage) => {
  const W = 360, H = 316, MID = 180, SCREEN = 76, SLIT = 292, MM = 4.2, JAW = 200, PARTS = 12, STEP = 9, LIGHT = [255, 92, 104];
  // The slit in mm, and the point on the screen in mm from the middle. The light has 650 nm, and the screen is 2 m away.
  let wide = 0.1, spot = 6;
  /** How many waves longer the way from one edge of the slit is than from the other: a · sin θ ÷ λ. */
  const waves = (mm) => wide * mm / 1.3;
  const bright = (w) => (Math.abs(w) < 1e-6 ? 1 : (Math.sin(Math.PI * w) / (Math.PI * w)) ** 2);

  const g = stage.canvas(W, H), ROWS = 54, COLS = 180, small = document.createElement('canvas');
  g.canvas.setAttribute('aria-hidden', 'true');
  [small.width, small.height] = [COLS, ROWS];
  const pen = small.getContext('2d'), cells = pen.createImageData(COLS, ROWS);
  const svg = stage.svg(W, H, 'Light comes from below through a slit and spreads to a screen above. The screen has a wide bright stripe in the middle and faint ones beside it');
  svg.root.style.cssText = 'position:absolute;inset:0;height:100%';
  svg.add('line', { x1: 8, x2: W - 8, y1: 60, y2: 60, class: 'grid' });
  const curve = svg.add('path', { class: 'c bold' }), walls = [0, 1].map(() => svg.add('line', { y1: SLIT, y2: SLIT, class: 'f', style: 'stroke-width:8;stroke-linecap:butt' }));
  const way = svg.add('line', { x1: MID, y1: SLIT, y2: SCREEN, class: 'b dashed' });
  svg.add('text', { x: 10, y: 178 }, '12 parts of the slit');
  const sum = svg.add('line', { class: 'b', style: 'stroke-width:8;stroke-opacity:.6' }), chain = Array.from({ length: PARTS }, () => svg.arrow('c'));
  const jaw = [svg.add('circle', { cy: SLIT, r: 8, class: 'e grip' }), svg.add('circle', { cy: SLIT, r: 14, class: 'e halo' })];
  const point = [svg.add('circle', { cy: SCREEN, r: 8, class: 'b grip' }), svg.add('circle', { cy: SCREEN, r: 14, class: 'b halo' })];

  let known = '';
  function light() {
    const color = stage.color('c');
    if (known !== `${wide} ${color}`) {
      known = `${wide} ${color}`;
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      const c = pen.getImageData(0, 0, 1, 1).data, start = wide * JAW * wide / 1.3;
      for (let j = 0, k = 0; j < ROWS; j++) {
        // Near the slit the light is as wide as the slit, and far away its angle counts.
        const up = 1 - j / (ROWS - 1), scale = up * MM + (1 - up) * start;
        for (let i = 0; i < COLS; i++, k += 4) {
          [cells.data[k], cells.data[k + 1], cells.data[k + 2]] = c;
          cells.data[k + 3] = 200 * bright(waves((i * 2 + 1 - MID) / scale)) ** 0.5;
        }
      }
      pen.putImageData(cells, 0, 0);
    }
    g.clear();
    g.drawImage(small, 0, SCREEN, W, SLIT - SCREEN);
    g.globalAlpha = 0.5;
    g.fillStyle = color;
    g.fillRect(8, SLIT, W - 16, H - SLIT);
    g.globalAlpha = 1;
    g.fillStyle = '#000';
    g.fillRect(8, SCREEN - 10, W - 16, 20);
    const s = g.createLinearGradient(8, 0, W - 8, 0);
    // The faint stripes are shown brighter than they are, as the eye sees them.
    for (let i = 0; i <= 100; i++) s.addColorStop(i / 100, `rgba(${LIGHT},${(bright(waves((8 + i / 100 * (W - 16) - MID) / MM)) ** 0.42).toFixed(3)})`);
    g.fillStyle = s;
    g.fillRect(8, SCREEN - 10, W - 16, 20);
  }
  stage.drawn(() => {
    light();
    let d = '';
    for (let x = 8; x <= W - 8; x += 4) d += `${d ? 'L' : 'M'}${x} ${round(60 - 50 * bright(waves((x - MID) / MM)), 1)}`;
    svg.set(curve, { d });
    const half = wide * JAW, x = MID + spot * MM;
    svg.set(walls[0], { x1: 8, x2: MID - half });
    svg.set(walls[1], { x1: MID + half, x2: W - 8 });
    for (const e of jaw) svg.set(e, { cx: MID + half + 8 });
    for (const e of point) svg.set(e, { cx: x });
    svg.set(way, { x2: x });
    // Each part's wave is a little later than the one before, so its arrow is turned a little more.
    const turn = TAU * waves(spot) / PARTS, at = [[0, 0]];
    for (let i = 0; i < PARTS; i++) { const a = turn * (i - (PARTS - 1) / 2); at.push([at[i][0] + STEP * Math.cos(a), at[i][1] + STEP * Math.sin(a)]); }
    const ys = at.map((p) => p[1]), X = 70 - at[PARTS][0] / 2, Y = 228 - (Math.min(...ys) + Math.max(...ys)) / 2;
    chain.forEach((a, i) => a.to(X + at[i][0], Y + at[i][1], X + at[i + 1][0], Y + at[i + 1][1], 5));
    svg.set(sum, { x1: X, y1: Y, x2: X + at[PARTS][0], y2: Y + at[PARTS][1] });
  });
  stage.numbers(() => `Slit: **${say(wide, 3)} mm** | Edges differ by ${say(Math.abs(waves(spot)), 2)} λ | Middle stripe: ≈ ${say(2.6 / wide, 0)} mm`);
  const open = (n) => { wide = limit(snap(n, 0.005), 0.04, 0.2); }, look = (n) => { spot = limit(snap(n, 0.5), -38, 38); };
  /** With a finger the last bit goes by itself, to the middle of a dark place or of a faint stripe. */
  const pull = (n) => {
    look(n);
    for (const w of [0, 1, 1.43, 2, 2.46, 3]) for (const s of [-1, 1]) { const p = s * w * 1.3 / wide; if (Math.abs(p - n) < 1 && Math.abs(p) <= 38) spot = p; }
  };
  stage.handle({
    at: () => [MID + spot * MM, SCREEN], way: 'sideways', to: (x) => pull((x - MID) / MM),
    axes: [{ label: 'The point on the screen, in millimeters to the right', min: -38, max: 38, step: 0.5, get: () => spot, set: look }],
  });
  stage.handle({
    at: () => [MID + wide * JAW + 8, SLIT], way: 'sideways', to: (x) => open((x - 8 - MID) / JAW),
    axes: [{ label: 'The width of the slit in millimeters', min: 0.04, max: 0.2, step: 0.005, get: () => wide, set: open }],
  });
  const near = (w, by) => !stage.held && Math.abs(Math.abs(waves(spot)) - w) <= by;
  return {
    checks: { dark: () => near(1, 0.05), side: () => near(1.43, 0.07), wider: () => !stage.held && Math.abs(wide - 0.05) < 0.002 },
    solve: {
      dark: () => { pull(1.3 / wide); stage.update(); },
      side: () => { pull(1.43 * 1.3 / wide); stage.update(); },
      wider: () => { open(0.05); stage.update(); },
    },
  };
});
