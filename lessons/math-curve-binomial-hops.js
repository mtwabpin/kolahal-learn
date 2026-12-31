// (1 + x)ⁿ as hops on a number line: the first is n · x long, and each one after it is worked out from the one before. For a small x the first nearly arrives.
visual('math-curve-binomial-hops', (stage) => {
  const W = 360, H = 286, LEFT = 40, RIGHT = 286, TOP = 58, ROW = 34, HOPS = 6;
  const POWERS = [
    { name: '$(1+x)^2$', n: 2, from: 0, to: 5, low: -0.8, high: 1.2, start: 0.4 },
    { name: '$\\sqrt{1+x}$', n: 0.5, from: 0.4, to: 2, low: -0.8, high: 1.6, start: 0.8 },
    { name: '$\\frac{1}{1+x}$', n: -1, from: -1.5, to: 3.2, low: -0.6, high: 1.2, start: 0.5 },
  ];
  let which = 0, x = POWERS[0].start;
  const power = () => POWERS[which], real = () => (1 + x) ** power().n;
  /** The length of each hop: the k-th is the one before it, times (n − k + 1) ÷ k, times x. */
  function hops() {
    const out = [];
    let term = 1;
    for (let k = 1; k <= HOPS; k++) { term *= (power().n - k + 1) / k * x; out.push(term + 0); }
    return out;
  }
  const X = (v) => LEFT + (v - power().from) / (power().to - power().from) * (RIGHT - LEFT), Y = (k) => TOP + 14 + (k - 1) * ROW;
  const svg = stage.svg(W, H, 'Hops on a number line that come closer and closer to a power of 1 + x');
  const cut = svg.add('clipPath', { id: 'binomial-hops' });
  cut.append(svg.add('rect', { x: LEFT - 6, y: 0, width: RIGHT - LEFT + 12, height: H }));
  const scale = svg.group(), inside = svg.group({ 'clip-path': 'url(#binomial-hops)' }), over = svg.group();
  const grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];
  const tip = () => [X(1 + power().n * x), Y(1)];

  function draw() {
    for (const g of [scale, inside, over]) g.clear();
    const { from, to } = power(), step = to - from > 2 ? 1 : 0.5, goal = X(real());
    scale.add('path', { d: `M${LEFT} ${TOP - 14}H${RIGHT}`, class: 'axis' });
    for (let v = Math.ceil(from / step) * step; v <= to + 1e-9; v += step) {
      scale.add('path', { d: `M${X(v)} ${TOP - 14}V${H - 14}`, class: 'grid' });
      scale.add('text', { x: X(v), y: TOP - 21, class: 'middle' }, say(v));
    }
    inside.add('path', { d: `M${goal} ${TOP - 14}V${H - 8}`, class: 'd heavy' });
    over.add('text', { x: limit(goal, 78, 278), y: 16, class: 'd strong middle' }, `true value ${is(real(), 4)}`);
    over.add('text', { x: W - 4, y: TOP - 21, class: 'end' }, 'you are at');
    let at = 1;
    inside.add('path', { d: `M${X(1)} ${TOP - 14}V${Y(1)}`, class: 'f dashed' });
    hops().forEach((hop, i) => {
      const k = i + 1, y = Y(k), next = at + hop, gone = Math.abs(hop) < 1e-9;
      over.add('text', { x: 4, y: y + 5, class: gone ? '' : 'strong' }, k === 1 ? 'x' : `x${'  ²³⁴⁵⁶'[k]}`);
      if (gone) over.add('text', { x: W - 4, y: y + 5, class: 'end' }, 'no hop');
      else {
        // To the right in blue, back to the left in red.
        const arrow = inside.arrow(`${hop > 0 ? 'a' : 'c'} heavy`);
        arrow.to(X(at), y, X(next), y, 10);
        inside.add('circle', { cx: X(next), cy: y, r: 3, class: `${hop > 0 ? 'a' : 'c'} solid` });
        if (k < HOPS) inside.add('path', { d: `M${X(next)} ${y}V${y + ROW}`, class: 'f dashed' });
        over.add('text', { x: W - 4, y: y + 5, class: 'end' }, say(next, 4));
      }
      at = next;
    });
    const [cx, cy] = tip();
    for (const e of grip) svg.set(e, { cx, cy });
  }
  stage.drawn(draw);
  const set = (v) => { x = limit(snap(v, 0.05), power().low, power().high); };
  stage.numbers(() => { const h = hops(); return `$x = ${round(x)}$ | after 1 hop: ${say(1 + h[0], 4)}, off by ${is(Math.abs(1 + h[0] - real()), 4).replace('= ', '')}`; });
  stage.handle({ at: tip, way: 'sideways', to: (px) => set((power().from + (px - LEFT) / (RIGHT - LEFT) * (power().to - power().from) - 1) / power().n), axes: [{ label: 'x', min: -0.8, max: 1.6, step: 0.05, get: () => x, set }] });
  const choose = (i) => { if (i !== which) { which = i; x = POWERS[i].start; } };
  stage.choice({ label: 'Power', options: POWERS.map((p) => p.name), get: () => which, set: choose });
  const go = (i, v) => () => { choose(i); set(v); stage.update(); };
  return {
    checks: {
      two: () => which === 0 && x === 1,
      small: () => which === 1 && x !== 0 && Math.abs(1 + hops()[0] - real()) < 0.0015,
      away: () => { const h = hops(); return power().n !== 2 && Math.abs(h[5]) > Math.abs(h[4]) + 1e-9; },
    },
    solve: { two: go(0, 1), small: go(1, 0.1), away: go(2, 1.2) },
  };
});
