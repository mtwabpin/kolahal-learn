// 100 files side by side, each as wide as its share of the requests and as high as a request for it takes. What is in the cache is low, the rest is high, and the whole area is the average time.
visual('computers-cache-worth', (stage) => {
  const W = 360, H = 276, LEFT = 14, WIDE = 332, BASE = 232, HIGH = 190, FILES = 100, QUICK = 1, SLOW = 100;
  const sums = [0];
  for (let k = 1; k <= FILES; k++) sums.push(sums[k - 1] + 1 / k); // file k is asked for 1/k as often as the first
  const share = (n) => sums[n] / sums[FILES], average = (n) => share(n) * QUICK + (1 - share(n)) * SLOW;
  let inside = 1;

  const X = (n) => LEFT + share(n) * WIDE, Y = (ms) => BASE - ms / SLOW * HIGH;
  const svg = stage.svg(W, H, 'Files as columns: wide ones are asked for often, low ones are in the cache');
  const quick = svg.add('path', { class: 'd solid plain' }), slow = svg.add('path', { class: 'c area plain' }), rest = svg.add('path', { class: 'c', style: 'stroke-opacity:.5' });
  const mean = svg.add('path', { class: 'e bold dashed' }), edge = svg.add('path', { class: 'e heavy' });
  const left = svg.add('text', { x: LEFT, y: 18, class: 'd strong' }), right = svg.add('text', { x: LEFT + WIDE, y: 18, class: 'c strong end' }), words = svg.add('text', { class: 'e strong' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: BASE, y2: BASE, class: 'axis' });
  const high = svg.add('text', { x: LEFT + WIDE - 4, y: Y(SLOW) + 16, class: 'end' }, '100 ms');
  const halo = svg.add('circle', { cy: BASE + 20, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: BASE + 20, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const x = X(inside), y = Y(average(inside));
    svg.set(quick, { d: `M${LEFT} ${BASE}V${Y(QUICK) - 1}H${x}V${BASE}Z` });
    svg.set(slow, { d: `M${x} ${BASE}V${Y(SLOW)}H${LEFT + WIDE}V${BASE}Z` });
    let d = '';
    for (let k = inside + 1; k < FILES && X(k) - X(k - 1) > 2.5; k++) d += `M${round(X(k), 1)} ${Y(SLOW)}V${BASE}`;
    svg.set(rest, { d });
    svg.set(mean, { d: `M${LEFT} ${y}H${LEFT + WIDE}` });
    svg.set(edge, { d: `M${x} ${Y(SLOW) - 4}V${BASE + 8}` });
    svg.set(words, { x: x - LEFT > 114 ? LEFT + 4 : x + 6, y: Math.min(y - 7, BASE - 12) }, `average ${say(average(inside), average(inside) < 10 ? 1 : 0)} ms`);
    svg.show(high, LEFT + WIDE - x > 52);
    svg.set(left, {}, `in the cache: ${inside}`);
    svg.set(right, {}, inside < FILES ? `not in it: ${FILES - inside} files` : 'nothing outside');
    for (const c of [halo, grip]) svg.set(c, { cx: x });
  });
  const set = (v) => { inside = limit(Math.round(v), 1, FILES); };
  /** The number of files whose edge is nearest to the finger. */
  const near = (x) => { let n = 1; while (n < FILES && (X(n) + X(n + 1)) / 2 < x) n++; return n; };
  stage.handle({ at: () => [X(inside), BASE + 20], way: 'sideways', to: (x) => set(near(x)), axes: [{ label: 'Files in the cache', min: 1, max: FILES, step: 1, get: () => inside, set }] });
  const percent = (v) => say(v * 100, v > 0.95 ? 1 : 0);
  stage.numbers(() => `Hits: **${percent(share(inside))}%** | to the server: **${Math.round((1 - share(inside)) * 1000)}** of 1000`);
  const go = (n) => () => { set(n); stage.update(); };
  return {
    checks: { half: () => !stage.held && average(inside) <= 50, fifty: () => !stage.held && inside >= 48 && inside <= 52, last: () => !stage.held && share(inside) >= 0.99 },
    solve: { half: go(8), fifty: go(50), last: go(95) },
  };
});
