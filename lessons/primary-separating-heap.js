// One heap of sand, iron and salt, and four tools. A dish is carried to a tool, and the tool does what it would do with what is in it:
// so the order matters, and more than one order works.
visual('primary-separating-heap', (stage) => {
  const TOOLS = ['Magnet', 'Water', 'Filter', 'Sun'], X = [45, 135, 225, 315], SLOTS = [64, 180, 296], SHELF = 232, HIGH = 62;
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  const heap = () => ({ sand: true, iron: true, salt: true, water: false });
  const names = (d) => ['sand', 'iron', 'salt', 'water'].filter((k) => d[k]);
  let dishes, first, said, pulls;
  const orders = new Set(); // the tool that came first, each time that all three were apart
  const slots = [0, 0, 0]; // for a keyboard: the tool that each dish is under
  const reset = () => { dishes = [heap()]; first = ''; said = 'Pull the dish up to a tool'; pulls = [null, null, null]; };
  reset();

  // ---- What each tool does with a dish: a list of the dishes that come out of it, and what is said ----

  function use(tool, d) {
    const without = (...away) => { const r = { ...d }; for (const k of away) r[k] = false; return r; }, only = (...kept) => without(...names(d).filter((k) => !kept.includes(k)));
    if (tool === 0) {
      if (!d.iron) return [[d], 'The magnet finds no iron here'];
      const rest = without('iron');
      return names(rest).length ? [[only('iron'), rest], 'The magnet pulls the iron out'] : [[d], 'Only iron is in this dish'];
    }
    if (tool === 1) {
      if (d.water) return [[d], 'There is water in it already'];
      return [[{ ...d, water: true }], d.salt ? 'The salt dissolves in the water' : 'It is wet now'];
    }
    if (tool === 2) {
      if (!d.water) return [[d], 'Nothing runs through. It is dry'];
      if (!d.sand && !d.iron) return [[d], 'All of it runs through the paper'];
      const solid = only('sand', 'iron');
      // Water without salt in it is poured away.
      return d.salt ? [[solid, only('salt', 'water')], 'The paper keeps what didn\'t dissolve'] : [[solid], 'The water runs through the paper'];
    }
    return d.water ? [[without('water')], 'The water goes into the air'] : [[d], 'It is dry already'];
  }
  function carry(i, tool) {
    const [out, words] = use(tool, dishes[i]), changed = out.length > 1 || names(out[0]).join() !== names(dishes[i]).join();
    if (changed && !first) first = TOOLS[tool];
    dishes.splice(i, 1, ...out);
    said = words;
    if (alone()) orders.add(first);
  }
  const alone = () => ['sand', 'iron', 'salt'].every((k) => dishes.some((d) => names(d).join() === k));

  // ---- The picture ----

  const svg = stage.svg(360, 290, 'Four tools, and under them a dish with a heap of sand, iron and salt');
  const boxes = X.map((x) => svg.add('rect', { x: x - 41, y: 6, width: 82, height: 104, rx: 16, style: 'fill:var(--tile);stroke:none' }));
  TOOLS.forEach((t, i) => svg.add('text', { x: X[i], y: 100, class: 'middle strong', style: 'stroke:none' }, t));
  const tool = X.map((x) => svg.group({ transform: `translate(${x} 48)` }));
  tool[0].add('path', { d: 'M-20 22V-4A20 20 0 0 1 20 -4V22H8V-4A8 8 0 0 0 -8 -4V22Z', class: 'c', style: fill('bad', 60) });
  tool[0].add('path', { d: 'M-20 12H-8V22H-20ZM8 12H20V22H8Z', style: 'fill:var(--text);stroke:none' });
  tool[1].add('path', { d: 'M0 -26C18 -2 20 4 20 8A20 18 0 0 1 -20 8C-20 4 -18 -2 0 -26Z', class: 'a', style: fill('info', 50) });
  tool[2].add('path', { d: 'M-27 -18H27L0 24Z', style: 'fill:var(--card);stroke:var(--text);stroke-width:3;stroke-dasharray:5 4' });
  tool[3].add('circle', { cx: 0, cy: 0, r: 14, class: 'b', style: fill('warn', 60) });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; tool[3].add('path', { d: `M${19 * Math.cos(a)} ${19 * Math.sin(a)}L${26 * Math.cos(a)} ${26 * Math.sin(a)}`, class: 'b bold' }); }
  const plates = SLOTS.map(() => svg.group()), labels = SLOTS.map((x) => svg.add('text', { x, y: SHELF + 48, class: 'middle', style: 'fill:var(--text);font-size:14px' }));
  const arrow = svg.arrow('e bold');

  const where = (i) => pulls[i] ?? [SLOTS[i], SHELF];
  function plate(g, d) {
    g.clear();
    if (d.water) {
      g.add('path', { d: 'M-47 -14H47Q42 24 0 24Q-42 24 -47 -14Z', class: 'a plain', style: fill('info', 38) });
      g.add('path', { d: 'M-46 -14H46', class: 'a bold' });
    }
    const solids = names(d).filter((k) => k === 'sand' || k === 'iron' || (k === 'salt' && !d.water)), many = solids.length * 15, rows = [[], [6, 5, 3, 1], [5, 8, 8, 6, 3], [5, 8, 10, 9, 7, 5, 1]][solids.length]; // the dish is round, so the lowest row is short
    for (let i = 0; i < many; i++) {
      let row = 0, n = i;
      while (n >= rows[row]) n -= rows[row++];
      const wide = rows[row];
      const x = (n - (wide - 1) / 2) * 7, y = 17 - row * 6.5, k = solids[(i * 7 + row) % solids.length];
      if (k === 'sand') g.add('circle', { cx: x, cy: y, r: 3.3, class: 'b solid plain' });
      if (k === 'iron') g.add('path', { d: `M${x - 3.5} ${y + 2}L${x + 3.5} ${y - 2}`, style: 'stroke:var(--text);stroke-width:3' });
      if (k === 'salt') g.add('rect', { x: x - 2.7, y: y - 2.7, width: 5.4, height: 5.4, class: 'e solid plain' });
    }
    g.add('path', { d: 'M-50 -20Q-44 26 0 26Q44 26 50 -20', style: 'stroke:var(--text);stroke-width:3' });
  }
  const near = (i) => { const [x, y] = where(i); return y < 128 ? X.findIndex((v) => Math.abs(v - x) <= 45) : -1; };
  function draw() {
    // A dish does its work when the finger lets go of it over a tool.
    if (!stage.held) for (let i = 0; i < dishes.length; i++) if (pulls[i]) { const t = near(i); pulls = [null, null, null]; if (t >= 0) carry(i, t); break; }
    plates.forEach((p, i) => {
      const d = dishes[i], on = i < dishes.length, [x, y] = where(i);
      svg.show(p, on);
      if (on) { plate(p, d); svg.set(p.root, { transform: `translate(${x} ${y})` }); }
      svg.set(labels[i], {}, on ? names(d).length === 3 && !d.water ? 'sand, iron, salt' : names(d).length > 3 ? 'all, in water' : names(d).join(', ') : '');
    });
    const held = dishes.map((_, i) => i).filter((i) => pulls[i]).map(near);
    boxes.forEach((b, t) => svg.set(b, { style: held.includes(t) ? `${fill('accent', 30)};stroke:none` : 'fill:var(--tile);stroke:none' }));
    const fresh = dishes.length === 1 && !first && !pulls[0];
    if (fresh) arrow.to(SLOTS[0], SHELF - 32, SLOTS[0], SHELF - 84); else arrow.show(false);
  }
  const grips = [];
  stage.drawn(draw);
  stage.numbers(() => `**${said}**`);
  SLOTS.forEach((slot, i) => grips.push(stage.handle({
    at: () => where(i), to: (x, y) => { pulls[i] = [limit(x, 40, 320), limit(y, HIGH, SHELF)]; },
    axes: [
      { label: `Dish ${i + 1}: which tool it is under`, min: 0, max: 3, step: 1, get: () => pulls[i] ? Math.max(0, near(i)) : slots[i], set: (v) => { slots[i] = Math.round(v); }, say: (v) => TOOLS[Math.round(v)] },
      { label: `Dish ${i + 1}: up to the tool`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v >= 1 && i < dishes.length) carry(i, slots[i]); } },
    ],
  })));
  const again = () => grips.forEach((g, i) => g.show(i < dishes.length));
  stage.again.push(again);
  again();
  stage.buttons([['Start again', reset]]);

  const go = (list) => () => { reset(); for (const [i, t] of list) carry(i, t); stage.update(); };
  const pull = (list) => async (film) => { for (const [i, t] of list) { await film.move([SLOTS[i], SHELF], [X[t], HIGH + 6], 0.7); await film.wait(0.2); } };
  // Each [dish, tool]. After the magnet the iron is dish 0 and the rest dish 1.
  const MAGNET = [[0, 0]], REST = [[1, 1], [1, 2], [2, 3]], WET = [[0, 1], [0, 2], [0, 0], [2, 3]];
  return {
    checks: { iron: () => dishes.some((d) => names(d).join() === 'iron'), three: () => alone(), other: () => alone() && orders.size > 1 },
    solve: { iron: go(MAGNET), three: go([...MAGNET, ...REST]), other: () => { go([...MAGNET, ...REST])(); go(WET)(); } },
    film: { iron: pull(MAGNET), three: pull(REST), other: async (film) => { await film.press('Start again'); await pull(WET)(film); } },
  };
});
