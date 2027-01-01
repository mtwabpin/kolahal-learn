// A newcomer without enemies: a floating plant doubles each week on a lake, and a finger with a rake takes out 12 a week.
visual('biology-lake-newcomer', (stage) => {
  const COLUMNS = 16, ROWS = 8, CELL = 22, LEFT = 4, TOP = 4, ALL = COLUMNS * ROWS, PULLS = 12, REACH = 19;
  const at = (i) => [LEFT + CELL * (i % COLUMNS + 0.5), TOP + CELL * (Math.floor(i / COLUMNS) + 0.5)];
  const LILIES = [18, 23, 28, 36, 41, 46, 52, 66, 71, 76, 82, 93, 101, 107];
  let plants, week, left, beetle, log, most, pulled; // most: the largest number so far; pulled: how many were taken out since there were 32
  const rake = { x: 334, y: 160 };
  function again() { plants = [54, 73]; week = 0; left = PULLS; beetle = false; log = [2]; most = 2; pulled = 0; }
  again();

  const far = (a, b) => Math.hypot(at(a)[0] - at(b)[0], at(a)[1] - at(b)[1]) + (a * 7919 + b * 104729) % 97 / 20; // a little disorder, always the same
  function pass() {
    if (beetle) {
      // Its beetle: three of ten plants die each week, and a few always stay.
      const stay = Math.max(Math.min(plants.length, 3), Math.floor(plants.length * 0.7));
      plants = plants.slice(0, stay);
    } else {
      for (const p of [...plants]) { // each makes one more, in the nearest free place
        let best = -1;
        for (let i = 0; i < ALL; i++) if (!plants.includes(i) && (best < 0 || far(p, i) < far(p, best))) best = i;
        if (best >= 0) plants.push(best);
      }
    }
    week++;
    left = PULLS;
    log.push(plants.length);
    most = Math.max(most, plants.length);
  }
  /** Takes out the plants within reach of the rake, the nearest first. */
  function pull() {
    const near = plants.map((p) => [Math.hypot(at(p)[0] - rake.x, at(p)[1] - rake.y), p]).filter(([d]) => d < REACH).sort((a, b) => a[0] - b[0]).slice(0, left);
    for (const [, p] of near) { plants.splice(plants.indexOf(p), 1); left--; if (most >= 32) pulled++; }
  }

  const svg = stage.svg(360, 300, 'A lake from above with water lilies and a newcomer, and below how many plants there were each week');
  svg.add('rect', { x: LEFT - 3, y: TOP - 3, width: COLUMNS * CELL + 6, height: ROWS * CELL + 6, rx: 22, class: 'a area plain' });
  const lilies = LILIES.map((i) => {
    const [x, y] = at(i), g = svg.group({ transform: `translate(${x} ${y})` });
    g.add('path', { d: 'M0 0L9 -4A10 10 0 1 0 9 4Z', class: 'd area' });
    g.add('path', { d: 'M-3 3C-8 0 -7 -5 -6 -7C-4 -5 -3 -3 -3 -1C-3 -3 -1 -6 1 -7C2 -4 1 1 -3 3Z', class: 'b solid' });
    return g;
  });
  const green = Array.from({ length: ALL }, (_, i) => {
    const [x, y] = at(i), g = svg.group({ transform: `translate(${x} ${y}) rotate(${i * 47 % 360})` });
    for (const a of [0, 72, 144, 216, 288]) g.add('ellipse', { cx: 0, cy: -6, rx: 4.2, ry: 5.5, transform: `rotate(${a})`, style: 'stroke:var(--card);stroke-width:1;fill:var(--bad)' });
    const bug = g.add('path', { d: 'M0 -4.5A3 4 0 1 1 0 3.5A3 4 0 1 1 0 -4.5M-3 -2l-3 -2M3 -2l3 -2M-3 1l-3 2M3 1l3 2', style: 'fill:var(--text);stroke:var(--text)' });
    svg.show(g, false);
    return { g, bug };
  });
  const halo = svg.add('circle', { r: REACH, class: 'halo', style: 'stroke:var(--text);stroke-width:2;fill:var(--card);fill-opacity:.35' });
  const tool = svg.add('path', { d: 'M-9 5V-4H9V5M-3 5V-4M3 5V-4M0 -4L13 -15', style: 'stroke:var(--text);stroke-width:3' });
  // The weeks: a bar for each, with the last ten.
  const FLOOR = 280, UP = 78 / ALL, bars = svg.group();
  svg.add('path', { d: `M4 ${FLOOR}H356`, class: 'axis' });
  svg.add('text', { x: 4, y: FLOOR + 17 }, 'Plants at the start of each week');

  function draw() {
    green.forEach(({ g, bug }, i) => { svg.show(g, plants.includes(i)); svg.show(bug, beetle && plants.indexOf(i) % 3 === 0); });
    LILIES.forEach((i, k) => svg.show(lilies[k], !plants.includes(i)));
    for (const s of [halo, tool]) svg.set(s, { transform: `translate(${rake.x} ${rake.y})` });
    bars.clear();
    log.slice(-10).forEach((n, k) => {
      bars.add('rect', { x: 8 + 35 * k, y: FLOOR - n * UP, width: 26, height: n * UP, rx: Math.min(4, n * UP / 2), class: 'c area' });
      bars.add('text', { x: 21 + 35 * k, y: FLOOR - n * UP - 5, class: 'middle' }, n);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Week **${week}** | [c:${plants.length} ${plants.length === 1 ? 'newcomer' : 'newcomers'}] | ${left} pulls left | ${LILIES.filter((i) => !plants.includes(i)).length} of 14 lilies`);
  const to = (x, y) => { rake.x = limit(x, 12, 348); rake.y = limit(y, 12, 172); pull(); };
  stage.handle({
    at: () => [rake.x, rake.y], to,
    axes: [{ label: 'The rake, across', min: 12, max: 348, step: 8, get: () => rake.x, set: (v) => to(v, rake.y) }, { label: 'The rake, down', min: 12, max: 172, step: 8, get: () => rake.y, set: (v) => to(rake.x, v) }],
  });
  stage.buttons([['A week passes', pass], [() => (beetle ? 'Its beetle is here' : 'Bring its beetle'), () => { beetle = true; }], ['Start again', again]]);

  /** Rakes until nothing is left to pull this week. */
  const week_ = () => { while (left && plants.length) { const [x, y] = at(plants.at(-1)); to(x, y); } };
  const wait = (n) => { for (let i = 0; i < n; i++) pass(); };
  const rounds = (n) => { for (let i = 0; i < n; i++) { week_(); pass(); } };
  const films = (waits, pulls) => async (f) => {
    await f.press('Start again', 0.2);
    for (let i = 0; i < waits; i++) await f.press('A week passes', 0.15);
    for (let i = 0; i < pulls && plants.length; i++) {
      if (i) await f.press('A week passes', 0.2);
      // Two or three strokes through the plants take as many as may be taken.
      for (let k = 0; k < 4 && left && plants.length; k++) await f.move([rake.x, rake.y], at(plants.at(-1)), 0.35, to);
    }
  };
  return {
    checks: {
      early: () => most >= 16 && most < 32 && !beetle && plants.length === 0,
      late: () => !beetle && pulled >= 2 * PULLS && plants.length > 32 && plants.length === most,
      beetle: () => beetle && most >= 32 && plants.length <= 16,
    },
    solve: {
      early: () => { again(); wait(3); rounds(1); week_(); stage.update(); },
      late: () => { again(); wait(4); rounds(2); stage.update(); },
      beetle: () => { again(); wait(5); beetle = true; wait(5); stage.update(); },
    },
    film: {
      early: films(3, 2),
      late: async (f) => { await films(4, 2)(f); await f.press('A week passes', 0.3); },
      beetle: async (f) => { await f.press('Bring its beetle', 0.3); for (let i = 0; i < 5; i++) await f.press('A week passes', 0.1); },
    },
  };
});
