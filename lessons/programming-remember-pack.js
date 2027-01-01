// What goes in the backpack? Five things: each is as high as it is heavy, and its area is what it is worth. The best for every limit comes from two rows of a table.
visual('programming-remember-pack', (stage) => {
  const W = 360, U = 16, BASE = 232, MOST = 13, H = 318, INK = 'stroke:none;fill:var(--text);font-weight:600';
  const THINGS = [['A', 5, 25], ['B', 4, 19], ['C', 5, 23], ['D', 6, 22], ['E', 7, 40]]; // name, kilograms, worth
  const SLOT = (i) => 25 + i * 58, PACK = 322;
  let inside = [0, 3], most = 10, drag = null;
  /** The best worth for each limit from 0 to MOST, with the first k things: leave the last of them, or take it and fill what is left. */
  function table() {
    const t = [Array(MOST + 1).fill(0)];
    for (const [, kg, worth] of THINGS) { const row = t.at(-1); t.push(row.map((leave, l) => (l >= kg ? Math.max(leave, worth + row[l - kg]) : leave))); }
    return t;
  }
  const T = table(), best = (l) => T[5][l], kilos = () => inside.reduce((s, i) => s + THINGS[i][1], 0), worth = () => inside.reduce((s, i) => s + THINGS[i][2], 0);
  const svg = stage.svg(W, H, 'Five things of different weight and worth beside a backpack, and a table with the best worth for each limit'), shapes = svg.group();
  /** Where a thing stands: [the middle across, its lower edge]. In the backpack they lie on each other. */
  const spot = (i) => { const k = inside.indexOf(i); return k < 0 ? [SLOT(i), BASE] : [PACK, BASE - inside.slice(0, k).reduce((s, j) => s + THINGS[j][1], 0) * U]; };
  const center = (i) => { const [x, y] = spot(i); return [x, y - THINGS[i][1] * U / 2]; };
  stage.drawn(() => {
    if (!stage.held && drag) drag = null;
    shapes.clear();
    const over = kilos() > most;
    // The backpack, up to its limit.
    shapes.add('path', { d: `M${PACK - 36} ${BASE - most * U}V${BASE + 4}H${PACK + 36}V${BASE - most * U}`, class: over ? 'c heavy' : 'd heavy' });
    // Too much in it: the words stand beside the pile, as there is no room over a high one.
    shapes.add('text', over ? { x: PACK - 42, y: BASE - kilos() * U + 14, class: 'c end strong' } : { x: PACK, y: BASE - most * U - 8, class: 'd middle strong' }, over ? 'too heavy' : `${most} kg`);
    shapes.add('line', { x1: 2, x2: 282, y1: BASE + 3, y2: BASE + 3, class: 'grid bold' });
    for (const i of THINGS.map((_, k) => k).sort((p, q) => (drag?.i === p) - (drag?.i === q))) {
      const [name, kg, value] = THINGS[i], [sx, sy] = spot(i), [x, y] = drag?.i === i ? [limit(drag.x, 26, W - 26), limit(drag.y + kg * U / 2, kg * U + 2, BASE)] : [sx, sy], wide = value / kg * 8.6, high = kg * U;
      if (inside.includes(i)) shapes.add('rect', { x: SLOT(i) - wide / 2, y: BASE - high, width: wide, height: high, rx: 6, class: 'grid dashed' });
      shapes.add('rect', { x: x - wide / 2, y: y - high, width: wide, height: high - 2, rx: 6, style: 'fill:var(--card);stroke:none' });
      shapes.add('rect', { x: x - wide / 2, y: y - high, width: wide, height: high - 2, rx: 6, class: `${drag?.i === i ? 'e' : 'b'} area` });
      shapes.add('text', { x, y: y - high / 2 - 8, class: 'middle', style: `${INK};font-size:15px` }, name);
      shapes.add('text', { x, y: y - high / 2 + 8, class: 'middle', style: INK }, `${kg} kg`);
      shapes.add('text', { x, y: y - high / 2 + 23, class: 'b middle', style: 'stroke:none;font-weight:600' }, value);
    }
    // Two rows of the table: the best without E, and with it.
    const x0 = 46, w = 22.3, rows = [[T[4], 268, 'A to D'], [T[5], 297, 'A to E']], [, kg, value] = THINGS[4], take = most >= kg && value + T[4][most - kg] > T[4][most];
    const middle = (l) => x0 + (l + 0.5) * w;
    for (let l = 0; l <= MOST; l++) shapes.add('text', { x: middle(l), y: 254, class: `middle ${l === most ? 'd' : ''}`, style: l === most ? 'font-weight:700' : null }, l);
    shapes.add('text', { x: 2, y: 254 }, 'limit');
    for (const [row, y, name] of rows) {
      shapes.add('text', { x: 2, y: y + 5 }, name);
      row.forEach((v, l) => {
        const on = row === T[5] ? l === most : l === most || l === most - kg, used = row === T[5] || (take ? l === most - kg : l === most);
        if (on) shapes.add('rect', { x: x0 + l * w + 0.5, y: y - 10, width: w - 1, height: 20, rx: 5, class: `${row === T[5] ? 'd' : 'a'} ${used ? 'area bold' : 'dashed'}` });
        shapes.add('text', { x: middle(l), y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, v);
      });
    }
    const from = take ? most - kg : most;
    shapes.arrow('a').to(middle(from), 279, middle(most), 286, 6);
  });
  // More than 14 kg has no room in the drawing.
  const put = (i, on) => { const was = inside.includes(i); if (on && !was && kilos() + THINGS[i][1] <= 14) inside.push(i); if (!on && was) inside = inside.filter((k) => k !== i); };
  THINGS.forEach(([name, kg], i) => stage.handle({
    at: () => center(i), to: (x, y) => { drag = { i, x, y }; put(i, x > 288); },
    axes: [{ label: `${name}, ${kg} kg`, min: 0, max: 1, step: 1, get: () => (inside.includes(i) ? 1 : 0), set: (v) => put(i, !!v), say: (v) => (v ? 'in the backpack' : 'outside') }],
  }));
  stage.numbers(() => `in it: ${kilos()} kg, [b:worth ${worth()}] | [d:best for ${most} kg: ${best(most)}]`);
  stage.slider({ label: 'What the backpack can carry', color: 'd', min: 7, max: MOST, step: 1, get: () => most, set: (v) => { most = v; }, say: (v) => `${v} kg` });
  const done = (l) => !stage.held && most === l && kilos() <= l && worth() === best(l);
  const set = (l, list) => () => { [most, inside] = [l, [...list]]; stage.update(); };
  const film = (l, list) => async (film) => {
    for (const i of [...inside]) if (!list.includes(i)) await film.move(center(i), [SLOT(i), center(i)[1]], 0.6);
    if (most !== l) await film.set(5, l);
    for (const i of list) if (!inside.includes(i)) await film.move(center(i), [PACK, center(i)[1]], 0.6);
  };
  return {
    checks: { ten: () => done(10), eleven: () => done(11), twelve: () => done(12) },
    solve: { ten: set(10, [0, 2]), eleven: set(11, [1, 4]), twelve: set(12, [0, 4]) },
    film: { ten: film(10, [0, 2]), eleven: film(11, [1, 4]), twelve: film(12, [0, 4]) },
  };
});
