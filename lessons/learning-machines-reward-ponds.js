// Trying or taking: a day of 100 casts at three ponds. Up to the line every pond is tried in turn, after it only the one that did best so far. Below, on the same
// scale, the fish of a day on average for every place of the line: worked out from the chances, not tried out.
visual('learning-machines-reward-ponds', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 318, CASTS = 100, CHANCE = [0.3, 0.7, 0.5], NAMES = ['A', 'B', 'C'], COLORS = ['a', 'd', 'c'], MOST = 33;
  const LEFT = 32, CAST = 2.6, LANE = [34, 74, 114], GRIP = 152, TOP = 190, LOW = 292;
  // The chosen luck of four days: for each pond, how the casts there would turn out.
  const DAYS = [1, 56, 5, 11].map((seed) => { const r = draws(seed); return CHANCE.map((p) => Array.from({ length: CASTS }, () => r() < p)); });
  let each = 20, day = 0; // casts at each pond before one is chosen
  const count = (list, n) => list.slice(0, n).filter(Boolean).length;
  /** The day as it goes: what is caught at each pond while trying, which one is taken then (of equals the first), and every cast. */
  function play(n, d) {
    const tried = DAYS[d].map((list) => count(list, n)), best = tried.indexOf(Math.max(...tried)), rest = CASTS - 3 * n;
    return { tried, best, rest, more: count(DAYS[d][best].slice(n), rest), get fish() { return tried[0] + tried[1] + tried[2] + this.more; } };
  }
  // The chance of k fish in n casts, for all n and k.
  const ways = CHANCE.map((p) => { const t = [[1]]; for (let n = 1; n <= MOST; n++) t.push(Array.from({ length: n + 1 }, (_, k) => (t[n - 1][k] ?? 0) * (1 - p) + (k ? t[n - 1][k - 1] * p : 0))); return t; });
  /** Fish on a day on average, if each pond is tried n times. */
  function mean(n) {
    let take = 0;
    const below = ways.map((w) => w[n].reduce((list, v) => [...list, list.at(-1) + v], [0])); // the chance of fewer than k
    for (let k = 0; k <= n; k++) CHANCE.forEach((p, i) => { take += p * ways[i][n][k] * below.reduce((v, b, j) => v * (j < i ? b[k] : j > i ? b[k + 1] : 1), 1); });
    return n * 1.5 + (CASTS - 3 * n) * take;
  }
  const means = Array.from({ length: MOST }, (_, i) => mean(i + 1)), most = Math.max(...means);

  const svg = stage.svg(W, H, 'A hundred casts at three ponds, first at each in turn and then at the best, and below the fish of a day on average for each length of the trial');
  const X = (casts) => LEFT + casts * CAST, Y = (fish) => LOW - (fish - 45) / 27 * (LOW - TOP);
  const trial = svg.add('rect', { x: LEFT, y: 14, height: 118, class: 'e area plain', style: 'fill-opacity:.14' });
  const lanes = NAMES.map((name, i) => {
    svg.add('text', { x: 4, y: LANE[i] + 5, class: `${COLORS[i]} strong` }, name);
    svg.add('line', { x1: LEFT, x2: X(CASTS), y1: LANE[i] + 9, y2: LANE[i] + 9, class: 'grid' });
    return { miss: svg.add('path', { class: COLORS[i], style: 'stroke-width:1.6;stroke-opacity:.45' }), hit: svg.add('path', { class: COLORS[i], style: 'stroke-width:2' }), says: svg.add('text', { x: W - 2, y: LANE[i] + 3, class: `${COLORS[i]} end`, style: 'font-size:12px' }) };
  });
  const words = svg.add('text', { y: 158, style: 'font-size:12px' });
  for (const v of [50, 60, 70]) { svg.add('line', { x1: LEFT, x2: X(CASTS), y1: Y(v), y2: Y(v), class: v === 70 ? 'd dashed' : 'grid' }); svg.add('text', { x: LEFT - 6, y: Y(v) + 4, class: 'end', style: 'font-size:12px' }, v); }
  svg.add('text', { x: X(CASTS), y: LOW + 17, class: 'end' }, 'casts for trying');
  svg.add('text', { x: LEFT, y: LOW + 17, class: 'b' }, 'fish on average');
  svg.add('path', { d: means.map((v, i) => `${i ? 'L' : 'M'}${round(X(3 * (i + 1)), 1)} ${round(Y(v), 1)}`).join(''), class: 'b heavy' });
  const line = svg.add('line', { y1: 14, class: 'e bold' }), point = svg.add('circle', { r: 6, class: 'b dot' });
  const value = svg.add('text', { class: 'b strong' });
  const halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const now = play(each, day), x = X(3 * each), v = means[each - 1];
    svg.set(trial, { width: x - LEFT });
    lanes.forEach(({ miss, hit, says }, i) => {
      const d = ['', ''];
      const cast = (at, good) => { d[good ? 1 : 0] += `M${round(X(at + 0.5), 1)} ${LANE[i] + 8}v${good ? -18 : -4}`; };
      for (let k = 0; k < each; k++) cast(3 * k + i, DAYS[day][i][k]);
      if (i === now.best) for (let k = 0; k < now.rest; k++) cast(3 * each + k, DAYS[day][i][each + k]);
      svg.set(miss, { d: d[0] || null });
      svg.set(hit, { d: d[1] || null });
      svg.set(says, {}, `${now.tried[i]} of ${each}`);
    });
    // The words beside the handle stand where there is room.
    const right = x < 200;
    svg.set(words, { x: right ? x + 22 : x - 22, class: right ? '' : 'end' }, right ? `then only ${NAMES[now.best]}` : 'tried in turn');
    svg.set(line, { x1: x, x2: x, y2: Y(v) });
    svg.set(point, { cx: x, cy: Y(v) });
    svg.set(value, { x: x + (each < 24 ? 10 : -10), y: each < 24 ? Y(v) + 22 : Y(v) + 20, class: `b strong${each < 24 ? '' : ' end'}` }, say(v, 1));
    for (const c of [halo, grip]) svg.set(c, { cx: x });
  });
  const set = (n) => { each = limit(Math.round(n), 1, MOST); };
  stage.handle({ at: () => [X(3 * each), GRIP], way: 'sideways', to: (x) => set((x - LEFT) / CAST / 3), axes: [{ label: 'Casts at each pond before one is chosen', min: 1, max: MOST, step: 1, get: () => each, set }] });
  stage.numbers(() => `${3 * each} casts for trying, then ${CASTS - 3 * each} at pond ${NAMES[play(each, day).best]} | **${play(each, day).fish} fish** today`);
  stage.choice({ label: 'Luck of the day', options: ['Day 1', 'Day 2', 'Day 3', 'Day 4'], get: () => day, set: (i) => { day = i; } });
  const go = (n, d) => () => { each = n; if (d !== undefined) day = d; stage.update(); };
  return {
    checks: { once: () => !stage.held && each === 1 && play(1, day).best !== 1, most: () => !stage.held && means[each - 1] > most - 0.5, all: () => !stage.held && each >= MOST - 1 },
    solve: { once: go(1, 1), most: go(means.indexOf(most) + 1), all: go(MOST) },
  };
});
