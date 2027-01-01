// Slopes that fade: ten layers in a row, each with one weight that only multiplies. The share of the last layer is 1, and on its way back the share is
// multiplied once more in each layer. A finger pulls the bar of the layer before the last, and all others follow.
visual('learning-machines-fading', (stage) => {
  const W = 360, H = 286, N = 10, FLOOR = 212, ONE = 78, CAP = 2.5, BAR = 26, GAP = 8;
  let w = 0.5, short = 0;
  /** What one layer multiplies by: its weight, and with a shortcut around it also the 1 of what goes past. */
  const factor = () => w + short, share = (k) => factor() ** (N - k); // k = 1 is the first layer

  const svg = stage.svg(W, H, 'Ten bars, one for each layer: how much of the error\'s slope arrives there on the way back from the last layer to the first');
  const X = (k) => 10 + (k - 1) * (BAR + GAP) + BAR / 2, Y = (v) => FLOOR - Math.min(v, CAP) * ONE;
  svg.add('line', { x1: 4, x2: W - 8, y1: Y(1), y2: Y(1), class: 'grid', style: 'stroke-dasharray:3 5' });
  svg.add('text', { x: W - 4, y: Y(1) - 6, class: 'end' }, '1');
  const bars = Array.from({ length: N }, (_, i) => {
    const k = i + 1, bar = svg.add('rect', { x: X(k) - BAR / 2, width: BAR, rx: 4, class: k === N ? 'c solid' : 'c area' });
    return { bar, over: svg.add('path', { d: `M${X(k) - 7} 12l7 -7l7 7`, class: 'c bold' }) };
  });
  svg.add('line', { x1: 4, x2: W - 8, y1: FLOOR, y2: FLOOR, class: 'axis' });
  // The layers and the lines between them, with shortcuts below.
  const nets = svg.group();
  for (let k = 1; k <= N; k++) {
    if (k < N) nets.add('line', { x1: X(k) + 11, x2: X(k + 1) - 11, y1: 232, y2: 232, class: 'f bold' });
    nets.add('circle', { cx: X(k), cy: 232, r: 11, class: 'a area' });
    nets.add('text', { x: X(k), y: 236.5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, k);
  }
  const arcs = svg.add('path', { d: Array.from({ length: N - 1 }, (_, i) => `M${X(i + 1)} 244q${(BAR + GAP) / 2} 17 ${BAR + GAP} 0`).join(''), class: 'd bold' });
  svg.add('text', { x: 4, y: 276 }, 'first layer');
  svg.add('text', { x: W - 4, y: 276, class: 'c end' }, 'last layer, error');
  const halo = svg.add('circle', { cx: X(N - 1), r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: X(N - 1), r: 8, class: 'e grip' });
  stage.drawn(() => {
    bars.forEach((b, i) => { const v = share(i + 1), y = Y(v); svg.set(b.bar, { y: Math.min(y, FLOOR - 0.5), height: Math.max(FLOOR - y, 0.5) }); svg.show(b.over, v > CAP); });
    svg.show(arcs, !!short);
    for (const c of [halo, grip]) svg.set(c, { cy: Y(factor()) });
  });
  const set = (v) => { w = limit(snap(v, 0.01), 0, 1.4); };
  stage.handle({ at: () => [X(N - 1), Y(factor())], way: 'upright', to: (x, y) => set((FLOOR - y) / ONE - short), axes: [{ label: 'The weight of each layer', min: 0, max: 1.4, step: 0.01, get: () => w, set }] });
  const first = () => { const v = share(1); return v === 0 || v === 1 ? `= ${v}` : v < 0.0001 ? '< 0.0001' : v < 0.1 ? `≈ ${say(v, 4)}` : is(v, v > 10 ? 0 : 2); };
  stage.numbers(() => `each weight ${say(w)} | each layer: **× ${say(factor())}** | arrives at the first: **${first()}**`);
  stage.choice({ label: 'The layers', options: ['one after another', 'with shortcuts'], get: () => short, set: (v) => { short = v; } });
  const go = (s, v) => () => { [short, w] = [s, v]; stage.update(); };
  return {
    checks: { part: () => !stage.held && !short && share(1) >= 0.25 && share(1) <= 1.0001, grows: () => !stage.held && !short && share(1) > 10, past: () => !stage.held && short === 1 && share(1) < 2 },
    solve: { part: go(0, 0.95), grows: go(0, 1.35), past: go(1, 0.05) },
  };
});
