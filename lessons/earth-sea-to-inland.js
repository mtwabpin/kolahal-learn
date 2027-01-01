// Eight towns on one line from the Atlantic to the Pacific, all at 50° to 53° north. The finger moves through the towns and through the year: the temperatures of the whole line rise and fall, little at
// the western sea and very much inland. All values are measured: means of each month, 1991 to 2020.
visual('earth-sea-to-inland', (stage) => {
  const TOWNS = [ // degrees east, and the mean temperature of each month in °C
    ['Valentia', -10.2, [7.4, 7.5, 8.2, 9.6, 11.7, 13.8, 15.3, 15.4, 14.3, 12, 9.5, 8.1]],
    ['Berlin', 13.4, [0.7, 1.6, 4.6, 9.7, 14.2, 17.6, 19.6, 19.2, 14.7, 9.6, 4.9, 1.8]],
    ['Warsaw', 21, [-1.5, -0.4, 3.2, 9.2, 14.3, 17.7, 19.7, 19.1, 14, 8.7, 3.8, -0.1]],
    ['Samara', 50.2, [-9.6, -9.3, -2.9, 7.5, 15.6, 19.8, 21.9, 19.9, 13.8, 6.5, -1.7, -7.8]],
    ['Astana', 71.4, [-14.5, -13.6, -6, 6.5, 14.5, 19.6, 20.6, 19.1, 12.6, 5, -5.2, -12]],
    ['Irkutsk', 104.3, [-17.6, -14.1, -5.5, 3.6, 10.4, 16.4, 19, 16.4, 9.5, 2, -7.6, -15.4]],
    ['Blagoveshchensk', 127.5, [-21, -16.1, -6.4, 4.9, 13.2, 19.4, 22.2, 19.9, 13, 3.5, -9.8, -19.8]],
    ['Petropavlovsk', 158.6, [-6.5, -6.1, -3.4, 0.4, 4.8, 9.5, 13, 13.7, 10.7, 5.5, -0.6, -5]],
  ];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const W = 360, H = 328, LEFT = 30, RIGHT = 350, TOP = 20, FOOT = 168, X = (lon) => 44 + (lon + 10.2) / 168.8 * 292, Y = (t) => FOOT - (t + 24) / 50 * (FOOT - TOP);
  const T2 = 228, F2 = 304, MX = (m) => LEFT + 14 + m * 26.4, Y2 = (t) => F2 - (t + 24) / 50 * (F2 - T2);
  let town = 2, month = 3;
  const low = (k) => Math.min(...TOWNS[k][2]), high = (k) => Math.max(...TOWNS[k][2]), gap = (k) => high(k) - low(k);

  const svg = stage.svg(W, H, 'Temperatures along a line from the Atlantic to the Pacific in one month, and below the year of one town');
  const soft = (list, y) => { let d = `M${round(list[0][0], 1)} ${round(y(list[0][1]), 1)}`; for (let k = 1; k < list.length; k++) { const [x0, v0] = list[k - 1], [x1, v1] = list[k], m = (x0 + x1) / 2; d += `C${round(m, 1)} ${round(y(v0), 1)} ${round(m, 1)} ${round(y(v1), 1)} ${round(x1, 1)} ${round(y(v1), 1)}`; } return d; };
  for (const [y, top] of [[Y, 1], [Y2, 0]]) for (const t of [-20, -10, 0, 10, 20]) {
    if (!top && t % 20) continue;
    svg.add('path', { d: `M${LEFT} ${y(t)}H${RIGHT}`, class: t ? 'grid' : 'axis' });
    svg.add('text', { x: LEFT - 5, y: y(t) + 4, class: 'end', style: 'fill:var(--text)' }, say(t));
  }
  const xs = TOWNS.map((t) => X(t[1])), hi = TOWNS.map((t, k) => [xs[k], high(k)]), lo = TOWNS.map((t, k) => [xs[k], low(k)]).reverse();
  svg.add('path', { d: `${soft(hi, Y)}L${soft(lo, Y).slice(1)}Z`, class: 'f area plain', style: 'fill-opacity:.25' });
  svg.add('text', { x: LEFT + 4, y: 13, style: 'fill:var(--text)' }, '°C, all along the line');
  // Sea, land, sea.
  svg.add('rect', { x: LEFT, y: FOOT + 2, width: xs[0] - LEFT - 4, height: 11, class: 'a area plain', style: 'fill-opacity:.7' });
  svg.add('rect', { x: xs[7] + 4, y: FOOT + 2, width: RIGHT - xs[7] - 4, height: 11, class: 'a area plain', style: 'fill-opacity:.7' });
  svg.add('path', { d: `M${xs[0] - 4} ${FOOT + 13}q3 -11 8 -11H${xs[7] - 4}q5 0 8 11Z`, class: 'd area plain', style: 'fill-opacity:.7' });
  const up = svg.add('path', { class: 'e', style: 'stroke-dasharray:3 4' });
  const now = svg.add('path', { class: 'c heavy', style: 'stroke-linecap:round' }), dots = xs.map((x) => svg.add('circle', { cx: x, r: 3.5, class: 'c solid plain' }));
  const spot = svg.add('circle', { r: 6, class: 'c grip' }), value = svg.add('text', { class: 'middle strong', style: 'fill:var(--text);paint-order:stroke;stroke:var(--card);stroke-width:5;stroke-linejoin:round' });
  const halo = svg.add('circle', { cy: FOOT + 8, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: FOOT + 8, r: 8, class: 'e grip' });

  const name = svg.add('text', { x: LEFT + 4, y: 210, class: 'e strong' });
  const spread = svg.add('path', { class: 'f area plain', style: 'fill-opacity:.25' }), year = svg.add('path', { class: 'e bold' });
  MONTHS.forEach((m, k) => svg.add('text', { x: MX(k), y: H - 4, class: 'middle', style: 'fill:var(--text)' }, m[0]));
  const stem = svg.add('path', { class: 'c', style: 'stroke-dasharray:3 4' }), ring = svg.add('circle', { r: 14, class: 'c halo' }), knob = svg.add('circle', { r: 8, class: 'c grip' });

  function draw() {
    const [title, , t] = TOWNS[town], v = t[month], x = xs[town];
    svg.set(now, { d: soft(TOWNS.map((w, k) => [xs[k], w[2][month]]), Y) });
    dots.forEach((e, k) => svg.set(e, { cy: Y(TOWNS[k][2][month]) }));
    svg.set(up, { d: `M${x} ${FOOT}V${Y(v)}` });
    svg.set(spot, { cx: x, cy: Y(v) });
    svg.set(value, { x: limit(x, 56, 326), y: Y(v) + (v > 12 ? 22 : -12) }, `${say(v, 1)}`);
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(name, {}, `${title}, through the year`);
    svg.set(spread, { d: `M${LEFT} ${Y2(high(town))}H${RIGHT}V${Y2(low(town))}H${LEFT}Z` });
    svg.set(year, { d: soft(t.map((w, m) => [MX(m), w]), Y2) });
    svg.set(stem, { d: `M${MX(month)} ${T2 - 2}V${F2}` });
    for (const e of [ring, knob]) svg.set(e, { cx: MX(month), cy: Y2(v) });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${TOWNS[town][0]}** in ${MONTHS[month]}: ${say(TOWNS[town][2][month], 1)} °C | coldest to warmest month: **${say(gap(town), 1)} °C**`);
  const setTown = (k) => { town = limit(Math.round(k), 0, 7); }, setMonth = (m) => { month = limit(Math.round(m), 0, 11); };
  stage.handle({
    at: () => [xs[town], FOOT + 8], way: 'sideways', to: (x) => setTown(xs.reduce((best, v, k) => (Math.abs(v - x) < Math.abs(xs[best] - x) ? k : best), 0)),
    axes: [{ label: 'The town, from west to east', min: 0, max: 7, step: 1, get: () => town, set: setTown, say: (k) => `${TOWNS[k][0]}, ${say(gap(k), 1)} degrees from the coldest to the warmest month` }],
  });
  stage.handle({
    at: () => [MX(month), Y2(TOWNS[town][2][month])], way: 'sideways', to: (x) => setMonth((x - LEFT - 14) / 26.4),
    axes: [{ label: 'The month', min: 0, max: 11, step: 1, get: () => month, set: setMonth, say: (m) => `${MONTHS[m]}, ${say(TOWNS[town][2][m], 1)} degrees` }],
  });
  const solve = (k, m) => () => { [town, month] = [k, m]; stage.update(); };
  return {
    checks: { mild: () => !stage.held && town === 0, harsh: () => !stage.held && town === 6 && month === 0, other: () => !stage.held && town === 7 && month === 0 },
    solve: { mild: solve(0, 3), harsh: solve(6, 0), other: solve(7, 0) },
  };
});
