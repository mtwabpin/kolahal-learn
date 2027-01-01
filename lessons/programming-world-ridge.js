// A ridge made by halving: each round finds the middle of every line and pushes it up or down by chance, less in each round. The first three middles are pulled by hand, and
// everything that was measured from them comes along.
visual('programming-world-ridge', (stage) => {
  const W = 360, H = 276, L = 12, R = 348, FOOT = 262, MOST = 7, PEAK = 78, PUSH = 46;
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  // own: how far the first three middles are from the lines they halve, in units up. These are the person's.
  let rounds = 1, keep = 0.5, seed = 4, own = [84, 0, 0];

  /** The heights above the foot at 2^rounds + 1 places: the ends stay, and each middle is the mean of its neighbors plus a push. */
  function ridge(n = rounds, k = keep, s = seed, first = own) {
    const size = 2 ** MOST, random = draws(s), push = Array.from({ length: size + 1 }, () => random() * 2 - 1), y = Array(size + 1).fill(0);
    y[0] = 26; y[size] = 40;
    for (let round_ = 1, step = size; round_ <= n; round_++, step /= 2) {
      for (let i = step / 2; i < size; i += step) {
        const mean = (y[i - step / 2] + y[i + step / 2]) / 2;
        y[i] = mean + (round_ === 1 ? first[0] : round_ === 2 ? first[i < size / 2 ? 1 : 2] : PUSH * k ** (round_ - 2) * push[i]);
      }
    }
    const step = size / 2 ** n;
    return y.filter((_, i) => i % step === 0);
  }
  const X = (i, n) => L + (R - L) * i / n, Y = (v) => FOOT - Math.max(v, 0); // a valley ends at the foot
  const line = (y) => y.map((v, i) => `${round(X(i, y.length - 1), 1)} ${round(Y(v), 1)}`).join('L');

  const svg = stage.svg(W, H, 'A ridge of straight lines between two fixed ends, with points to pull');
  const clip = svg.add('clipPath', { id: `ridge${Math.random().toString(36).slice(2)}` }), cut = clip.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
  svg.add('circle', { cx: 300, cy: 44, r: 17, class: 'b solid plain', style: 'fill-opacity:.75' });
  const back = svg.add('path', { class: 'a plain', style: 'fill:var(--c);fill-opacity:.22' });
  const body = svg.add('path', { class: 'plain', style: 'fill:color-mix(in srgb, var(--info) 46%, var(--card))' });
  const snow = svg.add('path', { class: 'plain', style: 'fill:color-mix(in srgb, var(--info) 14%, white)', 'clip-path': `url(#${clip.id})` });
  const edge = svg.add('path', { class: 'bold', style: 'fill:none;stroke:var(--text)' });
  const goal = svg.add('line', { x1: 130, x2: 230, y1: PEAK, y2: PEAK, class: 'c dashed bold' }), goalText = svg.add('text', { x: 124, y: PEAK + 5, class: 'c end' }, 'up to here');
  const dots = svg.group();
  const grips = [0, 1, 2].map(() => [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:none' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  for (const x of [L, R]) svg.add('circle', { cx: x, cy: Y(x === L ? 26 : 40), r: 5, class: 'dot' });

  const at = (i) => { const y = ridge(Math.max(2, rounds)), n = y.length - 1, k = [n / 2, n / 4, 3 * n / 4][i]; return [X(k, n), Y(y[k])]; };
  const shown = (i) => i === 0 || rounds > 1;
  const handles = [];
  function draw() {
    const y = ridge(), far = ridge(rounds, keep, seed + 50, [66, 34, 22]).map((v) => v + 34), area = (p) => `M${L} ${FOOT + 8}L${line(p)}L${R} ${FOOT + 8}Z`;
    svg.set(body, { d: area(y) });
    svg.set(back, { d: area(far) });
    svg.set(edge, { d: `M${line(y)}` });
    cut.setAttribute('d', area(y));
    // The snow lies above a height, with a hem that isn't level.
    const hem = Array.from({ length: 29 }, (_, i) => `${L + (R - L) * i / 28} ${FOOT - 118 + (i % 2 ? 6 : -4)}`);
    svg.set(snow, { d: `M${L} 0L${hem.join('L')}L${R} 0Z` });
    dots.clear();
    if (rounds < 6) y.forEach((v, i) => { if (i % 2) dots.add('circle', { cx: X(i, y.length - 1), cy: Y(v), r: rounds < 4 ? 4 : 2.5, class: 'dot' }); });
    grips.forEach((g, i) => { const [x, v] = at(i); for (const e of g) { svg.show(e, shown(i)); svg.set(e, { cx: x, cy: v }); } handles[i]?.show(shown(i)); });
    const there = Math.abs(at(0)[1] - PEAK) < 5;
    for (const e of [goal, goalText]) svg.show(e, !there && at(0)[1] > PEAK);
  }
  stage.drawn(draw);
  const NAMES = ['Middle', 'Left middle', 'Right middle'];
  const pull = (i, up) => {
    const y = ridge(2), mean = i ? (y[i === 1 ? 0 : 4] + y[2]) / 2 : (y[0] + y[4]) / 2;
    own[i] = limit(snap(up, 1), i ? 24 : 36, i ? 176 : 196) - mean;
    // The other two stay where the lines carry them, but never under the ground or out of the picture.
    if (!i) { const z = ridge(2); for (const k of [1, 2]) own[k] = limit(z[k === 1 ? 1 : 3], 16, 190) - (z[k === 1 ? 0 : 4] + z[2]) / 2; }
  };
  for (const i of [0, 1, 2]) {
    handles[i] = stage.handle({
      at: () => at(i), way: 'upright', to: (_, y) => pull(i, FOOT - y),
      axes: [{ label: `${NAMES[i]}, height`, min: i ? 24 : 36, max: i ? 176 : 196, step: 1, get: () => Math.round(FOOT - at(i)[1]), set: (v) => pull(i, v) }],
    });
  }
  stage.numbers(() => `round ${rounds} | ${2 ** rounds} lines${rounds > 2 ? ` | largest push: ${PUSH * keep ** (rounds - 2) < 0.1 ? 'under 0.1' : say(PUSH * keep ** (rounds - 2), 1)}` : ''}`);
  stage.stepper({ label: 'Rounds of halving', color: 'a', min: 1, max: MOST, get: () => rounds, set: (v) => { rounds = v; } });
  stage.slider({ label: 'How much push is left for the next round', color: 'c', min: 0.2, max: 0.8, step: 0.05, get: () => keep, set: (v) => { keep = v; }, say: (v) => `${Math.round(v * 100)}%` });
  stage.buttons([['Another chance', () => { seed = seed % 40 + 1; }]]);
  draw(); // the handles are there now
  const go = (n, k, up) => () => { rounds = n; keep = k; if (up) pull(0, up); stage.update(); };
  return {
    checks: { fine: () => rounds === MOST, ride: () => !stage.held && rounds >= 5 && Math.abs(at(0)[1] - PEAK) < 5, soft: () => rounds >= 6 && keep <= 0.3, rough: () => rounds >= 6 && keep >= 0.7 },
    solve: { fine: go(MOST, 0.5), ride: go(MOST, 0.5, FOOT - PEAK), soft: go(MOST, 0.25), rough: go(MOST, 0.75) },
    test: { ridge, set: (n, k, s) => { rounds = n; keep = k; seed = s; } },
  };
});
