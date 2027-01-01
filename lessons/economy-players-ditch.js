// The prisoner's dilemma: two farms share a ditch. Cleaning it costs the one who does it 3 coins, and brings each farm [worth] coins. The point stands in one of
// four fields, one for each pair of decisions. Arrows say where each of the two would rather be: you go up and down, the neighbor goes sideways.
visual('economy-players-ditch', (stage) => {
  const COST = 3, LEFT = 74, TOP = 36, WIDE = 122, HIGH = 104, GAP = 30;
  let worth = 2, me = 0, other = 1; // 0 cleans, 1 leaves it
  /** What one has who does [own] while the other does [theirs]. */
  const has = (own, theirs) => worth * ((own ? 0 : 1) + (theirs ? 0 : 1)) - (own ? 0 : COST);
  /** Which decision is better for one while the other does [theirs]: 0, 1, or null when both are the same. */
  const better = (theirs) => { const d = has(0, theirs) - has(1, theirs); return d > 0 ? 0 : d < 0 ? 1 : null; };
  const both = (row, col) => has(row, col) + has(col, row);
  const X = (col) => LEFT + col * (WIDE + GAP), Y = (row) => TOP + row * (HIGH + GAP), middle = (row, col) => [X(col) + WIDE / 2, Y(row) + HIGH / 2];

  const svg = stage.svg(360, 284, 'Four fields for the decisions of you and your neighbor, with the coins of both, and arrows to where each would rather be');
  svg.add('text', { x: X(0) + WIDE / 2, y: 16, class: 'middle b' }, 'neighbor cleans');
  svg.add('text', { x: X(1) + WIDE / 2, y: 16, class: 'middle b' }, 'leaves it');
  for (const [row, words] of [[0, ['you', 'clean']], [1, ['you', 'leave it']]]) words.forEach((w, i) => svg.add('text', { x: 66, y: Y(row) + HIGH / 2 - 4 + i * 17, class: 'a end' }, w));
  const fields = svg.group(), arrows = svg.group(), grip = svg.group();

  function draw() {
    for (const g of [fields, arrows, grip]) g.clear();
    for (const row of [0, 1]) for (const col of [0, 1]) {
      const here = row === me && col === other, x = X(col), y = Y(row);
      // The ditch: water runs where it was cleaned, and both farms have more of it with both halves clean.
      fields.add('rect', { x, y, width: WIDE, height: HIGH, rx: 14, class: here ? 'e area bold' : 'f', style: here ? 'fill-opacity:.16' : 'stroke-opacity:.5' });
      for (const [half, dirty, color] of [[0, row, 'a'], [1, col, 'b']]) {
        const from = x + 12 + half * (WIDE / 2 - 10), to = from + WIDE / 2 - 14, yy = y + HIGH / 2;
        if (!dirty) fields.add('path', { d: `M${from} ${yy + 24}q${(to - from) / 4} -6 ${(to - from) / 2} 0t${(to - from) / 2} 0`, class: `${color} heavy`, style: 'stroke-opacity:.55' });
        else for (let k = 0; k < 4; k++) fields.add('path', { d: `M${from + 5 + k * 12} ${yy + 29}l-3 -11m3 11l4 -12`, class: 'f', style: 'stroke-opacity:.6' });
      }
      fields.add('text', { x: x + 14, y: y + 27, class: 'a strong', style: 'font-size:20px' }, say(has(row, col)));
      fields.add('text', { x: x + WIDE - 14, y: y + 27, class: 'b strong end', style: 'font-size:20px' }, say(has(col, row)));
    }
    // You change the row, the neighbor the column. Without an arrow both are worth the same.
    for (const at of [0, 1]) {
      const to = better(at), mx = X(at) + WIDE / 2, my = Y(at) + HIGH / 2;
      const up = [Y(0) + HIGH + 3, Y(1) - 3], side = [X(0) + WIDE + 3, X(1) - 3];
      if (to === null) { arrows.add('line', { x1: mx - 6, x2: mx + 6, y1: up[0] + 12, y2: up[0] + 12, class: 'a bold' }); arrows.add('line', { x1: side[0] + 6, x2: side[0] + 18, y1: my, y2: my, class: 'b bold' }); continue; }
      const [v, h] = to ? [up, side] : [[...up].reverse(), [...side].reverse()];
      arrows.arrow('a heavy').to(mx, v[0], mx, v[1], 14);
      arrows.arrow('b heavy').to(h[0], my, h[1], my, 14);
    }
    const [x, y] = middle(me, other);
    grip.add('circle', { cx: x, cy: y - 8, r: 15, class: 'e halo' });
    grip.add('circle', { cx: x, cy: y - 8, r: 9, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:You ${say(has(me, other))}] | [b:Neighbor ${say(has(other, me))}] | Together ${say(both(me, other))}`);
  const put = (row, col) => { me = limit(Math.round(row), 0, 1); other = limit(Math.round(col), 0, 1); };
  const named = (v) => (v ? 'leaves it' : 'cleans');
  stage.handle({
    at: () => { const [x, y] = middle(me, other); return [x, y - 8]; },
    to: (x, y) => put((y + 8 - Y(0) - HIGH / 2) / (HIGH + GAP), (x - X(0) - WIDE / 2) / (WIDE + GAP)),
    axes: [
      { label: 'Neighbor', min: 0, max: 1, step: 1, get: () => other, set: (v) => put(me, v), say: named },
      { label: 'You', min: 0, max: 1, step: 1, get: () => me, set: (v) => put(v, other), say: (v) => (v ? 'leave it' : 'clean') },
    ],
  });
  stage.slider({ label: 'What one cleaning brings each farm, in coins', color: 'd', min: 1, max: 5, get: () => worth, set: (v) => { worth = v; } });
  const go = (w, row, col) => () => { [worth, me, other] = [w, row, col]; stage.update(); };
  return {
    checks: { together: () => worth === 2 && !me && !other, rest: () => worth === 2 && me === 1 && other === 1, change: () => worth > COST && !me && !other },
    solve: { together: go(2, 0, 0), rest: go(2, 1, 1), change: go(4, 0, 0) },
    // A film leaves out the second task, so the arrows are followed here first.
    film: { change: async (film) => { await film.set(0, 1, 1); await film.wait(0.5); await film.set(1, 4); await film.set(0, 0, 0); } },
  };
});
