// The counting principle: three legs of a trip, each with some roads. Pulling at the lowest road of a leg opens or closes roads,
// and the table under the map lists every trip there is.
visual('math-counting-roads', (stage) => {
  const TOWNS = [26, 129, 232, 335], Y = 90, STEP = 26, MOST = [4, 4, 3], COLORS = ['a', 'b', 'd'], NAMES = ['1234', 'abcd', 'xyz'];
  const roads = [2, 2, 1];
  let last = 0; // the leg that was changed last: the trips over its newest road are marked
  const trips = () => roads[0] * roads[1] * roads[2];
  /** How far the middle of a leg's road number k (from 1) hangs under the line between the towns. 0 is where the grip waits without a road. */
  const hang = (k) => (k - 2.3) * STEP;
  const middle = (leg) => (TOWNS[leg] + TOWNS[leg + 1]) / 2;

  const svg = stage.svg(360, 292, 'A map of four towns in a row with roads between them, and under it a table of all trips from the first to the last');
  const map = svg.group(), table = svg.group();
  function draw() {
    map.clear();
    table.clear();
    COLORS.forEach((c, leg) => {
      for (let k = 1; k <= roads[leg]; k++) {
        const newest = leg === last && k === roads[leg], from = TOWNS[leg], wide = TOWNS[leg + 1] - from;
        map.add('path', { d: `M${from} ${Y}Q${middle(leg)} ${Y + 2 * hang(k)} ${TOWNS[leg + 1]} ${Y}`, class: `${c} ${newest ? 'heavy' : 'bold'}` });
        map.add('text', { x: from + wide * 0.27, y: Y + 4 * 0.27 * 0.73 * hang(k) + 5, class: `${c} strong middle` }, NAMES[leg][k - 1]);
      }
      const y = Y + hang(roads[leg]);
      map.add('circle', { cx: middle(leg), cy: y, r: 14, class: `${c} halo` });
      map.add('circle', { cx: middle(leg), cy: y, r: 8, class: `${c} grip` });
    });
    TOWNS.forEach((cx, i) => {
      map.add('circle', { cx, cy: Y, r: 15, style: 'fill:var(--card);stroke:var(--text)' });
      map.add('text', { x: cx, y: Y + 5, class: 'strong middle', style: 'stroke:none' }, 'ABCD'[i]);
    });
    if (!trips()) { table.add('text', { x: 180, y: 226, class: 'strong middle' }, 'No trip gets through'); return; }
    // A row for each road of the first leg, and a group of columns for each road of the second.
    const W = 27, GAP = 6, wide = roads[1] * roads[2] * W + (roads[1] - 1) * GAP, left = 180 - wide / 2, top = 176;
    for (let i = 0; i < roads[0]; i++) for (let j = 0; j < roads[1]; j++) for (let k = 0; k < roads[2]; k++) {
      const x = left + (j * roads[2] + k) * W + j * GAP, y = top + i * 27, at = [i, j, k];
      const marked = at[last] === roads[last] - 1;
      table.add('rect', { x: x + 1, y, width: W - 2, height: 24, rx: 6, class: marked ? `${COLORS[last]} area plain` : 'f area plain', style: marked ? '' : 'fill-opacity:.1' });
      const text = table.add('text', { x: x + W / 2, y: y + 17, class: 'middle', style: 'stroke:none;font-weight:600' });
      at.forEach((n, leg) => text.append(table.add('tspan', { class: COLORS[leg], style: 'fill:var(--c)' }, NAMES[leg][n])));
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${roads[0]}] · [b:${roads[1]}] · [d:${roads[2]}] = **${trips()}** ${trips() === 1 ? 'trip' : 'trips'} from A to D`);
  COLORS.forEach((_, leg) => {
    const set = (v) => { const n = limit(Math.round(v), 0, MOST[leg]); if (n !== roads[leg]) { roads[leg] = n; last = leg; } };
    stage.handle({
      at: () => [middle(leg), Y + hang(roads[leg])], way: 'upright', to: (_x, y) => set((y - Y) / STEP + 2.3),
      axes: [{ label: `Roads from ${'ABC'[leg]} to ${'BCD'[leg]}`, min: 0, max: MOST[leg], step: 1, get: () => roads[leg], set }],
    });
  });
  const go = (...list) => () => { list.forEach((n, i) => { roads[i] = n; }); stage.update(); };
  return {
    checks: { twelve: () => trips() === 12, none: () => trips() === 0, more: () => trips() === 36 },
    solve: { twelve: go(3, 4, 1), none: go(3, 0, 1), more: go(3, 4, 3) },
  };
});
