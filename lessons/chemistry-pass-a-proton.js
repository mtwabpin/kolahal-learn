// Acids and bases: a finger takes an H⁺ from one molecule and gives it to another, and both are charged after that.
visual('chemistry-pass-a-proton', (stage) => {
  // What a molecule is without the H⁺ it can pass on, how many of them it has and can have, and its names and charges from none up.
  // least: it keeps so many. Chloride (most at the start) never takes its one back.
  const KINDS = {
    chlorine: { symbol: 'Cl', color: 'd', r: 22, least: 0, most: 0, slots: [0], names: ['Cl⁻', 'HCl'], charge: -1 },
    water: { symbol: 'O', color: 'a', r: 19, least: 1, most: 3, slots: [142, 38, -90], names: ['', 'OH⁻', 'H₂O', 'H₃O⁺'], charge: -2 },
    ammonia: { symbol: 'N', color: 'b', r: 20, least: 3, most: 4, slots: [150, 30, -140, -40], names: ['', '', '', 'NH₃', 'NH₄⁺'], charge: -3 },
  };
  const START = [['chlorine', 1], ['water', 2], ['water', 2], ['water', 2], ['water', 2], ['ammonia', 3]];
  const W = 360, H = 276, NEAR = 62, X = (i) => 60 + (i % 3) * 118, Y = (i) => (i < 3 ? 74 : 208);
  let all;
  const begin = () => { all = START.map(([kind, has]) => ({ ...KINDS[kind], kind, has, finger: null })); };
  begin();
  const charge = (m) => m.has + m.charge, gives = (m) => m.has > m.least, takes = (m) => m.has < m.most;
  const count = (name) => all.filter((m) => m.names[m.has] === name).length;
  const slot = (i, k) => { const m = all[i], a = m.slots[k] * Math.PI / 180, d = m.r + 15; return [X(i) + d * Math.cos(a), Y(i) + d * Math.sin(a)]; };
  /** The one H⁺ of a molecule that can go: the last it got. */
  const spot = (i) => all[i].finger ?? (gives(all[i]) ? slot(i, all[i].has - 1) : [X(i), Y(i)]);
  const pass = (i, k) => { if (i !== k && gives(all[i]) && takes(all[k])) { all[i].has--; all[k].has++; } };
  function drop(i) {
    const [x, y] = all[i].finger;
    all[i].finger = null;
    let best = i, far = Infinity;
    all.forEach((m, k) => { const d = Math.hypot(X(k) - x, Y(k) - y); if (d < far) [best, far] = [k, d]; });
    if (far < NEAR) pass(i, best);
  }

  const svg = stage.svg(W, H, 'Hydrogen chloride, water and ammonia molecules. Their hydrogen can be moved from one to another');
  svg.add('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 16, class: 'a area plain', style: 'fill-opacity:.08' });
  const picture = svg.group();
  function draw() {
    if (!stage.held) all.forEach((m, i) => { if (m.finger) drop(i); });
    picture.clear();
    const carried = all.findIndex((m) => m.finger);
    all.forEach((m, i) => {
      const x = X(i), y = Y(i), stay = m.has - (m.finger ? 1 : 0);
      // While one is carried: who could take it.
      if (carried >= 0 && carried !== i && takes(m)) picture.add('circle', { cx: x, cy: y, r: 46, class: 'e dashed' });
      for (let k = 0; k < stay; k++) { const [a, b] = slot(i, k); picture.add('line', { x1: x, y1: y, x2: a, y2: b, class: 'f heavy' }); }
      picture.add('circle', { cx: x, cy: y, r: m.r, class: `${m.color} dot` });
      picture.add('text', { x, y: y + 5, class: 'middle on' }, m.symbol);
      for (let k = 0; k < stay; k++) {
        const [cx, cy] = slot(i, k);
        if (k === m.has - 1 && gives(m)) picture.add('circle', { cx, cy, r: 16, class: 'c halo' });
        picture.add('circle', { cx, cy, r: 11, class: 'c dot' });
        picture.add('text', { x: cx, y: cy + 4.5, class: 'middle on' }, 'H');
      }
      const now = m.has - (m.finger ? 1 : 0), name = m.names[now], c = now + m.charge;
      picture.add('text', { x, y: y + 56, class: c ? `${c > 0 ? 'c' : 'a'} strong middle` : 'middle' }, name);
    });
    if (carried >= 0) {
      const [cx, cy] = all[carried].finger;
      picture.add('circle', { cx, cy, r: 13, class: 'c grip' });
      picture.add('text', { x: cx, y: cy + 4.5, class: 'middle on' }, 'H⁺');
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:H₃O⁺]: **${count('H₃O⁺')}** | [a:OH⁻]: **${count('OH⁻')}**`);
  const handles = all.map((_, i) => stage.handle({
    at: () => spot(i), to: (x, y) => { if (gives(all[i])) all[i].finger = [limit(x, 12, W - 12), limit(y, 12, H - 12)]; },
    axes: [{ label: `Molecule ${i + 1} gives its H⁺ to molecule`, min: 0, max: 6, step: 1, get: () => 0, set: (v) => { if (v) pass(i, v - 1); }, say: () => all[i].names[all[i].has] }],
  }));
  // Not hidden under a finger: it still has its H⁺ until that is let go.
  const shown = () => handles.forEach((h, i) => h.show(gives(all[i])));
  stage.again.push(shown);
  shown();
  stage.buttons([['Start again', begin]]);
  const is = (list) => () => { begin(); for (const [i, k] of list) pass(i, k); stage.update(); };
  const film = (i, k) => (finger) => finger.move(spot(i), [X(k), Y(k)]);
  const FIRST = [0, 1], SECOND = [4, 5];
  return {
    checks: {
      acid: () => !stage.held && count('Cl⁻') === 1 && count('H₃O⁺') >= 1,
      base: () => !stage.held && count('NH₄⁺') === 1 && count('OH⁻') >= 1,
      water: () => !stage.held && count('Cl⁻') === 1 && count('NH₄⁺') === 1 && !count('H₃O⁺') && !count('OH⁻'),
    },
    solve: { acid: is([FIRST]), base: is([FIRST, SECOND]), water: is([FIRST, SECOND, [1, 4]]) },
    film: { acid: film(...FIRST), base: film(...SECOND), water: async (finger) => { if (all[5].has === 3) await film(...SECOND)(finger); await film(1, 4)(finger); } },
  };
});
