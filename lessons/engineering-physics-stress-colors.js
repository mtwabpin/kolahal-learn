// A strip of clear plastic with a hole, between two crossed polarizing filters. Where it is pulled apart it turns light, so the stress is seen as
// bands. The stress around the hole is Kirsch's answer for a wide plate.
visual('engineering-physics-stress-colors', (stage) => {
  const W = 360, H = 236, STRIP = [22, 52, 228, 130], MID = [136, 117], HOLE = 17, CELL = 2, AREA = 300, FRINGE = 7 / 6, MOST = 900, PULL = [272, 72];
  // The pull in newtons, the light, and the place of the ring from the middle of the hole.
  let force = 100, white = false, ring = [-76, -34];
  const stress = () => force / AREA; // in MPa, far from the hole: 50 mm by 6 mm
  /** How much the two main stresses differ at a place, as a multiple of the stress far away. 0 in the hole. */
  function times(x, y) {
    const r = Math.hypot(x, y);
    if (r < HOLE * 0.999) return 0;
    const q = (HOLE / r) ** 2, c = (x * x - y * y) / (r * r), s = 2 * x * y / (r * r);
    const out = (1 - q) / 2 + (1 - 4 * q + 3 * q * q) / 2 * c, round = (1 + q) / 2 - (1 + 3 * q * q) / 2 * c, slide = -(1 + 2 * q - 3 * q * q) / 2 * s;
    return Math.sqrt((out - round) ** 2 + 4 * slide ** 2);
  }
  const wide = STRIP[2] / CELL, tall = STRIP[3] / CELL, know = new Float32Array(wide * tall);
  for (let j = 0, k = 0; j < tall; j++) for (let i = 0; i < wide; i++, k++) know[k] = times((i + 0.5) * CELL + STRIP[0] - MID[0], (j + 0.5) * CELL + STRIP[1] - MID[1]);

  // The color for each number of waves, 0 to 9: light of one wavelength gets through as sin², and white light is the sum over its colors.
  const STEPS = 3600, LOOK = [false, true].map((all) => {
    const list = all ? [[440, 0.1, 0, 1], [470, 0, 0.35, 1], [500, 0, 0.9, 0.5], [530, 0.2, 1, 0], [560, 0.7, 1, 0], [590, 1, 0.75, 0], [620, 1, 0.3, 0], [650, 0.9, 0, 0]] : [[589, 1, 0.78, 0.25]];
    const sum = [1, 2, 3].map((c) => (all ? list.reduce((n, l) => n + l[c], 0) : 1)), out = new Uint8Array((STEPS + 1) * 3);
    for (let n = 0; n <= STEPS; n++) for (let c = 0; c < 3; c++) out[n * 3 + c] = 255 * (list.reduce((v, l) => v + l[c + 1] * Math.sin(Math.PI * n / 400 * 589 / l[0]) ** 2, 0) / sum[c]) ** 0.8;
    return out;
  });
  const g = stage.canvas(W, H), small = document.createElement('canvas');
  g.canvas.setAttribute('aria-hidden', 'true');
  [small.width, small.height] = [wide, tall];
  const pen = small.getContext('2d'), cells = pen.createImageData(wide, tall);
  const svg = stage.svg(W, H, 'A strip of plastic with a hole is pulled to the right. Bands of light and dark lie around the hole');
  svg.root.style.cssText = 'position:absolute;inset:0;height:100%';
  svg.add('path', { d: `M${STRIP[0]} ${STRIP[1]}h${STRIP[2]}M${STRIP[0]} ${STRIP[1] + STRIP[3]}h${STRIP[2]}`, style: 'stroke:#8d89a6;stroke-width:2' });
  svg.add('circle', { cx: MID[0], cy: MID[1], r: HOLE, style: 'fill:#000;stroke:#8d89a6;stroke-width:2' });
  for (const x of [STRIP[0] - 10, STRIP[0] + STRIP[2]]) svg.add('rect', { x, y: STRIP[1] - 8, width: 10, height: STRIP[3] + 16, rx: 3, class: 'f solid plain' });
  const spring = svg.add('path', { class: 'e bold' }), grip = [svg.add('circle', { cy: MID[1], r: 8, class: 'e grip' }), svg.add('circle', { cy: MID[1], r: 14, class: 'e halo' })];
  const label = svg.add('text', { y: MID[1] - 24, class: 'e strong middle' });
  const spot = [['#000', 6], ['#fff', 3]].map(([c, w]) => svg.add('circle', { r: 10, style: `stroke:${c};stroke-width:${w}` }));

  const at = () => PULL[0] + 14 + force / MOST * PULL[1] * 0.75;
  stage.drawn(() => {
    const look = LOOK[Number(white)], n = stress() / FRINGE * 400;
    for (let k = 0; k < know.length; k++) {
      const i = Math.min(STEPS, Math.round(know[k] * n)) * 3;
      cells.data[4 * k] = look[i];
      cells.data[4 * k + 1] = look[i + 1];
      cells.data[4 * k + 2] = look[i + 2];
      cells.data[4 * k + 3] = 255;
    }
    pen.putImageData(cells, 0, 0);
    g.clear();
    g.fillStyle = '#000';
    g.fillRect(STRIP[0] - 10, 22, STRIP[2] + 20, 190);
    g.drawImage(small, ...STRIP);
    const x = at(), from = STRIP[0] + STRIP[2] + 10;
    let d = `M${from} ${MID[1]}`;
    for (let i = 1; i < 10; i++) d += `L${round(from + (x - from) * i / 10, 1)} ${MID[1] + (i % 2 ? -7 : 7)}`;
    svg.set(spring, { d: `${d}L${round(x, 1)} ${MID[1]}` });
    for (const e of grip) svg.set(e, { cx: x });
    svg.set(label, { x: 312 }, `${force} N`);
    for (const e of spot) svg.set(e, { cx: MID[0] + ring[0], cy: MID[1] + ring[1] });
  });
  stage.numbers(() => { const k = times(...ring), s = k * stress(); return `Far from the hole: ${say(stress(), 2)} MPa | In the ring: **${say(s, 2)} MPa**, delay ${say(s / FRINGE, 1)} λ`; });
  const pull = (n) => { force = limit(snap(n, 10), 0, MOST); };
  /** The ring stays on the strip, and at the rim when the finger is over the hole. */
  const move = (x, y, near = 0) => {
    const a = limit(x, -104, 104), b = limit(y, -58, 58), r = Math.hypot(a, b);
    ring = r < HOLE + near ? (r < 1 ? [0, -HOLE] : [a / r * HOLE, b / r * HOLE]) : [a, b];
  };
  stage.handle({
    at: () => [MID[0] + ring[0], MID[1] + ring[1]], to: (x, y) => move(x - MID[0], y - MID[1], 4), // a finger near the rim is at the rim
    axes: [
      { label: 'The ring, to the right of the hole', min: -104, max: 104, step: 1, get: () => ring[0], set: (v) => move(v, ring[1]) },
      { label: 'The ring, above the hole', min: -58, max: 58, step: 1, get: () => -ring[1], set: (v) => move(ring[0], -v) },
    ],
  });
  stage.handle({
    at: () => [at(), MID[1]], way: 'sideways', to: (x) => pull((x - PULL[0] - 14) / PULL[1] / 0.75 * MOST),
    axes: [{ label: 'The pull in newtons', min: 0, max: MOST, step: 10, get: () => force, set: pull }],
  });
  stage.choice({ label: 'The light', options: ['One color', 'White light'], get: () => Number(white), set: (i) => { white = i === 1; } });
  return {
    checks: {
      wave: () => !stage.held && !white && Math.abs(force - 350) <= 20,
      most: () => !stage.held && times(...ring) >= 2.8,
      bear: () => !stage.held && Math.abs(force - 600) <= 20,
    },
    solve: {
      wave: () => { white = false; pull(350); stage.update(); },
      most: () => { move(0, -HOLE); stage.update(); },
      bear: () => { pull(600); stage.update(); },
    },
  };
});
