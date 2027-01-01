// Ruby with three levels and Nd:YAG with four. A finger lifts ions to the pump band, from where they drop to the upper laser level and stay. In one it takes more than half of them, in the other a few.
visual('engineering-physics-laser-levels', (stage) => {
  const ALL = 20, GRAB = 3, W = 360, H = 296, BAND = 50, TOP = 108, LOW = 212, GROUND = 274, HOME = [45, GROUND - 9], FAR = [75, BAND - 9];
  const KINDS = [{ name: 'Ruby', wave: '694 nm', four: false }, { name: 'Nd:YAG', wave: '1064 nm', four: true }];
  let kind = 0, above = 0, hand = [...HOME], falling = 0, p = 1;

  const four = () => KINDS[kind].four, ground = () => ALL - above;
  /** How many more are on the upper laser level than on the lower one. In ruby the lower one is the ground itself. */
  const lead = () => above - (four() ? 0 : ground());

  const svg = stage.svg(W, H, 'The energy levels of a laser crystal with ions on them');
  const level = (y, x1, x2, c) => svg.add('line', { x1, x2, y1: y, y2: y, class: `${c} heavy` });
  level(BAND, 16, 134, 'b'); level(TOP, 168, 344, 'c'); level(GROUND, 16, 344, 'a');
  svg.add('text', { x: 16, y: 18, class: 'b strong' }, 'pump band');
  svg.add('text', { x: 344, y: 64, class: 'c strong end' }, 'upper laser level');
  svg.add('text', { x: 24, y: 240, class: 'a strong' });
  const pump = svg.arrow('b dashed'), drop = svg.arrow('f');
  pump.to(75, GROUND - 32, 75, BAND + 8);
  drop.to(138, BAND + 3, 166, TOP - 6);
  const low = svg.group();
  low.add('line', { x1: 168, x2: 344, y1: LOW, y2: LOW, class: 'd heavy' });
  low.add('text', { x: 344, y: LOW + 20, class: 'd strong end' }, 'lower laser level');
  low.arrow('f').to(190, LOW + 6, 190, GROUND - 24);
  const jump = svg.arrow('e bold'), wave = svg.add('text', { x: 198, class: 'e strong' });
  const beam = svg.group(), balls = svg.group(), loose = svg.group();
  const ion = (into, x, y) => into.add('circle', { cx: x, cy: y, r: 6.5, class: 'a dot' });
  const motion = stage.motion((s) => { p = Math.min(1, p + s / 0.7); if (p >= 1) motion.rest(); draw(); }, { go: false });
  let handle;
  function lift() {
    falling = Math.min(GRAB, ground());
    above += falling;
    p = stage.calm ? 1 : 0;
    if (p < 1) motion.go();
  }
  function draw() {
    if (!stage.held && (hand[0] !== HOME[0] || hand[1] !== HOME[1])) {
      const high = hand[1] < (BAND + GROUND) / 2 - 30;
      hand = [...HOME];
      if (high && ground()) lift();
    }
    svg.show(low, four());
    const bottom = four() ? LOW : GROUND - 20, mid = (TOP + bottom) / 2;
    jump.to(184, TOP + 6, 184, bottom - 6);
    svg.set(wave, { y: mid + 5 }, KINDS[kind].wave);
    balls.clear();
    const inHand = Math.min(GRAB, ground());
    for (let i = inHand; i < ground(); i++) ion(balls, 30 + i * 15.5, GROUND - 9);
    for (let i = 0; i < above; i++) {
      const x = 178 + Math.floor(i / 2) * 16.5, y = TOP - 9 - (i % 2) * 14, k = above - i <= falling ? p : 1;
      ion(balls, x + (75 - x) * (1 - k), y + (BAND - 9 - y) * (1 - k));
    }
    // The more the upper level is ahead, the more light comes out for the same light going in.
    beam.clear();
    const rows = lead() > 0 && p >= 1 ? Math.min(4, Math.ceil(lead() / 5) + 1) : 0;
    for (let r = 0; r < rows; r++) {
      const y = mid + (r - (rows - 1) / 2) * 15;
      beam.add('path', { d: `M262 ${y}${'q5 -9 10 0t10 0'.repeat(3)}`, class: 'e bold' });
      beam.add('path', { d: `M336 ${y}l-10 -5v10Z`, class: 'e solid' });
    }
    if (!rows && p >= 1) beam.add('text', { x: 268, y: mid + 5 }, 'no gain');
    loose.clear();
    for (let i = 0; i < inHand; i++) ion(loose, hand[0] + (i - 1) * 15.5, hand[1]);
    if (inHand) loose.add('rect', { x: hand[0] - 27, y: hand[1] - 14, width: 54, height: 28, rx: 14, class: 'a halo' });
    handle?.show(inHand > 0);
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:upper level] **${above}** | ${four() ? '[d:lower level] **0**' : `[a:ground level] **${ground()}**`} | ${lead() > 0 ? `**${lead()}** more above` : lead() < 0 ? `${-lead()} more below` : 'as many as below'}`);
  handle = stage.handle({
    at: () => hand, to: (x, y) => { hand = [limit(x, 30, W - 30), limit(y, 20, GROUND - 9)]; },
    axes: [{ label: 'Three ions', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) hand = [...FAR]; }, say: () => '1 lifts them to the pump band' }],
  });
  const empty = () => { [above, falling, p] = [0, 0, 1]; };
  stage.choice({ label: 'The crystal', options: ['Ruby, 3 levels', 'Nd:YAG, 4 levels'], get: () => kind, set: (i) => { if (i !== kind) empty(); kind = i; } });
  stage.buttons([['Let all fall back', empty]]);
  const solve = (k, n) => () => { [kind, above, falling, p] = [k, n, 0, 1]; stage.update(); };
  const drags = (k, n) => async (film) => {
    await film.set(1, k);
    for (let i = 0; i < n; i++) { await film.move(HOME, FAR, 0.45); await film.wait(0.3); }
  };
  return {
    checks: { ruby: () => kind === 0 && lead() > 0, yag: () => kind === 1 && lead() > 0, ahead: () => kind === 0 && lead() >= 10 },
    solve: { ruby: solve(0, 12), yag: solve(1, 3), ahead: solve(0, 15) },
    film: { ruby: drags(0, 4), yag: drags(1, 1), ahead: async (film) => { await film.set(1, 0); for (let i = 0; i < 5; i++) { await film.move(HOME, FAR, 0.35); await film.wait(0.2); } } },
  };
});
