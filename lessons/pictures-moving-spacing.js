// A ball comes down in six pictures. A finger pulls the ball in the four in between, and the gaps between them make it light or heavy.
visual('pictures-moving-spacing', (stage) => {
  const W = 360, H = 304, SQ = 10, TOP = 24, N = 6, TALL = 25, WIDE = 59, COL = 31, BALL = 11, RATE = 12;
  let at = [0, 3, 10, 13, 21, TALL], clock = -1, before = '';
  const gaps = () => at.slice(1).map((v, i) => v - at[i]);
  const Y = (v) => TOP + v * SQ, left = (i) => (i === 0 ? 64 : 64 + 30 + (i - 1) * WIDE), wide = (i) => (i === 0 || i === N - 1 ? 30 : WIDE), X = (i) => left(i) + wide(i) / 2;

  const svg = stage.svg(W, H, 'A ball that comes down, in six pictures side by side. On the left all six places are seen in one');
  for (let i = 0; i < N; i++) {
    svg.add('rect', { x: left(i) + 1, y: TOP - 18, width: wide(i) - 2, height: TALL * SQ + 18 + BALL, rx: 4, class: i % 2 ? 'f area plain' : 'f area plain', style: 'fill-opacity:.14' });
    svg.add('text', { x: X(i), y: H - 4, class: 'middle' }, i + 1);
  }
  for (let v = 0; v <= TALL; v += 5) svg.add('line', { x1: 65, x2: left(N - 1) + 29, y1: Y(v), y2: Y(v), class: 'grid' });
  svg.add('rect', { x: 4, y: TOP - 18, width: 54, height: TALL * SQ + 18 + BALL, rx: 4, class: 'e area plain', style: 'fill-opacity:.12' });
  svg.add('line', { x1: 4, x2: left(N - 1) + 29, y1: Y(TALL) + BALL, y2: Y(TALL) + BALL, class: 'bold', style: 'stroke:var(--text)' });
  const way = svg.add('path', { class: 'e dashed', style: 'fill:none' }), rings = at.map(() => svg.add('circle', { cx: COL, r: BALL, class: 'e', style: 'fill:none;stroke-opacity:.7' }));
  const ball = svg.add('circle', { cx: COL, r: BALL, class: 'e solid plain' });
  const balls = at.map((_, i) => [svg.add('circle', { cx: X(i), r: i && i < N - 1 ? 14 : 0, class: 'e halo', style: 'fill:none' }), svg.add('circle', { cx: X(i), r: BALL, class: `e ${i && i < N - 1 ? 'grip' : 'solid plain'}`, style: i && i < N - 1 ? '' : 'fill-opacity:.55' })]);

  // Three times: a rest at the top, the six pictures, a rest below.
  const ROUND = 0.5 + N / RATE + 0.7;
  const run = stage.motion((s) => { clock += s; if (clock >= 3 * ROUND) { clock = -1; run.rest(); } draw(); }, { go: false });
  const play = () => { clock = 0; run.go(); };
  function draw() {
    const key = at.join();
    if (before && before !== key && !stage.calm && !stage.held) play();
    if (!stage.held || !before) before = key;
    const k = clock < 0 ? N - 1 : limit(Math.floor((clock % ROUND - 0.5) * RATE), 0, N - 1);
    svg.set(ball, { cy: Y(at[k]) });
    at.forEach((v, i) => { svg.set(rings[i], { cy: Y(v) }); for (const e of balls[i]) svg.set(e, { cy: Y(v) }); });
    svg.set(way, { d: `M${at.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}` });
  }
  const set = (i, v) => { at[i] = limit(Math.round(v), 0, TALL); };
  stage.drawn(draw);
  for (let i = 1; i < N - 1; i++) stage.handle({ at: () => [X(i), Y(at[i])], way: 'upright', to: (x, y) => set(i, (y - TOP) / SQ), axes: [{ label: `The ball in picture ${i + 1}`, min: -TALL, max: 0, step: 1, get: () => -at[i], set: (v) => set(i, -v), say: (v) => `${say(-v)} squares down` }] });
  stage.numbers(() => `gaps: **${gaps().map((g) => say(g)).join(' · ')}** squares`);
  stage.buttons([['Play', play]]);
  const go = (...v) => () => { at = v; stage.update(); };
  return {
    checks: { even: () => !stage.held && gaps().every((g) => Math.abs(g - 5) <= 1), grow: () => !stage.held && gaps().every((g, i, all) => g > (i ? all[i - 1] : 0)), fall: () => !stage.held && gaps().join() === '1,3,5,7,9' },
    solve: { even: go(0, 5, 10, 15, 20, 25), grow: go(0, 2, 5, 9, 15, 25), fall: go(0, 1, 4, 9, 16, 25) },
    test: { gaps, go },
  };
});
