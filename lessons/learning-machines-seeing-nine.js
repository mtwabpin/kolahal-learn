// The nine numbers of a filter, each pulled up or down, and what the filter makes of a picture: the same calculation blurs, or finds edges.
visual('learning-machines-seeing-nine', (stage) => {
  const N = 24, BOX = 58, TOP = 22, CELL = 7.25, OX = 184, MOST = 8, PULL = 13; // PULL: units of the drag for a step of 1
  /** The picture, from 0 for black to 1 for white: a house under the sun. Each area is flat, so that only its edges differ. */
  function scene(x, y) {
    if (y >= 19) return 0.45;
    if (x >= 9 && x < 20 && y >= 11) return x >= 15 && x < 18 && y >= 14 ? 0.15 : x >= 11 && x < 14 && y >= 13 && y < 16 ? 1 : 0.75;
    if (y >= 5 && y < 11 && Math.abs(x - 14) <= y - 4) return 0.55;
    return Math.hypot(x - 4, y - 4.5) < 2.9 ? 1 : 0.25;
  }
  const picture = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => scene(x, y)));
  const SAME = [0, 0, 0, 0, 1, 0, 0, 0, 0];
  let w = [...SAME], from = null;
  const sum = (list) => list.reduce((s, v) => s + v, 0), total = () => sum(w);
  // At the border the cells at the edge count for those outside too.
  const pixel = (x, y) => picture[limit(y, 0, N - 1)][limit(x, 0, N - 1)];
  const result = () => picture.map((row, y) => row.map((_, x) => round(sum(w.map((v, i) => v * pixel(x + i % 3 - 1, y + Math.floor(i / 3) - 1))), 6)));

  const svg = stage.svg(360, 200, 'Nine numbers in a square of three by three, and beside it a picture of a house as the filter with these numbers shows it');
  svg.add('text', { x: 2, y: 14 }, 'filter');
  svg.add('text', { x: OX, y: 14 }, 'result');
  const X = (i) => 1 + (i % 3) * BOX, Y = (i) => TOP + Math.floor(i / 3) * BOX;
  const keys = w.map((_, i) => {
    const [x, y] = [X(i), Y(i)], tint = svg.add('rect', { x: x + 2, y: y + 2, width: BOX - 4, height: BOX - 4, rx: 10 });
    svg.add('path', { d: `M${x + BOX / 2 - 4} ${y + 12}l4 -4l4 4M${x + BOX / 2 - 4} ${y + BOX - 12}l4 4l4 -4`, class: 'f' });
    return { tint, text: svg.add('text', { x: x + BOX / 2, y: y + BOX / 2 + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:18px;font-weight:600' }) };
  });
  const dots = picture.map((row, y) => row.map((_, x) => svg.add('rect', { x: OX + x * CELL, y: TOP + y * CELL, width: CELL + 0.3, height: CELL + 0.3, class: 'plain' })));
  stage.drawn(() => {
    if (!stage.held) from = null;
    w.forEach((v, i) => {
      svg.set(keys[i].tint, { class: `${v > 0 ? 'a' : v < 0 ? 'c' : 'f'} area`, style: `fill-opacity:${v ? 0.16 + Math.abs(v) / MOST * 0.4 : 0.05}` });
      svg.set(keys[i].text, {}, say(v));
    });
    const now = result(), top = Math.max(...now.flat());
    now.forEach((row, y) => row.forEach((v, x) => { const c = top > 0 ? Math.round(255 * limit(v / top, 0, 1)) : 0; svg.set(dots[y][x], { style: `fill:rgb(${c},${c},${c})` }); }));
  });
  w.forEach((_, i) => stage.handle({
    at: () => [X(i) + BOX / 2, Y(i) + BOX / 2], way: 'upright',
    to: (x, y) => { from ??= w[i]; w[i] = limit(from + Math.round((Y(i) + BOX / 2 - y) / PULL), -MOST, MOST); },
    axes: [{ label: `Number in row ${Math.floor(i / 3) + 1}, column ${i % 3 + 1}`, min: -MOST, max: MOST, step: 1, get: () => w[i], set: (v) => { w[i] = v; } }],
  }));
  stage.numbers(() => { const top = Math.max(...result().flat()); return `The nine together: **${say(total())}** | ${top > 0 ? `white = ${say(top, 2)}, black = 0 or less` : 'black = 0 or less'}`; });
  stage.buttons([['All 0', () => { w = w.map(() => 0); }], ['All 1', () => { w = w.map(() => 1); }], ['Only the middle', () => { w = [...SAME]; }]]);
  const outer = () => w.filter((_, i) => i !== 4), row = (r) => sum(w.slice(3 * r, 3 * r + 3)), column = (c) => w[c] + w[c + 3] + w[c + 6];
  const put = (list) => () => { w = list; stage.update(); };
  const pull = (film, i, by) => { const p = [X(i) + BOX / 2, Y(i) + BOX / 2]; return film.move(p, [p[0], p[1] - by * PULL], 1); };
  const still = (test) => () => !stage.held && test();
  return {
    checks: {
      blur: still(() => w[0] > 0 && w.every((v) => v === w[0])),
      outline: still(() => total() === 0 && w[0] > 0 && outer().every((v) => v === w[0])),
      left: still(() => [0, 1, 2].every((r) => row(r) === 0) && column(0) < 0 && column(2) > 0),
    },
    solve: { blur: put(SAME.map(() => 1)), outline: put([1, 1, 1, 1, -8, 1, 1, 1, 1]), left: put([0, 0, 0, -1, 0, 1, 0, 0, 0]) },
    film: {
      blur: async (film) => { await film.press('All 1', 0.8); },
      outline: async (film) => { await film.press('All 1', 0.2); await pull(film, 4, -9); await film.wait(0.5); },
      left: async (film) => { await film.press('All 0', 0.2); await pull(film, 3, -1); await pull(film, 5, 1); await film.wait(0.6); },
    },
  };
});
