// Money is what others take: 100 people, each of whom takes a thing as payment once enough of the others do. The finger pulls how many take it today, and the days that follow
// are worked out at once. Under a tipping point it dies out, over it everybody takes it in the end.
visual('economy-money-accept', (stage) => {
  const N = 100, COLS = 20, ROWS = 5, LEFT = 20, STEP = 16, TOP = 26, LINE = 17.5, FOOT = TOP + ROWS * LINE, AFTER = 8, WIDE = COLS * STEP;
  const phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) / Math.sqrt(TAU) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
  // How many of the 100 take it tomorrow, if [s] take it today. Each has a share of takers from which on it is worth it: about half for shells, more for fish, which
  // doesn't keep. 30 need the paper for their taxes, whatever the others do; the rest are as with shells.
  const KINDS = [['Shells', 50, 0], ['Fresh fish', 80, 0], ['Paper that pays taxes', 50, 30]];
  let today = 40, kind = 0;
  const next = (s, k = kind) => { const [, half, sure] = KINDS[k]; return s === 0 && !sure ? 0 : Math.round(sure + (N - sure) * phi((s - half - 0.25) / 17)); };
  const path = (s = today, k = kind) => { const out = [s]; for (let i = 0; i < AFTER; i++) out.push(next(out.at(-1), k)); return out; };
  const TIP = Array.from({ length: N + 1 }, (_, s) => s).find((s) => path(s, 0).at(-1) > 95);

  const svg = stage.svg(360, 308, 'A crowd of 100 people, some of whom take a thing as payment today, and bars for the eight days after');
  const title = svg.add('text', { x: LEFT, y: 14 });
  const crowd = Array.from({ length: N }, (_, i) => {
    const x = LEFT + (Math.floor(i / ROWS) + 0.5) * STEP, y = TOP + (i % ROWS) * LINE;
    return svg.add('path', { d: `M${x - 2.6} ${y + 2.6}a2.6 2.6 0 1 1 5.2 0a2.6 2.6 0 1 1 -5.2 0M${x - 4.6} ${y + 13.5}v-3q0 -3.5 4.6 -3.5q4.6 0 4.6 3.5v3Z` });
  });
  const B = 166, GAP = 15.6, bars = Array.from({ length: AFTER }, (_, i) => {
    const y = B + i * GAP;
    svg.add('rect', { x: LEFT, y, width: WIDE, height: GAP - 4, rx: 3, class: 'f area plain', style: 'fill-opacity:.15' });
    return { y, bar: svg.add('rect', { x: LEFT, y, height: GAP - 4, rx: 3, class: 'b area plain', style: 'fill-opacity:.7' }) };
  });
  const way = svg.add('path', { class: 'b bold' });
  svg.add('text', { x: LEFT, y: B + AFTER * GAP + 13 }, 'the 8 days after');
  const end = svg.add('text', { x: LEFT + WIDE, y: B + AFTER * GAP + 13, class: 'strong end' });
  const edge = svg.add('line', { y1: TOP - 4, y2: FOOT + 18, class: 'e bold' }), halo = svg.add('circle', { cy: FOOT + 24, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: FOOT + 24, r: 8, class: 'e grip' });
  const X = (s) => LEFT + s / N * WIDE;

  stage.drawn(() => {
    const all = path();
    svg.set(title, {}, `${today} of 100 take it today`);
    crowd.forEach((c, i) => svg.set(c, { class: i < today ? 'b solid' : 'f', style: i < today ? 'fill-opacity:.8' : 'stroke-opacity:.5' }));
    bars.forEach(({ bar }, i) => svg.set(bar, { width: Math.max(0, X(all[i + 1]) - LEFT) }));
    svg.set(way, { d: all.slice(1).map((s, i) => `${i ? 'L' : 'M'}${X(s)} ${B + i * GAP + (GAP - 4) / 2}`).join('') });
    svg.set(end, {}, all.at(-1) ? `in the end ${all.at(-1)}` : 'in the end nobody');
    svg.set(edge, { x1: X(today), x2: X(today) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(today) });
  });
  const set = (v) => { today = limit(Math.round(v), 0, N); };
  stage.handle({ at: () => [X(today), FOOT + 24], way: 'sideways', to: (x) => set((x - LEFT) / WIDE * N), axes: [{ label: 'People who take it today', min: 0, max: N, step: 1, get: () => today, set }] });
  stage.choice({ label: 'What is offered as payment', options: KINDS.map(([w]) => w), get: () => kind, set: (i) => { kind = i; } });
  const put = (s, k) => () => { kind = k; today = s; stage.update(); };
  return {
    checks: { tip: () => !stage.held && !kind && today >= TIP && today <= TIP + 2, fish: () => !stage.held && kind === 1 && today === N, tax: () => !stage.held && kind === 2 && today === 0 },
    solve: { tip: put(TIP, 0), fish: put(N, 1), tax: put(0, 2) },
  };
});
