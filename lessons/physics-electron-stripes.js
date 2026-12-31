// A particle has a wavelength: electrons are shot one at a time at two slits. Each makes one dot, and many dots make stripes.
// Pull at the arrow of the speed, and the waves and the stripes get narrower. With a detector at the slits the stripes are gone.
visual('physics-electron-stripes', (stage) => {
  // The speed in millions of meters per second. h / m of the electron is 727 in picometers times that.
  let v = 3, watched = 0, dots = [], count = 0, seed = 5;
  const picometers = () => 727.4 / v;
  /** The same chances each time, so that a film of it does the same twice. */
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const W = 360, H = 306, MID = 134, GUN = 58, WALL = 134, SCREEN = 240, APART = 40, TOP = 8, BOTTOM = 260, WIDE = 60;
  // The wave in the drawing is far longer than in truth.
  const wave = () => 50 / v;
  /** How likely an electron is to come down at a height, against the most there is. */
  function likely(y) {
    const [p, q] = [-1, 1].map((s) => Math.hypot(SCREEN - WALL, y - MID - s * APART / 2)), one = Math.exp(-(((y - MID) / WIDE) ** 2) / 2);
    return watched ? one : one * Math.cos((p - q) / wave() * Math.PI) ** 2;
  }
  function shoot(n) {
    for (let i = 0; i < n; i++) {
      let y;
      do y = TOP + 5 + chance() * (BOTTOM - TOP - 10); while (chance() > likely(y));
      dots.push([SCREEN + 7 + chance() * 98, y, chance() < 0.5 ? 0 : 1]);
    }
    count += n;
  }
  const empty = () => { dots = []; count = 0; };

  const svg = stage.svg(W, H, 'An electron gun on the left, a wall with two slits, and a screen on the right with a dot for each electron');
  const cut = svg.add('clipPath', { id: 'electron-stripes' });
  cut.append(svg.add('rect', { x: WALL, y: TOP, width: SCREEN - WALL, height: BOTTOM - TOP }));
  const before = svg.group(), after = svg.group({ 'clip-path': 'url(#electron-stripes)' });
  svg.add('rect', { x: 8, y: MID - 17, width: 44, height: 34, rx: 7, class: 'f area bold' });
  svg.add('rect', { x: 52, y: MID - 7, width: 8, height: 14, class: 'f solid' });
  svg.add('circle', { cx: 30, cy: MID, r: 6, class: 'a dot' });
  svg.add('text', { x: 8, y: MID - 27 }, 'electrons');
  for (const [p, q] of [[TOP, MID - APART / 2 - 5], [MID - APART / 2 + 5, MID + APART / 2 - 5], [MID + APART / 2 + 5, BOTTOM]]) svg.add('line', { x1: WALL, x2: WALL, y1: p, y2: q, class: 'f', style: 'stroke-width:7;stroke-linecap:butt' });
  svg.add('text', { x: WALL + 10, y: BOTTOM + 18, class: 'middle' }, 'two slits');
  svg.add('text', { x: 292, y: BOTTOM + 18, class: 'middle' }, 'screen from the front');
  // The detector: a beam across each slit, with the color of its slit.
  const eyes = [0, 1].map((i) => { const g = svg.group(), y = MID + (i ? 1 : -1) * APART / 2; g.add('circle', { cx: WALL, cy: y, r: 9, class: `${'bd'[i]} dot` }); g.add('circle', { cx: WALL, cy: y, r: 3.5, style: 'fill:var(--card);stroke:none' }); return g; });
  svg.add('rect', { x: SCREEN, y: TOP, width: 112, height: BOTTOM - TOP, rx: 6, class: 'f bold' });
  // A line of no length with a round end is a dot: one path for all of them.
  const marks = ['a', 'b', 'd'].map((c) => svg.add('path', { class: c, style: 'stroke-width:3.4' }));
  const SY = 290, tip = () => 12 + v * 13;
  const speed = svg.arrow('e heavy'), grip = [svg.add('circle', { cy: SY, r: 8, class: 'e grip' }), svg.add('circle', { cy: SY, r: 14, class: 'e halo' })];
  svg.add('text', { x: 12, y: SY - 20, class: 'e' }, 'speed');

  let known = '';
  function draw() {
    const key = `${v} ${watched}`;
    if (key !== known) {
      known = key;
      before.clear();
      after.clear();
      const l = wave();
      for (let x = WALL - 8; x > GUN + 6; x -= l) before.add('path', { d: `M${x} ${MID - 34}V${MID + 34}`, class: 'a', style: 'stroke-opacity:.75' });
      [0, 1].forEach((i) => {
        const y = MID + (i ? 1 : -1) * APART / 2;
        for (let r = l; r < 165; r += l) after.add('circle', { cx: WALL, cy: y, r, class: watched ? 'bd'[i] : 'a', style: 'stroke-opacity:.6' });
      });
    }
    eyes.forEach((e) => svg.show(e, !!watched));
    marks.forEach((m, k) => svg.set(m, { d: dots.filter((p) => (watched ? p[2] + 1 : 0) === k).map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join('') || null }));
    speed.to(12, SY, tip() - 8, SY);
    for (const e of grip) svg.set(e, { cx: tip() });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:${say(v, 1)} million m/s]: [a:wavelength] ≈ ${say(picometers(), 0)} pm | **${count}** ${count === 1 ? 'electron' : 'electrons'}`);
  // A new speed or a detector is a new experiment, with an empty screen.
  const set = (to) => { const n = limit(snap(to, 0.2), 2, 8); if (n !== v) { v = n; empty(); } };
  stage.handle({
    at: () => [tip(), SY], way: 'sideways', to: (x) => set((x - 12) / 13),
    axes: [{ label: 'The speed of the electrons', min: 2, max: 8, step: 0.2, get: () => v, set, say: (n) => `${say(n, 1)} million meters per second` }],
  });
  const MANY = 200, MOST = 1600, fire = (n) => () => { if (count + n > MOST) empty(); shoot(n); };
  stage.buttons([['Shoot 1', fire(1)], [`Shoot ${MANY}`, fire(MANY)]]);
  stage.choice({ label: 'At the slits', options: ['No detector', 'Detector at the slits'], get: () => watched, set: (i) => { if (i !== watched) { watched = i; empty(); } } });
  const have = (speedNow, eye, n) => () => { set(speedNow); if (watched !== eye) { watched = eye; empty(); } while (count < n) shoot(count + MANY <= n ? MANY : 1); stage.update(); };
  const times = (words, n, first = []) => async (film) => { for (const f of first) await f(film); for (let i = 0; i < n; i++) await film.press(words, 0.1); };
  return {
    checks: {
      few: () => count >= 5,
      many: () => !watched && count >= 600,
      half: () => !watched && v >= 5.8 && v <= 6.2 && count >= 400,
      watch: () => watched === 1 && count >= 400,
    },
    solve: { few: have(3, 0, 5), many: have(3, 0, 605), half: have(6, 0, 600), watch: have(6, 1, 600) },
    film: {
      few: times('Shoot 1', 5), many: times('Shoot 200', 3),
      half: times('Shoot 200', 3, [(f) => f.set(0, 6)]),
      watch: times('Shoot 200', 3, [(f) => f.press('Detector at the slits')]),
    },
  };
});
