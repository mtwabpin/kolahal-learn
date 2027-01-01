// A magnet is brought to a ball that hangs on a thread. Aluminum leans toward it, bismuth away from it, iron jumps to it. Below is what the
// small magnets inside do.
visual('engineering-physics-three-answers', (stage) => {
  const W = 360, H = 292, HANG = 118, ROOF = 14, THREAD = 118, R = 18, REST = ROOF + THREAD, NEAR = 148, FAR = 262, COLS = 9, ROWS = 3;
  const METALS = [['Aluminum', 16], ['Bismuth', -34], ['Iron', 0]]; // how far the ball moves, in px, at full strength
  let kind = 0, pole = FAR, clings = false, kept = 0;
  /** How strong the field is at the ball's place, from 0 to 1. */
  const field = () => (1 + (pole - HANG - R) / 22) ** -2;
  /** How far the ball is from under its hook. */
  const aside = () => (kind === 2 ? (clings ? pole - R - HANG : 0) : METALS[kind][1] * field());
  function move(x) {
    pole = limit(x, NEAR, FAR);
    if (kind !== 2) return;
    if (pole - HANG - R < 42) { clings = true; kept = 1; } else if (pole - HANG - R > 62) clings = false;
  }
  const svg = stage.svg(W, H, 'A metal ball on a thread, a magnet beside it, and the small magnets inside the ball');
  svg.add('path', { d: `M${HANG - 40} ${ROOF}H${HANG + 40}`, class: 'f heavy' });
  svg.add('path', { d: `M${HANG} ${ROOF}V${REST}`, class: 'f dashed' });
  svg.add('circle', { cx: HANG, cy: REST, r: R, class: 'f dashed' });
  const thread = svg.add('path', { class: 'f bold' }), ball = svg.add('circle', { r: R, class: 'b area bold' }), name = svg.add('text', { x: HANG, y: REST + 38, class: 'b strong middle' });
  const magnet = svg.group();
  magnet.add('rect', { x: 0, y: -19, width: 44, height: 38, rx: 3, class: 'c area bold' });
  magnet.add('rect', { x: 44, y: -19, width: 44, height: 38, rx: 3, class: 'a area bold' });
  magnet.add('text', { x: 11, y: 5, class: 'c strong middle' }, 'N');
  magnet.add('text', { x: 72, y: 5, class: 'a strong middle' }, 'S');
  magnet.add('circle', { cx: 40, r: 14, class: 'e halo' });
  magnet.add('circle', { cx: 40, r: 8, class: 'e grip' });
  const PX = 30, PY = 204, CW = 300 / COLS, CH = 24;
  svg.add('rect', { x: PX, y: PY, width: 300, height: ROWS * CH + 6, rx: 10, class: 'b area', style: 'fill-opacity:.1' });
  const needles = Array.from({ length: COLS * ROWS }, () => {
    const g = svg.group();
    g.add('path', { d: 'M0 -3.5L10 0L0 3.5Z', class: 'c solid plain' });
    g.add('path', { d: 'M0 -3.5L-10 0L0 3.5Z', class: 'a solid plain' });
    return g;
  });
  const dots = Array.from({ length: COLS * ROWS }, (_, i) => svg.add('circle', { cx: PX + (i % COLS + 0.5) * CW, cy: PY + 3 + (Math.floor(i / COLS) + 0.5) * CH, r: 3, class: 'f solid plain' }));

  function draw() {
    const dx = aside(), x = HANG + dx, y = ROOF + Math.sqrt(THREAD ** 2 - dx ** 2), s = field();
    svg.set(thread, { d: `M${HANG} ${ROOF}L${round(x, 1)} ${round(y, 1)}` });
    svg.set(ball, { cx: x, cy: y });
    svg.set(name, {}, METALS[kind][0]);
    svg.set(magnet.root, { transform: `translate(${round(pole, 1)} ${REST})` });
    needles.forEach((g, i) => {
      const col = i % COLS, line = Math.floor(i / COLS), px = PX + (col + 0.5) * CW, py = PY + 3 + (line + 0.5) * CH;
      let turn = 180, grow = 1;
      if (kind === 1) { turn = 0; grow = limit(s * 1.9, 0, 1); } else {
        // In iron a whole region has one direction; in aluminum each atom its own. The field comes from the N pole, so it points to the left.
        const own = TAU * (((kind === 2 ? Math.floor(col / 3) * 2 + (line > 0) : i) * 0.618034 + 0.13) % 1), pull = kind === 2 ? (clings ? 30 : kept * 1.3) : s * 2.4;
        turn = Math.atan2(Math.sin(own), Math.cos(own) - pull) * 360 / TAU;
      }
      svg.set(g.root, { transform: `translate(${round(px, 1)} ${py}) rotate(${round(turn, 1)}) scale(${round(grow, 3)})` });
      svg.show(g, grow > 0.15);
      svg.show(dots[i], kind === 1 && grow <= 0.15);
    });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [pole + 40, REST], way: 'sideways', to: (x) => move(x - 40),
    axes: [{ label: 'The magnet\'s place', min: NEAR, max: FAR, step: 6, get: () => pole, set: move, say: (v) => `${say((v - HANG - R) / 2, 0)} mm from the ball` }],
  });
  stage.numbers(() => {
    const near = pole - HANG - R < 60;
    if (kind === 2) return clings ? 'it clings to the magnet | all regions agree' : kept ? 'the magnet is gone | **the regions still agree in part**' : 'nothing yet | the regions cancel out';
    return kind ? `χ ≈ −0.00017 | ${near ? '**it moves away**' : 'it hangs straight'}` : `χ ≈ 0.00002 | ${near ? '**it leans toward the magnet**' : 'it hangs straight'}`;
  });
  const choose = (i) => { if (i !== kind) { kind = i; clings = false; kept = 0; move(pole); } };
  stage.choice({ label: 'The metal', options: METALS.map(([n]) => n), get: () => kind, set: choose });
  const near = () => pole - HANG - R < 24;
  return {
    checks: { leans: () => kind === 0 && near(), away: () => kind === 1 && near(), keeps: () => kind === 2 && kept > 0 && pole > 230 },
    solve: {
      leans: () => { choose(0); move(NEAR); stage.update(); }, away: () => { choose(1); move(NEAR); stage.update(); },
      keeps: () => { choose(2); move(NEAR); move(FAR); stage.update(); },
    },
    film: { keeps: async (f) => { await f.set(1, 2); await f.set(0, NEAR); await f.set(0, FAR); } },
  };
});
