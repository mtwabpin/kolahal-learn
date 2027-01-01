// Oil and vinegar: a jar that is shaken by its lid. Shaking breaks the oil into drops. Bare drops rise and flow together again,
// drops with egg yolk around them stay as they are, and when there are many of them they can't get past each other.
visual('chemistry-shake-the-jar', (stage) => {
  const X = 180, WIDE = 150, LEFT = X - WIDE / 2, FLOOR = 284, LID = 54, VINEGAR = 50, OIL = [17, 50, 150], SIZES = [0, 16, 11, 7], FULL = 130;
  let oil, yolk, coated, drops, work, shift = 0, parted;
  function fresh() { [oil, yolk, coated, drops, work, parted] = [0, false, false, [], 0, false]; }
  fresh();
  const tall = () => VINEGAR + OIL[oil], top = () => FLOOR - tall();
  const level = () => Math.min(3, Math.floor(work / FULL * 3 + 1e-6));
  /** How tall the layer of oil on the top is: all the oil that isn't in drops. */
  const layer = () => Math.max(0, OIL[oil] - drops.reduce((s, d) => s + Math.PI * d.r ** 2, 0) / WIDE);
  const part = () => Math.round(100 * OIL[oil] / tall());
  /** All the oil as drops of about radius [r], evenly in the jar: places of a honeycomb as wide as it can be. */
  function spread(r) {
    const count = Math.round(OIL[oil] * WIDE / (Math.PI * r * r)), w = WIDE - 2 * r - 2, h = tall() - 2 * r - 2;
    r = Math.sqrt(OIL[oil] * WIDE / (Math.PI * count));
    for (let s = 60; ; s -= 0.25) {
      // As many rows as it takes, over the whole height, if they don't come too close.
      const all = [];
      let rows = 0;
      for (; all.length < count; rows++) for (let x = rows % 2 ? s / 2 : 0; x <= w; x += s) all.push([x, rows]);
      const step = rows > 1 ? h / (rows - 1) : h;
      if (rows > 1 && step < s * 0.84) continue;
      for (const p of all) p[1] *= rows > 1 ? step : 0;
      // Loose ones lie a little out of line, so that it isn't a pattern.
      const loose = Math.max(0, s - 2 * r) * 0.35, down = (h - Math.max(...all.map((p) => p[1]))) / 2, side = (w - Math.max(...all.map((p) => p[0]))) / 2;
      return Array.from({ length: count }, (_, i) => {
        const [x, y] = all[Math.floor(i * all.length / count)], a = i * 2.4;
        return { x: LEFT + r + 1 + limit(x + side + loose * Math.cos(a), 0, w), y: top() + r + 1 + limit(y + down + loose * Math.sin(a), 0, h), r };
      });
    }
  }
  function shake(way) {
    const before = level();
    work = Math.min(FULL, work + way);
    if (level() > before) { drops = spread(SIZES[level()]); coated = yolk; parted = false; }
  }
  /** Bare drops rise, join those they touch, and then the layer. Gives whether there are any left. */
  function flow(s) {
    const edge = top() + layer();
    for (const d of drops) d.y -= (9 + d.r * 1.6) * s;
    for (let i = 0; i < drops.length; i++) {
      for (let k = drops.length - 1; k > i; k--) {
        const a = drops[i], b = drops[k];
        if (Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 0.96) continue;
        const m = a.r ** 2 + b.r ** 2, r = Math.sqrt(m);
        drops[i] = { x: limit((a.x * a.r ** 2 + b.x * b.r ** 2) / m, LEFT + Math.min(r, 70) + 1, LEFT + WIDE - Math.min(r, 70) - 1), y: (a.y * a.r ** 2 + b.y * b.r ** 2) / m, r };
        drops.splice(k, 1);
        break; // one in each picture, so that it can be followed
      }
    }
    drops = drops.filter((d) => d.y - d.r > edge - 2);
    return drops.length > 0;
  }
  function settle() {
    if (stage.held) return;
    shift = 0;
    if (coated) return;
    // With yolk in the jar short shakes add up, for a finger that lets go between them.
    if (!yolk) work = 0;
    if (!drops.length) return;
    if (stage.calm) { drops = []; parted = true; } else run.go();
  }

  const svg = stage.svg(360, 300, 'A jar with vinegar and a layer of oil on it, and a lid to shake it by');
  const jar = svg.group();
  const water = jar.add('path', { class: 'a area plain' }), fat = jar.add('path', { class: 'b solid plain' }), balls = jar.group();
  jar.add('path', { d: `M${LEFT - 3} 66V${FLOOR - 10}q0 14 14 14H${LEFT + WIDE - 11}q14 0 14 -14V66`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  jar.add('rect', { x: LEFT - 8, y: LID - 13, width: WIDE + 16, height: 26, rx: 7, style: 'fill:var(--tile);stroke:var(--text);stroke-width:2.5' });
  jar.add('path', { d: `M${X + 42} ${LID - 7}V${LID + 7}M${X + 37} ${LID - 3}l5 -5l5 5M${X + 37} ${LID + 3}l5 5l5 -5`, class: 'e bold' });
  jar.add('circle', { cx: X, cy: LID, r: 9, class: 'e grip' });
  jar.add('circle', { cx: X, cy: LID, r: 16, class: 'e halo' });
  const names = ['oil', 'vinegar', 'egg yolk'].map((t, i) => jar.add('text', { x: LEFT + WIDE + 14, class: `${['b', 'a', 'd'][i]} strong` }, t));
  function draw() {
    settle();
    const y = top(), l = layer(), thick = coated && oil === 2 && level() === 3 && l < 1;
    svg.set(jar.root, { transform: `translate(0 ${round(shift, 1)})` });
    // What is thick keeps a hump on its top, and what is liquid is flat.
    svg.set(water, { d: `M${LEFT} ${y}${thick ? 'q20 2 46 -7t40 1t64 6' : `h${WIDE}`}V${FLOOR - 8}q0 10 -10 10H${LEFT + 10}q-10 0 -10 -10Z` });
    svg.set(fat, { d: l > 0.5 ? `M${LEFT} ${y}h${WIDE}v${l}h${-WIDE}Z` : '' });
    balls.clear();
    for (const d of drops) {
      balls.add('circle', { cx: d.x, cy: d.y, r: d.r - 0.6, class: 'b solid plain' });
      if (coated) balls.add('circle', { cx: d.x, cy: d.y, r: d.r - 1, class: 'd', style: 'stroke-width:3;stroke-dasharray:.1 4.6' });
    }
    // Yolk that was not shaken yet lies between the two.
    if (yolk && !coated) for (let k = 0; k < 16; k++) balls.add('circle', { cx: LEFT + 8 + k * 9, cy: y + l + 3, r: 3.5, class: 'd dot', style: 'stroke-width:1' });
    svg.show(names[0], l > 12);
    svg.show(names[1], !drops.length);
    svg.show(names[2], yolk);
    svg.set(names[0], { y: y + l / 2 + 2 });
    svg.set(names[1], { y: FLOOR - 8 });
    svg.set(names[2], { y: coated ? FLOOR - 24 : y + l + 11 });
  }
  const run = stage.motion((s) => {
    if (coated || !drops.length) { run.rest(); return; }
    if (!flow(s)) { parted = true; run.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  let strokes = 0;
  stage.handle({
    at: () => [X, LID + shift],
    to: (x, y) => { const to = limit(y - LID, -28, 14); shake(Math.abs(to - shift)); shift = to; },
    axes: [{ label: 'Shake the jar', min: 0, max: 20, step: 1, get: () => strokes, set: (v) => { strokes = v >= 20 ? 0 : v; shake(FULL); }, say: (v) => `${v} times` }],
  });
  stage.numbers(() => {
    const state = coated ? (layer() > 1 ? 'a layer of oil: shake again' : level() < 3 ? 'large drops: shake more' : oil === 2 ? '**thick**, as mayonnaise' : '**small drops** that stay') : drops.length ? 'bare drops' : 'two layers';
    return `${part()}% [b:oil] | ${state}`;
  });
  stage.buttons([['Add egg yolk', () => { yolk = true; }], ['More oil', () => { oil = Math.min(2, oil + 1); work = 0; }], ['New jar', fresh]]);
  const [addYolk, addOil] = stage.parts.at(-1).all;
  stage.again.push(() => { addYolk.style.display = yolk ? 'none' : ''; addOil.style.display = oil === 2 ? 'none' : ''; });
  const small = () => coated && level() === 3 && !stage.held && layer() < 1;
  /** Short strokes of a finger up and down, until the drops are small. */
  const strokesOf = async (film) => { for (let i = 0; i < 7 && level() < 3; i++) await film.move([X, LID], [X, i % 2 ? LID + 14 : LID - 28], 0.2); };
  return {
    checks: { parts: () => parted && !yolk && !drops.length && !stage.held, stays: small, thick: () => small() && oil === 2 },
    solve: {
      parts: () => { fresh(); parted = true; stage.update(); },
      stays: () => { yolk = true; work = 0; shake(FULL); stage.update(); },
      thick: () => { yolk = true; oil = 2; work = 0; shake(FULL); stage.update(); },
    },
    film: {
      // One long shake: the finger goes up once, and the jar goes up and down with it many times.
      parts: async (film) => {
        await film.move([X, LID], [X, LID - 20], 1, (x, y) => { const p = (LID - y) / 20, to = p < 1 ? -14 + 14 * Math.cos(p * 25) : 0; stage.held = p < 1; shake(Math.abs(to - shift)); shift = to; });
        await film.wait(4.6);
      },
      stays: async (film) => { await film.press('Add egg yolk', 0.3); await strokesOf(film); },
      thick: async (film) => { while (oil < 2) await film.press('More oil', 0.2); await strokesOf(film); },
    },
  };
});
