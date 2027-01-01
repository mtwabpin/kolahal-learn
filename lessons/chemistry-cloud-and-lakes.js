// Acid rain: the finger takes a cloud through the smoke of a power plant and over two lakes. The one on granite turns sour, and the one
// on limestone hardly does, because the lime takes up the acid.
visual('chemistry-cloud-and-lakes', (stage) => {
  // The pH of each lake after so many rains out of smoke.
  const GRANITE = [6.6, 5.4, 4.8, 4.5], LIME = [8.2, 8.1, 8.1, 8.1], CLEAN = 5.6, SOUR = 4.2;
  const STACK = 46, GROUND = 206, CLOUD = 58, LAKES = [[116, 224], [240, 348]];
  let x = 118, acid = false, filter = false, rained = null, granite = 0, lime = 0, limed = 0, passed = false, cleaned = false;

  /** The cloud goes to [to]. In the smoke it takes up what is in it. */
  function move(to) {
    to = limit(to, 44, 316);
    const from = x;
    if (to !== x) rained = null;
    x = to;
    if (Math.min(from, x) < STACK + 30) { if (filter) passed = true; else acid = true; }
  }
  const under = () => LAKES.findIndex(([a, b]) => x > a - 6 && x < b + 6);
  function rain() {
    const lake = under(), step = acid ? 1 : -1;
    rained = acid ? SOUR : CLEAN;
    if (lake === 0) granite = limit(granite + step, 0, 3);
    if (lake === 1) { lime = limit(lime + step, 0, 3); if (acid) limed++; }
    if (filter && passed && !acid) cleaned = true;
    acid = false;
  }

  const svg = stage.svg(360, 292, 'A power plant with a smoking chimney, a cloud, and two lakes');
  const smoke = svg.group(), drops = svg.group();
  // The power plant.
  svg.add('path', { d: `M12 ${GROUND}V170H32V${GROUND}ZM36 ${GROUND}L40 118H52L56 ${GROUND}Z`, class: 'f area', style: 'fill-opacity:.6' });
  const box = svg.add('rect', { x: 32, y: 138, width: 28, height: 20, rx: 5, class: 'd dot' }), boxName = svg.add('text', { x: 66, y: 153, class: 'd' }, 'filter');
  // The ground: granite on the left, limestone on the right, a hollow in each for its lake.
  const hollow = ([a, b]) => `H${a}Q${a + 8} 262 ${(a + b) / 2} 262T${b} ${GROUND}`;
  svg.add('path', { d: `M4 ${GROUND}${hollow(LAKES[0])}H232V290H4Z`, class: 'f area' });
  svg.add('path', { d: `M232 ${GROUND}${hollow(LAKES[1])}H356V290H232Z`, class: 'b area' });
  const water = LAKES.map(([a, b]) => svg.add('path', { d: `M${a + 1} ${GROUND + 5}Q${a + 8} 260 ${(a + b) / 2} 260T${b - 1} ${GROUND + 5}Z`, class: 'plain' }));
  const fish = LAKES.map(() => svg.group());
  const values = LAKES.map(([a, b]) => svg.add('text', { x: (a + b) / 2, y: 192, class: 'strong middle' }));
  svg.add('text', { x: 170, y: 281, class: 'middle' }, 'granite');
  svg.add('text', { x: 294, y: 281, class: 'middle' }, 'limestone');
  const cloud = svg.group(), rainName = svg.add('text', { class: 'strong' });
  function draw() {
    smoke.clear();
    for (let i = 0; i < 11; i++) {
      const y = 110 - i * 9, side = Math.sin(i * 1.9) * (4 + i * 1.3);
      smoke.add('circle', { cx: STACK + side, cy: y, r: 4 + i * 0.5, class: 'f area', style: `fill-opacity:${filter ? 0.14 : 0.3};stroke:none` });
      if (!filter) smoke.add('circle', { cx: STACK - side * 0.7, cy: y - 3, r: 2.8, class: 'c solid plain' });
    }
    drops.clear();
    if (rained) for (let i = 0; i < 15; i++) {
      const dx = -34 + (i % 5) * 17 + (i % 2) * 5, y = 92 + Math.floor(i / 5) * 28 + (i % 3) * 7;
      drops.add('path', { d: `M${x + dx} ${y}l-3 11`, class: `${rained === SOUR ? 'c' : 'a'} bold` });
    }
    svg.show(box, filter);
    svg.show(boxName, filter);
    [GRANITE[granite], LIME[lime]].forEach((ph, k) => {
      svg.set(values[k], {}, `pH ${ph.toFixed(1)}`);
      svg.set(water[k], { style: `fill:color-mix(in srgb, var(--bad) ${k ? 0 : granite * 27}%, var(--info));fill-opacity:.42` });
      fish[k].clear();
      const [a, b] = LAKES[k], count = ph > 6 ? 3 : ph > 5 ? 1 : 0;
      for (let i = 0; i < count; i++) {
        const fx = (a + b) / 2 + [-22, 20, 0][i], fy = [226, 230, 246][i];
        fish[k].add('path', { d: `M${fx - 9} ${fy}q9 -9 18 0q-9 9 -18 0ZM${fx - 8} ${fy}l-7 -5v10Z`, class: 'solid plain', style: 'fill:var(--text)' });
      }
    });
    cloud.clear();
    const puffs = [[-24, 4, 16], [0, -6, 21], [24, 3, 17]];
    for (const [dx, dy, r] of puffs) cloud.add('circle', { cx: x + dx, cy: CLOUD + dy, r: r + 1.5, style: 'fill:var(--muted);stroke:none' });
    for (const [dx, dy, r] of puffs) cloud.add('circle', { cx: x + dx, cy: CLOUD + dy, r, style: 'fill:color-mix(in srgb, var(--muted) 22%, var(--card));stroke:none' });
    if (acid) for (const [dx, dy] of [[-30, 4], [-20, -4], [-22, 12], [22, -6], [32, 4], [22, 12], [-10, -18], [10, -18]]) cloud.add('circle', { cx: x + dx, cy: CLOUD + dy, r: 2.8, class: 'c solid plain' });
    cloud.add('circle', { cx: x, cy: CLOUD, r: 14, class: 'e halo' });
    cloud.add('circle', { cx: x, cy: CLOUD, r: 8, class: 'e grip' });
    const flip = x > 210;
    svg.set(rainName, { x: x + (flip ? -48 : 48), y: 112, class: `strong ${rained === SOUR ? 'c' : 'a'}${flip ? ' end' : ''}` }, rained ? `pH ${rained}` : '');
  }
  stage.drawn(draw);
  stage.handle({ at: () => [x, CLOUD], to: move, way: 'sideways', axes: [{ label: 'The cloud', min: 44, max: 316, step: 8, get: () => x, set: move, say: (v) => (v < 76 ? 'in the smoke' : v < 110 || (v > 230 && v < 234) ? 'over land' : v <= 230 ? 'over the lake on granite' : 'over the lake on limestone') }] });
  stage.numbers(() => `${acid ? 'The cloud has [c:acid] in it' : 'The cloud is clean'} | ${rained ? `it rained at pH ${rained}` : under() < 0 ? 'over land' : `over ${under() ? 'limestone' : 'granite'}`}`);
  stage.buttons([['Let it rain', rain]]);
  stage.choice({ label: 'The chimney', options: ['No filter', 'With a filter'], get: () => Number(filter), set: (v) => { filter = v === 1; [passed, cleaned] = [false, false]; } });
  const load = (to, times) => { for (let i = 0; i < times; i++) { move(STACK); move(to); rain(); } };
  const trip = async (film, to) => { await film.move([x, CLOUD], [STACK + 4, CLOUD], 0.6); await film.move([x, CLOUD], [to, CLOUD], 0.7); await film.press('Let it rain', 0.3); };
  return {
    checks: { sour: () => GRANITE[granite] < 5, lime: () => limed >= 2, filter: () => cleaned },
    solve: {
      sour: () => { filter = false; load(170, 2); stage.update(); },
      lime: () => { filter = false; load(294, 2); stage.update(); },
      filter: () => { filter = true; move(STACK); acid = false; move(170); rain(); stage.update(); },
    },
    film: {
      sour: async (film) => { await trip(film, 170); await trip(film, 170); },
      lime: async (film) => { await trip(film, 294); await trip(film, 294); },
      filter: async (film) => { await film.set(2, 1); await trip(film, 170); await film.wait(0.6); },
    },
  };
});
