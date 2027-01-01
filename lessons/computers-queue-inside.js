// Visitors as bars from coming in to going out, one below another. Together they are a slanted band: as wide as a stay, as steep as people come, and as high as the number inside.
visual('computers-queue-inside', (stage) => {
  const W = 360, H = 318, LEFT = 14, WIDE = 332, TOP = 56, ROW = 2.9, BOTTOM = 290, MIN = WIDE / 60, FROM = 15; // FROM: when the visitor comes whose stay is pulled
  // Fixed draws: how far from its turn each one comes, and how long each stays, in shares of the average. Neighbors make up for each other, and 276 is a start with which the hour comes near to the rule everywhere.
  const chance = ((s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(276);
  const late = [], stays = [];
  for (let k = 0; k < 120; k += 2) { const v = 0.6 * chance(), u = chance() - 0.5; stays.push(1 + v, 1 - v); late.push(u, -u); }
  let rate = 24, stay = 20, now = 25, people = [], average = 0;

  /** Everyone who is inside at some moment of the hour. Number 0 comes at minute 0, those before it have numbers below 0. */
  function visit() {
    people = [];
    average = 0;
    for (let k = -60; k < rate + 1; k++) {
      const i = k + 60, from = (k + 0.5 + late[i] * 0.8) * 60 / rate, to = from + stay * stays[i];
      if (to <= 0 || from >= 60) continue;
      people.push({ from, to });
      average += (Math.min(60, to) - Math.max(0, from)) / 60;
    }
  }
  visit();
  const X = (t) => LEFT + limit(t, 0, 60) * MIN, Y = (k) => TOP + k * ROW, first = () => rate * stay / 60; // the row of who comes at minute 0
  const svg = stage.svg(W, H, 'An hour from left to right, with a bar for each visitor from coming in to going out');
  const back = svg.group(), g = svg.group(), over = svg.group();
  for (let t = 0; t <= 60; t += 10) back.add('line', { x1: X(t), x2: X(t), y1: TOP - 6, y2: BOTTOM - 14, class: 'grid' });
  const stayAt = () => [X(FROM + stay), Y(first() + rate * FROM / 60)], rateAt = () => [LEFT + WIDE - 12, Y(first() + rate) + 2];
  stage.drawn(() => {
    g.clear();
    over.clear();
    const inside = people.filter((p) => p.from <= now && p.to > now), skip = Math.max(0, people.length - Math.round(first() + rate));
    const path = (list) => list.map(([p, k]) => `M${round(X(p.from), 1)} ${round(Y(k), 1)}H${round(X(p.to), 1)}`).join('');
    const rows = people.map((p, k) => [p, k - skip / 2]);
    g.add('path', { d: path(rows.filter(([p]) => !inside.includes(p))), class: 'a', style: 'stroke-width:2;stroke-opacity:.5' });
    g.add('path', { d: path(rows.filter(([p]) => inside.includes(p))), class: 'b', style: 'stroke-width:2.4' });
    // The room as it is at this moment.
    over.add('rect', { x: LEFT, y: 8, width: WIDE, height: 28, rx: 6, class: 'f' });
    inside.forEach((_, k) => over.add('circle', { cx: LEFT + 14 + k * 11, cy: 22, r: 4.5, class: 'b solid plain' }));
    over.add('text', { x: LEFT + WIDE - 8, y: 27, class: 'b strong end' }, `${inside.length} inside`);
    const [sx, sy] = stayAt(), [rx, ry] = rateAt();
    over.add('path', { d: `M${X(FROM)} ${sy}H${sx}`, class: 'd heavy' });
    for (const [x, y, c] of [[sx, sy, 'd'], [rx, ry, 'a'], [X(now), BOTTOM, 'e']]) {
      if (c === 'e') over.add('path', { d: `M${x} 36V${y}`, class: 'e bold' });
      over.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      over.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
    }
    for (const t of [0, 30, 60]) over.add('text', { x: X(t), y: BOTTOM + 24, class: t === 0 ? '' : t === 60 ? 'end' : 'middle' }, t === 60 ? '60 min' : t);
  });
  const change = (name, v) => { if (name === 'stay') stay = limit(Math.round(v), 5, 30); else rate = limit(Math.round(v / 2) * 2, 12, 48); visit(); };
  const at = (v) => { now = limit(Math.round(v), 0, 47); };
  stage.handle({ at: stayAt, way: 'sideways', to: (x) => change('stay', (x - LEFT) / MIN - FROM), axes: [{ label: 'How long a visitor stays, in minutes', min: 5, max: 30, step: 1, get: () => stay, set: (v) => change('stay', v) }] });
  stage.handle({ at: rateAt, way: 'upright', to: (x, y) => change('rate', (y - 2 - TOP) / ROW / (1 + stay / 60)), axes: [{ label: 'How many come in an hour', min: 12, max: 48, step: 2, get: () => rate, set: (v) => change('rate', v) }] });
  stage.handle({ at: () => [X(now), BOTTOM], way: 'sideways', to: (x) => at((x - LEFT) / MIN), axes: [{ label: 'The minute that is looked at', min: 0, max: 47, step: 1, get: () => now, set: at }] });
  stage.numbers(() => `[a:${rate}] come an hour | each stays [d:${stay} min] | inside, over the hour: **≈ ${round(average, 1)}**`);
  const is_ = (r, s) => () => !stage.held && rate === r && stay === s, go = (r, s) => () => { rate = r; stay = s; visit(); stage.update(); };
  return {
    checks: { shorter: is_(24, 10), more: is_(48, 10), twelve: () => !stage.held && rate === 24 && stay === 30 },
    solve: { shorter: go(24, 10), more: go(48, 10), twelve: go(24, 30) },
  };
});
