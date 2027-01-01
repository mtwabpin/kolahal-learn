// A chain with an end that can't be left: snakes and ladders on 24 squares with one die. In each square stands how many throws it still takes from there on
// average, worked out for the whole board whenever an end of the snake or of the ladder is pulled. Below, how many games still go on after each throw.
visual('statistics-chain-snakes', (stage) => {
  const W = 360, H = 314, COLS = 6, LAST = 24, CELL = [58.5, 58.5], EDGE = [4.5, 2], FLOOR = 294, HIGH = 46, THROWS = 30;
  let snake = [16, 7], ladder = [4, 11]; // from, to
  /** Where somebody stands who comes to a square. Past the last one the game is over too. */
  const land = (s) => (s >= LAST ? LAST : s === snake[0] ? snake[1] : s === ladder[0] ? ladder[1] : s);
  /** Throws still to go from each square: one, and the average of the six squares ahead. Put in again and again until nothing changes. */
  function left() {
    const e = Array(LAST + 1).fill(0);
    for (let k = 0; k < 400; k++) for (let s = LAST - 1; s > 0; s--) { let sum = 0; for (let d = 1; d <= 6; d++) sum += e[land(s + d)]; e[s] = 1 + sum / 6; }
    return e;
  }
  /** The share of games that still go on after 0, 1, 2 … throws. */
  function going() {
    let at = Array(LAST + 1).fill(0);
    at[1] = 1;
    return Array.from({ length: THROWS + 1 }, (_, n) => {
      if (n) { const next = Array(LAST + 1).fill(0); at.forEach((v, s) => { if (s === LAST) next[s] += v; else if (v) for (let d = 1; d <= 6; d++) next[land(s + d)] += v / 6; }); at = next; }
      return 1 - at[LAST];
    });
  }
  const mean = () => left()[1];

  const svg = stage.svg(W, H, 'A board of 24 squares with a snake and a ladder, and below it bars for the games that still go on after each throw');
  const corner = (s) => { const row = Math.floor((s - 1) / COLS), k = (s - 1) % COLS; return [EDGE[0] + (row % 2 ? COLS - 1 - k : k) * CELL[0], EDGE[1] + (3 - row) * CELL[1]]; };
  const spot = (s) => { const [x, y] = corner(s); return [x + 41, y + 21]; };
  const square = (x, y) => { const c = limit(Math.floor((x - EDGE[0]) / CELL[0]), 0, COLS - 1), row = 3 - limit(Math.floor((y - EDGE[1]) / CELL[1]), 0, 3); return row * COLS + (row % 2 ? COLS - 1 - c : c) + 1; };
  const cells = Array.from({ length: LAST }, (_, i) => { const [x, y] = corner(i + 1); return svg.add('rect', { x: x + 1, y: y + 1, width: CELL[0] - 2, height: CELL[1] - 2, rx: 6, class: 'b area plain' }); });
  const rails = svg.add('path', { class: 'd', style: 'stroke-width:3.500;stroke-opacity:.55' }), body = svg.add('path', { class: 'c', style: 'stroke-width:10;stroke-opacity:.45' });
  const names = cells.map((_, i) => { const [x, y] = corner(i + 1); return [svg.add('text', { x: x + 6, y: y + 16, style: 'font-size:12px' }, i + 1), svg.add('text', { x: x + 6, y: y + 49, class: 'strong' })]; });
  const ends = ['c', 'c', 'd', 'd'].map((c, i) => [svg.add('circle', { r: 13, class: `${c} halo` }), svg.add('circle', { r: i % 2 ? 6.5 : 8.5, class: `${c} grip` })]);
  const eyes = svg.add('path', { style: 'stroke:var(--card);stroke-width:3' });
  const bars = svg.add('path', { class: 'f area', style: 'stroke-width:1' }), X = (n) => 8 + n * 11;
  svg.add('line', { x1: 6, x2: 354, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (const n of [0, 5, 10, 15, 20, 25, 30]) svg.add('text', { x: X(n) + 5, y: FLOOR + 16, class: 'middle' }, n);
  svg.add('text', { x: 352, y: FLOOR - 30, class: 'end' }, 'games that still go on');
  svg.add('text', { x: 352, y: FLOOR - 14, class: 'end' }, 'after so many throws');

  function draw() {
    const e = left();
    cells.forEach((c, i) => {
      const s = i + 1, gone = s === snake[0] || s === ladder[0];
      svg.set(c, { class: `${s === LAST ? 'd' : s === 1 ? 'e' : 'b'} area${s === 1 || s === LAST ? ' bold' : ' plain'}`, style: `fill-opacity:${s === LAST ? 0.35 : gone ? 0.03 : round(0.05 + 0.05 * e[s], 2)}` });
      // Nobody stays at the head of the snake or at the foot of the ladder.
      svg.set(names[i][1], {}, s === LAST ? 'end' : gone ? '' : e[s].toFixed(1));
    });
    const [h, t] = snake.map(spot), long = Math.hypot(t[0] - h[0], t[1] - h[1]), [ux, uy] = [(t[0] - h[0]) / long, (t[1] - h[1]) / long], waves = Math.max(2, Math.round(long / 30));
    let d = `M${h[0]} ${h[1]}`;
    for (let k = 0; k < waves; k++) { const m = (k + 0.5) / waves * long, z = (k + 1) / waves * long, side = k % 2 ? -13 : 13; d += `Q${round(h[0] + ux * m - uy * side, 1)} ${round(h[1] + uy * m + ux * side, 1)} ${round(h[0] + ux * z, 1)} ${round(h[1] + uy * z, 1)}`; }
    svg.set(body, { d });
    svg.set(eyes, { d: `M${h[0] - 3} ${h[1] - 1}h0M${h[0] + 3} ${h[1] - 1}h0` });
    const [f, g] = ladder.map(spot), far = Math.hypot(g[0] - f[0], g[1] - f[1]), [vx, vy] = [(g[0] - f[0]) / far, (g[1] - f[1]) / far], rungs = Math.round(far / 13), at = (a, b) => `${round(f[0] + vx * a - vy * b, 1)} ${round(f[1] + vy * a + vx * b, 1)}`;
    svg.set(rails, { d: `M${at(0, 7)}L${at(far, 7)}M${at(0, -7)}L${at(far, -7)}${Array.from({ length: rungs }, (_, k) => `M${at((k + 0.5) / rungs * far, 7)}L${at((k + 0.5) / rungs * far, -7)}`).join('')}` });
    [...snake, ...ladder].forEach((s, i) => { for (const c of ends[i]) svg.set(c, { cx: spot(s)[0], cy: spot(s)[1] }); });
    svg.set(bars, { d: going().map((v, n) => (v > 0.002 ? `M${X(n)} ${FLOOR}v${-round(v * HIGH, 1)}h9V${FLOOR}Z` : '')).join('') });
  }
  stage.drawn(draw);
  stage.numbers(() => `from the start ${is(mean(), 1)} throws on average | longer than 20 throws: ${going()[20] < 0.01 ? 'under 1' : say(going()[20] * 100, 0)}%`);
  /** The head of the snake is above its tail, the foot of the ladder below its top, and no two ends are on one square. */
  const fits = (sn, la) => sn[0] > sn[1] && la[0] < la[1] && new Set([...sn, ...la]).size === 4 && sn[0] < LAST && sn[1] >= 1 && la[0] > 1 && la[1] <= LAST;
  const put = (i, s) => { const sn = [...snake], la = [...ladder]; (i < 2 ? sn : la)[i % 2] = s; if (fits(sn, la)) [snake, ladder] = [sn, la]; };
  const LABELS = ['Head of the snake', 'Tail of the snake', 'Foot of the ladder', 'Top of the ladder'], now = (i) => (i < 2 ? snake : ladder)[i % 2];
  LABELS.forEach((label, i) => stage.handle({
    at: () => spot(now(i)), to: (x, y) => put(i, square(x - 12, y + 7)),
    // An arrow key goes over a square that is taken to the next free one.
    axes: [{ label, min: 1, max: LAST, step: 1, get: () => now(i), set: (v) => { const way = Math.sign(v - now(i)); for (let s = v; way && s >= 1 && s <= LAST; s += way) { const before = now(i); put(i, s); if (now(i) !== before) break; } }, say: (v) => `square ${v}` }],
  }));
  const go = (sn, la) => () => { snake = sn; ladder = la ?? ladder; stage.update(); };
  return {
    checks: { tail: () => !stage.held && snake[1] === 1, long: () => !stage.held && mean() >= 8.5, help: () => !stage.held && mean() <= 6.5 && snake[0] - snake[1] >= 12 },
    solve: { tail: go([16, 1]), long: go([23, 1]), help: go([23, 1], [7, 24]) },
  };
});
