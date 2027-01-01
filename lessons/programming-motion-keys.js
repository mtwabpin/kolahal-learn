// A drone with a height given at five moments, and three ways to fill in what is between. A finger pulls the five points, the keys.
visual('programming-motion-keys', (stage) => {
  const W = 360, H = 306, L = 104, R = 342, KEYS = 5, STEP = (R - L) / (KEYS - 1), FLOOR = 236, M = 70, MOST = 3;
  let keys = [3, 2, 1, 0.5, 2.5], way = 0, t = 0, before = '';

  /** The slope in each key, in meters a second: the keys are a second apart. */
  function slopes() {
    const d = keys.slice(1).map((v, i) => v - keys[i]);
    return keys.map((_, i) => {
      if (i === 0) return d[0];
      if (i === KEYS - 1) return d.at(-1);
      const [a, b] = [d[i - 1], d[i]];
      if (way === 1) return (a + b) / 2;
      return a * b <= 0 ? 0 : 2 * a * b / (a + b); // never steeper than twice the smaller one, so it stays between the keys
    });
  }
  function height(s) {
    const i = Math.min(Math.floor(s), KEYS - 2), u = s - i, [a, b] = [keys[i], keys[i + 1]];
    if (!way) return a + (b - a) * u;
    const m = slopes();
    return (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m[i] + (3 * u * u - 2 * u ** 3) * b + (u ** 3 - u * u) * m[i + 1];
  }
  const all = Array.from({ length: 161 }, (_, n) => n / 40), lowest = () => Math.min(...all.map(height));

  const svg = stage.svg(W, H, 'A drone over the ground, and a curve of its height over four seconds, with five points to pull');
  const X = (s) => L + s * STEP, Y = (v) => FLOOR - v * M;
  svg.add('rect', { x: 0, y: FLOOR, width: W, height: H - FLOOR - 24, class: 'f area plain' });
  for (let i = 0; i < KEYS; i++) { svg.add('line', { x1: X(i), x2: X(i), y1: 14, y2: FLOOR, class: 'grid' }); svg.add('text', { x: X(i), y: H - 6, class: 'middle' }, `${i} s`); }
  for (const v of [1, 2, 3]) { svg.add('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: L - 17, y: Y(v) + 4, class: 'end' }, `${v} m`); }
  svg.add('line', { x1: 0, x2: W, y1: FLOOR, y2: FLOOR, class: 'bold', style: 'stroke:var(--text)' });
  const under = svg.add('path', { class: 'c', style: 'fill:none;stroke-width:9;stroke-opacity:.45' }), curve = svg.add('path', { class: 'e heavy', style: 'fill:none' });
  const now = svg.add('line', { y1: 14, y2: H - 26, class: 'dashed', style: 'stroke:var(--text);stroke-opacity:.6' });
  const grips = keys.map(() => [svg.add('circle', { r: 14, class: 'a halo', style: 'fill:none' }), svg.add('circle', { r: 8, class: 'a grip' })]);
  const drone = svg.group();
  drone.add('path', { d: 'M-20 -15H20M-20 -15V-20M20 -15V-20M-9 -2V-10M9 -2V-10M-12 -1H-6M6 -1H12', class: 'e bold', style: 'fill:none;stroke-linecap:round' });
  drone.add('path', { d: 'M-29 -21H-11M11 -21H29', class: 'f bold', style: 'stroke-linecap:round' });
  drone.add('rect', { x: -12, y: -20, width: 24, height: 12, rx: 5, class: 'e solid plain' });

  const run = stage.motion((s) => { t = Math.min(4, t + s); draw(); if (t >= 4) { run.rest(); stage.update(); } }, { go: false });
  function draw() {
    const key = `${keys} ${way}`;
    if (before !== key) { before = key; if (!run.on) t = 2.5; }
    const line = (list) => list.map((s, n) => `${n ? 'L' : 'M'}${round(X(s), 1)} ${round(Y(height(s)), 1)}`).join('');
    svg.set(curve, { d: line(all) });
    svg.set(under, { d: lowest() < -0.02 ? line(all.filter((s) => height(s) < -0.01)) : '' });
    svg.set(drone.root, { transform: `translate(30 ${round(Y(height(t)), 1)})` });
    svg.set(now, { x1: X(t), x2: X(t) });
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: X(i), cy: Y(keys[i]) }); });
  }
  const set = (i, v) => { keys[i] = limit(snap(v, 0.25), 0, MOST); };
  stage.drawn(draw);
  keys.forEach((_, i) => stage.handle({ at: () => [X(i), Y(keys[i])], way: 'upright', to: (x, y) => set(i, (FLOOR - y) / M), axes: [{ label: `Height at ${i} s`, min: 0, max: MOST, step: 0.25, get: () => keys[i], set: (v) => set(i, v), say: (v) => `${say(v)} m` }] }));
  stage.numbers(() => { const v = lowest(); return `lowest: ${v < -0.02 ? `**${say(v * 100, 0)} cm**` : `${say(Math.max(v, 0))} m`}`; });
  stage.choice({ label: 'What is between the keys', options: ['Straight', 'Smooth', 'Stay within'], get: () => way, set: (i) => { way = i; } });
  stage.buttons([[() => (run.on ? 'Stop' : 'Play'), () => { if (run.on) run.rest(); else { t = 0; run.go(); } }]]);
  const landed = () => keys[2] === 0 && keys[3] === 0;
  return {
    checks: { smooth: () => !stage.held && way === 1, dip: () => !stage.held && way === 1 && landed() && lowest() < -0.02, held: () => !stage.held && way === 2 && landed() && lowest() >= -1e-9 },
    solve: { smooth: () => { way = 1; stage.update(); }, dip: () => { way = 1; keys = [3, 2, 0, 0, 2.5]; stage.update(); }, held: () => { way = 2; keys = [3, 2, 0, 0, 2.5]; stage.update(); } },
    test: { height, lowest, slopes, set: (k, w) => { keys = k; way = w; } },
  };
});
