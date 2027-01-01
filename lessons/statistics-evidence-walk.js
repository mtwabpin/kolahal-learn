// A walk that draws a curve: a walker on a belief with two hills picks a place nearby. If the curve is higher there it goes, else only with the chance
// "height there through height here" (the Metropolis rule). The places it was at pile up, and the pile takes on the form of the curve.
visual('statistics-evidence-walk', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const BINS = 40, LEFT = 14, RIGHT = 346, TOP = 34, FLOOR = 196, TRAIL = 60, MANY = 2000, LONG = 2.6;
  // Two hills. Nobody has to know the area under them: the walker only compares two heights.
  const height = (x) => (x < 0 || x > 10 ? 0 : 0.42 * Math.exp(-(((x - 2.7) / 0.75) ** 2) / 2) + 0.75 * Math.exp(-(((x - 6.9) / 1.1) ** 2) / 2));
  const wide = 10 / BINS, heights = Array.from({ length: BINS }, (_, i) => height((i + 0.5) * wide)), sum = heights.reduce((s, v) => s + v, 0), shares = heights.map((v) => v / sum), most = Math.max(...Array.from({ length: 400 }, (_, i) => height(i / 40)));
  let random = draws(64), place = 1.2, reach = 2, steps = 0, refused = 0, count, trail, last = null, todo = 0;
  function clear() { random = draws(64); [steps, refused, count, trail, last, todo] = [0, 0, Array(BINS).fill(0), [place], null, 0]; }
  clear();
  function step() {
    const to = place + (2 * random() - 1) * reach, chance = Math.min(1, height(to) / height(place)), goes = random() < chance;
    last = { from: place, to, chance, goes };
    if (goes) place = to; else refused++;
    // Where it stays, the place counts once more.
    steps++;
    count[Math.min(BINS - 1, Math.floor(place / wide))]++;
    trail.push(place);
    if (trail.length > TRAIL + 1) trail.shift();
  }
  const agree = () => (steps ? count.reduce((s, c, i) => s + Math.min(c / steps, shares[i]), 0) : 0);

  const svg = stage.svg(360, 322, 'A curve with two hills, a walker on it, a heap of the places where it was, and its way below');
  const X = (v) => LEFT + v / 10 * (RIGHT - LEFT), Y = (v) => FLOOR - v / most * (FLOOR - TOP), END = 312;
  const heap = svg.add('path', { class: 'b area', style: 'stroke-width:1;fill-opacity:.5' });
  svg.add('path', { d: Array.from({ length: 101 }, (_, k) => `${k ? 'L' : 'M'}${round(X(k / 10), 1)} ${round(Y(height(k / 10)), 1)}`).join(''), class: 'a heavy' });
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (const v of [0, 2, 4, 6, 8, 10]) svg.add('line', { x1: X(v), x2: X(v), y1: FLOOR, y2: END, class: 'grid' });
  svg.add('text', { x: LEFT + 2, y: END - 2 }, 'its last steps, from the top down');
  const way = svg.add('path', { class: 'e' }), dots = svg.add('path', { class: 'e', style: 'stroke-width:5' });
  const hop = svg.add('path', { class: 'f dashed' }), aim = svg.add('circle', { r: 7, class: 'bold' }), word = svg.add('text', { y: 16, class: 'strong middle' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    // The heap has the area of the curve, so the two can be compared. Before it has many steps it may stand out at the top, and is cut there.
    svg.set(heap, { d: count.map((c, i) => { const h = Math.min(FLOOR - 24, c / (steps || 1) * sum / most * (FLOOR - TOP)) * Math.min(1, steps / 40); return c ? `M${round(X(i * wide), 1)} ${FLOOR}v${round(-h, 1)}h${round((RIGHT - LEFT) / BINS, 1)}v${round(h, 1)}Z` : ''; }).join('') || null });
    const each = (END - FLOOR - 24) / TRAIL, at = trail.map((v, i) => `${round(X(v), 1)} ${round(FLOOR + 8 + i * each, 1)}`);
    svg.set(way, { d: `M${at.join('L')}` });
    svg.set(dots, { d: `M${at.at(-1)}h0` });
    const one = last && !todo;
    svg.show(hop, one); svg.show(aim, one); svg.show(word, one);
    if (one) {
      const x = X(limit(last.to, 0, 10)), from = X(last.from);
      svg.set(hop, { d: `M${from} ${Y(height(last.from))}Q${(x + from) / 2} ${Math.min(Y(height(last.from)), Y(height(last.to))) - 30} ${x} ${Y(height(last.to))}` });
      svg.set(aim, { cx: x, cy: Y(height(last.to)), class: `${last.goes ? 'd' : 'c'} bold` });
      svg.set(word, { x: 180, class: `${last.goes ? 'd' : 'c'} strong middle` }, `${last.chance === 1 ? 'higher there: it goes' : `chance ${say(last.chance * 100, 0)}%: it ${last.goes ? 'goes' : 'stays'}`}`);
    }
    for (const e of [halo, grip]) svg.set(e, { cx: X(place), cy: Y(height(place)) });
  }
  stage.drawn(draw);
  const motion = stage.motion((s) => { for (let k = Math.min(todo, Math.ceil(MANY * s / LONG)); k > 0; k--, todo--) step(); if (!todo) motion.rest(); stage.update(); }, { go: false });
  stage.numbers(() => `[b:${steps}] steps | stayed: ${refused} | heap and curve agree: [b:${say(agree() * 100, 0)}%]`);
  const many = () => { todo += MANY; if (stage.calm) { for (; todo; todo--) step(); } else motion.go(); };
  // Put down anywhere, it begins anew from there.
  const put = (v) => { place = limit(snap(v, 0.1), 0.5, 9.8); clear(); };
  stage.handle({ at: () => [X(place), Y(height(place))], way: 'sideways', to: (x) => put((x - LEFT) / (RIGHT - LEFT) * 10), axes: [{ label: 'The walker', min: 0.5, max: 9.8, step: 0.1, get: () => place, set: put }] });
  stage.slider({ label: 'longest step', color: 'e', min: 0.1, max: 4, step: 0.1, get: () => reach, set: (v) => { if (v !== reach) { reach = v; clear(); } } });
  stage.buttons([['One step', () => { todo = 0; step(); }], [`${MANY} steps`, many]]);
  return {
    checks: { stays: () => refused > 0, curve: () => reach >= 1 && steps >= MANY && !todo, tiny: () => reach <= 0.1001 && steps >= MANY && !todo },
    solve: {
      stays: () => { for (let k = 0; k < 40 && !refused; k++) step(); stage.update(); },
      curve: () => { reach = Math.max(reach, 1); while (steps < MANY) step(); todo = 0; stage.update(); },
      tiny: () => { reach = 0.1; clear(); while (steps < MANY) step(); stage.update(); },
    },
    film: {
      stays: async (film) => { for (let k = 0; k < 9 && !refused; k++) await film.press('One step', 0.35); },
      curve: async (film) => { await film.press(`${MANY} steps`, LONG + 0.4); },
      tiny: async (film) => { await film.set(1, 0.1); await film.press(`${MANY} steps`, LONG + 0.4); },
    },
  };
});
