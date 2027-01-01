// The ozone layer: a finger moves one chlorine atom. It takes an oxygen atom from an ozone molecule, hands it to a free oxygen atom, and
// is ready for the next. Where no ozone is left in a column, the ultraviolet light gets to the ground.
visual('chemistry-chlorine-and-ozone', (stage) => {
  const COLUMNS = 6, ROWS = 3, GROUND = 272, NEAR = 21, GAS = [64, 234], SITES = [[63, 80], [179, 80], [295, 80], [121, 128], [237, 128]];
  const X = (i) => 34 + 58 * (i % COLUMNS), Y = (i) => 56 + 48 * Math.floor(i / COLUMNS);
  // gone: the places without ozone. has: the chlorine holds an oxygen atom. bound: it is in hydrogen chloride.
  let p = [208, 212], has = false, bound = false, broken = 0;
  const gone = new Set(), all = Array.from({ length: COLUMNS * ROWS }, (_, i) => i);
  const near = ([x, y]) => Math.hypot(x - p[0], y - p[1]) < NEAR;
  const open = (c) => all.every((i) => i % COLUMNS !== c || gone.has(i));
  const rays = () => Array.from({ length: COLUMNS }, (_, c) => c).filter(open).length;

  const svg = stage.svg(360, 312, 'Ultraviolet light from above, molecules of ozone in rows, the ground below, and a chlorine atom');
  svg.add('rect', { x: 0, y: GROUND, width: 360, height: 38, rx: 8, class: 'd area plain' });
  svg.add('text', { x: 180, y: GROUND + 24, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'ground');
  const light = Array.from({ length: COLUMNS }, () => svg.arrow('c bold'));
  svg.add('text', { x: 358, y: 14, class: 'c end' }, 'UV');
  const gas = svg.add('rect', { x: GAS[0] - 28, y: GAS[1] - 17, width: 56, height: 34, rx: 10, class: 'b area' });
  const formula = svg.add('text', { x: GAS[0], y: GAS[1] + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, 'CH₄');
  const beside = svg.add('text', { x: GAS[0], y: GAS[1] - 25, class: 'b middle' });
  const air = svg.group(), atom = svg.group();
  const ball = (into, x, y, r = 8) => into.add('circle', { cx: x, cy: y, r, class: 'a dot' });
  function draw() {
    air.clear();
    for (const i of all) if (!gone.has(i)) { const x = X(i), y = Y(i); ball(air, x - 10, y + 5); ball(air, x + 10, y + 5); ball(air, x, y - 4); }
    // Sunlight keeps making free oxygen atoms, so one that was used is there again when the chlorine has left.
    for (const s of SITES) if (!near(s)) ball(air, ...s);
    light.forEach((ray, c) => {
      const first = all.find((i) => i % COLUMNS === c && !gone.has(i));
      ray.to(X(c), 6, X(c), first === undefined ? GROUND - 3 : Y(first) - 15);
    });
    atom.clear();
    const [x, y] = p;
    atom.add('circle', { cx: x, cy: y, r: 20, class: 'd halo' });
    if (has) ball(atom, x + 13, y - 10);
    if (bound) atom.add('circle', { cx: x + 13, cy: y - 8, r: 6, class: 'f dot' });
    atom.add('circle', { cx: x, cy: y, r: 13, class: 'd grip' });
    atom.add('text', { x, y: y + 4.5, class: 'on middle' }, 'Cl');
    svg.show(formula, Math.hypot(x - GAS[0], y - GAS[1]) > 46);
    svg.show(beside, bound || Math.hypot(x - GAS[0], y - GAS[1] + 28) > 42);
    svg.set(beside, {}, bound ? 'HCl' : 'methane');
    svg.set(gas, { class: bound ? 'b area bold' : 'b area' });
  }
  /** With the chlorine bound, sunlight makes new ozone: one molecule after another. */
  let wait = 0;
  const heal = stage.motion((s) => {
    wait += s;
    if (wait < 0.16) return;
    wait = 0;
    if (!bound || !gone.size) { heal.rest(); return; }
    gone.delete([...gone][0]);
    stage.update();
  }, { go: false, held: false });
  function take(x, y) {
    if (bound) return; // in HCl it does nothing more
    p = [limit(x, 16, 344), limit(y, 30, GROUND - 16)];
    bound = !has && Math.hypot(p[0] - GAS[0], p[1] - GAS[1]) < 28;
    if (bound) { p = [...GAS]; if (stage.calm) gone.clear(); else if (gone.size) heal.go(); return; }
    if (has) { if (SITES.some(near)) has = false; return; }
    const hit = all.find((i) => !gone.has(i) && near([X(i), Y(i)]));
    if (hit !== undefined) { gone.add(hit); has = true; broken++; }
  }
  stage.drawn(draw);
  stage.handle({
    at: () => p, to: take,
    axes: [
      { label: 'Chlorine atom, sideways', min: 16, max: 344, step: 8, get: () => p[0], set: (v) => take(v, p[1]) },
      { label: 'Chlorine atom, height', min: 30, max: GROUND - 16, step: 8, get: () => GROUND - 16 + 30 - p[1], set: (v) => take(p[0], GROUND - 16 + 30 - v), say: () => (bound ? 'bound' : has ? 'with an oxygen atom' : 'free') },
    ],
  });
  stage.numbers(() => `${bound ? 'Chlorine is **bound** in HCl' : has ? '[d:Cl] holds an [a:O]' : '[d:Cl] is free'} | ozone broken: **${broken}** | [c:UV] gets through: ${rays()} of ${COLUMNS}`);
  const another = () => { [p, has, bound] = [[208, 212], false, false]; };
  stage.buttons([['Another chlorine atom', another]]);
  /** Takes the molecule [i] apart and hands the oxygen on. */
  const cut = (i) => { if (bound) another(); if (gone.has(i)) return; if (has) take(...SITES[3]); take(X(i), Y(i)); if (has) take(...SITES[3]); };
  const via = async (film, i) => { await film.move(p, [X(i), Y(i)], 0.6); await film.move(p, SITES[3], 0.5); };
  return {
    checks: { one: () => broken > 0 && !has && !bound, ray: () => rays() > 0, heal: () => bound && broken > 0 && !gone.size },
    solve: {
      one: () => { cut(14); stage.update(); },
      ray: () => { for (const i of [14, 8, 2]) cut(i); stage.update(); },
      heal: () => { if (has) take(...SITES[3]); take(...GAS); gone.clear(); stage.update(); },
    },
    film: {
      one: async (film) => { await film.move(p, [X(14), Y(14)], 1); await film.wait(0.4); await film.move(p, SITES[3], 0.8); },
      ray: async (film) => { await via(film, 8); await film.move(p, [X(2), Y(2)], 0.7); await film.wait(0.6); },
      heal: async (film) => { if (has) await film.move(p, SITES[3], 0.6); await film.move(p, [150, 200], 0.5); await film.move(p, GAS, 0.7); await film.wait(1); },
    },
  };
});
