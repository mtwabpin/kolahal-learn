// What the zero holds open: a card with 0 is put in front of, between or behind a 3 and a 5. The other cards make room for it, and the way
// under them is as long as the number says.
visual('primary-places-zero-holds', (stage) => {
  const SPOTS = [46, 150, 225, 300], TOP = 30, WIDE = 62, HIGH = 92, GRIP = TOP + 70, ROAD = 212;
  const X = (v) => 20 + v * 0.8;
  let x = SPOTS[0]; // the middle of the card with 0
  /** 0 is beside the number, 1 to 3 are its places from the left. */
  const spot = () => SPOTS.reduce((best, s, i) => (Math.abs(s - x) < Math.abs(SPOTS[best] - x) ? i : best), 0);
  /** In which place the 3 and the 5 are, 1 for hundreds. They stand as far right as the 0 lets them. */
  const three = () => (spot() > 1 ? 1 : 2), five = () => (spot() > 2 ? 2 : 3);
  const worth = (digit, place) => digit * 10 ** (3 - place), value = () => worth(3, three()) + worth(5, five());

  const svg = stage.svg(360, 246, 'Cards with the digits 3, 5 and 0 on three places, and a way as long as the number they make');
  [['hundreds', 1], ['tens', 2], ['ones', 3]].forEach(([name, i]) => {
    svg.add('text', { x: SPOTS[i], y: 18, class: 'middle' }, name);
    svg.add('rect', { x: SPOTS[i] - WIDE / 2 - 3, y: TOP - 3, width: WIDE + 6, height: HIGH + 6, rx: 14, class: 'f dashed' });
  });
  const card = (digit, color) => {
    const g = svg.group();
    g.add('rect', { x: -WIDE / 2, y: TOP, width: WIDE, height: HIGH, rx: 11, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: -WIDE / 2, y: TOP, width: WIDE, height: HIGH, rx: 11, class: `${color} area bold` });
    g.add('text', { x: 0, y: TOP + (color === 'c' ? 44 : 60), class: `${color} middle`, style: 'font-size:40px;font-weight:600;stroke:none' }, digit);
    return g;
  };
  const cards = [card('3', 'a'), card('5', 'b')], zero = card('0', 'c');
  zero.add('circle', { cx: 0, cy: GRIP, r: 8, class: 'c grip' });
  zero.add('circle', { cx: 0, cy: GRIP, r: 14, class: 'c halo' });
  const sums = [1, 2, 3].map((i) => svg.add('text', { x: SPOTS[i], y: TOP + HIGH + 22, class: 'strong middle' }));
  svg.add('line', { x1: X(0), x2: X(400), y1: ROAD, y2: ROAD, class: 'axis' });
  for (let v = 0; v <= 400; v += 100) {
    svg.add('line', { x1: X(v), x2: X(v), y1: ROAD, y2: ROAD + 8, class: 'axis' });
    svg.add('text', { x: X(v), y: ROAD + 24, class: 'middle' }, String(v));
  }
  const way = svg.add('path', { class: 'e', style: 'stroke-width:9;stroke-linecap:butt' }), flag = svg.add('path', { class: 'e solid' }), steps = svg.add('text', { y: ROAD - 21, class: 'e strong' });

  // The 3 and the 5 glide to their new places.
  const shown = [2, 3, 35];
  const glide = stage.motion((s) => {
    const goal = [three(), five(), value()], k = 1 - Math.exp(-s * 11);
    let far = false;
    goal.forEach((g, i) => { const near = Math.abs(g - shown[i]) < (i < 2 ? 0.01 : 0.5); shown[i] = near ? g : shown[i] + (g - shown[i]) * k; far ||= !near; });
    if (!far) glide.rest();
    draw();
  }, { go: false, held: false });
  function draw() {
    if (!stage.held) x = SPOTS[spot()];
    const goal = [three(), five(), value()], moving = goal.some((g, i) => g !== shown[i]);
    if (moving && stage.calm) goal.forEach((g, i) => { shown[i] = g; });
    else if (moving && glide && !glide.on) glide.go();
    cards.forEach((c, i) => svg.set(c.root, { transform: `translate(${round(SPOTS[1] + (shown[i] - 1) * 75, 1)} 0)` }));
    svg.set(zero.root, { transform: `translate(${round(x, 1)} 0)` });
    const at = spot();
    sums.forEach((t, k) => {
      const place = k + 1, digit = place === three() ? 3 : place === five() ? 5 : place === at ? 0 : null;
      svg.set(t, { class: `${{ 3: 'a', 5: 'b', 0: 'c' }[digit] ?? 'f'} strong middle` }, digit === null ? '' : String(worth(digit, place)));
    });
    const end = X(shown[2]);
    svg.set(way, { d: `M${X(0)} ${ROAD - 5}H${round(end, 1)}` });
    svg.set(flag, { d: `M${round(end, 1)} ${ROAD}V${ROAD - 36}l-13 6l13 6Z` });
    svg.set(steps, end > 200 ? { x: end - 20, class: 'e strong end' } : { x: end + 8, class: 'e strong' }, `${value()} steps`);
  }
  stage.drawn(draw);
  stage.numbers(() => `The number is **${value()}**.`);
  stage.handle({
    at: () => [x, GRIP], way: 'sideways', to: (px) => { x = limit(px, SPOTS[0], SPOTS[3]); },
    axes: [{ label: 'Where the 0 is', min: 0, max: 3, step: 1, get: spot, set: (v) => { x = SPOTS[Math.round(v)]; }, say: (v) => ['beside the number', 'in front', 'between 3 and 5', 'at the end'][Math.round(v)] }],
  });
  const there = (i) => () => !stage.held && spot() === i, set = (i) => () => { x = SPOTS[i]; stage.update(); }, film = (i) => async (f) => { await f.move([x, GRIP], [SPOTS[i], GRIP], 1.3); await f.wait(0.5); };
  return {
    checks: { between: there(2), behind: there(3), front: there(1) },
    solve: { between: set(2), behind: set(3), front: set(1) },
    film: { between: film(2), behind: film(3), front: film(1) },
  };
});
