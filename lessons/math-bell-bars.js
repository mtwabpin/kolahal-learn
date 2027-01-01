// From bars to a curve: the chances of 0, 1, 2 … hits in n tries as bars, drawn so that the mean is in the middle and one standard deviation has always the
// same width. So the bell curve stays where it is, and the bars move toward it as n grows. The edge of the area under the curve is pulled.
visual('math-bell-bars', (stage) => {
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(TAU);
  const below = (z) => { if (z < -6) return 0; if (z > 6) return 1; let sum = 0, t = z; for (let i = 0; i < 120; i++) { sum += t; t *= z * z / (2 * i + 3); } return 0.5 + phi(z) * sum; };
  const MID = 180, ONE = 46, FLOOR = 228, TALL = 520, HOLD = 272, REACH = 3.6, CHANCES = [0.5, 0.1];
  let n = 20, which = 0, past = -1; // past: how far the edge is from the last colored bar's middle
  const p = () => CHANCES[which], mean = () => n * p(), sd = () => Math.sqrt(n * p() * (1 - p())), last = () => Math.round(mean() + sd() * 0.95);
  const bars = () => { const all = [(1 - p()) ** n]; for (let k = 1; k <= n; k++) all.push(all[k - 1] * (n - k + 1) / k * p() / (1 - p())); return all; };
  const upTo = (k) => bars().slice(0, k + 1).reduce((s, v) => s + v, 0), under = (x) => below((x - mean()) / sd());
  const worst = () => { let sum = 0, most = 0; bars().forEach((v, k) => { sum += v; most = Math.max(most, Math.abs(sum - under(k + 0.5))); }); return most; };
  const X = (k) => MID + (k - mean()) / sd() * ONE, edge = () => last() + past;
  const svg = stage.svg(360, 306, 'The chances of each number of hits as bars, with a bell curve over them');
  const clip = svg.add('clipPath', { id: 'math-bell-bars-clip' });
  clip.append(svg.add('rect', { x: MID - REACH * ONE, y: 0, width: 2 * REACH * ONE, height: FLOOR }));
  const inside = svg.group({ 'clip-path': 'url(#math-bell-bars-clip)' }), heap = inside.group(), area = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.4' });
  const curve = (from, to) => Array.from({ length: 61 }, (_, i) => { const z = from + (to - from) * i / 60; return `${round(MID + z * ONE, 1)} ${round(FLOOR - phi(z) * TALL, 1)}`; }).join('L');
  svg.add('path', { d: `M${curve(-REACH, REACH)}`, class: 'b bold' });
  svg.add('line', { x1: MID - REACH * ONE, x2: MID + REACH * ONE, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const names = svg.group(), stem = svg.add('path', { class: 'b heavy' }), halo = svg.add('circle', { cy: HOLD, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: HOLD, r: 8, class: 'b grip' });
  svg.add('text', { x: 346, y: 302, class: 'end' }, 'hits');
  function draw() {
    const all = bars(), wide = ONE / sd(), z = (edge() - mean()) / sd(), step = [1, 2, 5, 10].find((s) => s * wide >= 26);
    heap.clear();
    names.clear();
    all.forEach((v, k) => {
      const x = X(k), h = v * sd() * TALL;
      if (Math.abs(x - MID) > REACH * ONE) return;
      heap.add('rect', { x: round(x - wide / 2, 2), y: FLOOR - h, width: wide, height: h, class: `${k <= last() ? 'a' : 'f'} area`, style: `stroke-width:${wide < 12 ? 0.8 : 1.5}` });
      if (k % step === 0) names.add('text', { x, y: FLOOR + 17, class: 'middle' }, k);
    });
    svg.set(area, { d: `M${MID - REACH * ONE} ${FLOOR}L${curve(-REACH, z)}L${X(edge())} ${FLOOR}Z` });
    svg.set(stem, { d: `M${X(edge())} ${FLOOR - phi(z) * TALL}V${FLOOR + 3}M${X(edge())} ${FLOOR + 22}V${HOLD}` }); // not through the numbers
    for (const g of [halo, grip]) svg.set(g, { cx: X(edge()) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:bars to ${last()}: ${say(upTo(last()) * 100, 1)}%] | [b:curve to ${say(edge(), 1)}: ${say(under(edge()) * 100, 1)}%] | n · p · (1 − p) = ${say(sd() ** 2, 1)}, gap up to ${say(worst() * 100, 1)} points`);
  const set = (v) => { past = limit(snap(v, 0.1), -2, 2); };
  stage.handle({ at: () => [X(edge()), HOLD], way: 'sideways', to: (x) => set(mean() + (x - MID) / ONE * sd() - last()), axes: [{ label: 'Edge of the area under the curve', min: -2, max: 2, step: 0.1, get: () => past, set, say: () => say(edge(), 1) }] });
  stage.slider({ label: 'tries n', min: 10, max: 120, step: 10, get: () => n, set: (v) => { n = v; } });
  stage.choice({ label: 'Chance of a hit', options: ['$p = 0.5$', '$p = 0.1$'], get: () => which, set: (v) => { which = v; } });
  const go = (w, m) => () => { [which, n] = [w, m]; stage.update(); };
  return {
    checks: { half: () => !stage.held && which === 0 && n === 20 && Math.abs(upTo(last()) - under(edge())) < 0.003, lean: () => !stage.held && which === 1 && n === 20, rule: () => !stage.held && which === 1 && sd() ** 2 >= 9 - 1e-9 },
    solve: { half: () => { past = 0.5; go(0, 20)(); }, lean: go(1, 20), rule: go(1, 100) },
  };
});
