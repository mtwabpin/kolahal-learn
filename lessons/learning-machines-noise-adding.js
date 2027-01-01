// Picture and noise are mixed. How much of each is a point on a quarter circle, as the squares of the two shares always make 1.
visual('learning-machines-noise-adding', (stage) => {
  const N = 16, CELL = 11, SIDE = N * CELL, TOP = 20, OX = 214, OY = 196, R = 122, SMALL = 3, STEP = 3; // STEP: degrees
  const CAT = ['................', '..#..........#..', '..##........##..', '..###......###..', '..############..', '..############..', '.##############.', '.###..####..###.', '.###..####..###.', '.##############.',
    '.######..######.', '.##############.', '..####....####..', '...##########...', '.....######.....', '................'];
  const flat = CAT.flatMap((r) => [...r].map((c) => (c === '#' ? 1 : -1))), mean = flat.reduce((s, v) => s + v, 0) / flat.length, wide = Math.sqrt(flat.reduce((s, v) => s + (v - mean) ** 2, 0) / flat.length);
  const clean = flat.map((v) => (v - mean) / wide); // with the average 0 and the spread 1, as the noise has them
  let angle = 0, seed = 5, gone = false; // angle: 0 for the picture alone, 90 for noise alone. gone: whether it was all noise before
  /** Normally distributed noise, the same for the same seed. */
  function noise(from) {
    let s = from * 48271 % 2147483647;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 9; i++) r();
    return clean.map(() => Math.sqrt(-2 * Math.log(r())) * Math.cos(TAU * r()));
  }
  let dust = noise(seed);
  const a = () => Math.cos(angle * TAU / 360), b = () => Math.sin(angle * TAU / 360);

  const svg = stage.svg(360, 254, 'A picture with noise on it, and beside it a quarter circle with a point that says how much of the picture and how much noise is in it');
  const board = (x, y, cell, edge) => {
    svg.add('rect', { x: x - 1, y: y - 1, width: N * cell + 2, height: N * cell + 2, rx: 3, class: edge });
    return clean.map((_, i) => svg.add('rect', { x: x + i % N * cell, y: y + Math.floor(i / N) * cell, width: cell + 0.2, height: cell + 0.2, class: 'plain' }));
  };
  const paint = (cells, list) => list.forEach((v, i) => { const c = Math.round(limit(128 + v * 55, 0, 255)); svg.set(cells[i], { style: `fill:rgb(${c},${c},${c})` }); });
  const big = board(2, TOP, CELL, ''), pure = board(OX - 24, 12, SMALL, 'b bold'), plain = board(OX + R - 27, OY + 9, SMALL, 'a bold');
  svg.add('text', { x: OX + 32, y: 30, class: 'b' }, 'noise');
  svg.add('text', { x: OX + R - 34, y: OY + 45, class: 'a end' }, 'picture');
  svg.add('path', { d: `M${OX} ${OY - R}A${R} ${R} 0 0 1 ${OX + R} ${OY}`, class: 'f' });
  const guide = svg.add('path', { class: 'f dashed' });
  svg.add('path', { d: `M${OX} ${OY - R}V${OY}H${OX + R}`, class: 'axis' });
  const legs = ['a heavy', 'b heavy'].map((c) => svg.add('line', { class: c })), shares = [svg.add('text', { class: 'a strong middle' }), svg.add('text', { class: 'b strong end' })];
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => [OX + a() * R, OY - b() * R];
  paint(plain, clean);
  stage.drawn(() => {
    paint(big, clean.map((v, i) => a() * v + b() * dust[i]));
    paint(pure, dust);
    const [x, y] = at();
    svg.set(legs[0], { x1: OX, y1: OY, x2: x, y2: OY });
    svg.set(legs[1], { x1: OX, y1: OY, x2: OX, y2: y });
    svg.set(guide, { d: `M${x} ${OY}V${y}H${OX}` });
    svg.set(shares[0], { x: OX + a() * R / 2, y: OY + 19 }, a() > 0.25 ? say(a(), 2) : '');
    svg.set(shares[1], { x: OX - 5, y: OY - b() * R / 2 + 5 }, b() > 0.15 ? say(b(), 2) : '');
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const turn = (v) => { angle = limit(snap(v, STEP), 0, 90); if (angle === 90) gone = true; };
  stage.handle({
    at, to: (x, y) => turn(Math.atan2(Math.max(0, OY - y), Math.max(0.001, x - OX)) * 360 / TAU),
    axes: [{ label: 'From the picture to noise', min: 0, max: 90, step: STEP, get: () => angle, set: turn, say: () => `${say(a(), 2)} picture and ${say(b(), 2)} noise` }],
  });
  stage.numbers(() => `[a:${say(a(), 2)}] · picture + [b:${say(b(), 2)}] · noise | squares: ${say(a() ** 2, 2)} + ${say(b() ** 2, 2)} = 1`);
  stage.buttons([['Other noise', () => { dust = noise(++seed); }]]);
  const still = (test) => () => !stage.held && test(), put = (v) => () => { turn(v); stage.update(); };
  return {
    checks: { same: still(() => angle === 45), end: still(() => angle === 90), back: still(() => gone && a() >= 0.2 && a() <= 0.6) },
    solve: { same: put(45), end: put(90), back: () => { gone = true; put(69)(); } },
    film: { back: async (film) => { await film.set(0, 90); await film.set(0, 69); await film.wait(0.5); } },
  };
});
