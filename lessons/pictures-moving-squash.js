// A ball of clay that bounces. A finger pulls its corner in two pictures, falling and landing, and the amount of clay is measured. On the right it bounces with these shapes.
visual('pictures-moving-squash', (stage) => {
  const W = 360, H = 304, CX = 112, FLOOR = 274, D = 100, NAMES = ['It lands', 'It falls'], WIDE = [44, 204], TALL = [44, 200];
  let size = [[D, D], [D, D]], pose = 0, t = -1, before = '';
  const amount = (i = pose) => size[i][0] * size[i][1] / D / D;

  const svg = stage.svg(W, H, 'A ball of clay with a corner to pull, and beside it the same ball bouncing');
  svg.add('path', { d: `M250 ${FLOOR}H352`, class: 'bold', style: 'stroke:var(--text)' });
  const floor = svg.add('path', { d: `M4 ${FLOOR}H222`, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('rect', { x: 250, y: 8, width: 102, height: FLOOR - 8, rx: 8, class: 'f area plain', style: 'fill-opacity:.12' });
  const clip = `same${Math.random().toString(36).slice(2)}`;
  const cut = svg.add('clipPath', { id: clip });
  cut.append(svg.add('rect', { x: 4, y: 4, width: 220, height: FLOOR - 4 }));
  const same = svg.add('path', { class: 'd bold dashed', style: 'fill:none', 'clip-path': `url(#${clip})` }), round_ = svg.add('circle', { cx: CX, cy: FLOOR - D / 2, r: D / 2, class: 'f dashed bold', style: 'fill:none' });
  // All corners that leave as much clay as the round ball has.
  svg.set(same, { d: `M${Array.from({ length: 41 }, (_, k) => WIDE[0] + (WIDE[1] - WIDE[0]) * k / 40).map((w) => `${round(CX + w / 2, 1)} ${round(FLOOR - D * D / w, 1)}`).join('L')}` });
  const shape = (g) => ({ ball: g.add('ellipse', { class: 'e solid plain' }), band: g.add('path', { style: 'fill:none;stroke:var(--card);stroke-width:3;stroke-opacity:.8' }) });
  const put = (s, x, low, w, h) => { svg.set(s.ball, { cx: x, cy: low - h / 2, rx: w / 2, ry: h / 2 }); svg.set(s.band, { d: `M${round(x - w * 0.47, 1)} ${round(low - h * 0.66, 1)}Q${round(x, 1)} ${round(low - h * 0.36, 1)} ${round(x + w * 0.47, 1)} ${round(low - h * 0.66, 1)}` }); };
  const big = shape(svg), box = svg.add('rect', { class: 'e dashed', style: 'fill:none;stroke-opacity:.7' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.5' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const small = [0, 1, 2].map(() => shape(svg.group({ opacity: 0.45 }))), flying = shape(svg);

  // The bounce on the right: 0 at the floor, 1 at the top. It is round at the top, long when it is fast, and flat for a moment on the floor.
  const HIT = 0.16, AIR = 0.84, S = 0.44, mix = (a, b, p) => a + (b - a) * p;
  function bounce(s) {
    const u = s % (HIT + AIR);
    if (u < HIT) { const p = Math.sin(Math.PI * u / HIT); return [0, mix(D, size[0][0], p), mix(D, size[0][1], p)]; }
    const q = (u - HIT) / AIR, fast = Math.sin(Math.PI * limit(Math.abs(2 * q - 1), 0, 1)) ** 0.8; // round at the floor and at the top, longest in between
    return [4 * q * (1 - q), mix(D, size[1][0], fast), mix(D, size[1][1], fast)];
  }
  const show = (s, [up, w, h]) => put(s, 301, FLOOR - 1 - up * 178, w * S, h * S);
  const run = stage.motion((s) => { t += s; if (t > 4 * (HIT + AIR)) { t = -1; run.rest(); } draw(); }, { go: false });
  const play = () => { t = HIT + AIR / 2; run.go(); };
  function draw() {
    const key = size.join(), still = t < 0 || stage.held;
    if (before && before !== key && !stage.calm && !stage.held) play();
    if (!stage.held || !before) before = key;
    const [w, h] = size[pose];
    svg.show(floor, pose === 0); // it is in the air when it falls
    put(big, CX, FLOOR - 1, w, h);
    svg.set(box, { x: CX - w / 2, y: FLOOR - h, width: w, height: h });
    for (const e of grip) svg.set(e, { cx: CX + w / 2, cy: FLOOR - h });
    [[1, D, D], [0.5, ...size[1]], [0, ...size[0]]].forEach((x, i) => show(small[i], x));
    for (const e of [flying.ball, flying.band]) svg.show(e, !still);
    if (!still) show(flying, bounce(t));
  }
  const set = (w, h) => { size[pose] = [limit(snap(w, 2), ...WIDE), limit(snap(h, 2), ...TALL)]; };
  stage.drawn(draw);
  stage.handle({
    at: () => [CX + size[pose][0] / 2, FLOOR - size[pose][1]], to: (x, y) => set((x - CX) * 2, FLOOR - y),
    axes: [{ label: 'How wide', min: WIDE[0], max: WIDE[1], step: 2, get: () => size[pose][0], set: (v) => set(v, size[pose][1]), say: (v) => `${say(v)}%` }, { label: 'How tall', min: TALL[0], max: TALL[1], step: 2, get: () => size[pose][1], set: (v) => set(size[pose][0], v), say: (v) => `${say(v)}%` }],
  });
  stage.numbers(() => `tall ${say(size[pose][1])}% | wide ${say(size[pose][0])}% | clay **${Math.round(amount() * 100)}%**`);
  stage.choice({ label: 'The picture', options: NAMES, get: () => pose, set: (i) => { pose = i; } });
  stage.buttons([['Play', play]]);
  const full = (i) => Math.abs(amount(i) - 1) <= 0.08;
  const go = (i, w, h) => () => { pose = i; size[i] = [w, h]; stage.update(); };
  return {
    checks: { lost: () => !stage.held && pose === 0 && size[0][1] <= 64 && amount(0) <= 0.75, flat: () => !stage.held && pose === 0 && size[0][1] <= 72 && full(0), long: () => !stage.held && pose === 1 && size[1][1] >= 125 && full(1) },
    solve: { lost: go(0, 100, 50), flat: go(0, 180, 56), long: go(1, 72, 140) },
    test: { amount, bounce },
  };
});
