// A sieve with marbles, peas and sand, cut open from the side. A finger shakes it, and what is smaller than the holes falls into the bowl.
// All is to scale: 2.3 units for a millimeter, the sand a little too large so that it can be seen.
visual('primary-separating-sieve', (stage) => {
  const MM = 2.3, MID = 128, HALF = 104, FLOOR = 98, BOWL = 238, REACH = 18;
  const SIZE = { sand: 1, peas: 8, marbles: 14 }, KINDS = ['marbles', 'peas', 'sand'];
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;

  // ---- The grains: where each lies over the floor of the sieve, and after how much shaking it finds a hole ----

  const grains = [];
  const put = (kind, x, up) => grains.push({ kind, x, up, at: 15 + (grains.length * 37 % 39), bowl: -1, t: 0 });
  for (const x of [-64, 0, 64]) put('marbles', x, 16);
  for (const [x, up] of [[-32, 9.5], [32, 9.5], [-91, 9.5], [91, 9.5], [-30, 28], [34, 28]]) put('peas', x, up);
  for (let i = 0; i < 260; i++) {
    const x = -99 + (i * 47 % 89) * 2.23, up = 2.2 + Math.floor(i / 52) * 3.6;
    // Sand lies only where there is room between the large ones.
    if (grains.every((g) => Math.hypot(g.x - x, g.up - up) > (g.kind === 'sand' ? 3.4 : SIZE[g.kind] * MM / 2 + 1.5))) put('sand', x, up);
  }
  /** What goes through: only what is smaller than a hole. */
  const fits = (kind, hole) => SIZE[kind] < hole;

  let hole = 4, shift = 0, way = 0, bowl = 0;
  const all = (kind, where) => grains.filter((g) => g.kind === kind).every((g) => g.bowl === where);
  const inside = (where) => KINDS.filter((k) => grains.some((g) => g.kind === k && g.bowl === where));

  // ---- The picture ----

  const svg = stage.svg(360, 254, 'A sieve with marbles, peas and sand, and a bowl under it');
  const dish = (to, x, y, half) => to.add('path', { d: `M${x - half - 8} ${y - 46}L${x - half + 4} ${y}H${x + half - 4}L${x + half + 8} ${y - 46}`, class: 'f', style: `${fill('muted', 10)};stroke-width:3` });
  const sides = [0, 1].map((n) => ({ x: 304, y: 66 + n * 96 }));
  // Two places for bowls that are full.
  for (const s of sides) svg.add('path', { d: `M${s.x - 46} ${s.y - 24}L${s.x - 41} ${s.y + 2}H${s.x + 41}L${s.x + 46} ${s.y - 24}`, class: 'f dashed', style: 'stroke-opacity:.6' });
  const shelf = svg.group();
  dish(svg, MID, BOWL + 3, HALF);
  const net = svg.group(), dots = svg.group(), full = svg.group();
  const shapes = grains.map((g) => dots.add('circle', {
    r: { marbles: 16.1, peas: 9.2, sand: 1.9 }[g.kind],
    class: g.kind === 'marbles' ? 'c' : g.kind === 'peas' ? 'd' : 'b solid plain',
    style: g.kind === 'sand' ? null : fill(g.kind === 'marbles' ? 'bad' : 'good', 55),
  }));
  const grip = [full.add('circle', { r: 15, class: 'e halo' }), full.add('circle', { r: 9, class: 'e grip' })];
  const arrows = [full.arrow('e bold'), full.arrow('e bold')];

  function draw() {
    const x0 = MID + shift;
    net.clear();
    net.add('path', { d: `M${x0 - HALF} ${FLOOR - 62}V${FLOOR + 4}M${x0 + HALF} ${FLOOR - 62}V${FLOOR + 4}`, style: 'stroke:var(--text);stroke-width:5' });
    // The wires, with the holes between them as wide as they are for the grains.
    const wires = Math.round(2 * HALF / (hole * MM + 3)), gap = hole * MM + 3, first = x0 - wires * gap / 2;
    for (let i = 0; i <= wires; i++) {
      const x = first + i * gap;
      if (x > x0 - HALF && x < x0 + HALF) net.add('circle', { cx: x, cy: FLOOR + 2, r: 2.2, style: 'fill:var(--text);stroke:none' });
    }
    net.add('path', { d: `M${x0 - HALF} ${FLOOR + 8}H${x0 + HALF}`, style: 'stroke:var(--text);stroke-width:1;stroke-dasharray:1 5;stroke-opacity:.5' });
    grains.forEach((g, i) => {
      const from = [x0 + g.x, FLOOR - g.up], side = g.bowl >= 0 && g.bowl < bowl;
      let [x, y] = from;
      if (g.bowl >= 0) { const p = g.t * g.t; x = from[0] + (MID + g.x * 0.94 - from[0]) * g.t; y = from[1] + (BOWL - g.up - from[1]) * p; }
      if (side) { const s = sides[g.bowl]; x = s.x + g.x * 0.4; y = s.y - g.up * 0.4; }
      svg.set(shapes[i], { transform: `translate(${round(x, 1)} ${round(y, 1)})${side ? ' scale(.4)' : ''}` });
    });
    shelf.clear();
    for (let n = 0; n < bowl; n++) {
      const s = sides[n];
      shelf.add('path', { d: `M${s.x - 46} ${s.y - 24}L${s.x - 41} ${s.y + 2}H${s.x + 41}L${s.x + 46} ${s.y - 24}`, class: 'f', style: `${fill('muted', 10)};stroke-width:2.5` });
      shelf.add('text', { x: s.x, y: s.y + 20, class: 'middle', style: 'fill:var(--text)' }, inside(n).join(' and '));
    }
    for (const e of grip) svg.set(e, { cx: x0, cy: FLOOR - 66 });
    arrows[0].to(x0 - 24, FLOOR - 66, x0 - 52, FLOOR - 66);
    arrows[1].to(x0 + 24, FLOOR - 66, x0 + 52, FLOOR - 66);
  }

  // ---- What a finger does ----

  function fall() {
    for (const g of grains) if (g.bowl < 0 && fits(g.kind, hole) && way >= g.at) { g.bowl = bowl; g.t = stage.calm ? 1 : 0.01; }
    motion.go();
  }
  const motion = stage.motion((s) => {
    let some = false;
    for (const g of grains) if (g.bowl >= 0 && g.t < 1) { g.t = Math.min(1, g.t + s * 2.2); some = true; }
    if (some) draw(); else motion.rest();
  }, { held: false });
  const shake = (to) => { const next = limit(to, -REACH, REACH); way += Math.abs(next - shift); shift = next; fall(); };
  const start = () => { for (const g of grains) { g.bowl = -1; g.t = 0; } [way, bowl, shift] = [0, 0, 0]; };
  const another = () => { if (bowl < 2 && inside(bowl).length) { bowl++; for (const g of grains) if (g.bowl >= 0) g.t = 1; } };

  stage.drawn(draw);
  const list = (names) => (names.length ? names.join(', ') : 'nothing');
  stage.numbers(() => `On the sieve: **${list(inside(-1))}** | In the bowl: **${list(inside(bowl))}**`);
  stage.handle({ at: () => [MID + shift, FLOOR - 66], to: (x) => shake(x - MID), way: 'sideways', axes: [{ label: 'The sieve, to the left and right', min: -REACH, max: REACH, step: 6, get: () => shift, set: shake, say: (v) => say(v, 0) }] });
  stage.slider({ label: 'Width of the holes', min: 2, max: 16, step: 2, get: () => hole, set: (v) => { if (v !== hole) way = 0; hole = v; }, say: (v) => `${v} mm` });
  stage.buttons([['Another bowl', another], ['Start again', start]]);

  const through = (size) => { hole = size; way = 0; for (let i = 0; i < 8; i++) shake(i % 2 ? -REACH : REACH); shake(0); };
  const alone = () => [0, 1, 2].some((n) => all('peas', n) && inside(n).length === 1);
  const rock = async (film) => { for (const x of [-18, 18]) await film.set(0, x); await film.wait(0.3); };
  return {
    checks: {
      shake: () => grains.every((g) => g.kind !== 'sand' || g.bowl >= 0) && grains.some((g) => g.kind === 'sand'),
      marbles: () => all('marbles', -1) && inside(-1).length === 1,
      peas: alone,
    },
    solve: {
      shake: () => { start(); through(4); stage.update(); },
      marbles: () => { start(); through(10); stage.update(); },
      peas: () => { start(); through(4); another(); through(10); stage.update(); },
    },
    film: {
      shake: rock,
      marbles: async (film) => { await film.set(1, 10); await rock(film); },
      peas: async (film) => { await film.press('Start again'); await film.set(1, 4); await rock(film); await film.press('Another bowl'); await film.set(1, 10); await rock(film); },
    },
  };
});
