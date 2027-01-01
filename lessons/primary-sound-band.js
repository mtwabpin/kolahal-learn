// A stretched rubber band and a child: the wider the band swings and the nearer the child stands, the louder it is at the ear. The rings get weaker on their way.
visual('primary-sound-band', (stage) => {
  const W = 360, H = 304, BAND = 58, MID = 142, UP = 62, LOW = 222, METER = 54, NEAR = 1, FAR = 5, LEAST = 4, MOST = 32, FLOOR = 262, GAP = 36, BARS = 10;
  let pull = 12, away = 2, t = 0.3;
  const X = (m) => BAND + m * METER;
  /** How strongly the air swings so far from the band: 1 is the most there is. */
  const strong = (m) => pull / MOST / m;
  /** Bars for the ear. It takes about half as much again for each. */
  const bars = (m = away) => limit(Math.round(BARS + 20 * Math.log10(strong(m)) / 3.6), 1, BARS);
  const words = () => (bars() >= 9 ? 'very loud' : bars() >= 7 ? 'loud' : bars() >= 5 ? 'quiet' : 'very quiet');

  const svg = stage.svg(W, H, 'A rubber band stretched between two pegs swings. Rings of sound go from it to a child, and get weaker on the way');
  const id = `band${Stage.bands = (Stage.bands ?? 0) + 1}`, cut = svg.add('clipPath', { id });
  cut.append(svg.add('rect', { x: BAND + 2, y: 40, width: W - BAND - 4, height: FLOOR - 42 }));
  const air = svg.group({ 'clip-path': `url(#${id})` }), rings = Array.from({ length: 9 }, () => air.add('circle', { cx: BAND, cy: MID, class: 'e' }));
  svg.add('line', { x1: 4, x2: W - 4, y1: FLOOR, y2: FLOOR, class: 'f bold' });
  for (let m = 1; m <= FAR; m++) {
    svg.add('line', { x1: X(m), x2: X(m), y1: FLOOR, y2: FLOOR + 8, class: 'f bold' });
    svg.add('text', { x: X(m), y: FLOOR + 26, class: 'middle' }, `${m} m`);
  }
  svg.add('path', { d: `M${BAND - 16} ${FLOOR}V${UP - 14}M${BAND - 16} ${UP}H${BAND + 4}M${BAND - 16} ${LOW}H${BAND + 4}`, class: 'f', style: 'stroke-width:7' });
  const ghosts = [-1, 1].map(() => svg.add('path', { class: 'b dashed bold' })), band = svg.add('path', { class: 'b heavy' });
  for (const y of [UP, LOW]) svg.add('circle', { cx: BAND, cy: y, r: 5, class: 'f solid plain' });
  const grip = svg.add('circle', { cy: MID, r: 8, class: 'b grip' }), halo = svg.add('circle', { cy: MID, r: 14, class: 'b halo' });
  svg.add('text', { x: W - 180, y: 19, class: 'end strong' }, 'At the ear');
  const meter = Array.from({ length: BARS }, (_, k) => svg.add('rect', { x: W - 170 + k * 17, y: 24 - 7 - k * 1.3, width: 12, height: 7 + k * 1.3, rx: 3 }));
  const kid = svg.group();
  kid.add('path', { d: 'M-13 84V58q0 -36 13 -36t13 36V84', class: 'a solid plain' });
  kid.add('circle', { r: 21, class: 'a', style: 'fill:var(--card);stroke-width:2.5' });
  kid.add('path', { d: 'M-20 -7q2 -17 20 -17t20 17q-20 -9 -40 0Z', class: 'a solid plain' });
  kid.add('circle', { cx: -7, cy: 0, r: 2.4, class: 'plain', style: 'fill:var(--text)' });
  kid.add('circle', { cx: 7, cy: 0, r: 2.4, class: 'plain', style: 'fill:var(--text)' });
  const mouth = kid.add('path', { class: 'bold', style: 'stroke:var(--text)' }), hands = kid.add('path', { class: 'a', style: 'stroke-width:7' });
  kid.add('circle', { cy: 50, r: 8, class: 'a grip' });
  kid.add('circle', { cy: 50, r: 19, class: 'a halo' });

  const curve = (by) => `M${BAND} ${UP}Q${round(BAND + 2 * by)} ${MID} ${BAND} ${LOW}`;
  function draw() {
    svg.set(band, { d: curve(pull * (stage.calm ? 0.5 : Math.cos(t * TAU * 5))) });
    ghosts.forEach((e, i) => svg.set(e, { d: curve(i ? pull : -pull) }));
    for (const e of [grip, halo]) svg.set(e, { cx: BAND - pull });
    rings.forEach((e, k) => {
      const r = (k + t % 1) * GAP, s = strong(Math.max(r / METER, 0.6));
      svg.show(e, r > 16);
      svg.set(e, { r, style: `stroke-width:${round(1 + 9 * Math.sqrt(s))};stroke-opacity:${round(limit(1.05 * Math.sqrt(s), 0.07, 0.9))}` });
    });
    const n = bars();
    meter.forEach((e, k) => svg.set(e, { class: k < n ? 'e solid plain' : 'f' }));
    svg.set(kid.root, { transform: `translate(${round(X(away), 1)} ${FLOOR - 84})` });
    svg.set(mouth, { d: n >= 9 ? 'M-4 12q4 -6 8 0' : 'M-5 9q5 5 10 0' });
    // Too loud: hands over the ears.
    svg.set(hands, { d: n >= 9 ? 'M-12 38L-25 20L-21 4M12 38L25 20L21 4' : 'M-12 40L-19 62M12 40L19 62' });
  }
  stage.motion((s) => { t += s * 0.8; stage.update(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `For the child it is **${words()}**`);
  const draws = (n) => { pull = limit(n, LEAST, MOST); }, walk = (m) => { away = limit(m, NEAR, FAR); };
  stage.handle({
    at: () => [BAND - pull, MID], way: 'sideways', to: (x) => draws(BAND - x),
    axes: [{ label: 'How far the band is pulled', min: LEAST, max: MOST, step: 1, get: () => Math.round(pull), set: draws, say: (n) => `${Math.round(n / MOST * 100)}% of the most` }],
  });
  stage.handle({
    at: () => [X(away), FLOOR - 34], way: 'sideways', to: (x) => walk((x - BAND) / METER),
    axes: [{ label: 'How far away the child stands', min: NEAR, max: FAR, step: 0.5, get: () => away, set: walk, say: (n) => `${say(n, 1)} m` }],
  });
  const solve = (p, m) => () => { draws(p); walk(m); stage.update(); };
  return {
    checks: { loud: () => pull >= MOST - 2, soft: () => pull <= 7, far: () => pull >= MOST - 2 && bars() <= 6 },
    solve: { loud: solve(MOST, 2), soft: solve(5, 2), far: solve(MOST, 5) },
  };
});
