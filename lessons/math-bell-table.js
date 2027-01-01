// One table for all: the edge under the bell curve of apples is pulled, and the cell of the table with the share to the left lights up. A tap on a cell
// works the other way. To the left of the mean the same cell is taken away from 1. All 30 values are calculated here.
visual('math-bell-table', (stage) => {
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(TAU);
  const below = (z) => { let sum = 0, t = z; for (let i = 0; i < 120; i++) { sum += t; t *= z * z / (2 * i + 3); } return 0.5 + phi(z) * sum; };
  const MID = 180, ONE = 52, FLOOR = 74, EDGE = 104, LEFT = 50, WIDE = 96, TOP = 142, ROW = 18, MOST = 2.9;
  let z = 0.5;
  const X = (v) => MID + v * ONE, Y = (v) => FLOOR - phi(v) * 160, grams = (v) => round(150 + 30 * v, 1);
  const svg = stage.svg(360, 326, 'The bell curve of the weights of apples with a movable edge, and a table of the shares to the left of z');
  const curve = (from, to) => Array.from({ length: 41 }, (_, i) => { const v = from + (to - from) * i / 40; return `${round(X(v), 1)} ${round(Y(v), 1)}`; }).join('L');
  const area = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.45' });
  svg.add('path', { d: `M${curve(-3.3, 3.3)}`, class: 'f bold' });
  svg.add('line', { x1: X(-3.3), x2: X(3.3), y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (let k = -3; k <= 3; k++) {
    svg.add('line', { x1: X(k), x2: X(k), y1: FLOOR - 3, y2: FLOOR + 3, class: 'axis' });
    svg.add('text', { x: X(k), y: FLOOR + 15, class: 'middle' }, grams(k));
  }
  svg.add('text', { x: 6, y: 16 }, 'apples, g');
  // The table: the whole part of z and its tenth.
  const cross = [svg.add('rect', { x: 8, width: LEFT + 3 * WIDE - 8, height: ROW, rx: 5, class: 'b area plain', style: 'fill-opacity:.18' }), svg.add('rect', { y: TOP - ROW, width: WIDE, height: 11 * ROW, rx: 5, class: 'b area plain', style: 'fill-opacity:.18' })];
  const cell = svg.add('rect', { width: WIDE, height: ROW, rx: 5, class: 'b bold' });
  svg.add('text', { x: 28, y: TOP - 5, class: 'b middle strong', style: 'stroke:none' }, 'z');
  for (let c = 0; c < 3; c++) svg.add('text', { x: LEFT + (c + 0.5) * WIDE, y: TOP - 5, class: 'b middle', style: 'stroke:none' }, `${c} +`);
  const shares = [];
  for (let r = 0; r < 10; r++) {
    svg.add('text', { x: 28, y: TOP + r * ROW + 13.5, class: 'b middle', style: 'stroke:none' }, `0.${r}`);
    for (let c = 0; c < 3; c++) shares[r * 3 + c] = svg.add('text', { x: LEFT + (c + 0.5) * WIDE, y: TOP + r * ROW + 13.5, class: 'middle', style: 'stroke:none' }, below(c + r / 10).toFixed(4));
  }
  const stem = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { cy: EDGE, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: EDGE, r: 8, class: 'e grip' });
  function draw() {
    const tenths = Math.round(Math.abs(z) * 10), c = Math.floor(tenths / 10), r = tenths % 10;
    svg.set(area, { d: `M${X(-3.3)} ${FLOOR}L${curve(-3.3, z)}L${X(z)} ${FLOOR}Z` });
    shares.forEach((t, i) => svg.set(t, { style: `stroke:none;fill:var(--text)${i === r * 3 + c ? ';font-weight:700' : ''}` }));
    svg.set(cross[0], { y: TOP + r * ROW });
    svg.set(cross[1], { x: LEFT + c * WIDE });
    svg.set(cell, { x: LEFT + c * WIDE, y: TOP + r * ROW });
    svg.set(stem, { d: `M${X(z)} ${Y(z)}V${FLOOR + 3}` }); // not through the numbers of the scale
    for (const g of [halo, grip]) svg.set(g, { cx: X(z) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const t = below(Math.abs(z)).toFixed(4); return `[e:${grams(z)} g] | [b:z = ${say(z, 1)}] | [a:lighter: ${z < 0 ? `1 − ${t} = ${(1 - Number(t)).toFixed(4)}` : t}]`; });
  const set = (v) => { z = limit(snap(v, 0.1), -MOST, MOST); };
  stage.handle({ at: () => [X(z), EDGE], way: 'sideways', to: (x) => set((x - MID) / ONE), axes: [{ label: 'Edge under the curve', min: -MOST, max: MOST, step: 0.1, get: () => z, set, say: (v) => `${grams(v)} g, z ${say(v, 1)}` }] });
  stage.tap((x, y) => {
    const c = Math.floor((x - LEFT) / WIDE), r = Math.floor((y - TOP) / ROW);
    if (c < 0 || c > 2 || r < 0 || r > 9) return;
    set(c + r / 10);
    stage.update();
  });
  const at = (v) => () => !stage.held && Math.abs(z - v) < 0.01, go = (v) => () => { z = v; stage.update(); };
  return { checks: { lighter: at(1.5), tenth: at(1.3), mirror: at(-1) }, solve: { lighter: go(1.5), tenth: go(1.3), mirror: go(-1) } };
});
